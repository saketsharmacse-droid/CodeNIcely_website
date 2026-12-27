import { Wire } from "./wire";
import { pluckSound } from "./sound";

/**
 * A stage: one canvas over an element, holding one or more wires, and the
 * pointer, touch and scroll handling that makes them physical.
 *
 *   Mouse and pen: move across a wire and it catches; keep pulling and it
 *   stretches into a triangle until it slips off and rings. Fast sweeps
 *   strum several wires.
 *   Touch: a tap plucks the wire nearest the finger; the momentum of
 *   scrolling (its changes, not its speed) sets the wires swinging.
 *   Reduced motion: wires are drawn once, straight, and never animate.
 *
 * The loop runs only while something moves and the stage is on screen.
 */

export type Renderer = {
  /** Advance own state; return true while still animating. */
  tick?: (dt: number) => boolean;
  /** Draw on the canvas after the wires. */
  draw?: (c: CanvasRenderingContext2D) => void;
  /** Update DOM (letters, tags) after the wires moved. */
  render?: () => void;
};

export type StageTone = "dark" | "light";

type Options = {
  tone?: StageTone;
  /** Called after every resize: (re)position the wires. */
  layout?: (stage: WireStage) => void;
  /** Pointer interaction on (default true). */
  interactive?: boolean;
  /** Scale of scroll-driven excitation (0 = off). */
  scrollKick?: number;
  /** Line width of the wire core (px). */
  thickness?: number;
};

const TONES = {
  dark: { core: "#8f8980", hi: "rgba(255,248,236,0.5)", shadow: "rgba(0,0,0,0.55)", pin: "#b4925a" },
  light: { core: "#6f675c", hi: "rgba(255,255,255,0.75)", shadow: "rgba(60,45,30,0.22)", pin: "#9c7a45" },
} as const;

