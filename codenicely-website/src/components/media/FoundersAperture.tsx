"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { foundersVideo } from "@/content/company";
import { loadGsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useLoopPlayback } from "./useLoopPlayback";
import styles from "./media.module.css";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m} min ${String(Math.round(s - m * 60)).padStart(2, "0")} s`;
}

/**
 * The founders' message. The frame opens from the badge's circle into the
 * full picture as it scrolls into view (scrubbed, never pinned). It plays on
 * a silent loop for as long as the page is open (browsers only allow muted
 * autoplay); "Sound on" restarts the message from the beginning with sound and
 * native controls. A pause control is always present. Under reduced motion or
 * data saving it waits for the visitor. Captions load when a file is supplied.
 */
export function FoundersAperture() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const { auto, playing, toggle, clearPause } = useLoopPlayback(videoRef, { rootMargin: "400px 0px" });

  useEffect(() => {
    const el = frameRef.current;
    if (!el || prefersReducedMotion()) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { clipPath: "circle(22% at 50% 50%)" },
          {
            clipPath: "circle(75% at 50% 50%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 92%", end: "center 55%", scrub: 0.9 },
          },
        );
      }, el);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const withSound = () => {
    const v = videoRef.current;
    if (!v) return;
    setSound(true);
    clearPause();
    v.preload = "auto";
    v.currentTime = 0;
    v.muted = false;
    v.play().catch(() => {
      /* Native controls remain available. */
    });
    v.focus();
  };

  const cap = foundersVideo.captions;
  const label = "A message from CodeNicely's founders, Meghal Agrawal and Ujjwal Agrawal";

  return (
    <div className={styles.aperture}>
      <div ref={frameRef} className={styles.apertureFrame}>
        <video
          ref={videoRef}
          className={styles.video}
          width={foundersVideo.width}
          height={foundersVideo.height}
          poster={foundersVideo.poster}
          preload="none"
          muted={!sound}
          loop
          playsInline
          controls={sound}
          tabIndex={sound ? 0 : -1}
          aria-label={label}
        >
          <source src={foundersVideo.src} type="video/mp4" />
          {cap && <track kind="captions" src={cap.src} srcLang={cap.srclang} label={cap.label} default />}
        </video>
        {!sound && (
          <>
            {auto ? (
              <button type="button" className={styles.soundPill} onClick={withSound} data-cursor="sound">
                <Volume2 aria-hidden size={14} strokeWidth={1.8} />
                <span>Sound on</span>
                <span className="sr-only"> — play the founders&rsquo; message from the start, {fmt(foundersVideo.duration)}</span>
              </button>
            ) : (
              <button type="button" className={styles.playButton} onClick={withSound} data-cursor="play">
                <span className={styles.playDisc} aria-hidden>
                  <Play size={22} strokeWidth={1.5} fill="currentColor" />
                </span>
                <span className={styles.playText}>
                  <span className="font-medium">Play the founders&rsquo; message</span>
                  <span className="t-note">{fmt(foundersVideo.duration)} · with sound</span>
                </span>
              </button>
            )}
            {auto && (
              <button
                type="button"
                className={styles.loopToggle}
                onClick={toggle}
                aria-label={playing ? "Pause the silent loop" : "Play the silent loop"}
              >
                {playing ? <Pause size={12} strokeWidth={1.8} aria-hidden /> : <Play size={12} strokeWidth={1.8} aria-hidden />}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
