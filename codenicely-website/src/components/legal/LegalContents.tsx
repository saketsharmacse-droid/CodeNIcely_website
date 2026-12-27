"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; n: string; text: string };

/**
 * The legal contents list. On wide screens, where the list stays beside the
 * text, an ember bar marks the section being read and slides to the next one
 * (MOTION_PLAN.md, D5). The current link also carries aria-current. Under
 * reduced motion the bar moves without sliding.
 */
export function LegalContents({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [bar, setBar] = useState<{ y: number; h: number } | null>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const els = items.map((it) => document.getElementById(it.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    // The section whose top has most recently passed a line a third of the way down the screen.
    let raf = 0;
    const pick = () => {
      raf = 0;
      const line = window.innerHeight / 3;
      let cur = els[0].id;
      for (const e of els) if (e.getBoundingClientRect().top <= line) cur = e.id;
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  useEffect(() => {
    const ol = list.current;
    const li = active ? ol?.querySelector<HTMLElement>(`[data-id="${active}"]`) : null;
    setBar(li ? { y: li.offsetTop, h: li.offsetHeight } : null);
  }, [active]);

  return (
    <ol ref={list} className="relative space-y-2 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
      <span
        aria-hidden
        className="pointer-events-none absolute -left-4 top-0 hidden w-[2px] bg-[var(--color-ember)] transition-[translate,height,opacity] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none lg:block"
        style={{ translate: `0 ${bar?.y ?? 0}px`, height: bar?.h ?? 0, opacity: bar ? 1 : 0 }}
      />
      {items.map((it) => (
        <li key={it.id} data-id={it.id} className="flex gap-3 text-small">
          <span
            className={`t-note t-tabular pt-[0.2em] transition-colors duration-300 ${active === it.id ? "text-[var(--accent-text)]" : "text-[var(--on-surface-2)]"}`}
          >
            {it.n}
          </span>
          <a href={`#${it.id}`} className="link-u" aria-current={active === it.id ? "location" : undefined}>
            {it.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
