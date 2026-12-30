"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ambience } from "@/lib/ambience";
import { getLenis } from "@/lib/lenis";
import { chooseTier } from "@/lib/quality";
import { calm, introCollecting, sceneArrived, trackReady } from "@/lib/readiness";
import { mountCanvas } from "@/lib/webgl";
import type { WorldName } from "./runtime";
import { WorldText } from "./WorldText";
import styles from "./World.module.css";

/**
 * A page that takes place somewhere. The world is one canvas that stays behind
 * the page while its sections pass over it; the sections stay ordinary HTML in
 * reading order and the page scrolls natively.
 *
 * Until the world is ready, and always where it can't or shouldn't run (reduced
 * motion, Save-Data, no WebGL), the same places are shown as stills, one for
 * each beat named in `stills`.
 */
export function World({ name, stills, className, children }: { name: WorldName; stills: string[]; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const r = root.current, s = stage.current, h = host.current;
    if (!r || !s || !h) return;
    // Under the intro the page opens when the scene's first picture is ready (or when the loader's
    // patience ends). Its code is fetched at once, but the graphics card is only woken when the
    // logo in front has been built: starting it up would stop every other movement on the screen.
    // Where the network is the slow part, the scene's files matter more, and it starts at once.
    const intro = introCollecting(), steps: (() => void)[] = [];
    if (intro) for (let i = 0; i < 4; i++) trackReady(new Promise<void>((done) => steps.push(done)));
    sceneArrived();
    const begin = () => {
      const tier = chooseTier();
      if (tier === 0) {
        steps.splice(0).forEach((done) => done());
        // Stills: show the one whose beat is nearest the middle of the screen.
        const imgs = Array.from(s.querySelectorAll<HTMLImageElement>("img[data-still]"));
        // Each is fetched when it is next in line, never all at once.
        const fetch_ = (i?: HTMLImageElement) => {
          if (!i || i.getAttribute("src")) return;
          const q = i.previousElementSibling as HTMLSourceElement | null;
          if (q?.dataset.srcset) q.srcset = q.dataset.srcset;
          if (i.dataset.src) i.src = i.dataset.src;
        };
        const show = (n: string) => {
          const k = imgs.findIndex((i) => i.dataset.still === n);
          fetch_(imgs[k]);
          fetch_(imgs[k + 1]);
          imgs.forEach((i, j) => i.toggleAttribute("data-on", j === k));
        };
        // A beat without a picture of its own keeps the last one before it, however you got there.
        const beats = Array.from(r.querySelectorAll<HTMLElement>("[data-beat]"));
        const io = new IntersectionObserver(
          (es) => {
            for (const e of es) {
              if (!e.isIntersecting) continue;
              const n = beats.slice(0, beats.indexOf(e.target as HTMLElement) + 1).reverse().map((b) => b.dataset.beat ?? "").find((b) => stills.includes(b));
              if (n) show(n);
            }
          },
          { rootMargin: "-50% 0px -50% 0px" },
        );
        beats.forEach((el) => io.observe(el));
        const id = requestAnimationFrame(() => setFlat(true));
        return () => {
          cancelAnimationFrame(id);
          io.disconnect();
        };
      }
      let dead = false;
      let handle: { dispose: () => void } | null = null;
      const canvas = mountCanvas(h);
      const start = () =>
        import("./runtime")
          .then(({ createWorld }) => {
            if (dead) return;
            handle = createWorld({
              name, root: r, stage: s, canvas, tier,
              onStep: () => {
                performance.mark("cn:scene-step");
                steps.shift()?.();
              },
              onLater: () => steps.splice(0).forEach((done) => done()),
              onReady: () => {
                steps.splice(0).forEach((done) => done());
                if (!dead) setLive(true);
              },
            });
          })
          .catch(() => steps.splice(0).forEach((done) => done()));
      const idle = !intro && "requestIdleCallback" in window;
      const id = intro ? window.setTimeout(start) : idle ? window.requestIdleCallback(start, { timeout: 900 }) : window.setTimeout(start, 200);
      return () => {
        dead = true;
        if (idle) window.cancelIdleCallback(id);
        else window.clearTimeout(id);
        handle?.dispose();
        canvas.remove();
        setLive(false);
      };
    };
    let gone = false;
    let end: (() => void) | undefined;
    const slow = ((navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType ?? "4g") !== "4g";
    if (intro && !slow) {
      void import("./runtime").then((m) => m.fetchWorld(name)).catch(() => {});
      void calm().then(() => {
        if (!gone) end = begin();
      });
    } else end = begin();
    return () => {
      gone = true;
      steps.splice(0).forEach((done) => done());
      end?.();
    };
    // `stills` is a literal in every page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  // The quiet sound of the place, only for visitors who have switched sound on. It stands apart from the picture, so stills have it too.
  useEffect(() => ambience(name), [name]);

  // A page opened on a link to one of its sections was placed before the stops existed: put it where its stop is.
  useEffect(() => {
    if (!live || !window.location.hash) return;
    const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    // Only if the visitor is still where the browser put them.
    if (!el || !root.current?.contains(el) || Math.abs(el.getBoundingClientRect().top) > window.innerHeight * 0.25) return;
    // Its place in the page, not on the screen: a held section and the scene both move it about.
    const held: HTMLElement[] = [];
    for (let n = el.parentElement; n; n = n.parentElement) if (getComputedStyle(n).position === "sticky") held.push(n);
    held.forEach((n) => (n.style.cssText += ";position:relative!important;inset:auto!important"));
    let y = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
    held.forEach((n) => ["position", "inset"].forEach((k) => n.style.removeProperty(k)));
    y -= (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    if (Math.abs(y - window.scrollY) < 4) return;
    const now = introCollecting(), lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { immediate: now });
    else window.scrollTo({ top: y, behavior: now ? "instant" : "smooth" });
  }, [live]);

  return (
    <div ref={root} data-world={name} data-live={live ? "" : undefined} data-flat={flat ? "" : undefined} data-no-curtain className={cn(styles.world, className)}>
      <div ref={stage} className={styles.stage} aria-hidden>
        {stills.map((s, i) => (
          // Upright screens have their own framing, so they have their own stills.
          <picture key={s}>
            <source media="(max-aspect-ratio: 1/1)" srcSet={i === 0 ? `/3d/worlds/${name}/still-${s}-tall.webp` : undefined} data-srcset={`/3d/worlds/${name}/still-${s}-tall.webp`} />
            <img data-still={s} data-on={i === 0 ? "" : undefined} src={i === 0 ? `/3d/worlds/${name}/still-${s}.webp` : undefined} data-src={`/3d/worlds/${name}/still-${s}.webp`} alt="" decoding="async" fetchPriority={i === 0 ? "high" : undefined} />
          </picture>
        ))}
        <div ref={host} className={styles.canvas} />
      </div>
      <div className={styles.page}>{children}</div>
      <WorldText root={root} />
    </div>
  );
}
