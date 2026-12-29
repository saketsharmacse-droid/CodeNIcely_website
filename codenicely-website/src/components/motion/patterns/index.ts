"use client";

import type { Gsap } from "@/lib/gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextType } from "gsap/SplitText";
import { SCRUB } from "@/lib/motion";
import { ledger } from "./ledger";
import { focus } from "./focus";
import { cascade } from "./cascade";
import { run } from "./run";
import { decode } from "./decode";
import { thread } from "./thread";
import { figures } from "./figures";

/**
 * Information patterns (docs/STORYTELLING_PROPOSAL.md §3).
 *
 * Each pattern is one small module, switched on by `data-motion="<name>"` on
 * the element that holds the information and configured with `data-motion-*`
 * attributes. They run inside ScrollStory's single GSAP context, so they are
 * reverted with everything else on a route change, and they never run under
 * reduced motion. A pattern claims the elements it animates, so the generic
 * block rise skips them and no property has two owners.
 */
export type PatternApi = {
  gsap: Gsap;
  ScrollTrigger: typeof ScrollTriggerType;
  SplitText: typeof SplitTextType;
  /** Phones and small tablets (< 768 px): shorter distances. */
  narrow: boolean;
  /** Wide screens (>= 1024 px), where rows sit side by side. */
  wide: boolean;
  /** True when the element starts below the first screen (not yet seen). */
  below: (el: Element) => boolean;
  /** Takes an element from the CSS reveal and the generic block rise. */
  claim: (el: HTMLElement) => void;
  /** Registers work to undo on revert (DOM added outside GSAP). */
  undo: (f: () => void) => void;
};

export type Pattern = (root: HTMLElement, api: PatternApi) => void;

const patterns: Record<string, Pattern> = { ledger, focus, cascade, run, decode, thread, figures };

export function runPatterns(api: PatternApi) {
  for (const root of Array.from(document.querySelectorAll<HTMLElement>("main [data-motion]"))) {
    const p = patterns[root.dataset.motion ?? ""];
    if (p) p(root, api);
  }
}

/** Shared scrub for text that is read: trails the scroll slightly, done by 60% of the screen. */
export const readScrub = (trigger: Element, start = "top 92%", end = "clamp(top 60%)") => ({ trigger, start, end, scrub: SCRUB });
