/**
 * The home page's city: a miniature island city on a harbour, after New
 * York's grain rather than its landmarks: long blocks between wide avenues
 * and narrow streets, brownstone terraces and pre-war apartment houses with
 * water towers, cast-iron lofts over shopfronts, Art Deco and glass towers in
 * the middle, a park, piers, a bridge to the far bank.
 *
 * It starts as a street plan drawn in the site's ember line, seen from
 * above; as the chapter scrolls the camera tips down and each block rises
 * out of its plan, the streets come to life (traffic keeps to the right and
 * stops at the signals, people walk the pavements and cross on the green),
 * the camera travels the waterfront past the districts the page labels, and
 * finally pulls back across the water to the whole skyline as the light goes
 * and the Moon rises behind it.
 *
 * Scale: one unit is about four metres (a car is one unit long, a storey
 * 0.75). Built procedurally, except the Moon's maps (NASA, public domain).
 */
import {
  AdditiveBlending,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Fog,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  type DirectionalLight,
  type HemisphereLight,
  type PerspectiveCamera,
  type Texture,
  UniformsLib,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StageBuild, StageContext } from "../stageRuntime";
import {
  Bag,
  Batch,
  asphaltTexture,
  brickTextures,
  corrugatedTexture,
  curtainTextures,
  groundTextures,
  ironTextures,
  liveMesh,
  pick,
  place,
  rising,
  risingDepth,
  rng,
  std,
  stoneTextures,
  waterNormal,
  type CityUniforms,
} from "./kit";
import { NYC, VEH, bench, bikeRack, birdGeo, boxGeo, coolingTower, ferry, foodCart, hydrant, litterBasket, personBody, treeGuard, personHead, streetLamp, streetLampGlass, subwayEntrance, subwayGlobes, tug, waterTower } from "./shapes";
import { BRICK, F, G, GLASS, IRON, STONE, bank, brownstones, castIron, deco, glassTower, hex, loft, pickc, prewar, ri, shed, skeleton, wedge, type Bags, type K } from "./buildings";

// ------------------------------------------------------------------ plan

const KERB = 0.07;
const WALK = 0.9;
/** Avenues run along z at these x; streets run along x at these z. */
const AV = [-26, -13, 0, 13, 26];
const AVH = 1.8;
const ST = [-21, -11, -1];
const STH = 1.3;
/** The blocks' outer edges; the waterfront drive; the seawall; the island's edges. */
const BX = 37.4;
const BZ0 = -30;
const BZ1 = 7.9;
const DRIVE = 9.5;
const DRH = 1.6;
const PROM = 12.6;
const IX = 38.5;
const IZ = -31;
const WY = -0.55;
/** Lane centres from the road's centre line (traffic keeps right). */
const LS = 0.62;
const LA = 0.85;
const LD = 0.75;
/** Zebra centres and stop lines, from an intersection's centre. */
const ZCX = AVH + 0.5;
const ZCZ = STH + 0.5;
const STOPX = AVH + 1.05;
const STOPZ = STH + 1.05;
/** The bridge leaves the island along the street at z = -11. */
const BRZ = -11;
const BR = { ramp0: 37.4, deck0: 46, deck1: 88, ramp1: 95.5, y: 3.05, towers: [52, 82], top: 15.3, sag: 4.2 };

type Blk = { c: number; r: number; x0: number; x1: number; z0: number; z1: number; lx0: number; lx1: number; lz0: number; lz1: number; cx: number; cz: number };

function blocks(): Blk[] {
  const xe = [-BX, ...AV, BX];
  const ze = [BZ0, ...ST, BZ1];
  const out: Blk[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      const x0 = xe[c] + (c > 0 ? AVH : 0);
      const x1 = xe[c + 1] - (c < 5 ? AVH : 0);
      const z0 = ze[r] + (r > 0 ? STH : 0);
      const z1 = ze[r + 1] - (r < 3 ? STH : 0);
      out.push({ c, r, x0, x1, z0, z1, lx0: x0 + WALK, lx1: x1 - WALK, lz0: z0 + WALK, lz1: z1 - WALK, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 });
    }
  return out;
}

const STEEL = hex("#8d9096");
const YELLOW = hex("#e2b21d");
const PAINT = ["#f2f0ea", "#d8d9da", "#202224", "#6e1e22", "#2a3f63", "#7d7f82", "#b9b3a6", "#2f3d35", "#e6e2d6", "#4c535b", "#151719"].map(hex);
const TAXI = hex("#f2b611");
const VANS = ["#f4f2ec", "#e9e7e1", "#5a3b26", "#d7d9db", "#263c2f"].map(hex);
const TRUCK = ["#e8e4da", "#d06a1f", "#2f5a8f", "#9e2f25", "#f1efe8", "#59606a"].map(hex);
const CLOTHES = ["#1c1f26", "#2b3a55", "#6b6f78", "#a8835a", "#e6e1d6", "#7d2a26", "#3e4b3a", "#c9a0a8", "#14161a", "#8a8f96", "#d2b48c", "#2f5f7a"].map(hex);
const SKIN = ["#f1c9a5", "#d9a77f", "#b97f57", "#8a5a3b", "#5e3c28", "#e8b894", "#a06b47"].map(hex);
const GREENS = ["#5f7d3c", "#6d8a43", "#4e6c34", "#7f9550", "#587a46", "#6c7f3a"].map(hex);
const LOT = { grass: hex("#8b9a5e"), concrete: hex("#b9b2a5"), paving: hex("#cfc6b7"), yard: hex("#a39a8b"), dirt: hex("#a8957a"), path: hex("#c9b99a") };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new Box3(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1));

/** Deck height of the street at z = -11 as it climbs onto the bridge. */
function bridgeY(x: number) {
  if (x <= BR.ramp0) return 0;
  if (x < BR.deck0) return (BR.y * (x - BR.ramp0)) / (BR.deck0 - BR.ramp0);
  if (x <= BR.deck1) return BR.y;
  if (x < BR.ramp1) return (BR.y * (BR.ramp1 - x)) / (BR.ramp1 - BR.deck1);
  return 0;
}
/** The main cable: a parabola between the towers, nearly straight back to the ramps. */
function cableY(x: number) {
  const [t0, t1] = BR.towers;
  if (x >= t0 && x <= t1) {
    const m = (t0 + t1) / 2;
    const h = (t1 - t0) / 2;
    return BR.y + BR.sag * 0.35 + (BR.top - BR.y - BR.sag * 0.35) * ((x - m) / h) ** 2;
  }
  const [a, b] = x < t0 ? [41, t0] : [BR.ramp1 - 5, t1];
  const f = clamp((x - a) / (b - a));
  const y0 = bridgeY(a) + 0.4;
  return y0 + (BR.top - y0) * f ** 1.25;
}

// ------------------------------------------------------------------ small builders

/** A tree's crown as a few overlapping clumps, lit from above (vertex colour darkens underneath). */
function canopyCluster() {
  const clumps: [number, number, number, number][] = [
    [0, 0.12, 0, 1],
    [0.58, -0.12, 0.18, 0.72],
    [-0.52, -0.08, -0.24, 0.76],
    [0.08, 0.48, -0.36, 0.64],
    [-0.22, -0.22, 0.52, 0.62],
  ];
  const g = mergeGeometries(clumps.map(([x, y, z, rr]) => new IcosahedronGeometry(rr, 1).translate(x, y, z)))!;
  g.scale(0.82, 0.82, 0.82);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const v = 0.62 + 0.5 * clamp((pos.getY(i) + 0.9) / 1.8);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}

function tree(k: K, x: number, z: number, s = 1, y = G) {
  k.bag.trunk.add(x, y, z, { s, d: k.d });
  k.bag.canopy.add(x, y + 0.62 * s, z, { s: [0.5 * s, 0.56 * s, 0.5 * s], c: pickc(k.r, GREENS), d: k.d + 0.02 });
}

function lot(k: K, b: Blk, col: Color) {
  k.flat.box(b.lx0, KERB, b.lz0, b.lx1, G, b.lz1, { color: col, sides: false });
}

type Park = "pcar" | "ptaxi" | "pvan" | "ptruck" | "pbus";
function parked(k: K, bag: Park, x: number, z: number, yaw: number, y = G) {
  const c = bag === "pcar" ? pickc(k.r, PAINT) : bag === "ptaxi" ? TAXI : bag === "pvan" ? pickc(k.r, VANS) : bag === "ptruck" ? pickc(k.r, TRUCK) : hex("#f4f4f0");
  k.bag[bag].add(x, y, z, { yaw, c, d: k.d + 0.08 });
}

const box = (b: Batch, k: K, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: Color) =>
  b.box(x0, y0, z0, x1, y1, z1, { color, delay: k.d, base: G });

/** A pier deck on pilings, from the seawall out into the harbour. */
function pier(k: K, x0: number, z0: number, x1: number, z1: number, col = hex("#9b9285")) {
  k.pln.box(x0, -0.28, z0, x1, 0.06, z1, { color: col, delay: k.d, base: -0.28 });
  k.pln.box(x0 - 0.05, 0.06, z1 - 0.08, x1 + 0.05, 0.2, z1, { color: hex("#6f675d"), delay: k.d, base: 0 });
  for (let x = x0 + 0.3; x < x1; x += 1.4)
    for (const z of [z0 + 0.2, (z0 + z1) / 2, z1 - 0.2]) k.bag.piling.add(x, WY - 0.3, z, { s: [0.11, 0.3, 0.11], d: k.d });
}

// ------------------------------------------------------------------ the blocks

type Zone = (k: K, b: Blk) => number | void;

function park(k: K, b: Blk, o: { pond?: boolean; pavilion?: boolean } = {}) {
  lot(k, b, LOT.grass);
  const pw = 0.24;
  k.flat.box(b.lx0, G, b.cz - pw, b.lx1, G + 0.012, b.cz + pw, { color: LOT.path, sides: false });
  k.flat.box(b.cx - pw, G, b.lz0, b.cx + pw, G + 0.012, b.lz1, { color: LOT.path, sides: false });
  // the low stone wall round the park, open where the paths meet the street
  const wc = hex("#b8ab95");
  const wh = G + 0.16;
  for (const [x0, z0, x1, z1] of [
    [b.lx0, b.lz0, b.cx - 0.5, b.lz0 + 0.08],
    [b.cx + 0.5, b.lz0, b.lx1, b.lz0 + 0.08],
    [b.lx0, b.lz1 - 0.08, b.cx - 0.5, b.lz1],
    [b.cx + 0.5, b.lz1 - 0.08, b.lx1, b.lz1],
    [b.lx0, b.lz0, b.lx0 + 0.08, b.cz - 0.5],
    [b.lx0, b.cz + 0.5, b.lx0 + 0.08, b.lz1],
    [b.lx1 - 0.08, b.lz0, b.lx1, b.cz - 0.5],
    [b.lx1 - 0.08, b.cz + 0.5, b.lx1, b.lz1],
  ])
    box(k.pln, k, x0, G, z0, x1, wh, z1, wc);
  if (o.pond) {
    k.wat.box(b.lx0 + 0.6, G - 0.02, b.lz0 + 0.6, b.cx - 0.6, G + 0.015, b.cz - 0.55, { color: hex("#4f7f86"), delay: k.d, base: G });
    k.flat.box(b.lx0 + 0.5, G, b.lz0 + 0.5, b.cx - 0.5, G + 0.006, b.cz - 0.45, { color: hex("#9a9076"), sides: false });
  }
  if (o.pavilion) {
    const px = b.cx + 1.8;
    const pz = b.cz + 1.4;
    k.plan(px - 0.9, pz - 0.7, px + 0.9, pz + 0.7);
    for (const [x, z] of [
      [px - 0.8, pz - 0.6],
      [px + 0.72, pz - 0.6],
      [px - 0.8, pz + 0.52],
      [px + 0.72, pz + 0.52],
    ])
      box(k.pln, k, x, G, z, x + 0.08, G + 0.75, z + 0.08, hex("#e8e2d6"));
    k.pln.prism(
      [
        [px - 1.0, G + 0.75],
        [px + 1.0, G + 0.75],
        [px, G + 1.25],
      ],
      pz - 0.8,
      pz + 0.8,
      { color: hex("#5e6f5a"), delay: k.d, base: G, axis: "z" },
    );
  }
  for (let i = 0; i < 26; i++) {
    const x = mix(b.lx0 + 0.45, b.lx1 - 0.45, k.r());
    const z = mix(b.lz0 + 0.45, b.lz1 - 0.45, k.r());
    if (Math.abs(x - b.cx) < 0.6 || Math.abs(z - b.cz) < 0.6) continue;
    if (o.pond && x < b.cx - 0.3 && z < b.cz - 0.3) continue;
    if (o.pavilion && Math.abs(x - b.cx - 1.8) < 1.3 && Math.abs(z - b.cz - 1.4) < 1.1) continue;
    k.d = 0.5 + k.r() * 0.2;
    tree(k, x, z, 0.75 + k.r() * 0.55);
  }
  for (const s of [-1, 1]) {
    k.bag.bench.add(b.cx + s * 1.6, G, b.cz + 0.45, { s: 1.35, d: k.d });
    k.bag.bench.add(b.cx + s * 0.45, G, b.cz + s * 1.6, { yaw: Math.PI / 2, s: 1.35, d: k.d });
  }
}

