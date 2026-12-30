"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./LogoLoader.module.css";
import { INTRO_EVENT } from "@/lib/motion";
import { onReadiness, readiness, trackReady, type BootProgress } from "@/lib/readiness";
import { cn } from "@/lib/cn";

/*
  The intro is a brand introduction, not a loading screen: the CodeNicely
  logo is built from its own artwork, WE CODE NICELY. rises under it as the
  last strokes land, and then the round of the logo opens like a lens onto
  the page while the badge flies to its place in the header. No percentage,
  no status lines.

  The badge is never redrawn or re-lettered. Its PNG was separated once into
  two layers (scripts/badge-layers.py): the green ground with the white
  marks filled in by the ground's own gradient, and the white marks alone.
  Each part of the logo is a window onto those real pixels, opened in turn:
  the disc opens from its centre and the panel slides out from behind it,
  the C sweeps round as a pen would draw it, the N is stroked up, across and
  up, then the rule draws across, CODE rises off it and NICELY drops from it,
  letter by letter, and the mark settles to its exact size. In the last
  moment the untouched artwork is laid over the top, so what the visitor ends
  up seeing is the original file.

  Everything up to there is a function of --ld-p (0..1), set by the boot
  script in app/layout.tsx from the first paint: it moves at the designed
  pace (1.25 s for the whole build) but never passes the page's real loading
  progress (lib/readiness.ts), which stays internal. A page that is ready
  sees the whole intro in about 2.4 s, with the page showing from 1.6 s; a
  slow page sees the build wait at the step its loading has reached. Any key,
  wheel, touch or click plays the rest quickly and opens the page.
*/

const SIGNATURE = "WE CODE NICELY.";
/** Share of the bar the boot script's download estimate may fill. */
const BOOT_SHARE = 0.6;
/** Never hold the page longer than this from navigation start, ready or not. */
const CEILING_MS = 4500;
/** Images in the first viewport worth waiting for (decoded), at most. */
const MAX_IMAGES = 6;

type Phase = "run" | "hold" | "open" | "handoff" | "done";

/** Boxes of the badge's marks in its own pixels (936 × 497), measured from the artwork. */
const W = 936;
const H = 497;
const RULE = { x0: 365, x1: 869, y0: 233, y1: 264 };
const CODE = [
  [404, 481],
  [513, 600],
  [641, 716],
  [757, 817],
] as const;
const NICELY = [
  [407, 480],
  [502, 516],
  [533, 606],
  [622, 679],
  [696, 743],
  [744, 814],
] as const;
/** Build position at which each letter of the logotype starts to rise (CODE) or drop (NICELY). */
const CODE_AT = [0.79, 0.805, 0.82, 0.835];
const NICELY_AT = [0.8, 0.816, 0.832, 0.848, 0.864, 0.88];
/** The whole build at the designed pace; the boot script in app/layout.tsx uses the same figure (ms). */
const BUILD_MS = 1250;
/** How long the finished mark and its words rest before the page opens (ms). */
const HOLD_MS = 340;
/** How long the lens takes to open and the badge to reach the header (ms). */
const OPEN_MS = 820;

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

declare global {
  interface Window {
    __cnLd?: BootProgress;
  }
}

