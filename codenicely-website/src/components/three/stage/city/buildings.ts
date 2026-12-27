/**
 * The city's building types, each a small procedural model drawn into the
 * shared merged batches (one draw call per material for the whole city):
 *
 *   prewar       brick apartment house on a limestone base, cornice, rooftop
 *                water tower, fire escapes on its street face
 *   brownstones  a terrace of row houses with stoops and Italianate cornices
 *   castIron     a loft building with tall windows over shopfronts and awnings
 *   deco         an Art Deco skyscraper rising in setbacks to a crown and spire
 *   glassTower   a curtain-wall tower on a stone podium, plain or chamfered
 *   wedge        a narrow triangular building where two streets meet
 *   bank         a classical banking hall: steps, columns, pediment
 *   loft         a brick workshop with a sawtooth roof
 *   shed         a corrugated pier shed or warehouse with dock doors
 *   skeleton     a tower under construction: slabs, columns, part-clad
 *
 * Proportions follow the city's scale: one unit is about four metres, a
 * storey 0.75. Facades take world-scaled UVs, so a window is the same size
 * on every building; the vertex colour tints the texture (brick colour,
 * stone, painted iron).
 */
import { Color, Vector3 } from "three";
import { Bag, Batch, type Rng } from "./kit";

export const F = 0.75;
/** Lot surface height (the pavement kerb is a little lower). */
export const G = 0.09;

export const hex = (h: string) => new Color(h);
export const ri = (r: Rng, n: number) => Math.floor(r() * n) % n;
export const pickc = (r: Rng, a: Color[]) => a[Math.floor(r() * a.length) % a.length];

export const BRICK = ["#9c4a35", "#a8573c", "#8e3f2f", "#b46a4a", "#bf8a5f", "#7d3b2c", "#b99a7a", "#cfae88", "#a0634a"].map(hex);
export const STONE = ["#ece5d6", "#e0d6c2", "#f1ebde", "#d9cdb5", "#cdbfa4"].map(hex);
export const BROWN = ["#6d4633", "#7a5038", "#5e3c2c", "#83563d"].map(hex);
export const IRON = ["#efe9dc", "#e4dbc7", "#d3cab8", "#bcc6c3", "#dcd3c2", "#9aa79a", "#c9b9a0"].map(hex);
export const GLASS = ["#c4d3dc", "#b9c9d3", "#d0dadf", "#a9bccb", "#a7bcbd", "#c9cfd6", "#b3c0c9"].map(hex);
export const AWNING = ["#2f5f4a", "#8b2a22", "#1f3f6e", "#c58a1e", "#3b3b3b", "#6a2f4a", "#2c6f7a"].map(hex);

const ROOF = hex("#b9b3a8");
const ROOF_DARK = hex("#86817a");
const IRONWORK = hex("#24211f");
const TAR = hex("#5b5752");
const SHOPGLASS = hex("#2d3338");

export type Bags = Record<
  | "wtower"
  | "ac"
  | "cool"
  | "trunk"
  | "canopy"
  | "coil"
  | "box"
  | "pcar"
  | "ptaxi"
  | "pvan"
  | "ptruck"
  | "pbus"
  | "lamp"
  | "lampGlass"
  | "sigPole"
  | "sigLamp"
  | "mark"
  | "markY"
  | "bench"
  | "hydrant"
  | "basket"
  | "bikes"
  | "guard"
  | "subway"
  | "globe"
  | "cart"
  | "piling"
  | "rock",
  Bag
>;

export type K = {
  r: Rng;
  /** The rise delay for whatever is being built now. */
  d: number;
  brick: Batch;
  stone: Batch;
  iron: Batch;
  glass: Batch;
  pln: Batch;
  cor: Batch;
  wat: Batch;
  glow: Batch;
  /** Lit only after dark (shop windows, crown floodlights, signs). */
  night: Batch;
  flat: Batch;
  pave: Batch;
  bag: Bags;
  plan: (x0: number, z0: number, x1: number, z1: number) => void;
  planPoly: (pts: [number, number][]) => void;
};

export type Face = "+x" | "-x" | "+z" | "-z";

const box = (b: Batch, k: K, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: Color, extra: Partial<Parameters<Batch["box"]>[6]> = {}) =>
  b.box(x0, y0, z0, x1, y1, z1, { color, delay: k.d, base: G, ...extra });