/** The tower crane on the construction site: its static mast (the turning jib is a live mesh). */
const CRANE = { x: 0, z: 0, h: 0, d: 0 };

const zones: Record<string, Zone> = {
  // ---- back row: apartment houses on the west, the midtown towers, the park
  "0,0": (k, b) => {
    lot(k, b, LOT.paving);
    prewar(k, b.lx0, b.lz0, b.lx0 + 3.8, b.lz1, 15, { fe: ["+z"], tanks: 2, setback: true });
    prewar(k, b.lx0 + 3.9, b.lz0, b.lx1, b.lz1, 11, { fe: ["+z"], tanks: 1 });
  },
  "1,0": (k, b) => {
    lot(k, b, LOT.paving);
    glassTower(k, b.cx, b.cz, 5.4, 4.2, 54, { chamfer: 0.9, podium: 4, crown: "step", antenna: true, tint: GLASS[3] });
  },
  "2,0": (k, b) => {
    lot(k, b, LOT.paving);
    deco(k, b.cx, b.cz, 6.6, 5.2, 42, { tint: hex("#e3d6bf") });
  },
  "3,0": (k, b) => {
    lot(k, b, LOT.paving);
    glassTower(k, b.cx - 1.0, b.cz, 4.6, 4.6, 46, { crown: "slant", podium: 3, tint: GLASS[1] });
    prewar(k, b.lx1 - 1.9, b.lz0, b.lx1, b.lz1, 9, { fe: ["+z"] });
  },
  "4,0": (k, b) => park(k, b),
  "5,0": (k, b) => park(k, b, { pavilion: true }),
  // ---- second row
  "0,1": (k, b) => {
    // A tower going up: the frame, the cladding climbing it, a tower crane, hoardings.
    lot(k, b, LOT.dirt);
    const top = skeleton(k, b.lx0 + 0.3, b.lz0 + 0.5, b.lx0 + 5.1, b.lz1 - 0.5, 24, 13);
    CRANE.x = b.lx1 - 1.2;
    CRANE.z = b.cz;
    CRANE.h = G + 24 * F + 5;
    CRANE.d = k.d;
    const y = G;
    for (let yy = y; yy < CRANE.h; yy += 1) {
      box(k.pln, k, CRANE.x - 0.2, yy, CRANE.z - 0.2, CRANE.x + 0.2, Math.min(CRANE.h, yy + 0.86), CRANE.z + 0.2, YELLOW);
      box(k.pln, k, CRANE.x - 0.18, yy + 0.86, CRANE.z - 0.18, CRANE.x + 0.18, Math.min(CRANE.h, yy + 1), CRANE.z + 0.18, hex("#9c7c16"));
    }
    k.plan(CRANE.x - 0.4, CRANE.z - 0.4, CRANE.x + 0.4, CRANE.z + 0.4);
    // the hoarding round the site, and a sidewalk shed over the pavement in front
    const ply = hex("#4f6b86");
    box(k.pln, k, b.lx0, G, b.lz1 - 0.06, b.lx1, G + 0.5, b.lz1, ply);
    box(k.pln, k, b.lx0, G, b.lz0, b.lx1, G + 0.5, b.lz0 + 0.06, ply);
    box(k.pln, k, b.lx1 - 0.06, G, b.lz0, b.lx1, G + 0.5, b.lz1, ply);
    const sz0 = b.z1 - 0.85;
    for (let x = b.x0 + 0.4; x < b.x1 - 0.3; x += 1.3) box(k.pln, k, x, KERB, sz0, x + 0.05, KERB + 0.9, sz0 + 0.05, hex("#2f4a37"));
    box(k.pln, k, b.x0 + 0.3, KERB + 0.9, sz0 - 0.05, b.x1 - 0.3, KERB + 0.98, b.z1 - 0.1, hex("#35523d"));
    for (let i = 0; i < 3; i++) k.bag.box.add(b.lx0 + 5.6, G + i * 0.32, b.lz0 + 0.7 + i * 0.1, { s: [1.1, 0.3, 0.5], c: pickc(k.r, [hex("#a3542c"), hex("#3d6e8c"), hex("#c79a2a")]), d: k.d + 0.1 });
    k.bag.box.add(b.lx0 + 5.8, G, b.lz1 - 1.4, { s: [1.0, 0.35, 0.55], c: hex("#2f6b45"), d: k.d + 0.1 });
    parked(k, "ptruck", b.lx0 + 6.2, b.cz + 0.3, Math.PI / 2);
    return top;
  },
  "1,1": (k, b) => {
    lot(k, b, LOT.paving);
    prewar(k, b.lx0, b.lz0, b.lx0 + 4.4, b.lz1, 22, { setback: true, tanks: 1, brick: hex("#b99a7a") });
    glassTower(k, b.lx1 - 1.55, b.cz, 2.5, 4.4, 34, { crown: "screen", podium: 2, tint: GLASS[2] });
  },
  "2,1": (k, b) => {
    lot(k, b, LOT.paving);
    deco(k, b.cx, b.cz, 6.8, 5.2, 56, { spire: 7, tint: hex("#efe7d8"), lit: hex("#ffe7b8") });
  },
  "3,1": (k, b) => {
    lot(k, b, LOT.paving);
    prewar(k, b.lx0, b.lz0, b.lx0 + 2.4, b.lz1, 12, { fe: ["+z"] });
    glassTower(k, b.lx0 + 5.05, b.cz, 4.5, 4.6, 36, { crown: "screen", podium: 3, tint: GLASS[4] });
  },
  "4,1": (k, b) => park(k, b, { pond: true }),
  "5,1": (k, b) => park(k, b),
  // ---- third row
  "0,2": (k, b) => {
    lot(k, b, LOT.paving);
    brownstones(k, b.lx0, b.lx1, b.lz1 - 3.0, b.lz1, 6, "+z");
    prewar(k, b.lx0, b.lz0, b.lx1, b.lz1 - 3.1, 10, { fe: ["-z"], tanks: 2 });
  },
  "1,2": (k, b) => {
    // The lender: a classical banking hall at the foot of the towers.
    lot(k, b, LOT.paving);
    const h = bank(k, b.lx0 + 0.5, b.lz0 + 0.6, b.lx1 - 0.5, b.lz1 - 0.6);
    tree(k, b.lx0 + 0.3, b.lz1 - 0.25, 0.7);
    tree(k, b.lx1 - 0.3, b.lz1 - 0.25, 0.7);
    return h;
  },
  "2,2": (k, b) => {
    // A wedge where the avenue meets the diagonal, and the plaza it leaves.
    lot(k, b, LOT.paving);
    const t = 0.9;
    const pts: [number, number][] = [
      [b.lx0 + 0.7, b.lz1],
      [b.lx1, b.lz1],
      [b.lx1, b.lz0],
      [b.lx1 + t * (b.lx0 - b.lx1), b.lz0 + t * (b.lz1 - b.lz0)],
    ];
    const h = wedge(k, pts, 17);
    for (const [x, z] of [
      [b.lx0 + 0.9, b.lz0 + 0.8],
      [b.lx0 + 2.6, b.lz0 + 0.7],
      [b.lx0 + 0.8, b.lz0 + 2.4],
    ])
      tree(k, x, z, 0.75);
    k.bag.cart.add(b.lx0 + 1.6, G, b.lz0 + 1.7, { yaw: 0.4, d: k.d + 0.1 });
    k.bag.bench.add(b.lx0 + 3.6, G, b.lz0 + 0.5, { s: 1.35, d: k.d });
    k.bag.bench.add(b.lx0 + 0.5, G, b.lz0 + 3.4, { yaw: Math.PI / 2, s: 1.35, d: k.d });
    return h;
  },
  "3,2": (k, b) => {
    lot(k, b, LOT.paving);
    prewar(k, b.lx0, b.lz0, b.lx0 + 4.4, b.lz1, 13, { fe: ["+z"], tanks: 0 });
    castIron(k, b.lx0 + 4.5, b.lz0, b.lx1, b.lz1, 7, { face: "+z" });
    BILL.x = b.lx0 + 2.2;
    BILL.z = b.lz1 - 0.7;
    BILL.y = G + 13 * F + 0.22;
    BILL.d = k.d;
    // the billboard's steel frame
    for (const dx of [-2.2, -0.75, 0.75, 2.2]) box(k.pln, k, BILL.x + dx - 0.05, BILL.y, BILL.z - 0.4, BILL.x + dx + 0.05, BILL.y + 0.95, BILL.z - 0.3, hex("#3b3d40"));
    box(k.pln, k, BILL.x - 2.7, BILL.y + 0.9, BILL.z - 0.12, BILL.x + 2.7, BILL.y + 2.4, BILL.z - 0.04, hex("#2b2d30"));
    box(k.pln, k, BILL.x - 2.7, BILL.y + 0.86, BILL.z - 0.1, BILL.x + 2.7, BILL.y + 0.9, BILL.z + 0.25, hex("#3b3d40"));
  },
  "4,2": (k, b) => {
    lot(k, b, LOT.paving);
    prewar(k, b.lx0, b.lz0, b.lx0 + 4.6, b.lz1, 16, { setback: true, fe: ["+z"], brick: hex("#cfae88") });
    castIron(k, b.lx0 + 4.7, b.lz0, b.lx1, b.lz1, 5, { face: "+z" });
  },
  "5,2": (k, b) => {
    // Fabrication: a brick workshop under north lights, its office, sections in the yard.
    lot(k, b, LOT.concrete);
    const h = loft(k, b.lx0, b.lz0, b.lx1 - 2.6, b.lz1 - 1.4, 2.4, 5);
    prewar(k, b.lx1 - 2.5, b.lz0, b.lx1, b.lz1, 4, { fe: ["+z"], tanks: 1, brick: hex("#9c4a35") });
    for (let j = 0; j < 4; j++) box(k.pln, k, b.lx0 + 0.4, G + j * 0.07, b.lz1 - 1.1 + j * 0.04, b.lx0 + 3.6, G + (j + 1) * 0.07 - 0.01, b.lz1 - 0.8 + j * 0.04, hex("#6f6a63"));
    parked(k, "ptruck", b.lx0 + 4.4, b.lz1 - 0.7, 0);
    return h;
  },
  // ---- the waterfront row: low, so the city reads over it
  "0,3": (k, b) => {
    lot(k, b, LOT.paving);
    brownstones(k, b.lx0, b.lx1, b.lz1 - 2.9, b.lz1, 6, "+z");
    prewar(k, b.lx0, b.lz0, b.lx1, b.lz1 - 3.0, 8, { fe: ["-z"], tanks: 2 });
  },
  "1,3": (k, b) => {
    // Housing: a terrace of brownstones, the apartment house behind with its water towers.
    lot(k, b, LOT.paving);
    brownstones(k, b.lx0, b.lx1, b.lz1 - 3.0, b.lz1, 6, "+z");
    return prewar(k, b.lx0, b.lz0, b.lx1, b.lz1 - 3.1, 12, { fe: ["-z"], tanks: 3, brick: hex("#a8573c") });
  },
  "2,3": (k, b) => {
    // The shopping street: cast-iron lofts over shops, awnings out.
    lot(k, b, LOT.paving);
    const w = (b.lx1 - b.lx0) / 3;
    let h = 0;
    [5, 7, 6].forEach((fl, i) => {
      h = Math.max(h, castIron(k, b.lx0 + i * w + 0.02, b.lz0, b.lx0 + (i + 1) * w - 0.02, b.lz1, fl, { face: "+z", tint: IRON[(i * 2) % IRON.length] }));
    });
    return h;
  },
  "3,3": (k, b) => {
    // The pharmacy on the corner, its green cross lit.
    lot(k, b, LOT.paving);
    const h = castIron(k, b.lx0, b.lz0, b.lx0 + 4.2, b.lz1, 6, { face: "+z", tint: hex("#d3cab8") });
    castIron(k, b.lx0 + 4.3, b.lz0, b.lx1, b.lz1, 3, { face: "+z", fe: false, sign: hex("#e9f7ee"), tint: hex("#f1ece2") });
    const green = hex("#22c25a");
    const cy = G + 1.75;
    const cx = b.lx1 - 0.9;
    const cz = b.lz1 + 0.02;
    box(k.glow, k, cx - 0.3, cy - 0.09, cz, cx + 0.3, cy + 0.09, cz + 0.06, green);
    box(k.glow, k, cx - 0.09, cy - 0.3, cz, cx + 0.09, cy + 0.3, cz + 0.06, green);
    const sx = b.lx1 + 0.02;
    const sz = b.lz1 - 0.9;
    box(k.glow, k, sx, cy - 0.09, sz - 0.3, sx + 0.06, cy + 0.09, sz + 0.3, green);
    box(k.glow, k, sx, cy - 0.3, sz - 0.09, sx + 0.06, cy + 0.3, sz + 0.09, green);
    return h;
  },
  "4,3": (k, b) => {
    // The truck depot: a booking office, a canopy over the bays, trucks waiting for loads.
    lot(k, b, LOT.concrete);
    prewar(k, b.lx0, b.lz0, b.lx0 + 2.2, b.lz1, 4, { fe: ["+z"], tanks: 1, brick: hex("#8e3f2f") });
    const cy = G + 1.5;
    const x0 = b.lx0 + 2.6;
    const x1 = b.lx1 - 0.2;
    k.plan(x0, b.lz0 + 0.2, x1, b.lz0 + 2.6);
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) box(k.pln, k, x - 0.06, G, b.lz0 + 2.45, x + 0.06, cy, b.lz0 + 2.57, hex("#c9c3b8"));
    box(k.pln, k, x0 - 0.1, cy, b.lz0 + 0.2, x1 + 0.1, cy + 0.14, b.lz0 + 2.65, hex("#d9d3c8"));
    box(k.night, k, x0 - 0.1, cy + 0.02, b.lz0 + 2.65, x1 + 0.1, cy + 0.12, b.lz0 + 2.67, hex("#ff9a3c"));
    for (let x = x0 + 0.5; x < x1 - 0.3; x += 1.05) parked(k, "ptruck", x, b.lz0 + 1.3, Math.PI / 2);
    for (let x = x0 + 0.6; x < x1 - 0.8; x += 1.25) if (k.r() < 0.8) parked(k, "ptruck", x, b.lz1 - 1.2, -Math.PI / 2);
    return G + 4 * F + 1.6;
  },
  "5,3": (k, b) => {
    // The steel yard: a shed, coils and plate stacks under a gantry crane, a dock with a barge.
    lot(k, b, LOT.yard);
    shed(k, b.lx0 + 0.2, b.lz0 + 0.2, b.lx1 - 0.2, b.lz0 + 2.2, 2.0, hex("#b9c2c8"), hex("#7f8a92"), 3);
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 7; i++) k.bag.coil.add(b.lx0 + 0.8 + i * 1.05, G + 0.3, b.lz0 + 3.0 + row * 0.85, { yaw: Math.PI / 2, s: 0.3, d: k.d + 0.1 });
    for (let i = 0; i < 3; i++) {
      const x0 = b.lx0 + 0.5 + i * 2.5;
      for (let j = 0; j < 4; j++) box(k.pln, k, x0, G + j * 0.08, b.lz1 - 1.3, x0 + 1.9, G + (j + 1) * 0.08 - 0.01, b.lz1 - 0.4, STEEL);
    }
    const gy = G + 2.6;
    const za = b.lz0 + 2.5;
    const zb = b.lz1 - 0.2;
    for (const x of [b.lx0 + 0.15, b.lx1 - 0.35]) {
      box(k.pln, k, x, G, za, x + 0.2, gy, za + 0.2, YELLOW);
      box(k.pln, k, x, G, zb - 0.2, x + 0.2, gy, zb, YELLOW);
      box(k.pln, k, x - 0.05, gy, za, x + 0.25, gy + 0.25, zb, YELLOW);
    }
    YARD.beamZ = (za + zb) / 2;
    YARD.x0 = b.lx0 + 1.1;
    YARD.x1 = b.lx1 - 1.2;
    YARD.y = gy;
    box(k.pln, k, b.lx0 + 0.15, gy + 0.25, YARD.beamZ - 0.18, b.lx1 - 0.15, gy + 0.5, YARD.beamZ + 0.18, YELLOW);
    // the dock and a barge of coils alongside
    pier(k, b.x0 + 0.4, PROM, b.x1, PROM + 3.0);
    const bz0 = PROM + 3.3;
    const bz1 = PROM + 5.2;
    k.pln.box(b.x0 + 1.2, WY - 0.15, bz0, b.x1 - 0.6, WY + 0.42, bz1, { color: hex("#3a2a26"), delay: k.d, base: WY - 0.15 });
    k.pln.box(b.x0 + 1.25, WY + 0.42, bz0 + 0.05, b.x1 - 0.65, WY + 0.46, bz1 - 0.05, { color: hex("#6b5a4c"), delay: k.d, base: WY });
    for (let i = 0; i < 6; i++) k.bag.coil.add(b.x0 + 2 + i * 1.15, WY + 0.46 + 0.3, (bz0 + bz1) / 2, { yaw: Math.PI / 2, s: 0.3, d: k.d + 0.12 });
    return gy + 0.8;
  },
};

