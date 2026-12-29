/**
 * "The reading hall" (/resources).
 *
 * A library that is still being filled. By day, under a strip of sky, the shelves of three
 * storeys stand almost empty; as the reader goes on the books slide in, shelf by shelf,
 * until the last look back from the gallery finds them full. The three things in
 * preparation have a place each on the way: a shelf as it fills, a cabinet of drawers with
 * the drawing tools on top, a chair by the great window with a few chosen covers. The open
 * book on the table is ruled and has nothing in it yet, because nothing is published yet.
 *
 * Metres; the floor is y = 0 and the hall runs towards -z. Parts: tools/worlds/archive.py.
 */
import { Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type StopAt, type V3, view } from "../set";

const TABLE = -3.2, CARDS: V3 = [-0.35, 0, -13], SEAT: V3 = [1.05, 0, -18.1], END = -21.4;
const S: StopAt[] = [
  view([0.9, 1.7, 9.4], [-0.1, 3.5, -8], 0.3, { fov: 52, tall: { eye: [0, 1.8, 10], at: [0, 2.6, -8], fov: 62 } }), // arrival
  view([0, 4.7, 6.6], [0, 4.7, -14], 0, { fov: 58, up: 0.14, tall: { eye: [0, 4.9, 7], at: [0, 4.4, -14], fov: 66 } }), // what stands behind it
  view([-0.95, 1.5, -1.95], [0.02, 0.8, TABLE], -0.34, { fov: 42, tall: { eye: [-0.1, 1.66, -1.95], at: [0, 0.7, TABLE], fov: 48 } }), // coming soon
  view([0.35, 1.5, -6.7], [2.75, 1.42, -8.4], 0.36, { fov: 46, tall: { eye: [0.5, 1.6, -8.0], at: [2.75, 1.25, -8.4], fov: 54 } }), // learning
  view([0.75, 1.62, -10.7], [CARDS[0], 0.92, CARDS[2]], -0.36, { fov: 44, tall: { eye: [0.1, 1.75, -10.4], at: [CARDS[0], 0.78, CARDS[2]], fov: 50 } }), // tools
  view([-1.15, 1.5, -14.9], [0.95, 1.12, -18.8], 0.36, { fov: 48, tall: { eye: [-0.1, 1.6, -14.6], at: [0.85, 0.8, -18.6], fov: 54 } }), // for founders
  view([-1.3, 7.1, 6.4], [0, 3.7, -14], 0.3, { fov: 54, tall: { eye: [0, 7.0, 7], at: [0, 2.8, -12], fov: 64 } }), // full
];
const LAST = S.length - 1, BAYS = 25, BW = 1.1, FLOOR = 2.72;

