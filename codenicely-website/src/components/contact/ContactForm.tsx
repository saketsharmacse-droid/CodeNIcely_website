"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { limits, normalise, projectTypes, validate, type ContactInput, type FieldErrors } from "@/lib/contact";
import { site } from "@/content/site";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import styles from "./ContactForm.module.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "not_configured" }
  | { kind: "failed"; reason: "rate_limited" | "network" | "server" };

const labels: Record<Exclude<keyof ContactInput, "website">, string> = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Mobile number",
  projectType: "Project type",
  message: "Tell us about your vision",
};

/**
 * The enquiry form. Validates as you leave each field and again on submit,
 * moves focus to an error summary when something needs fixing, and reports
 * the real delivery result. If the site has no email delivery configured,
 * it says so and offers a pre-filled email instead of pretending.
 */
export function ContactForm() {
  const uid = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  /** The summary changes only on submit, so nothing above the button moves while the visitor is fixing fields. */
  const [summary, setSummary] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [draft, setDraft] = useState<ContactInput | null>(null);

  // Clear transient state if the route is hidden and shown again.
  useLayoutEffect(
    () => () => {
      setStatus({ kind: "idle" });
      setErrors({});
      setSummary({});
      setTouched({});
    },
    [],
  );

  const read = (form: HTMLFormElement | null) => normalise(form ? Object.fromEntries(new FormData(form).entries()) : {});
  const id = (k: string) => `${uid}-${k}`;

  const onBlur = (k: keyof ContactInput, form: HTMLFormElement | null) => {
    const t = { ...touched, [k]: true };
    setTouched(t);
    const all = validate(read(form));
    setErrors((prev) => ({ ...prev, [k]: all[k] }));
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (status.kind === "sending") return;
    const values = read(ev.currentTarget as HTMLFormElement);
    const form = ev.currentTarget as HTMLFormElement;
    const errs = validate(values);
    setErrors(errs);
    setSummary(errs);
    setTouched({ firstName: true, lastName: true, email: true, phone: true, projectType: true, message: true });
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setDraft(values);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };
      if (res.ok) {
        setStatus({ kind: "sent" });
        // The contact page's door scene answers a real send with a wave (stage/door.ts).
        window.dispatchEvent(new Event("cn:contact-sent"));
        form.reset();
      } else if (res.status === 503 && body.error === "not_configured") {
        setStatus({ kind: "not_configured" });
      } else if (res.status === 422 && body.fields) {
        setErrors(body.fields);
        setSummary(body.fields);
        setStatus({ kind: "idle" });
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      } else {
        setStatus({ kind: "failed", reason: res.status === 429 ? "rate_limited" : "server" });
      }
    } catch {
      setStatus({ kind: "failed", reason: "network" });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const mailto = (() => {
    const v = draft;
    const subject = encodeURIComponent(`Project enquiry${v ? ` from ${v.firstName} ${v.lastName}` : ""}`);
    const body = v
      ? encodeURIComponent(
          `${v.message}\n\n— ${v.firstName} ${v.lastName}\n${v.email}\n${v.phone}${v.projectType ? `\nProject type: ${v.projectType}` : ""}`,
        )
      : "";
    return `mailto:${site.email}?subject=${subject}${body ? `&body=${body}` : ""}`;
  })();

  const errorList = (Object.keys(summary) as (keyof ContactInput)[]).filter((k) => summary[k] && k !== "website");

  const field = (k: Exclude<keyof ContactInput, "website">) => ({
    id: id(k),
    name: k,
    "aria-invalid": touched[k] && errors[k] ? true : undefined,
    "aria-describedby": touched[k] && errors[k] ? id(`${k}-err`) : undefined,
    onBlur: (e: { currentTarget: { form: HTMLFormElement | null } }) => onBlur(k, e.currentTarget.form),
    onInput: (e: { currentTarget: { form: HTMLFormElement | null } }) => {
      if (!errors[k]) return;
      const now = validate(read(e.currentTarget.form))[k];
      if (!now) setErrors((prev) => ({ ...prev, [k]: undefined }));
    },
    className: styles.input,
  });
  const err = (k: Exclude<keyof ContactInput, "website">) =>
    touched[k] && errors[k] ? (
      <p id={id(`${k}-err`)} className={styles.error}>
        {errors[k]}
      </p>
    ) : null;

  if (status.kind === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} className={styles.result} role="status">
        <p className="t-label">Message sent</p>
        <p className="t-display text-display-m mt-3">Thank you. Your message is with our team.</p>
        <p className="mt-4 text-[var(--on-surface-2)]">
          We&rsquo;ll reply to the email address you gave us. If it&rsquo;s urgent, call us on{" "}
          <a className="link-u" href={site.phones[0].href}>
            {site.phones[0].display}
          </a>
          .
        </p>
        <button type="button" className={cn(buttonClass("secondary"), "mt-8")} onClick={() => setStatus({ kind: "idle" })}>
          <span>Send another message</span>
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className={styles.form} aria-labelledby={id("title")}>
      <h2 id={id("title")} className="t-display text-display-s">
        Tell Us About Your Project
      </h2>
      <p className="t-note mt-2 text-[var(--on-surface-2)]">All fields marked * are required.</p>

      {errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} className={styles.summary} role="alert">
          <p className="font-medium">Please fix {errorList.length === 1 ? "this field" : `these ${errorList.length} fields`}:</p>
          <ul className="mt-2 space-y-1">
            {errorList.map((k) => (
              <li key={k}>
                <a className="link-u" href={`#${id(k)}`}>
                  {labels[k as Exclude<keyof ContactInput, "website">]}: {summary[k]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.grid}>
        <div className={styles.field}>
          <label htmlFor={id("firstName")} className={styles.label}>
            First name *
          </label>
          <input {...field("firstName")} autoComplete="given-name" maxLength={limits.name} required />
          {err("firstName")}
        </div>
        <div className={styles.field}>
          <label htmlFor={id("lastName")} className={styles.label}>
            Last name *
          </label>
          <input {...field("lastName")} autoComplete="family-name" maxLength={limits.name} required />
          {err("lastName")}
        </div>
        <div className={styles.field}>
          <label htmlFor={id("email")} className={styles.label}>
            Email *
          </label>
          <input {...field("email")} type="email" inputMode="email" autoComplete="email" maxLength={limits.email} required />
          {err("email")}
        </div>
        <div className={styles.field}>
          <label htmlFor={id("phone")} className={styles.label}>
            Mobile number *
          </label>
          <input
            {...field("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={limits.phone}
            placeholder="+1 682 710 7376"
            required
          />
          {err("phone")}
        </div>
        <div className={cn(styles.field, styles.full)}>
          <label htmlFor={id("projectType")} className={styles.label}>
            Project type
          </label>
          <select {...field("projectType")} defaultValue="">
            <option value="">Select your project type</option>
            {projectTypes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {err("projectType")}
        </div>
        <div className={cn(styles.field, styles.full)}>
          <label htmlFor={id("message")} className={styles.label}>
            Tell us about your vision *
          </label>
          <textarea {...field("message")} rows={6} maxLength={limits.message} required />
          {err("message")}
        </div>
        {/* Honeypot, hidden from people and assistive tech. */}
        <div className={styles.hp} aria-hidden>
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className={buttonClass("primary")}
          disabled={status.kind === "sending"}
          // Keep focus where it is on mousedown: a blur here would re-validate and move the
          // button before mouseup, swallowing the click. Submit validates everything anyway.
          onMouseDown={(e) => e.preventDefault()}
        >
          <span>{status.kind === "sending" ? "Sending…" : "Send message"}</span>
          {status.kind === "sending" ? (
            <Loader2 size={18} strokeWidth={1.5} className="animate-spin" aria-hidden />
          ) : (
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
          )}
        </button>
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status.kind === "not_configured" && (
          <div className={styles.notice} role="alert">
            <p className="font-medium">Your message has not been sent.</p>
            <p className="mt-1 text-[var(--on-surface-2)]">
              Online delivery isn&rsquo;t switched on for this site yet. Your details are still in the form — send them by
              email instead and they&rsquo;ll reach the same team.
            </p>
            <a className={cn(buttonClass("secondary"), "mt-4")} href={mailto}>
              <span>Email {site.email}</span>
            </a>
          </div>
        )}
        {status.kind === "failed" && (
          <div className={styles.notice} role="alert">
            <p className="font-medium">
              {status.reason === "rate_limited"
                ? "Too many messages from this connection. Please wait a few minutes."
                : "Failed to send message. Please try again."}
            </p>
            <p className="mt-1 text-[var(--on-surface-2)]">
              Your details are still in the form. You can also{" "}
              <a className="link-u" href={mailto}>
                email us directly
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
