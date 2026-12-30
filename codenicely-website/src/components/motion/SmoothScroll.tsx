"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { loadGsap } from "@/lib/gsap";
import { frameTime, getLenis, setLenis } from "@/lib/lenis";

/** How closely the page follows: a wheel moves in steps that need rounding off, a trackpad is already smooth. */
const WHEEL = 0.1;
const TRACKPAD = 0.22;
/** A frame that took longer than this counts as this long, so the page glides on after a hitch instead of leaping. */
const LONGEST = 50;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The parts of Lenis reached below; its version is pinned in package.json. */
type Inside = {
  animate?: { isRunning: boolean; value: number; to: number; lerp?: number; duration?: number; stop(): void; onUpdate?: (v: number, done: boolean) => void; advance(dt: number): void };
  virtualScroll?: Record<"onTouchStart" | "onTouchMove" | "onTouchEnd", (e: TouchEvent) => void>;
};

/**
 * Lenis eases by covering a share of what is left, so every notch of the
 * wheel starts at full speed: a run of notches is a run of small kicks. Here
 * the page keeps the speed it has and is drawn to the target by a critically
 * damped spring instead. Same delay, no kicks, a shorter tail, no overshoot.
 */
function giveWeight(lenis: Lenis) {
  const m = (lenis as unknown as Inside).animate;
  if (typeof m?.advance !== "function") return;
  const plain = m.advance.bind(m);
  let speed = 0;
  m.advance = (dt) => {
    if (!m.isRunning || m.duration || !m.lerp) {
      speed = 0;
      return plain(dt);
    }
    if (dt <= 0) return;
    const w = m.lerp * 120, x = m.value - m.to, j = (speed + w * x) * dt, k = Math.exp(-w * dt);
    m.value = Math.min(lenis.limit, Math.max(0, m.to + (x + j) * k));
    speed = (speed - w * j) * k;
    const done = Math.abs(m.to - m.value) < 0.25 && Math.abs(speed) < 12;
    if (done) {
      m.value = m.to;
      speed = 0;
      m.stop();
    }
    m.onUpdate?.(m.value, done);
  };
}

/**
 * On a laptop with a touch screen a finger scrolls natively. Lenis only needs
 * to know about it, so it listens without the right to hold the gesture up:
 * otherwise every touch waits for the main thread.
 */
function letTouchThrough(lenis: Lenis) {
  const v = (lenis as unknown as Inside).virtualScroll;
  if (!v?.onTouchMove) return () => {};
  const pairs = (["onTouchStart", "onTouchMove", "onTouchEnd"] as const).map((k) => {
    const type = k.slice(2).toLowerCase(), heard = (e: Event) => void (lenis.isStopped || v[k](e as TouchEvent));
    window.removeEventListener(type, v[k] as EventListener, { capture: false });
    window.addEventListener(type, heard, { passive: true });
    return [type, heard] as const;
  });
  return () => pairs.forEach(([type, heard]) => window.removeEventListener(type, heard));
}

/**
 * Smooth scrolling (Lenis) for the wheel, the trackpad and the keyboard, moved
 * by GSAP's ticker before anything else in the frame, so ScrollTrigger, the
 * camera and the page always agree. Touch keeps the platform's own scrolling:
 * on devices with nothing but touch Lenis is not even created. Off under
 * reduced motion; both are watched, not only read once.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)"), mouse = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    let turn = 0;
    let cleanup = () => {};

    const start = (mine: number) =>
      Promise.all([import("lenis"), loadGsap()]).then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
        if (mine !== turn) return;
        const lenis = new Lenis({
          lerp: WHEEL,
          smoothKeyboard: true,
          allowNestedScroll: true,
          // Clear of the header by the page's own scroll-padding, which Lenis reads.
          anchors: { duration: 1.1, easing: easeInOut },
          virtualScroll: ({ event }) => {
            if (event.type === "wheel") {
              // A notched wheel counts in 120s; a trackpad sends whatever the fingers did.
              const notch = Math.abs((event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 120);
              lenis.options.lerp = notch >= 120 && notch % 120 === 0 ? WHEEL : TRACKPAD;
            } else if (event.type === "keydown") lenis.options.lerp = WHEEL;
            return true;
          },
        });
        giveWeight(lenis);
        const untouch = letTouchThrough(lenis);
        setLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        let last = frameTime(), clock = 1;
        const tick = () => {
          const now = frameTime();
          clock += Math.min(LONGEST, Math.max(0, now - last));
          last = now;
          lenis.raf(clock);
        };
        // First in every frame: whatever reads the scroll position reads this frame's.
        gsap.ticker.add(tick, false, true);
        cleanup = () => {
          gsap.ticker.remove(tick);
          untouch();
          lenis.destroy();
          setLenis(null);
          cleanup = () => {};
        };
      });

    const decide = () => {
      const mine = ++turn;
      cleanup();
      if (calm.matches || !mouse.matches) return;
      // The page has painted by now. Waiting for an idle moment would leave the first turns of
      // the wheel to the browser while a scene is still being built.
      void start(mine);
    };
    decide();
    calm.addEventListener("change", decide);
    mouse.addEventListener("change", decide);
    return () => {
      turn++;
      calm.removeEventListener("change", decide);
      mouse.removeEventListener("change", decide);
      cleanup();
    };
  }, []);

  // Back and forward: the browser puts the reader where they had been, and an unfinished glide
  // must not carry on from there. (A click on an #anchor is a popstate too; the page stays the same.)
  const path = useRef<string | null>(null);
  const returning = useRef(false);
  useEffect(() => {
    const onPop = () => {
      if (window.location.pathname === path.current) return;
      returning.current = true;
      getLenis()?.reset();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A new page starts at its top, or at the #anchor the router took it to.
  useEffect(() => {
    const first = path.current === null, back = returning.current;
    path.current = pathname;
    returning.current = false;
    if (first) return;
    const settle = () => {
      const lenis = getLenis();
      lenis?.reset();
      lenis?.resize();
    };
    if (!back && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    settle();
    const id = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
