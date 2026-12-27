"use client";

import { useEffect, useRef } from "react";
import { Wire } from "@/lib/wire/wire";
import { WireStage, type StageTone } from "@/lib/wire/stage";
import styles from "./wire.module.css";

/**
 * Wires for things that hang: client tags, prints. Put it as the first child
 * of a [data-hangers] container whose items are [data-hang]. The items are
 * laid out by CSS (a grid), so nothing moves at load; this groups them into
 * rows and strings one wire along the top of each row, from edge to edge.
 *
 * Each item swings on its thread like a pendulum: it follows the wire under
 * it (so a pluck sets a whole row swinging, one after another), the pointer
 * brushes it as it passes, and on touch a tap swings it and plucks its wire.
 */
type Hang = { el: HTMLElement; wire: Wire; x: number; top: number; h: number; hw: number; th: number; om: number; ps: number; prev: string };

const PITCH = [196, 220, 247, 262, 294];

export function HangingWires({ tone = "dark" }: { tone?: StageTone }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    const els = Array.from(box.querySelectorAll<HTMLElement>("[data-hang]"));
    if (!els.length) return;

    let hangs: Hang[] = [];
    const stage = new WireStage(box, canvas, {
      tone,
      thickness: 1.4,
      layout: (s) => {
        const r = box.getBoundingClientRect();
        const m = Math.max(8, s.w * 0.012);
        // Rows: items sharing a top edge (to the pixel).
        els.forEach((el) => (el.style.transform = ""));
        const rows = new Map<number, HTMLElement[]>();
        for (const el of els) {
          const b = el.getBoundingClientRect();
          const key = Math.round(b.top - r.top);
          rows.set(key, [...(rows.get(key) ?? []), el]);
        }
        const keys = [...rows.keys()].sort((a, b) => a - b);
        const wires = keys.map((_, i) => stage.wires[i] ?? new Wire({ pitch: PITCH[i % PITCH.length], f: 3.6 + i * 0.25, damp: 1.1, snap: 40 }));
        keys.forEach((k, i) => wires[i].geom(m, s.w - m, k));
        stage.wires = wires;
        const old = new Map(hangs.map((h) => [h.el, h]));
        hangs = keys.flatMap((k, i) =>
          rows.get(k)!.map((el) => {
            const b = el.getBoundingClientRect();
            const prev = old.get(el);
            return {
              el,
              wire: wires[i],
              x: b.left + b.width / 2 - r.left,
              top: k,
              h: b.height,
              hw: b.width / 2,
              th: prev?.th ?? 0,
              om: prev?.om ?? 0,
              ps: 0,
              prev: "",
            };
          }),
        );
      },
    });

    const swing = (dt: number) => {
      const p = stage.pointer;
      let busy = false;
      for (const t of hangs) {
        const s = Math.atan(t.wire.slope(t.x));
        const ds = dt > 0 ? (s - t.ps) / dt : 0;
        t.ps = s;
        // Larger items are heavier: they swing slower and less far.
        const heavy = Math.max(1, t.h / 90);
        // Brushed by the pointer passing through the item.
        if (p.on && p.vx && Math.abs(p.x - t.x) < t.hw && p.y > t.top && p.y < t.top + t.h) t.om += (p.vx * 0.012) / heavy;
        const acc = (-22 * t.th) / Math.sqrt(heavy) - 2.4 * t.om - (ds * 14) / heavy;
        t.om += acc * dt;
        t.th += t.om * dt;
        const lim = 0.45 / heavy;
        t.th = Math.max(-lim, Math.min(lim, t.th));
        if (Math.abs(t.th) < 0.0004 && Math.abs(t.om) < 0.002 && Math.abs(ds) < 0.002) {
          t.th = 0;
          t.om = 0;
        } else busy = true;
      }
      return busy;
    };
    const render = () => {
      for (const t of hangs) {
        const dy = t.wire.at(t.x);
        const rot = ((t.th + (t.ps * 0.8) / Math.max(1, t.h / 90)) * 180) / Math.PI;
        const tr = Math.abs(dy) < 0.05 && Math.abs(rot) < 0.03 ? "" : `translate3d(0,${dy.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
        if (tr !== t.prev) {
          t.el.style.transform = tr;
          t.prev = tr;
        }
      }
    };
    stage.renderers.push({ tick: swing, render });

    // Touch: a tap on an item swings it and plucks its wire.
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || stage.still) return;
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-hang]");
      const t = el && hangs.find((h) => h.el === el);
      if (!t || (e.target as Element).closest("a, button")) return;
      t.om += (t.om >= 0 ? 2.6 : -2.6) / Math.max(1, t.h / 90);
      stage.pluck(t.wire, t.x, 12);
    };
    box.addEventListener("pointerup", onUp, { passive: true });

    box.dataset.live = "";
    stage.resize();
    document.fonts?.ready.then(() => stage.resize());
    // Images can change row heights as they load.
    const imgs = Array.from(box.querySelectorAll("img")).filter((i) => !i.complete);
    imgs.forEach((i) => i.addEventListener("load", () => stage.resize(), { once: true }));

    return () => {
      box.removeEventListener("pointerup", onUp);
      stage.dispose();
      delete box.dataset.live;
      els.forEach((el) => (el.style.transform = ""));
    };
  }, [tone]);

  return <canvas ref={ref} className={styles.canvas} style={{ zIndex: 0 }} aria-hidden />;
}
