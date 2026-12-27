"use client";

import { useEffect, useRef } from "react";
import { Wire } from "@/lib/wire/wire";
import { StrungLine } from "@/lib/wire/strung";
import { WireStage, type StageTone } from "@/lib/wire/stage";
import styles from "./wire.module.css";

/**
 * The wires for strung headings (see StrungHeading). Put it as a direct child
 * of a positioned, isolated section: its canvas covers the section, so the
 * wires run edge to edge while the type keeps to the page grid. Every
 * [data-strung] heading in the section gets one wire per line.
 *
 * The wires are drawn in, and the lines rise onto them, the first time the
 * heading comes into view; under reduced motion they are simply there.
 */
const PITCH = [165, 196, 220, 247];

export function StrungWires({ tone = "dark" }: { tone?: StageTone }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.parentElement;
    if (!canvas || !section) return;
    const headings = Array.from(section.querySelectorAll<HTMLElement>("[data-strung]"));
    if (!headings.length) return;

    const groups = headings.map((h) => {
      const els = Array.from(h.querySelectorAll<HTMLElement>("[data-line]"));
      const wires = els.map((_, i) => new Wire({ pitch: PITCH[i % PITCH.length], f: 4.3 + i * 0.3, damp: 1.4 }));
      return { h, els, wires, lines: els.map((el, i) => new StrungLine(el, wires[i])), firstX: els.map(() => 0), t: -1, done: false };
    });

    const fit = (h: HTMLElement, els: HTMLElement[]) => {
      h.style.setProperty("--fit", "1");
      const box = h.parentElement ?? h;
      const br = box.getBoundingClientRect();
      const cs = getComputedStyle(box);
      const limit = br.right - parseFloat(cs.paddingRight) + 0.5;
      let k = 1;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const start = r.left + parseFloat(getComputedStyle(el).paddingLeft);
        if (r.right > limit && r.right > start) k = Math.min(k, (limit - start) / (r.right - start));
      }
      if (k < 0.999) h.style.setProperty("--fit", (k * 0.995).toFixed(4));
    };

    const stage = new WireStage(section, canvas, {
      tone,
      thickness: 1.5,
      layout: (s) => {
        const r = section.getBoundingClientRect();
        const m = Math.max(10, s.w * 0.012);
        for (const g of groups) {
          fit(g.h, g.els);
          g.lines.forEach((l, i) => {
            l.layout(r, m, s.w - m);
            g.wires[i].snap = Math.max(24, l.fs * 0.22);
            const c = l.chars[0]?.getBoundingClientRect();
            g.firstX[i] = c ? c.left - r.left : 0;
          });
          if (!g.done && g.t < 0) hide(g);
        }
      },
    });
    stage.wires = groups.flatMap((g) => g.wires);

    function hide(g: (typeof groups)[number]) {
      g.wires.forEach((w) => {
        w.drawTo = w.x0;
        w.locked = true;
      });
      g.lines.forEach((l) => {
        l.shown = 0;
        l.lift = l.fs * 0.3;
      });
    }
    const show = (g: (typeof groups)[number]) => {
      g.done = true;
      g.wires.forEach((w) => {
        w.drawTo = null;
        w.locked = false;
      });
      g.lines.forEach((l) => {
        l.shown = 1;
        l.lift = 0;
      });
    };

    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    stage.renderers.push({
      tick: (dt) => {
        let busy = false;
        for (const g of groups) {
          if (g.done || g.t < 0) continue;
          g.t += dt * 1000;
          let moving = false;
          g.wires.forEach((w, i) => {
            const l = g.lines[i];
            const p = ease((g.t - i * 160) / 900);
            const end = w.x0 + (w.x1 - w.x0) * p;
            w.drawTo = p >= 1 ? null : end;
            const q = ease((end - g.firstX[i]) / Math.max(80, l.fs * 2.4));
            l.shown = q;
            l.lift = (1 - q) * l.fs * 0.3;
            if (p >= 1 && w.locked) {
              w.locked = false;
              stage.pluck(w, w.x0 + (w.x1 - w.x0) * (0.32 + 0.1 * i), (i % 2 ? 1 : -1) * Math.min(w.snap * 0.4, l.fs * 0.09));
            }
            if (p < 1 || q < 1) moving = true;
          });
          if (!moving) show(g);
          busy ||= moving;
        }
        return busy;
      },
      render: () => groups.forEach((g) => g.lines.forEach((l) => l.render())),
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const g = groups.find((x) => x.h === e.target);
          if (!g || g.done || g.t >= 0) continue;
          io.unobserve(e.target);
          if (stage.still) {
            show(g);
            stage.draw();
            g.lines.forEach((l) => l.render());
          } else {
            g.t = 0;
            stage.kick();
          }
        }
      },
      { threshold: 0.45 },
    );

    if (stage.still) groups.forEach(show);
    else groups.forEach((g) => io.observe(g.h));
    for (const g of groups) g.h.dataset.live = "";
    stage.resize();
    document.fonts?.ready.then(() => stage.resize());

    return () => {
      io.disconnect();
      stage.dispose();
      for (const g of groups) {
        delete g.h.dataset.live;
        g.h.style.removeProperty("--fit");
        g.lines.forEach((l) => {
          l.el.style.opacity = "";
          l.chars.forEach((c) => (c.style.transform = ""));
        });
      }
    };
  }, [tone]);

  return <canvas ref={ref} className={styles.canvas} style={{ zIndex: -1 }} aria-hidden />;
}
