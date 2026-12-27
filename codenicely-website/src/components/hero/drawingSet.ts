/**
 * "The Drawing Set": one procedural structure, described once, rendered two
 * ways: as a server-side SVG drawing (instant, no WebGL) and as the Three.js
 * hero. Units are abstract metres. A plan is drawn on the ground, a three-
 * storey frame rises from it, and three modules resolve on top: an idea
 * drawn as lines, engineered into a structure, finished as a product.
 */

export type Vec3 = [number, number, number];
export type Group = "grid" | "plan" | "frame" | "brace" | "module" | "link" | "dim";

export type Segment = {
  a: Vec3;
  b: Vec3;
  group: Group;
  /** Draw order, 0..1. A segment draws once the intro's draw progress passes it. */
  order: number;
  /** Whether the segment rises with the structure (false for the ground plan). */
  lift: boolean;
};

export type Module = { id: "A" | "B" | "C"; min: Vec3; max: Vec3; solid: boolean };

export const H = 1.25; // storey height
export const LEVELS = 3;
const XS = [-3, -1, 1, 3];
const ZS = [-2, 0, 2];
const TOP = H * LEVELS;

export const modules: Module[] = [
  { id: "A", min: [-2.6, TOP, -1.6], max: [-0.4, TOP + 1.0, 0.2], solid: false },
  { id: "B", min: [0.4, TOP, -0.4], max: [2.6, TOP + 1.5, 1.6], solid: true },
  { id: "C", min: [3.0, H, -1.8], max: [4.8, 2 * H, -0.2], solid: false },
];

/**
 * Where the callouts attach once the camera is still. The labels are the
 * three things the official site says CodeNicely does, plus the starting
 * point: how the business already runs.
 */
export const anchors: { id: string; index: string; label: string; at: Vec3 }[] = [
  { id: "plan", index: "01", label: "How you run today, mapped", at: [-3, 0, 2] },
  { id: "frame", index: "02", label: "Legacy systems, modernised", at: [-3, TOP, -2] },
  { id: "module", index: "03", label: "Custom software, built", at: [2.6, TOP + 1.5, 1.6] },
  { id: "link", index: "04", label: "AI, embedded", at: [4.8, 2 * H, -1.0] },
];

function box(min: Vec3, max: Vec3): [Vec3, Vec3][] {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const c: Vec3[] = [
    [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1],
    [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1],
  ];
  const e = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return e.map(([i, j]) => [c[i], c[j]]);
}

function quad(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2],
  ];
}

export function buildDrawingSet(): Segment[] {
  const s: Segment[] = [];
  const push = (a: Vec3, b: Vec3, group: Group, order: number, lift = true) =>
    s.push({ a, b, group, order: Math.min(0.999, Math.max(0, order)), lift });

  // Ground grid: drawn first, from the centre outwards.
  for (let x = -7; x <= 7; x++) push([x, 0, -5], [x, 0, 5], "grid", 0.02 + (Math.abs(x) / 7) * 0.14, false);
  for (let z = -5; z <= 5; z++) push([-7, 0, z], [7, 0, z], "grid", 0.03 + (Math.abs(z) / 5) * 0.14, false);

  // Plan: footprint, bay lines, column marks.
  const fp: Vec3[] = [[-3, 0, -2], [3, 0, -2], [3, 0, 2], [-3, 0, 2]];
  fp.forEach((p, i) => push(p, fp[(i + 1) % 4], "plan", 0.14 + i * 0.03, false));
  push([-1, 0, -2], [-1, 0, 2], "plan", 0.27, false);
  push([1, 0, -2], [1, 0, 2], "plan", 0.29, false);
  push([-3, 0, 0], [3, 0, 0], "plan", 0.31, false);
  let k = 0;
  for (const x of XS)
    for (const z of ZS) {
      const o = 0.3 + (k++ / 12) * 0.08;
      push([x - 0.18, 0, z - 0.18], [x + 0.18, 0, z + 0.18], "plan", o, false);
      push([x - 0.18, 0, z + 0.18], [x + 0.18, 0, z - 0.18], "plan", o, false);
    }

  // Dimension lines with ticks and extension lines.
  push([-3, 0, 2.15], [-3, 0, 3.05], "dim", 0.36, false);
  push([3, 0, 2.15], [3, 0, 3.05], "dim", 0.37, false);
  push([-3, 0, 2.85], [3, 0, 2.85], "dim", 0.4, false);
  push([-3.15, 0, 2.7], [-2.85, 0, 3.0], "dim", 0.42, false);
  push([2.85, 0, 2.7], [3.15, 0, 3.0], "dim", 0.42, false);
  push([-3.9, 0, 2], [-3.9, TOP, 2], "dim", 0.62);
  push([-4.05, 0, 2], [-3.75, 0, 2], "dim", 0.63);
  push([-4.05, TOP, 2], [-3.75, TOP, 2], "dim", 0.64);
  for (let l = 1; l < LEVELS; l++) push([-4.0, l * H, 2], [-3.8, l * H, 2], "dim", 0.64);

  // Frame: columns rise, then floors.
  k = 0;
  for (const x of XS) for (const z of ZS) push([x, 0, z], [x, TOP, z], "frame", 0.42 + (k++ / 12) * 0.12);
  for (let l = 1; l <= LEVELS; l++) {
    const y = l * H;
    const o = 0.5 + l * 0.05;
    const fl: Vec3[] = [[-3, y, -2], [3, y, -2], [3, y, 2], [-3, y, 2]];
    fl.forEach((p, i) => push(p, fl[(i + 1) % 4], "frame", o + i * 0.01));
    push([-3, y, 0], [3, y, 0], "frame", o + 0.03);
    push([-1, y, -2], [-1, y, 2], "frame", o + 0.035);
    push([1, y, -2], [1, y, 2], "frame", o + 0.04);
  }

  // Bracing.
  for (let l = 0; l < 2; l++) {
    const y0 = l * H, y1 = (l + 1) * H, o = 0.6 + l * 0.03;
    push([-3, y0, -2], [-1, y1, -2], "brace", o);
    push([-1, y0, -2], [-3, y1, -2], "brace", o + 0.01);
  }
  for (let l = 1; l < 3; l++) {
    const y0 = l * H, y1 = (l + 1) * H, o = 0.63 + l * 0.03;
    push([3, y0, 0], [3, y1, 2], "brace", o);
    push([3, y0, 2], [3, y1, 0], "brace", o + 0.01);
  }

  // Modules: the product, resolving from lines.
  modules.forEach((m, mi) => {
    box(m.min, m.max).forEach(([a, b], i) => push(a, b, "module", 0.72 + mi * 0.05 + i * 0.004));
  });

  // Links between modules: the systems, connected.
  const links: [Vec3, Vec3, Vec3][] = [
    [[-0.4, TOP + 0.6, -0.4], [0.0, TOP + 1.7, 0.3], [0.4, TOP + 0.9, 0.6]],
    [[2.6, TOP + 0.4, 0.2], [4.2, TOP + 0.9, -0.4], [3.9, 2 * H, -1.0]],
    [[-1.5, TOP, -0.7], [-2.2, TOP - 1.2, 0.8], [-3, 2 * H, 1.0]],
  ];
  links.forEach(([p0, p1, p2], li) => {
    const n = 18;
    for (let i = 0; i < n; i++) {
      push(quad(p0, p1, p2, i / n), quad(p0, p1, p2, (i + 1) / n), "link", 0.86 + li * 0.03 + (i / n) * 0.08);
    }
  });

  return s;
}

