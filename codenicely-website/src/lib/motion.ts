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
