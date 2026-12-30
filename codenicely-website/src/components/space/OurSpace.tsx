"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ContextScene } from "@/components/three/ContextScene";
import { useLoopPlayback } from "@/components/media/useLoopPlayback";
import { prefersReducedMotion } from "@/lib/motion";
import { chooseTier } from "@/lib/quality";
import { holdScroll } from "@/lib/lenis";
import { mountCanvas } from "@/lib/webgl";
import { cn } from "@/lib/cn";
import type { SpaceChapter, SpaceMedia } from "@/content/ourSpace";
import type { PlanetHandle } from "./planetRuntime";
import styles from "./OurSpace.module.css";
import { splitWords } from "@/components/motion/splitWords";

type Props = { title: string; intro: string; chapters: SpaceChapter[] };

/**
 * Our Space. It opens in black space on one planet; scrolling carries the
 * camera down to the planet's horizon (the section is pinned with CSS while
 * the page scrolls natively). Below the horizon the team's photos and videos
 * are laid out straight, chapter by chapter, never floating in the scene.
 * Any photo or video opens in a viewer. Without WebGL, on Save-Data or under
 * reduced motion, the opening is a still image of the same planet and is
 * not pinned.
 */
export function OurSpace({ title, intro, chapters }: Props) {
  // The title rises word by word like every other page title (globals.css, "Opening").
  const titleWords = useMemo(() => splitWords(title), [title]);
  const openingRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "live" | "still">("pending");
  const [open, setOpen] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const letGo = useRef<(() => void) | null>(null);

  const allMedia = useMemo(() => chapters.flatMap((c) => c.media), [chapters]);

  /** 0 at the top of the opening, 1 when its pinned stage is about to scroll away. */
  const progress = useCallback(() => {
    const el = openingRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
  }, []);

  const openMedia = useCallback((id: string) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(id);
  }, []);

  // The opening's text follows the same progress, through one CSS variable.
  useEffect(() => {
    const el = openingRef.current;
    if (!el) return;
    let raf = 0;
    const set = () => {
      raf = 0;
      const p = progress();
      el.style.setProperty("--p", p.toFixed(4));
      el.toggleAttribute("data-arrived", p > 0.7);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [progress]);

  useEffect(() => {
    const host = hostRef.current;
    const opening = openingRef.current;
    if (!host || !opening) return;
    const tier = prefersReducedMotion() ? 0 : chooseTier();
    if (tier === 0) {
      const id = requestAnimationFrame(() => setMode("still"));
      return () => cancelAnimationFrame(id);
    }
    const canvas = mountCanvas(host);
    let handle: PlanetHandle | null = null;
    let cancelled = false;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      handle?.setActive(visible);
    });
    io.observe(opening);
    import("./planetRuntime")
      .then(({ createPlanet }) => {
        if (cancelled) return;
        handle = createPlanet({
          canvas,
          host,
          tier,
          progress,
          onReady: () => {
            if (!cancelled) setMode("live");
          },
        });
        if (!handle) setMode("still");
        else handle.setActive(visible);
      })
      .catch(() => setMode("still"));
    return () => {
      cancelled = true;
      io.disconnect();
      handle?.dispose();
      canvas.remove();
    };
  }, [progress]);

  // Leaving with a photo still open must not leave the next page held.
  useEffect(() => () => letGo.current?.(), []);

  // The viewer: a modal dialog; scrolling pauses while it is open.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      letGo.current = holdScroll();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);
  const onClose = () => {
    setOpen(null);
    letGo.current?.();
    returnFocus.current?.focus?.();
  };
  const current = open ? allMedia.find((m) => m.id === open) ?? null : null;
  const siblings = current ? chapters.find((c) => c.media.some((m) => m.id === current.id))?.media ?? [] : [];
  const idx = current ? siblings.findIndex((m) => m.id === current.id) : -1;
  const step = (d: number) => {
    if (idx < 0 || siblings.length < 2) return;
    setOpen(siblings[(idx + d + siblings.length) % siblings.length].id);
  };

  return (
    <div data-surface="carbon" className={styles.root}>
      <section ref={openingRef} className={styles.opening} data-mode={mode} aria-labelledby="our-space-title" data-no-curtain>
        <div className={styles.pin}>
          <div ref={hostRef} className={styles.canvas} aria-hidden />
          {mode === "still" && (
            <picture>
              <source media="(max-aspect-ratio: 9/10)" srcSet="/our-space/planet-still-portrait.webp" width={860} height={1864} />
              <img className={styles.still} src="/our-space/planet-still.webp" alt="" aria-hidden width={1920} height={1080} decoding="async" />
            </picture>
          )}
          <div className={cn("container-page ph", styles.openText)} style={{ "--wc": Math.min(titleWords.count, 14) } as CSSProperties}>
            <h1 id="our-space-title" className="t-display text-display-xl">
              {titleWords.node}
            </h1>
            <p className="ph-intro mt-6 text-lead text-[var(--on-surface-2)] measure-lead">{intro}</p>
            <p className={cn("t-note mt-10 text-[var(--on-surface-2)]", styles.hint)} aria-hidden>
              Scroll
            </p>
          </div>
          <nav className={cn("container-page", styles.arrive)} aria-label="Chapters of Our Space">
            <ol className={styles.index}>
              {chapters.map((ch) => (
                <li key={ch.id}>
                  <a href={`#${ch.id}`} className="link-u">
                    {ch.eyebrow}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className={styles.fade} aria-hidden />
        </div>
      </section>

      <div className={styles.showcase}>
        {chapters.map((ch) => (
          <section key={ch.id} id={ch.id} className={styles.chapter} aria-labelledby={`${ch.id}-title`}>
            <div className="container-page grid-page gap-y-10">
              <header className={cn("col-span-full", ch.media.length ? cn("lg:col-span-4", styles.side) : "lg:col-span-5")}>
                <h2 id={`${ch.id}-title`} className="t-display text-display-l" data-reveal>
                  {ch.title}
                </h2>
                <p className="mt-5 text-[var(--on-surface-2)] measure" data-reveal>
                  {ch.text}
                </p>
                {ch.links && (
                  <div className="mt-8 flex flex-wrap gap-3" data-reveal>
                    {ch.links.map((l, k) => (
                      <ButtonLink key={l.href} href={l.href} variant={k === 0 ? "primary" : "secondary"} external={l.external}>
                        {l.label}
                      </ButtonLink>
                    ))}
                  </div>
                )}
              </header>
              {ch.media.length > 0 && (
                <div className="col-span-full lg:col-span-8 lg:col-start-5">
                  <MediaSet media={ch.media} onOpen={openMedia} />
                </div>
              )}
              {ch.id === "come-and-meet-us" && (
                // The founders, on the office's amphitheatre steps, waving the visitor in.
                <div className="col-span-full lg:col-span-6 lg:col-start-7">
                  <ContextScene variant="cameo-space" dark className={styles.cameo} />
                </div>
              )}
              {ch.beliefs && (
                <ol className={cn("col-span-full lg:col-span-6 lg:col-start-7", styles.beliefs)}>
                  {ch.beliefs.map((b, i) => (
                    <li key={b} className="t-display" data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
                      {b}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        ))}
        <p className={cn("container-page t-note", styles.credit)}>
          Jupiter map by{" "}
          <a className="link-u" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">
            Solar System Scope
          </a>
          , based on NASA imagery, under{" "}
          <a className="link-u" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          . Photos and videos: CodeNicely.
        </p>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.viewer}
        onClose={onClose}
        onKeyDown={(e) => {
          // Arrow keys step through the set, except on a video, where they seek.
          if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !(e.target instanceof HTMLVideoElement)) {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        aria-label={current ? current.caption : "Viewer"}
      >
        {current && (
          <figure className={styles.figure}>
            <div className={styles.media}>
              {current.kind === "photo" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={current.src} alt={current.alt} width={current.width} height={current.height} style={{ ["--ar" as string]: current.width / current.height }} />
              ) : (
                <video
                  key={current.id}
                  src={current.src}
                  poster={current.poster}
                  width={current.width}
                  height={current.height}
                  style={{ ["--ar" as string]: current.width / current.height }}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={current.alt}
                />
              )}
            </div>
            <figcaption className={styles.caption}>
              <span>{current.caption}</span>
              <span className={styles.controls}>
                {siblings.length > 1 && (
                  <>
                    <button type="button" className={styles.iconBtn} onClick={() => step(-1)} aria-label="Previous">
                      <ArrowLeft size={18} strokeWidth={1.5} />
                    </button>
                    <span className="t-note t-tabular">
                      {idx + 1} / {siblings.length}
                    </span>
                    <button type="button" className={styles.iconBtn} onClick={() => step(1)} aria-label="Next">
                      <ArrowRight size={18} strokeWidth={1.5} />
                    </button>
                  </>
                )}
                <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}

/**
 * A chapter's pictures, composed straight: landscape pictures in justified
 * rows of up to two (equal heights, widths from their own proportions), the
 * portrait reels side by side, a landscape video as one wide frame.
 */
function MediaSet({ media, onOpen }: { media: SpaceMedia[]; onOpen: (id: string) => void }) {
  const wide = media.filter((m) => m.width >= m.height);
  const tall = media.filter((m) => m.width < m.height);
  const rows: SpaceMedia[][] = [];
  for (let i = 0; i < wide.length; i += 2) rows.push(wide.slice(i, i + 2));
  return (
    <div className={styles.set}>
      {rows.map((row) => (
        <div key={row[0].id} className={styles.row}>
          {row.map((m, i) => (
            <div key={m.id} className={styles.cell} style={{ flexGrow: m.width / m.height, flexBasis: 0, ["--reveal-delay" as string]: i * 110 } as CSSProperties} data-reveal="media">
              {m.kind === "video" && row.length === 1 ? <LoopTile m={m} onOpen={onOpen} /> : <Tile m={m} onOpen={onOpen} />}
            </div>
          ))}
        </div>
      ))}
      {tall.length > 0 && (
        <div className={styles.reels}>
          {tall.map((m, i) => (
            <div key={m.id} data-reveal="media" style={{ ["--reveal-delay" as string]: i * 90 }}>
              <Tile m={m} onOpen={onOpen} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Tile({ m, onOpen }: { m: SpaceMedia; onOpen: (id: string) => void }) {
  return (
    <figure className={styles.tile}>
      <button type="button" className={styles.frame} onClick={() => onOpen(m.id)} style={{ aspectRatio: `${m.width} / ${m.height}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.kind === "photo" ? m.sm : m.poster} alt="" width={m.width} height={m.height} loading="lazy" decoding="async" />
        {m.kind === "video" && (
          <span className={styles.playMark} aria-hidden>
            <Play size={14} strokeWidth={1.8} />
          </span>
        )}
        <span className="sr-only">
          {m.kind === "video" ? "Play video: " : "View photo: "}
          {m.alt}
        </span>
      </button>
      <figcaption className={cn("t-note", styles.tileCaption)}>{m.caption}</figcaption>
    </figure>
  );
}

/** A landscape video plays silently in place while on screen; selecting it opens the viewer. */
function LoopTile({ m, onOpen }: { m: Extract<SpaceMedia, { kind: "video" }>; onOpen: (id: string) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { playing, toggle } = useLoopPlayback(ref);
  return (
    <figure className={styles.tile}>
      <div className={styles.frame} style={{ aspectRatio: `${m.width} / ${m.height}` }}>
        <video ref={ref} poster={m.poster} width={m.width} height={m.height} muted loop playsInline preload="none" aria-label={m.alt}>
          <source src={m.src} type="video/mp4" />
        </video>
        <button type="button" className={styles.cover} onClick={() => onOpen(m.id)}>
          <span className="sr-only">Open the video larger: {m.alt}</span>
        </button>
        <button type="button" className={styles.loopBtn} onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}>
          {playing ? <Pause size={12} strokeWidth={1.8} aria-hidden /> : <Play size={12} strokeWidth={1.8} aria-hidden />}
          <span className="t-note" aria-hidden>
            {playing ? "Pause" : "Play"}
          </span>
        </button>
      </div>
      <figcaption className={cn("t-note", styles.tileCaption)}>{m.caption}</figcaption>
    </figure>
  );
}
