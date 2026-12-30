/**
 * "The origin of everything" (/).
 *
 * One ember lies on a sheet of paper in the dark. A line runs out from it and
 * becomes a drawing, the drawing is a town plan, and the town stands up out of
 * it: card first, then brick, steel and glass, with traffic in its streets. The
 * camera visits the yards and shops where the software runs, sees lines of light
 * leave for other cities, watches the systems glow under the streets at night,
 * and ends high enough to have the whole of it in view. The ember is still there,
 * in the hearth on the square.
 *
 * Metres; the ember is at the origin, building fronts face +z. The town plan is
 * TOWN and STREETS below; ground, drawing and buildings are all made from them.
 * Parts: tools/worlds/origin.py.
 */
import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, mix, seeded, smooth, type StopAt, view } from "../set";

const SX = [-122, -72, -22, 22, 72, 122], SZ = [-66, -22, 22, 66, 110];
/** part, x, z, turn, half-width, half-depth. */
const TOWN: [string, number, number, number, number, number][] = [
  ["works", -47, -7, 0, 17, 10], ["depot", -47, -49, 0, 19, 10.5],
  ["office", -9, -43, 0, 10.5, 8], ["tower", 10, -49, 0, 9, 9],
  ["school", 47, -51, 0, 14.5, 5], ["villa", 33, -33, 0, 4.8, 4], ["villa", 61, -33, 0, 4.8, 4],
  ["pharmacy", 36, 6, 0, 7, 6], ["bank", 56, 5, 0, 8.5, 6.3], ["flats", 40, -9, 0, 8.5, 5.8], ["flats", 60, -10, 0, 8.5, 5.8],
  ["flats", 37, 36, 0, 8.5, 5.8], ["flats", 57, 36, 0, 8.5, 5.8], ["flats", 37, 54, 0, 8.5, 5.8], ["flats", 57, 54, 0, 8.5, 5.8],
  ["shops", 0, 34, 0, 13.5, 5.2], ["shops", 0, 55, Math.PI, 13.5, 5.2],
  ["studio", -47, 42, 0, 9, 6.5], ["villa", -62, 36, 0, 4.8, 4], ["villa", -32, 36, 0, 4.8, 4], ["villa", -62, 55, 0, 4.8, 4],
];
{ // the outer ring, thinning out towards the fields
  const rnd = seeded(21), kinds = ["flats", "villa", "office", "villa", "flats", "shops", "villa"], hw: Record<string, [number, number]> = { flats: [8.5, 5.8], villa: [4.8, 4], office: [10.5, 8], shops: [13.5, 5.2] };
  for (const [x0, x1, z0, z1] of [[-117, -77, -61, -27], [-117, -77, -17, 17], [-117, -77, 27, 61], [77, 117, -61, -27], [77, 117, -17, 17], [77, 117, 27, 61], [-117, -77, 71, 105], [-67, -27, 71, 105], [-17, 17, 71, 105], [27, 67, 71, 105], [77, 117, 71, 105], [-117, -77, -92, -71], [-67, -27, -92, -71], [-17, 17, -92, -71], [27, 67, -92, -71], [77, 117, -92, -71]])
    for (const v of z1 - z0 > 25 ? [0.25, 0.76] : [0.5]) for (const u of [0.24, 0.76]) { const t = kinds[Math.floor(rnd() * 7)]; if (t === "shops" && u > 0.5) continue; const w = hw[t]; TOWN.push([t, mix(x0, x1, t === "shops" ? 0.5 : u), mix(z0, z1, v), 0, ...w]); }
}
const E = (x: number, y: number, z: number): [number, number, number] => [x, y, z];
const wide = (eye: [number, number, number], see: [number, number, number], put: number, fov: number, tall: StopAt["tall"], up = 0) => view(eye, see, put, { fov, tall, up });
type Row = { at: StopAt; day: number; gold: number; draw: number; rise: number; real: number; lit?: number; sys?: number; wet?: number; arcs?: number };
const FULL = { draw: 240, rise: 330, real: 330 };
const S: Row[] = [
  { at: wide(E(0.02, 0.36, 1.28), E(0, 0.1, 0), 0.6, 36, { eye: [0, 0.4, 1.75], at: [-0.235, 1.07, 0], fov: 46 }, -0.42), day: 0, gold: 0, draw: 0, rise: 0, real: 0 }, // arrival
  { at: wide(E(0.6, 2.7, 5.2), E(0, 0, 0.2), 0.42, 42, { eye: [0, 5.2, 6.2], at: [0, 0, 0], fov: 50 }), day: 0, gold: 0, draw: 7, rise: 0, real: 0 }, // stance
  { at: wide(E(14, 62, 58), E(4, 0, -4), 0.36, 44, { eye: [0, 120, 62], at: [0, 0, 6], fov: 52 }), day: 0.72, gold: 0.5, draw: 105, rise: 0, real: 0 }, // sketch
  { at: wide(E(0, 128, 74), E(0, 0, -10), 0, 50, { eye: [0, 150, 70], at: [0, 0, 0], fov: 56 }, 0.05), day: 0.95, gold: 0.25, draw: 240, rise: 0, real: 0 }, // steps
  { at: wide(E(74, 50, 104), E(6, 2, -8), 0.34, 42, { eye: [70, 74, 118], at: [2, 0, 0], fov: 50 }), day: 1, gold: 0.35, draw: 240, rise: 190, real: 60 }, // city
  { at: wide(E(-104, 34, 92), E(-6, 4, -20), 0.34, 46, { eye: [-96, 52, 104], at: [-4, 0, -14], fov: 54 }), day: 1, gold: 0.12, ...FULL }, // where it runs
  { at: wide(E(-72, 11, 32), E(-46, 4.2, 2), 0.36, 44, { eye: [-66, 15, 42], at: [-46, 3, 4], fov: 54 }), day: 1, gold: 0.08, ...FULL }, // steel
  { at: wide(E(-24.5, 8, -25), E(-47, 3.4, -42), 0.36, 46, { eye: [-25, 9, -22], at: [-46, 2.6, -42], fov: 62 }), day: 0.95, gold: 0.2, ...FULL }, // freight
  { at: wide(E(29.5, 4.4, 24), E(37, 4.2, 6), 0.36, 48, { eye: [33, 7.5, 33], at: [36, 4.4, 8], fov: 50 }), day: 1, gold: 0.1, ...FULL }, // health
  { at: wide(E(30, 19, 90), E(48, 6, 50), 0.34, 42, { eye: [30, 24, 98], at: [47, 4, 50], fov: 50 }), day: 0.92, gold: 0.4, ...FULL }, // communities
  { at: wide(E(18.5, 3.4, 46.4), E(2, 3.1, 39), 0.38, 48, { eye: [19, 4.6, 46], at: [2, 3.2, 39], fov: 56 }), day: 0.62, gold: 0.85, lit: 0.6, ...FULL }, // small business
  { at: wide(E(30, 58, 120), E(30, 26, -200), 0.1, 50, { eye: [30, 66, 128], at: [20, 4, -120], fov: 62 }, 0.1), day: 0.2, gold: 1, lit: 0.9, arcs: 1, ...FULL }, // far from Raipur
  { at: wide(E(-66, 62, 88), E(0, 2, -8), 0.32, 44, { eye: [-54, 78, 100], at: [-4, 0, -4], fov: 52 }), day: 0.02, gold: 0.35, lit: 1, sys: 1, arcs: 0.5, ...FULL }, // six ways
  { at: wide(E(-30, 78, 76), E(0, 0, -14), 0, 48, { eye: [-20, 84, 84], at: [0, 0, -6], fov: 54 }, 0.1), day: 0, gold: 0.12, lit: 1, sys: 1, ...FULL },
  { at: wide(E(44, 74, 78), E(0, 0, -14), 0, 48, { eye: [30, 84, 84], at: [0, 0, -6], fov: 54 }, 0.1), day: 0, gold: 0.05, lit: 1, sys: 1, ...FULL },
  { at: wide(E(3.2, 2.7, 12.6), E(1.2, 2.7, 0), 0.36, 54, { eye: [3, 3.4, 13], at: [0, 2.5, 0], fov: 66 }), day: 0, gold: 0, lit: 1, sys: 0.25, wet: 1, ...FULL }, // products
  { at: wide(E(26.6, 3, 12), E(18, 13, -50), 0.32, 50, { eye: [26.4, 3.4, 14], at: [18, 14, -50], fov: 62 }), day: 0, gold: 0, lit: 1, sys: 0.15, wet: 1, ...FULL }, // work
  { at: wide(E(-34, 6.4, 65), E(-47, 6, 41), 0.36, 42, { eye: [-36, 9, 69.5], at: [-47, 5, 41], fov: 60 }), day: 0.55, gold: 0.95, lit: 0.8, ...FULL }, // people
  { at: wide(E(40, 118, 236), E(20, 30, -120), 0.1, 48, { eye: [20, 150, 250], at: [10, 0, -60], fov: 58 }, 0.12), day: 0, gold: 0.4, lit: 1, sys: 0.8, arcs: 1, ...FULL }, // close
];
const row = (k: Exclude<keyof Row, "at">, s: number) => along(S.map((r) => r[k] ?? 0), s);
const CITIES: [number, number][] = [[-360, -330], [-120, -470], [130, -520], [350, -420], [520, -190]];

