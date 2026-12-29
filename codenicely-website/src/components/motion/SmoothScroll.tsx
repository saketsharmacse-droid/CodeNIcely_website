"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap } from "@/lib/gsap";
import { getLenis, setLenis } from "@/lib/lenis";

/**
 * Inertial scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger and
 * the smoothed position never disagree. It only smooths the wheel: touch
 * keeps the platform's own scrolling, keyboard and scrollbar still work, and
 * nothing is pinned or hijacked. Off under reduced motion. Loaded after the
 * page is idle, so it is never part of the first paint.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};
    const start = () =>
      Promise.all([import("lenis"), loadGsap()]).then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
        if (cancelled) return;
        const header = () =>
          parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
        const lenis = new Lenis({
          lerp: 0.082,
          wheelMultiplier: 1,
          anchors: { offset: -(header() + 16) },
          allowNestedScroll: true,
        });
        setLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        // First in every frame: whatever reads the scroll position reads this frame's.
        gsap.ticker.add(tick, false, true);
        gsap.ticker.lagSmoothing(0);
        cleanup = () => {
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          setLenis(null);
        };
      });
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 600));
    const id = idle(() => void start());
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(id as number);
      else clearTimeout(id as number);
      cleanup();
    };
  }, []);

  // A new page starts at its top (or at its #anchor), with no smoothing.
  useEffect(() => {
    const lenis = getLenis();
    if (!lenis) return;
    if (!window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => {
      lenis.resize();
      void loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
