"use client";

import { useEffect, useRef } from "react";
import { TRANSITION_LIFT_EVENT, INTRO_EVENT } from "@/lib/motion";
import { trackReady } from "@/lib/readiness";
import { Wire } from "@/lib/wire/wire";
import { StrungLine } from "@/lib/wire/strung";
import { WireStage } from "@/lib/wire/stage";
import styles from "@/components/wire/wire.module.css";

/**
 * Hangs the hero's four headline lines on four wires and runs them:
 *
 *   Entrance. After the loader, its wire has already become the first wire;
 *   the other three are drawn in by the die, each line rising onto its wire
 *   as the die passes under it, and the set is strummed once. After a page
 *   transition the same entrance plays as the plates lift. Otherwise (and
 *   under reduced motion) the hero simply is there, still.
 *
 *   Exit. While the next chapter slides over the opening, the wires lose
 *   their tension: they sag, more for the lower ones, and the lines fade.
 *   Once covered, the stage stops drawing.
 *
 *   Fit. The type is sized in CSS from the measured widths of the lines; this
 *   checks the real layout once fonts are in, and scales the type down if a
 *   line would cross the edge or the opening would outgrow the screen.
 */

const PITCH = [147, 165, 196, 220];
const NARROW = "(max-width: 47.99rem), (orientation: portrait) and (max-width: 63.99rem)";