/** A facade box (walls only) in one of the textured batches. */
function walls(b: Batch, k: K, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: Color, mod: [number, number] = [0.62, F]) {
  b.box(x0, y0, z0, x1, y1, z1, { color, delay: k.d, base: G, module: mod, cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
}

/** Flat roof with a parapet, and its clutter. */
export function roof(k: K, x0: number, z0: number, x1: number, z1: number, y: number, o: { col?: Color; tanks?: number; ac?: number; cool?: number } = {}) {
  const col = o.col ?? ROOF;
  box(k.pln, k, x0 - 0.04, y, z0 - 0.04, x1 + 0.04, y + 0.1, z1 + 0.04, col);
  const t = 0.06;
  const h = y + 0.26;
  const pc = col.clone().multiplyScalar(1.06);
  box(k.pln, k, x0 - 0.04, y + 0.1, z0 - 0.04, x1 + 0.04, h, z0 - 0.04 + t, pc);
  box(k.pln, k, x0 - 0.04, y + 0.1, z1 + 0.04 - t, x1 + 0.04, h, z1 + 0.04, pc);
  box(k.pln, k, x0 - 0.04, y + 0.1, z0 - 0.04, x0 - 0.04 + t, h, z1 + 0.04, pc);
  box(k.pln, k, x1 + 0.04 - t, y + 0.1, z0 - 0.04, x1 + 0.04, h, z1 + 0.04, pc);
  const w = x1 - x0;
  const d = z1 - z0;
  const at = () => [x0 + 0.4 + k.r() * Math.max(0.01, w - 0.8), z0 + 0.4 + k.r() * Math.max(0.01, d - 0.8)] as const;
  // the bulkhead over the stair
  if (w > 1.8 && d > 1.8) {
    const [mx, mz] = at();
    box(k.pln, k, mx - 0.3, y + 0.1, mz - 0.25, mx + 0.3, y + 0.62, mz + 0.25, hex("#cfc6b6"));
    box(k.pln, k, mx - 0.34, y + 0.62, mz - 0.29, mx + 0.34, y + 0.67, mz + 0.29, ROOF_DARK);
  }
  for (let i = 0; i < (o.tanks ?? 0); i++) {
    const [x, z] = at();
    k.bag.wtower.add(x, y + 0.1, z, { s: 0.85 + k.r() * 0.35, yaw: k.r() * 6, d: k.d + 0.04 });
  }
  for (let i = 0; i < (o.ac ?? 0); i++) {
    const [x, z] = at();
    k.bag.ac.add(x, y + 0.1, z, { s: [0.32, 0.18, 0.26], yaw: k.r() < 0.5 ? 0 : Math.PI / 2, d: k.d + 0.04 });
  }
  for (let i = 0; i < (o.cool ?? 0); i++) {
    const [x, z] = at();
    k.bag.cool.add(x, y + 0.1, z, { s: 0.9 + k.r() * 0.4, d: k.d + 0.04 });
  }
}

/** Maps (along, out, y) on a face to world coordinates. */
function faceFrame(face: Face, x0: number, z0: number, x1: number, z1: number) {
  switch (face) {
    case "+z":
      return { a0: x0, a1: x1, P: (a: number, o: number, y: number) => new Vector3(a, y, z1 + o), along: new Vector3(1, 0, 0), out: new Vector3(0, 0, 1) };
    case "-z":
      return { a0: x0, a1: x1, P: (a: number, o: number, y: number) => new Vector3(a, y, z0 - o), along: new Vector3(1, 0, 0), out: new Vector3(0, 0, -1) };
    case "+x":
      return { a0: z0, a1: z1, P: (a: number, o: number, y: number) => new Vector3(x1 + o, y, a), along: new Vector3(0, 0, 1), out: new Vector3(1, 0, 0) };
    default:
      return { a0: z0, a1: z1, P: (a: number, o: number, y: number) => new Vector3(x0 - o, y, a), along: new Vector3(0, 0, 1), out: new Vector3(-1, 0, 0) };
  }
}

/** An axis-aligned box given by two corners in (along, out, y) face coordinates. */
function faceBox(b: Batch, k: K, f: ReturnType<typeof faceFrame>, a0: number, o0: number, y0: number, a1: number, o1: number, y1: number, color: Color) {
  const p = f.P(a0, o0, y0);
  const q = f.P(a1, o1, y1);
  box(b, k, Math.min(p.x, q.x), y0, Math.min(p.z, q.z), Math.max(p.x, q.x), y1, Math.max(p.z, q.z), color);
}

/** Black iron fire escapes on a street face: platforms, railings, and the zig-zag stairs between them. */
export function fireEscape(k: K, face: Face, x0: number, z0: number, x1: number, z1: number, floors: number, bays = 1) {
  const f = faceFrame(face, x0, z0, x1, z1);
  const span = f.a1 - f.a0;
  const pw = 1.1;
  for (let b = 0; b < bays; b++) {
    const c = f.a0 + (span * (b + 0.5)) / bays;
    for (let fl = 1; fl < floors; fl++) {
      const y = G + fl * F + 0.02;
      faceBox(k.pln, k, f, c - pw / 2, 0, y - 0.03, c + pw / 2, 0.24, y, IRONWORK);
      faceBox(k.pln, k, f, c - pw / 2, 0.22, y + 0.2, c + pw / 2, 0.24, y + 0.23, IRONWORK);
      faceBox(k.pln, k, f, c - pw / 2, 0.22, y, c - pw / 2 + 0.02, 0.24, y + 0.23, IRONWORK);
      faceBox(k.pln, k, f, c + pw / 2 - 0.02, 0.22, y, c + pw / 2, 0.24, y + 0.23, IRONWORK);
      if (fl < floors - 1) {
        const dir = fl % 2 ? 1 : -1;
        const a = f.P(c - dir * 0.42, 0.04, y);
        const bb = f.P(c + dir * 0.3, 0.04, y + F);
        k.pln.slab(a, bb, f.out.clone().multiplyScalar(0.16), new Vector3(0, 0.02, 0), { color: IRONWORK, delay: k.d, base: G });
      }
    }
  }
}

/** A cornice: a projecting moulded band (two stacked boxes) round the top of a block. */
function cornice(k: K, x0: number, z0: number, x1: number, z1: number, y: number, col: Color, o = 0.14) {
  box(k.pln, k, x0 - o * 0.5, y - 0.1, z0 - o * 0.5, x1 + o * 0.5, y, z1 + o * 0.5, col.clone().multiplyScalar(0.92));
  box(k.pln, k, x0 - o, y, z0 - o, x1 + o, y + 0.12, z1 + o, col);
}

/** A pre-war apartment house. Returns the roof height. */
export function prewar(
  k: K,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  floors: number,
  o: { brick?: Color; stone?: Color; fe?: Face[]; tanks?: number; setback?: boolean } = {},
) {
  k.plan(x0, z0, x1, z1);
  const brick = o.brick ?? pickc(k.r, BRICK);
  const stone = o.stone ?? pickc(k.r, STONE);
  const base = Math.min(2, Math.max(1, Math.floor(floors / 5)));
  const yb = G + base * F;
  const top = G + floors * F;
  walls(k.stone, k, x0, G, z0, x1, yb, z1, stone, [0.66, F]);
  box(k.pln, k, x0 - 0.05, yb - 0.04, z0 - 0.05, x1 + 0.05, yb + 0.04, z1 + 0.05, stone);
  walls(k.brick, k, x0, yb, z0, x1, top, z1, brick);
  cornice(k, x0, z0, x1, z1, top, stone);
  for (const face of o.fe ?? []) fireEscape(k, face, x0, z0, x1, z1, floors, (face === "+z" || face === "-z" ? x1 - x0 : z1 - z0) > 4.5 ? 2 : 1);
  let ry = top + 0.12;
  if (o.setback && floors > 9 && x1 - x0 > 2.6 && z1 - z0 > 2.6) {
    const i = 0.6;
    walls(k.brick, k, x0 + i, ry, z0 + i, x1 - i, ry + 1.5 * F, z1 - i, brick.clone().multiplyScalar(0.94));
    roof(k, x0, z0, x1, z1, ry - 0.1, { ac: 1 });
    ry += 1.5 * F;
    roof(k, x0 + i, z0 + i, x1 - i, z1 - i, ry, { tanks: o.tanks ?? 1 });
  } else roof(k, x0, z0, x1, z1, ry, { tanks: o.tanks ?? 1 + ri(k.r, 2), ac: ri(k.r, 3) });
  return ry + 1.3;
}

/** A terrace of brownstones along the +z (or -z) side of a lot, each with its stoop. */
export function brownstones(k: K, x0: number, x1: number, zb: number, zf: number, n: number, front: "+z" | "-z" = "+z") {
  const w = (x1 - x0) / n;
  const s = front === "+z" ? 1 : -1;
  const zFace = front === "+z" ? zf : zb;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w + 0.02;
    const b = x0 + (i + 1) * w - 0.02;
    const fl = 4 + (k.r() < 0.3 ? 1 : 0);
    const col = k.r() < 0.72 ? pickc(k.r, BROWN) : pickc(k.r, BRICK);
    k.plan(a, zb, b, zf);
    const top = G + fl * F + 0.2;
    walls(k.iron, k, a, G, zb, b, top, zf, col, [0.55, F]);
    // the raised parlour floor: a rusticated basement band
    box(k.pln, k, a - 0.01, G, Math.min(zFace, zFace + s * 0.01), b + 0.01, G + 0.42, Math.max(zFace, zFace + s * 0.01), col.clone().multiplyScalar(0.8));
    // Italianate cornice, dark
    box(k.pln, k, a - 0.02, top - 0.05, zb - 0.1, b + 0.02, top + 0.12, zf + 0.1, hex("#2f2925"));
    roof(k, a, zb, b, zf, top + 0.12, { col: TAR, ac: k.r() < 0.4 ? 1 : 0 });
    // the stoop: steps up to the door, a landing, iron railings
    const cx = a + w * (i % 2 ? 0.72 : 0.28);
    const z0s = zFace;
    const z1s = zFace + s * 0.62;
    k.pln.prism(
      [
        [Math.min(z0s, z1s), G],
        [Math.max(z0s, z1s), G],
        [s > 0 ? z0s : z0s, G + 0.42],
      ].map(([zz, yy]) => [zz, yy]) as [number, number][],
      cx - 0.17,
      cx + 0.17,
      { color: col.clone().multiplyScalar(0.85), delay: k.d, base: G, axis: "x" },
    );
    box(k.pln, k, cx - 0.19, G + 0.4, Math.min(zFace, zFace + s * 0.2), cx + 0.19, G + 0.44, Math.max(zFace, zFace + s * 0.2), col.clone().multiplyScalar(0.85));
    for (const e of [-0.19, 0.17])
      k.pln.slab(new Vector3(cx + e, G + 0.52, zFace + s * 0.05), new Vector3(cx + e, G + 0.12, z1s), new Vector3(0.02, 0, 0), new Vector3(0, 0.03, 0), { color: IRONWORK, delay: k.d, base: G });
    // the door, dark wood
    box(k.pln, k, cx - 0.12, G + 0.44, Math.min(zFace, zFace + s * 0.012), cx + 0.12, G + 0.98, Math.max(zFace, zFace + s * 0.012), hex("#3b2a20"));
  }
}

/** A cast-iron loft building with shops below. `face` is its street front. */
export function castIron(k: K, x0: number, z0: number, x1: number, z1: number, floors: number, o: { tint?: Color; face?: Face; fe?: boolean; sign?: Color } = {}) {
  k.plan(x0, z0, x1, z1);
  const tint = o.tint ?? pickc(k.r, IRON);
  const face = o.face ?? "+z";
  const top = G + floors * F + 0.15;
  const gf = G + 0.95;
  walls(k.iron, k, x0, gf, z0, x1, top, z1, tint, [0.7, F]);
  // ground floor: piers with shop glass between, an awning and a sign over each shop
  const f = faceFrame(face, x0, z0, x1, z1);
  const span = f.a1 - f.a0;
  const shops = Math.max(1, Math.round(span / 2.2));
  const sw = span / shops;
  box(k.pln, k, x0 + 0.02, G, z0 + 0.02, x1 - 0.02, gf, z1 - 0.02, tint.clone().multiplyScalar(0.78));
  for (let i = 0; i < shops; i++) {
    const a = f.a0 + i * sw;
    faceBox(k.pln, k, f, a + 0.1, -0.01, G + 0.02, a + sw - 0.1, 0.012, gf - 0.12, SHOPGLASS);
    faceBox(k.night, k, f, a + 0.14, 0.013, G + 0.06, a + sw - 0.14, 0.016, gf - 0.18, hex("#ffcf8a"));
    const aw = pickc(k.r, AWNING);
    const p0 = f.P(a + 0.08, 0, gf - 0.06);
    const p1 = f.P(a + sw - 0.08, 0, gf - 0.06);
    const out = f.out.clone().multiplyScalar(0.42);
    k.pln.slab(p0.clone().add(new Vector3(0, 0.0, 0)), p1, out.clone().add(new Vector3(0, -0.2, 0)), new Vector3(0, 0.02, 0), { color: aw, delay: k.d, base: G });
    if (o.sign || k.r() < 0.5) faceBox(k.night, k, f, a + sw * 0.2, 0.0, gf + 0.02, a + sw * 0.8, 0.04, gf + 0.16, o.sign ?? hex("#f3e7c9"));
  }
  if (o.fe !== false) fireEscape(k, face, x0, z0, x1, z1, floors, span > 4.5 ? 2 : 1);
  cornice(k, x0, z0, x1, z1, top, tint.clone().multiplyScalar(0.95), 0.18);
  roof(k, x0, z0, x1, z1, top + 0.12, { tanks: k.r() < 0.6 ? 1 : 0, ac: 1 + ri(k.r, 2) });
  return top + 1.2;
}

/** An Art Deco skyscraper in setbacks, with a stepped crown and a spire. Returns the height of the crown. */
export function deco(k: K, cx: number, cz: number, w: number, d: number, floors: number, o: { tint?: Color; spire?: number; lit?: Color } = {}) {
  const tint = o.tint ?? pickc(k.r, STONE);
  k.plan(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2);
  const tiers = [
    { f: Math.min(8, Math.round(floors * 0.18)), i: 0 },
    { f: Math.round(floors * 0.64), i: 0.55 },
    { f: Math.round(floors * 0.82), i: 1.0 },
    { f: Math.round(floors * 0.93), i: 1.4 },
  ];
  let y = G;
  let lastI = 0;
  for (const t of tiers) {
    const y1 = G + t.f * F;
    const hw = w / 2 - t.i;
    const hd = d / 2 - t.i;
    if (hw < 0.4 || hd < 0.4) break;
    walls(k.stone, k, cx - hw, y, cz - hd, cx + hw, y1, cz + hd, tint, [0.62, F]);
    // the setback ledge, with a floodlit band under it
    box(k.pln, k, cx - hw - 0.04, y1, cz - hd - 0.04, cx + hw + 0.04, y1 + 0.1, cz + hd + 0.04, tint.clone().multiplyScalar(0.96));
    if (t.i > 0.5) box(k.night, k, cx - hw - 0.01, y1 - 0.5, cz - hd - 0.01, cx + hw + 0.01, y1 - 0.42, cz + hd + 0.01, o.lit ?? hex("#ffe2b0"), { top: false });
    y = y1 + 0.1;
    lastI = t.i;
  }
  // stepped crown: three diminishing drums, each a floor and a half
  let cw = w / 2 - lastI - 0.25;
  let cd = d / 2 - lastI - 0.25;
  for (let s = 0; s < 3 && cw > 0.2 && cd > 0.2; s++) {
    const y1 = y + F * 1.4;
    walls(k.stone, k, cx - cw, y, cz - cd, cx + cw, y1, cz + cd, tint.clone().multiplyScalar(1.02), [0.4, F * 0.7]);
    box(k.night, k, cx - cw - 0.01, y1 - 0.3, cz - cd - 0.01, cx + cw + 0.01, y1 - 0.22, cz + cd + 0.01, o.lit ?? hex("#ffe2b0"), { top: false });
    box(k.pln, k, cx - cw - 0.03, y1, cz - cd - 0.03, cx + cw + 0.03, y1 + 0.08, cz + cd + 0.03, tint);
    y = y1 + 0.08;
    cw -= 0.28;
    cd -= 0.28;
  }
  const sp = o.spire ?? 0;
  if (sp > 0) {
    // a tapering spire in three sections, a red light at the tip
    let sw = 0.22;
    let sy = y;
    for (const part of [0.45, 0.35, 0.2]) {
      box(k.pln, k, cx - sw, sy, cz - sw, cx + sw, sy + sp * part, cz + sw, hex("#cfd3d6"));
      sy += sp * part;
      sw *= 0.55;
    }
    box(k.glow, k, cx - 0.05, sy, cz - 0.05, cx + 0.05, sy + 0.12, cz + 0.05, hex("#ff4a36"));
    return sy + 0.12;
  }
  return y;
}

/** A glass tower on a stone podium; chamfered corners, a sloping or screened crown. */
export function glassTower(
  k: K,
  cx: number,
  cz: number,
  w: number,
  d: number,
  floors: number,
  o: { tint?: Color; chamfer?: number; podium?: number; crown?: "slant" | "screen" | "step"; antenna?: boolean } = {},
) {
  const tint = o.tint ?? pickc(k.r, GLASS);
  const pod = o.podium ?? 3;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const z0 = cz - d / 2;
  const z1 = cz + d / 2;
  k.plan(x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3);
  const yp = G + pod * F;
  walls(k.stone, k, x0 - 0.3, G, z0 - 0.3, x1 + 0.3, yp, z1 + 0.3, hex("#d9d4cb"), [0.9, F]);
  box(k.pln, k, x0 - 0.34, yp, z0 - 0.34, x1 + 0.34, yp + 0.1, z1 + 0.34, hex("#cfcac0"));
  box(k.night, k, x0 - 0.31, G + 0.05, z0 - 0.31, x1 + 0.31, G + 0.6, z1 + 0.31, hex("#ffe9c4"), { top: false });
  const top = G + floors * F;
  const c = o.chamfer ?? 0;
  const mod: [number, number] = [0.66, F];
  if (c > 0) {
    const poly: [number, number][] = [
      [x0 + c, z0],
      [x1 - c, z0],
      [x1, z0 + c],
      [x1, z1 - c],
      [x1 - c, z1],
      [x0 + c, z1],
      [x0, z1 - c],
      [x0, z0 + c],
    ];
    k.glass.extrude(poly, yp + 0.1, top, { color: tint, delay: k.d, base: G, module: mod, cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
    k.pln.extrude(poly, top, top + 0.15, { color: hex("#d8d6d0"), delay: k.d, base: G });
  } else {
    k.glass.box(x0, yp + 0.1, z0, x1, top, z1, { color: tint, delay: k.d, base: G, module: mod, cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
    box(k.pln, k, x0 - 0.03, top, z0 - 0.03, x1 + 0.03, top + 0.15, z1 + 0.03, hex("#d8d6d0"));
  }
  let y = top + 0.15;
  const crown = o.crown ?? "screen";
  if (crown === "slant") {
    const rise = Math.min(4, (z1 - z0) * 0.8);
    k.glass.prism(
      [
        [z0 + 0.05, y],
        [z1 - 0.05, y],
        [z1 - 0.05, y + rise],
      ],
      x0 + 0.05,
      x1 - 0.05,
      { color: tint.clone().multiplyScalar(1.05), delay: k.d, base: G, axis: "x" },
    );
    y += rise;
  } else if (crown === "step") {
    for (let s = 1; s <= 2; s++) {
      const i = s * 0.45;
      k.glass.box(x0 + i, y, z0 + i, x1 - i, y + F * 2, z1 - i, { color: tint, delay: k.d, base: G, module: mod, cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
      box(k.pln, k, x0 + i - 0.03, y + F * 2, z0 + i - 0.03, x1 - i + 0.03, y + F * 2 + 0.12, z1 - i + 0.03, hex("#d8d6d0"));
      y += F * 2 + 0.12;
    }
  } else {
    // mechanical floors behind a louvred screen
    const i = 0.35;
    box(k.pln, k, x0 + i, y, z0 + i, x1 - i, y + 1.0, z1 - i, hex("#5c6066"));
    k.bag.cool.add(cx - 0.5, y + 1.0, cz, { s: 1.1, d: k.d });
    k.bag.cool.add(cx + 0.5, y + 1.0, cz, { s: 1.1, d: k.d });
    y += 1.0;
  }
  if (o.antenna) {
    box(k.pln, k, cx - 0.04, y, cz - 0.04, cx + 0.04, y + 3.2, cz + 0.04, hex("#9a9ea3"));
    box(k.glow, k, cx - 0.06, y + 3.2, cz - 0.06, cx + 0.06, y + 3.32, cz + 0.06, hex("#ff4a36"));
    y += 3.3;
  }
  return y;
}

/** A narrow wedge where two streets meet at an acute angle. `pts` is its footprint (convex). */
export function wedge(k: K, pts: [number, number][], floors: number, tint = hex("#e6d9c2")) {
  k.planPoly(pts);
  const top = G + floors * F;
  const base = G + 2 * F;
  k.stone.extrude(pts, G, base, { color: tint.clone().multiplyScalar(0.95), delay: k.d, base: G, module: [0.62, F], cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
  k.brick.extrude(pts, base, top, { color: tint, delay: k.d, base: G, module: [0.55, F], cell: [ri(k.r, 8), ri(k.r, 8)], atlas: 8, top: false });
  // a heavy cornice: the footprint pushed out a little
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const grow = (s: number) => pts.map(([x, z]) => [cx + (x - cx) * s, cz + (z - cz) * s] as [number, number]);
  k.pln.extrude(grow(1.04), top, top + 0.2, { color: tint.clone().multiplyScalar(0.92), delay: k.d, base: G });
  k.pln.extrude(grow(1.0), top + 0.2, top + 0.35, { color: ROOF, delay: k.d, base: G });
  return top + 1.2;
}

/** A classical banking hall: a podium of steps, a colonnade, a pediment. */
export function bank(k: K, x0: number, z0: number, x1: number, z1: number) {
  k.plan(x0, z0, x1, z1);
  const stone = hex("#efe8da");
  // steps
  for (let s = 0; s < 3; s++) box(k.pln, k, x0 - 0.3 + s * 0.1, G + s * 0.07, z1 - 0.9 + s * 0.12, x1 + 0.3 - s * 0.1, G + (s + 1) * 0.07, z1 + 0.5 - s * 0.12, hex("#e7e0d2"));
  const yb = G + 0.21;
  walls(k.stone, k, x0, yb, z0, x1, yb + 3 * F, z1 - 0.8, stone, [0.9, F * 1.5]);
  const n = Math.max(6, Math.round((x1 - x0) / 0.9));
  for (let i = 0; i < n; i++) {
    const cx = x0 + 0.25 + i * ((x1 - x0 - 0.5) / (n - 1));
    box(k.pln, k, cx - 0.1, yb, z1 - 0.5, cx + 0.1, yb + 3 * F - 0.12, z1 - 0.3, hex("#f4efe4"));
    box(k.pln, k, cx - 0.14, yb + 3 * F - 0.16, z1 - 0.54, cx + 0.14, yb + 3 * F - 0.08, z1 - 0.26, hex("#e9e2d5"));
  }
  const ye = yb + 3 * F;
  box(k.pln, k, x0 - 0.1, ye - 0.08, z0 - 0.05, x1 + 0.1, ye + 0.22, z1 - 0.2, stone);
  k.pln.prism(
    [
      [x0 - 0.05, ye + 0.22],
      [x1 + 0.05, ye + 0.22],
      [(x0 + x1) / 2, ye + 0.22 + (x1 - x0) * 0.14],
    ],
    z1 - 0.9,
    z1 - 0.2,
    { color: stone, delay: k.d, base: G, axis: "z" },
  );
  box(k.pln, k, x0 - 0.05, ye + 0.22, z0, x1 + 0.05, ye + 0.32, z1 - 0.9, ROOF);
  box(k.night, k, x0 + 0.2, yb + 0.1, z1 - 0.81, x1 - 0.2, yb + 1.4, z1 - 0.79, hex("#ffd59a"), { top: false });
  return ye + (x1 - x0) * 0.14 + 1.2;
}

/** A brick workshop with a sawtooth roof of north lights (teeth along x). */
export function loft(k: K, x0: number, z0: number, x1: number, z1: number, h: number, teeth: number, col = hex("#8f4a36")) {
  k.plan(x0, z0, x1, z1);
  walls(k.brick, k, x0, G, z0, x1, G + h, z1, col, [0.75, h / 2]);
  const y = G + h;
  box(k.pln, k, x0 - 0.04, y - 0.06, z0 - 0.04, x1 + 0.04, y, z1 + 0.04, hex("#c9bfae"));
  const tw = (x1 - x0) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = x0 + i * tw;
    k.pln.prism(
      [
        [a0, y],
        [a0 + tw, y],
        [a0 + tw, y + tw * 0.45],
      ],
      z0 + 0.05,
      z1 - 0.05,
      { color: hex("#8e8a84"), delay: k.d, base: G, axis: "z" },
    );
    box(k.glow, k, a0 + tw - 0.02, y + 0.03, z0 + 0.05, a0 + tw + 0.005, y + tw * 0.42, z1 - 0.05, hex("#9bb7c4"), { top: false });
  }
  // a tall brick chimney
  box(k.brick, k, x1 - 0.7, G, z0 + 0.2, x1 - 0.3, y + 2.2, z0 + 0.6, col.clone().multiplyScalar(0.9), { module: [0.4, 0.4], atlas: 8, top: true });
  return y + 1.6;
}

/** A corrugated shed with a shallow gable (ridge along x) and dock doors on its +z face. */
export function shed(k: K, x0: number, z0: number, x1: number, z1: number, h: number, col: Color, roofCol: Color, doors = 0) {
  k.plan(x0, z0, x1, z1);
  k.cor.box(x0, G, z0, x1, G + h, z1, { color: col, delay: k.d, base: G, module: [0.5, 0], atlas: 1, top: false });
  const y = G + h;
  const rise = 0.12 * (z1 - z0);
  k.pln.prism(
    [
      [z0 - 0.12, y],
      [z1 + 0.12, y],
      [(z0 + z1) / 2, y + rise],
    ],
    x0 - 0.12,
    x1 + 0.12,
    { color: roofCol, delay: k.d, base: G, axis: "x" },
  );
  for (let i = 0; i < doors; i++) {
    const w = (x1 - x0) / doors;
    const dx = x0 + w * i + w * 0.22;
    box(k.pln, k, dx, G, z1, dx + w * 0.56, G + Math.min(h - 0.3, 1.1), z1 + 0.03, hex("#4b4a47"));
    box(k.pln, k, dx - 0.05, G + 0.35, z1 + 0.03, dx + w * 0.56 + 0.05, G + 0.42, z1 + 0.25, hex("#2b2a28"));
    box(k.night, k, dx + w * 0.2, G + Math.min(h - 0.3, 1.1) + 0.08, z1 + 0.03, dx + w * 0.36, G + Math.min(h - 0.3, 1.1) + 0.16, z1 + 0.06, hex("#ffe0a8"));
  }
  return y + rise;
}

/** A tower under construction: concrete core, slabs and columns, glass climbing up behind. */
export function skeleton(k: K, x0: number, z0: number, x1: number, z1: number, floors: number, clad: number) {
  k.plan(x0, z0, x1, z1);
  const concrete = hex("#bdb8ae");
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const top = G + floors * F;
  box(k.pln, k, cx - 0.9, G, cz - 0.7, cx + 0.9, top + 1.2, cz + 0.7, hex("#a9a49a"));
  const cols: [number, number][] = [
    [x0 + 0.1, z0 + 0.1],
    [x1 - 0.25, z0 + 0.1],
    [x0 + 0.1, z1 - 0.25],
    [x1 - 0.25, z1 - 0.25],
    [cx - 0.08, z0 + 0.1],
    [cx - 0.08, z1 - 0.25],
  ];
  for (const [x, z] of cols) box(k.pln, k, x, G, z, x + 0.15, top, z + 0.15, concrete);
  for (let f = 1; f <= floors; f++) box(k.pln, k, x0, G + f * F - 0.08, z0, x1, G + f * F, z1, concrete);
  const yc = G + clad * F;
  k.glass.box(x0 + 0.02, G, z0 + 0.02, x1 - 0.02, yc, z1 - 0.02, { color: hex("#aebfca"), delay: k.d, base: G, module: [0.66, F], cell: [2, 3], atlas: 8, top: false });
  // safety netting over the floors being worked on, and a hoist up one face
  box(k.pln, k, x0 - 0.05, yc + 2 * F, z0 - 0.05, x1 + 0.05, yc + 4 * F, z0 - 0.02, hex("#3d5a44"));
  box(k.pln, k, x1 - 0.02, G, cz - 0.3, x1 + 0.3, top - F, cz + 0.3, hex("#d9a21c"));
  box(k.night, k, x0 + 0.2, top - 0.3, z1 + 0.01, x0 + 0.5, top - 0.18, z1 + 0.03, hex("#fff2cc"));
  box(k.night, k, x1 - 0.6, top - 0.3, z1 + 0.01, x1 - 0.3, top - 0.18, z1 + 0.03, hex("#fff2cc"));
  return top + 1.4;
}
