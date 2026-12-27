"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import formStyles from "@/components/contact/ContactForm.module.css";
import { cn } from "@/lib/cn";
import { limits, projectTypes, validate, type ContactInput, type FieldErrors } from "@/lib/contact";
import { site } from "@/content/site";
import styles from "./Assistant.module.css";

/*
  The site assistant's conversation. It lives only in this tab: nothing is
  stored, and the whole (short) conversation is sent with each message to
  /api/assistant, which answers from the site's own content.

  The assistant can show links and draft a project brief. A brief is a card
  the visitor edits; it is sent to the team only when the visitor presses
  "Send to the team", through the same /api/contact route as the form.
*/

type Brief = { projectType: string; summary: string; firstName: string; lastName: string; email: string; phone: string };
type Turn = {
  role: "user" | "assistant";
  text: string;
  links?: { path: string; label: string }[];
  brief?: Brief;
  note?: string;
};

const MAX_TURNS = 20;
const SUGGESTIONS = ["What does CodeNicely build?", "How does a first project work?", "I have a project in mind"];

/** What the server sees of an assistant turn: its words, and what it showed. */
function wire(t: Turn) {
  if (t.role === "user") return { role: "user" as const, content: t.text };
  const extra = [
    ...(t.links ?? []).map((l) => `[Showed a link: ${l.label} (${l.path})]`),
    ...(t.brief ? ["[Showed a draft brief card to the visitor. It has not been sent.]"] : []),
  ];
  const content = [t.text.trim(), ...extra].filter(Boolean).join("\n") || "[No reply]";
  return { role: "assistant" as const, content };
}

const OFFLINE = `The assistant isn't switched on yet, so it can't answer right now. You can email ${site.email}, call ${site.phones[0].display}, or use the contact form.`;