export async function archive(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, full = { value: 0 };
  const T = await createSet(kit, "archive", {
    stops: S,
    far: 200,
    sway: 0.12,
    decl: "uniform float uFull; varying float vOwnBook; varying vec3 vPart;",
    uniforms: { uFull: full },
    sky: "vec3 skyIn(vec3 d) { float y = max(d.y, 0.0); vec3 c = mix(vec3(0.98, 0.92, 0.80), vec3(0.50, 0.63, 0.74), smoothstep(0.0, 0.7, y)); c = mix(c, vec3(1.35, 1.24, 1.06), 0.75 * clouds(vec3(d.x, y + 0.02, d.z), 0.62, uTime * 0.004)); float hill = 0.035 + 0.030 * fbm(vec2(atan(d.x, -d.z) * 5.0, 1.0)); return mix(c, vec3(0.52, 0.55, 0.46), smoothstep(hill + 0.003, hill - 0.003, d.y)); }",
    ground: [0.50, 0.43, 0.33],
    dresses: {
      oak: { colour: 0xffffff, rough: 0.45, shine: 0.3, grain: "diffuseColor.rgb = vec3(0.44, 0.265, 0.135) * (0.66 + 0.42 * n2(vMetre * vec2(50.0, 5.0)) + 0.12 * n2(vMetre * 90.0));" }, case: { colour: 0xffffff, rough: 0.5, shine: 0.25, grain: "diffuseColor.rgb = vec3(0.36, 0.205, 0.105) * (0.68 + 0.42 * n2(vMetre * vec2(4.0, 46.0)) + 0.1 * n2(vOwn.xz * 3.0));" }, back: { colour: 0xffffff, rough: 0.8, flat: true, grain: "diffuseColor.rgb = vec3(0.215, 0.125, 0.070) * (0.7 + 0.35 * n2(vMetre * vec2(40.0, 3.0))) * (1.0 - 0.5 * joint(vec2(vMetre.x / 0.22, 0.5), 0.03));" },
      plaster: { colour: 0xffffff, rough: 0.95, grain: "diffuseColor.rgb = vec3(0.79, 0.715, 0.59) * (0.92 + 0.12 * fbm(vMetre * 2.0));" }, stone: { colour: 0xb9ab93, rough: 0.8 },
      floor: { colour: 0xffffff, rough: 0.28, shine: 0.6, flat: true, grain: "{ vec2 q = vec2(vWorld.x + vWorld.z, vWorld.x - vWorld.z) / 0.86; float k = mod(floor(q.x) + floor(q.y), 2.0), r = h2(floor(q)); vec3 a = mix(vec3(0.66, 0.585, 0.465), vec3(0.74, 0.665, 0.54), r), b = mix(vec3(0.155, 0.20, 0.175), vec3(0.20, 0.25, 0.215), r); float e = fbm(vWorld.xz * 2.3 + r * 7.0); diffuseColor.rgb = mix(a, b, k) * (0.82 + 0.30 * e) * (1.0 - 0.45 * joint(q, 0.008)); float side = smoothstep(1.95, 1.97, abs(vWorld.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.395, 0.31) * (0.85 + 0.25 * e), side); }" },
      iron: { colour: 0x2c2823, rough: 0.5, metal: 0.4, shine: 0.5 }, steel: { colour: 0xa8a6a0, rough: 0.28, metal: 0.8, shine: 1 }, brass: { colour: 0xc29a56, rough: 0.28, metal: 0.8, shine: 1 }, green: { colour: 0x2f5a48, rough: 0.2, shine: 1, sides: true, glow: "own = vec3(0.05, 0.13, 0.085);" }, bulb: { colour: 0xffe3b0, glow: "own = vec3(3.0, 1.9, 0.95);" }, glass: { colour: 0xdfe6e4, glass: 0.10, rough: 0.05, shine: 1 },
      page: { colour: 0xffffff, rough: 0.9, sides: true, thin: 0.2, grain: "{ float l = smoothstep(0.42, 0.5, abs(fract(vMetre.y * 17.0) - 0.5)) * step(0.10, vMetre.y) * step(vMetre.y, 0.90) * smoothstep(0.03, 0.05, abs(vMetre.x - 0.5)) * step(0.06, vMetre.x) * step(vMetre.x, 0.94) * step(vMetre.x, 1.0); diffuseColor.rgb = mix(vec3(0.90, 0.845, 0.72), vec3(0.52, 0.55, 0.52), 0.42 * l) * (0.80 + 0.2 * smoothstep(0.0, 0.12, abs(vMetre.x - 0.5))); }" },
      card: { colour: 0xe6d8b8, rough: 0.9 }, crate: { colour: 0xffffff, rough: 0.9, grain: "diffuseColor.rgb = vec3(0.60, 0.45, 0.275) * (0.68 + 0.42 * n2(vMetre * vec2(7.0, 50.0)));" }, leather: { colour: 0xffffff, rough: 0.42, shine: 0.35, grain: "diffuseColor.rgb = vec3(0.42, 0.150, 0.062) * (0.75 + 0.3 * n2(vMetre * 9.0) + 0.14 * n2(vMetre * 90.0));" }, cloth: { colour: 0xe9dcc2, rough: 0.9, glow: "own = vec3(0.55, 0.40, 0.22);" },
      c1: { colour: 0xffffff, rough: 0.6, shine: 0.15, grain: "diffuseColor.rgb = vec3(0.56, 0.155, 0.06) * (0.85 + 0.2 * n2(vMetre * 60.0));" }, c2: { colour: 0xffffff, rough: 0.6, shine: 0.15, grain: "diffuseColor.rgb = vec3(0.095, 0.185, 0.155) * (0.85 + 0.2 * n2(vMetre * 60.0));" }, c3: { colour: 0xffffff, rough: 0.7, grain: "diffuseColor.rgb = vec3(0.74, 0.65, 0.48) * (0.85 + 0.2 * n2(vMetre * 60.0));" }, cover: { colour: 0xffffff },
      shown: { colour: 0xffffff, rough: 0.55, shine: 0.2, vert: "varying vec3 vPart;", move: "vPart = position;", grain: "{ float k = h2(floor(vOwn.xy * vec2(7.0, 5.0)) + 2.0), m = h2(floor(vOwn.xy * vec2(7.0, 5.0)) + 9.0); vec3 a = k < 0.3 ? vec3(0.68, 0.19, 0.07) : k < 0.55 ? vec3(0.10, 0.20, 0.165) : k < 0.8 ? vec3(0.82, 0.74, 0.58) : vec3(0.15, 0.115, 0.09), b = k > 0.55 && k < 0.8 ? vec3(0.62, 0.17, 0.065) : vec3(0.86, 0.78, 0.62); vec2 p = vPart.xy - vec2(0.0, 0.20); float s = m < 0.34 ? step(length(p), 0.075) : m < 0.67 ? step(abs(p.x + p.y * 0.6), 0.022) : step(abs(fract(p.y * 14.0) - 0.5), 0.2) * step(abs(p.x), 0.09) * step(abs(p.y), 0.09); diffuseColor.rgb = mix(a, b, s) * (0.88 + 0.16 * n2(vPart.xy * 160.0)); }" },
      book: { colour: 0xffffff, rough: 0.6, shine: 0.2, flat: true, vert: "uniform float uFull; varying float vOwnBook; float hb(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973) * 7.0); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }",
        move: "{ vec3 o = toWorld[3].xyz; float k = hb(o * 13.0); vOwnBook = hb(o.zyx * 17.0); float run = hb(floor(vec3(sign(o.x), o.y * 2.45, o.z / 1.1) + 0.5) * 3.0 + 1.0), when = 0.02 + 0.80 * run + 0.10 * k, u = smoothstep(when, when + 0.075, uFull), e = 1.0 - (1.0 - u) * (1.0 - u); transformed *= step(0.01, u); transformed.z += ((1.0 - e) * 0.17 + 0.022 * k) / length(toWorld[2].xyz); }",
        grain: "{ float k = vOwnBook, j = fract(k * 37.0), i = fract(k * 91.0); vec3 a = k < 0.20 ? vec3(0.50, 0.135, 0.050) : k < 0.40 ? vec3(0.085, 0.165, 0.135) : k < 0.56 ? vec3(0.66, 0.575, 0.43) : k < 0.74 ? vec3(0.31, 0.165, 0.085) : k < 0.88 ? vec3(0.50, 0.345, 0.155) : vec3(0.105, 0.085, 0.075); a *= 0.75 + 0.5 * j; float y = vMetre.y, on = step(vMetre.x, 1.0); vec3 gilt = k > 0.40 && k < 0.56 ? vec3(0.34, 0.15, 0.07) : vec3(0.74, 0.55, 0.27); float w = clamp(1.5 - fwidth(y) * 40.0, 0.0, 1.0); float bands = (step(abs(y - 0.88), 0.008) + step(abs(y - 0.12), 0.008) + step(abs(y - 0.70), 0.006) * step(0.4, i)) * w; float label = step(abs(y - (0.60 + 0.16 * j)), 0.055) * step(0.5, i) * step(abs(vMetre.x - 0.5), 0.36); a = mix(a, gilt, on * max(bands, 0.8 * label)); if (vMetre.x > 1.5 && vMetre.x < 3.5) a = vec3(0.78, 0.70, 0.55) * (0.8 + 0.3 * step(0.5, fract(vMetre.x * 9.0))); diffuseColor.rgb = a ; }" },
    },
    sun: { dir: [0.34, 1, 0.30], colour: 0xffe9c8, power: 3.4, reach: 15 },
    fill: { sky: 0xe6e2d6, ground: 0xb59a74, power: 1.35 },
    lamps: 3,
    finish: { shafts: 0, density: "float density(vec3 p) { return smoothstep(3.3, 2.2, abs(p.x)) * (0.7 + 0.3 * sin(p.x * 1.9 + p.y * 0.4) * sin(p.z * 1.3 + p.y * 0.3)) * step(-21.0, p.z); }", bloom: 0.22, knee: 1.3, reach: 6 },
  });
  const { air, look, sun, fill, place } = T, rnd = seeded(57), M = new Matrix4(), B = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(1, 1, 1), UP = new Vector3(0, 1, 0);

  // ---- the hall ----
  T.land("floor", -3.4, 3.4, END, 14); const zAt = (i: number) => 7.6 - BW * i, wallX = [2.75, 3.45, 3.45], sides = [-1, 1];
  const bays: number[][] = [], rails: number[][] = []; for (const s of sides) for (let i = 0; i < BAYS + 1; i++) { for (let k = 0; k < 3; k++) bays.push([s * wallX[k], k * FLOOR, zAt(i), (-s * Math.PI) / 2]); for (let k = 1; k < 3; k++) rails.push([s * 2.64, k * FLOOR, zAt(i), (-s * Math.PI) / 2]); }
  // In eight blocks, so that what is behind the reader is not drawn at all.
  const block = (q: number[]) => (q[0] > 0 ? 4 : 0) + clamp(Math.floor((7.7 - q[2]) / 7), 0, 3), culled = (key: string, list: number[][], cast: boolean, set: (m: ReturnType<typeof T.many>, q: number[], i: number) => void) => { for (let b = 0; b < 8; b++) { const own = list.filter((q) => block(q) === b); if (!own.length) continue; const m = T.many(key, own.length, cast); own.forEach((q, i) => { set(m, q, i); }); m.meshes.forEach((x) => { x.computeBoundingSphere(); if (x.boundingSphere) x.boundingSphere.radius += 0.6; x.frustumCulled = true; if (key === "gallery" && x.material !== T.skin("case") && x.material !== T.skin("oak")) x.castShadow = false; x.renderOrder = key === "volume" ? -2 : key === "bay" ? -1 : 0; }); } };
  culled("bay", bays, false, (m, q, i) => { m.put(i, q[0], q[1], q[2], q[3]); }); culled("gallery", rails, true, (m, q, i) => { m.put(i, q[0], q[1], q[2], q[3]); }); place("vault", Array.from({ length: 13 }, (_, i) => [0, 3 * FLOOR + 0.05, 7.05 - 2.2 * i])); place("window", [[0, 0, END]]);

  // ---- the books: every shelf has its own turn, and the shader slides them in ----
  const spots: number[][] = []; for (const b of bays) { const k = Math.round(b[1] / FLOOR); if (b[2] > 6.6) continue; for (let j = 0; j < 6; j++) { let x = -0.5; const stop = 0.5 - (rnd() < 0.35 ? 0.1 + 0.3 * rnd() : 0); while (true) { const w = (0.024 + 0.030 * rnd()) * [1.2, 1.7, 2.2][k] * (big ? 1 : 1.35); if (x + w > stop) break; spots.push([b[0], b[1] + 0.118 + 0.4045 * j, b[2], b[3], x + w / 2, w * 0.97, 0.22 + 0.125 * rnd() ** 0.8, 0.19 + 0.05 * rnd()]); x += w; } } }
  culled("volume", spots, false, (m, [x, y, z, r, u, w, h, d], i) => { B.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, r), K.setScalar(1)); M.compose(P.set(u, 0, -0.055 - d / 2), Q.identity(), K.set(w, h, d)); m.set(i, B.multiply(M)); }); K.setScalar(1);

  // ---- the long table, with a book that is ruled and still blank ----
  place("table", [[0, 0, TABLE], [0, 0, TABLE + 5.4]]); place("lamp", [[0.28, 0.75, TABLE - 0.42, 0.2], [0, 0.75, TABLE + 4.3, Math.PI / 2], [0, 0.75, TABLE + 6.4, Math.PI / 2]]); place("open", [[0, 0.75, TABLE, 0.10, 1.25]]); const leaves = T.many("leaf", 3), HOLD = new Matrix4().compose(new Vector3(0, 0.75, TABLE), new Quaternion().setFromAxisAngle(UP, 0.10), new Vector3(1.25, 1.25, 1.25));
  place("stack", [[-0.34, 0.75, TABLE - 0.55, 0.4], [0.33, 0.75, TABLE + 0.62, 2.0], [0.2, 0.75, TABLE + 5.2, 1.1], [-0.25, 0.75, TABLE + 6.0, 0.2], [2.2, 0, 3.0, 0.5], [-2.25, 0, 0.7, 1.5]]); place("chair", [[0.92, 0, TABLE - 0.5, Math.PI / 2 + 0.2], [0.98, 0, TABLE + 0.75, Math.PI / 2 - 0.35], [-0.95, 0, TABLE - 1.0, -Math.PI / 2], [0.95, 0, TABLE + 4.6, Math.PI / 2 + 0.1], [-0.95, 0, TABLE + 5.9, -Math.PI / 2 + 0.2], [-0.95, 0, TABLE + 4.6, -Math.PI / 2 - 0.1]].map((q) => [q[0], q[1], q[2], q[3] + Math.PI]));
  place("crate", [[1.75, 0, 5.4, 0.3], [2.2, 0, 4.4, 1.2], [1.95, 0.0, 1.2, 1.5], [-2.0, 0, 4.0, 0.2], [-2.05, 0.41, 4.0, 0.42], [2.1, 0, -6.35, 1.4], [-2.1, 0, -5.2, 1.7], [-1.9, 0, -9.8, 0.3]]);
  const ladders = [T.one("ladder"), T.one("ladder")]; ladders.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * Math.PI / 2; });

  // ---- the cabinet of drawers and the tools on it ----
  place("cabinet", [[...CARDS]]); const drawers = T.many("drawer", 40), D = Array.from({ length: 40 }, (_, i) => ({ x: CARDS[0] - 0.875 + 0.25 * (i % 8), y: 0.122 + 0.172 * Math.floor(i / 8), k: rnd() })), high = 1.02;
  place("dividers", [[CARDS[0] + 0.1, high, CARDS[2] - 0.12, 0.35]]); place("square", [[CARDS[0] - 0.62, high, CARDS[2] - 0.1, 0.35], [CARDS[0] - 0.42, high + 0.007, CARDS[2] - 0.28, 2.5]]); place("rule", [[CARDS[0] - 0.2, high, CARDS[2] - 0.02, 0.12]]); place("scroll", [[CARDS[0] + 0.62, high, CARDS[2] - 0.3, 0.5], [CARDS[0] + 0.6, high, CARDS[2] - 0.21, 0.42], [CARDS[0] + 0.6, high + 0.047, CARDS[2] - 0.255, 0.46]]); place("stack", [[CARDS[0] + 0.78, high, CARDS[2] - 0.0 - 0.06, 0.2]]);

  // ---- the chair by the window, and the covers that were chosen ----
  place("armchair", [[SEAT[0], 0, SEAT[2], -0.55]]); place("standard", [[SEAT[0] + 0.72, 0, SEAT[2] - 0.75]]); place("side", [[SEAT[0] - 0.78, 0, SEAT[2] + 0.12]]); place("stack", [[SEAT[0] - 0.8, 0.56, SEAT[2] + 0.12, 0.7]]); place("rack", [[0.15, 0, END + 0.75]]);
  const shown = T.many("cover", 15); shown.meshes.forEach((m) => { m.material = T.skin("shown"); });
  T.motes({ count: big ? 260 : 120, box: [7, 6, 9], size: 0.007, colour: [1, 0.9, 0.7], drift: [0.012, -0.012, 0.01], wander: 0.2, gain: 0.35 });

  let now = 0, pull = 0, leaf = 0, turned = 0, beat = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42;
  const things: Thing[] = [
    { at: new Vector3(0, 0.8, TABLE), r: 0.6, hover: 0, on: by(2), act: () => { turned += 1; } }, { at: new Vector3(CARDS[0], 0.6, CARDS[2]), r: 1.2, hover: 0, on: by(4), act: () => { pull = 1; } },
  ];
  sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, figures: [0.94, 1.06], soon: 2, "plan-1": 3, "plan-2": 4, "plan-3": 5, close: 6 },
    drift: { close: 0.006, "plan-3": 0.02 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt; pull = Math.max(0, pull - dt * 0.28); leaf += (turned - leaf) * Math.min(1, dt * 2.2);
      full.value = 0.10 + 0.24 * smooth(0.1, 1, s) + 0.10 * smooth(1.2, 2, s) + 0.32 * smooth(2.2, 3.25, s) + 0.10 * smooth(3.3, 5, s) + 0.14 * smooth(5, 5.75, s);
      const read = smooth(1.35, 2.05, s) * 1.6 + leaf; for (let i = 0; i < 3; i++) { const u = clamp(((read - i * 0.55) % 3.2 + 3.2) % 3.2), a = mix(0.06 + i * 0.012, Math.PI - 0.06 - (2 - i) * 0.012, u * u * (3 - 2 * u)); M.compose(P.set(0, 0.018, 0), Q.setFromAxisAngle(new Vector3(0, 0, 1), a), K.setScalar(1)); leaves.set(i, M.premultiply(HOLD)); }
      const go = smooth(3.3, 4.05, s), back = 1 - 0.6 * smooth(4.3, 4.9, s); D.forEach((d, i) => { const u = clamp(smooth(d.k * 0.75, d.k * 0.75 + 0.25, go) * (d.k * 7 % 1 > 0.42 ? 1 : 0.06) * back + pull * (0.5 + 0.5 * Math.sin(i * 1.7 + t * 0.5))); drawers.put(i, d.x, d.y, CARDS[2] + 0.01 + 0.36 * u * (0.45 + 0.55 * (d.k * 13 % 1)), 0); });
      for (let i = 0; i < 15; i++) { const j = Math.floor(i / 5), u = smooth(3.9 + 0.055 * i, 4.35 + 0.055 * i, s), x = 0.15 - 0.62 + 0.31 * (i % 5); shown.set(i, M.compose(P.set(x, 0.312 + 0.5 * j + (1 - u) * 0.34, END + 0.80 + (1 - u) * 0.35), Q.setFromAxisAngle(new Vector3(1, 0, 0), -0.2), K.setScalar(Math.max(0.001, u)))); } K.setScalar(1);
      ladders[0].position.set(2.75, 0, mix(-1.2, -9.9, smooth(1.4, 3, s))); ladders[1].position.set(-2.75, 0, mix(-3, 1.4, smooth(0, 1.4, s)));

      drawers.show(s > 2.9 && s < 5);
      const shelf = during(2.5, 2.95, 3.05, 3.5, s), close = during(1.5, 1.95, 2.05, 2.5, s) + during(3.5, 3.95, 4.05, 4.5, s) + shelf, nook = during(4.5, 4.95, 5.05, 5.5, s), full6 = smooth(5.5, 6, s);
      T.ride(f, { side: 0.95, foot: 0.95, near: mix(mix(2.2, 0.7, full6), 0.3, clamp(close + nook)), far: mix(mix(9, 5, full6), 2.0, clamp(close + nook)), colour: [0.97, 0.845, 0.655], left: [0.39, 0.64], right: [0.42, 0.64], low: [0.30, 0.46] });
      const c = T.camera.position; sun.target.position.set(0, 0, clamp(c.z - 8, -12, 1)); sun.position.set(7, 22, 0).add(P.set(0, 0, sun.target.position.z + 6)); sun.intensity = 3.4 + 0.35 * Math.sin(t * 0.12); fill.intensity = 1.3;
      T.lamp(0, 0, 5.2, END + 0.8, 1.7, 1.65, 1.5, 0.05); T.lamp(1, c.x * 0.4, 2.4, c.z - 1.2, 0.35, 0.32, 0.27, 0.2); T.lamp(2, SEAT[0] + 0.72, 1.4, SEAT[2] - 0.7, 1.2 * nook, 0.8 * nook, 0.42 * nook, 0.8);
      air.body.value.set(0.0035, 0, 0, 4); air.colour.value.setRGB(0.78, 0.70, 0.57); air.glow.value.setRGB(1.0, 0.86, 0.62);
      look.exposure = 0.92; look.contrast = 0.32; look.saturation = 1.06; look.vignette = 0.10; look.shafts = big ? 0.018 * (1 - 0.7 * clamp(close)) : 0; look.veilColour.setRGB(0.83, 0.765, 0.65); sun.shadow.needsUpdate = f.probe || beat++ % 3 === 0;
    },
    dispose: T.dispose,
  };
}
