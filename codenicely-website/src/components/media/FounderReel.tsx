"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { FounderReel as Reel } from "@/content/company";
import { cn } from "@/lib/cn";
import styles from "./media.module.css";

/**
 * A founder's reel in a tall window, at its own 9:16 proportions. Nothing
 * downloads until the visitor asks: the poster carries the frame, and "Play"
 * starts the reel from the beginning with sound and native controls. It
 * pauses itself when it leaves the screen, the tab is hidden, or the route is
 * put away in the background, so it is never heard unseen.
 */
export function FounderReel({ reel, caption, className }: { reel: Reel; caption: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !on) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
    });
    io.observe(v);
    const onVis = () => {
      if (document.hidden) v.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [on]);

  useLayoutEffect(() => {
    const v = ref.current;
    return () => v?.pause();
  }, []);

  const play = () => {
    const v = ref.current;
    if (!v) return;
    setOn(true);
    v.preload = "auto";
    v.currentTime = 0;
    v.play().catch(() => {
      /* Native controls remain available. */
    });
    v.focus();
  };

  return (
    <figure className={cn(styles.reel, className)}>
      <div className={styles.reelFrame}>
        <video
          ref={ref}
          className={styles.video}
          width={reel.width}
          height={reel.height}
          poster={reel.poster}
          preload="none"
          playsInline
          controls={on}
          tabIndex={on ? 0 : -1}
          aria-label={reel.label}
        >
          <source src={reel.src} type="video/mp4" />
        </video>
        {!on && (
          <button type="button" className={styles.playButton} onClick={play} data-cursor="play">
            <span className={styles.playDisc} aria-hidden>
              <Play size={20} strokeWidth={1.5} fill="currentColor" />
            </span>
            <span className={styles.playText}>
              <span className="font-medium">Play</span>
              <span className="t-note">
                {reel.duration} s · with sound<span className="sr-only"> — {reel.label}</span>
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className={cn("t-note", styles.reelCaption)}>
        <span>{caption}</span>
        <span className="text-[var(--on-surface-2)]">Video: {reel.credit}</span>
      </figcaption>
    </figure>
  );
}
