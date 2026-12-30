"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./LogoLoader.module.css";
import { INTRO_EVENT } from "@/lib/motion";
import { expectScene, introMoves, onReadiness, readiness, trackReady, type BootProgress } from "@/lib/readiness";
import { cn } from "@/lib/cn";

/*
  The intro is a brand introduction, not a loading screen: the CodeNicely
  logo is built from its own artwork, WE CODE NICELY. rises under it, and
  the rule in the logo carries on to both edges of the screen as the page
  loads. When the page is ready the screen parts along that line, and the
  badge goes to its place in the header. No percentage, no status lines.

  The badge is never redrawn or re-lettered. Its PNG was separated once into
  two layers (scripts/badge-layers.py): the green ground with the white
  marks filled in by the ground's own gradient, and the white marks alone.
  Each part of the logo is a window onto those real pixels with the artwork
  sliding or turning into it. In the last moment the untouched artwork is
  laid over the top, so what the visitor ends up seeing is the original file.

  The build is plain CSS and only ever moves things by transform and opacity,
  so the graphics card plays it evenly however busy the page is with its own
  loading. The one thing that could still disturb it is that same card being
  given a whole 3D scene to prepare. So the two take turns (introMoves in
  lib/readiness.ts): the logo is built, then stands still while the scene is
  made ready and the line grows, and only then does the screen part. Any key,
  wheel, touch or click opens the page at once.
*/

const SIGNATURE = "WE CODE NICELY.";
/** Share of the line the boot script's download estimate may fill. */
const BOOT_SHARE = 0.6;
/** Never hold the page longer than this from navigation start, ready or not. */
const CEILING_MS = 4000;
/** Images in the first viewport worth waiting for (decoded), at most. */
const MAX_IMAGES = 6;
/** The line reaches both edges before the screen parts (ms). */
const REACH_MS = 280;
/** How long the screen takes to part and the badge to reach the header (ms). */
const OPEN_MS = 960;

type Phase = "run" | "open" | "handoff" | "done";

/** Boxes of the badge's marks in its own pixels (936 × 497), measured from the artwork. */
const W = 936;
const H = 497;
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

const GROUND = "/brand/badge-ground.webp";
const MARKS = "/brand/badge-marks.webp";
/** Pieces cut out in advance (scripts/badge-cuts.py): a clip or a mask is slow the first time a browser draws one. */
const DISC = "/brand/badge-disc.webp";
const RING = "/brand/badge-ring.webp";
const DIAGONAL = "/brand/badge-diag.webp";

