"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./FooterSignature.module.css";

/**
 * The close of every page: WE CODE NICELY., set as large as the measure
 * allows in the loader's face, rising out of the bottom edge of the screen.
 *
 * It is the last thing on the page, so the scroll that reveals it is the
 * scroll that ends the page: each word climbs out of its own mask (tilting
 * up from the baseline as it comes), one after another, and the last word
 * arrives as the page bottoms out. Once all three are up they settle with a
 * small overshoot, once. Scrolling back lowers them again. The scroll is only
 * read, never taken over, and the motion is eased so a flick of the wheel
 * still reads as one smooth rise.
 *
 * Frames are drawn only while the words are catching up with the scroll:
 * a scroll, a resize or a change of the page's height starts the easing, and
 * it stops as soon as the words have arrived. Idle, nothing runs.
 *
 * Reduced motion: the words are simply there.
 */
const WORDS: { text: string; line: 0 | 1 }[] = [
  { text: "WE", line: 0 },
  { text: "CODE", line: 0 },
  { text: "NICELY", line: 1 },
];

export function FooterSignature() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
    root.dataset.live = "";

    let raf = 0;
    let last = 0;
    let shown = 0;
    let settled = false;
    let inView = false;

    const target = () => {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the block's top meets the bottom of the screen, 1 when the
      // whole block is on screen (which, at the end of the page, is the end).
      return Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, Math.min(r.height, vh))));
    };
    const ease = (k: number) => 1 - Math.pow(1 - k, 3);
    const apply = (p: number) => {
      words.forEach((w, i) => {
        const k = Math.min(1, Math.max(0, (p - 0.1 - i * 0.16) / 0.5));
        w.style.setProperty("--k", ease(k).toFixed(4));
      });
      if (!settled && p > 0.97) {
        settled = true;
        root.dataset.settled = "";
      } else if (settled && p < 0.6) {
        settled = false;
        delete root.dataset.settled;
      }
    };
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const t = target();
      shown += (t - shown) * (1 - Math.exp(-dt * 7));
      if (Math.abs(t - shown) < 0.0005) shown = t;
      apply(shown);
      if (shown !== t) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    shown = target();
    apply(shown);

    // Scroll and layout are only listened to while the block is near the screen.
    const onScroll = () => kick();
    const ro = new ResizeObserver(() => kick());
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting === inView) return;
        inView = e.isIntersecting;
        if (inView) {
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", onScroll);
          ro.observe(document.body);
        } else {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
          ro.disconnect();
        }
        kick();
      },
      { rootMargin: "0px 0px 10% 0px" },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete root.dataset.live;
      delete root.dataset.settled;
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <p className={`t-claim ${styles.sig}`} aria-label="We code nicely.">
        {[0, 1].map((line) => (
          <span key={line} className={styles.line} aria-hidden>
            {WORDS.map((w, i) =>
              w.line === line ? (
                <span key={w.text} className={styles.mask}>
                  <span className={styles.word} data-word style={{ ["--i" as string]: i }}>
                    <span className={styles.settle}>
                      {w.text}
                      {i === WORDS.length - 1 && <span className={styles.stop}>.</span>}
                    </span>
                  </span>
                </span>
              ) : null,
            )}
          </span>
        ))}
      </p>
    </div>
  );
}
