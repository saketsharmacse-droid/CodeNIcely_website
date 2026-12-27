"use client";

import { useEffect, useRef } from "react";

/**
 * Keeps stacked sticky panels honest: a panel taller than the screen sticks
 * only once its bottom edge is in view, so nothing in it is ever hidden under
 * the next panel. Place it inside the stack; it adjusts its [data-stack] siblings.
 */
export function StickyStack() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const items = Array.from(host.querySelectorAll<HTMLElement>(":scope > [data-stack]"));
    const set = () => {
      const vh = window.innerHeight;
      for (const el of items) el.style.top = `${Math.min(0, vh - el.offsetHeight)}px`;
    };
    const ro = new ResizeObserver(set);
    items.forEach((el) => ro.observe(el));
    window.addEventListener("resize", set);
    set();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
      items.forEach((el) => (el.style.top = ""));
    };
  }, []);
  return <span ref={ref} hidden />;
}
