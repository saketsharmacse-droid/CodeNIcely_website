"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import { chooseTier } from "@/lib/quality";
import { mountCanvas } from "@/lib/webgl";
import type { Variant as LightVariant } from "./contextRuntime";
import type { StageKind } from "./stage/stageRuntime";

/**
 * `LightVariant`s are the small line-and-point objects (contextRuntime);
 * `StageKind`s are the purpose-built, physically lit scenes with models and
 * shadows (stage/*), each made for one page.
 */
export type Variant = LightVariant | StageKind;

const LIGHT = new Set<string>(["globe", "network", "stack", "cards", "rings"]);

/**
 * A contextual 3D scene for a page header. three.js and the scene's assets are
 * fetched only when the box nears the viewport and the browser is idle, never
 * for the low tier. Under reduced motion a single still frame is drawn. The
 * canvas fades in only once the first frame is ready, so nothing pops.
 */
export function ContextScene({
  variant,
  dark,
  className,
  fallback,
}: {
  variant: Variant;
  dark: boolean;
  className?: string;
  /**
   * A rendered still of the scene's settled frame, shown in the same box on
   * the low tier (no WebGL). Defaults to /3d/stills/{variant}.webp, which
   * exists for every stage scene.
   */
  fallback?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const host = hostRef.current;
    if (!box || !host) return;
    const still = prefersReducedMotion();
    const tier = still ? 1 : chooseTier();
    // Every stage scene has a settled still in /3d/stills; the light line-and-point
    // objects have none and simply leave their box empty.
    const poster = fallback ?? (LIGHT.has(variant) ? undefined : `/3d/stills/${variant}.webp`);
    if (tier === 0) {
      // The box keeps its size either way, so showing the still moves nothing.
      if (!poster) return;
      const img = document.createElement("img");
      img.src = poster;
      img.alt = "";
      img.decoding = "async";
      img.className = "absolute inset-0 h-full w-full object-contain";
      box.appendChild(img);
      return () => img.remove();
    }
    const canvas = mountCanvas(host);

    let handle: { dispose: () => void } | null = null;
    let cancelled = false;
    const start = () => {
      if (LIGHT.has(variant)) {
        import("./contextRuntime")
          .then(({ createContextScene }) => {
            if (cancelled) return;
            handle = createContextScene({ container: box, canvas, variant: variant as LightVariant, tier, dark, still });
            if (handle) setLive(true);
          })
          .catch(() => {});
      } else {
        import("./stage/stageRuntime")
          .then(({ createStage }) => {
            if (cancelled) return;
            handle = createStage({
              container: box,
              canvas,
              kind: variant as StageKind,
              tier,
              dark,
              still,
              onReady: () => {
                if (!cancelled) setLive(true);
              },
            });
          })
          .catch(() => {});
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) ric(start, { timeout: 1200 });
        else window.setTimeout(start, 200);
      },
      // Start about half a screen early, so the build is done before the box is seen.
      { rootMargin: "60% 0px" },
    );
    io.observe(box);
    return () => {
      cancelled = true;
      io.disconnect();
      handle?.dispose();
      handle = null;
      canvas.remove();
    };
  }, [variant, dark, fallback]);

  return (
    <div ref={boxRef} className={cn("relative", className)} aria-hidden data-scene={variant} data-cursor={live ? "explore" : undefined}>
      <div
        ref={hostRef}
        className={cn("absolute inset-0 h-full w-full transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}
