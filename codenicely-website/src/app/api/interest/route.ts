import { esc, rateLimiter, reply, sameOrigin, sendMail, type Json } from "@/lib/mail";

/**
 * POST /api/interest — "tell me when it's ready" for the Founder Circle,
 * Resources Hub and The Build Podcast, which are still in preparation.
 * Takes one email address and the list's name, and forwards it to the
 * company inbox (CONTACT_TO_EMAIL) through Resend. Nothing is stored on the
 * site. Without the Resend variables it answers 503 "not_configured", and the
 * form tells the visitor the address was not recorded.
 */

const LISTS = {
  "founder-circle": "Founder Circle",
  resources: "Resources Hub",
  podcast: "The Build Podcast",
} as const;
type List = keyof typeof LISTS;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const limited = rateLimiter(5, 10 * 60 * 1000);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply(403, { ok: false, error: "forbidden" });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) {
    return reply(415, { ok: false, error: "unsupported_media_type" });
  }
  if (Number(req.headers.get("content-length") ?? 0) > 2_000) return reply(413, { ok: false, error: "too_large" });

  let raw: Json;
  try {
    raw = (await req.json()) as Json;
  } catch {
    return reply(400, { ok: false, error: "invalid_json" });
  }

  const email = typeof raw.email === "string" ? raw.email.trim().slice(0, 300) : "";
  const list = typeof raw.list === "string" && raw.list in LISTS ? (raw.list as List) : null;
  if (typeof raw.website === "string" && raw.website) return reply(200, { ok: true });
  if (!list) return reply(422, { ok: false, error: "invalid" });
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return reply(422, { ok: false, error: "invalid", fields: { email: "Enter an email address like name@company.com." } });
  }
  if (limited(req)) return reply(429, { ok: false, error: "rate_limited" });

  const name = LISTS[list];
  const result = await sendMail({
    tag: "interest",
    subject: `Waitlist: ${name}`,
    replyTo: email,
    text: `${email} asked to hear when ${name} is ready.\n\nSent from the ${name} page on the website.\n`,
    html: `<p style="font-family:system-ui,sans-serif;font-size:14px"><strong>${esc(email)}</strong> asked to hear when ${esc(name)} is ready.</p><p style="font-family:system-ui,sans-serif;font-size:13px;color:#5b5248">Sent from the ${esc(name)} page on the website.</p>`,
  });
  if (result === "not_configured") return reply(503, { ok: false, error: "not_configured" });
  if (result === "failed") return reply(502, { ok: false, error: "delivery_failed" });
  return reply(200, { ok: true });
}
