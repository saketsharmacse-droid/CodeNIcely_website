"use client";

import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

export type Gsap = typeof GsapType;
type Loaded = { gsap: Gsap; ScrollTrigger: typeof ScrollTriggerType };
let pending: Promise<Loaded> | null = null;

/**
 * GSAP is loaded on demand, never in the initial bundle: every use is an
 * effect or an event handler, so nothing on screen waits for it. The first
 * caller triggers the download; plugins are registered once.
 */
export function loadGsap(): Promise<Loaded> {
  if (!pending) {
    pending = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
      const gsap = g.gsap;
      gsap.registerPlugin(st.ScrollTrigger);
      gsap.defaults({ ease: "power3.out", duration: 0.8 });
      return { gsap, ScrollTrigger: st.ScrollTrigger };
    });
  }
  return pending;
}
