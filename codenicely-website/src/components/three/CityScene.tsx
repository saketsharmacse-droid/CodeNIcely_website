"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import { chooseTier } from "@/lib/quality";
import { mountCanvas } from "@/lib/webgl";
import { districts } from "@/components/home/districts";
import type { TrackPoint } from "./stage/stageRuntime";
import styles from "@/components/home/CityChapter.module.css";

/**
 * The city's stage: a tall track whose screen-high frame stays in place while
 * the city builds (plain sticky positioning; the page scrolls normally). The
 * district labels follow their buildings every frame; their positions are
 * written straight to the DOM, not through React state. On a low tier (no
 * WebGL) the track collapses to a still photograph of the finished city above
 * the list; under reduced motion the finished city is drawn once, without the hold.
 */
type Mode = "pinned" | "still" | "off";
const noopSubscribe = () => () => {};
/** Decided on the client; the server (and hydration) render the pinned track. */
function clientMode(): Mode {
  if (prefersReducedMotion()) return "still";
  return chooseTier() === 0 ? "off" : "pinned";
}

export function CityScene() {
  const trackRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLAnchorElement>());
  const [live, setLive] = useState(false);
  const chosen = useSyncExternalStore(noopSubscribe, clientMode, () => "pinned" as Mode);
  const [failed, setFailed] = useState(false);
  const mode: Mode = failed ? "off" : chosen;

  useEffect(() => {
    const track = trackRef.current;
    const box = boxRef.current;
    const host = hostRef.current;
    if (!track || !box || !host) return;
    if (chosen === "off") return;
    const still = chosen === "still";
    const tier = still ? 1 : (chooseTier() as 1 | 2);
    const canvas = mountCanvas(host);
    // Half-widths of the label pills, measured once they are first shown.
    const half = new Map<string, number>();
    const pad = 12;
    const onTrack = (pts: TrackPoint[]) => {
      const fw = box.clientWidth;
      const fh = box.clientHeight;
      for (const p of pts) {
        const el = labels.current.get(p.id);
        if (!el) continue;
        const inside = p.x > pad && p.x < fw - pad && p.y > 80 && p.y < fh - pad;
        const on = p.front && inside ? p.on : 0;
        if (on > 0 && !half.has(p.id)) {
          const pill = el.firstElementChild as HTMLElement | null;
          if (pill && pill.offsetWidth) half.set(p.id, pill.offsetWidth / 2);
        }
        // Keep the pill inside the frame; its wire still drops to the building.
        const hw = half.get(p.id) ?? 0;
        const shift = Math.min(0, fw - pad - (p.x + hw)) + Math.max(0, pad - (p.x - hw));
        el.style.setProperty("--shift", `${shift.toFixed(1)}px`);
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        el.style.opacity = on.toFixed(3);
        el.style.visibility = on > 0.02 ? "visible" : "hidden";
      }
    };

    let handle: { dispose: () => void } | null = null;
    let cancelled = false;
    const start = () => {
      import("./stage/stageRuntime")
        .then(({ createStage }) => {
          if (cancelled) return;
          handle = createStage({
            container: box,
            canvas,
            kind: "city",
            tier,
            dark: false,
            still,
            zone: track,
            onTrack,
            onReady: () => {
              if (!cancelled) setLive(true);
            },
          });
          if (!handle) setFailed(true);
        })
        .catch(() => {});
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) ric(start, { timeout: 1200 });
        else window.setTimeout(start, 200);
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(track);
    return () => {
      cancelled = true;
      io.disconnect();
      handle?.dispose();
      handle = null;
      canvas.remove();
    };
  }, [chosen]);

  return (
    <div ref={trackRef} className={styles.track} data-mode={mode}>
      <div className={styles.frame}>
        <div ref={boxRef} className={styles.stage} aria-hidden data-cursor={live ? "explore" : undefined}>
          <div ref={hostRef} className={cn("absolute inset-0 transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")} />
          {mode === "off" && (
            // eslint-disable-next-line @next/next/no-img-element -- a plain lazy still for visitors without WebGL; no optimiser round trip needed
            <img src="/3d/stills/city.webp" alt="" loading="lazy" decoding="async" className={styles.poster} />
          )}
        </div>
        {/* Labels: pointer shortcuts to the same links as the list below (hidden from assistive tech, not focusable). */}
        <div className={styles.labels} aria-hidden>
          {districts.map((d) => (
            <Link
              key={d.id}
              href={d.href}
              tabIndex={-1}
              className={styles.label}
              ref={(el) => {
                if (el) labels.current.set(d.id, el);
                else labels.current.delete(d.id);
              }}
            >
              <span className={styles.pill}>
                <span className="font-medium">{d.name}</span>
                <span className={styles.what}>{d.what}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
