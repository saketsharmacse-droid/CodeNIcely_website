"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True when the visitor asked for reduced motion. Server render assumes full motion. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}

/**
 * One set of curves for everything tied to the scroll, so type, sections and
 * scenes start and stop alike: never at full speed, never dead.
 */
/** How long scroll-tied movement takes to catch up, in seconds. */
export const SCRUB = 0.9;
/** Arriving: quick under its mask, then a long settle. */
export const SETTLE = "power2.out";
/** Ink, light and opacity: gentle at both ends. */
export const FADE = "sine.inOut";
/** Setting off: from rest. */
export const DEPART = "sine.in";

/** Intro coordination between the loader and the hero. */
export const INTRO_EVENT = "cn:intro-done";
/** Fired when the page-transition plates have fully lifted. */
export const TRANSITION_END_EVENT = "cn:transition-end";
/** The page-transition plates start lifting: held entrances may play. */
export const TRANSITION_LIFT_EVENT = "cn:transition-lift";

export function introIsDone() {
  if (typeof document === "undefined") return false;
  const c = document.documentElement.classList;
  return c.contains("intro-skip") || c.contains("intro-done");
}

export function onIntroDone(cb: () => void) {
  if (introIsDone()) {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener(INTRO_EVENT, h, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, h);
}
