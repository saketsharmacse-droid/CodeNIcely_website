"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type Conn = { saveData?: boolean };

const noopSubscribe = () => () => {};

/** Autoplay is held back for reduced motion and for visitors saving data. */
export function autoplayAllowed() {
  if (typeof window === "undefined" || prefersReducedMotion()) return false;
  const c = (navigator as Navigator & { connection?: Conn }).connection;
  return !c?.saveData;
}

/**
 * A muted video that loops for as long as the page is open. It starts when it
 * comes near the viewport and, while muted, rests whenever it is off screen
 * or the tab is hidden (it picks up again on return), so it costs nothing
 * unseen. Pausing is always available to the visitor and is respected.
 */
export function useLoopPlayback(ref: RefObject<HTMLVideoElement | null>, opts: { rootMargin?: string } = {}) {
  // Decided on the client; the server (and hydration) always render the poster state.
  const auto = useSyncExternalStore(noopSubscribe, autoplayAllowed, () => false);
  const [playing, setPlaying] = useState(false);
  const userPaused = useRef(false);
  const visible = useRef(false);
  const margin = opts.rootMargin ?? "200px 0px";

  const tryPlay = useCallback(() => {
    const v = ref.current;
    if (!v || userPaused.current) return;
    if (v.preload === "none") v.preload = "auto";
    v.play().catch(() => setPlaying(false));
  }, [ref]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !auto) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting) tryPlay();
        else if (v.muted) v.pause();
      },
      { rootMargin: margin },
    );
    io.observe(v);
    const onVis = () => {
      if (document.hidden) {
        if (v.muted) v.pause();
      } else if (visible.current) tryPlay();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref, margin, tryPlay, auto]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    v.addEventListener("playing", on);
    v.addEventListener("pause", off);
    return () => {
      v.removeEventListener("playing", on);
      v.removeEventListener("pause", off);
    };
  }, [ref]);

  // When the route is hidden (kept alive in the background), stop playback.
  useLayoutEffect(() => {
    const v = ref.current;
    return () => v?.pause();
  }, [ref]);

  const toggle = useCallback(() => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      tryPlay();
    } else {
      userPaused.current = true;
      v.pause();
    }
  }, [ref, tryPlay]);

  /** Forget a visitor's pause (used when they choose to play with sound). */
  const clearPause = useCallback(() => {
    userPaused.current = false;
  }, []);

  return { auto, playing, toggle, tryPlay, clearPause };
}
