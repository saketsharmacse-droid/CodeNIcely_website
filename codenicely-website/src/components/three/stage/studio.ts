/**
 * About: the studio, in section. An architect's model of a three-storey
 * studio cut open along its front, so every floor shows: the wooden
 * amphitheatre steps the team gathers on (as in the team photographs),
 * rows of desks, a meeting room behind glass, a stair through all floors and
 * a roof terrace. Cut edges are inked, as on a section drawing. The storeys
 * rise one after another when the page opens (the company growing floor by
 * floor); abstract scale figures, unnamed and faceless, move between desks.
 */
import { Box3, CapsuleGeometry, Color, Group, type Material, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { Batch, liveMesh, place, rising, risingDepth, rng, type CityUniforms } from "./city/kit";
import { weave, woodGrain } from "./materials";

const W = 6.4;
const D = 3.6;
const H = 1.05; // storey
const SLAB = 0.12;
const WALL = 0.12;
const FLOORS = 3;

const card = new Color("#f1ede5");
const cardShade = new Color("#e2dccf");
const ink = new Color("#221d18");
const oak = new Color("#b98b5a");
const oakDark = new Color("#8d6540");
const glassTint = new Color("#cfe0e4");
const leaf = new Color("#6d8a43");
const leafDark = new Color("#4f6a31");
const metal = new Color("#5d6062");
const screed = new Color("#d8d2c6");
const oakLight = new Color("#c9a374");
const oakPale = new Color("#c19867");
const rug = new Color("#a9674b");
const fabric = new Color("#3f4a4f");
const terracotta = new Color("#b5704f");
const spines = ["#8a3b2e", "#2f4d5c", "#c9a44c", "#e7e1d4", "#46603d", "#1f2326"].map((c) => new Color(c));
const steel = new Color("#8d9194");
const caster = new Color("#2a2a2a");
// What is on the screens: a dark editor, a light design canvas, a dashboard.
const screens = ["#22303c", "#dfe6ea", "#2c3d35", "#e8e1d2"].map((c) => new Color(c));
const notes = ["#f1d36b", "#f3a37c", "#9fd0c1", "#f6efe2", "#b9c7ef"].map((c) => new Color(c));

/** A regular n-gon footprint for extrude(): pots, shades, round tables. */
const ngon = (cx: number, cz: number, rad: number, n = 8): [number, number][] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rad, cz + Math.sin((i / n) * Math.PI * 2) * rad]);

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const r = rng(36);
  const u: CityUniforms = { uBuild: { value: ctx.still ? 1.4 : 0 } };
  const body = new Batch();
  const wood = new Batch(1.6); // tops carry the grain at a board's scale
  const glass = new Batch();
  const lamp = new Batch(); // the lit undersides of the pendants
  const metalB = new Batch(); // frames, legs, chair bases, mullions: brushed and slightly reflective
  const soft = new Batch(4); // upholstery, cushions, the rug: woven, fully matte
  const screen = new Batch(); // monitor faces, lit from within
  const x0 = -W / 2;
  const z0 = -D / 2;
  const x1 = W / 2;
  const z1 = D / 2;
  // Each storey has its own delay, so the building grows floor by floor.
  const delay = (f: number) => 0.1 + f * 0.28;

  /** A task chair at (cx, cz) whose sitter faces (fx, fz), one of the axes. */
  const chair = (cx: number, fy: number, cz: number, fx: number, fz: number, d: number, c = fabric) => {
    const o = { delay: d, base: 0 };
    // Star base on casters, and a gas lift.
    metalB.box(cx - 0.075, fy + 0.012, cz - 0.007, cx + 0.075, fy + 0.022, cz + 0.007, { color: steel, ...o });
    metalB.box(cx - 0.007, fy + 0.012, cz - 0.075, cx + 0.007, fy + 0.022, cz + 0.075, { color: steel, ...o });
    for (const [ox, oz] of [
      [0.068, 0],
      [-0.068, 0],
      [0, 0.068],
      [0, -0.068],
    ])
      body.box(cx + ox - 0.01, fy, cz + oz - 0.01, cx + ox + 0.01, fy + 0.012, cz + oz + 0.01, { color: caster, ...o });
    metalB.box(cx - 0.009, fy + 0.022, cz - 0.009, cx + 0.009, fy + 0.12, cz + 0.009, { color: steel, ...o });
    // A padded seat, and a back on a steel spine with a gap above the seat.
    soft.box(cx - 0.085, fy + 0.12, cz - 0.08, cx + 0.085, fy + 0.15, cz + 0.085, { color: c, ...o });
    const bx = cx - fx * 0.092;
    const bz = cz - fz * 0.092;
    const hx = fz ? 0.075 : 0.014;
    const hz = fx ? 0.075 : 0.014;
    metalB.box(bx - (fz ? 0.01 : 0.005), fy + 0.12, bz - (fx ? 0.01 : 0.005), bx + (fz ? 0.01 : 0.005), fy + 0.2, bz + (fx ? 0.01 : 0.005), { color: steel, ...o });
    soft.box(bx - hx, fy + 0.19, bz - hz, bx + hx, fy + 0.36, bz + hz, { color: c, ...o });
    // Armrests: a post each side and a pad running front to back.
    for (const s of [-1, 1]) {
      const ax = cx + (fz ? s * 0.092 : 0);
      const az = cz + (fx ? s * 0.092 : 0);
      metalB.box(ax - 0.005, fy + 0.15, az - 0.005, ax + 0.005, fy + 0.215, az + 0.005, { color: steel, ...o });
      const lx = fx ? 0.05 : 0.009;
      const lz = fz ? 0.05 : 0.009;
      body.box(ax - lx - fx * 0.01, fy + 0.215, az - lz - fz * 0.01, ax + lx - fx * 0.01, fy + 0.227, az + lz - fz * 0.01, { color: caster, ...o });
    }
  };
  /** A monitor on a stand, its face towards +z (the person at the desk). */
  const monitor = (mx: number, fy: number, mz: number, w: number, d: number, face: Color) => {
    const o = { delay: d, base: 0 };
    metalB.box(mx - 0.045, fy, mz - 0.03, mx + 0.045, fy + 0.006, mz + 0.03, { color: steel, ...o });
    metalB.box(mx - 0.009, fy + 0.006, mz - 0.012, mx + 0.009, fy + 0.07, mz + 0.004, { color: steel, ...o });
    body.box(mx - w / 2, fy + 0.045, mz + 0.004, mx + w / 2, fy + 0.19, mz + 0.018, { color: ink, ...o });
    screen.box(mx - w / 2 + 0.007, fy + 0.052, mz + 0.018, mx + w / 2 - 0.007, fy + 0.183, mz + 0.0195, { color: face, ...o, top: false });
  };
  /** A potted plant: terracotta pot and a layered crown. */
  const seats: { x: number; y: number; z: number; yaw: number; floor: number }[] = [];
  const plant = (cx: number, fy: number, cz: number, h: number, d: number, s = 1) => {
    // A tapered pot with a rolled rim and dark soil.
    body.extrude(ngon(cx, cz, 0.065 * s, 10), fy, fy + 0.06 * s, { color: terracotta, delay: d, base: 0 });
    body.extrude(ngon(cx, cz, 0.075 * s, 10), fy + 0.06 * s, fy + 0.125 * s, { color: terracotta, delay: d, base: 0 });
    body.extrude(ngon(cx, cz, 0.085 * s, 10), fy + 0.125 * s, fy + 0.145 * s, { color: terracotta, delay: d, base: 0 });
    body.extrude(ngon(cx, cz, 0.072 * s, 10), fy + 0.145 * s, fy + 0.15 * s, { color: ink, delay: d, base: 0 });
    // Stems, then the foliage as overlapping clumps, widest in the middle.
    const sy = fy + 0.15 * s;
    body.box(cx - 0.006 * s, sy, cz - 0.006 * s, cx + 0.006 * s, sy + h * 0.45, cz + 0.006 * s, { color: leafDark, delay: d + 0.02, base: 0 });
    const clumps = Math.max(4, Math.round(7 * s));
    for (let k = 0; k < clumps; k++) {
      const t = k / (clumps - 1);
      const a = r() * Math.PI * 2;
      const spread = (0.05 + Math.sin(t * Math.PI) * 0.07) * s;
      const rr = (0.05 + Math.sin(t * Math.PI) * 0.045 + r() * 0.02) * s;
      const y = sy + h * (0.18 + t * 0.72);
      body.extrude(ngon(cx + Math.cos(a) * spread, cz + Math.sin(a) * spread, rr, 7), y, y + rr * 1.3, { color: k % 2 ? leaf : leafDark, delay: d + 0.02, base: 0 });
    }
  };

  for (let f = 0; f <= FLOORS; f++) {
    const y = f * (H + SLAB);
    const d = delay(Math.min(f, FLOORS));
    // Slab, with its cut edge inked.
    body.box(x0 - WALL, y, z0 - WALL, x1 + WALL, y + SLAB, z1, { color: card, delay: d, base: 0 });
    body.box(x0 - WALL, y, z1, x1 + WALL, y + SLAB, z1 + 0.012, { color: ink, delay: d, base: 0 });
    if (f === FLOORS) break;
    const fy = y + SLAB;
    const top = fy + H;
    // Back wall with window openings: piers and spandrels.
    const bays = 6;
    const bw = W / bays;
    for (let i = 0; i <= bays; i++) {
      const px = x0 + i * bw;
      body.box(px - 0.09, fy, z0 - WALL, px + 0.09, top, z0, { color: cardShade, delay: d, base: 0 });
    }
    body.box(x0, fy, z0 - WALL, x1, fy + 0.28, z0, { color: cardShade, delay: d, base: 0 });
    body.box(x0, top - 0.16, z0 - WALL, x1, top, z0, { color: cardShade, delay: d, base: 0 });
    glass.box(x0, fy + 0.28, z0 - WALL * 0.55, x1, top - 0.16, z0 - WALL * 0.45, { color: glassTint, delay: d, base: 0, top: false });
    // Glazing bars: two mullions per bay and a transom, with a sill inside.
    for (let i = 0; i < bays; i++)
      for (const k of [1 / 3, 2 / 3]) {
        const mx = x0 + (i + k) * bw;
        metalB.box(mx - 0.012, fy + 0.28, z0 - WALL * 0.6, mx + 0.012, top - 0.16, z0 - WALL * 0.4, { color: metal, delay: d, base: 0 });
      }
    metalB.box(x0, top - 0.42, z0 - WALL * 0.6, x1, top - 0.4, z0 - WALL * 0.4, { color: metal, delay: d, base: 0 });
    body.box(x0, fy + 0.27, z0 - 0.005, x1, fy + 0.29, z0 + 0.05, { color: card, delay: d, base: 0 });
    // Floor finish: polished screed downstairs, oak boards above.
    if (f === 0) body.box(x0, fy, z0, x1, fy + 0.004, z1, { color: screed, delay: d, base: 0, sides: false });
    else
      for (let s = 0, sx = x0; sx < x1 - 0.001; s++, sx += 0.16)
        wood.box(sx, fy, z0, Math.min(x1, sx + 0.158), fy + 0.004, z1, { color: s % 3 === 0 ? oakLight : oakPale, delay: d, base: 0, sides: false });
    // Pendants over the working floors: a cord, a dark shade, a lit underside.
    if (f > 0)
      for (let i = 0; i < 5; i++) {
        const lx = x0 + 0.88 + i * 0.95;
        const lz = f === 1 ? z0 + 1.45 : z0 + 1.25;
        if (f === 2 && lx < x0 + 2.7) continue;
        body.box(lx - 0.004, top - 0.3, lz - 0.004, lx + 0.004, top, lz + 0.004, { color: ink, delay: d + 0.08, base: 0 });
        body.extrude(ngon(lx, lz, 0.07), top - 0.36, top - 0.3, { color: ink, delay: d + 0.08, base: 0 });
        lamp.box(lx - 0.048, top - 0.362, lz - 0.048, lx + 0.048, top - 0.36, lz + 0.048, { color: card, delay: d + 0.08, base: 0, sides: false, top: false, bottom: true });
      }
    // Side walls, cut edge inked.
    for (const [a, b] of [
      [x0 - WALL, x0],
      [x1, x1 + WALL],
    ]) {
      body.box(a, fy, z0 - WALL, b, top, z1, { color: card, delay: d, base: 0 });
      body.box(a, fy, z1, b, top, z1 + 0.012, { color: ink, delay: d, base: 0 });
    }

    if (f === 0) {
      // The amphitheatre: wide oak steps rising towards the left wall, the full depth of the room.
      for (let s = 0; s < 5; s++) {
        wood.box(x0, fy, z0, x0 + 2.4 - s * 0.42, fy + 0.13 * (s + 1), z1 - 0.25, { color: s % 2 ? oak : oakDark, delay: d + 0.04, base: 0 });
      }
      // A screen on the side wall it faces.
      body.box(x1 - 0.04, fy + 0.35, z0 + 0.5, x1, fy + 0.85, z0 + 1.6, { color: ink, delay: d + 0.05, base: 0 });
      screen.box(x1 - 0.042, fy + 0.37, z0 + 0.52, x1 - 0.04, fy + 0.83, z0 + 1.58, { color: screens[1], delay: d + 0.06, base: 0, top: false });
      // A low media unit under it, with the cable run down the wall.
      wood.box(x1 - 0.2, fy, z0 + 0.85, x1, fy + 0.12, z0 + 1.5, { color: oakDark, delay: d + 0.05, base: 0 });
      body.box(x1 - 0.012, fy + 0.12, z0 + 1.16, x1, fy + 0.35, z0 + 1.18, { color: ink, delay: d + 0.05, base: 0 });
      // The kitchen along the back wall: a counter with a sink, a coffee machine, cups on a shelf.
      const kx0 = x0 + 2.75;
      const kx1 = x0 + 4.1;
      wood.box(kx0, fy, z0, kx1, fy + 0.28, z0 + 0.26, { color: cardShade, delay: d + 0.05, base: 0 });
      body.box(kx0 - 0.01, fy + 0.28, z0, kx1 + 0.01, fy + 0.3, z0 + 0.275, { color: new Color("#3b3a37"), delay: d + 0.05, base: 0 });
      for (let k = 1; k < 4; k++) body.box(kx0 + ((kx1 - kx0) * k) / 4 - 0.002, fy + 0.02, z0 + 0.26, kx0 + ((kx1 - kx0) * k) / 4 + 0.002, fy + 0.27, z0 + 0.262, { color: oakDark, delay: d + 0.05, base: 0 });
      body.box(kx0, fy, z0 + 0.22, kx1, fy + 0.02, z0 + 0.25, { color: ink, delay: d + 0.05, base: 0 });
      metalB.box(kx0 + 0.25, fy + 0.296, z0 + 0.06, kx0 + 0.45, fy + 0.302, z0 + 0.2, { color: steel, delay: d + 0.06, base: 0 });
      metalB.box(kx0 + 0.34, fy + 0.3, z0 + 0.03, kx0 + 0.36, fy + 0.38, z0 + 0.05, { color: steel, delay: d + 0.06, base: 0 });
      metalB.box(kx0 + 0.34, fy + 0.37, z0 + 0.05, kx0 + 0.36, fy + 0.38, z0 + 0.11, { color: steel, delay: d + 0.06, base: 0 });
      body.box(kx1 - 0.36, fy + 0.3, z0 + 0.04, kx1 - 0.2, fy + 0.46, z0 + 0.19, { color: ink, delay: d + 0.06, base: 0 });
      metalB.box(kx1 - 0.33, fy + 0.36, z0 + 0.19, kx1 - 0.23, fy + 0.42, z0 + 0.2, { color: steel, delay: d + 0.06, base: 0 });
      wood.box(kx0 + 0.1, fy + 0.62, z0, kx1 - 0.1, fy + 0.64, z0 + 0.12, { color: oak, delay: d + 0.06, base: 0 });
      for (let k = 0; k < 9; k++) {
        const cx = kx0 + 0.18 + k * 0.12;
        body.extrude(ngon(cx, z0 + 0.06, 0.022, 8), fy + 0.64, fy + 0.68, { color: k % 3 ? card : terracotta, delay: d + 0.07, base: 0 });
      }
      // Cushions scattered on the steps, a rug where the talk is given.
      for (let k = 0; k < 7; k++) {
        const s = Math.floor(r() * 5);
        const cx = x0 + 2.4 - s * 0.42 - 0.12 - r() * 0.2;
        const cz = z0 + 0.3 + r() * (D - 0.9);
        soft.box(cx - 0.1, fy + 0.13 * (s + 1), cz - 0.1, cx + 0.1, fy + 0.13 * (s + 1) + 0.035, cz + 0.1, { color: k % 3 ? fabric : terracotta, delay: d + 0.07, base: 0 });
      }
      // Where the team sits for a talk: on the step edges, facing the screen.
      for (const [st, zz] of [
        [0, 0.55],
        [0, 1.9],
        [1, 1.1],
        [1, 2.6],
        [2, 0.8],
        [3, 2.1],
      ])
        seats.push({ x: x0 + 2.4 - st * 0.42 - 0.09, y: fy + 0.13 * (st + 1), z: z0 + zz, yaw: -Math.PI / 2, floor: 0 });
      soft.box(x0 + 2.55, fy, z0 + 0.5, x0 + 3.9, fy + 0.008, z1 - 0.55, { color: rug, delay: d + 0.05, base: 0 });
      // Reception desk with an oak top, a screen and two stools.
      wood.box(x1 - 2.4, fy, z1 - 1.0, x1 - 1.4, fy + 0.3, z1 - 0.7, { color: oak, delay: d + 0.05, base: 0 });
      wood.box(x1 - 2.44, fy + 0.3, z1 - 1.04, x1 - 1.36, fy + 0.325, z1 - 0.66, { color: oakDark, delay: d + 0.06, base: 0 });
      monitor(x1 - 1.92, fy + 0.325, z1 - 0.99, 0.24, d + 0.07, screens[3]);
      for (const sx of [x1 - 2.2, x1 - 1.65]) {
        metalB.extrude(ngon(sx, z1 - 0.485, 0.06, 10), fy, fy + 0.008, { color: steel, delay: d + 0.07, base: 0 });
        metalB.box(sx - 0.01, fy + 0.008, z1 - 0.495, sx + 0.01, fy + 0.2, z1 - 0.475, { color: steel, delay: d + 0.07, base: 0 });
        metalB.extrude(ngon(sx, z1 - 0.485, 0.05, 10), fy + 0.07, fy + 0.078, { color: steel, delay: d + 0.07, base: 0 });
        soft.extrude(ngon(sx, z1 - 0.485, 0.07, 10), fy + 0.2, fy + 0.228, { color: fabric, delay: d + 0.07, base: 0 });
      }
      // A library along the right wall, past the screen.
      const lz0 = z0 + 1.85;
      const lz1 = z1 - 0.35;
      wood.box(x1 - 0.28, fy, lz0, x1, fy + 0.8, lz0 + 0.03, { color: oakDark, delay: d + 0.06, base: 0 });
      wood.box(x1 - 0.28, fy, lz1 - 0.03, x1, fy + 0.8, lz1, { color: oakDark, delay: d + 0.06, base: 0 });
      for (let k = 0; k < 4; k++) {
        const sy = fy + 0.02 + k * 0.26;
        wood.box(x1 - 0.28, sy, lz0, x1, sy + 0.022, lz1, { color: oakDark, delay: d + 0.06, base: 0 });
        if (k === 3) break;
        for (let bz = lz0 + 0.05; bz < lz1 - 0.08; ) {
          const t = 0.025 + r() * 0.03;
          const bh = 0.15 + r() * 0.07;
          if (r() > 0.12) body.box(x1 - 0.24, sy + 0.022, bz, x1 - 0.04, sy + 0.022 + bh, bz + t, { color: spines[Math.floor(r() * spines.length)], delay: d + 0.08, base: 0 });
          bz += t + 0.004;
        }
      }
      plant(x1 - 0.2, fy, z1 - 0.2, 0.55, d + 0.07);
      plant(x0 + 2.7, fy, z1 - 0.3, 0.42, d + 0.07);
    } else if (f === 1) {
      // Rows of desks with screens.
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 5; i++) {
          const dx = x0 + 0.5 + i * 0.95;
          const dz = z0 + 0.6 + row * 1.25;
          const o = { delay: d + 0.04 + i * 0.01, base: 0 };
          // A 25 mm oak top on steel trestles, with a cable tray slung under the back edge.
          wood.box(dx, fy + 0.225, dz, dx + 0.75, fy + 0.25, dz + 0.42, { color: oak, ...o });
          for (const lx of [dx + 0.045, dx + 0.685]) {
            metalB.box(lx, fy, dz + 0.03, lx + 0.02, fy + 0.01, dz + 0.39, { color: metal, ...o });
            metalB.box(lx, fy + 0.01, dz + 0.05, lx + 0.02, fy + 0.225, dz + 0.068, { color: metal, ...o });
            metalB.box(lx, fy + 0.01, dz + 0.352, lx + 0.02, fy + 0.225, dz + 0.37, { color: metal, ...o });
            metalB.box(lx, fy + 0.205, dz + 0.05, lx + 0.02, fy + 0.225, dz + 0.37, { color: metal, ...o });
          }
          metalB.box(dx + 0.065, fy + 0.16, dz + 0.05, dx + 0.685, fy + 0.19, dz + 0.1, { color: metal, ...o });
          // Engineers get two screens, designers one wide one.
          const face = screens[(i + row * 2) % screens.length];
          if ((i + row) % 2) {
            monitor(dx + 0.24, fy + 0.25, dz + 0.07, 0.24, d + 0.06, face);
            monitor(dx + 0.51, fy + 0.25, dz + 0.07, 0.24, d + 0.06, screens[0]);
          } else monitor(dx + 0.375, fy + 0.25, dz + 0.07, 0.32, d + 0.06, face);
          // Keyboard, mouse, a notebook, a mug or a small plant.
          body.box(dx + 0.29, fy + 0.25, dz + 0.22, dx + 0.46, fy + 0.256, dz + 0.27, { color: cardShade, delay: d + 0.07, base: 0 });
          body.box(dx + 0.5, fy + 0.25, dz + 0.235, dx + 0.52, fy + 0.258, dz + 0.265, { color: caster, delay: d + 0.07, base: 0 });
          if (r() < 0.6) body.box(dx + 0.08, fy + 0.25, dz + 0.2, dx + 0.2, fy + 0.256, dz + 0.36, { color: notes[Math.floor(r() * notes.length)], delay: d + 0.07, base: 0 });
          if (r() < 0.5) body.extrude(ngon(dx + 0.64, dz + 0.24, 0.022, 8), fy + 0.25, fy + 0.29, { color: r() < 0.5 ? terracotta : card, delay: d + 0.07, base: 0 });
          else if (r() < 0.5) plant(dx + 0.66, fy + 0.25, dz + 0.12, 0.1, d + 0.07, 0.35);
          seats.push({ x: dx + 0.375, y: fy + 0.15, z: dz + 0.56, yaw: 0, floor: 1 });
          chair(dx + 0.375, fy, dz + 0.56, 0, -1, d + 0.07);
        }
      plant(x0 + 0.2, fy, z0 + 1.7, 0.6, d + 0.07);
      plant(x1 - 1.6, fy, z1 - 0.25, 0.5, d + 0.07);
      // A cork pinboard on the end wall: the sprint, in sticky notes, by column.
      body.box(x0, fy + 0.3, z0 + 0.3, x0 + 0.018, fy + 0.82, z0 + 1.45, { color: new Color("#b48a5e"), delay: d + 0.06, base: 0 });
      wood.box(x0, fy + 0.29, z0 + 0.29, x0 + 0.024, fy + 0.3, z0 + 1.46, { color: oakDark, delay: d + 0.06, base: 0 });
      for (let col = 0; col < 4; col++)
        for (let k = 0; k < 4 - (col === 3 ? 2 : col % 2); k++) {
          const nz = z0 + 0.36 + col * 0.27 + (r() - 0.5) * 0.02;
          const ny = fy + 0.74 - k * 0.11 + (r() - 0.5) * 0.015;
          body.box(x0 + 0.018, ny - 0.04, nz, x0 + 0.021, ny + 0.04, nz + 0.08, { color: notes[(col + k) % notes.length], delay: d + 0.08, base: 0 });
        }
    } else {
      // A meeting room behind glass, and a long table outside it.
      const mx0 = x0 + 0.2;
      const mx1 = x0 + 2.6;
      const mz1 = z0 + 1.9;
      glass.box(mx0, fy, mz1 - 0.02, mx1, top - 0.02, mz1 + 0.02, { color: glassTint, delay: d + 0.05, base: 0, top: false });
      glass.box(mx1 - 0.02, fy, z0, mx1 + 0.02, top - 0.02, mz1, { color: glassTint, delay: d + 0.05, base: 0, top: false });
      // Aluminium framing: floor and head channels, mullions at panel joints, a pull on the door panel.
      const fo = { color: steel, delay: d + 0.05, base: 0 };
      metalB.box(mx0, fy, mz1 - 0.025, mx1 + 0.025, fy + 0.025, mz1 + 0.025, fo);
      metalB.box(mx0, top - 0.045, mz1 - 0.025, mx1 + 0.025, top - 0.02, mz1 + 0.025, fo);
      metalB.box(mx1 - 0.025, fy, z0, mx1 + 0.025, fy + 0.025, mz1, fo);
      metalB.box(mx1 - 0.025, top - 0.045, z0, mx1 + 0.025, top - 0.02, mz1, fo);
      for (let k = 0; k <= 4; k++) {
        const px = mx0 + ((mx1 - mx0) * k) / 4;
        metalB.box(px - 0.012, fy, mz1 - 0.025, px + 0.012, top - 0.02, mz1 + 0.025, fo);
      }
      for (let k = 1; k <= 2; k++) {
        const pz = z0 + ((mz1 - z0) * k) / 3;
        metalB.box(mx1 - 0.025, fy, pz - 0.012, mx1 + 0.025, top - 0.02, pz + 0.012, fo);
      }
      metalB.box(mx1 - 0.2, fy + 0.3, mz1 + 0.025, mx1 - 0.19, fy + 0.6, mz1 + 0.04, fo);
      // A frosted band at eye height, as on real meeting-room glass.
      body.box(mx0, fy + 0.42, mz1 + 0.021, mx1, fy + 0.47, mz1 + 0.023, { color: card, delay: d + 0.06, base: 0 });
      wood.box(mx0 + 0.4, fy + 0.22, z0 + 0.6, mx1 - 0.4, fy + 0.26, z0 + 1.3, { color: oak, delay: d + 0.06, base: 0 });
      wood.box(x0 + 3.0, fy + 0.22, z0 + 1.0, x1 - 1.6, fy + 0.26, z0 + 1.5, { color: oakDark, delay: d + 0.06, base: 0 });
      // Legs, chairs, a wall screen in the meeting room; stools, laptops and a sofa outside.
      for (const [ax, bx, az, bz] of [
        [mx0 + 0.4, mx1 - 0.4, z0 + 0.6, z0 + 1.3],
        [x0 + 3.0, x1 - 1.6, z0 + 1.0, z0 + 1.5],
      ])
        for (const lx of [ax + 0.06, bx - 0.09]) {
          metalB.box(lx, fy, az + 0.08, lx + 0.03, fy + 0.012, bz - 0.08, { color: metal, delay: d + 0.06, base: 0 });
          metalB.box(lx + 0.005, fy + 0.012, (az + bz) / 2 - 0.02, lx + 0.025, fy + 0.22, (az + bz) / 2 + 0.02, { color: metal, delay: d + 0.06, base: 0 });
        }
      for (let k = 0; k < 3; k++) {
        const cx = mx0 + 0.65 + k * 0.45;
        chair(cx, fy, z0 + 0.45, 0, 1, d + 0.07);
        chair(cx, fy, z0 + 1.45, 0, -1, d + 0.07);
        if (k !== 1) seats.push({ x: cx, y: fy + 0.15, z: z0 + 0.45, yaw: Math.PI, floor: 2 });
        if (k === 1) seats.push({ x: cx, y: fy + 0.15, z: z0 + 1.45, yaw: 0, floor: 2 });
      }
      body.box(x0, fy + 0.32, z0 + 0.6, x0 + 0.025, fy + 0.72, z0 + 1.3, { color: ink, delay: d + 0.07, base: 0 });
      screen.box(x0 + 0.025, fy + 0.335, z0 + 0.615, x0 + 0.027, fy + 0.705, z0 + 1.285, { color: screens[2], delay: d + 0.08, base: 0, top: false });
      for (let k = 0; k < 4; k++) {
        const sx = x0 + 3.25 + k * 0.45;
        for (const [sz, lz] of [
          [z0 + 0.9, z0 + 1.08],
          [z0 + 1.6, z0 + 1.32],
        ]) {
          body.box(sx - 0.012, fy, sz - 0.012, sx + 0.012, fy + 0.15, sz + 0.012, { color: metal, delay: d + 0.07, base: 0 });
          body.extrude(ngon(sx, sz, 0.065), fy + 0.15, fy + 0.175, { color: oak, delay: d + 0.07, base: 0 });
          if ((k + (sz > z0 + 1.2 ? 1 : 0)) % 2 === 0) {
            body.box(sx - 0.08, fy + 0.26, lz - 0.05, sx + 0.08, fy + 0.268, lz + 0.05, { color: metal, delay: d + 0.08, base: 0 });
            // The lid hinges on the far side of the laptop from whoever sits at it.
            const hz = sz > z0 + 1.2 ? lz - 0.05 : lz + 0.044;
            body.box(sx - 0.08, fy + 0.268, hz, sx + 0.08, fy + 0.37, hz + 0.006, { color: ink, delay: d + 0.08, base: 0 });
          }
        }
      }
      soft.box(x0 + 3.2, fy, z1 - 0.62, x0 + 4.5, fy + 0.14, z1 - 0.3, { color: fabric, delay: d + 0.07, base: 0 });
      soft.box(x0 + 3.2, fy + 0.14, z1 - 0.62, x0 + 4.5, fy + 0.3, z1 - 0.54, { color: fabric, delay: d + 0.07, base: 0 });
      for (const ax of [x0 + 3.2, x0 + 4.42]) soft.box(ax, fy + 0.14, z1 - 0.62, ax + 0.08, fy + 0.22, z1 - 0.3, { color: fabric, delay: d + 0.07, base: 0 });
      plant(x0 + 2.85, fy, z0 + 0.35, 0.55, d + 0.07);
    }
  }
  // The stair: a flight up the right side through every floor.
  for (let f = 0; f < FLOORS; f++) {
    const fy = f * (H + SLAB) + SLAB;
    const steps = 9;
    for (let s = 0; s < steps; s++) {
      const sx = x1 - 1.35 + (f % 2 ? (steps - 1 - s) : s) * 0.13;
      wood.box(sx, fy, z0 + 0.15, sx + 0.13, fy + ((s + 1) * (H + SLAB)) / steps, z0 + 0.75, { color: f % 2 ? oak : oakDark, delay: delay(f) + 0.08, base: 0 });
    }
    // A glass balustrade on the open side of the flight, with an oak handrail.
    const lo = new Vector3(f % 2 ? x1 - 1.35 + steps * 0.13 : x1 - 1.35, fy + 0.13, z0 + 0.76);
    const hi = new Vector3(f % 2 ? x1 - 1.35 : x1 - 1.35 + steps * 0.13, fy + H + SLAB, z0 + 0.76);
    glass.slab(lo, hi, new Vector3(0, 0.32, 0), new Vector3(0, 0, 0.012), { color: glassTint, delay: delay(f) + 0.1, base: 0 });
    wood.slab(lo.clone().setY(lo.y + 0.32), hi.clone().setY(hi.y + 0.32), new Vector3(0, 0.025, 0), new Vector3(0, 0, 0.03), { color: oakDark, delay: delay(f) + 0.1, base: 0 });
  }
  // The roof terrace: planters, a pergola and a rail.
  const ry = FLOORS * (H + SLAB) + SLAB;
  const dRoof = delay(FLOORS) + 0.05;
  for (let i = 0; i < 4; i++) {
    const px = x0 + 0.4 + i * 1.5;
    wood.box(px, ry, z0 + 0.2, px + 0.9, ry + 0.22, z0 + 0.55, { color: oakDark, delay: dRoof, base: 0 });
    body.box(px + 0.05, ry + 0.22, z0 + 0.25, px + 0.85, ry + 0.32, z0 + 0.5, { color: leaf, delay: dRoof + 0.04, base: 0 });
  }
  for (const px of [x1 - 2.6, x1 - 0.4])
    for (const pz of [z0 + 0.9, z1 - 0.4]) wood.box(px, ry, pz, px + 0.06, ry + 0.75, pz + 0.06, { color: oak, delay: dRoof, base: 0 });
  for (let i = 0; i < 9; i++) wood.box(x1 - 2.6 + i * 0.28, ry + 0.75, z0 + 0.9, x1 - 2.55 + i * 0.28, ry + 0.8, z1 - 0.34, { color: oak, delay: dRoof + 0.05, base: 0 });
  // The cut side of the terrace is a glass balustrade on a low upstand, so the roof reads from the street.
  body.box(x0 - WALL, ry, z1 - 0.04, x1 + WALL, ry + 0.06, z1, { color: cardShade, delay: dRoof, base: 0 });
  glass.box(x0, ry + 0.06, z1 - 0.026, x1, ry + 0.3, z1 - 0.014, { color: glassTint, delay: dRoof, base: 0 });
  body.box(x0 - WALL, ry + 0.3, z1 - 0.045, x1 + WALL, ry + 0.315, z1 + 0.005, { color: metal, delay: dRoof, base: 0 });
  // Parapets round the other three sides, cut edges inked like the walls below.
  body.box(x0 - WALL, ry, z0 - WALL, x1 + WALL, ry + 0.3, z0, { color: card, delay: dRoof, base: 0 });
  for (const [a, b] of [
    [x0 - WALL, x0],
    [x1, x1 + WALL],
  ]) {
    body.box(a, ry, z0, b, ry + 0.3, z1 - 0.04, { color: card, delay: dRoof, base: 0 });
    body.box(a, ry, z1 - 0.04, b, ry + 0.3, z1 + 0.012, { color: ink, delay: dRoof, base: 0 });
  }
  // Decking under the pergola, with a bench, a round table and two chairs.
  for (let s = 0, sx = x1 - 2.7; sx < x1 - 0.21; s++, sx += 0.14)
    wood.box(sx, ry, z0 + 0.8, sx + 0.135, ry + 0.02, z1 - 0.1, { color: s % 2 ? oakPale : oakLight, delay: dRoof, base: 0 });
  wood.box(x1 - 2.4, ry + 0.02, z0 + 0.95, x1 - 0.7, ry + 0.17, z0 + 1.25, { color: oakDark, delay: dRoof + 0.05, base: 0 });
  body.box(x1 - 1.62, ry + 0.02, z0 + 1.88, x1 - 1.58, ry + 0.24, z0 + 1.92, { color: metal, delay: dRoof + 0.05, base: 0 });
  body.extrude(ngon(x1 - 1.6, z0 + 1.9, 0.22, 12), ry + 0.24, ry + 0.26, { color: card, delay: dRoof + 0.05, base: 0 });
  chair(x1 - 2.05, ry + 0.02, z0 + 1.9, 1, 0, dRoof + 0.06, terracotta);
  chair(x1 - 1.15, ry + 0.02, z0 + 1.9, -1, 0, dRoof + 0.06, terracotta);
  plant(x1 - 0.45, ry + 0.02, z1 - 0.35, 0.5, dRoof + 0.06);
  // A rooflight over the open-plan floor and the plant that serves the building.
  body.box(x0 + 0.5, ry, z0 + 1.0, x0 + 2.3, ry + 0.1, z0 + 2.3, { color: cardShade, delay: dRoof, base: 0 });
  glass.box(x0 + 0.56, ry + 0.1, z0 + 1.06, x0 + 2.24, ry + 0.2, z0 + 2.24, { color: glassTint, delay: dRoof + 0.04, base: 0 });
  for (let k = 1; k < 4; k++) body.box(x0 + 0.56 + k * 0.42 - 0.01, ry + 0.1, z0 + 1.06, x0 + 0.56 + k * 0.42 + 0.01, ry + 0.205, z0 + 2.24, { color: metal, delay: dRoof + 0.04, base: 0 });
  for (const [ax, az] of [
    [x0 + 2.6, z0 + 1.05],
    [x0 + 2.6, z0 + 1.75],
  ]) {
    body.box(ax, ry, az, ax + 0.75, ry + 0.38, az + 0.55, { color: cardShade, delay: dRoof + 0.05, base: 0 });
    body.extrude(ngon(ax + 0.375, az + 0.275, 0.2, 12), ry + 0.38, ry + 0.4, { color: metal, delay: dRoof + 0.06, base: 0 });
    for (let k = 0; k < 6; k++) body.box(ax - 0.005, ry + 0.06 + k * 0.05, az + 0.05, ax, ry + 0.08 + k * 0.05, az + 0.5, { color: metal, delay: dRoof + 0.06, base: 0 });
  }

  // Each class of surface gets its own response to light: card stays chalky,
  // oak carries grain and a soft sheen, steel is brushed, fabric is woven and dead matte.
  const grain = woodGrain(36);
  const cloth = weave(5);
  const mats: [Batch, Material, boolean][] = [
    [body, rising(std({ vertexColors: true, roughness: 0.88 }), u), true],
    [wood, rising(std({ vertexColors: true, roughness: 0.55, map: grain, bumpMap: grain, bumpScale: 0.6 }), u), true],
    [metalB, rising(std({ vertexColors: true, roughness: 0.38, metalness: 0.75 }), u), true],
    [soft, rising(std({ vertexColors: true, roughness: 1, map: cloth, bumpMap: cloth, bumpScale: 0.8 }), u), true],
    [screen, rising(new MeshBasicMaterial({ vertexColors: true }), u), false],
    [glass, rising(std({ vertexColors: true, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }), u), false],
    [lamp, rising(std({ vertexColors: true, roughness: 0.5, emissive: 0xffd6a0, emissiveIntensity: 1.6 }), u), false],
  ];
  for (const [bt, mat, cast] of mats) {
    const m = new Mesh(bt.geometry(), mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    if (m.castShadow) m.customDepthMaterial = risingDepth(u);
    root.add(m);
  }

  // ---- scale figures: abstract and white, like card figures on an architect's model.
  // Proportioned at this model's scale (a storey is about 3 m, a person about 0.56):
  // legs, a body, arms and a head, still faceless. Seated figures bend at hip and knee.
  const limb = (r0: number, len: number, x: number, y: number, z: number, rx = 0) => {
    const g = new CapsuleGeometry(r0, len, 3, 8);
    if (rx) g.rotateX(rx);
    return g.translate(x, y, z);
  };
  const standGeo = mergeGeometries([
    limb(0.019, 0.22, -0.026, 0.13, 0),
    limb(0.019, 0.22, 0.026, 0.13, 0),
    limb(0.046, 0.12, 0, 0.35, 0),
    limb(0.014, 0.17, -0.06, 0.34, 0),
    limb(0.014, 0.17, 0.06, 0.34, 0),
    new SphereGeometry(0.04, 12, 8).translate(0, 0.505, 0),
  ]);
  // Origin at the seat; thighs forward along -z, shins hanging to the floor.
  const sitGeo = mergeGeometries([
    limb(0.02, 0.13, -0.027, 0.02, -0.075, Math.PI / 2),
    limb(0.02, 0.13, 0.027, 0.02, -0.075, Math.PI / 2),
    limb(0.018, 0.1, -0.027, -0.065, -0.15),
    limb(0.018, 0.1, 0.027, -0.065, -0.15),
    limb(0.046, 0.12, 0, 0.12, 0.01),
    limb(0.014, 0.12, -0.058, 0.13, -0.025, 0.5),
    limb(0.014, 0.12, 0.058, 0.13, -0.025, 0.5),
    new SphereGeometry(0.04, 12, 8).translate(0, 0.275, 0),
  ]);
  const figMat = std({ color: 0xf7f4ee, roughness: 0.75 });
  const nSit = ctx.tier === 2 ? seats.length : Math.min(seats.length, 8);
  const sitters = liveMesh(sitGeo, figMat, nSit);
  const n = ctx.tier === 2 ? 9 : 6;
  const figs = liveMesh(standGeo, figMat, n);
  root.add(sitters, figs);
  // Walkers keep to clear lanes: past the kitchen, along the desk aisle, beside the long table.
  const lanes = [
    { ax: x0 + 3.0, bx: x1 - 0.6, z: z1 - 0.25 },
    { ax: x0 + 0.5, bx: x1 - 1.7, z: z1 - 0.45 },
    { ax: x0 + 2.9, bx: x1 - 1.6, z: z0 + 2.35 },
  ];
  type Fig = { floor: number; ax: number; bx: number; z: number; sp: number; ph: number; still: boolean };
  const people: Fig[] = [];
  for (let i = 0; i < n; i++) {
    const floor = i % FLOORS;
    const lane = lanes[floor];
    people.push({ floor, ax: lane.ax, bx: lane.bx, z: lane.z + (r() - 0.5) * 0.1, sp: 0.05 + r() * 0.05, ph: r() * 10, still: r() < 0.3 });
  }
  // Fill desks and the meeting room first, then the steps, so a lighter tier still shows people at work.
  const order = [...seats.keys()].sort((p, q) => (seats[p].floor === 0 ? 1 : 0) - (seats[q].floor === 0 ? 1 : 0));

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.6,
    exposure: 1.05,
    frame: {
      target: new Vector3(0, 1.8, 0),
      radius: 4,
      yaw: 0.36,
      pitch: 0.16,
      fov: 30,
      orbit: 0.3,
      margin: 0.92,
      fit: new Box3(new Vector3(x0 - WALL, 0, z0 - WALL), new Vector3(x1 + WALL, ry + 0.8, z1)),
    },
    // High and from the front right, so the shadow tucks in behind the building instead of running off the canvas.
    key: { dir: new Vector3(0.35, 1.2, 0.7), intensity: 2.4, color: 0xfff1de, box: 6 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: 0, size: 30, opacity: ctx.dark ? 0.45 : 0.18 },
    update(t, dt, _p, scroll) {
      const want = ctx.still ? 1.4 : Math.min(1.4, Math.max(0, (t - 0.4) / 2.6) * 1.4 + scroll * 1.4);
      u.uBuild.value += (want - u.uBuild.value) * Math.min(1, dt * 2.5);
      for (let i = 0; i < nSit; i++) {
        const st = seats[order[i]];
        const shown = u.uBuild.value > delay(st.floor) + 0.35 ? 1 : 0;
        place(sitters, i, st.x, st.y, st.z, st.yaw, shown);
      }
      sitters.instanceMatrix.needsUpdate = true;
      people.forEach((p, i) => {
        const fy = p.floor * (H + SLAB) + SLAB;
        const shown = u.uBuild.value > delay(p.floor) + 0.35 ? 1 : 0;
        const amp = p.still ? 0 : 1;
        const k = 0.5 + 0.5 * Math.sin(p.ph + t * p.sp * 6);
        const x = p.ax + (p.bx - p.ax) * (p.still ? 0.5 + 0.4 * Math.sin(p.ph * 3) : k);
        // Face the way they walk (the figure looks down -z at yaw 0).
        const yaw = amp ? (Math.cos(p.ph + t * p.sp * 6) > 0 ? -Math.PI / 2 : Math.PI / 2) : p.ph;
        place(figs, i, x, fy, p.z, yaw, shown);
      });
      figs.instanceMatrix.needsUpdate = true;
    },
  };
}