const EMBER = "#d2552b";
const EMBER_LIGHT = "#e46a3f";

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export class WireStage {
  readonly el: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  wires: Wire[] = [];
  renderers: Renderer[] = [];
  w = 1;
  h = 1;
  visible = false;
  /** Set by the owner when the stage is covered or otherwise out of play: no frames. */
  suspended = false;
  readonly still: boolean;
  private tone: (typeof TONES)[StageTone];
  private opts: Options;
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private disposed = false;
  private cleanups: (() => void)[] = [];
  private p = { x: 0, y: 0, px: null as number | null, py: null as number | null, on: false, vx: 0 };

  constructor(el: HTMLElement, canvas: HTMLCanvasElement, opts: Options = {}) {
    this.el = el;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.opts = opts;
    this.tone = TONES[opts.tone ?? "dark"];
    this.still = reducedMotion();
    this.bind();
  }

  /** Pointer position and velocity in stage coordinates (for renderers). */
  get pointer() {
    return this.p;
  }

  private local(cx: number, cy: number) {
    const r = this.el.getBoundingClientRect();
    return [cx - r.left, cy - r.top] as const;
  }

  private bind() {
    const el = this.el;
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
      el.addEventListener(t, f as EventListener, o);
      this.cleanups.push(() => el.removeEventListener(t, f as EventListener, o));
    };

    if (this.opts.interactive !== false && !this.still) {
      on("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const [x, y] = this.local(e.clientX, e.clientY);
        this.p.x = x;
        this.p.y = y;
        this.p.on = true;
        this.kick();
      });
      on("pointerleave", () => {
        this.p.on = false;
        this.p.px = null;
        this.kick();
      });

      // Touch: a tap plucks the nearest wire. Scrolling is never blocked.
      let down: { x: number; y: number; t: number; id: number } | null = null;
      on("pointerdown", (e) => {
        if (e.pointerType !== "touch") return;
        down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      }, { passive: true });
      const up = (e: PointerEvent) => {
        if (!down || e.pointerId !== down.id) return;
        const d = down;
        down = null;
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 400) return;
        if ((e.target as Element | null)?.closest("a, button, input, textarea, select, label")) return;
        const [x, y] = this.local(e.clientX, e.clientY);
        this.tap(x, y);
      };
      on("pointerup", up, { passive: true });
      on("pointercancel", () => (down = null));

      // Scroll momentum: changes of scroll velocity swing the wires a little.
      const kickScale = this.opts.scrollKick ?? (window.matchMedia("(pointer: coarse)").matches ? 1 : 0.3);
      if (kickScale > 0) {
        let ly = window.scrollY;
        let lv = 0;
        let lt = performance.now();
        const onScroll = () => {
          if (!this.visible) return;
          const now = performance.now();
          const dt = Math.max(8, now - lt);
          lt = now;
          const v = ((window.scrollY - ly) / dt) * 16; // px per 60 Hz frame
          ly = window.scrollY;
          const a = Math.max(-36, Math.min(36, v - lv));
          lv = v;
          if (Math.abs(a) < 0.6) return;
          for (const w of this.wires) if (!w.locked) w.impulse(a * 7 * kickScale);
          this.kick();
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        this.cleanups.push(() => window.removeEventListener("scroll", onScroll));
      }
    }

    const ro = new ResizeObserver(() => this.resize());
    ro.observe(el);
    this.cleanups.push(() => ro.disconnect());
    const io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting && !document.hidden;
      if (this.visible) this.kick();
    });
    io.observe(el);
    this.cleanups.push(() => io.disconnect());
    const onVis = () => {
      if (document.hidden) this.visible = false;
      else this.kick();
    };
    document.addEventListener("visibilitychange", onVis);
    this.cleanups.push(() => document.removeEventListener("visibilitychange", onVis));
  }

  /** Pluck the wire nearest (x, y) within reach (touch, keyboard, scripted). */
  tap(x: number, y: number, reach = 46) {
    let best: Wire | null = null;
    let bd = reach;
    for (const w of this.wires) {
      if (w.locked || x <= w.x0 || x >= w.x1) continue;
      const d = Math.abs(y - (w.y + w.at(x)));
      if (d < bd) {
        bd = d;
        best = w;
      }
    }
    if (!best) return false;
    this.pluck(best, x, (y < best.y ? -1 : 1) * Math.min(best.snap * 0.5, 30));
    return true;
  }

  pluck(w: Wire, x: number, d: number) {
    w.shape(x, d);
    pluckSound(w.pitch, Math.abs(d) / Math.max(20, w.snap));
    this.kick();
  }

  resize() {
    if (this.disposed) return;
    const r = this.el.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.opts.layout?.(this);
    this.draw();
    for (const r2 of this.renderers) r2.render?.();
    this.kick();
  }

  kick() {
    if (this.raf || this.disposed || this.still || this.suspended || !this.visible) return;
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private interact() {
    const p = this.p;
    for (const w of this.wires) {
      if (w.locked || w.drawTo !== null) continue;
      if (w.grab) {
        const d = p.y - (w.y + (w.at(p.x) - w.disp(p.x)));
        if (!p.on || Math.abs(d) > w.snap || p.x <= w.x0 || p.x >= w.x1) {
          const dd = Math.max(-w.snap, Math.min(w.snap, w.grab.d));
          const gx = w.grab.x;
          w.grab = null;
          this.pluck(w, gx, dd);
        } else {
          w.grab.x = p.x;
          w.grab.d = d;
        }
      } else if (p.on && p.px !== null && p.py !== null) {
        const s0 = p.py - (w.y + w.at(p.px));
        const s1 = p.y - (w.y + w.at(p.x));
        const inside = Math.min(p.px, p.x) > w.x0 + w.dx && Math.max(p.px, p.x) < w.x1 - w.dx;
        if (inside && s0 * s1 < 0) {
          const base = w.y + (w.at(p.x) - w.disp(p.x));
          w.grab = { x: p.x, d: Math.max(-w.snap, Math.min(w.snap, p.y - base)) };
        }
      }
    }
    p.vx = p.on && p.px !== null ? p.x - p.px : 0;
    if (p.on) {
      p.px = p.x;
      p.py = p.y;
    }
  }

  private frame(t: number) {
    this.raf = 0;
    if (this.disposed) return;
    const dt = this.last ? Math.min(1 / 30, (t - this.last) / 1000) : 1 / 60;
    this.last = t;
    this.interact();
    let busy = false;
    for (const w of this.wires) if (w.step(dt) || w.grab) busy = true;
    for (const r of this.renderers) if (r.tick?.(dt)) busy = true;
    this.draw();
    for (const r of this.renderers) r.render?.();
    if (busy && this.visible && !this.suspended) this.raf = requestAnimationFrame((tt) => this.frame(tt));
    else this.last = 0;
  }

  /** Draw every wire now (also used for static, reduced-motion frames). */
  draw() {
    const c = this.ctx;
    const T = this.tone;
    const th = this.opts.thickness ?? 1.6;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    c.lineCap = "round";
    c.lineJoin = "round";
    for (const w of this.wires) {
      if (w.alpha <= 0.001) continue;
      const end = w.drawTo === null ? w.x1 : Math.max(w.x0, Math.min(w.x1, w.drawTo));
      if (end - w.x0 < 0.5) continue;
      c.globalAlpha = w.alpha;
      const steps = Math.max(2, Math.ceil((end - w.x0) / 6));
      const path = (dy: number) => {
        c.beginPath();
        for (let i = 0; i <= steps; i++) {
          const x = w.x0 + ((end - w.x0) * i) / steps;
          const y = w.y + w.at(x) + dy;
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
      };
      path(th * 1.2);
      c.strokeStyle = T.shadow;
      c.lineWidth = th * 1.6;
      c.stroke();
      path(0);
      c.strokeStyle = T.core;
      c.lineWidth = th;
      c.stroke();
      path(-th * 0.38);
      c.strokeStyle = T.hi;
      c.lineWidth = th * 0.38;
      c.stroke();

      if (w.hot) {
        const [a, b] = w.hot;
        const g = c.createLinearGradient(a, 0, b, 0);
        g.addColorStop(0, "rgba(210,85,43,0)");
        g.addColorStop(0.12, EMBER);
        g.addColorStop(0.5, EMBER_LIGHT);
        g.addColorStop(0.88, EMBER);
        g.addColorStop(1, "rgba(210,85,43,0)");
        c.save();
        c.beginPath();
        c.rect(a, 0, Math.max(0, Math.min(b, end) - a), this.h);
        c.clip();
        path(0);
        c.strokeStyle = g;
        c.lineWidth = th * 1.5;
        c.stroke();
        c.restore();
      }

      if (w.drawTo !== null && end < w.x1) {
        // The die drawing the wire: a hot point and a cooling tail.
        const tail = Math.min(110, end - w.x0);
        const g = c.createLinearGradient(end - tail, 0, end, 0);
        g.addColorStop(0, "rgba(228,106,63,0)");
        g.addColorStop(1, EMBER_LIGHT);
        c.save();
        c.beginPath();
        c.rect(end - tail, 0, tail, this.h);
        c.clip();
        path(0);
        c.strokeStyle = g;
        c.lineWidth = th * 1.4;
        c.stroke();
        c.restore();
        c.fillStyle = EMBER_LIGHT;
        const s = th * 4.2;
        c.fillRect(end - s / 2, w.y + w.at(end) - s / 2, s, s);
      }

      if (w.ends !== "none") {
        const pinH = Math.max(8, th * 6);
        c.fillStyle = T.pin;
        c.fillRect(w.x0 - th * 2, w.y - pinH / 2, th * 2, pinH);
        if (end >= w.x1) {
          if (w.ends === "tie") {
            c.fillStyle = EMBER;
            c.beginPath();
            c.arc(w.x1 + th * 2.4, w.y, th * 2.6, 0, Math.PI * 2);
            c.fill();
          } else {
            c.fillRect(w.x1, w.y - pinH / 2, th * 2, pinH);
          }
        }
      }
      c.globalAlpha = 1;
    }
    for (const r of this.renderers) r.draw?.(c);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    this.cleanups = [];
  }
}
