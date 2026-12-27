"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import styles from "@/components/contact/ContactForm.module.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "invalid"; message: string }
  | { kind: "not_configured" }
  | { kind: "failed"; rateLimited: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * One email address, sent to the company inbox so someone can write back when
 * the page's project is ready. It says plainly what happens: nothing is
 * stored on the site, and if delivery is not set up the address is not kept.
 */
export function InterestForm({ list, name }: { list: "founder-circle" | "resources" | "podcast"; name: string }) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const statusRef = useRef<HTMLDivElement>(null);
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Waitlist: ${name}`)}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "sending") return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!EMAIL.test(email)) {
      setStatus({ kind: "invalid", message: "Enter an email address like name@company.com." });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, list, website: String(form.get("website") ?? "") }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: { email?: string } };
      if (res.ok) setStatus({ kind: "sent" });
      else if (res.status === 503 && body.error === "not_configured") setStatus({ kind: "not_configured" });
      else if (res.status === 422) setStatus({ kind: "invalid", message: body.fields?.email ?? "Enter an email address like name@company.com." });
      else setStatus({ kind: "failed", rateLimited: res.status === 429 });
    } catch {
      setStatus({ kind: "failed", rateLimited: false });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  if (status.kind === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="outline-none">
        <p className="t-display text-display-s">Thank you. We&rsquo;ll write when it&rsquo;s ready.</p>
        <p className="mt-3 text-[var(--on-surface-2)]">Your address went to our team&rsquo;s inbox and is used for nothing else.</p>
      </div>
    );
  }

  const invalid = status.kind === "invalid";
  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby={`${id}-t`}>
      <p id={`${id}-t`} className="font-medium">
        Tell me when {name} is ready
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className={cn(styles.field, "flex-1")}>
          <label htmlFor={`${id}-e`} className="sr-only">
            Email address
          </label>
          <input
            id={`${id}-e`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            maxLength={254}
            className={styles.input}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-err` : `${id}-n`}
          />
          {invalid && (
            <p id={`${id}-err`} className={styles.error}>
              {status.message}
            </p>
          )}
        </div>
        <div className={styles.hp} aria-hidden>
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button type="submit" className={cn(buttonClass("primary"), "shrink-0")} disabled={status.kind === "sending"} aria-busy={status.kind === "sending"}>
          <span>{status.kind === "sending" ? "Sending…" : "Notify me"}</span>
          {status.kind === "sending" && <Loader2 size={18} strokeWidth={1.5} className="animate-spin" aria-hidden />}
        </button>
      </div>
      <p id={`${id}-n`} className="t-note mt-3 text-[var(--on-surface-2)]">
        One email when it launches. Your address goes only to our team.
      </p>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status.kind === "not_configured" && (
          <div className={styles.notice} role="alert">
            <p className="font-medium">Your address has not been recorded.</p>
            <p className="mt-1 text-[var(--on-surface-2)]">
              Sign-ups from this page are not connected yet. Write to us instead and we&rsquo;ll add you.
            </p>
            <a className={cn(buttonClass("secondary"), "mt-4")} href={mailto}>
              Email {site.email}
            </a>
          </div>
        )}
        {status.kind === "failed" && (
          <div className={styles.notice} role="alert">
            <p className="font-medium">{status.rateLimited ? "Too many attempts. Please wait a few minutes." : "That didn’t go through."}</p>
            <p className="mt-1 text-[var(--on-surface-2)]">
              You can also write to{" "}
              <a className="link-u" href={mailto}>
                {site.email}
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
