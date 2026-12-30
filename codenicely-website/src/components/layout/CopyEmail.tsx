"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * The email as a real mailto link, with a separate copy button and live feedback.
 * The address never breaks: it keeps its display size wherever the column is wide
 * enough and steps down only as far as the column needs (container query units),
 * so the last letters of ".com" can never drop to a line of their own.
 */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3 [container-type:inline-size]">
      <a
        href={`mailto:${email}`}
        className="t-display text-display-s link-u whitespace-nowrap [text-transform:none]"
        style={{ fontSize: `min(var(--text-display-s), ${(100 / (email.length * 0.5 + 0.6)).toFixed(2)}cqi)` }}
      >
        {email}
      </a>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-3 t-note shadow-[inset_0_0_0_1px_var(--rule-strong)] hover:shadow-[inset_0_0_0_1px_var(--on-surface)]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
          } catch {
            window.location.href = `mailto:${email}`;
          }
        }}
      >
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}