/** The artwork, laid out so that its frame shows the right part of it. */
function Art({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={styles.layer} src={src} alt="" width={W} height={H} decoding="sync" />;
}

/** A window onto the artwork, in percentages of it: x, y, width, height. */
function Pane({ at, i, className, src = MARKS }: { at: readonly [number, number, number, number]; i?: number; className?: string; src?: string }) {
  const style = { "--x": at[0], "--y": at[1], "--w": at[2], "--h": at[3], "--i": i } as CSSProperties;
  return (
    <span className={cn(styles.window, className)} style={style}>
      <span>
        <Art src={src} />
      </span>
    </span>
  );
}

const share = (x0: number, x1: number, y0: number, y1: number) => [(x0 / W) * 100, (y0 / H) * 100, ((x1 - x0) / W) * 100, ((y1 - y0) / H) * 100] as const;

const half = (which: string): ReactNode => (
  <span className={cn(styles.half, which)}>
    <span className={styles.turn}>
      <span className={styles.face}>
        <Art src={RING} />
      </span>
    </span>
  </span>
);

declare global {
  interface Window {
    __cnLd?: BootProgress;
  }
}

export function LogoLoader() {
  const [phase, setPhase] = useState<Phase>("run");
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLImageElement>(null);
  const dockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    // Skipped intro: the stylesheet keeps the loader at display:none, nothing to do.
    if (!html.classList.contains("intro-run")) return;
    const root = rootRef.current;
    if (!root) return;
    const L: BootProgress = window.__cnLd ?? (window.__cnLd = { target: 0, own: false });

    let finished = false;
    let leaving = false;
    let gone = false;
    const timers: number[] = [];
    const frames: number[] = [];
    const cleanups: (() => void)[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    /** The line's length; it glides there by itself. */
    const reach = (v: number) => {
      L.target = Math.max(L.target, v);
      root.style.setProperty("--ld", L.target.toFixed(3));
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      html.classList.remove("intro-run", "intro-built", "intro-open");
      html.classList.add("intro-done");
      window.dispatchEvent(new Event(INTRO_EVENT));
      // The badge stays over the header's logo until the header has faded in
      // under it, so the logo never blinks out during the hand-over.
      setPhase("handoff");
      introMoves(false);
      later(700, () => setPhase("done"));
    };

    const open = () => {
      if (gone || finished) return;
      gone = true;
      // The badge flies to where the header shows the same artwork.
      const mark = markRef.current;
      const dock = document.querySelector<HTMLElement>('header a[aria-label="CodeNicely home"] img') ?? dockRef.current;
      if (mark && dock) {
        const m = mark.getBoundingClientRect();
        const d = dock.getBoundingClientRect();
        if (m.width > 0 && d.width > 0)
          mark.style.setProperty(
            "--fly",
            `translate3d(${(d.left - m.left).toFixed(2)}px, ${(d.top - m.top).toFixed(2)}px, 0) scale(${(d.width / m.width).toFixed(4)})`,
          );
      }
      performance.mark("cn:loader-open");
      introMoves(true);
      // The page beneath, already mounted and laid out, begins its entrance in the same moment, so
      // there is never an empty frame between the two: html.intro-open releases the held entrances
      // (CSS), and cn:intro-opening starts the scripted ones (the hero wires).
      setPhase("open");
      html.classList.add("intro-open");
      window.dispatchEvent(new Event("cn:intro-opening"));
      later(OPEN_MS, finish);
    };

    const leave = (quick = false) => {
      if (quick) root.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(3));
      if (leaving) return;
      leaving = true;
      performance.mark("cn:loader-leave");
      reach(1);
      // The build always plays to its end; the badge laid over it is its last step.
      const built = badgeRef.current?.getAnimations()[0]?.finished ?? Promise.resolve();
      const line = new Promise((r) => later(quick ? 80 : REACH_MS, () => r(0)));
      void Promise.all([Promise.resolve(built).catch(() => {}), line]).then(open);
      // Whatever happens to the animations (a tab in the background pauses them), the page opens.
      later(2200, open);
    };

    const ready = () => {
      if (leaving) return;
      performance.mark("cn:loader-ready");
      leave();
    };

    performance.mark("cn:loader-hydrated");
    // The badge laid over the build is its last step: from then on the logo stands still.
    void Promise.resolve(badgeRef.current?.getAnimations()[0]?.finished)
      .catch(() => {})
      .then(() => {
        if (gone) return;
        html.classList.add("intro-built");
        introMoves(false);
      });
    // From here React reports progress: what the boot script measured, plus
    // the share of first-screen work that has settled.
    L.own = true;
    const base = Math.max(L.target, BOOT_SHARE);
    const update = () => {
      const { total, done } = readiness();
      reach(base + (1 - base) * (total ? done / total : 1) * 0.94);
      if (total > 0 && done >= total) ready();
    };
    cleanups.push(onReadiness(update));

    expectScene();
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

    // Any intent to interact opens the page.
    const skip = () => leave(true);
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("wheel", skip, { once: true, passive: true });
    window.addEventListener("touchstart", skip, { once: true, passive: true });
    root.addEventListener("click", skip, { once: true });
    if (L.skip) skip();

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

  let li = 0;

  return (
    <div ref={rootRef} id="cn-loader" className={styles.root} data-phase={phase} aria-hidden="true" data-surface="forge" data-overlay suppressHydrationWarning>
      <div className={cn(styles.leaf, styles.top)} />
      <div className={cn(styles.leaf, styles.bottom)}>
        <p className={cn("t-claim", styles.signature)}>
          {Array.from(SIGNATURE).map((ch, i) =>
            ch === " " ? (
              <span key={i} className={styles.space} />
            ) : (
              <span key={i} className={styles.cell}>
                <span className={cn(styles.letter, ch === "." && styles.stop)} style={{ "--i": li++ } as CSSProperties}>
                  {ch}
                </span>
              </span>
            ),
          )}
        </p>
      </div>
      <span className={cn(styles.line, styles.left)}>
        <i />
      </span>
      <span className={cn(styles.line, styles.right)}>
        <i />
      </span>

      {/* The badge, built from its own artwork. */}
      <div ref={markRef} className={styles.mark}>
        <div className={styles.art}>
          <div className={styles.build}>
            <Pane at={[41, 0, 59, 100]} className={styles.panel} src={GROUND} />
            <span className={styles.disc}>
              <Art src={DISC} />
            </span>
            <span className={styles.ring}>
              {half(styles.first)}
              {half(styles.second)}
            </span>
            <Pane at={[19.231, 32.193, 3.632, 35.413]} className={styles.stemL} />
            <Pane at={[19.231, 32.193, 14.743, 35.211]} className={styles.diag} src={DIAGONAL} />
            <Pane at={[30.235, 32.193, 3.633, 35.413]} className={styles.stemR} />
            <Pane at={[38.889, 46.479, 54.06, 7.243]} className={styles.rule} />
            {CODE.map(([x0, x1], i) => (
              <Pane key={x0} at={share(x0 - 3, x1 + 3, 110, 233)} i={i} className={styles.up} />
            ))}
            {NICELY.map(([x0, x1], i) => (
              <Pane key={x0} at={share(x0 - 3, x1 + 3, 264, 386)} i={i} className={styles.down} />
            ))}
          </div>
          {/* The untouched artwork, laid over the top as the build completes. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={badgeRef} className={styles.badge} src="/brand/codenicely-badge.webp" alt="" width={W} height={H} decoding="sync" />
          <span className={styles.shine}>
            <i />
          </span>
        </div>
      </div>
      {/* Where the header's logo sits, if the header cannot be measured. */}
      <span ref={dockRef} className={styles.dock} />
    </div>
  );
}
