"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ContextScene } from "@/components/three/ContextScene";

type Step = { title: string; description: string };

/**
 * The Offerings process (MOTION_PLAN.md, section 7). On wide screens the
 * heading, a small workbench scene and a caption stay beside the steps while
 * they pass; one measure drives all three, so the step being read, its rule
 * (the step track), the caption and what the figure on the bench is doing
 * never disagree. The steps keep their natural height plus a little air, so
 * the sequence takes about two screens and nothing holds the scroll.
 *
 * Phones and tablets get a simpler composition: the steps stacked with
 * their tracks, no scene (the page opening already carries one).
 * Under reduced motion the tracks are drawn in full and the scene shows the
 * step being read as a still.
 */
export function ProcessTrack({ heading, steps }: { heading: ReactNode; steps: Step[] }) {
  const list = useRef<HTMLOListElement>(null);
  const sceneBox = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const items = [...ol.children] as HTMLElement[];
    let raf = 0;
    let lastV = -1;
    const measure = () => {
      raf = 0;
      // A step is being read from when its top passes 55% of the screen
      // until its bottom does; its rule fills across that stretch.
      const anchor = window.innerHeight * 0.55;
      let v = 0;
      items.forEach((li) => {
        const r = li.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (anchor - r.top) / Math.max(1, r.height)));
        li.style.setProperty("--step", p.toFixed(3));
        v += p;
      });
      if (Math.abs(v - lastV) < 0.002) return;
      lastV = v;
      const idx = v <= 0 ? -1 : Math.min(items.length - 1, Math.floor(v));
      setActive(idx);
      const box = sceneBox.current?.querySelector<HTMLElement>("[data-scene]");
      box?.dispatchEvent(new CustomEvent("cn:cue", { detail: { name: "step", value: v } }));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const shown = Math.max(0, active);
  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          {heading}
          <div ref={sceneBox} className="hidden lg:block">
            <ContextScene variant="fig-process" dark className="mt-8 h-[min(24rem,calc(100svh-var(--header-h)-17rem))] min-h-[14rem] w-full" />
            <p className="t-note mt-3 flex items-baseline gap-3 text-[var(--on-surface-2)]" aria-hidden>
              <span className="t-tabular text-[var(--accent-text)]">{String(shown + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
              <span key={shown} className="process-caption">
                {steps[shown].title}
              </span>
            </p>
          </div>
        </div>
      </div>
      <ol ref={list} data-steps="js" className="mt-14 lg:col-span-6 lg:col-start-7 lg:mt-0">
        {steps.map((s, i) => (
          <li
            key={s.title}
            data-active={i === active ? "" : undefined}
            className="process-step border-t border-[var(--rule-strong)] pb-10 pt-6 lg:pb-[min(20vh,11rem)]"
            data-reveal
            style={{ ["--reveal-delay" as string]: i * 60 }}
          >
            <p data-step-no="outline" className="t-display t-tabular text-display-m leading-none text-[var(--on-surface-2)]">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="t-display mt-5 text-display-m">{s.title}</h3>
            <p className="mt-3 max-w-[30rem] text-lead text-[var(--on-surface-2)]">{s.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