export function LogoLoader() {
  const [phase, setPhase] = useState<Phase>("run");
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    // Skipped intro: the stylesheet keeps the loader at display:none, nothing to do.
    if (!html.classList.contains("intro-run")) return;
    const root = rootRef.current;
    if (!root) return;
    const L: BootProgress =
      window.__cnLd ?? (window.__cnLd = { target: 0, shown: 0, own: false, fast: false, stop: false });

    let finished = false;
    let leaving = false;
    let quick = false;
    const timers: number[] = [];
    const frames: number[] = [];
    const cleanups: (() => void)[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, quick ? ms * 0.6 : ms));

    const finish = () => {
      if (finished) return;
      finished = true;
      L.stop = true;
      html.style.removeProperty("--ld-p");
      html.classList.remove("intro-run", "intro-open");
      html.classList.add("intro-done");
      window.dispatchEvent(new Event(INTRO_EVENT));
      // The badge stays over the header's logo until the header has faded in
      // under it, so the logo never blinks out during the hand-over.
      setPhase("handoff");
      timers.push(window.setTimeout(() => setPhase("done"), 700));
    };

    const leave = () => {
      if (leaving) return;
      leaving = true;
      performance.mark("cn:loader-leave");
      L.target = 1;
      if (quick) L.fast = true;
      // The build plays out to its end at the designed pace (it never runs
      // ahead of the real progress, which has now reached the end). The cap
      // is the longest the remaining build can take, plus a little.
      const t0 = performance.now();
      const cap = (1 - L.shown) * (quick ? BUILD_MS / 4 : BUILD_MS) + 200;
      const waitBuilt = () => {
        if (L.shown < 0.999 && performance.now() - t0 < cap) {
          frames.push(requestAnimationFrame(waitBuilt));
          return;
        }
        L.shown = 1;
        html.style.setProperty("--ld-p", "1");
        // The badge flies to where the header shows the same artwork.
        const mark = markRef.current;
        const dock =
          document.querySelector<HTMLElement>('header a[aria-label="CodeNicely home"] img') ?? dockRef.current;
        if (mark && dock) {
          const m = mark.getBoundingClientRect();
          const d = dock.getBoundingClientRect();
          if (m.width > 0 && d.width > 0)
            mark.style.setProperty(
              "--fly",
              `translate3d(${(d.left - m.left).toFixed(2)}px, ${(d.top - m.top).toFixed(2)}px, 0) scale(${(d.width / m.width).toFixed(4)})`,
            );
        }
        // A light passes across the finished badge while it rests.
        setPhase("hold");
        const rest = quick ? 0 : HOLD_MS;
        // The lens opens where the logo's round was. The page beneath, already mounted and laid
        // out, begins its entrance in the same moment, so there is never an empty frame between
        // the two: html.intro-open releases the held entrances (CSS), and cn:intro-opening
        // starts the scripted ones (the hero wires).
        later(rest, () => {
          setPhase("open");
          html.classList.add("intro-open");
          window.dispatchEvent(new Event("cn:intro-opening"));
        });
        later(rest + OPEN_MS, finish);
      };
      waitBuilt();
    };

    const ready = () => {
      if (leaving) return;
      performance.mark("cn:loader-ready");
      leave();
    };

    performance.mark("cn:loader-hydrated");
    // From here React reports progress: what the boot script measured, plus
    // the share of first-screen work that has settled. It is never shown;
    // it only limits how far the build may go.
    L.own = true;
    const base = Math.max(L.target, BOOT_SHARE);
    const update = () => {
      const { total, done } = readiness();
      L.target = Math.max(L.target, base + (1 - base) * (total ? done / total : 1) * 0.999);
      if (total > 0 && done >= total) ready();
    };
    cleanups.push(onReadiness(update));

    // Fonts the first screen uses.
    if (document.fonts) trackReady(document.fonts.ready, { timeout: 1800 });
    // Images already in the first viewport (lazy ones below the fold are not waited for).
    const vh = window.innerHeight;
    let n = 0;
    document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
      if (n >= MAX_IMAGES || img.loading === "lazy") return;
      const r = img.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= vh || r.width === 0) return;
      n++;
      trackReady(
        img.complete
          ? img.decode().catch(() => {})
          : new Promise((res) => {
              img.addEventListener("load", () => res(img.decode().catch(() => {})), { once: true });
              img.addEventListener("error", res, { once: true });
            }),
        { timeout: 2200 },
      );
    });

    // Components register their own work in their mount effects, which run
    // after this one; collect them for a frame before judging readiness.
    frames.push(requestAnimationFrame(() => timers.push(window.setTimeout(update, 0))));

    // A hard ceiling: slow assets keep loading behind the page.
    timers.push(window.setTimeout(ready, Math.max(0, CEILING_MS - performance.now())));

    // Any intent to interact plays the rest quickly and opens the page.
    const skip = () => {
      quick = true;
      L.fast = true;
      leave();
    };
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("wheel", skip, { once: true, passive: true });
    window.addEventListener("touchstart", skip, { once: true, passive: true });
    root.addEventListener("click", skip, { once: true });

    return () => {
      timers.forEach((t) => clearTimeout(t));
      frames.forEach((f) => cancelAnimationFrame(f));
      cleanups.forEach((c) => c());
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      root.removeEventListener("click", skip);
      // If unmounted mid-intro, release the page.
      if (!finished) finish();
    };
  }, []);

  if (phase === "done") return null;

  const letters = Array.from(SIGNATURE);
  const count = letters.filter((c) => c !== " ").length;
  let li = 0;

  return (
    <div ref={rootRef} className={styles.root} data-phase={phase} aria-hidden="true" data-surface="forge" data-overlay>
      <div className={styles.sheet} />

      {/* The badge, built from its own artwork. */}
      <div ref={markRef} className={styles.mark}>
        {/* eslint-disable @next/next/no-img-element */}
        <div className={styles.build}>
          <img className={cn(styles.layer, styles.disc)} src="/brand/badge-ground.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.panel)} src="/brand/badge-ground.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.ring)} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.stemL)} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.diag)} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.stemR)} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
          <img className={cn(styles.layer, styles.rule)} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
          {CODE.map(([x0, x1], i) => (
            <span
              key={`c${i}`}
              className={cn(styles.window, styles.up)}
              style={
                {
                  "--wx0": pct(x0 - 3, W),
                  "--wx1": pct(W - x1 - 3, W),
                  "--wy0": pct(110, H),
                  "--wy1": pct(H - RULE.y0, H),
                  "--at": CODE_AT[i],
                } as CSSProperties
              }
            >
              <img className={styles.layer} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
            </span>
          ))}
          {NICELY.map(([x0, x1], i) => (
            <span
              key={`n${i}`}
              className={cn(styles.window, styles.down)}
              style={
                {
                  "--wx0": pct(x0 - 3, W),
                  "--wx1": pct(W - x1 - 3, W),
                  "--wy0": pct(RULE.y1, H),
                  "--wy1": pct(H - 386, H),
                  "--at": NICELY_AT[i],
                } as CSSProperties
              }
            >
              <img className={styles.layer} src="/brand/badge-marks.webp" alt="" width={W} height={H} />
            </span>
          ))}
        </div>
        {/* The untouched artwork, laid over the top as the build completes. */}
        <img className={styles.badge} src="/brand/codenicely-badge.webp" alt="" width={W} height={H} />
        <span className={styles.shine} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      {/* Where the header's logo sits, if the header cannot be measured. */}
      <span ref={dockRef} className={styles.dock} />

      <div className={styles.rig}>
        <p className={cn("t-claim", styles.signature)}>
          {letters.map((ch, i) => {
            if (ch === " ") return <span key={i} className={styles.space} />;
            const k = li++ / (count - 1);
            return (
              <span key={i} className={styles.cell}>
                <span className={cn(styles.letter, ch === "." && styles.stop)} style={{ ["--k" as string]: k.toFixed(4) }}>
                  {ch}
                </span>
              </span>
            );
          })}
        </p>
      </div>

    </div>
  );
}
