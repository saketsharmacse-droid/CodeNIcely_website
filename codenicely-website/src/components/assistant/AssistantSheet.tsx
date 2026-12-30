"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { holdScroll } from "@/lib/lenis";
import { AssistantChat } from "./AssistantChat";
import styles from "./Assistant.module.css";

/** Opens the assistant from anywhere: `window.dispatchEvent(new Event(ASK_EVENT))`. */
export const ASK_EVENT = "cn:ask";

/**
 * The assistant as a side sheet: a modal <dialog> (focus trapped, Escape
 * closes, focus returns to what opened it). Mounted once in the layout; the
 * conversation is kept while the page is open.
 */
export function AssistantSheet() {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const letGo = useRef<(() => void) | null>(null);
  const [mounted, setMounted] = useState(false);

  const close = useCallback(() => ref.current?.close(), []);

  useEffect(() => {
    const open = () => {
      const d = ref.current;
      if (!d || d.open) return;
      opener.current = document.activeElement;
      setMounted(true);
      d.showModal();
      letGo.current = holdScroll();
    };
    window.addEventListener(ASK_EVENT, open);
    return () => window.removeEventListener(ASK_EVENT, open);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClose = () => {
      letGo.current?.();
      (opener.current as HTMLElement | null)?.focus?.();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby="assistant-title"
      data-surface="bone"
      data-overlay
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={styles.sheetInner}>
        <div className={styles.sheetHead}>
          <h2 id="assistant-title" className="t-label">
            Ask CodeNicely
          </h2>
          <button type="button" className={styles.close} onClick={close} aria-label="Close the assistant">
            <X size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        {mounted && <AssistantChat onNavigate={close} />}
      </div>
    </dialog>
  );
}

/** A button that opens the sheet. */
export function AskButton({ className, children, onBeforeOpen }: { className?: string; children: React.ReactNode; onBeforeOpen?: () => void }) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        onBeforeOpen?.();
        // Let a closing menu finish handing focus back before the sheet takes it.
        requestAnimationFrame(() => window.dispatchEvent(new Event(ASK_EVENT)));
      }}
    >
      {children}
    </button>
  );
}
