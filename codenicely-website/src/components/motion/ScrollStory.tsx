"use client";

import { DEPART, FADE, SCRUB, SETTLE } from "@/lib/motion";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadGsap } from "@/lib/gsap";
import { hydrated } from "@/lib/hydrated";
import styles from "./ScrollStory.module.css";
import { wrapText, unwrap } from "./patterns/text";
import { runPatterns } from "./patterns";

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
        // A carbon or forge plate that opens from an inset card (below).
        const plateOf = (s: Element) =>
          s.matches("main section[data-surface='carbon'], main section[data-surface='forge']") &&
          s.getBoundingClientRect().top > fold &&
          !s.closest("[data-no-curtain]");
        const undo: (() => void)[] = [];

        /** A heading's entrance in its voice (docs/TYPOGRAPHY_SYSTEM.md, §3). */
        const voice = (h: HTMLElement) => {
          const kind = h.dataset.voice ?? "";
          const scrub = (start = "top 94%", end = "clamp(top 58%)") => ({ trigger: h, start, end, scrub: SCRUB });

          if (kind === "read") {
            // A statement that is read: each word turns from the secondary to
            // the primary ink as the reader reaches it. Inline spans, colour only.
            const words = wrapText(h, "st-read", "words");
            undo.push(() => unwrap(words));
            gsap.fromTo(words, { "--fill": 0 }, { "--fill": 1, ease: FADE, stagger: 0.1, scrollTrigger: scrub("top 86%", "clamp(bottom 58%)") });
            return;
          }

          if (kind === "ink") {
            // Outline to ink, word by word: inline spans, colour only.
            const words = wrapText(h, "st-ink", "words");
            undo.push(() => unwrap(words));
            gsap.fromTo(words, { "--fill": 0 }, { "--fill": 1, ease: FADE, stagger: 0.12, scrollTrigger: scrub("top 88%", "clamp(center 45%)") });
            return;
          }

          if (kind === "words" || kind === "assemble") {
            SplitText.create(h, {
              type: "words",
              mask: kind === "words" ? "words" : undefined,
              wordsClass: "st-word",
              autoSplit: true,
              onSplit: (self) => {
                if (kind === "words") {
                  return gsap.fromTo(
                    self.words,
                    { yPercent: 112, rotate: 4, transformOrigin: "0% 100%" },
                    { yPercent: 0, rotate: 0, ease: SETTLE, stagger: 0.1, scrollTrigger: scrub() },
                  );
                }
                // Assemble: the words gather from a slight spread into the phrase.
                const em = parseFloat(getComputedStyle(h).fontSize) || 48;
                const mid = (self.words.length - 1) / 2;
                return gsap.fromTo(
                  self.words,
                  { x: (i: number) => (i - mid) * em * 0.32, yPercent: 30, opacity: 0.12 },
                  { x: 0, yPercent: 0, opacity: 1, ease: SETTLE, stagger: 0.03, scrollTrigger: scrub("top 96%", "clamp(top 45%)") },
                );
              },
            });
            return;
          }

          SplitText.create(h, {
            type: "lines",
            mask: "lines",
            linesClass: "st-line",
            autoSplit: true,
            onSplit: (self) => {
              if (kind === "chars") {
                // The lines rise and, within them, the characters print left
                // to right. Inline spans, so the face's kerning is kept.
                const chars = self.lines.flatMap((l) => wrapText(l as HTMLElement, "st-ch", "chars"));
                return gsap
                  .timeline({ scrollTrigger: scrub() })
                  .fromTo(self.lines, { yPercent: 108 }, { yPercent: 0, ease: SETTLE, stagger: 0.12 }, 0)
                  .fromTo(chars, { opacity: 0.08 }, { opacity: 1, ease: FADE, duration: 0.3, stagger: { amount: 0.7 } }, 0.05);
              }
              if (kind === "weight") {
                // The type sets as it arrives: from a lighter cut to the
                // size's own weight. Lines were split at the final weight, so
                // the lighter start is always narrower.
                const w = parseFloat(getComputedStyle(h).fontWeight) || 400;
                return gsap.fromTo(
                  self.lines,
                  { yPercent: 108, fontWeight: 500 },
                  { yPercent: 0, fontWeight: w, ease: SETTLE, stagger: 0.12, scrollTrigger: scrub("top 94%", "clamp(top 48%)") },
                );
              }
              return gsap.fromTo(self.lines, { yPercent: 108 }, { yPercent: 0, ease: SETTLE, stagger: 0.12, scrollTrigger: scrub() });
            },
          });
        };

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

          // Display headings, each in its voice (docs/TYPOGRAPHY_SYSTEM.md, §3).
          // With no voice: the approved line masks.
          const heads = Array.from(
            new Set(document.querySelectorAll<HTMLElement>("main h2.t-display[data-reveal], main p.t-display[data-reveal], main [data-voice]")),
          ).filter(
            // Never split a heading React has not hydrated yet.
            (el) => below(el) && hydrated(el),
          );
          for (const h of heads) {
            h.setAttribute("data-scrub", "");
            if (h.hasAttribute("data-reveal")) gsap.set(h, { autoAlpha: 1, y: 0 });
            voice(h);
          }

          // Leads: an intro paragraph rises line by line just behind its
          // heading, so the two read as one statement. Plain paragraphs only
          // (an intro holding blocks keeps the block rise).
          const leads = Array.from(document.querySelectorAll<HTMLElement>("main .text-lead[data-reveal]")).filter(
            (el) => !el.hasAttribute("data-scrub") && below(el) && hydrated(el) && !el.querySelector("p, div, ul, ol, dl, figure"),
          );
          for (const p of leads) {
            p.setAttribute("data-scrub", "");
            gsap.set(p, { autoAlpha: 1, y: 0 });
            SplitText.create(p, {
              type: "lines",
              mask: "lines",
              linesClass: "st-lead",
              autoSplit: true,
              onSplit: (self) =>
                gsap.fromTo(
                  self.lines,
                  { yPercent: 100, autoAlpha: 0 },
                  {
                    yPercent: 0,
                    autoAlpha: 1,
                    ease: SETTLE,
                    stagger: 0.08,
                    scrollTrigger: { trigger: p, start: "top 96%", end: "clamp(top 66%)", scrub: SCRUB },
                  },
                ),
            });
          }

          // Handoffs: a section marked data-handoff rises over the one before
          // it, which sinks a little (it lags the scroll, never stops), shrinks
          // and dims beneath it. Only transforms and opacity; the scroll
          // distance and layout are unchanged, and nothing is pinned.
          const narrow = window.innerWidth < 768;
          for (const b of Array.from(document.querySelectorAll<HTMLElement>("main [data-handoff]"))) {
            const a = b.previousElementSibling;
            if (!(a instanceof HTMLElement)) continue;
            a.setAttribute("data-receding", "");
            b.setAttribute("data-rising", "");
            undo.push(() => {
              a.removeAttribute("data-receding");
              b.removeAttribute("data-rising");
            });
            const isPlate = plateOf(b);
            const vh = () => window.innerHeight;
            // A section shorter than the screen only shrinks and dims: sinking
            // it would open a gap above it.
            const sink = () => (a.offsetHeight >= vh() * 0.9 ? Math.min(vh() * (narrow ? 0.3 : 0.45), b.offsetHeight * 0.8) : 0);
            const origin = () => `50% ${Math.max(0, a.offsetHeight - vh() / 2)}px`;
            // One shade over the receding section dims it (a single composited
            // layer, rather than every child repainting).
            const shade = document.createElement("div");
            shade.className = "handoff-shade";
            shade.setAttribute("aria-hidden", "true");
            a.appendChild(shade);
            undo.push(() => shade.remove());
            // The section and its shade get their own layers only while the
            // handoff plays, so a tall section is never repainted per frame
            // and no large layer is kept the rest of the time.
            const layer = (on: boolean) => {
              a.style.willChange = on ? "transform" : "";
              shade.style.willChange = on ? "opacity" : "";
            };
            undo.push(() => layer(false));
            const tl = gsap.timeline({
              defaults: { ease: DEPART }, // it sets off from rest: no jolt as the next section appears
              scrollTrigger: {
                trigger: b,
                start: "top bottom",
                end: "top top",
                scrub: true,
                invalidateOnRefresh: true,
                onToggle: (self) => layer(self.isActive),
              },
            });
            tl.fromTo(a, { y: 0, scale: 1, transformOrigin: origin }, { y: sink, scale: narrow ? 0.975 : 0.94, transformOrigin: origin }, 0).fromTo(
              shade,
              { opacity: 0 },
              { opacity: 0.55 },
              0,
            );
            if (!isPlate) tl.fromTo(b, { "--rise": 1 }, { "--rise": 0, ease: "none" }, 0);
          }

          // Information patterns (components/motion/patterns): each claims the
          // elements it animates before the generic block rise below.
          runPatterns({
            gsap,
            ScrollTrigger,
            SplitText,
            narrow,
            wide: window.innerWidth >= 1024,
            below,
            claim: (el) => {
              el.setAttribute("data-scrub", "");
              if (el.hasAttribute("data-reveal")) gsap.set(el, { autoAlpha: 1, y: 0 });
            },
            undo: (f) => undo.push(f),
          });

          // Blocks: rise and settle with the scroll.
          const blocks = Array.from(document.querySelectorAll<HTMLElement>("main [data-reveal]")).filter(
            (el) => !el.hasAttribute("data-scrub") && below(el),
          );
          for (const el of blocks) {
            el.setAttribute("data-scrub", "");
            const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
            const offset = Math.min(160, Math.round(delay * 0.6));
            const st = { trigger: el, start: `top+=${offset} 97%`, end: `clamp(top+=${offset} 64%)`, scrub: SCRUB };
            if (el.dataset.reveal === "clip" || el.dataset.reveal === "media") {
              gsap.fromTo(el, { "--cover": 1 }, { "--cover": 0, ease: FADE, scrollTrigger: st });
            } else if (el.dataset.reveal === "fade") {
              gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, ease: FADE, scrollTrigger: st });
            } else {
              gsap.fromTo(el, { autoAlpha: 0, y: 64 }, { autoAlpha: 1, y: 0, ease: SETTLE, scrollTrigger: st });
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
          const plates = Array.from(document.querySelectorAll<HTMLElement>("main section")).filter(plateOf);
          for (const s of plates) {
            gsap.fromTo(
              s,
              { clipPath: "inset(72px 4% 0px 4% round 28px)" },
              {
                clipPath: "inset(0px 0% 0px 0% round 0px)",
                ease: "sine.out",
                scrollTrigger: { trigger: s, start: "top bottom", end: "clamp(top 24%)", scrub: SCRUB },
              },
            );
          }
          return () => undo.splice(0).forEach((f) => f());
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
      // A page still sliding in under the transition is neither measured nor split.
      if (document.documentElement.classList.contains("pt-moving")) {
        t = window.setTimeout(attempt, 60);
        return;
      }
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