/** Per-group appearance, shared by SVG and WebGL. */
export const groupStyle: Record<Group, { alpha: number; accent: boolean }> = {
  grid: { alpha: 0.13, accent: false },
  plan: { alpha: 0.55, accent: false },
  dim: { alpha: 0.42, accent: false },
  frame: { alpha: 0.9, accent: false },
  brace: { alpha: 0.6, accent: false },
  module: { alpha: 1, accent: false },
  link: { alpha: 1, accent: true },
};

/** Camera: where the intro starts, travels and settles. */
export const cameraKeys = {
  positions: [
    [0.6, 0.02, 13] as Vec3,
    [1.4, 11.5, 9.0] as Vec3,
    [2.0, 1.95, 1.0] as Vec3,
    [8.8, 6.6, 10.6] as Vec3,
  ],
  targets: [
    [0.6, 0.0, 0] as Vec3,
    [0.3, 0.0, 0] as Vec3,
    [-2.2, 1.6, -1.6] as Vec3,
    [0.7, 1.9, 0] as Vec3,
  ],
  fov: 30,
};

/* ---------- Shared projection (SVG poster and WebGL use the same frame) ---------- */

export type Frame = {
  /** Horizontal/vertical shift of the image in NDC, to sit the structure beside the headline. */
  shiftX: number;
  shiftY: number;
  /** Multiplier on the settled camera distance, so the structure fits the box. */
  dist: number;
};

export function frameFor(aspect: number): Frame {
  if (aspect >= 1.25) return { shiftX: 0.44, shiftY: -0.1, dist: 1.62 };
  return { shiftX: 0.0, shiftY: -0.08, dist: 1.6 };
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Camera position for keyframe i, scaled about its target by the frame distance. */
export function keyPosition(i: number, f: Frame): Vec3 {
  const p = cameraKeys.positions[i];
  const t = cameraKeys.targets[i];
  const k = i === 1 || i === 3 ? f.dist : 1;
  return [t[0] + (p[0] - t[0]) * k, t[1] + (p[1] - t[1]) * k, t[2] + (p[2] - t[2]) * k];
}

/** Perspective projection to NDC, matching THREE.PerspectiveCamera + lookAt with the NDC shift. */
export function makeProjector(cam: Vec3, target: Vec3, aspect: number, f: Frame) {
  const fwd = norm(sub(target, cam));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const t = Math.tan(((cameraKeys.fov / 2) * Math.PI) / 180);
  return (p: Vec3): [number, number, number] => {
    const v = sub(p, cam);
    const z = dot(v, fwd);
    return [dot(v, right) / (z * t * aspect) + f.shiftX, dot(v, up) / (z * t) + f.shiftY, z];
  };
}