export async function origin(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2;
  const u = { uDay: { value: 0 }, uGold: { value: 0 }, uLit: { value: 0 }, uWet: { value: 0 }, uDraw: { value: 0 }, uReal: { value: 0 }, uSys: { value: 0 }, uOpen: { value: 0 }, uPen: { value: 0.02 }, uHeat: { value: 1 }, uArc: { value: 0 }, uRing: { value: 0 } };
  const list = (a: number[]) => `float[${a.length}](${a.map((v) => v.toFixed(1)).join(",")})`;
  const T = await createSet(kit, "origin", {
    stops: S.map((r) => r.at),
    far: 1500,
    sway: 0.3,
    decl: /* glsl */ `uniform float uDay, uGold, uLit, uWet, uDraw, uReal, uSys, uOpen, uPen, uHeat, uArc, uRing; varying float vPick, vTurn;
      const float SX[${SX.length}] = ${list(SX)}; const float SZ[${SZ.length}] = ${list(SZ)};
      /** 0 while this place is still card on paper, 1 once it is real. */
      float grown(vec3 p) { return smoothstep(0.0, 16.0, uReal - length(p.xz) - 10.0 * n2(p.xz * 0.08) - p.y * 0.3); }
      float front(vec3 p) { float e = uReal - length(p.xz) - 10.0 * n2(p.xz * 0.08) - p.y * 0.3; return exp(-abs(e - 2.0) * 0.55) * step(2.0, uReal) * step(uReal, 300.0); }
      /** A window by day: some hold the sky, some a curtain. */
      vec3 pane(vec3 wd, vec3 o, vec2 m, vec2 cell) { float q = fract(wd.y * 7.3 + o.x * 0.137 + o.z * 0.071); vec2 f = (fract(m / cell) - 0.5) * cell; float fine = clamp(1.5 - fwidth(m.x) * 14.0, 0.0, 1.0);
        vec3 room = mix(vec3(0.030, 0.042, 0.048), vec3(0.17, 0.24, 0.28), q * q) * (0.62 + 0.55 * smoothstep(-0.8, 0.8, f.y)); float drawn = step(0.62, q) * step(mix(0.62, 0.05, fract(q * 17.0)) * cell.x * 0.30, abs(f.x));
        vec3 k = mix(room, vec3(0.50, 0.44, 0.35) * mix(vec3(1.0), vec3(0.80, 0.90, 0.92), step(0.5, fract(q * 31.0))) * (0.78 + 0.22 * sin(m.x * 38.0) * fine), drawn * 0.85) * mix(0.42, 1.0, smoothstep(0.02, 0.34, cell.y * 0.5 - f.y - (cell.y * 0.5 - 0.85) * step(cell.y, 3.7) * step(1.9, cell.x)));
        float frame = max(smoothstep(0.075, 0.055, wd.z), smoothstep(0.034, 0.020, abs(f.x)) * step(1.9, cell.x)); return mix(k, vec3(0.60, 0.56, 0.48), frame * fine * 0.9); }
      /** What stands behind a shop window: a room as deep as it is wide, with stocked shelves, found by following the eye through the glass. */
      vec3 inside(vec3 p, vec3 n, vec3 v, vec2 shop, float stock) {
        bool side = abs(n.x) > abs(n.z); vec3 r = side ? vec3(v.z, v.y, abs(v.x)) : vec3(v.x, v.y, abs(v.z)); float u = (side ? p.z : p.x) - shop.x, w = 5.5, h = 3.3, deep = 3.4; r.z = max(r.z, 0.05); r.xy += 1e-4;
        vec2 at = vec2(u, p.y - 0.4); vec3 t = vec3((sign(r.x) * w * 0.5 - (mod(at.x + w * 0.5, w) - w * 0.5)) / r.x, ((r.y > 0.0 ? h : 0.0) - at.y) / r.y, deep / r.z); float d = min(t.x, min(t.y, t.z)); vec3 q = vec3(at + r.xy * d, r.z * d); vec3 c;
        if (d == t.y) { c = r.y > 0.0 ? vec3(0.62, 0.58, 0.50) + vec3(2.2, 1.9, 1.5) * step(abs(fract(q.z / 1.3) - 0.5), 0.09) * step(abs(mod(q.x + w * 0.5, w) - w * 0.5), 1.7) : vec3(0.46, 0.40, 0.32) * (0.82 + 0.18 * step(0.5, fract(0.5 * (floor(q.x / 0.6) + floor(q.z / 0.6))))); }
        else { float a = d == t.z ? q.x : q.z + 11.0; vec2 g = vec2(a / 0.92, q.y / 0.46), i = floor(g), f = fract(g); float many = 3.0 + floor(4.0 * h2(i + stock)), b = floor(f.x * many), id = h2(vec2(b + i.x * 9.0, i.y + stock)), tall = 0.38 + 0.46 * h2(vec2(id * 91.0, i.y)); float box = step(f.y, tall) * step(0.09, f.y) * step(abs(fract(f.x * many) - 0.5), 0.43);
          vec3 tint = id < 0.28 ? vec3(0.88, 0.86, 0.80) : id < 0.46 ? vec3(0.20, 0.52, 0.42) : id < 0.62 ? vec3(0.76, 0.30, 0.16) : id < 0.78 ? vec3(0.22, 0.38, 0.52) : id < 0.9 ? vec3(0.80, 0.62, 0.26) : vec3(0.55, 0.20, 0.24); c = mix(vec3(0.26, 0.21, 0.16) * (0.6 + 0.5 * f.y), tint * (0.72 + 0.28 * step(0.3, abs(f.y / tall - 0.5))), box); c = mix(c, vec3(0.62, 0.52, 0.38), step(f.y, 0.09)); if (q.y > 2.76) c = vec3(0.60, 0.55, 0.46); }
        // The counter, a pace in from the glass.
        float z1 = 1.25, y1 = at.y + r.y * z1 / r.z, x1 = at.x + r.x * z1 / r.z; if (z1 / r.z < d && y1 < 1.0 && y1 > 0.0 && abs(mod(x1 + w * 0.5, w) - w * 0.5) < 1.9) c = y1 > 0.93 ? vec3(0.78, 0.72, 0.60) : mix(vec3(0.50, 0.34, 0.20), vec3(0.72, 0.70, 0.64), step(0.5, stock)) * (0.75 + 0.2 * step(0.06, fract(x1 / 0.75)));
        return c * (1.0 - 0.10 * q.z) * (0.75 + 0.25 * smoothstep(0.0, 2.6, q.y)); }
      /** Distance to the nearest street's middle (x), how far along it (y). */
      vec2 street(vec2 p) { float d = 1e4, a = 0.0; if (p.y > -96.0 && p.y < 113.5) for (int i = 0; i < ${SX.length}; i++) { float q = abs(p.x - SX[i]); if (q < d) { d = q; a = p.y; } } if (abs(p.x - 22.0) < 6.0 && p.y < -96.0 && p.y > -290.0) { d = abs(p.x - 22.0); a = p.y; } if (abs(p.x) < 125.5) for (int i = 0; i < ${SZ.length}; i++) { float q = abs(p.y - SZ[i]); if (q < d) { d = q; a = p.x; } } return vec2(d, a); }`,
    uniforms: u,
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.060, 0.070, 0.130), vec3(0.010, 0.016, 0.042), smoothstep(0.0, 0.5, y)) + stars(d) * 0.9 * smoothstep(0.03, 0.3, y);
      vec3 noon = mix(vec3(0.82, 0.87, 0.88), vec3(0.17, 0.37, 0.62), smoothstep(0.0, 0.62, y));
      vec3 low = mix(mix(vec3(1.25, 0.58, 0.25), vec3(0.72, 0.42, 0.38), smoothstep(0.0, 0.2, y)), vec3(0.14, 0.20, 0.38), smoothstep(0.08, 0.55, y)) * (0.55 + 0.6 * to);
      vec3 c = mix(night, noon, uDay); c = mix(c, low * mix(0.5, 1.0, smoothstep(0.0, 0.4, uDay)), uGold * (0.35 + 0.5 * to));
      if (d.y > 0.0 && uOpen > 0.01) { float cl = clouds(d, 0.36, uTime * 0.003); c = mix(c, mix(vec3(0.07, 0.07, 0.11), mix(vec3(1.0, 0.98, 0.95), vec3(1.25, 0.66, 0.42), uGold), clamp(uDay + uGold * 0.45, 0.0, 1.0)), 0.65 * cl); }
      float az = atan(d.x, -d.z), h = 0.012 + 0.030 * fbm(vec2(az * 4.0, 1.0)) + 0.006 * n2(vec2(az * 50.0, 2.0)), w = fwidth(d.y) + 0.0008, land = 1.0 - smoothstep(h - w, h + w, d.y);
      c = mix(c, mix(vec3(0.026, 0.032, 0.058), mix(vec3(0.42, 0.52, 0.56), vec3(0.60, 0.38, 0.30), uGold), clamp(uDay + 0.25 * uGold, 0.0, 1.0)), land * 0.9);
      return mix(vec3(0.012, 0.009, 0.008), c, uOpen); }`,
    ground: [0.16, 0.14, 0.11],
    dresses: Object.fromEntries(Object.entries({
      flat_f: { colour: 0xd9cdb8, flat: true, rough: 0.6, shine: 0.4, grain: "vec3 wd = windows(vMetre, vec2(2.7, 3.2), vec2(1.5, 1.7)); diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(1.0, 0.95, 0.86), vec3(0.82, 0.88, 0.86), h2(vOwn.xz)) * (0.86 + 0.2 * n2(vMetre * 0.4)), pane(wd, vOwn, vMetre, vec2(2.7, 3.2)), wd.x);", glow: "own = vec3(1.25, 0.70, 0.32) * wd.x * step(0.45, h2(floor(vMetre / vec2(2.7, 3.2)) + floor(vOwn.xz))) * uLit;" },
      office_f: { colour: 0x8d9793, flat: true, rough: 0.25, shine: 1.1, grain: "vec3 wd = windows(vMetre, vec2(1.42, 3.2), vec2(0.12, 0.7)); diffuseColor.rgb = mix(diffuseColor.rgb * 1.1, pane(wd, vOwn, vMetre, vec2(1.42, 3.2)), wd.x);", glow: "own = mix(vec3(1.2, 0.76, 0.40), vec3(0.75, 0.86, 0.86), step(0.7, h1(floor(vMetre.y / 3.2) + vOwn.x))) * wd.x * step(0.42, h2(floor(vMetre / vec2(5.68, 3.2)) + floor(vOwn.xz))) * uLit * 0.95;" },
      tower_f: { colour: 0x5a6a6a, flat: true, rough: 0.12, shine: 1.5, grain: "vec3 wd = windows(vMetre, vec2(1.8, 3.5), vec2(0.1, 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, pane(wd, vOwn, vMetre, vec2(1.8, 3.5)), wd.x);", glow: "own = vec3(1.2, 0.74, 0.38) * wd.x * step(0.5, h2(floor(vMetre / vec2(3.6, 3.5)) + floor(vOwn.xz) + 4.0)) * uLit * 0.9;" },
      brick_f: { colour: 0xa85a3c, flat: true, grain: "vec3 wd = windows(vMetre, vec2(2.55, 3.6), vec2(1.1, 1.5)); { vec2 q = bricks(vMetre, vec2(0.24, 0.08)); diffuseColor.rgb *= (0.8 + 0.35 * q.y) * (1.0 - 0.2 * q.x); } diffuseColor.rgb = mix(diffuseColor.rgb, pane(wd, vOwn, vMetre, vec2(2.55, 3.6)), wd.x);", glow: "own = vec3(1.2, 0.72, 0.34) * wd.x * step(0.4, h2(floor(vMetre / vec2(2.55, 3.6)))) * uLit;" },
      wall: { colour: 0xe3d8c4, grain: "diffuseColor.rgb *= mix(vec3(1.0), vec3(0.86, 0.72, 0.60), step(0.55, h2(vOwn.xz))) * (0.88 + 0.16 * n2(vWorld.xy));" },
      cream: { colour: 0xe0d6c2, grain: "diffuseColor.rgb *= 0.88 + 0.16 * n2(vWorld.xz * 0.8 + vWorld.y);" },
      clay: { colour: 0xa9573a, grain: "{ vec2 q = bricks(vMetre, vec2(0.24, 0.08)); diffuseColor.rgb *= (0.78 + 0.36 * q.y) * (1.0 - 0.2 * q.x); }" },
      concrete: { colour: 0xa7a196, grain: "diffuseColor.rgb *= 0.82 + 0.28 * fbm(vWorld.xz * 0.9 + vWorld.y);" },
      slab: { colour: 0xb7b0a2, grain: "diffuseColor.rgb *= 0.84 + 0.24 * fbm(vWorld.xz * 0.7);" },
      tile: { colour: 0xa9492b, sides: true, grain: "{ vec2 q = bricks(vMetre, vec2(0.28, 0.36)); diffuseColor.rgb *= (0.72 + 0.42 * q.y) * (1.0 - 0.3 * q.x); }" },
      sheet: { colour: 0x74857f, rough: 0.5, shine: 0.6, sides: true, flat: true, grain: "diffuseColor.rgb *= 0.88 + 0.12 * sin(vMetre.x * 25.0) * clamp(1.4 - fwidth(vMetre.x) * 8.0, 0.0, 1.0); diffuseColor.rgb *= 0.84 + 0.24 * fbm(vMetre * vec2(0.6, 0.15));" },
      sheet2: { colour: 0xc4bcae, rough: 0.5, shine: 0.5, sides: true, flat: true, grain: "diffuseColor.rgb *= 0.90 + 0.10 * sin(vMetre.x * 21.0) * clamp(1.4 - fwidth(vMetre.x) * 7.0, 0.0, 1.0); diffuseColor.rgb *= 0.84 + 0.24 * fbm(vMetre * vec2(0.5, 0.12));" },
      steel: { colour: 0xa9aaa6, rough: 0.35, metal: 0.7, shine: 0.8 },
      dark: { colour: 0x2b2c2b, rough: 0.45, shine: 0.5 },
      glass: { colour: 0x31454a, rough: 0.06, shine: 1.5, grain: "diffuseColor.rgb = mix(diffuseColor.rgb * 0.6, vec3(0.34, 0.42, 0.44), 0.6 * smoothstep(0.35, 0.75, n2(vWorld.xy * vec2(0.35, 0.8) + vWorld.y * 0.6)));", glow: "{ float bay = floor(vWorld.x / 1.8), fl = fract((vWorld.y - 4.5) / 3.2); own = vec3(1.10, 0.68, 0.34) * uLit * (0.10 + 0.55 * h2(vec2(bay, floor((vWorld.y - 4.5) / 3.2)))) * (0.45 + 0.75 * smoothstep(0.2, 0.95, fl)) * (1.0 - 0.6 * step(0.12, fl) * step(fl, 0.30) * step(0.4, h1(bay + 3.0))); }" },
      lit: { colour: 0x23282a, rough: 0.10, shine: 1.2, glow: "{ float low = step(vWorld.y, 3.75), px = max(fwidth(vWorld.x), fwidth(vWorld.z)); vec3 warm = vec3(1.35, 0.80, 0.38) * (0.55 + 0.5 * h2(floor(vWorld.xz * 0.35))) * (0.62 + 0.5 * n2(vWorld.xy * vec2(2.2, 1.6) + vWorld.z)); own = warm * max(uLit * 1.15, 0.24); if (low > 0.5 && px < 0.12) { bool chemist = distance(vOwn.xz, vec2(36.0, 6.0)) < 4.0; vec3 q = inside(vWorld, wn, v, chemist ? vec2(abs(wn.x) > 0.5 ? 6.0 : 36.0) : vec2(2.5), chemist ? 1.0 : floor((vWorld.x + 12.5) / 5.0) + 3.0); own = mix(q * vec3(1.0, 0.90, 0.76) * mix(0.50, 1.35, uLit), own, smoothstep(0.05, 0.12, px)) * (1.0 - 0.7 * f); } }" },
      awn: { colour: 0xc24f2a, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.77, 0.65), step(0.5, fract(vMetre.x / 0.9)));" },
      awn2: { colour: 0x35594f, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.77, 0.65), step(0.5, fract(vMetre.x / 0.7)));" },
      sign: { colour: 0xb4925a, rough: 0.4, shine: 0.4 },
      wood: { colour: 0x87572f, grain: "diffuseColor.rgb *= 0.7 + 0.45 * n2(vMetre * vec2(3.0, 24.0));" },
      yellow: { colour: 0xd99a2b, rough: 0.4, shine: 0.5 },
      coil: { colour: 0xaeb2b2, rough: 0.28, metal: 0.8, shine: 1, grain: "diffuseColor.rgb *= 0.74 + 0.3 * n2(vec2(vMetre.y * 70.0, 1.0));" },
      rust: { colour: 0x8a5a40, grain: "diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * vec2(9.0, 3.0));" },
      green: { colour: 0x2f6b52, glow: "own = vec3(0.16, 0.85, 0.42) * uLit * 0.55;" },
      leaf: { colour: 0x5f7c38, thin: 0.45, grain: "diffuseColor.rgb *= (0.62 + 0.6 * h2(floor(vMetre * 31.0) + floor(vWorld.xz * 2.0))) * mix(vec3(1.0), vec3(1.25, 0.92, 0.55), 0.6 * step(0.72, h2(vOwn.xz)));", move: "transformed += 0.04 * smoothstep(1.5, 6.0, position.y) * vec3(sin(uTime * 1.2 + position.x + vOwn.x), 0.0, sin(uTime + position.z * 1.4 + vOwn.z));" },
      bark: { colour: 0x6b5744 },
      paint: { colour: 0xb9452a, rough: 0.3, shine: 0.8, grain: "{ float t = vPick; diffuseColor.rgb = t < 0.2 ? vec3(0.60, 0.12, 0.05) : t < 0.42 ? vec3(0.78, 0.72, 0.62) : t < 0.6 ? vec3(0.10, 0.24, 0.20) : t < 0.8 ? vec3(0.16, 0.17, 0.18) : vec3(0.50, 0.38, 0.18); }", vert: "varying float vPick;", move: "vPick = fract(float(gl_InstanceID) * 0.618 + 0.13);" },
      canvas: { colour: 0xcdbb98, grain: "diffuseColor.rgb *= 0.86 + 0.18 * n2(vWorld.xy * 1.4);" },
      chrome: { colour: 0xb9b7b0, rough: 0.2, metal: 0.8, shine: 1 },
      head: { colour: 0xfff0d0, glow: "own = vec3(4.2, 3.4, 2.2) * uLit;" }, tail: { colour: 0x7a1408, glow: "own = vec3(2.6, 0.22, 0.06) * uLit;" },
      tyre: { colour: 0x181817 }, train: { colour: 0xcfc6b4, rough: 0.3, shine: 0.8, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.15, 0.06), step(1.35, vWorld.y - 0.0) * step(vWorld.y, 1.75));" },
      coal: { colour: 0x1c1411, rough: 0.9, grain: "", glow: `{ vec3 p = vWorld * uRing; float a = fbm(vMetre * 5.0) + 0.6 * fbm(vMetre * 13.0 + 3.0), crack = smoothstep(1.02, 0.50, a + 0.08 * sin(uTime * 0.7 + vMetre.x * 6.0)); float edge = pow(1.0 - vAo, 0.8); float heat = clamp(crack * 1.15 + edge * 0.7, 0.05, 1.45) * (0.86 + 0.14 * sin(uTime * 1.9 + vMetre.y * 9.0)) * uHeat; own = mix(vec3(0.55, 0.05, 0.01), vec3(4.6, 1.5, 0.34), smoothstep(0.25, 1.1, heat)) * heat * 1.25; }` },
      stone: { colour: 0xa3988a, grain: "{ vec2 q = bricks(vWorld.xz + vWorld.y, vec2(0.9, 0.6)); diffuseColor.rgb *= (0.78 + 0.3 * q.y) * (1.0 - 0.25 * q.x); }" },
      cloth: { colour: 0x7c4a38, grain: "{ float t = vPick; diffuseColor.rgb = t < 0.25 ? vec3(0.55, 0.15, 0.07) : t < 0.5 ? vec3(0.74, 0.68, 0.58) : t < 0.75 ? vec3(0.15, 0.26, 0.24) : vec3(0.62, 0.44, 0.16); }", vert: "varying float vPick;", move: "vPick = fract(float(gl_InstanceID) * 0.618);" },
      skin: { colour: 0x8a5a3e }, crate: { colour: 0xa47a4a, grain: "diffuseColor.rgb *= 0.8 + 0.35 * n2(vMetre * vec2(4.0, 20.0));" },
      lamp: { colour: 0xfff0d2, glow: "own = vec3(4.4, 2.9, 1.4) * uLit;" }, water: { colour: 0x2a4a4a },
      ink: { colour: 0x2a1c14, sides: true, flat: true, vert: "uniform float uPen; attribute vec2 aOff; attribute float aTurn; varying float vTurn;", move: "transformed.xz += aOff * uPen * (1.0 + 0.5 * step(400.0, aTurn)); vTurn = mod(aTurn, 400.0);", grain: "varying_guard", glow: "" },
      arc: { colour: 0x000000, glow: "{ float t = vMetre.y, on = step(t, uArc); if (on < 0.5) discard; own = vec3(2.3, 0.68, 0.20) * (0.35 + 1.6 * smoothstep(0.93, 1.0, fract(t * 3.0 - uTime * 0.16)) + 1.5 * exp(-(uArc - t) * 30.0) * step(uArc, 0.995)); }" },
      paper: { colour: 0xffffff, flat: true, rough: 0.7, shine: 0.25, mirror: [0.16, 0.5], wet: "uWet * smoothstep(0.42, 0.62, n2(vWorld.xz * 0.35)) * step(abs(vWorld.x), 60.0)", grain: "GROUND", glow: `{ vec2 st = street(vWorld.xz); float pulse = fract(st.y * 0.035 - uTime * 0.22 + h1(floor(vWorld.x * 0.02) + 3.0 * floor(vWorld.z * 0.02))); own += vec3(2.1, 0.62, 0.17) * uSys * (smoothstep(0.42, 0.10, abs(st.x)) + 0.16 * exp(-st.x * st.x * 0.10)) * (0.20 + 1.5 * smoothstep(0.55, 1.0, pulse)) * rl;
        float q = 24.0 * n2(vWorld.xz * 0.025); own += vec3(1.1, 0.62, 0.28) * uLit * 0.0 * q; }` },
    } as Record<string, Parameters<typeof createSet>[2]["dresses"][string]>).map(([k, d]) => {
      if (k === "ink") return [k, { ...d, grain: "if (vTurn > uDraw) discard; float rl = grown(vWorld); if (rl > 0.6) discard; diffuseColor.rgb = mix(vec3(0.055, 0.032, 0.022), vec3(0.10, 0.075, 0.06), uDay);", glow: "own = vec3(3.6, 1.15, 0.26) * (exp(-(uDraw - vTurn) * mix(1.1, 0.10, smoothstep(5.0, 60.0, uDraw))) * step(uDraw, 236.0) + 0.05 * (1.0 - uDay) * uHeat);" }];
      if (k === "arc" || k === "coal") return [k, d];
      if (k === "paper") return [k, { ...d, grain: `float rl = grown(vWorld); { vec2 p = vWorld.xz; float dist = length(vWorld - cameraPosition), fine = clamp(1.6 - dist * 0.25, 0.0, 1.0);
        vec3 sheet = vec3(0.80, 0.735, 0.62) * (0.93 + 0.09 * fbm(p * 0.6)); sheet *= 1.0 - fine * (0.10 * n2(p * vec2(60.0, 210.0)) + 0.10 * n2(p * vec2(190.0, 70.0) + 5.0) + 0.12 * smoothstep(0.80, 0.95, n2(p * 90.0)));
        float scorch = exp(-dot(p, p) * 34.0); sheet *= mix(1.0, 0.18, scorch * uHeat); vec2 gr = p / 5.0; sheet *= 1.0 - 0.13 * joint(gr + 0.5, 0.012) * smoothstep(0.0, 20.0, uDraw - length(p));
        vec3 c = sheet;
        if (rl > 0.0) {
          vec2 st = street(p); float d = st.x, g = fbm(p * 0.35), town = step(abs(p.x), 126.0) * step(-96.0, p.y) * step(p.y, 114.0);
          vec3 grass = mix(vec3(0.15, 0.20, 0.075), vec3(0.32, 0.33, 0.13), g + 0.25 * n2(p * 3.0)), pave = vec3(0.50, 0.46, 0.40) * (0.86 + 0.2 * n2(p * 0.7)) * (1.0 - 0.22 * joint(p / 1.2, 0.02));
          vec2 cell = floor((p + vec2(172.0, 154.0)) / vec2(50.0, 44.0)); vec2 f = floor(p / vec2(38.0, 26.0) + 0.4 * n2(p * 0.004)); vec3 farm = mix(mix(vec3(0.30, 0.31, 0.12), vec3(0.50, 0.41, 0.19), h2(f)), vec3(0.17, 0.24, 0.09), step(0.6, h2(f + 9.0))) * (0.84 + 0.2 * n2(p * vec2(0.9, 0.2)));
          float centre = step(abs(p.x), 17.5) * step(abs(p.y), 17.5), works = step(p.x, -26.0) * step(-67.5, p.x) * step(p.y, 17.5) * step(-61.5, p.y), lane = step(abs(p.x), 17.0) * step(27.0, p.y) * step(p.y, 61.5), health = step(27.0, p.x) * step(p.x, 67.5) * step(-3.0, p.y) * step(p.y, 17.5);
          vec3 plot = mix(grass, pave, max(max(lane, health), step(0.62, h2(cell)) * 0.0)); plot = mix(plot, vec3(0.36, 0.34, 0.31) * (0.75 + 0.45 * fbm(p * 0.5)), works);
          float r = length(p); vec3 sq = vec3(0.58, 0.50, 0.41) * (0.84 + 0.24 * h2(floor(vec2(atan(p.x, p.y) * floor(r / 0.9 + 1.0) * 1.1, r / 0.9)))) * (1.0 - 0.28 * joint(vec2(0.0, r / 0.9), 0.05)); plot = mix(plot, sq, centre);
          plot = mix(plot, vec3(0.44, 0.60, 0.20) * (0.3 + 0.12 * step(0.5, fract(p.x / 4.0))), step(length(p - vec2(47.0, -38.0)), 7.5) * 0.9);
          vec3 real = mix(farm, plot, town);
          real = mix(real, pave * 0.94, smoothstep(5.3, 5.15, d)); vec3 tar = vec3(0.155, 0.152, 0.15) * (0.82 + 0.3 * fbm(p * 1.3)) * (1.0 - 0.35 * uWet);
          real = mix(real, tar, smoothstep(3.55, 3.45, d)); real = mix(real, vec3(0.62, 0.58, 0.50), smoothstep(0.12, 0.06, d) * step(0.5, fract(st.y / 5.0)) * 0.8); real = mix(real, vec3(0.70, 0.66, 0.58), smoothstep(0.10, 0.05, abs(d - 3.55)) * 0.5);
          c = mix(sheet, real, rl);
        }
        diffuseColor.rgb = c; }`, glow: `${d.glow} own += vec3(2.4, 0.7, 0.16) * front(vWorld) * 0.35;` }];
      return [k, { ...d, grain: `${d.grain ?? ""} float rl = grown(vWorld); diffuseColor.rgb = mix(vec3(0.84, 0.775, 0.66) * (0.94 + 0.08 * n2(vMetre * 5.0)), diffuseColor.rgb, rl);`, glow: `${d.glow ?? ""} own *= rl; own += vec3(2.4, 0.7, 0.16) * front(vWorld) * 0.5;` }];
    })),
    sun: { dir: [0.5, 0.6, 0.6], colour: 0xffe0b4, power: 1, reach: 118 },
    fill: { sky: 0xb8c8dc, ground: 0x7d7050, power: 0.6 },
    lamps: 6,
    mirror: { y: 0, scale: 0.3 },
    finish: { bloom: 0.36, knee: 1.25, shafts: 0, reach: 90 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(5);

  // ---- the ground, in two parts with a river between ----
  T.land("paper", -900, 900, -101, 700);
  T.land("paper", -900, 900, -900, -129);
  const river = T.water(1500, 28, 0, -115, { deep: [0.05, 0.10, 0.10], size: 3, chop: 1.1, flow: [0.5, 0.1] });
  river.position.y = -0.9;

  // ---- everything that stands up out of the plan ----
  type Item = { put: (k: number) => void; r: number; k: number };
  const items: Item[] = [];
  const stand = (part: string, at: number[][], cast = true) => {
    const m = T.many(part, at.length, cast);
    at.forEach(([x, y, z, ry = 0, w = 1, h = w], i) => { items.push({ r: Math.hypot(x, z), k: -1, put: (k) => m.put(i, x, y, z, ry, k <= 0 ? 0.0001 : w, Math.max(0.0001, h * k)) }); });
    return m;
  };
  // The rooms over the pharmacy: joinery and drawn curtains, so its windows are openings and not panels.
  const joinery: BufferGeometry[] = [], cloth: BufferGeometry[] = [], box = (into: BufferGeometry[], w: number, h: number, d: number, x: number, y: number, z: number) => into.push(new BoxGeometry(w, h, d).translate(x, y, z));
  for (let i = 0; i < 5; i++) {
    const x = -4.4 + 2.2 * i, y = 6.35, z = 5.1, drawn = [0.24, 0.42, 0.3, 0.2, 0.46][i];
    for (const s of [-1, 1]) { box(joinery, 0.1, 2.0, 0.16, x + s * 0.72, y, z); box(cloth, 1.3 * drawn, 1.8, 0.02, x + s * (0.67 - 0.65 * drawn), y, z - 0.015); }
    box(joinery, 1.54, 0.1, 0.16, x, y + 0.97, z); box(joinery, 0.05, 1.9, 0.1, x, y, z); box(joinery, 1.4, 0.05, 0.1, x, y + 0.42, z); box(joinery, 1.76, 0.1, 0.34, x, y - 1.0, z + 0.06);
  }
  T.parts.get("pharmacy")?.push({ geometry: mergeGeometries(joinery), material: "wall" }, { geometry: mergeGeometries(cloth), material: "canvas" });
  for (const part of new Set(TOWN.map((t) => t[0]))) stand(part, TOWN.filter((t) => t[0] === part).map(([, x, z, ry]) => [x, 0, z, ry]));
  // Downtown over the river, and the other cities.
  const over: number[][] = [], tall: number[][] = [], away: number[][] = [], awayTall: number[][] = [];
  for (let i = 0; i < 13; i++) { const x = -90 + (i % 7) * 32 + rnd() * 9, z = -150 - Math.floor(i / 7) * 34 - rnd() * 8; if (Math.abs(x - 22) < 17) continue; (i % 3 === 1 ? tall : over).push([x, 0, z, 0, 1, 0.8 + rnd() * 0.7]); }
  for (const [cx, cz] of CITIES) for (let i = 0; i < 15; i++) { const a = rnd() * 6.3, r = 6 + Math.sqrt(rnd()) * 64, h = (1.6 - r / 75) * (0.7 + rnd() * 0.7); (r < 38 && i % 2 ? awayTall : away).push([cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r * 0.6, 0, 1.1, Math.max(0.35, h)]); }
  stand("office", over); stand("tower", tall);
  const beyond = [T.place("office", away, false), T.place("tower", awayTall, false)];
  stand("bridge", [[22, 0, -115]]);
  const hearth = stand("hearth", [[0, 0, 0]]);
  stand("kiosk", [[-11, 0, -10.5], [11, 0, -10.5], [-11, 0, 10.5], [11, 0, 10.5]]);
  stand("bench", [[5.6, 0, 5.6, 0.78], [-5.6, 0, 5.6, -0.78], [5.6, 0, -5.6, -0.78], [-5.6, 0, -5.6, 0.78]]);
  const coils: number[][] = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) coils.push([-64 + i * 2.45, 0, 9.5 + r * 2.6]);
  for (let i = 0; i < 6; i++) coils.push([-62.8 + i * 2.45, 1.86, 9.5]);
  stand("coil", coils.map(([x, y, z]) => [x, y, z, 0]));
  stand("stock", [[-37.5, 0, 10.5, 0.02]]);
  const posts: number[][] = [];
  for (const x of [-22, 22]) for (let z = -58; z < 104; z += 20) posts.push([x + 4.5, 0, z, Math.PI / 2], [x - 4.5, 0, z + 10, -Math.PI / 2]);
  for (const z of [-22, 22]) for (let x = -62; x < 66; x += 20) posts.push([x, 0, z + 4.5, 0], [x + 10, 0, z - 4.5, Math.PI]);
  for (const [x, z] of [[-8, 0], [8, 0]]) posts.push([x, 0, z, Math.atan2(-x, -z) + Math.PI]);
  stand("lamppost", posts.filter(([x, , z]) => !(x < -26 && z < -20) && !(x > 25 && x < 30 && z > 0 && z < 30)), false);
  // Trees: a ring on the square, the courts, the streets, and then the country.
  const near: number[][] = [], near2: number[][] = [], out: number[][] = [];
  const free = (x: number, z: number, pad: number) => !TOWN.some(([, a, b, , w, d]) => Math.abs(x - a) < w + pad && Math.abs(z - b) < d + pad) && !SX.some((v) => Math.abs(x - v) < 5.6 && z > -97) && !SZ.some((v) => Math.abs(z - v) < 5.6 && Math.abs(x) < 126);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.26; near.push([Math.sin(a) * 15.2, 0, Math.cos(a) * 15.2, i, 0.62 + 0.1 * rnd()]); }
  for (let i = 0; i < 900 && near2.length < (big ? 46 : 26); i++) { const x = -66 + rnd() * 133, z = -60 + rnd() * 121; if (!free(x, z, 2) || (Math.abs(x) < 18 && z > -20) || (x < -26 && z < 18) || (x < -30 && z > 44) || (x > 26 && z > -4 && z < 18)) continue; near2.push([x, 0, z, rnd() * 6, 0.7 + rnd() * 0.4]); }
  for (let i = 0; i < 4000 && out.length < (big ? 330 : 170); i++) { const a = rnd() * 6.283, r = 70 + 260 * rnd() * rnd() + 60 * rnd(), x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r; if (!free(x, z, 2.5) || (z < -92 && z > -134) || Math.hypot(x, z) < 74) continue; out.push([x, 0, z, rnd() * 6, 0.8 + rnd() * 0.7]); }
  stand("tree", near); stand("tree2", near2); stand("fartree", out, false);

  // ---- the drawing: one quad for each stroke, drawn outwards from the ember ----
  const pos: number[] = [], off: number[] = [], turn: number[] = [], ix: number[] = [];
  const stroke = (x0: number, z0: number, x1: number, z1: number, w = 1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 6)), nx = (-(z1 - z0) / L) * w, nz = ((x1 - x0) / L) * w;
    for (let i = 0; i < n; i++) {
      const b = pos.length / 3;
      for (const t of [i / n, (i + 1) / n]) for (const s of [-1, 1]) { const x = mix(x0, x1, t), z = mix(z0, z1, t); pos.push(x, 0.004, z); off.push(nx * s, nz * s); turn.push(Math.min(239, Math.hypot(x, z))); }
      ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
  };
  const ring = (x: number, z: number, r: number, w = 0.7, n = 40) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, c = ((i + 1) / n) * 6.2832; stroke(x + Math.sin(a) * r, z + Math.cos(a) * r, x + Math.sin(c) * r, z + Math.cos(c) * r, w); } };
  const rect = (x: number, z: number, w: number, d: number, k = 1, run = 0) => { for (const s of [-1, 1]) { stroke(x - w - run, z + s * d, x + w + run, z + s * d, k); stroke(x + s * w, z - d - run, x + s * w, z + d + run, k); } };
  for (const r of [0.55, 1.1, 1.5, 2.6, 3.1, 3.6, 8, 15.2]) ring(0, 0, r, r > 3 ? 0.8 : 0.55, r < 4 ? 72 : 60);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; stroke(Math.sin(a) * 3.6, Math.cos(a) * 3.6, Math.sin(a) * (i % 2 ? 4.2 : 15.2), Math.cos(a) * (i % 2 ? 4.2 : 15.2), 0.4); }
  for (const s of [-1, 1]) { stroke(s * 0.2, 0, s * 128, 0, 0.45); stroke(0, s * 0.2, 0, s * 116, 0.45); }
  for (const x of SX) for (const s of [-3.5, 3.5, -5.2, 5.2]) stroke(x + s, -96, x + s, 113.5, Math.abs(s) > 4 ? 0.5 : 1);
  for (const z of SZ) for (const s of [-3.5, 3.5, -5.2, 5.2]) stroke(-125.5, z + s, 125.5, z + s, Math.abs(s) > 4 ? 0.5 : 1);
  for (const [t, x, z, , w, d] of TOWN) {
    rect(x, z, w, d, 1.7, 0.9);
    rect(x, z, w - 0.8, d - 0.8, 0.6);
    if (t === "flats") { stroke(x - w, z, x + w, z, 0.6); for (const q of [-0.5, 0, 0.5]) stroke(x + q * w, z - d, x + q * w, z + d, 0.6); }
    if (t === "villa") { stroke(x - w, z - d, x, z, 0.6); stroke(x + w, z - d, x, z, 0.6); stroke(x - w, z + d, x, z, 0.6); stroke(x + w, z + d, x, z, 0.6); }
    if (t === "shops") for (let i = 1; i < 5; i++) stroke(x - w + (i * 2 * w) / 5, z - d, x - w + (i * 2 * w) / 5, z + d, 0.6);
    if (t === "works" || t === "depot") for (let i = 0; i < 9; i++) rect(x - w + 1 + (i * (2 * w - 2)) / 8, z + d - 1, 0.35, 0.35, 0.8);
    if (t === "tower" || t === "office") { stroke(x - w, z - d, x + w, z + d, 0.5); stroke(x + w, z - d, x - w, z + d, 0.5); rect(x, z, 2.4, 2.4, 0.9); }
    // Dimension lines beside it, with their ticks.
    stroke(x - w, z + d + 2.4, x + w, z + d + 2.4, 0.4); for (const s of [-1, 1]) stroke(x + s * w - 0.5, z + d + 2.9, x + s * w + 0.5, z + d + 1.9, 0.7);
  }
  for (const [x, , z, , k] of [...near, ...near2]) { ring(x, z, 2 * k, 0.45, 14); stroke(x - 0.4, z, x + 0.4, z, 0.45); stroke(x, z - 0.4, x, z + 0.4, 0.45); }
  for (const s of [-101, -129]) stroke(-230, s, 230, s, 1.2);
  const g = new BufferGeometry();
  g.setIndex(ix);
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(pos.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setAttribute("aOff", new BufferAttribute(new Float32Array(off), 2));
  g.setAttribute("aTurn", new BufferAttribute(new Float32Array(turn), 1));
  const drawing = T.own(g, "ink", false);
  drawing.frustumCulled = false;
  drawing.receiveShadow = false;

  // ---- the ember itself ----
  const ember = T.one("ember", scene, false);

  // ---- what moves ----
  type Mover = { m: ReturnType<typeof T.many>; i: number; along: "x" | "z"; at: number; dir: number; v: number; o: number; ry: number };
  const movers: Mover[] = [];
  const crowd = (part: string, n: number, v: number, lane: number) => {
    const m = T.many(part, n, part !== "person");
    for (let i = 0; i < n; i++) { const ax = i % 2 ? "x" : "z", L = ax === "x" ? SZ : SX, dir = rnd() > 0.5 ? 1 : -1, at = L[(ax === "x" ? 0 : 1) + Math.floor(rnd() * 4)]; movers.push({ m, i, along: ax, at: at + (ax === "x" ? -dir : dir) * lane, dir, v: v * (0.8 + 0.4 * rnd()), o: rnd() * 210, ry: ax === "x" ? (dir > 0 ? -Math.PI / 2 : Math.PI / 2) : dir > 0 ? Math.PI : 0 }); }
    return m;
  };
  const cars = [crowd("car", big ? 22 : 12, 7, 1.75), crowd("lorry", big ? 8 : 5, 5.5, 1.75), crowd("bus", 4, 5.5, 1.75)];
  const folk = crowd("person", big ? 60 : 28, 1.15, 4.4);
  const walk = T.many("person", 16);
  const strolls = Array.from({ length: 16 }, (_, i) => ({ r: i < 8 ? 6.6 + (i % 3) * 1.4 : 0, a: rnd() * 6.3, v: (rnd() > 0.5 ? 1 : -1) * (0.09 + 0.05 * rnd()), x: -14 + rnd() * 28, z: 42 + rnd() * 5.5 }));
  const parked = T.place("lorry", [[-51, 1.1 - 1.1, -33.6, Math.PI], [-43, 0, -33.6, Math.PI], [-30, 0, -31, Math.PI * 0.5]]);
  const train = T.many("carriage", 6), boats = T.many("boat", 3);
  const gantry = T.one("gantry"), trolley = T.one("trolley"), load = T.one("coil");
  const arcs = new Group();
  scene.add(arcs);
  for (const [x, z] of CITIES) { const d = Math.hypot(x, z), c = new CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return new Vector3(x * t, 3 + 4 * d * 0.17 * t * (1 - t), z * t); })), q = new TubeGeometry(c, 90, 0.55, 5); const uv = q.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); T.own(q, "arc", false, arcs); }
  const birds = T.flock({ count: 15, at: [10, 34, -10], round: 46, size: 0.9, colour: [0.16, 0.15, 0.15] });
  const sparks = T.motes({ count: big ? 260 : 110, box: [1.7, 1.2, 1.7], size: 0.006, colour: [2.6, 0.8, 0.2], drift: [0.03, 0.13, 0.02], wander: 0.07, gain: 1 });

  let now = 0, wasRise = -1, flare = 0;
  const things: Thing[] = [
    { at: new Vector3(0, 0.1, 0), r: 0.16, hover: 0, on: () => now < 0.6, act: () => { flare = 1; } },
    { at: new Vector3(0, 2.7, 0), r: 1.6, hover: 0, on: () => now > 14.6 && now < 15.4, act: () => { flare = 1; } },
    { at: new Vector3(-47, 10, 10), r: 3, hover: 0, on: () => now > 5.6 && now < 6.4 },
  ];
  const dir = new Vector3();
  void hearth; void parked;

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, stance: 1, sketch: [1.9, 2.1], steps: [2.95, 3.1], city: [3.55, 4.35], world: 5, steel: [5.95, 6.05], freight: [6.95, 7.05], health: [7.95, 8.05], communities: [8.95, 9.05], business: [9.95, 10.05], far: [10.9, 11.1], build: 12, "pillars-a": [12.95, 13.05], "pillars-b": [13.95, 14.05], products: 15, work: 16, people: 17, close: 18 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const s = now, d = row("day", s), gd = row("gold", s), lit = row("lit", s), wet = row("wet", s);
      if (!f.probe) flare = Math.max(0, flare - f.dt * 0.5);
      u.uDay.value = d; u.uGold.value = gd; u.uWet.value = wet;
      u.uLit.value = Math.max(lit, 0); u.uSys.value = row("sys", s);
      u.uDraw.value = row("draw", s); u.uOpen.value = smooth(0.9, 1.9, s);
      const rise = s < 3.3 ? 0 : s < 4.7 ? smooth(3.3, 4.7, s) * 330 : 330;
      u.uReal.value = s < 3.8 ? -20 : s < 5.1 ? mix(-6, 330, Math.pow((s - 3.8) / 1.3, 1.7)) : 330;
      u.uHeat.value = 1 + flare * 0.9;
      const heights = [0.004, 0.012, 0.13, 0.19, 0.16, 0.1];
      u.uPen.value = along(heights, Math.min(s, 5));
      u.uArc.value = clamp(s < 14 ? (s - 10.3) / 0.65 : (s - 17.2) / 0.7) * 1.001;
      arcs.visible = (s > 10.3 && s < 12.6) || s > 17.2;
      drawing.position.y = 0.14 * smooth(1, 2, s);
      drawing.visible = u.uReal.value < 320;

      const az = s < 11.2 ? mix(-60, 72, clamp((s - 1.6) / 9.6)) : s < 14 ? 72 : mix(-64, 60, smooth(17, 18, s)), el = mix(9, mix(11, 44, smooth(0.55, 1, d)), smooth(0.1, 0.6, d)) - 4 * gd;
      const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
      dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
      air.sun.value.copy(dir);
      const pale = smooth(0.35, 0.6, d);
      const m = T.ride(f);

      u.uPen.value *= 1 + 1.4 * m.portrait * smooth(1, 2, s);

      sun.intensity = 4.4 * smooth(0.04, 0.6, d) + 0.32 * (1 - smooth(0, 0.5, d)) * u.uOpen.value;
      sun.color.setRGB(mix(0.5, 1, smooth(0, 0.3, d)), mix(0.6, mix(0.93, 0.62, gd), smooth(0, 0.3, d)), mix(0.95, mix(0.82, 0.32, gd), smooth(0, 0.3, d)));
      fill.intensity = mix(0.02, mix(0.42, 1.1, d), u.uOpen.value);
      fill.color.setRGB(mix(0.40, 0.78, d), mix(0.48, 0.84, d), mix(0.8, 0.95, d));
      fill.groundColor.setRGB(mix(0.10, 0.46, d), mix(0.09, 0.40, d), mix(0.10, 0.28, d));
      const o = u.uOpen.value;
      air.body.value.set(0.0009 * o, 0.0035 * o, 0, 26);
      air.colour.value.setRGB(mix(0.05, mix(0.74, 0.72, gd), d), mix(0.055, mix(0.78, 0.55, gd), d), mix(0.10, mix(0.80, 0.45, gd), d));
      air.glow.value.setRGB(mix(0.10 + 0.4 * gd, 1.1, d), mix(0.08 + 0.2 * gd, mix(0.98, 0.70, gd), d), mix(0.10, mix(0.86, 0.42, gd), d));
      look.exposure = 1;
      look.contrast = 0.34;
      look.saturation = 1.08;
      look.vignette = 0.24 * (1 - pale);

      // ---- the town rises, nearest the ember first ----
      if (Math.abs(rise - wasRise) > 0.2 || wasRise < 0) {
        wasRise = rise;
        for (const it of items) { const q = clamp((rise - it.r * 1.05) / 46), h = q <= 0 ? 0 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 5.2); if (h !== it.k) { it.k = h; it.put(h); } }
      }
      const up = smooth(6, 46, rise), size = mix(0.1, 1.05, up);
      ember.position.set(0, mix(0.062, 2.95, up), 0);
      ember.scale.setScalar(size);
      ember.rotation.y = 0.5 + (s < 3 ? 0 : 0.2);
      u.uRing.value = 1 / size;
      sparks.gain.value = (1 - smooth(0.3, 1.3, s)) * (0.8 + flare * 2);
      sparks.mesh.visible = s < 1.3;
      birds.mesh.visible = d > 0.35 && s > 4.2;

      // ---- traffic, people, the train, the crane ----
      const alive = s > 4.55, t = f.time;
      for (const b of beyond) b.show(s > 4.3);
      for (const c of cars) c.show(alive);
      folk.show(alive); walk.show(alive); train.show(alive); boats.show(alive);
      parked.show(alive); gantry.visible = trolley.visible = load.visible = rise > 120;
      if (alive) {
        for (const c of movers) { const p = (((c.o + t * c.v) % 218) - 109) * c.dir; if (c.along === "x") c.m.put(c.i, p, 0.02, c.at, c.ry); else c.m.put(c.i, c.at, 0.02, p * 0.94 + 8, c.ry); }
        strolls.forEach((w, i) => {
          if (w.r) { const q = w.a + t * w.v * (6.6 / w.r) * 1.3; walk.put(i, Math.sin(q) * w.r, 0.02, Math.cos(q) * w.r, q + (w.v > 0 ? -Math.PI / 2 : Math.PI / 2)); }
          else { const q = ((w.x + 15 + t * w.v * 8 + 3000) % 30) - 15; walk.put(i, q, 0.02, w.z, w.v > 0 ? -Math.PI / 2 : Math.PI / 2); }
        });
        const tr = ((t * 13) % 520) - 260;
        for (let i = 0; i < 6; i++) train.put(i, tr - i * 19.8, 0.1, -98.2, Math.PI / 2);
        for (let i = 0; i < 3; i++) boats.put(i, ((t * (1.6 + i * 0.5) + i * 90) % 280) - 140, -0.85, -109 - i * 5, -Math.PI / 2, 1.3);
      }
      const gz = 10.6 + 1.6 * Math.sin(t * 0.13), gx = -47 + 6.5 * Math.sin(t * 0.21);
      gantry.position.set(-47, 0, gz);
      trolley.position.set(gx, 10.7, gz);
      load.position.set(gx + 0.2, 3.9, gz);

      const w = Math.max(lit, 0), h = u.uHeat.value;
      const em = mix(0.55, 2.4 * (0.25 + 0.75 * w), up) * h * (0.94 + 0.06 * Math.sin(t * 2.3)) * mix(1, smooth(1, 0.5, d) * 0.9 + 0.1, o);
      T.lamp(0, 0, mix(0.2, 3.9, up), mix(0.04, 0, up), 2.6 * em, 0.82 * em, 0.24 * em, mix(5.5, 0.035, up));
      T.lamp(1, -47, 3, 51, 1.6 * w, 1.0 * w, 0.5 * w, 0.03);
      T.lamp(2, 6, 3.2, 44, 2 * w, 1.25 * w, 0.6 * w, 0.03);
      T.lamp(3, 26.5, 5, 10, 1.7 * w, 1.1 * w, 0.55 * w, 0.03);
      T.lamp(4, 11, 3, 10.5, 1.5 * w, 1.0 * w, 0.52 * w, 0.05);
      T.lamp(5, -11, 3, 10.5, 1.5 * w, 1.0 * w, 0.52 * w, 0.05);
      if (f.probe) return;
      if (wet > 0.02) T.reflect();
    },
    dispose: () => T.dispose(),
  };
}
