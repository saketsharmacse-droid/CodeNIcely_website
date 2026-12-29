"use client";

import { SETTLE } from "@/lib/motion";
import { readScrub, type Pattern } from "./index";

/**
 * Figures: a row of published figures. Each number is uncovered from its
 * baseline up (a clip, so the figure is never moved off its rule), then its
 * caption rises to meet it. The counting stays with Counter / CountText,
 * which runs when the figure comes into view. Items are the root's children;
 * the number is `dd` (or `[data-fig]`), the caption `dt` (or `[data-cap]`).
 */
export const figures: Pattern = (root, { gsap, below, claim }) => {
  const items = (Array.from(root.children) as HTMLElement[]).filter(below);
  items.forEach((item, i) => {
    claim(item);
    const fig = item.querySelector<HTMLElement>("[data-fig], dd");
    const cap = item.querySelector<HTMLElement>("[data-cap], dt");
    const tl = gsap.timeline({ defaults: { ease: SETTLE }, scrollTrigger: readScrub(root, `top+=${i * 24} 95%`, `clamp(top+=${i * 24} 62%)`) });
    if (fig) tl.fromTo(fig, { clipPath: "inset(0% -8% 100% -8%)", y: "0.18em" }, { clipPath: "inset(-12% -8% -12% -8%)", y: 0, duration: 0.7 }, 0);
    if (cap) tl.fromTo(cap, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, 0.35);
  });
};
