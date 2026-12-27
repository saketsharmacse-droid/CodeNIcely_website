"use client";

import { useEffect, useRef } from "react";
import { Wire } from "@/lib/wire/wire";
import { WireStage } from "@/lib/wire/stage";
import { cn } from "@/lib/cn";
import styles from "./strings.module.css";

/**
 * A divider drawn as a real wire, on the same engine as every other wire on
 * the site (lib/wire): the pointer catches it, stretches it and lets it ring;
 * on touch a tap plucks it. It is drawn in by the die the first time it comes
 * into view. With `tie`, its right end is tied off with the ember full stop,
 * the way the site's last wire ends. It carries no meaning of its own
 * (aria-hidden) and is a straight, still wire under reduced motion.
 */
export function TensionRule({
  label,
  aside,
  className,
  tie = false,
}: {
  label?: string;
  aside?: string;
  className?: string;
  tie?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    const surface = track.closest<HTMLElement>("[data-surface]")?.dataset.surface ?? "bone";
    const dark = surface === "carbon" || surface === "forge" || surface === "patina";
    const wire = new Wire({ pitch: 131, f: 3.8, damp: 1.2, snap: 30 });
    wire.ends = tie ? "tie" : "pins";
    const stage = new WireStage(track, canvas, {
      tone: dark ? "dark" : "light",
      thickness: 1.4,
      scrollKick: 0,
      layout: (s) => {
        const pad = tie ? 10 : 3;
        wire.geom(3, s.w - pad, s.h / 2);
        if (drawT < 0 && !stage.still) wire.drawTo = wire.x0;
      },
    });
    stage.wires = [wire];

    let drawT = -1;
    stage.renderers.push({
      tick: (dt) => {
        if (drawT < 0) return false;
        drawT += dt * 1000;
        const k = Math.min(1, drawT / 1100);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        wire.drawTo = k >= 1 ? null : wire.x0 + (wire.x1 - wire.x0) * e;
        if (k >= 1) {
          drawT = -2;
          wire.locked = false;
          stage.pluck(wire, wire.x0 + (wire.x1 - wire.x0) * 0.62, -8);
          return true;
        }
        return true;
      },
    });

    if (!stage.still) wire.locked = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (stage.still) return;
        drawT = 0;
        stage.kick();
      },
      { threshold: 0.6 },
    );
    io.observe(track);
    stage.resize();

    return () => {
      io.disconnect();
      stage.dispose();
    };
  }, [tie]);

  return (
    <div className={cn(styles.rule, className)} data-cursor="pluck">
      {label && <span className={cn("t-note", styles.ruleLabel)}>{label}</span>}
      <div ref={trackRef} className={styles.ruleTrack}>
        <canvas ref={canvasRef} className={styles.ruleCanvas} aria-hidden />
      </div>
      {aside && <span className={cn("t-note", styles.ruleLabel)}>{aside}</span>}
    </div>
  );
}
