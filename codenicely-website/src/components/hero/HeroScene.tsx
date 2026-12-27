"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { introIsDone, onIntroDone } from "@/lib/motion";
import { trackReady } from "@/lib/readiness";
import { chooseTier } from "@/lib/quality";
import { mountCanvas } from "@/lib/webgl";
import type { Callout, SceneHandle, TrackPoint } from "./sceneRuntime";
import styles from "./Hero.module.css";

/** Set once the travel has played in this page session; later visits open settled. */
let played = false;

/**
 * The systems model. build="intro": it builds as the loader opens (the old
 * opening); build="scroll": it builds with the scroll as its chapter comes
 * into view, and the loader never waits for it.
 */
export function HeroScene({
  poster,
  build = "intro",
  className,
}: {
  poster: ReactNode;
  build?: "intro" | "scroll";
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"poster" | "live">("poster");
  const [callouts, setCallouts] = useState<Callout[] | null>(null);
  const layerRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const host = hostRef.current;
    if (!box || !host) return;
    const tier = chooseTier();
    if (tier === 0) return;
    const canvas = mountCanvas(host);

    let cancelled = false;
    let handle: SceneHandle | null = null;
    let opened = build === "scroll" || introIsDone();
    let ready = false;
    const cleanups: (() => void)[] = [];

    const begin = () => {
      if (!handle || cancelled) return;
      setMode("live");
      if (build === "scroll") {
        handle.scrub();
        return;
      }
      if (played) {
        handle.settle();
        return;
      }
      played = true;
      // The first visit plays the full travel as the loader opens; later
      // visits (intro skipped) get a shorter one.
      handle.play(document.documentElement.classList.contains("intro-skip") ? 3200 : 4400);
    };

    const onOpening = () => {
      opened = true;
      if (ready) begin();
    };
    let markReady = () => {};
    if (build === "intro") {
      window.addEventListener("cn:intro-opening", onOpening, { once: true });
      cleanups.push(() => window.removeEventListener("cn:intro-opening", onOpening));
      cleanups.push(onIntroDone(onOpening));
      // The intro loader waits briefly for the scene (it is the opening's main
      // visual), but never more than 0.9 s: on a slow device the page opens
      // and the scene builds in place.
      trackReady(new Promise<void>((r) => (markReady = r)), { weight: 2, timeout: 900, label: "Building the model" });
      cleanups.push(() => markReady());
    }

    import("./sceneRuntime")
      .then(({ createScene }) => {
        if (cancelled) return;
        handle = createScene({
          container: box,
          canvas,
          tier,
          onSettled: (c) => setCallouts(c),
          onMoving: () => setCallouts(null),
          // The model moves under the pointer and with the scroll: keep each label on its anchor.
          onTrack: (pts: TrackPoint[]) => {
            const layer = layerRef.current;
            if (!layer) return;
            for (const p of pts) {
              const li = layer.querySelector<HTMLElement>(`[data-id="${p.id}"]`);
              if (li) {
                li.style.left = `${p.x}px`;
                li.style.top = `${p.y}px`;
              }
            }
          },
          onFail: () => {
            setMode("poster");
            setCallouts(null);
          },
        });
        markReady();
        if (!handle) return;
        ready = true;
        if (opened) begin();
      })
      .catch(() => {
        /* The static drawing stays. */
        markReady();
      });

    return () => {
      cancelled = true;
      cleanups.forEach((f) => f());
      handle?.dispose();
      handle = null;
      canvas.remove();
      setMode("poster");
      setCallouts(null);
    };
  }, [build]);

  return (
    <div ref={boxRef} className={cn(styles.scene, className)} data-mode={mode} data-cursor={mode === "live" ? "explore" : undefined} aria-hidden>
      <div className={styles.poster}>{poster}</div>
      <div ref={hostRef} className={styles.canvas} />
      {callouts && (
        <ul ref={layerRef} className={styles.callouts}>
          {callouts.map((c, i) => (
            <li
              key={c.id}
              data-id={c.id}
              className={cn(styles.callout, c.side === "l" ? styles.calloutL : styles.calloutR)}
              style={{ left: c.x, top: c.y, ["--i" as string]: i }}
            >
              <span className={styles.dot} />
              <span className={styles.leader} />
              <span className={styles.calloutText}>
                <span className={styles.calloutIndex}>{c.index}</span>
                {!c.compact && <> {c.label}</>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
