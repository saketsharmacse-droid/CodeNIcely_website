"use client";

import { SETTLE } from "@/lib/motion";
import { readScrub, type Pattern } from "./index";

/**
 * Ledger: figures and their captions, row by row. The row's rule draws from
 * the left, the figure rises out of its own line mask, and the caption slides
 * out from the figure's edge, so number and words arrive as one statement.
 * Markup: rows with [data-rule] (an absolutely placed 1 px line), [data-fig]
 * inside a clipping mask and [data-cap]. No counting: these are long-form
 * figures already counted once at the top of the page.
 */
export const ledger: Pattern = (root, { gsap, narrow, below, claim }) => {
  for (const row of Array.from(root.children) as HTMLElement[]) {
    if (!below(row)) continue;
    claim(row);
    const rule = row.querySelector("[data-rule]");
    const fig = row.querySelector("[data-fig]");
    const cap = row.querySelector("[data-cap]");
    const tl = gsap.timeline({ defaults: { ease: SETTLE }, scrollTrigger: readScrub(row, "top 95%", "clamp(top 62%)") });
    if (rule) tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
    if (fig) tl.fromTo(fig, { yPercent: 108 }, { yPercent: 0, duration: 0.65 }, 0.05);
    if (cap) tl.fromTo(cap, { x: fig ? (narrow ? -10 : -28) : 0, y: fig ? 0 : 14, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.55 }, fig ? 0.4 : 0.15);
  }
};
