"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadGsap } from "@/lib/gsap";
import { hydrated } from "@/lib/hydrated";
import styles from "./ScrollStory.module.css";

type Ctx = { revert: () => void };

/**
 * The storyline layer. Content below the first screen is handed from the CSS
 * reveal to ScrollTrigger and tied to the scroll position: blocks rise as
 * they are read, display headings arrive line by line from behind a mask,
 * marked media drift (parallax), and carbon and forge plates open from an
 * inset card to full bleed. Nothing is pinned and scroll speed is never
 * changed. Anything already on screen is left exactly as the server drew it,
 * and under reduced motion none of this runs (the CSS reveal shows content
 * at once).
 */
export function ScrollStory() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const ctx = useRef<Ctx | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const run = () =>
      Promise.all([loadGsap(), import("gsap/SplitText")]).then(([{ gsap, ScrollTrigger }, { SplitText }]) => {
        if (cancelled) return;
        gsap.registerPlugin(SplitText);
        ctx.current?.revert();
        const fold = window.innerHeight * 0.92;
        const below = (el: Element) => el.getBoundingClientRect().top > fold && !el.hasAttribute("data-in");

        ctx.current = gsap.context(() => {
          // Progress along the page.
          if (bar.current) {
            gsap.set(bar.current, { scaleX: 0 });
            ScrollTrigger.create({
              start: 0,
              end: "max",
              onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
            });
          }

          // Display headings: line masks.
          const heads = Array.from(document.querySelectorAll<HTMLElement>("main h2.t-display[data-reveal], main p.t-display[data-reveal]")).filter(
            // Never split a heading React has not hydrated yet.
            (el) => below(el) && hydrated(el),
          );
          for (const h of heads) {
            h.setAttribute("data-scrub", "");
            gsap.set(h, { autoAlpha: 1, y: 0 });
            SplitText.create(h, {
              type: "lines",
              mask: "lines",
              linesClass: "st-line",
              autoSplit: true,
              onSplit: (self) =>
                gsap.fromTo(
                  self.lines,
                  { yPercent: 108 },
                  {
                    yPercent: 0,
                    ease: "none",
                    stagger: 0.12,
                    scrollTrigger: { trigger: h, start: "top 94%", end: "clamp(top 58%)", scrub: 0.8 },
                  },
                ),
            });
          }

          // Blocks: rise and settle with the scroll.
          const blocks = Array.from(document.querySelectorAll<HTMLElement>("main [data-reveal]")).filter(
            (el) => !el.hasAttribute("data-scrub") && below(el),
          );
          for (const el of blocks) {
            el.setAttribute("data-scrub", "");
            const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
            const offset = Math.min(160, Math.round(delay * 0.6));
            const st = { trigger: el, start: `top+=${offset} 97%`, end: `clamp(top+=${offset} 66%)`, scrub: 0.9 };
            if (el.dataset.reveal === "clip" || el.dataset.reveal === "media") {
              gsap.fromTo(el, { "--cover": 1 }, { "--cover": 0, ease: "none", scrollTrigger: st });
            } else if (el.dataset.reveal === "fade") {
              gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: st });
            } else {
              gsap.fromTo(el, { autoAlpha: 0, y: 64 }, { autoAlpha: 1, y: 0, ease: "power1.out", scrollTrigger: st });
            }
          }

          // Media drift inside its frame.
          document.querySelectorAll<HTMLElement>("main [data-parallax]").forEach((frame) => {
            const media = frame.querySelector("img, video, canvas");
            if (!media) return;
            gsap.fromTo(
              media,
              { yPercent: -7, scale: 1.14 },
              {
                yPercent: 7,
                scale: 1.14,
                ease: "none",
                scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          });

          // Dark plates open from an inset card to full bleed.
          const plates = Array.from(
            document.querySelectorAll<HTMLElement>("main section[data-surface='carbon'], main section[data-surface='forge']"),
          ).filter((s) => s.getBoundingClientRect().top > fold && !s.closest("[data-no-curtain]"));
          for (const s of plates) {
            gsap.fromTo(
              s,
              { clipPath: "inset(72px 4% 0px 4% round 28px)" },
              {
                clipPath: "inset(0px 0% 0px 0% round 0px)",
                ease: "none",
                scrollTrigger: { trigger: s, start: "top bottom", end: "clamp(top 30%)", scrub: 0.6 },
              },
            );
          }
        });
        ScrollTrigger.refresh();
      });

    // After the intro (if it plays) and the page are settled: SplitText
    // restructures headings, so wait until React has hydrated the page's
    // content (on a slow device segments hydrate late), checking a few times.
    let t = 0;
    let tries = 0;
    const ready = () => {
      const main = document.querySelector("main");
      const marks = main ? Array.from(main.querySelectorAll("[data-reveal]")) : [];
      return !!main && hydrated(main) && marks.every(hydrated);
    };
    const attempt = () => {
      if (cancelled) return;
      if (ready() || ++tries > 40) void run();
      else t = window.setTimeout(attempt, 150);
    };
    t = window.setTimeout(attempt, document.documentElement.classList.contains("intro-run") ? 450 : 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
      ctx.current?.revert();
      ctx.current = null;
    };
  }, [pathname]);

  return <div ref={bar} className={styles.progress} aria-hidden />;
}
