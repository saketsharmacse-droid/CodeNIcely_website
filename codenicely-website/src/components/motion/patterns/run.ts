"use client";

import { SETTLE } from "@/lib/motion";
import { readScrub, type Pattern } from "./index";

/**
 * Run: a run of short items (stack chips, groups of examples, audiences)
 * arrives in reading order, each from just below its baseline. The items are
 * the root's children; the root and the items are claimed so neither also rises as a block.
 */
export const run: Pattern = (root, { gsap, narrow, below, claim }) => {
  if (!below(root)) return;
  claim(root);
  const items = Array.from(root.children) as HTMLElement[];
  if (!items.length) return;
  items.forEach(claim);
  gsap.fromTo(
    items,
    { y: narrow ? 10 : 16, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, ease: SETTLE, stagger: 0.08, scrollTrigger: readScrub(root, "top 94%", "clamp(top 64%)") },
  );
};