export function HeroWires() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>("[data-hero]");
    const title = hero?.querySelector<HTMLElement>("[data-strung]");
    const inner = title?.parentElement;
    if (!canvas || !hero || !title || !inner) return;
    const html = document.documentElement;
    const lineEls = Array.from(title.querySelectorAll<HTMLElement>("[data-line]"));
    const wires = lineEls.map((_, i) => new Wire({ pitch: PITCH[i % PITCH.length], f: 4.1 + i * 0.32, damp: 1.35 }));
    const lines = lineEls.map((el, i) => new StrungLine(el, wires[i]));
    const narrow = window.matchMedia(NARROW);
    /** Where each line's first letter starts (stage px), for the entrance. */
    const firstX = lineEls.map(() => 0);
    /** wait: hidden until the loader or the transition hands over; enter: playing; idle: live. */
    let phase: "wait" | "enter" | "idle" = "idle";
    const waitFromLoader = false;
    title.dataset.live = "";

    // ---------- Fit ----------
    const fit = () => {
      title.style.setProperty("--fit", "1");
      const cs = getComputedStyle(inner);
      const ir = inner.getBoundingClientRect();
      const limit = ir.right - parseFloat(cs.paddingRight) + 0.5;
      let k = 1;
      for (const el of lineEls) {
        // Indents are in cqi and do not scale with the type: only the letters do.
        const r = el.getBoundingClientRect();
        const start = r.left + parseFloat(getComputedStyle(el).paddingLeft);
        const letters = r.right - start;
        if (r.right > limit && letters > 0) k = Math.min(k, (limit - start) / letters);
      }
      if (!narrow.matches) {
        // The opening must fit the first screen on landscape screens.
        const over = inner.scrollHeight - window.innerHeight;
        if (over > 1) {
          const th = title.getBoundingClientRect().height;
          k = Math.min(k, Math.max(0.55, (th - over) / th));
        }
      }
      if (k < 0.999) title.style.setProperty("--fit", (k * 0.995).toFixed(4));
    };

    const stick = () => {
      hero.style.setProperty("--stick", `${Math.min(0, window.innerHeight - hero.offsetHeight)}px`);
    };

    const stage = new WireStage(hero, canvas, {
      tone: "dark",
      thickness: 1.7,
      layout: (s) => {
        fit();
        const r = hero.getBoundingClientRect();
        const m = Math.max(10, s.w * 0.012);
        lines.forEach((l, i) => {
          l.layout(r, m, s.w - m);
          wires[i].snap = Math.max(26, l.fs * 0.24);
          const c = l.chars[0]?.getBoundingClientRect();
          firstX[i] = c ? c.left - r.left : 0;
        });
        if (phase === "wait") hide(waitFromLoader);
        stick();
        exit();
      },
    });
    stage.wires = wires;

    // ---------- Entrance ----------
    type Entrance = { t: number; fromLoader: boolean; strummed: boolean[] };
    let entrance: Entrance | null = null;
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const DRAW = 950;
    const STAGGER = 150;

    function hide(fromLoader: boolean) {
      wires.forEach((w, i) => {
        w.drawTo = fromLoader && i === 0 ? null : w.x0;
        w.alpha = fromLoader && i === 0 ? 0 : 1;
        w.locked = true;
      });
      lines.forEach((l) => {
        l.shown = 0;
        l.lift = l.fs * 0.32;
      });
      stage.draw();
      lines.forEach((l) => l.render());
    }

    const settle = () => {
      entrance = null;
      phase = "idle";
      wires.forEach((w) => {
        w.drawTo = null;
        w.alpha = 1;
        w.locked = false;
      });
      lines.forEach((l) => {
        l.shown = 1;
        l.lift = 0;
      });
    };

    const play = (fromLoader: boolean) => {
      if (stage.still) {
        settle();
        stage.draw();
        lines.forEach((l) => l.render());
        return;
      }
      hide(fromLoader);
      phase = "enter";
      entrance = { t: 0, fromLoader, strummed: wires.map(() => false) };
      stage.kick();
    };

    stage.renderers.push({
      tick: (dt) => {
        if (!entrance) return false;
        const e = entrance;
        e.t += dt * 1000;
        let busy = false;
        wires.forEach((w, i) => {
          const l = lines[i];
          if (e.fromLoader && i === 0) {
            // The loader's wire is already here; only the type rises onto it.
            w.alpha = 1;
            const p = ease(e.t / 700);
            l.shown = p;
            l.lift = (1 - p) * l.fs * 0.32;
            if (p >= 1 && !e.strummed[i]) {
              e.strummed[i] = true;
              w.locked = false;
            }
            busy ||= p < 1;
            return;
          }
          const start = (e.fromLoader ? i - 1 : i) * STAGGER + (e.fromLoader ? 120 : 0);
          const p = ease((e.t - start) / DRAW);
          const end = w.x0 + (w.x1 - w.x0) * p;
          w.drawTo = p >= 1 ? null : end;
          // The line rises as the die passes under its first letters.
          const q = ease((end - firstX[i]) / Math.max(80, l.fs * 2.4));
          l.shown = q;
          l.lift = (1 - q) * l.fs * 0.32;
          if (p >= 1 && !e.strummed[i]) {
            e.strummed[i] = true;
            w.locked = false;
            // A light strum once the wire is complete: each rings a little.
            stage.pluck(w, w.x0 + (w.x1 - w.x0) * (0.3 + 0.12 * i), (i % 2 ? 1 : -1) * Math.min(w.snap * 0.45, l.fs * 0.1));
          }
          busy ||= p < 1 || q < 1;
        });
        if (!busy) settle();
        return busy;
      },
      render: () => lines.forEach((l) => l.render()),
    });

    // ---------- Exit: tension released as the next chapter covers the opening ----------
    const next = (hero.nextElementSibling ?? hero.parentElement?.nextElementSibling ?? null) as HTMLElement | null;
    let exitRaf = 0;
    let lastK = -1;
    function exit() {
      if (!next) return;
      const vh = window.innerHeight;
      const top = next.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh - top) / vh));
      const covered = p >= 1;
      if (covered !== stage.suspended) {
        stage.suspended = covered;
        if (!covered) stage.kick();
      }
      if (covered) return;
      const k = Math.pow(p, 1.6);
      if (k === lastK) return;
      lastK = k;
      wires.forEach((w, i) => {
        w.sag = stage.still ? 0 : k * stage.h * (0.07 + 0.035 * i);
      });
      if (phase === "idle") lines.forEach((l) => (l.shown = 1 - 0.85 * k));
      stage.draw();
      lines.forEach((l) => l.render());
    }
    const onScroll = () => {
      if (exitRaf) return;
      exitRaf = requestAnimationFrame(() => {
        exitRaf = 0;
        exit();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => stick();
    window.addEventListener("resize", onResize);

    // ---------- Start ----------
    const cleanups: (() => void)[] = [];
    const once = (type: string, f: () => void) => {
      const h = () => {
        cleanups.forEach((c) => c());
        f();
      };
      window.addEventListener(type, h, { once: true });
      cleanups.push(() => window.removeEventListener(type, h));
    };

    if (html.classList.contains("intro-run")) {
      phase = "wait";
      // The loader builds the logo (it no longer draws a wire), so the wires
      // make their full entrance as the page opens.
      once("cn:intro-opening", () => play(false));
      once(INTRO_EVENT, () => play(false));
    } else if (html.classList.contains("pt-covered")) {
      phase = "wait";
      once(TRANSITION_LIFT_EVENT, () => play(false));
    }
    stage.resize();
    // The wires hang from the type's real baselines: lay them out once the fonts are in.
    const strung = new Promise<void>((resolve) => {
      const go = () => requestAnimationFrame(() => {
        stage.resize();
        resolve();
      });
      if (document.fonts) document.fonts.ready.then(go, go);
      else go();
    });
    trackReady(strung, { label: "Stringing the wires", timeout: 2500 });

    return () => {
      cleanups.forEach((c) => c());
      cancelAnimationFrame(exitRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stage.dispose();
      title.style.removeProperty("--fit");
      delete title.dataset.live;
      lines.forEach((l) => {
        l.el.style.opacity = "";
        l.chars.forEach((c) => (c.style.transform = ""));
      });
    };
  }, []);

  return <canvas ref={ref} className={styles.canvas} style={{ zIndex: 1 }} aria-hidden />;
}