/** Where the billboard stands (filled in by its block) and the gantry's run. */
const BILL = { x: 0, y: 0, z: 0, d: 0 };
const YARD = { beamZ: 0, x0: 0, x1: 0, y: 0 };

/** The districts the page labels, and the block each is on. */
const LABELLED: { id: string; c: number; r: number }[] = [
  { id: "steel", c: 5, r: 3 },
  { id: "fabrication", c: 5, r: 2 },
  { id: "lending", c: 1, r: 2 },
  { id: "society", c: 1, r: 3 },
  { id: "loads", c: 4, r: 3 },
  { id: "shops", c: 2, r: 3 },
  { id: "pharmacy", c: 3, r: 3 },
];

// ------------------------------------------------------------------ traffic

type Lane = {
  axis: "x" | "z";
  dir: 1 | -1;
  at: number;
  s0: number;
  s1: number;
  /** Road index for the signals: street j for x-lanes, avenue i for z-lanes; -1 for none. */
  road: number;
  y?: (s: number) => number;
};
type Veh = { lane: number; u: number; v: number; vmax: number; len: number; type: number; idx: number };

const PERIOD = 14;
function phase(i: number, j: number, t: number) {
  return (((t + i * 1.7 + j * 2.3) % PERIOD) + PERIOD) % PERIOD;
}
/** 0 green, 1 amber, 2 red, for traffic moving along `axis` at avenue i, street j. */
function signal(axis: "x" | "z", i: number, j: number, t: number) {
  const ph = phase(i, j, t);
  if (axis === "x") return ph < 5.4 ? 0 : ph < 6.6 ? 1 : 2;
  return ph >= 7 && ph < 12.4 ? 0 : ph >= 12.4 && ph < 13.6 ? 1 : 2;
}
const YAW = { x1: 0, xm: Math.PI, z1: -Math.PI / 2, zm: Math.PI / 2 };

