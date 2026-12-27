"use client";

import { useRef } from "react";
import { Pause, Play } from "lucide-react";
import { teamMoment } from "@/content/company";
import { cn } from "@/lib/cn";
import { useLoopPlayback } from "./useLoopPlayback";
import styles from "./media.module.css";

/**
 * The short team clip (2.3 s, no sound). It loops silently for as long as the
 * page is open, resting only while it is off screen. A pause control is always
 * present. Under reduced motion or data saving it waits for the visitor, and
 * nothing of the clip is fetched until then (preload none; useLoopPlayback
 * raises it to auto only when the clip is about to play).
 */
export function TeamMoment({ caption, className }: { caption?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { playing, toggle } = useLoopPlayback(ref);

  return (
    <figure className={cn(styles.moment, className)}>
      <div className={styles.momentFrame} data-reveal="media">
        <video
          ref={ref}
          className={styles.video}
          width={teamMoment.width}
          height={teamMoment.height}
          poster={teamMoment.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label="The CodeNicely team together, a short looping clip without sound"
        >
          <source src={teamMoment.src} type="video/mp4" />
        </video>
        <button type="button" className={styles.momentButton} onClick={toggle} aria-label={playing ? "Pause the team clip" : "Play the team clip"}>
          {playing ? <Pause size={12} strokeWidth={1.8} aria-hidden /> : <Play size={12} strokeWidth={1.8} aria-hidden />}
          <span className="t-note" aria-hidden>{playing ? "Pause" : "Play"}</span>
        </button>
      </div>
      {caption && <figcaption className={cn("t-note", styles.momentCaption)}>{caption}</figcaption>}
    </figure>
  );
}
