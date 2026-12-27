"use client";

import { useEffect, useRef, type ElementType } from "react";
import { loadGsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";

/**
 * A statement that is read as the page moves: words go from the secondary
 * text colour to the primary one, tied to scroll position (scrub, no pin).
 * Both colours pass contrast, so unread words are never illegible, and the
 * text is complete and static without JS or under reduced motion.
 */
export function WordFill({ text, as: Tag = "p", className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll<HTMLElement>("[data-w]");
    const cs = getComputedStyle(el);
    const from = cs.getPropertyValue("--on-surface-2").trim() || "#5b5248";
    const to = cs.getPropertyValue("--on-surface").trim() || "#17130f";
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          words,
          { color: from },
          {
            color: to,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 42%", scrub: 0.4 },
          },
        );
      }, el);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const words = text.split(/\s+/);
  return (
    <Tag ref={ref} className={cn(className)}>
      {words.map((w, i) => (
        <span key={i} data-w>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
