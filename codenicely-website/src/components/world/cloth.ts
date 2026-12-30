/**
 * Cloth that is really cloth: a sheet of points held at a fixed distance from their
 * neighbours (Verlet integration), pulled by its weight and pushed by the wind on
 * whichever side faces it. A flag fills, folds and snaps back; a hung sheet swings
 * from its rail. Worked out in the sheet's own space, so it can be put anywhere.
 */
import { BufferAttribute, PlaneGeometry, Vector3 } from "three";

export type ClothOptions = {
  /** Metres. The sheet hangs from y 0 downwards and runs from x 0 to `w`. */
  w: number;
  h: number;
  nx: number;
  ny: number;
  /** Which points are held: `u` along, `v` from the top, both 0..1. */
  held: (u: number, v: number) => boolean;
  /** How much of its speed it loses to the air each step. */
  drag?: number;
  /** Weight: 1 is canvas, less is silk. */
  weight?: number;
  /** Extra cloth between the held points, as a share: gathers and sag. */
  slack?: number;
};

export type Cloth = {
  geometry: PlaneGeometry;
  /** Moves it on by `dt` in a wind of so many metres a second (the sheet's own axes). */
  step: (dt: number, time: number, wind: Vector3) => void;
  /** A tug, as from a hand: at (u, v), so far along z. */
  tug: (u: number, v: number, z: number) => void;
};

export function createCloth(o: ClothOptions): Cloth {
  const { nx, ny, w, h } = o, X = nx + 1, N = X * (ny + 1), drag = 1 - (o.drag ?? 0.018), slack = 1 + (o.slack ?? 0);
  const geometry = new PlaneGeometry(w, h, nx, ny).translate(w / 2, -h / 2, 0);
  const at = geometry.getAttribute("position") as BufferAttribute, p = at.array as Float32Array, was = new Float32Array(p), push = new Float32Array(N * 3), free = new Uint8Array(N);
  const uv = geometry.getAttribute("uv");
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * X + i; free[k] = o.held(i / nx, j / ny) ? 0 : 1; uv.setXY(k, (i / nx) * w, (1 - j / ny) * h); }
  // Every thread: along, down, and the two diagonals that stop it shearing.
  const a: number[] = [], b: number[] = [], len: number[] = [], sx = w / nx, sy = h / ny;
  const tie = (i: number, j: number, i2: number, j2: number) => { if (i2 < 0 || i2 > nx || j2 > ny) return; a.push(j * X + i); b.push(j2 * X + i2); len.push(Math.hypot((i2 - i) * sx, (j2 - j) * sy) * slack); };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { tie(i, j, i + 1, j); tie(i, j, i, j + 1); tie(i, j, i + 1, j + 1); tie(i, j, i - 1, j + 1); tie(i, j, i + 2, j); tie(i, j, i, j + 2); }

  const H = 1 / 60, G = -9.8 * (o.weight ?? 1) * 0.6;
  let owed = 0;
  const once = (t: number, wind: Vector3) => {
    push.fill(0);
    // The wind presses on each small square by how squarely it meets it; gusts travel along the sheet.
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = j * X + i, r = q + 1, s = q + X, A = q * 3, B = r * 3, C = s * 3;
      const ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[C] - p[A], vy = p[C + 1] - p[A + 1], vz = p[C + 2] - p[A + 2];
      let mx = uy * vz - uz * vy, my = uz * vx - ux * vz, mz = ux * vy - uy * vx;
      const l = Math.hypot(mx, my, mz) || 1; mx /= l; my /= l; mz /= l;
      const gust = 0.72 + 0.28 * Math.sin(t * 1.1 + 2.0) + 0.45 * Math.sin(t * 5.3 - (i / nx) * 6.5 + (j / ny) * 1.7) * Math.sin(t * 1.9 + 1.3);
      const wx = wind.x * gust, wy = wind.y * gust, wz = wind.z * gust + wind.x * 0.42 * Math.sin(t * 4.1 - (i / nx) * 5.2 + j * 0.35);
      const f = (mx * wx + my * wy + mz * wz) * 2.1;
      for (const k of [q, r, s, s + 1]) { push[k * 3] += mx * f + wx * 0.06; push[k * 3 + 1] += my * f; push[k * 3 + 2] += mz * f; }
    }
    for (let k = 0; k < N; k++) {
      if (!free[k]) continue;
      for (let c = 0; c < 3; c++) { const m = k * 3 + c, v = (p[m] - was[m]) * drag; was[m] = p[m]; p[m] += Math.max(-0.12, Math.min(0.12, v)) + (push[m] + (c === 1 ? G : 0)) * H * H; }
    }
    for (let it = 0; it < 5; it++) for (let e = 0; e < a.length; e++) {
      const A = a[e] * 3, B = b[e] * 3, fa = free[a[e]], fb = free[b[e]];
      if (!fa && !fb) continue;
      const dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], d = Math.hypot(dx, dy, dz) || 1e-6, far = Math.abs(b[e] - a[e]) === 2 || Math.abs(b[e] - a[e]) === 2 * X;
      // Threads two apart only resist folding, softly.
      const k = ((d - len[e]) / d) * (far ? 0.08 : 1) / (fa + fb);
      if (fa) { p[A] += dx * k; p[A + 1] += dy * k; p[A + 2] += dz * k; }
      if (fb) { p[B] -= dx * k; p[B + 1] -= dy * k; p[B + 2] -= dz * k; }
    }
  };
  const still = new Vector3(4, 0, 1);
  for (let i = 0; i < 90; i++) once(i * H, still);
  geometry.computeVertexNormals();

  return {
    geometry,
    step(dt, time, wind) {
      owed = Math.min(owed + dt, H * 3);
      if (owed < H) return;
      while (owed >= H) { owed -= H; once(time - owed, wind); }
      at.needsUpdate = true;
      geometry.computeVertexNormals();
    },
    tug(u, v, z) { const k = (Math.round(v * ny) * X + Math.round(u * nx)) * 3 + 2; p[k] += z; },
  };
}
