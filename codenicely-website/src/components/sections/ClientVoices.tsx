"use client";

import { keepTail } from "@/lib/typeset";
import { useId, useLayoutEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { m, LazyMotion, AnimatePresence, MotionConfig } from "motion/react";

const loadMotionFeatures = () => import("@/lib/motionFeatures").then((mod) => mod.default);
import type { Testimonial } from "@/content/company";
import { cn } from "@/lib/cn";

/**
 * Client voices, one at a time, chosen by the reader. No autoplay. The
 * quotes are the ones published on the official site, verbatim.
 */
export function ClientVoices({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const id = useId();
  const t = items[i];

  // Reset when the route is hidden and shown again.
  useLayoutEffect(() => () => setI(0), []);

  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <div className="grid-page gap-y-10">
          <div className="col-span-full lg:col-span-3">
            <ul className="flex flex-col border-t border-[var(--rule)]" aria-label="Choose a client">
              {items.map((it, k) => (
                <li key={it.name} className="border-b border-[var(--rule)]">
                  <button
                    type="button"
                    aria-pressed={k === i}
                    aria-controls={id}
                    onClick={() => setI(k)}
                    className={cn(
                      "flex w-full items-baseline justify-between gap-4 py-3 text-left transition-colors",
                      k === i ? "text-[var(--on-surface)]" : "text-[var(--on-surface-2)] hover:text-[var(--on-surface)]",
                    )}
                  >
                    <span>
                      <span className="block text-small font-medium">{it.company}</span>
                      <span className="t-note">{it.name}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-full lg:col-span-8 lg:col-start-5">
            <div id={id} aria-live="polite" className="min-h-[18rem] md:min-h-[16rem]">
              <AnimatePresence mode="wait" initial={false}>
                <m.figure
                  key={t.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <blockquote className="t-display text-display-s md:text-[clamp(1.5rem,1.1rem+1.1vw,2.25rem)] md:leading-[1.2]">
                    <span aria-hidden>&ldquo;</span>
                    {keepTail(t.quote, 14)}
                    <span aria-hidden>&rdquo;</span>
                  </blockquote>
                  <figcaption className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-medium">{t.name}</span>
                    <span className="t-note text-[var(--on-surface-2)]">
                      {t.role}, {t.company}
                    </span>
                  </figcaption>
                </m.figure>
              </AnimatePresence>
            </div>
            <div className="mt-10 flex items-center gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                className="grid size-11 place-items-center rounded-[var(--radius-control)] shadow-[inset_0_0_0_1px_var(--rule-strong)] hover:shadow-[inset_0_0_0_1px_var(--on-surface)]"
                aria-label="Previous client"
              >
                <ArrowLeft size={18} strokeWidth={1.5} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="grid size-11 place-items-center rounded-[var(--radius-control)] shadow-[inset_0_0_0_1px_var(--rule-strong)] hover:shadow-[inset_0_0_0_1px_var(--on-surface)]"
                aria-label="Next client"
              >
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
              </button>
              <p className="t-note t-tabular ml-2 text-[var(--on-surface-2)]" aria-hidden>
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
