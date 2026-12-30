"use client";

import { type RefObject, useEffect } from "react";
import { loadGsap } from "@/lib/gsap";
import { DEPART, FADE, SCRUB, SETTLE } from "@/lib/motion";
import { hydrated } from "@/lib/hydrated";

/**
 * How words behave inside a world. Each world has its own manner, set with
 * `data-say` on the element, and all of them are tied to the scroll:
 *
 *   mist     words come out of the mist one after another as you walk up to
 *            them, and thin back into it once you have passed.
 *   surface  lines rise through a waterline and settle, then drift up and away.
 *   stencil  letters are struck one after another, each a quick flash of paint.
 *
 * The text is real text in reading order. Under reduced motion, or without
 * scripts, it is simply there.
 */
export function WorldText({ root }: { root: RefObject<HTMLElement | null> }) {
  useEffect(() => {
    const r = root.current;
    if (!r || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    let ctx: { revert: () => void } | null = null;
    const undo: (() => void)[] = [];
    Promise.all([loadGsap(), import("gsap/SplitText")]).then(([{ gsap }, { SplitText }]) => {
      if (dead) return;
      gsap.registerPlugin(SplitText);
      const fine = window.matchMedia("(min-width: 64rem)").matches;
      ctx = gsap.context(() => {
        r.querySelectorAll<HTMLElement>("[data-say]").forEach((el) => {
          if (fine && el.closest("[data-place], [data-set]")) return; // it is part of the scene already
          if (!hydrated(el) || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
          const kind = el.dataset.say;
          const into = { trigger: el, start: "top 96%", end: "top 58%", scrub: SCRUB };
          const away = { trigger: el, start: "bottom 24%", end: "bottom -6%", scrub: SCRUB };
          if (kind === "mist") {
            const t = SplitText.create(el, { type: "words", wordsClass: "say-w" });
            const soft = fine && t.words.length < 14;
            gsap.fromTo(t.words, { opacity: 0, y: "0.22em", ...(soft ? { filter: "blur(10px)" } : {}) }, { opacity: 1, y: 0, ...(soft ? { filter: "blur(0px)" } : {}), ease: SETTLE, stagger: 0.1, duration: 0.8, scrollTrigger: into });
            gsap.fromTo(el, { opacity: 1 }, { opacity: 0, ease: DEPART, immediateRender: false, scrollTrigger: away });
          } else if (kind === "surface") {
            const t = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "say-l" });
            gsap.fromTo(t.lines, { yPercent: 124, skewX: -7 }, { yPercent: 0, skewX: 0, ease: SETTLE, stagger: 0.14, duration: 0.8, scrollTrigger: into });
            gsap.fromTo(el, { opacity: 1, y: 0 }, { opacity: 0, y: -46, ease: DEPART, immediateRender: false, scrollTrigger: away });
          } else if (kind === "stencil") {
            const t = SplitText.create(el, { type: "words,chars", charsClass: "say-c" });
            gsap.fromTo(t.chars, { opacity: 0 }, { opacity: 1, ease: FADE, stagger: 0.05, duration: 0.22, scrollTrigger: { ...into, end: "top 56%" } });
          }
        });
      }, r);
    });
    return () => {
      dead = true;
      ctx?.revert();
      undo.forEach((f) => f());
    };
  }, [root]);
  return null;
}
