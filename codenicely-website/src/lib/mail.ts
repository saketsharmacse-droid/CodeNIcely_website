/**
 * Server-only helpers shared by the site's small form endpoints: a same-origin
 * check, a best-effort rate limit, JSON replies, and delivery through the
 * Resend HTTP API (no SDK). Configured only by server environment variables:
 *   RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL
 * Nothing here is ever bundled for the browser.
 */

export type Json = Record<string, unknown>;

export function reply(status: number, body: Json) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Browsers always send Origin on cross-site POSTs; refuse any that differ from this host. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Best-effort, per server instance. Use a shared store if deployed across many instances. */
export function rateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request) => {
    const key = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear();
    return recent.length > max;
  };
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type MailResult = "sent" | "not_configured" | "failed";

export async function sendMail(m: { subject: string; text: string; html: string; replyTo?: string; tag: string }): Promise<MailResult> {
  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) return "not_configured";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL.split(",").map((s) => s.trim()),
        ...(m.replyTo ? { reply_to: m.replyTo } : {}),
        subject: m.subject,
        text: m.text,
        html: m.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[${m.tag}] provider rejected the message`, res.status);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error(`[${m.tag}] provider unreachable`, err instanceof Error ? err.name : "error");
    return "failed";
  }
}
