import type { Wire } from "./wire";

/**
 * Strung type: a line of letters that hangs on a wire. Each letter is its
 * own inline-block (rendered by the server, so nothing is split at run time)
 * and rides the wire under it: it follows the wire's displacement and tilts
 * with its slope, pivoting near its own baseline.
 *
 * The line carries a zero-size baseline marker ([data-baseline]) so the wire
 * sits exactly on the type's baseline in any font, at any size.
 */
export class StrungLine {
  readonly el: HTMLElement;
  readonly wire: Wire;
  readonly chars: HTMLElement[];
  private cx: number[] = [];
  private prev: string[] = [];
  private prevOpacity = "";
  /** Extra vertical offset of the whole line (px): entrances and exits. Never affects measuring. */
  lift = 0;
  /** Opacity of the line, 0..1. */
  shown = 1;
  /** Font size at the last layout (px). */
  fs = 16;

  constructor(el: HTMLElement, wire: Wire) {
    this.el = el;
    this.wire = wire;
    this.chars = Array.from(el.querySelectorAll<HTMLElement>("[data-ch]"));
  }

  /**
   * Measure letters and baseline against the stage box, and place the wire
   * from x0 to x1 on the baseline. Returns the baseline (stage px).
   */
  layout(stage: DOMRect, x0: number, x1: number, drop = 0.045) {
    for (const c of this.chars) c.style.transform = "";
    this.prev = [];
    this.cx = this.chars.map((c) => {
      const r = c.getBoundingClientRect();
      return r.left + r.width / 2 - stage.left;
    });
    const marker = this.el.querySelector<HTMLElement>("[data-baseline]");
    const fs = parseFloat(getComputedStyle(this.el).fontSize) || 16;
    this.fs = fs;
    const base = marker
      ? marker.getBoundingClientRect().top - stage.top
      : this.el.getBoundingClientRect().bottom - stage.top - fs * 0.2;
    this.wire.geom(x0, x1, base + fs * drop);
    const hot = this.chars.filter((c) => c.dataset.hot !== undefined);
    if (hot.length) {
      const a = hot[0].getBoundingClientRect();
      const b = hot[hot.length - 1].getBoundingClientRect();
      this.wire.hot = [a.left - stage.left - fs * 0.06, b.right - stage.left + fs * 0.06];
    } else this.wire.hot = null;
    return base;
  }

  render() {
    const w = this.wire;
    for (let i = 0; i < this.chars.length; i++) {
      const x = this.cx[i];
      const dy = w.at(x) + this.lift;
      const rot = Math.atan(w.slope(x)) * 48.7; // degrees, slightly less than the wire's own angle
      const t = Math.abs(dy) < 0.04 && Math.abs(rot) < 0.04 ? "" : `translate3d(0,${dy.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
      if (t !== this.prev[i]) {
        this.chars[i].style.transform = t;
        this.prev[i] = t;
      }
    }
    const o = this.shown >= 0.999 ? "" : this.shown.toFixed(3);
    if (o !== this.prevOpacity) {
      this.el.style.opacity = o;
      this.prevOpacity = o;
    }
  }
}

/** Split text into the letter spans StrungLine expects (server-side helper data). */
export function lettersOf(text: string, hot?: string) {
  const at = hot ? text.indexOf(hot) : -1;
  return Array.from(text).map((ch, i) => ({
    ch,
    space: ch === " ",
    hot: at >= 0 && i >= at && i < at + (hot?.length ?? 0),
  }));
}
