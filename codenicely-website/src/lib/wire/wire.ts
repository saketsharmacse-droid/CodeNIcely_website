/**
 * One wire: a string under tension, fixed at both ends, simulated as the
 * one-dimensional wave equation on a chain of points.
 *
 *   u_tt = c² u_xx + ν u_txx − 2γ u_t
 *
 * c is chosen from the wire's length so that every wire rings at about the
 * same fundamental (f Hz) whatever its size on screen; γ is the overall
 * damping and ν a small viscous term that takes the high, fizzy modes out
 * first, which is what makes a struck wire settle into its fundamental
 * before it dies away, as a real one does.
 *
 * A pluck is a triangular shape held by the pointer and released from rest;
 * it then rings through the rest line. Integration is semi-implicit Euler
 * with enough substeps for stability (CFL), so the motion is the same at any
 * frame rate.
 */

export type WireOptions = {
  /** Points along the wire. */
  n?: number;
  /** Fundamental frequency in Hz (visual, not audio). */
  f?: number;
  /** Overall damping (1/s). */
  damp?: number;
  /** Viscous damping of the high modes. */
  visc?: number;
  /** How far the wire can be pulled before it slips off the pointer (px). */
  snap?: number;
  /** Pitch of the optional pluck sound (Hz). */
  pitch?: number;
};

export class Wire {
  readonly n: number;
  f: number;
  damp: number;
  visc: number;
  snap: number;
  pitch: number;
  u: Float32Array;
  v: Float32Array;

  x0 = 0;
  x1 = 1;
  y = 0;
  L = 1;
  dx = 1;
  c = 1;

  /** A held pluck: the wire is shaped by the pointer until it lets go. */
  grab: { x: number; d: number } | null = null;
  /** Slack: a static sag in the fundamental shape (px), e.g. tension released by scrolling away. */
  sag = 0;
  /** A heated stretch [from, to] in px, drawn in ember. */
  hot: [number, number] | null = null;
  /** While drawing in: the wire exists up to this x (px). null when complete. */
  drawTo: number | null = null;
  /** Overall opacity of the drawn wire. */
  alpha = 1;
  /** How the ends are drawn: brass pins, or a tie-off with an ember full stop at the right end. */
  ends: "pins" | "tie" | "none" = "pins";
  /** Not plucked by the pointer (e.g. while the loader draws it). */
  locked = false;

  constructor(o: WireOptions = {}) {
    this.n = o.n ?? 72;
    this.f = o.f ?? 4.6;
    this.damp = o.damp ?? 1.5;
    this.visc = o.visc ?? 900;
    this.snap = o.snap ?? 64;
    this.pitch = o.pitch ?? 196;
    this.u = new Float32Array(this.n);
    this.v = new Float32Array(this.n);
  }

  geom(x0: number, x1: number, y: number) {
    const resized = Math.abs(x1 - x0 - this.L) > 1;
    this.x0 = x0;
    this.x1 = x1;
    this.y = y;
    this.L = Math.max(10, x1 - x0);
    this.dx = this.L / (this.n - 1);
    this.c = 2 * this.L * this.f;
    // A change of length would rescale any motion oddly: start again at rest.
    if (resized) this.rest();
  }

  rest() {
    this.u.fill(0);
    this.v.fill(0);
    this.grab = null;
  }

  /** Dynamic displacement only (no sag) at x. */
  disp(x: number) {
    if (x <= this.x0 || x >= this.x1) return 0;
    const t = (x - this.x0) / this.dx;
    const i = Math.floor(t);
    const fr = t - i;
    return this.u[i] * (1 - fr) + this.u[Math.min(this.n - 1, i + 1)] * fr;
  }

  /** Total displacement (px, + is down) at x. */
  at(x: number) {
    let d = this.disp(x);
    if (this.sag && x > this.x0 && x < this.x1) d += this.sag * Math.sin((Math.PI * (x - this.x0)) / this.L);
    return d;
  }

  slope(x: number) {
    const h = this.dx * 0.6;
    return (this.at(x + h) - this.at(x - h)) / (2 * h);
  }

  /** Shape the wire as a triangle with its apex at (px, d). */
  shape(px: number, d: number) {
    const a = Math.min(this.x1 - this.dx, Math.max(this.x0 + this.dx, px));
    for (let i = 0; i < this.n; i++) {
      const x = this.x0 + i * this.dx;
      this.u[i] = d * (x < a ? (x - this.x0) / (a - this.x0) : (this.x1 - x) / (this.x1 - a));
      this.v[i] = 0;
    }
    this.u[0] = this.u[this.n - 1] = 0;
  }

  /** A strike: velocity added around px (repeated strikes add up). */
  strike(px: number, amount: number, width = 0.06) {
    const w = Math.max(this.dx * 2, this.L * width);
    for (let i = 1; i < this.n - 1; i++) {
      const x = this.x0 + i * this.dx;
      const k = (x - px) / w;
      this.v[i] += amount * Math.exp(-k * k);
    }
  }

  /** A push in the fundamental mode (scroll momentum on touch screens). */
  impulse(amount: number) {
    for (let i = 1; i < this.n - 1; i++) this.v[i] += amount * Math.sin((Math.PI * i) / (this.n - 1));
  }

  energy() {
    let e = 0;
    const u = this.u;
    const v = this.v;
    for (let i = 0; i < this.n; i++) {
      const k = Math.abs(u[i]) + Math.abs(v[i]) * 0.02;
      if (k > e) e = k;
    }
    return e;
  }

  /** Advance by dt seconds. Returns true while the wire is still moving. */
  step(dt: number) {
    if (this.grab) {
      this.shape(this.grab.x, this.grab.d);
      return true;
    }
    if (this.energy() < 0.05) {
      // Settled: rest exactly on the line (no sub-pixel shimmer).
      if (this.u[1] !== 0 || this.v[1] !== 0) this.rest();
      return false;
    }
    const n = this.n;
    const sub = Math.max(1, Math.ceil((dt * this.c) / (this.dx * 0.62)));
    const h = dt / sub;
    const k = (this.c * this.c) / (this.dx * this.dx);
    const e = this.visc / (this.dx * this.dx);
    const g = 2 * this.damp;
    const u = this.u;
    const v = this.v;
    for (let s = 0; s < sub; s++) {
      for (let i = 1; i < n - 1; i++) {
        v[i] += (k * (u[i - 1] - 2 * u[i] + u[i + 1]) + e * (v[i - 1] - 2 * v[i] + v[i + 1]) - g * v[i]) * h;
      }
      for (let i = 1; i < n - 1; i++) u[i] += v[i] * h;
    }
    return true;
  }
}
