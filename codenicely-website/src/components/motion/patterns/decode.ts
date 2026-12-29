"use client";

import type { Pattern } from "./index";

/**
 * Decode (AI Studio only): a short technical title resolves out of its own
 * letters, left to right, once, as it comes into view. The real text never
 * leaves the DOM: it turns transparent while an aria-hidden overlay plays the
 * resolve on top, so screen readers, selection, layout and React's text node
 * are untouched, and the overlay is removed when it finishes. Targets are the
 * root's `[data-decode]` elements (single-line titles).
 */
/** The page is still under the intro loader or a transition plate (as RevealObserver judges it). */
const covered = () => {
  const c = document.documentElement.classList;
  return c.contains("pt-covered") || (c.contains("intro-run") && !c.contains("intro-open"));
};

export const decode: Pattern = (root, { ScrollTrigger, below, undo }) => {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-decode]"))) {
    if (!below(el)) continue;
    const text = el.textContent ?? "";
    const pool = Array.from(new Set(text.replace(/\s/g, ""))).join("") || "01";
    let raf = 0;
    let overlay: HTMLSpanElement | null = null;
    let placed = false;
    const finish = () => {
      cancelAnimationFrame(raf);
      clearTimeout(raf);
      overlay?.remove();
      overlay = null;
      el.style.removeProperty("color");
      if (placed) el.style.removeProperty("position");
      placed = false;
    };
    undo(finish);
    ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        // Never play unseen: wait for the page to be uncovered.
        const play = () => {
          if (covered()) {
            raf = window.setTimeout(play, 120) as unknown as number;
            return;
          }
          start();
        };
        play();
      },
    });
    const start = () => {
      if (getComputedStyle(el).position === "static") {
        el.style.position = "relative";
        placed = true;
      }
      overlay = document.createElement("span");
      overlay.setAttribute("aria-hidden", "true");
      overlay.className = "mo-decode";
      el.appendChild(overlay);
      el.style.color = "transparent";
      const t0 = performance.now();
      const dur = Math.min(900, 360 + text.length * 22);
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const fixed = Math.floor(p * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          const frame = Math.floor(now / 45);
          out += i < fixed || ch === " " ? ch : pool[(i * 31 + frame * 17 + ((i * frame) % 13)) % pool.length];
        }
        if (overlay) overlay.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
        else finish();
      };
      raf = requestAnimationFrame(tick);
    };
  }
};
