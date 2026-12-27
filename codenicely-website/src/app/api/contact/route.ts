import { normalise, validate, type ContactInput } from "@/lib/contact";

/**
 * POST /api/contact — same path as the current site's form.
 *
 * Delivery: the Resend HTTP API (no SDK dependency), configured only by
 * server environment variables. Nothing secret ever reaches the browser.
 *   RESEND_API_KEY      API key from resend.com
 *   CONTACT_TO_EMAIL    inbox that receives enquiries (e.g. hello@codenicelystudio.com)
 *   CONTACT_FROM_EMAIL  verified sender, e.g. "CodeNicely Website <website@codenicelystudio.com>"
 * Without them the route answers 503 "not_configured" and the form tells the
 * visitor plainly that the message was not sent, offering email instead.
 */

type Json = Record<string, unknown>;

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/** Best-effort, per server instance. Use a shared store (e.g. Upstash) if deployed across many instances. */
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function reply(status: number, body: Json) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(v: ContactInput) {
  const rows: [string, string][] = [
    ["Name", `${v.firstName} ${v.lastName}`],
    ["Email", v.email],
    ["Mobile", v.phone],
    ["Project type", v.projectType || "Not specified"],
  ];
  const text = `${rows.map(([k, val]) => `${k}: ${val}`).join("\n")}\n\n${v.message}\n`;
  const html = `<table cellpadding="6" style="font-family:system-ui,sans-serif;font-size:14px">${rows
    .map(([k, val]) => `<tr><td style="color:#5b5248">${esc(k)}</td><td>${esc(val)}</td></tr>`)
    .join("")}</table><p style="font-family:system-ui,sans-serif;font-size:14px;white-space:pre-wrap">${esc(v.message)}</p>`;
  return { text, html };
}

export async function POST(req: Request) {
  // Same-origin only: browsers always send Origin on cross-site POSTs.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return reply(403, { ok: false, error: "forbidden" });

  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return reply(415, { ok: false, error: "unsupported_media_type" });
  }
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 20_000) return reply(413, { ok: false, error: "too_large" });

  let raw: Json;
  try {
    raw = (await req.json()) as Json;
  } catch {
    return reply(400, { ok: false, error: "invalid_json" });
  }

  const input = normalise(raw);
  // Honeypot filled: answer as if accepted, deliver nothing.
  if (input.website) return reply(200, { ok: true });

  const errors = validate(input);
  if (Object.keys(errors).length) return reply(422, { ok: false, error: "invalid", fields: errors });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) return reply(429, { ok: false, error: "rate_limited" });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return reply(503, { ok: false, error: "not_configured" });
  }

  const { text, html } = render(input);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL.split(",").map((s) => s.trim()),
        reply_to: input.email,
        subject: `New enquiry: ${input.firstName} ${input.lastName}${input.projectType ? ` — ${input.projectType}` : ""}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] provider rejected the message", res.status);
      return reply(502, { ok: false, error: "delivery_failed" });
    }
  } catch (err) {
    console.error("[contact] provider unreachable", err instanceof Error ? err.name : "error");
    return reply(502, { ok: false, error: "delivery_failed" });
  }

  return reply(200, { ok: true });
}