// ------------------------------------------------------------------ sky and Moon

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SKY_FRAG = /* glsl */ `
uniform vec3 uZen; uniform vec3 uHigh; uniform vec3 uBelt; uniform vec3 uShadow; uniform vec3 uGlow; uniform vec3 uSun;
uniform float uOpacity;
varying vec3 vDir;
#include <fog_pars_fragment>
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  // Facing away from the set sun: the earth's shadow low down, the pink band above it, deep blue overhead.
  vec3 c = mix(uShadow, uBelt, smoothstep(0.006, 0.035, h));
  c = mix(c, uHigh, smoothstep(0.04, 0.13, h));
  c = mix(c, uZen, smoothstep(0.13, 0.6, h));
  float s = max(dot(d, uSun), 0.0);
  c += uGlow * pow(s, 5.0) * (1.0 - smoothstep(0.0, 0.45, h)) * 0.7;
  gl_FragColor = vec4(c, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // The lowest band of sky is the fog itself, opaque: far buildings that the
  // fog has swallowed then sit on their own colour, never as flat cut-outs.
  #ifdef USE_FOG
  float band = smoothstep(0.0, 0.14, h);
  gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, band);
  gl_FragColor.a = mix(1.0, uOpacity, band);
  #endif
}`;
const MOON_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vT;
void main() {
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vT = normalize(mat3(modelMatrix) * vec3(position.z, 0.0, -position.x) + 1e-5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const MOON_FRAG = /* glsl */ `
uniform sampler2D uMap; uniform sampler2D uNor; uniform vec3 uSun; uniform vec3 uTint; uniform float uOpacity;
varying vec2 vUv; varying vec3 vN; varying vec3 vT;
void main() {
  vec3 n = normalize(vN);
  vec3 t = normalize(vT - n * dot(n, vT));
  vec3 b = cross(n, t);
  vec3 tn = texture2D(uNor, vUv).xyz * 2.0 - 1.0;
  vec3 N = normalize(t * tn.x + b * tn.y + n * max(tn.z, 0.2));
  float ndl = dot(N, uSun);
  float body = smoothstep(-0.03, 0.2, dot(n, uSun));
  float lit = body * (0.42 + 0.58 * clamp(ndl, 0.0, 1.0));
  vec3 col = texture2D(uMap, vUv).rgb;
  vec3 c = col * lit * 1.35 * uTint;
  // The unlit limb lets the sky through, as the real one does.
  gl_FragColor = vec4(c, uOpacity * smoothstep(0.0, 0.12, lit));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,244,226,0.9)");
  grd.addColorStop(0.28, "rgba(255,236,214,0.35)");
  grd.addColorStop(0.6, "rgba(255,226,200,0.08)");
  grd.addColorStop(1, "rgba(255,220,190,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** The rooftop sign: the studio's signature in its display face. */
function billboardTexture(ember: Color) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 288;
  const g = c.getContext("2d")!;
  g.fillStyle = "#17130f";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "rgba(238,232,221,0.18)";
  g.lineWidth = 6;
  g.strokeRect(14, 14, c.width - 28, c.height - 28);
  const fam = getComputedStyle(document.body).getPropertyValue("--font-fraunces").trim();
  g.font = `600 128px ${fam ? fam + "," : ""} "Iowan Old Style", Georgia, serif`;
  g.textBaseline = "middle";
  const text = "WE CODE NICELY";
  const w = g.measureText(text + ".").width;
  const x = (c.width - w) / 2;
  g.fillStyle = "#eee8dd";
  g.fillText(text, x, c.height / 2 + 6);
  g.fillStyle = `#${ember.getHexString()}`;
  g.fillText(".", x + g.measureText(text).width, c.height / 2 + 6);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ------------------------------------------------------------------ build

export async function build(ctx: StageContext): Promise<StageBuild> {
  const { renderer, tier, still } = ctx;
  const r = rng(2017);
  const u: CityUniforms = { uBuild: { value: still ? 1.4 : 0 } };
  const root = new Group();

  const brickT = brickTextures(renderer, rng(5), 0.16);
  const stoneT = stoneTextures(renderer, rng(6), 0.15);
  const ironT = ironTextures(renderer, rng(7), 0.18);
  const curtainT = curtainTextures(renderer, rng(9), 0.18);
  const ground = groundTextures(renderer, rng(3));
  const asph = asphaltTexture(renderer, rng(4));
  asph.repeat.set((2 * IX) / 8, (PROM - IZ) / 8);
  const wn = waterNormal(renderer);
  wn.repeat.set(130, 130);

  const bagNames = ["wtower", "ac", "cool", "trunk", "canopy", "coil", "box", "pcar", "ptaxi", "pvan", "ptruck", "pbus", "lamp", "lampGlass", "sigPole", "sigLamp", "mark", "markY", "bench", "hydrant", "basket", "bikes", "guard", "subway", "globe", "cart", "piling", "rock"] as const;
  const bag = Object.fromEntries(bagNames.map((n) => [n, new Bag()])) as Bags;
  const planPts: { d: number; p: number[] }[] = [];
  const planD = (x: number, z: number) => Math.hypot(x / 39, (z + 9) / 22) * 30;
  const k: K = {
    r,
    d: 0,
    brick: new Batch(),
    stone: new Batch(),
    iron: new Batch(),
    glass: new Batch(),
    pln: new Batch(),
    cor: new Batch(),
    wat: new Batch(),
    glow: new Batch(),
    night: new Batch(),
    flat: new Batch(),
    pave: new Batch(0.6),
    bag,
    plan(x0, z0, x1, z1) {
      const y = G + 0.02;
      planPts.push({ d: planD((x0 + x1) / 2, (z0 + z1) / 2) + 0.5, p: [x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0] });
    },
    planPoly(pts) {
      const y = G + 0.02;
      const p: number[] = [];
      pts.forEach(([x, z], i) => {
        const [x2, z2] = pts[(i + 1) % pts.length];
        p.push(x, y, z, x2, y, z2);
      });
      const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length;
      const cz = pts.reduce((a, q) => a + q[1], 0) / pts.length;
      planPts.push({ d: planD(cx, cz) + 0.5, p });
    },
  };

  // ---- the island: pavements, promenades, seawall
  const paveCol = hex("#d3ccbf");
  k.pave.box(-IX, 0, IZ, IX, KERB, BZ0, { color: paveCol });
  k.pave.box(-IX, 0, BZ0, -BX, KERB, BZ1, { color: paveCol });
  k.pave.box(BX, 0, BZ0, IX, KERB, BZ1, { color: paveCol });
  k.pave.box(-IX, 0, DRIVE + DRH, IX, KERB, PROM, { color: hex("#cbbfae") });
  const wall = hex("#8a8174");
  k.flat.box(-IX - 0.25, WY - 0.6, PROM - 0.05, IX + 0.25, 0.02, PROM + 0.25, { color: wall });
  k.flat.box(-IX - 0.25, WY - 0.6, IZ - 0.25, IX + 0.25, 0.02, IZ + 0.05, { color: wall });
  k.flat.box(-IX - 0.25, WY - 0.6, IZ, -IX + 0.05, 0.02, PROM, { color: wall });
  k.flat.box(IX - 0.05, WY - 0.6, IZ, IX + 0.25, 0.02, PROM, { color: wall });
  const outline = (x0: number, z0: number, x1: number, z1: number, d: number, y = KERB + 0.01) =>
    planPts.push({ d, p: [x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0] });
  outline(-IX, IZ, IX, PROM, 0);

  // ---- blocks: pavements, lots, buildings
  const blks = blocks();
  const anchors: { id: string; at: Vector3; on: number }[] = [];
  for (const b of blks) {
    k.d = 0.04 + 0.6 * clamp(Math.hypot(b.cx / 39, (b.cz + 9) / 22) / 1.35) + r() * 0.06;
    k.pave.box(b.x0, 0, b.z0, b.x1, KERB, b.z1, { color: paveCol });
    outline(b.x0, b.z0, b.x1, b.z1, planD(b.cx, b.cz));
    const h = zones[`${b.c},${b.r}`]?.(k, b);
    const lab = LABELLED.find((l) => l.c === b.c && l.r === b.r);
    if (lab) {
      // Waterfront districts hang their labels low and at the front, so they never sit on the row behind.
      const hh = typeof h === "number" ? h : 3;
      const front = b.r === 3;
      anchors.push({ id: lab.id, at: new Vector3(b.cx, front ? Math.min(hh, 4.2) : hh + 0.4, front ? b.z1 - 1.2 : b.cz), on: 0 });
    }
  }

  // ---- the harbour front: the logistics pier, the ferry terminal, the promenade
  k.d = 0.5;
  pier(k, 2, PROM, 10, PROM + 8.5);
  const pierH = shed(k, 3.4, PROM + 0.6, 8.6, PROM + 7.9, 2.3, hex("#d8d2c2"), hex("#7c8790"), 3);
  for (let i = 0; i < 4; i++) parked(k, "ptruck", 2.7, PROM + 1.8 + i * 2.2, -Math.PI / 2, 0.06);
  for (let i = 0; i < 3; i++) parked(k, "pvan", 9.3, PROM + 2.4 + i * 2.4, Math.PI / 2, 0.06);
  for (let i = 0; i < 2; i++) k.bag.box.add(9.3, 0.06, PROM + 0.9 + i * 0.7, { s: [1.0, 0.5, 0.5], c: pick(r, [hex("#2f6aa8"), hex("#b5452e"), hex("#3f7a4f")]), d: 0.6 });
  anchors.push({ id: "logistics", at: new Vector3(6, pierH + 1.2, PROM + 4.2), on: 0 });

  k.d = 0.45;
  pier(k, -47, 0.5, -IX, 8);
  shed(k, -46.4, 1.2, -39.4, 7.3, 2.2, hex("#3e5f4c"), hex("#2f4a3c"), 0);
  box(k.night, k, -46.45, G + 0.4, 1.4, -46.42, G + 1.9, 7.1, hex("#ffdca8"));
  box(k.pln, k, -41.2, G, 3.6, -40.2, G + 4.2, 4.9, hex("#e9e2d2"));
  box(k.glow, k, -41.25, G + 3.4, 3.95, -41.2, G + 3.9, 4.55, hex("#fff2d6"));
  k.plan(-41.2, 3.6, -40.2, 4.9);

  // promenade: railing, lamps, trees, benches facing the water
  k.d = 0.88;
  box(k.pln, k, -IX, KERB + 0.2, PROM - 0.1, IX, KERB + 0.24, PROM - 0.05, hex("#3a3c3e"));
  for (let x = -IX + 0.5; x < IX; x += 1.2) box(k.pln, k, x, KERB, PROM - 0.1, x + 0.03, KERB + 0.22, PROM - 0.06, hex("#3a3c3e"));
  for (let x = -IX + 2; x < IX - 1; x += 4.2) {
    if (x > 1.5 && x < 10.5) continue;
    bag.lamp.add(x, KERB, DRIVE + DRH + 0.15, { yaw: Math.PI, d: 0.9 });
    bag.lampGlass.add(x, KERB, DRIVE + DRH + 0.15, { yaw: Math.PI, d: 0.9 });
    tree(k, x + 2.1, PROM - 0.7, 0.7, KERB);
    bag.bench.add(x + 1.0, KERB, PROM - 0.45, { s: 1.35, d: 0.9 });
    bag.basket.add(x + 1.62, KERB, PROM - 0.42, { s: 1.5, d: 0.9 });
    if (Math.round((x + IX) / 4.2) % 2 === 0) bag.bikes.add(x + 3.0, KERB, (DRIVE + DRH + PROM) / 2, { s: 1.9, d: 0.9 });
  }

  // ---- the bridge: ramps, towers on their piers, the deck, cables and hangers
  k.d = 0.78;
  const stoneBr = hex("#c9bda6");
  const deckCol = hex("#55524e");
  const zl = BRZ - 1.15;
  const zr = BRZ + 1.15;
  k.pln.slab(new Vector3(BR.ramp0, 0.06, zl), new Vector3(BR.deck0, BR.y, zl), new Vector3(0, 0, zr - zl), new Vector3(0, -0.25, 0), { color: deckCol, delay: k.d, base: 0 });
  k.pln.slab(new Vector3(BR.deck1, BR.y, zl), new Vector3(BR.ramp1, 0.06, zl), new Vector3(0, 0, zr - zl), new Vector3(0, -0.25, 0), { color: deckCol, delay: k.d, base: 0 });
  k.pln.box(BR.deck0, BR.y - 0.3, zl, BR.deck1, BR.y, zr, { color: deckCol, delay: k.d, base: 0 });
  k.pln.box(BR.deck0, BR.y - 0.45, zl - 0.05, BR.deck1, BR.y - 0.3, zr + 0.05, { color: hex("#6f6a62"), delay: k.d, base: 0 });
  for (const z of [zl - 0.05, zr]) k.pln.box(BR.deck0, BR.y, z, BR.deck1, BR.y + 0.14, z + 0.05, { color: hex("#8b8780"), delay: k.d, base: 0 });
  for (const x of [41, 43.5, 90.5, 93]) k.pln.box(x - 0.3, WY, BRZ - 0.6, x + 0.3, bridgeY(x) - 0.2, BRZ + 0.6, { color: stoneBr, delay: k.d, base: WY });
  for (const tx of BR.towers) {
    k.pln.box(tx - 2.0, WY - 0.4, BRZ - 2.5, tx + 2.0, 0.6, BRZ + 2.5, { color: hex("#a89c86"), delay: k.d, base: WY - 0.4 });
    for (const s of [-1, 1]) {
      const z0 = BRZ + s * 1.6 - 0.45;
      k.stone.box(tx - 0.5, 0.6, z0, tx + 0.5, BR.top, z0 + 0.9, { color: stoneBr, delay: k.d, base: 0.6, module: [0.6, 1.2], cell: [3, 1], atlas: 8, top: true });
    }
    for (const [y0, y1] of [
      [BR.y + 4.4, BR.y + 5.2],
      [BR.top - 1.1, BR.top],
    ])
      k.pln.box(tx - 0.45, y0, BRZ - 1.6, tx + 0.45, y1, BRZ + 1.6, { color: stoneBr, delay: k.d, base: 0.6 });
    k.pln.box(tx - 0.6, BR.top, BRZ - 2.15, tx + 0.6, BR.top + 0.25, BRZ + 2.15, { color: hex("#b5a98f"), delay: k.d, base: 0.6 });
  }
  const cableCol = hex("#7b8288");
  for (const s of [-1, 1]) {
    const z = BRZ + s * 1.6;
    let prev = new Vector3(41, cableY(41), z);
    for (let x = 41.8; x <= BR.ramp1 - 5 + 0.01; x += 0.8) {
      const p = new Vector3(x, cableY(x), z);
      k.pln.slab(prev, p, new Vector3(0, 0.09, 0), new Vector3(0, 0, 0.05), { color: cableCol, delay: k.d + 0.05, base: 0 });
      k.pln.slab(prev, p, new Vector3(0, 0, 0.08), new Vector3(0, 0.05, 0), { color: cableCol, delay: k.d + 0.05, base: 0 });
      prev = p;
    }
    for (let x = 43; x < BR.ramp1 - 5.5; x += 1.3) {
      if (BR.towers.some((tx) => Math.abs(x - tx) < 0.8)) continue;
      const y0 = bridgeY(x) + 0.12;
      const y1 = cableY(x);
      if (y1 - y0 > 0.2) k.pln.box(x - 0.015, y0, z - 0.015, x + 0.015, y1, z + 0.015, { color: cableCol, delay: k.d + 0.05, base: 0 });
    }
  }
  box(k.glow, k, BR.towers[0] - 0.06, BR.top + 0.25, BRZ - 0.06, BR.towers[0] + 0.06, BR.top + 0.4, BRZ + 0.06, hex("#ff4a36"));
  box(k.glow, k, BR.towers[1] - 0.06, BR.top + 0.25, BRZ - 0.06, BR.towers[1] + 0.06, BR.top + 0.4, BRZ + 0.06, hex("#ff4a36"));

  // ---- the far banks: a hazy second city across the river, low streets on the right
  k.d = 0.84;
  const land = hex("#b4aa98");
  k.flat.box(-190, WY - 0.6, -150, 190, 0.05, -74, { color: land });
  k.flat.box(BR.ramp1, WY - 0.6, -74, 190, 0.05, 80, { color: land });
  const fr = rng(77);
  const distant = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    const kind = fr();
    const bt = h > 16 && kind < 0.55 ? k.glass : kind < 0.5 ? k.brick : k.stone;
    const col = bt === k.glass ? pickc(fr, GLASS) : bt === k.brick ? pickc(fr, BRICK) : pickc(fr, STONE);
    bt.box(x0, 0.05, z0, x1, h, z1, { color: col, delay: k.d + fr() * 0.06, base: 0.05, module: [0.66, F], cell: [ri(fr, 8), ri(fr, 8)], atlas: 8, top: false });
    k.pln.box(x0 - 0.05, h, z0 - 0.05, x1 + 0.05, h + 0.2, z1 + 0.05, { color: hex("#9d978d"), delay: k.d, base: 0.05 });
  };
  for (const zrow of [-80, -92, -106, -124]) {
    for (let x = -180; x < 180; ) {
      const w = 3 + fr() * 6;
      if (fr() < 0.82) {
        const cluster = Math.exp(-(((x - 60) / 32) ** 2)) * 2.2 + Math.exp(-(((x + 70) / 40) ** 2)) * 0.8;
        const h = (1.6 + fr() * 4.5) * (1 + cluster * 1.3) * (zrow < -100 ? 1.3 : 1);
        distant(x, zrow - 3 - fr() * 4, x + w, zrow + 2, h);
      }
      x += w + 0.8 + fr() * 1.5;
    }
  }
  for (let z = -70; z < 76; ) {
    const d = 3 + fr() * 5;
    for (const xrow of [99, 108, 120]) if (fr() < 0.75 && Math.abs(z - BRZ) > 3) distant(xrow + fr() * 2, z, xrow + 4 + fr() * 3, z + d, 1.2 + fr() * (xrow > 110 ? 5 : 3));
    z += d + 1.2;
  }

  // ---- streets: trees, lamps, hydrants, subway stairs, carts; signals and markings
  const busy: [number, number, number][] = [];
  const frontRow = Math.max(...blks.map((b) => b.r));
  const FURN = 1.45;
  const free = (x: number, z: number, rad = 0.6) => busy.every(([bx2, bz, br]) => Math.hypot(x - bx2, z - bz) > rad + br);
  // Subway stairs on the avenue pavements of some blocks, carts at some corners.
  for (const b of blks) {
    if (b.c >= 4 && b.r <= 1) continue;
    k.d = 0.86;
    if (b.c > 0 && b.r > 0 && b.r < 3 && r() < 0.45) {
      const x = b.x0 + 0.45;
      const z = b.z0 + 1.6;
      bag.subway.add(x, KERB, z, { d: 0.9 });
      bag.globe.add(x, KERB, z, { d: 0.9 });
      busy.push([x, z, 0.9]);
    }
    if (r() < 0.35) {
      const x = b.x1 - 0.55;
      const z = b.z1 - 0.5;
      bag.cart.add(x, KERB, z, { yaw: r() * 6, d: 0.92 });
      bag.basket.add(x + 0.35, KERB, z - 0.25, { s: FURN, d: 0.92 });
      busy.push([x, z, 0.5]);
    }
  }
  for (const b of blks) {
    const isPark = b.c >= 4 && b.r <= 1;
    // The row nearest the camera gets the most street furniture: it is the pavement the visitor actually sees.
    const front = b.r === frontRow;
    type E = { along: "x" | "z"; a0: number; a1: number; at: number; out: 1 | -1 };
    const edges: E[] = [
      { along: "x", a0: b.x0, a1: b.x1, at: b.z1, out: 1 },
      { along: "x", a0: b.x0, a1: b.x1, at: b.z0, out: -1 },
      { along: "z", a0: b.z0, a1: b.z1, at: b.x1, out: 1 },
      { along: "z", a0: b.z0, a1: b.z1, at: b.x0, out: -1 },
    ];
    edges.forEach((e, ei) => {
      let n = 0;
      for (let a = e.a0 + 1.25; a < e.a1 - 1.1; a += 2.1, n++) {
        const lampHere = (n + ei + b.c) % 3 === 0;
        const off = lampHere ? 0.12 : 0.3;
        const p = e.at - e.out * off;
        const [x, z] = e.along === "x" ? [a, p] : [p, a];
        if (!free(x, z, 0.35)) continue;
        if (lampHere) {
          const yaw = e.along === "x" ? (e.out > 0 ? 0 : Math.PI) : e.out > 0 ? Math.PI / 2 : -Math.PI / 2;
          bag.lamp.add(x, KERB, z, { yaw, d: 0.9 });
          bag.lampGlass.add(x, KERB, z, { yaw, d: 0.9 });
        } else if (r() < (isPark ? 0.9 : 0.62)) {
          k.d = 0.84 + r() * 0.1;
          k.flat.box(x - 0.17, KERB, z - 0.17, x + 0.17, KERB + 0.006, z + 0.17, { color: hex("#5e5142"), sides: false });
          tree(k, x, z, 0.55 + r() * 0.3, KERB);
          if (!isPark && r() < (front ? 0.75 : 0.4)) bag.guard.add(x, KERB, z, { s: FURN, d: 0.9 });
        } else if (r() < 0.18) {
          bag.hydrant.add(x, KERB, z, { d: 0.9 });
        } else if (!isPark && r() < (front ? 0.7 : 0.3)) {
          // Street furniture between the trees: a bike stand along the kerb, or a litter basket.
          const yaw = e.along === "x" ? 0 : Math.PI / 2;
          if (r() < 0.5) bag.bikes.add(x, KERB, z, { yaw, s: FURN, d: 0.9 });
          else bag.basket.add(x, KERB, z, { s: FURN, d: 0.9 });
        }
      }
    });
  }

  // Signals on each corner (facing the traffic whose near-right corner it is), zebras, stop lines.
  const lamps: { i: number; j: number; axis: "x" | "z" }[] = [];
  const ox = AVH + 0.28;
  const oz = STH + 0.28;
  AV.forEach((xc, i) =>
    ST.forEach((zc, j) => {
      const corners: [number, number, "x" | "z"][] = [
        [xc - ox, zc + oz, "x"],
        [xc + ox, zc - oz, "x"],
        [xc - ox, zc - oz, "z"],
        [xc + ox, zc + oz, "z"],
      ];
      for (const [x, z, axis] of corners) {
        bag.sigPole.add(x, KERB, z, { d: 0.95 });
        bag.sigLamp.add(x, KERB + 0.95, z, { c: new Color(0x22c25a), d: 0.95 });
        lamps.push({ i, j, axis });
      }
      for (const sx of [-1, 1]) {
        for (let zz = zc - STH + 0.22; zz <= zc + STH - 0.18; zz += 0.4) bag.mark.add(xc + sx * ZCX, 0.012, zz, { s: [0.7, 1, 0.2] });
        for (let xx = xc - AVH + 0.22; xx <= xc + AVH - 0.18; xx += 0.4) bag.mark.add(xx, 0.012, zc + sx * ZCZ, { s: [0.2, 1, 0.7] });
      }
      bag.mark.add(xc - STOPX, 0.012, zc + STH / 2, { s: [0.08, 1, STH - 0.05] });
      bag.mark.add(xc + STOPX, 0.012, zc - STH / 2, { s: [0.08, 1, STH - 0.05] });
      bag.mark.add(xc - AVH / 2, 0.012, zc - STOPZ, { s: [AVH - 0.05, 1, 0.08] });
      bag.mark.add(xc + AVH / 2, 0.012, zc + STOPZ, { s: [AVH - 0.05, 1, 0.08] });
    }),
  );
  // Double yellow centre lines; dashed edge of the drive.
  const nearAv = (x: number, pad: number) => AV.some((xc) => Math.abs(x - xc) < AVH + pad);
  const nearSt = (z: number, pad: number) => ST.some((zc) => Math.abs(z - zc) < STH + pad) || z > BZ1 - 0.5;
  for (const zc of ST)
    for (let x = -BX + 0.4; x < BX - 0.4; x += 1.0) if (!nearAv(x, 1.0)) for (const s of [-1, 1]) bag.markY.add(x + 0.5, 0.013, zc + s * 0.05, { s: [1.0, 1, 0.04] });
  for (const xc of AV)
    for (let z = BZ0 + 0.4; z < BZ1; z += 1.0) if (!nearSt(z + 0.5, 1.0)) for (const s of [-1, 1]) bag.markY.add(xc + s * 0.06, 0.013, z + 0.5, { s: [0.04, 1, 1.0] });
  for (let x = -IX + 0.4; x < IX; x += 1.0) for (const s of [-1, 1]) bag.markY.add(x + 0.5, 0.013, DRIVE + s * 0.05, { s: [1.0, 1, 0.04] });
  for (let x = BR.deck0; x < BR.deck1; x += 1.0) bag.markY.add(x + 0.5, BR.y + 0.013, BRZ, { s: [1.0, 1, 0.08] });

  // Parked cars along the street kerbs (and some on the avenues).
  k.d = 0.9;
  const parkRoll = (): Park => {
    const q = r();
    return q < 0.7 ? "pcar" : q < 0.82 ? "ptaxi" : "pvan";
  };
  for (const zc of ST)
    for (const s of [-1, 1])
      for (let x = -BX + 1.0; x < BX - 1.0; x += 1.22) {
        if (nearAv(x, 1.7) || r() > 0.52) continue;
        parked(k, parkRoll(), x, zc + s * 1.04, s > 0 ? Math.PI : 0, 0);
      }
  for (const xc of AV)
    for (const s of [-1, 1])
      for (let z = BZ0 + 1; z < BZ1 - 1.6; z += 1.25) {
        if (nearSt(z, 1.7) || r() > 0.3) continue;
        parked(k, parkRoll(), xc + s * 1.45, z, s > 0 ? YAW.zm : YAW.z1, 0);
      }

  // ---- materials and meshes
  const cast = { cast: true, receive: true };
  const facade = (t: { map: Texture; emissive: Texture }, rough: number, metal = 0) =>
    rising(std({ map: t.map, emissiveMap: t.emissive, emissive: 0xffc98e, emissiveIntensity: 0.22, vertexColors: true, roughness: rough, metalness: metal }), u);
  const brickMat = facade(brickT, 0.88);
  const stoneMat = facade(stoneT, 0.74);
  const ironMat = facade(ironT, 0.6, 0.08);
  const glassMat = rising(
    std({ map: curtainT.map, emissiveMap: curtainT.emissive, emissive: 0xffe2bd, emissiveIntensity: 0.2, vertexColors: true, roughness: 0.12, metalness: 0.62, envMapIntensity: 1.5 }),
    u,
  );
  const plnMat = rising(std({ vertexColors: true, roughness: 0.86 }), u);
  const corMat = rising(std({ map: corrugatedTexture(renderer), vertexColors: true, roughness: 0.55, metalness: 0.35 }), u);
  const watMat = rising(std({ vertexColors: true, roughness: 0.06, metalness: 0.15 }), u);
  const glowMat = rising(new MeshBasicMaterial({ vertexColors: true }), u);
  const nightMat = rising(new MeshBasicMaterial({ vertexColors: true }), u);
  const flatMat = std({ vertexColors: true, roughness: 0.95 });
  const paveMat = std({ map: ground.paving, vertexColors: true, roughness: 0.9 });
  const merged: [Batch, MeshStandardMaterial | MeshBasicMaterial, boolean, boolean][] = [
    [k.brick, brickMat, true, true],
    [k.stone, stoneMat, true, true],
    [k.iron, ironMat, true, true],
    [k.glass, glassMat, true, true],
    [k.pln, plnMat, true, true],
    [k.cor, corMat, true, true],
    [k.wat, watMat, true, false],
    [k.glow, glowMat, true, false],
    [k.night, nightMat, true, false],
    [k.flat, flatMat, false, false],
    [k.pave, paveMat, false, false],
  ];
  for (const [bt, mat, rise, castS] of merged) {
    if (bt.empty) continue;
    const m = new Mesh(bt.geometry(), mat);
    m.castShadow = castS;
    m.receiveShadow = true;
    if (rise) m.customDepthMaterial = risingDepth(u);
    root.add(m);
  }

  // The roads, and the harbour round the island.
  const road = new Mesh(new PlaneGeometry(2 * IX, PROM - IZ), std({ map: asph, roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, (PROM + IZ) / 2);
  road.receiveShadow = true;
  root.add(road);
  const waterDay = new Color(0x6c8693);
  const waterDusk = new Color(0x343d5c);
  const waterMat = std({ color: waterDay.clone(), roughness: 0.24, metalness: 0.05, normalMap: wn, normalScale: new Vector2(0.28, 0.28), transparent: true, opacity: 0, envMapIntensity: 0.9 });
  const water = new Mesh(new CircleGeometry(430, 96), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = WY;
  water.receiveShadow = true;
  root.add(water);

  const unitBox = () => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const trunkGeo = new CylinderGeometry(0.05, 0.07, 0.62, 6).translate(0, 0.31, 0);
  const coilGeo = new CylinderGeometry(1, 1, 1.2, 18).rotateZ(Math.PI / 2);
  const benchGeo = bench();
  const sigPoleGeo = boxGeo([
    { b: [-0.025, 0, -0.025, 0.025, 0.9, 0.025], c: hex("#2f3a33") },
    { b: [-0.06, 0.88, -0.06, 0.06, 1.12, 0.06], c: hex("#202124") },
  ]);
  const sigLampGeo = new BoxGeometry(0.13, 0.13, 0.13).translate(0, 0.06, 0);
  const markGeo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const lampGlassMat = new MeshBasicMaterial({ color: 0xffefd0 });
  const globeMat = new MeshBasicMaterial({ color: 0xd8f0dc });
  const noShadow = { cast: false, receive: false };
  const props: [keyof Bags, BufferGeometry, MeshStandardMaterial | MeshBasicMaterial, boolean, { cast: boolean; receive: boolean }][] = [
    ["trunk", trunkGeo, std({ color: 0x5b4130, roughness: 0.9 }), true, cast],
    ["canopy", canopyCluster(), std({ color: 0xffffff, vertexColors: true, roughness: 0.85, flatShading: true }), true, cast],
    ["wtower", waterTower(), std({ vertexColors: true, roughness: 0.85 }), true, cast],
    ["ac", unitBox(), std({ color: 0xd8d6d0, roughness: 0.6, metalness: 0.3 }), true, cast],
    ["cool", coolingTower(), std({ vertexColors: true, roughness: 0.6, metalness: 0.2 }), true, cast],
    ["coil", coilGeo, std({ color: 0x9aa0a6, roughness: 0.32, metalness: 0.85 }), true, cast],
    ["box", unitBox(), std({ color: 0xffffff, roughness: 0.6, metalness: 0.2 }), true, cast],
    ["pcar", NYC.car(), std({ vertexColors: true, roughness: 0.3, metalness: 0.35 }), true, cast],
    ["ptaxi", NYC.taxi(), std({ vertexColors: true, roughness: 0.3, metalness: 0.3 }), true, cast],
    ["pvan", NYC.van(), std({ vertexColors: true, roughness: 0.45, metalness: 0.2 }), true, cast],
    ["ptruck", VEH.truck(), std({ vertexColors: true, roughness: 0.55, metalness: 0.15 }), true, cast],
    ["pbus", NYC.bus(), std({ vertexColors: true, roughness: 0.45, metalness: 0.2 }), true, cast],
    ["lamp", streetLamp(), std({ vertexColors: true, roughness: 0.5, metalness: 0.5 }), true, cast],
    ["lampGlass", streetLampGlass(), lampGlassMat, true, noShadow],
    ["sigPole", sigPoleGeo, std({ vertexColors: true, roughness: 0.6 }), true, cast],
    ["sigLamp", sigLampGeo, new MeshBasicMaterial({ color: 0xffffff }), true, noShadow],
    ["mark", markGeo, std({ color: 0xe9e4d8, roughness: 0.85 }), false, { cast: false, receive: true }],
    ["markY", markGeo.clone(), std({ color: 0xd9a51c, roughness: 0.85 }), false, { cast: false, receive: true }],
    ["bench", benchGeo, std({ vertexColors: true, roughness: 0.8 }), true, cast],
    ["hydrant", hydrant(), std({ vertexColors: true, roughness: 0.5 }), true, cast],
    ["basket", litterBasket(), std({ vertexColors: true, roughness: 0.55, metalness: 0.4, side: DoubleSide }), true, cast],
    ["bikes", bikeRack(), std({ vertexColors: true, roughness: 0.45, metalness: 0.5 }), true, cast],
    ["guard", treeGuard(), std({ vertexColors: true, roughness: 0.5, metalness: 0.5 }), true, cast],
    ["subway", subwayEntrance(), std({ vertexColors: true, roughness: 0.5, metalness: 0.3 }), true, cast],
    ["globe", subwayGlobes(), globeMat, true, noShadow],
    ["cart", foodCart(), std({ vertexColors: true, roughness: 0.5, metalness: 0.3 }), true, cast],
    ["piling", new CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), std({ color: 0x3e3329, roughness: 0.9 }), false, noShadow],
  ];
  let sigLampMesh: InstancedMesh | null = null;
  for (const [name, geo, mat, rise, sh] of props) {
    const m = bag[name].mesh(geo, mat, rise ? u : null, sh);
    if (!m) continue;
    root.add(m);
    if (name === "sigLamp") sigLampMesh = m;
  }

  // ---- the plan drawing (ember lines), drawn outward from the centre
  planPts.sort((a, b) => a.d - b.d);
  const lp = new Float32Array(planPts.flatMap((p) => p.p));
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute("position", new BufferAttribute(lp, 3));
  const lineMat = new LineBasicMaterial({ color: ctx.palette.ember, transparent: true, opacity: 0.9, depthWrite: false });
  const lines = new LineSegments(lineGeo, lineMat);
  lines.renderOrder = 2;
  const lineCount = lp.length / 3;
  root.add(lines);

  // ---- moving machinery: the gantry trolley, the tower crane's jib, the billboard
  const yellowMat = std({ color: 0xd8a91a, roughness: 0.55, metalness: 0.2 });
  const trolley = new Group();
  const trolleyBox = new Mesh(new BoxGeometry(0.7, 0.3, 0.6), yellowMat);
  const hookCoil = new Mesh(coilGeo.clone(), std({ color: 0x9aa0a6, roughness: 0.32, metalness: 0.85 }));
  hookCoil.scale.setScalar(0.3);
  hookCoil.rotation.y = Math.PI / 2;
  const cable = new Mesh(new BoxGeometry(0.03, 1, 0.03), std({ color: 0x222222 }));
  trolley.add(trolleyBox, cable, hookCoil);
  for (const m of [trolleyBox, hookCoil]) m.castShadow = true;
  trolley.position.set(YARD.x0, YARD.y + 0.7, YARD.beamZ);
  trolley.visible = false;
  root.add(trolley);

  const jib = new Group();
  const jp = (w: number, h: number, d: number, x: number, y: number, z: number, mat: MeshStandardMaterial = yellowMat) => {
    const m = new Mesh(new BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    jib.add(m);
    return m;
  };
  jp(0.55, 0.5, 0.55, 0, 0.25, 0);
  jp(10.5, 0.28, 0.34, 4.6, 0.62, 0);
  jp(3.6, 0.3, 0.42, -2.0, 0.62, 0);
  jp(1.1, 0.7, 0.7, -3.4, 0.25, 0, std({ color: 0x9a968e, roughness: 0.9 }));
  jp(0.24, 2.2, 0.24, 0, 1.6, 0);
  jp(0.5, 0.45, 0.45, 0.55, 0.28, 0.45, std({ color: 0xe8e4dc, roughness: 0.5 }));
  const crTrolley = jp(0.36, 0.14, 0.36, 5, 0.42, 0);
  const crLine = jp(0.02, 1, 0.02, 5, 0, 0, std({ color: 0x222222 }));
  const crLoad = jp(1.2, 0.22, 0.4, 5, -3, 0, std({ color: 0x8d9096, roughness: 0.4, metalness: 0.7 }));
  jib.position.set(CRANE.x, CRANE.h, CRANE.z);
  jib.visible = false;
  root.add(jib);

  const billMat = std({ map: billboardTexture(ctx.palette.ember), roughness: 0.55, emissive: 0xffffff, emissiveIntensity: 0.12 });
  billMat.emissiveMap = billMat.map;
  const bill = new Mesh(new PlaneGeometry(5.2, 1.4), billMat);
  bill.position.set(BILL.x, BILL.y + 1.65, BILL.z - 0.03);
  bill.visible = false;
  root.add(bill);

  // ---- boats: a ferry across the harbour, a tug about its work
  const boatMat = std({ vertexColors: true, roughness: 0.5, metalness: 0.1 });
  const ferryM = new Mesh(ferry(), boatMat);
  const tugM = new Mesh(tug(), boatMat);
  const wakeMat = new MeshBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.45, depthWrite: false });
  const wakeGeo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const ferryWake = new Mesh(wakeGeo, wakeMat);
  const tugWake = new Mesh(wakeGeo, wakeMat);
  for (const m of [ferryM, tugM]) {
    m.castShadow = true;
    m.visible = false;
  }
  root.add(ferryM, tugM, ferryWake, tugWake);

  // ---- traffic
  const lanes: Lane[] = [];
  ST.forEach((zc, j) => {
    const s1 = zc === BRZ ? BR.ramp1 + 6 : BX;
    const y = zc === BRZ ? bridgeY : undefined;
    lanes.push({ axis: "x", dir: 1, at: zc + LS, s0: -BX, s1, road: j, y }, { axis: "x", dir: -1, at: zc - LS, s0: -BX, s1, road: j, y });
  });
  AV.forEach((xc, i) => {
    lanes.push({ axis: "z", dir: 1, at: xc - LA, s0: BZ0, s1: BZ1 + 0.5, road: i }, { axis: "z", dir: -1, at: xc + LA, s0: BZ0, s1: BZ1 + 0.5, road: i });
  });
  lanes.push({ axis: "x", dir: 1, at: DRIVE + LD, s0: -IX - 1, s1: IX + 1, road: -1 }, { axis: "x", dir: -1, at: DRIVE - LD, s0: -IX - 1, s1: IX + 1, road: -1 });
  const LEN = [1.0, 1.0, 1.16, 2.6, 2.2];
  const VMAX = [2.6, 2.9, 2.2, 1.7, 1.8];
  const vehGeos = [NYC.car(), NYC.taxi(), NYC.van(), NYC.bus(), VEH.truck()];
  const vehicles: Veh[] = [];
  const counts = [0, 0, 0, 0, 0];
  const spacing = tier === 2 ? 8.5 : 14;
  lanes.forEach((ln, li) => {
    const len = ln.s1 - ln.s0;
    const n = Math.max(1, Math.round(len / spacing));
    for (let q = 0; q < n; q++) {
      const roll = r();
      const type = roll < 0.36 ? 1 : roll < 0.68 ? 0 : roll < 0.82 ? 2 : ln.axis === "z" && roll < 0.92 ? 3 : 4;
      const ring = len + 3;
      vehicles.push({ lane: li, u: -1.5 + (ring * (q + 0.3 + r() * 0.4)) / n, v: VMAX[type] * 0.6, vmax: VMAX[type] * (0.85 + r() * 0.3), len: LEN[type], type, idx: counts[type]++ });
    }
  });
  const vehMats = [0, 1, 2, 3, 4].map((t) => std({ vertexColors: true, roughness: t < 2 ? 0.3 : 0.5, metalness: t < 2 ? 0.35 : 0.15 }));
  const vehMeshes = counts.map((n, t) => {
    const m = liveMesh(vehGeos[t], vehMats[t], Math.max(1, n));
    root.add(m);
    return m;
  });
  for (const v of vehicles) {
    const c = v.type === 0 ? pick(r, PAINT) : v.type === 1 ? TAXI : v.type === 2 ? pick(r, VANS) : v.type === 3 ? hex("#f4f4f0") : pick(r, TRUCK);
    vehMeshes[v.type].setColorAt(v.idx, c);
  }
  vehMeshes.forEach((m) => m.instanceColor && (m.instanceColor.needsUpdate = true));
  const byLane: Veh[][] = lanes.map((_, li) => vehicles.filter((v) => v.lane === li));

  // ---- people: walkers round the blocks and along the promenade, and some who wait to cross
  type Rect = { x0: number; x1: number; z0: number; z1: number };
  type Walker = { b: Rect; u: number; sp: number; dir: 1 | -1; ph: number };
  type Crosser = { x0: number; z0: number; x1: number; z1: number; i: number; j: number; over: "x" | "z"; t: number; back: boolean };
  const walkers: Walker[] = [];
  const nW = tier === 2 ? 260 : 110;
  const prom: Rect = { x0: -IX + 0.6, x1: IX - 0.6, z0: DRIVE + DRH + 0.5, z1: PROM - 1.0 };
  for (let q = 0; q < nW; q++) {
    const b: Rect = r() < 0.12 ? prom : blks[ri(r, blks.length)];
    const inset = b === prom ? 0 : 0.42;
    walkers.push({ b: { x0: b.x0 + inset, x1: b.x1 - inset, z0: b.z0 + inset, z1: b.z1 - inset }, u: r(), sp: 0.3 + r() * 0.22, dir: r() < 0.5 ? 1 : -1, ph: r() * 6 });
  }
  const crossers: Crosser[] = [];
  AV.forEach((xc, i) =>
    ST.forEach((zc, j) => {
      const reps = tier === 2 ? 2 : 1;
      for (let q = 0; q < reps; q++) {
        const sx = r() < 0.5 ? -1 : 1;
        if (r() < 0.5) {
          const e = STH + 0.45;
          crossers.push({ x0: xc + sx * ZCX + (r() - 0.5) * 0.3, z0: zc - e, x1: xc + sx * ZCX, z1: zc + e, i, j, over: "x", t: -1, back: r() < 0.5 });
        } else {
          const e = AVH + 0.45;
          crossers.push({ x0: xc - e, z0: zc + sx * ZCZ + (r() - 0.5) * 0.3, x1: xc + e, z1: zc + sx * ZCZ, i, j, over: "z", t: -1, back: r() < 0.5 });
        }
      }
    }),
  );
  const nP = walkers.length + crossers.length;
  const bodies = liveMesh(personBody(), std({ vertexColors: true, roughness: 0.8 }), nP);
  const heads = liveMesh(personHead(), std({ color: 0xffffff, roughness: 0.7 }), nP, false);
  for (let q = 0; q < nP; q++) {
    bodies.setColorAt(q, pick(r, CLOTHES));
    heads.setColorAt(q, pick(r, SKIN));
  }
  root.add(bodies, heads);

  // ---- birds: pigeons over the roofs, gulls over the water
  type Flock = { n: number; start: number; z0: number; z1: number; h: number; dur: number; x0: number; x1: number; lowZ: [number, number]; lowH: [number, number] };
  const flocks: Flock[] = [
    { n: tier === 2 ? 9 : 6, start: 5, z0: -10, z1: 0, h: 20, dur: 26, x0: -70, x1: 70, lowZ: [-24, 0], lowH: [14, 24] },
    { n: tier === 2 ? 5 : 3, start: 12, z0: 16, z1: 22, h: 3.5, dur: 30, x0: 60, x1: -60, lowZ: [14, 26], lowH: [2.5, 5] },
  ];
  const nB = flocks.reduce((a, f) => a + f.n, 0);
  const birds = liveMesh(birdGeo(), new MeshBasicMaterial({ color: 0x2a2622, side: DoubleSide }), nB);
  root.add(birds);

  // ---- the sky, stars and the Moon (seen only as the light goes)
  const skyU = {
    uZen: { value: new Color("#1a2350") },
    uHigh: { value: new Color("#43508a") },
    uBelt: { value: new Color("#e4a9a2") },
    uShadow: { value: new Color("#7c7ca3") },
    uGlow: { value: new Color("#ffb07a") },
    uSun: { value: new Vector3(-0.75, 0.2, 0.62).normalize() },
    uOpacity: { value: 0 },
  };
  const sky = new Mesh(new SphereGeometry(1, 48, 24), new ShaderMaterial({ uniforms: { ...UniformsLib.fog, ...skyU }, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: BackSide, transparent: true, depthWrite: false, fog: true }));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  sky.visible = false;
  root.add(sky);
  const starPos: number[] = [];
  const sr = rng(31);
  for (let i = 0; i < 520; i++) {
    const y = 0.14 + sr() * 0.86;
    const a = sr() * Math.PI * 2;
    const rr = Math.sqrt(1 - y * y);
    starPos.push(Math.cos(a) * rr * 0.985, y * 0.985, Math.sin(a) * rr * 0.985);
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute("position", new BufferAttribute(new Float32Array(starPos), 3));
  const starMat = new PointsMaterial({ color: 0xfff6e8, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const stars = new Points(starGeo, starMat);
  stars.renderOrder = -9.5;
  stars.frustumCulled = false;
  stars.visible = false;
  root.add(stars);

  const moonU = {
    uMap: { value: null as Texture | null },
    uNor: { value: null as Texture | null },
    uSun: { value: new Vector3(-0.42, 0.16, 0.9).normalize() },
    uTint: { value: new Color(1.0, 0.95, 0.86) },
    uOpacity: { value: 0 },
  };
  const moon = new Mesh(new SphereGeometry(1, 64, 40), new ShaderMaterial({ uniforms: moonU, vertexShader: MOON_VERT, fragmentShader: MOON_FRAG, transparent: true }));
  moon.renderOrder = -9;
  moon.frustumCulled = false;
  moon.visible = false;
  const halo = new Sprite(new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  halo.renderOrder = -9.2;
  halo.visible = false;
  root.add(moon, halo);
  let moonReady = false;
  try {
    const [mc, mn] = await Promise.all([ctx.texture("/3d/tex/moon-color-2k.webp", true), ctx.texture("/3d/tex/moon-normal-2k.webp", false)]);
    mc.anisotropy = 4;
    moonU.uMap.value = mc;
    moonU.uNor.value = mn;
    moonReady = true;
  } catch {
    // Without its maps the Moon stays down; the dusk still comes.
  }

  // ---- choreography
  let fog: Fog | null = null;
  let key: DirectionalLight | null = null;
  let hemi: HemisphereLight | null = null;
  let scene: Scene | null = null;
  const keyTarget = new Vector3(0, 2, -9);
  const keyDay = { dir: new Vector3(-0.62, 0.55, 0.56).normalize(), color: new Color(0xffd6a8), i: 2.9 };
  const keyDusk = { dir: new Vector3(-0.75, 0.2, 0.62).normalize(), color: new Color(0xff9a66), i: 1.55 };
  const hemiDay = { sky: new Color(0xe4ebf0), ground: new Color(0x7a6a55), i: 0.65 };
  const hemiDusk = { sky: new Color(0x8b90c4), ground: new Color(0x3b3030), i: 0.5 };
  const fogDusk = new Color("#8c87aa");
  const tmpC = new Color();
  const tmpV = new Vector3();
  const tmpC2 = new Vector3();

  let pinS = still ? 1.2 : -1;
  const cam = { tip: 0, zoom: 0, end: 0, travel: 0, cx: 0, cz: 0, dusk: 0, moon: 0 };
  const boxes = {
    plan: bx(-IX, 0, IZ, IX, 3, PROM),
    tipD: bx(-IX, 0, IZ, IX, 40, PROM),
    tipP: bx(-20, 0, -27, 20, 30, PROM),
    endD: bx(-34, WY, -22, 34, 44, PROM),
    endP: bx(-24, WY, -24, 14, 50, PROM + 2),
  };
  const near = new Box3();
  const fitBox = new Box3();
  const lerpBox = (o: Box3, a: Box3, b: Box3, t: number) => {
    o.min.lerpVectors(a.min, b.min, t);
    o.max.lerpVectors(a.max, b.max, t);
    return o;
  };
  const frame = {
    target: new Vector3(0, 2, -9),
    radius: 40,
    yaw: 0,
    pitch: 1.32,
    fov: 30,
    orbit: 0.1,
    // Leaves the soft (masked) top and bottom edges of the frame clear of the subject.
    margin: 0.85,
    live: true,
    fit: (w: number, h: number) => {
      const portrait = w / h < 0.85;
      lerpBox(fitBox, boxes.plan, portrait ? boxes.tipP : boxes.tipD, cam.tip);
      if (cam.zoom > 0.001) {
        const hx = portrait ? 6 : 13;
        const hz = portrait ? 7 : 8;
        near.min.set(cam.cx - hx, 0, cam.cz - hz);
        near.max.set(cam.cx + hx, 6, cam.cz + hz);
        lerpBox(fitBox, fitBox, near, cam.zoom);
      }
      if (cam.end > 0.001) {
        // Narrow portrait screens frame midtown; wider ones (tablets) take in more of the island.
        const hw = mix(19, 31, clamp((w / h - 0.45) / 0.4));
        boxes.endP.min.x = -5 - hw;
        boxes.endP.max.x = -5 + hw;
        lerpBox(fitBox, fitBox, portrait ? boxes.endP : boxes.endD, cam.end);
      }
      return fitBox;
    },
  };

  const update: StageBuild["update"] = (t, dt, _p, _scroll, pin) => {
    if (!scene && root.parent) {
      scene = root.parent as Scene;
      fog = new Fog(ctx.palette.bone.clone(), 140, 330);
      scene.fog = fog;
      scene.traverse((o) => {
        if ((o as DirectionalLight).isDirectionalLight) key = o as DirectionalLight;
        if ((o as HemisphereLight).isHemisphereLight) hemi = o as HemisphereLight;
      });
      if (key) (key as DirectionalLight).target.position.copy(keyTarget);
    }
    // Scroll drives the drawing, the rise, the camera and the light; eased,
    // so a fast flick still reads as a slow build.
    const target = still ? 1.2 : pin;
    pinS += (target - pinS) * (1 - Math.exp(-dt * 3.5));
    const draw = smooth(-0.6, -0.12, pinS);
    const rise = clamp((pinS + 0.1) / 0.55);
    u.uBuild.value = still ? 1.4 : rise * 1.4;
    const { w, h } = ctx.size();
    const portrait = w / h < 0.85;
    cam.tip = smooth(-0.12, 0.45, pinS);
    cam.zoom = still ? 0 : smooth(0.4, 0.62, pinS) * (1 - smooth(0.74, 0.95, pinS));
    cam.travel = smooth(0.42, 0.82, pinS);
    cam.end = smooth(0.72, 1.0, pinS);
    cam.dusk = smooth(0.7, 1.02, pinS);
    cam.moon = smooth(0.78, 1.05, pinS);
    // The waterfront, from the brownstones in the west to the steel yard in the east.
    cam.cx = mix(-19, 31, cam.travel);
    cam.cz = mix(3.5, 5.5, cam.travel);
    let pitch = mix(1.32, portrait ? 0.86 : 0.62, cam.tip) - cam.zoom * (portrait ? 0.24 : 0.2);
    pitch = mix(pitch, portrait ? 0.15 : 0.15, cam.end);
    let yaw = portrait ? mix(Math.PI / 2, 0.32, cam.tip) : mix(0, 0.42, cam.tip);
    yaw += (cam.travel - 0.5) * 0.3 * cam.zoom;
    yaw = mix(yaw, portrait ? 0.22 : 0.46, cam.end);
    frame.pitch = pitch;
    frame.yaw = yaw;

    lineGeo.setDrawRange(0, Math.floor((lineCount * draw) / 2) * 2);
    lineMat.opacity = 0.9 * (1 - smooth(0.55, 1.15, u.uBuild.value));
    lines.visible = lineMat.opacity > 0.01 && draw > 0;

    const life = smooth(1.0, 1.3, u.uBuild.value);
    const labelsOn = smooth(1.2, 1.38, u.uBuild.value) * (1 - smooth(0.72, 0.82, pinS));
    for (const a of anchors) a.on = labelsOn;
    waterMat.opacity = smooth(0.15, 0.9, u.uBuild.value);
    water.visible = waterMat.opacity > 0.005;
    wn.offset.set(t * 0.004, t * 0.0025);

    // ---- the light going: sun lower and warmer, windows and street lamps coming on
    const dk = cam.dusk;
    if (key) {
      const kl = key as DirectionalLight;
      tmpV.lerpVectors(keyDay.dir, keyDusk.dir, dk).normalize();
      kl.position.copy(keyTarget).addScaledVector(tmpV, 104);
      kl.color.lerpColors(keyDay.color, keyDusk.color, dk);
      kl.intensity = mix(keyDay.i, keyDusk.i, dk);
    }
    if (hemi) {
      const hl = hemi as HemisphereLight;
      hl.color.lerpColors(hemiDay.sky, hemiDusk.sky, dk);
      hl.groundColor.lerpColors(hemiDay.ground, hemiDusk.ground, dk);
      hl.intensity = mix(hemiDay.i, hemiDusk.i, dk);
    }
    if (scene) scene.environmentIntensity = mix(0.55, 0.3, dk);
    if (fog) fog.color.lerpColors(ctx.palette.bone, fogDusk, dk);
    const fe = mix(0.22, 1.2, dk * dk);
    brickMat.emissiveIntensity = fe;
    stoneMat.emissiveIntensity = fe;
    ironMat.emissiveIntensity = fe;
    glassMat.emissiveIntensity = mix(0.2, 1.05, dk * dk);
    nightMat.color.setScalar(mix(0.22, 1.25, dk));
    lampGlassMat.color.setRGB(1, 0.94, 0.82).multiplyScalar(mix(0.6, 1.6, dk));
    globeMat.color.setRGB(0.85, 0.95, 0.86).multiplyScalar(mix(0.55, 1.5, dk));
    billMat.emissiveIntensity = mix(0.12, 0.95, dk);
    waterMat.color.lerpColors(waterDay, waterDusk, dk);
    skyU.uOpacity.value = dk;
    sky.visible = dk > 0.002;
    starMat.opacity = smooth(0.55, 1, dk) * 0.75;
    stars.visible = starMat.opacity > 0.01;
    const mo = moonReady ? cam.moon : 0;
    moonU.uOpacity.value = smooth(0, 0.35, mo) * smooth(0.3, 0.9, dk);
    moon.visible = moonU.uOpacity.value > 0.003;
    halo.visible = moon.visible;
    halo.material.opacity = moonU.uOpacity.value * 0.55;

    // Signals.
    if (sigLampMesh) {
      lamps.forEach((l, q) => {
        const s = signal(l.axis, l.i, l.j, t);
        tmpC.set(s === 0 ? 0x22d16a : s === 1 ? 0xffb020 : 0xff3a2a);
        sigLampMesh!.setColorAt(q, tmpC);
      });
      if (sigLampMesh.instanceColor) sigLampMesh.instanceColor.needsUpdate = true;
    }

    // Vehicles: follow the one ahead, stop at red and amber stop lines.
    const step = still ? 0 : dt;
    byLane.forEach((list, li) => {
      const ln = lanes[li];
      const len = ln.s1 - ln.s0;
      const ring = len + 3;
      list.sort((a, b) => a.u - b.u);
      const crosses = ln.road < 0 ? [] : ln.axis === "x" ? AV : ST;
      const stop = ln.axis === "x" ? STOPX : STOPZ;
      list.forEach((v, q) => {
        const lead = list[(q + 1) % list.length];
        let gap = lead.u - v.u;
        if (gap <= 0) gap += ring;
        let room = list.length > 1 ? gap - (lead.len + v.len) / 2 - 0.45 : 99;
        const front = v.u + v.len / 2;
        crosses.forEach((c, ci) => {
          const uc = ln.dir > 0 ? c - stop - ln.s0 : ln.s1 - (c + stop);
          const d = uc - front;
          if (d < -0.15 || d > 8) return;
          const i = ln.axis === "x" ? ci : ln.road;
          const j = ln.axis === "x" ? ln.road : ci;
          const s = signal(ln.axis, i, j, t);
          if (s === 2 || (s === 1 && d > 0.9)) room = Math.min(room, d);
        });
        const want = clamp((room - 0.05) * 1.4, 0, v.vmax);
        v.v = want < v.v ? Math.max(want, v.v - 5 * step) : Math.min(want, v.v + 1.1 * step);
        v.u += v.v * step;
        if (v.u > len + 1.5) v.u -= ring;
        const edge = clamp((Math.min(v.u, len - v.u) + 0.6) / 1.4);
        const sc = edge * life;
        const s = ln.dir > 0 ? ln.s0 + v.u : ln.s1 - v.u;
        const y = ln.y ? ln.y(s) : 0;
        const yaw2 = ln.axis === "x" ? (ln.dir > 0 ? YAW.x1 : YAW.xm) : ln.dir > 0 ? YAW.z1 : YAW.zm;
        if (ln.axis === "x") place(vehMeshes[v.type], v.idx, s, y, ln.at, yaw2, sc);
        else place(vehMeshes[v.type], v.idx, ln.at, y, s, yaw2, sc);
      });
    });
    vehMeshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));

    // Walkers trace their block's pavement.
    walkers.forEach((wk, q) => {
      const b = wk.b;
      const wx = b.x1 - b.x0;
      const wz = b.z1 - b.z0;
      const per = 2 * (wx + wz);
      wk.u = (((wk.u + (wk.dir * wk.sp * step) / per) % 1) + 1) % 1;
      let d = wk.u * per;
      let x: number;
      let z: number;
      let dx: number;
      let dz: number;
      if (d < wx) [x, z, dx, dz] = [b.x0 + d, b.z0, 1, 0];
      else if ((d -= wx) < wz) [x, z, dx, dz] = [b.x1, b.z0 + d, 0, 1];
      else if ((d -= wz) < wx) [x, z, dx, dz] = [b.x1 - d, b.z1, -1, 0];
      else [x, z, dx, dz] = [b.x0, b.z1 - (d - wx), 0, -1];
      const yaw3 = Math.atan2(-dz * wk.dir, dx * wk.dir);
      const bob = Math.abs(Math.sin(wk.ph + t * wk.sp * 18)) * 0.022;
      place(bodies, q, x, KERB + bob, z, yaw3, life);
      place(heads, q, x, KERB + bob, z, yaw3, life);
    });
    // Crossers wait at the kerb and cross while the road they cross is held at red.
    crossers.forEach((c, q0) => {
      const q = walkers.length + q0;
      const ph = phase(c.i, c.j, t);
      if (c.t < 0 && !still) {
        const ok = c.over === "x" ? ph > 6.8 && ph < 8.4 : ph > 0.2 && ph < 1.4;
        if (ok) c.t = 0;
      }
      let f = 0;
      if (c.t >= 0) {
        c.t += step / 5.0;
        f = Math.min(1, c.t);
        if (c.t >= 1) {
          c.t = -1;
          c.back = !c.back;
          f = 0;
        }
      }
      const a = c.back ? f : 1 - f;
      const x = mix(c.x1, c.x0, a);
      const z = mix(c.z1, c.z0, a);
      const dirx = (c.x1 - c.x0) * (c.back ? -1 : 1);
      const dirz = (c.z1 - c.z0) * (c.back ? -1 : 1);
      const yaw4 = Math.atan2(-dirz, dirx);
      const walking = c.t >= 0;
      const bob = walking ? Math.abs(Math.sin(t * 9 + q)) * 0.022 : 0;
      const y = walking ? bob : KERB;
      place(bodies, q, x, y, z, yaw4, life);
      place(heads, q, x, y, z, yaw4, life);
    });
    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;

    // Birds: each flock crosses now and then, wings beating.
    let bi = 0;
    for (const fl of flocks) {
      const ft = t - fl.start;
      if (ft > fl.dur) {
        fl.start = t + 8 + r() * 9;
        fl.z0 = mix(fl.lowZ[0], fl.lowZ[1], r());
        fl.z1 = fl.z0 + (r() - 0.5) * 10;
        fl.h = mix(fl.lowH[0], fl.lowH[1], r());
      }
      const fp = ft / fl.dur;
      for (let q = 0; q < fl.n; q++, bi++) {
        if (fp < 0 || fp > 1 || still || life < 1) {
          place(birds, bi, 0, -50, 0, 0, 0);
          continue;
        }
        const row = Math.ceil(q / 2);
        const side = q % 2 ? 1 : -1;
        const sgn = Math.sign(fl.x1 - fl.x0);
        const x = mix(fl.x0, fl.x1, fp) - sgn * row * 0.9;
        const z = mix(fl.z0, fl.z1, fp) + side * row * 0.7;
        const flap = Math.sin(t * 11 + q * 1.3);
        const yaw5 = Math.atan2(-(fl.z1 - fl.z0), fl.x1 - fl.x0);
        place(birds, bi, x, fl.h + Math.sin(t * 0.8 + q) * 0.3 + row * 0.1, z, yaw5, 1, flap * 1.2);
      }
    }
    birds.instanceMatrix.needsUpdate = true;

    // The gantry trolley carries a coil across the yard and back, with pauses.
    trolley.visible = life > 0.99;
    if (trolley.visible) {
      const cyc = (t % 24) / 24;
      const seg = cyc < 0.15 ? 0 : cyc < 0.5 ? (cyc - 0.15) / 0.35 : cyc < 0.65 ? 1 : 1 - (cyc - 0.65) / 0.35;
      const e = seg * seg * (3 - 2 * seg);
      trolley.position.x = mix(YARD.x0, YARD.x1, e);
      const drop = 1.9;
      cable.scale.y = drop;
      cable.position.y = -0.15 - drop / 2;
      hookCoil.position.y = -0.15 - drop - 0.3;
    }
    // The tower crane slews slowly, its trolley running out and back, a load of steel on the hook.
    const cu = smooth(CRANE.d + 0.22, CRANE.d + 0.36, u.uBuild.value);
    jib.visible = cu > 0.01;
    if (jib.visible) {
      jib.scale.set(1, cu, 1);
      jib.rotation.y = 0.9 + Math.sin(t * 0.06) * 1.1;
      const tx = 3.2 + 3.4 * (0.5 + 0.5 * Math.sin(t * 0.11));
      const drop = 3.5 + 2.5 * (0.5 + 0.5 * Math.sin(t * 0.07 + 1));
      crTrolley.position.x = tx;
      crLine.position.set(tx, 0.42 - drop / 2, 0);
      crLine.scale.y = drop;
      crLoad.position.set(tx, 0.42 - drop - 0.1, 0);
    }
    const bu = smooth(BILL.d + 0.22, BILL.d + 0.34, u.uBuild.value);
    bill.visible = bu > 0.01;
    bill.scale.set(1, Math.max(0.001, bu), 1);

    // Boats.
    const bl = smooth(0.2, 0.9, u.uBuild.value);
    ferryM.visible = tugM.visible = bl > 0.01;
    ferryWake.visible = tugWake.visible = ferryM.visible;
    if (ferryM.visible) {
      const fx = ((((t + 40) / 150) % 1) + 1) % 1;
      const xF = mix(-150, 150, fx);
      const bob = Math.sin(t * 1.3) * 0.03;
      ferryM.position.set(xF, WY + 0.12 + bob, 30);
      ferryM.rotation.set(Math.sin(t * 0.9) * 0.012, 0, 0);
      ferryM.scale.setScalar(bl);
      ferryWake.position.set(xF - 4.2, WY + 0.02, 30);
      ferryWake.scale.set(4.0, 1, 0.9);
      const tx = mix(70, -70, ((t / 220) % 1 + 1) % 1);
      tugM.position.set(tx, WY + 0.1 + Math.sin(t * 1.7) * 0.025, 20.5);
      tugM.rotation.y = Math.PI;
      tugM.scale.setScalar(bl);
      tugWake.position.set(tx + 1.6, WY + 0.02, 20.5);
      tugWake.scale.set(1.6, 1, 0.5);
      wakeMat.opacity = 0.4 * bl;
    }
  };

  // Keeps the sky on the camera and the Moon in its place on it, and the haze matched to the view.
  const back = new Vector3();
  const right = new Vector3();
  const upV = new Vector3();
  const Y = new Vector3(0, 1, 0);
  const beforeRender = (camera: PerspectiveCamera) => {
    const far = camera.far;
    if (fog) {
      // Haze from just behind the subject: the island stays clear, the far banks recede.
      fitBox.getCenter(tmpC2);
      const d = camera.position.distanceTo(tmpC2);
      fog.near = d + 16;
      fog.far = Math.min(far * 0.98, d + 210);
    }
    if (sky.visible) {
      sky.position.copy(camera.position);
      sky.scale.setScalar(far * 0.94);
      stars.position.copy(camera.position);
      stars.scale.setScalar(far * 0.93);
    }
    if (moon.visible) {
      // From the base framing (not the pointer's orbit), so the Moon holds its place in the world.
      const p = frame.pitch;
      const y = frame.yaw;
      back.set(Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y));
      right.crossVectors(Y, back).normalize();
      upV.crossVectors(back, right);
      const tv = Math.tan(((camera.fov / 2) * Math.PI) / 180);
      const th = tv * camera.aspect;
      const portrait = camera.aspect < 0.85;
      const sx = (portrait ? 0.32 : 0.5) * th;
      const sy = mix(-0.12, portrait ? 0.5 : 0.58, cam.moon) * tv;
      tmpV.copy(back).negate().addScaledVector(right, sx).addScaledVector(upV, sy).normalize();
      const D = far * 0.8;
      const ang = Math.min(0.03, th * 0.13);
      moon.position.copy(camera.position).addScaledVector(tmpV, D);
      moon.scale.setScalar(D * Math.tan(ang));
      moon.rotation.set(0, Math.atan2(tmpV.z, -tmpV.x), 0.12);
      halo.position.copy(camera.position).addScaledVector(tmpV, D * 1.01);
      halo.scale.setScalar(D * Math.tan(ang) * 7.5);
      moonU.uTint.value.setRGB(1.0, mix(0.86, 0.95, cam.moon), mix(0.72, 0.88, cam.moon));
    }
  };

  return {
    root,
    env: "factory_yard",
    envIntensity: 0.55,
    exposure: 1.0,
    frame,
    key: { dir: keyDay.dir.clone(), intensity: keyDay.i, color: 0xffd6a8, box: 54 },
    hemi: { sky: 0xe4ebf0, ground: 0x7a6a55, intensity: 0.65 },
    update,
    beforeRender,
    anchors,
    dispose() {
      if (scene && fog) scene.fog = null;
    },
  };
}
