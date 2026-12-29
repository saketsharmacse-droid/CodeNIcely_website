"use client";

import { SETTLE } from "@/lib/motion";
import { readScrub, type Pattern } from "./index";

/**
 * Cascade: ruled rows of a title and its explanation (Q&A, perks, roles,
 * spec rows). Instead of the whole row rising as a block, the title rises out
 * of its line mask first and the explanation follows line by line, so the
 * primary information always leads the secondary. The row's rule is drawn by
 * D1 (`data-rules` on the list). Lines are split as inline masks at the
 * text's own width and re-split on resize (autoSplit).
 *
 * Markup: the rows are the root's children; the title is `[data-title]` (or
 * the first h3 / dt), the explanation every `[data-body]` (or p / dd).
 */
export const cascade: Pattern = (root, { gsap, SplitText, below, claim }) => {
  for (const row of Array.from(root.children) as HTMLElement[]) {
    if (!below(row)) continue;
    claim(row);
    const title = row.querySelector<HTMLElement>("[data-title]") ?? row.querySelector<HTMLElement>("h3, dt");
    const bodies = Array.from(row.querySelectorAll<HTMLElement>("[data-body]"));
    const rest = bodies.length ? bodies : Array.from(row.querySelectorAll<HTMLElement>("p, dd")).filter((el) => !title?.contains(el));
    const targets = [title, ...rest].filter((el): el is HTMLElement => !!el && !!el.textContent?.trim());
    if (!targets.length) continue;
    SplitText.create(targets, {
      type: "lines",
      mask: "lines",
      linesClass: "mo-line",
      autoSplit: true,
      onSplit: (self) => {
        const head = self.lines.filter((l) => title?.contains(l));
        const tail = self.lines.filter((l) => !title?.contains(l));
        const tl = gsap.timeline({ defaults: { ease: SETTLE }, scrollTrigger: readScrub(row) });
        if (head.length) tl.fromTo(head, { yPercent: 106 }, { yPercent: 0, stagger: 0.1, duration: 0.6 }, 0);
        if (tail.length) tl.fromTo(tail, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5 }, head.length ? 0.28 : 0);
        return tl;
      },
    });
  }
};
