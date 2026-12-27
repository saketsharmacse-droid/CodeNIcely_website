import Anthropic from "@anthropic-ai/sdk";
import { ROUTES, SYSTEM } from "@/lib/assistant/knowledge";
import { projectTypes } from "@/lib/contact";

/**
 * POST /api/assistant: the site assistant.
 *
 * The key stays on the server: ANTHROPIC_API_KEY (and optionally
 * ASSISTANT_DAILY_CAP, requests per server instance per day, default 400).
 * Without a key the route answers 503 "not_configured" and the panel says so.
 *
 * The model answers from the site's own content only (lib/assistant/knowledge)
 * and has two tools, neither of which does anything on the server: one points
 * to a page, the other drafts a project brief that the browser shows as an
 * editable card. Nothing is ever sent to the team from here; a brief is only
 * sent if the visitor presses "Send to the team", which posts to /api/contact.
 *
 * Nothing is stored: the conversation lives in the visitor's tab and is sent
 * with each message. The reply streams back as newline-delimited JSON events.
 */

const MODEL = "claude-sonnet-5-5";
const MAX_MESSAGE = 2000;
const MAX_TURNS = 20;

type Json = Record<string, unknown>;
type Turn = { role: "user" | "assistant"; content: string };

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
/** Best-effort, per server instance; use a shared store if deployed across many instances. */
const hits = new Map<string, number[]>();
let day = "";
let today = 0;

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function overDailyCap() {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) {
    day = d;
    today = 0;
  }
  today++;
  const cap = Number(process.env.ASSISTANT_DAILY_CAP) || 400;
  return today > cap;
}

function reply(status: number, body: Json) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function parseTurns(raw: unknown): Turn[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TURNS * 2 - 1) return null;
  const turns: Turn[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i] as Json;
    const role = i % 2 === 0 ? "user" : "assistant";
    if (!t || t.role !== role || typeof t.content !== "string") return null;
    const content = t.content.trim();
    const max = role === "user" ? MAX_MESSAGE : 6000;
    if (!content || content.length > max) return null;
    turns.push({ role, content });
  }
  return turns.at(-1)!.role === "user" ? turns : null;
}

const PATHS = ROUTES.map((r) => r.path);

const tools: Anthropic.Beta.Messages.BetaTool[] = [
  {
    name: "link_to_page",
    description:
      "Show the visitor a link to a page of this website that answers their question or is the next step. Use a path from the Pages list only.",
    input_schema: {
      type: "object",
      properties: {
        path: { type: "string", enum: PATHS, description: "The page's path." },
        label: { type: "string", description: "A short label for the link, under 60 characters." },
      },
      required: ["path", "label"],
      additionalProperties: false,
    },
    strict: true,
    eager_input_streaming: true,
  },
  {
    name: "draft_project_brief",
    description:
      "Prepare a draft project brief from what the visitor has said, shown to them as an editable card. It is NOT sent: the visitor reviews it and decides whether to press Send. Use empty strings for anything they have not told you.",
    input_schema: {
      type: "object",
      properties: {
        projectType: { type: "string", enum: [...projectTypes, ""], description: "Closest project type from the contact form, or empty." },
        summary: { type: "string", description: "The project in the visitor's own terms: what they want built or changed and why. 2-6 sentences." },
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
      },
      required: ["projectType", "summary", "firstName", "lastName", "email", "phone"],
      additionalProperties: false,
    },
    strict: true,
    eager_input_streaming: true,
  },
];

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Tool inputs are re-validated here: a streamed input can be cut short. */
function toolEvent(b: Anthropic.Beta.Messages.BetaToolUseBlock): Json | null {
  const input = (b.input ?? {}) as Json;
  if (b.name === "link_to_page") {
    const route = ROUTES.find((r) => r.path === input.path);
    if (!route) return null;
    return { t: "link", path: route.path, label: str(input.label, 60) || route.title };
  }
  if (b.name === "draft_project_brief") {
    const projectType = (projectTypes as readonly string[]).includes(input.projectType as string) ? (input.projectType as string) : "";
    const summary = str(input.summary, 5000);
    if (!summary) return null;
    return {
      t: "brief",
      projectType,
      summary,
      firstName: str(input.firstName, 80),
      lastName: str(input.lastName, 80),
      email: str(input.email, 254),
      phone: str(input.phone, 24),
    };
  }
  return null;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return reply(403, { ok: false, error: "forbidden" });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return reply(415, { ok: false, error: "unsupported_media_type" });
  if (Number(req.headers.get("content-length") ?? 0) > 120_000) return reply(413, { ok: false, error: "too_large" });

  if (!process.env.ANTHROPIC_API_KEY) return reply(503, { ok: false, error: "not_configured" });

  let raw: Json;
  try {
    raw = (await req.json()) as Json;
  } catch {
    return reply(400, { ok: false, error: "invalid_json" });
  }
  const turns = parseTurns(raw.messages);
  if (!turns) return reply(422, { ok: false, error: "invalid" });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return reply(429, { ok: false, error: "rate_limited" });
  if (overDailyCap()) return reply(503, { ok: false, error: "busy" });

  const client = new Anthropic();
  const enc = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: Json) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        const stream = client.beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 1024,
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            output_config: { effort: "low" },
            system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
            tools,
            tool_choice: { type: "auto" },
            messages: turns,
          },
          { signal: req.signal },
        );
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") send({ t: "text", v: event.delta.text });
        }
        const message = await stream.finalMessage();
        if (message.stop_reason === "refusal") {
          send({ t: "refusal" });
        } else if (message.stop_reason !== "max_tokens") {
          // A turn cut off by max_tokens may carry a truncated tool input: skip its tools.
          for (const b of message.content) {
            if (b.type !== "tool_use") continue;
            const e = toolEvent(b);
            if (e) send(e);
          }
        }
        send({ t: "done" });
      } catch (err) {
        const code =
          err instanceof Anthropic.RateLimitError
            ? "busy"
            : err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError
              ? "not_configured"
              : "failed";
        if (process.env.NODE_ENV !== "production") console.error("[assistant]", err);
        send({ t: "error", code });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