export function AssistantChat({ variant = "sheet", onNavigate }: { variant?: "sheet" | "inline"; onNavigate?: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const uid = useId();
  const userTurns = turns.filter((t) => t.role === "user").length;
  const atLimit = userTurns >= MAX_TURNS;

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns]);

  async function ask(text: string) {
    const q = text.trim().slice(0, limits.message);
    if (!q || busy || atLimit) return;
    const history: Turn[] = [...turns, { role: "user", text: q }];
    setTurns([...history, { role: "assistant", text: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const patch = (f: (t: Turn) => Turn) =>
      setTurns((all) => {
        const next = all.slice();
        next[next.length - 1] = f(next[next.length - 1]);
        return next;
      });
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(wire) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        if (err.error === "not_configured") setOffline(true);
        patch((t) => ({
          ...t,
          note:
            err.error === "not_configured"
              ? OFFLINE
              : err.error === "rate_limited" || err.error === "busy"
                ? "The assistant is busy right now. Please try again in a few minutes, or use the contact form."
                : "Something went wrong and there's no answer. Please try again.",
        }));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const e = JSON.parse(line) as Record<string, string>;
          if (e.t === "text") patch((t) => ({ ...t, text: t.text + e.v }));
          else if (e.t === "link") patch((t) => ({ ...t, links: [...(t.links ?? []), { path: e.path, label: e.label }] }));
          else if (e.t === "brief")
            patch((t) => ({
              ...t,
              brief: { projectType: e.projectType, summary: e.summary, firstName: e.firstName, lastName: e.lastName, email: e.email, phone: e.phone },
            }));
          else if (e.t === "refusal") patch((t) => ({ ...t, note: "I can't help with that here. Ask me about CodeNicely's work, or contact the team." }));
          else if (e.t === "error") {
            if (e.code === "not_configured") setOffline(true);
            patch((t) => ({ ...t, note: e.code === "not_configured" ? OFFLINE : "The answer was cut short. Please try again." }));
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") patch((t) => ({ ...t, note: "The connection dropped. Please try again." }));
    } finally {
      setBusy(false);
      abortRef.current = null;
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  return (
    <div className={cn(styles.chat, variant === "inline" && styles.inline)}>
      <div ref={logRef} className={styles.log} role="log" aria-live="polite" aria-relevant="additions text" data-lenis-prevent>
        {turns.length === 0 && (
          <div className={styles.intro}>
            <p className="t-display text-display-s">Ask about our work.</p>
            <p className="mt-2 text-small text-[var(--on-surface-2)]">
              Answers come from this website&rsquo;s own pages. If you have a project in mind, I can draft a brief for you to check; nothing is sent
              to the team unless you press Send.
            </p>
            <ul className={styles.suggest}>
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" className={styles.chip} onClick={() => ask(s)} disabled={busy || offline}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={cn(styles.turn, t.role === "user" ? styles.user : styles.assistant)}>
            <p className="sr-only">{t.role === "user" ? "You said:" : "Assistant:"}</p>
            {t.text && <p className={styles.text}>{t.text}</p>}
            {t.role === "assistant" && !t.text && !t.note && !t.links && !t.brief && busy && i === turns.length - 1 && (
              <p className={styles.thinking} aria-label="Writing an answer">
                <span />
                <span />
                <span />
              </p>
            )}
            {t.links && (
              <ul className={styles.links}>
                {t.links.map((l) => (
                  <li key={l.path}>
                    <Link href={l.path} className="link-u inline-flex items-center gap-2" onClick={onNavigate}>
                      {l.label}
                      <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {t.brief && <BriefCard draft={t.brief} uid={`${uid}-${i}`} />}
            {t.note && <p className={styles.note}>{t.note}</p>}
          </div>
        ))}
      </div>

      {atLimit ? (
        <div className={styles.limit}>
          <p className="text-small text-[var(--on-surface-2)]">This conversation has reached its length limit.</p>
          <button type="button" className={buttonClass("secondary")} onClick={() => setTurns([])}>
            <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Start again
          </button>
        </div>
      ) : (
        <form className={styles.composer} onSubmit={onSubmit}>
          <label htmlFor={`${uid}-q`} className="sr-only">
            Your question
          </label>
          <textarea
            id={`${uid}-q`}
            ref={inputRef}
            className={styles.input}
            rows={2}
            maxLength={2000}
            value={input}
            placeholder={offline ? "The assistant is offline" : "Ask a question"}
            disabled={offline}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void ask(input);
              }
            }}
          />
          <button type="submit" className={styles.send} disabled={busy || offline || !input.trim()} aria-label="Send question">
            <ArrowUp size={18} strokeWidth={1.75} aria-hidden />
          </button>
        </form>
      )}
      <p className={styles.fine}>
        Answers can be incomplete; the pages and the team are the authority. Conversations aren&rsquo;t stored.
      </p>
    </div>
  );
}

/** The drafted brief: every field editable, sent only by the visitor's own press. */
function BriefCard({ draft, uid }: { draft: Brief; uid: string }) {
  const [v, setV] = useState<ContactInput>({
    firstName: draft.firstName,
    lastName: draft.lastName,
    email: draft.email,
    phone: draft.phone,
    projectType: draft.projectType,
    message: draft.summary,
    website: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"draft" | "sending" | "sent" | "offline" | "failed">("draft");
  const set = (k: keyof ContactInput) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));

  async function send() {
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      if (res.ok) setStatus("sent");
      else if (res.status === 503) setStatus("offline");
      else {
        const body = (await res.json().catch(() => ({}))) as { fields?: FieldErrors };
        if (body.fields) setErrors(body.fields);
        setStatus("failed");
      }
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent")
    return (
      <div className={styles.brief} role="status">
        <p className="t-label">Sent</p>
        <p className="mt-2">Your brief is with the team. They&rsquo;ll reply by email.</p>
      </div>
    );

  const f = (k: keyof ContactInput, label: string, extra: Record<string, unknown> = {}) => (
    <div className={formStyles.field}>
      <label htmlFor={`${uid}-${k}`} className={formStyles.label}>
        {label}
      </label>
      <input
        id={`${uid}-${k}`}
        className={formStyles.input}
        value={v[k] ?? ""}
        onChange={set(k)}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
        {...extra}
      />
      {errors[k] && (
        <p id={`${uid}-${k}-err`} className={formStyles.error}>
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <section className={styles.brief} aria-labelledby={`${uid}-title`}>
      <p id={`${uid}-title`} className="t-label">
        Draft brief · not sent
      </p>
      <p className="mt-2 text-small text-[var(--on-surface-2)]">Check and complete it. Nothing reaches the team until you press Send.</p>
      <div className={styles.briefGrid}>
        {f("firstName", "First name", { autoComplete: "given-name", maxLength: limits.name })}
        {f("lastName", "Last name", { autoComplete: "family-name", maxLength: limits.name })}
        {f("email", "Email", { type: "email", autoComplete: "email", maxLength: limits.email })}
        {f("phone", "Mobile, with country code", { type: "tel", autoComplete: "tel", maxLength: limits.phone })}
        <div className={cn(formStyles.field, formStyles.full)}>
          <label htmlFor={`${uid}-projectType`} className={formStyles.label}>
            Project type
          </label>
          <select id={`${uid}-projectType`} className={formStyles.input} value={v.projectType} onChange={set("projectType")}>
            <option value="">Choose one (optional)</option>
            {projectTypes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div className={cn(formStyles.field, formStyles.full)}>
          <label htmlFor={`${uid}-message`} className={formStyles.label}>
            About the project
          </label>
          <textarea
            id={`${uid}-message`}
            className={formStyles.input}
            rows={5}
            value={v.message}
            onChange={set("message")}
            maxLength={limits.message}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? `${uid}-message-err` : undefined}
          />
          {errors.message && (
            <p id={`${uid}-message-err`} className={formStyles.error}>
              {errors.message}
            </p>
          )}
        </div>
      </div>
      {status === "offline" && (
        <p className={styles.note} role="alert">
          Not sent: email delivery isn&rsquo;t set up on this site yet. Please email {site.email} instead.
        </p>
      )}
      {status === "failed" && (
        <p className={styles.note} role="alert">
          Not sent. Check the fields above and try again, or email {site.email}.
        </p>
      )}
      <button type="button" className={cn(buttonClass("primary"), "mt-5")} onClick={send} disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send to the team"}
      </button>
    </section>
  );
}
