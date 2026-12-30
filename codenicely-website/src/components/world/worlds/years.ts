/**
 * "The moments that built us" (/why-codenicely).
 *
 * The camera stands outside one gate and never leaves it. Behind the gate there
 * is a house and a gulmohar tree. You see them as they are now, meet the two
 * founders under the tree, and then the years run back: one room in the rain of
 * August 2017, a sapling beside it. With each dated chapter the season turns, the
 * tree is taller and another part of the house goes up behind its scaffold. The
 * house is a figure of speech, not a building the company claims to own.
 *
 * Metres; the house front is on z = 0, the gate at z = 9.5, the camera at z = 16.
 * Parts: tools/worlds/years.py. The founders' figures: components/three/stage/founders.ts.
 */
import { CatmullRomCurve3, Group, type Object3D, SphereGeometry, TubeGeometry, Vector3 } from "three";
import type { Founder } from "@/components/three/stage/founders";
import type { StageContext } from "@/components/three/stage/stageRuntime";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const EYE: [number, number, number] = [0.6, 1.75, 16.4], TREE: [number, number, number] = [-2.3, 0, 1.3];
const look_ = (at: [number, number, number], put: number, fov: number, tall: { at?: [number, number, number]; fov: number }) => view(EYE, at, put, { fov, tall });
const HOUSE = look_([6.2, 3.5, 0], 0.32, 46, { at: [4.4, 2.8, 0], fov: 58 }), WIDE = look_([5.4, 3.6, 0], 0.3, 52, { at: [4.2, 3, 0], fov: 64 });
const PAIR = look_([3.0, 1.35, 6.0], 0.36, 21, { at: [3.0, 2.25, 6.0], fov: 30 });
/** One row for each stop: what day it is there. bloom 0..1, tall = the tree's size, up = parts of the house that stand. */
const S: { at: typeof HOUSE; day: number; gold: number; grey?: number; rain?: number; mist?: number; bloom: number; tall: number; up: number; az: number; el: number }[] = [
  { at: HOUSE, day: 0.55, gold: 0.9, bloom: 0.75, tall: 1, up: 6, az: -58, el: 13 }, // arrival
  { at: HOUSE, day: 0.8, gold: 0.5, bloom: 0.75, tall: 1, up: 6, az: -50, el: 20 }, // mission
  { at: WIDE, day: 1, gold: 0.15, bloom: 0.75, tall: 1, up: 6, az: -40, el: 32 }, // leadership
  { at: PAIR, day: 1, gold: 0.1, bloom: 0.75, tall: 1, up: 6, az: -36, el: 34 }, // the founders
  { at: PAIR, day: 1, gold: 0.1, bloom: 0.75, tall: 1, up: 6, az: -32, el: 34 },
  { at: PAIR, day: 0.9, gold: 0.35, bloom: 0.7, tall: 1, up: 6, az: -30, el: 26 },
  { at: WIDE, day: 0.7, gold: 0.5, grey: 0.4, bloom: 0.1, tall: 0.8, up: 3, az: -20, el: 26 }, // the story
  { at: HOUSE, day: 0.42, gold: 0, grey: 1, rain: 1, bloom: 0, tall: 0.24, up: 1, az: -10, el: 40 }, // 2017, August
  { at: HOUSE, day: 0.95, gold: 0.45, bloom: 0, tall: 0.38, up: 2, az: 34, el: 22 },
  { at: HOUSE, day: 1, gold: 0, bloom: 1, tall: 0.55, up: 3, az: 20, el: 50 },
  { at: HOUSE, day: 0, gold: 0.25, bloom: 0.2, tall: 0.72, up: 4, az: -30, el: 26 }, // lights on into the night
  { at: HOUSE, day: 0.7, gold: 0.55, mist: 1, bloom: 0, tall: 0.86, up: 5, az: 52, el: 13 }, // a January morning
  { at: WIDE, day: 0.85, gold: 0.35, bloom: 1, tall: 1, up: 6, az: -52, el: 22 },
  { at: WIDE, day: 1, gold: 0.05, bloom: 1, tall: 1, up: 6, az: -30, el: 38 }, // together
  { at: look_([-2.2, 2.9, 1.3], 0.2, 56, { at: [4.2, 3, 0], fov: 66 }), day: 0.95, gold: 0.2, bloom: 1, tall: 1, up: 6, az: -44, el: 28 }, // philosophy
  { at: HOUSE, day: 0.8, gold: 0.5, bloom: 1, tall: 1, up: 6, az: -52, el: 20 }, // compare
  { at: HOUSE, day: 0.5, gold: 0.95, bloom: 1, tall: 1, up: 6, az: -58, el: 12 }, // designed for
  { at: HOUSE, day: 0, gold: 0.45, bloom: 1, tall: 1, up: 6, az: -58, el: 12 }, // close
];
const row = (k: "day" | "gold" | "grey" | "rain" | "mist" | "bloom" | "tall" | "up" | "az" | "el", s: number) => along(S.map((r) => r[k] ?? 0), s);

export async function years(kit: WorldKit): Promise<World> {
  const day = { value: 1 }, gold = { value: 0 }, grey = { value: 0 }, bloom = { value: 1 }, up = { value: [0, 0, 0, 0, 0, 0, 0] }, lit = { value: 1 }, wet = { value: 0 };
  const cut = (g = "") => `if (vOwn.z > 0.0005 && vOwn.z < 0.0065 && vWorld.y > uRise[int(vOwn.z * 1000.0 + 0.5)] + 0.12 * h2(floor(vMetre * vec2(3.0, 6.0)))) discard; ${g}`;
  const T = await createSet(kit, "years", {
    stops: S.map((r) => r.at),
    far: 600,
    sway: 0.16,
    decl: "uniform float uDay, uGold, uGrey, uBloom, uLit, uWet; uniform float uRise[7];",
    uniforms: { uDay: day, uGold: gold, uGrey: grey, uBloom: bloom, uRise: up, uLit: lit, uWet: wet },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), az = atan(d.x, -d.z), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.075, 0.085, 0.15), vec3(0.012, 0.02, 0.05), smoothstep(0.0, 0.55, y)) + stars(d) * 0.8 * smoothstep(0.06, 0.35, y);
      vec3 noon = mix(vec3(0.80, 0.86, 0.88), vec3(0.16, 0.36, 0.62), smoothstep(0.0, 0.62, y));
      vec3 low = mix(mix(vec3(1.25, 0.62, 0.28), vec3(0.80, 0.50, 0.42), smoothstep(0.0, 0.2, y)), vec3(0.20, 0.27, 0.44), smoothstep(0.1, 0.6, y)) * (0.6 + 0.55 * to);
      vec3 c = mix(night, noon, uDay); c = mix(c, low * mix(0.35, 1.0, smoothstep(0.0, 0.4, uDay)), uGold * (0.4 + 0.45 * to));
      float cl = clouds(d, 0.40, uTime * 0.003); c = mix(c, mix(vec3(0.09, 0.09, 0.13), mix(vec3(1.0, 0.98, 0.95), vec3(1.25, 0.70, 0.45), uGold), clamp(uDay + uGold * 0.4, 0.0, 1.0)), 0.7 * cl);
      vec3 storm = mix(vec3(0.44, 0.47, 0.50), vec3(0.20, 0.23, 0.27), smoothstep(0.0, 0.5, y)) * (0.75 + 0.6 * fbm(d.xz / (d.y + 0.2) * 1.4 + uTime * 0.02)); c = mix(c, storm, uGrey * 0.95);
      float h = 0.020 + 0.034 * fbm(vec2(az * 5.0, 1.0)) + 0.010 * n2(vec2(az * 60.0, 2.0)), w = fwidth(d.y) + 0.0008, land = 1.0 - smoothstep(h - w, h + w, d.y);
      vec3 far = mix(vec3(0.030, 0.036, 0.055), mix(vec3(0.33, 0.42, 0.40), vec3(0.55, 0.40, 0.33), uGold), clamp(uDay + 0.15 * uGold, 0.0, 1.0)); far = mix(far, vec3(0.30, 0.34, 0.35), uGrey * 0.8);
      return mix(c, far, land * 0.92); }`,
    ground: [0.16, 0.14, 0.10],
    dresses: Object.fromEntries(Object.entries({
      wall: { colour: 0xe6dcc8, grain: "{ float a = fbm(vMetre * 0.8 + vWorld.xy * 0.3); diffuseColor.rgb *= 0.84 + 0.2 * a; diffuseColor.rgb *= 1.0 - 0.25 * smoothstep(0.6, 0.0, vWorld.y) * n2(vWorld.xy * vec2(5.0, 2.0)); diffuseColor.rgb *= 1.0 - 0.16 * uWet; }" },
      band: { colour: 0x3f6d63, grain: "diffuseColor.rgb *= 0.8 + 0.3 * fbm(vWorld.xy * 2.0);" },
      concrete: { colour: 0xa9a296, grain: "diffuseColor.rgb *= 0.78 + 0.3 * fbm(vWorld.xz * 1.6 + vWorld.y) - 0.18 * uWet;" },
      tile: { colour: 0xb5532f, sides: true, grain: "{ vec2 b = bricks(vMetre, vec2(0.22, 0.34)); diffuseColor.rgb *= (0.7 + 0.45 * b.y) * (1.0 - 0.4 * b.x); }" },
      door: { colour: 0x2d6a68, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.78 + 0.3 * n2(vMetre * vec2(30.0, 2.0));" },
      wood: { colour: 0x7a4c2a, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.66 + 0.5 * n2(vMetre * vec2(3.0, 38.0));" },
      slat: { colour: 0x9c6a3e, grain: "{ float p = vWorld.x / 0.16; diffuseColor.rgb *= 0.68 + 0.3 * h1(floor(p)) + 0.2 * n2(vec2(vWorld.x * 60.0, vWorld.y * 2.0)); diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.1, 0.0, min(fract(p), 1.0 - fract(p))) * clamp(1.5 - fwidth(p) * 3.0, 0.0, 1.0); }" },
      iron: { colour: 0x2b2b2a, rough: 0.45, shine: 0.5 },
      steel: { colour: 0xb4b3ae, rough: 0.3, metal: 0.8, shine: 0.9 },
      pane: { colour: 0x1a252b, rough: 0.05, shine: 1.5, glow: "{ float q = h2(floor(vec2(vWorld.x * 0.42, vWorld.y / 3.1)) + 3.0); vec2 r = vec2(fract(vWorld.x * 0.42), fract(vWorld.y / 3.1)); own = vec3(1.0, 0.64, 0.32) * (0.65 + 0.6 * q) * (0.55 + 0.6 * smoothstep(0.1, 0.8, r.y)) * uLit * 1.15; own *= 1.0 - 0.45 * step(h1(floor(vWorld.x * 2.6)), 0.3) * step(r.y, 0.42); }" },
      globe: { colour: 0xf2e6cf, rough: 0.25, shine: 0.7, glow: "own = mix(vec3(0.34, 0.24, 0.13), vec3(3.4, 2.2, 1.05), pow(1.0 - f, 2.0)) * uLit;" },
      bulb: { colour: 0xfff0d2, glow: "own = vec3(4.6, 3.0, 1.45) * uLit * (vOwn.z > 0.0055 && vOwn.z < 0.0065 ? 0.24 : 1.0);" },
      desk: { colour: 0x8a5a33 },
      paper: { colour: 0xefe7d6 },
      screen: { colour: 0x0c1414, glow: "own = vec3(0.45, 0.72, 0.70) * (0.35 + 0.65 * step(0.4, fract(vWorld.y * 26.0)) * h2(floor(vec2(vWorld.x * 14.0, vWorld.y * 26.0)))) * (0.4 + 0.6 * uLit);" },
      leaf: { colour: 0x5b7a33, thin: 0.5, grain: "{ float r = h2(floor(vMetre * 97.0) + floor(vWorld.xz * 2.4)); float crown = smoothstep(0.25, 0.9, n2(vWorld.xz * 1.1 + vWorld.y) + 0.25 * r); diffuseColor.rgb *= 0.62 + 0.62 * r; vec3 fl = mix(vec3(0.72, 0.10, 0.03), vec3(0.93, 0.27, 0.07), r); diffuseColor.rgb = mix(diffuseColor.rgb, fl, step(1.0 - uBloom * 0.72, 0.55 * r + 0.5 * crown)); }", move: "{ float b = smoothstep(1.5, 6.0, position.y); transformed += 0.05 * b * vec3(sin(uTime * 1.1 + position.x * 1.3), 0.5 * sin(uTime * 1.7 + position.z), sin(uTime * 0.9 + position.z * 1.6)); }" },
      far: { colour: 0x56703c, thin: 0.3, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vWorld.xy * 2.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.47, 0.42), 0.35 * uDay);" },
      bark: { colour: 0x6d5a47, grain: "diffuseColor.rgb *= 0.6 + 0.6 * n2(vMetre * vec2(20.0, 4.0));" },
      bush: { colour: 0x46662f, thin: 0.35, grain: "diffuseColor.rgb *= 0.6 + 0.7 * n2(vWorld.xz * 9.0 + vWorld.y * 7.0);" },
      flower: { colour: 0xd2552b },
      pot: { colour: 0xa8593a, grain: "diffuseColor.rgb *= 0.85 + 0.25 * n2(vMetre * 12.0);" },
      stone: { colour: 0x958a7b, rough: 0.6, shine: 0.25, grain: "{ vec2 b = bricks(vWorld.xz + vWorld.y, vec2(0.6, 0.4)); diffuseColor.rgb *= (0.72 + 0.35 * b.y) * (1.0 - 0.35 * b.x) * (1.0 - 0.25 * uWet); }" },
      solar: { colour: 0x14233a, rough: 0.12, shine: 1.3, grain: "{ vec2 g = abs(fract(vMetre * vec2(5.0, 5.0)) - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.60, 0.65), 0.45 * step(0.47, max(g.x, g.y))); }" },
      tank: { colour: 0x20211f, rough: 0.4, shine: 0.4 },
      bamboo: { colour: 0xc09a5a, grain: "diffuseColor.rgb *= 0.75 + 0.35 * n2(vMetre * vec2(4.0, 3.0));" },
      rubber: { colour: 0x181716 }, dark: { colour: 0x1c1b19, rough: 0.35, shine: 0.4 }, cloth: { colour: 0x8a3d28 },
      red: { colour: 0xc2431f, rough: 0.3, shine: 0.7 },
      blade: { colour: 0x6f8a3c, sides: true, thin: 0.4, grain: "diffuseColor.rgb *= (0.5 + 0.7 * vMetre.y) * (0.75 + 0.5 * h2(floor(vOwn.xz * 3.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.52, 0.26), 0.55 * n2(vOwn.xz * 0.35) * (1.0 - uWet));", move: "transformed.x += position.y * 0.16 * sin(uTime * 1.6 + toWorld[3].x * 0.7 + toWorld[3].z);" },
      wire: { colour: 0x1d1c1b },
      field: { colour: 0x7f8547, flat: true, rough: 0.7, shine: 0.2, mirror: [0.10, 0.5], wet: "uWet * smoothstep(0.50, 0.66, n2(vWorld.xz * 0.9)) * smoothstep(0.6, 0.0, abs(vWorld.x - 1.0 - 0.09 * (9.5 - vWorld.z)) - 1.1)", grain: `{ vec2 p = vWorld.xz; float g = fbm(p * 0.7) * 0.6 + 0.4 * n2(p * 9.0); vec3 grass = mix(vec3(0.20, 0.26, 0.10), vec3(0.44, 0.43, 0.20), g); grass = mix(grass, vec3(0.18, 0.28, 0.09) * (0.7 + 0.6 * g), uWet);
        float d = abs(p.x - 1.0 - 0.09 * (9.5 - p.y)) + 0.25 * (n2(p * 2.0) - 0.5), path = smoothstep(1.35, 1.05, d) * step(0.6, p.y) * step(p.y, 60.0); vec3 dirt = mix(vec3(0.42, 0.31, 0.21), vec3(0.58, 0.46, 0.33), fbm(p * 2.2)) * (1.0 - 0.4 * uWet);
        vec2 q = p / vec2(0.62, 0.42); q.x += 0.5 * mod(floor(q.y), 2.0); vec3 flag = vec3(0.60, 0.55, 0.48) * (0.72 + 0.35 * h2(floor(q))) * (1.0 - 0.45 * joint(q, 0.03)); path *= p.y > 9.5 ? 1.0 : 1.0; vec3 way = mix(dirt, flag, step(2.5, uRise[0]) * step(p.y, 9.6));
        float road = smoothstep(11.0, 11.5, p.y + 0.3 * n2(p)); way = mix(way, dirt * 0.95, road); diffuseColor.rgb = mix(grass, way, max(path, road)); }` },
    } as Record<string, Parameters<typeof createSet>[2]["dresses"][string]>).map(([k, d]) => [k, { ...d, grain: cut(d.grain) }])),
    sun: { dir: [-0.6, 0.4, 0.7], colour: 0xffe0b4, power: 1, reach: 20 },
    fill: { sky: 0xb8c8dc, ground: 0x7d7050, power: 0.6 },
    lamps: 6,
    mirror: { y: 0, scale: 0.3 },
    finish: { bloom: 0.34, knee: 1.3, shafts: 0, reach: 30 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(9);

  T.land("field", -160, 170, 60, -220);
  const stages = [1, 2, 3, 4, 5, 6].map((i) => { const g = T.one(`stage_${i}`); g.position.z = i * 0.001; return g; });
  const TOPS = [0, 5.4, 4.2, 6.9, 7.8, 11, 6.2];
  const poles = T.many("scaffold", 5);
  const tree = T.one("gulmohar");
  tree.position.set(...TREE);
  // The globes on the gate posts are blown glass, not cut: brightest where the flame is, softer towards the rim.
  T.parts.set("yard", (T.parts.get("yard") ?? []).filter((p) => p.material !== "bulb"));
  T.place("yard", [[0, 0, 9.5]]);
  for (const x of [-1.2, 3.2]) T.own(new SphereGeometry(0.155, 32, 24), "globe").position.set(x, 1.53, 9.5);
  const seat = T.one("bench");
  seat.position.set(-3.8, 0, 2.7);
  seat.rotation.y = 0.35;
  const cycle = T.one("bicycle");
  cycle.position.set(6.3, 0, 10.05);
  cycle.rotation.y = 0.05;
  T.place("bush", [[12.5, 0, 8.4, 0, 1.1], [15.5, 0, 8.6, 1, 1.4], [-7, 0, 8.6, 2, 1.2], [-11, 0, 8.3, 4, 1.5], [18, 0, 4.4, 2, 1.7], [0.2, 0, -0.6, 3, 0.8]]);
  T.place("fartree", Array.from({ length: kit.tier === 2 ? 46 : 26 }, () => { const x = -90 + rnd() * 190, z = -16 - rnd() * rnd() * 90 - Math.max(0, 12 - Math.abs(x - 4)) * 0.6, k = 0.8 + rnd() * 0.9; return [x, 0, z, rnd() * 6, k, k * (0.8 + 0.5 * rnd())]; }), false);
  T.place("pole", [[21, 0, 10.4], [-19, 0, 10.4], [62, 0, 10.4]]);
  for (const dx of [-0.65, 0, 0.65]) for (const [a, b] of [[-19, 21], [21, 62]]) {
    const p = Array.from({ length: 9 }, (_, i) => new Vector3(mix(a, b, i / 8), 7.25 - 4 * 0.75 * (i / 8) * (1 - i / 8), 10.4 + dx));
    T.own(new TubeGeometry(new CatmullRomCurve3(p), 24, 0.012, 4), "wire", false);
  }
  const tufts: number[][] = [];
  while (tufts.length < (kit.tier === 2 ? 1700 : 700)) { const z = 10.4 - rnd() * 16, x = -16 + rnd() * 38; if (Math.abs(x - 1 - 0.09 * (9.5 - z)) < 1.3 || (z < 1.2 && x > 0.6)) continue; const k = 0.7 + rnd() * 0.9; tufts.push([x, 0, z, rnd() * 6, k, k]); }
  T.place("tuft", tufts, false);
  // A string of lamps from the house to the tree, for the evenings.
  const string = new Group();
  scene.add(string);
  const A = new Vector3(1.2, 5.2, 1.4), B = new Vector3(TREE[0] + 0.6, 4.3, TREE[2] + 0.6), C = new Vector3(3.2, 2.6, 9.4);
  for (const [a, b, sag] of [[A, B, 0.7], [B, C, 1]] as const) {
    const pt = (t: number) => new Vector3().lerpVectors(a, b, t).add(new Vector3(0, -4 * sag * t * (1 - t), 0));
    T.own(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => pt(i / 10))), 30, 0.008, 4), "wire", false, string);
    for (let i = 1; i < 12; i++) { const p = pt(i / 12), m = T.own(new TubeGeometry(new CatmullRomCurve3([p.clone().add(new Vector3(0, -0.02, 0)), p.clone().add(new Vector3(0, -0.1, 0))]), 2, 0.035, 7), "bulb", false, string); void m; }
  }
  const drops = T.rain(kit.tier === 2 ? 2600 : 900, [26, 14, 26], [0.30, 0.34, 0.38], 0.1);
  const petals = T.motes({ count: kit.tier === 2 ? 220 : 90, box: [15, 7, 15], size: 0.045, colour: [0.82, 0.24, 0.07], drift: [0.35, -0.42, 0.1], wander: 0.6, gain: 0.7, solid: true });
  const birds = T.flock({ count: 11, at: [14, 13, -22], round: 20, size: 0.55, colour: [0.13, 0.12, 0.12] });

  // ---- the founders, as their approved figures; fetched once the place itself is standing ----
  const cast = new Group();
  cast.visible = false;
  scene.add(cast);
  let both: Founder[] = [], gone = false;
  const visitor = new Vector3(), heads = [new Vector3(2.6, 1.5, 6.05), new Vector3(3.42, 1.52, 5.95)];
  void (async () => {
    const [{ GLTFLoader }, { MeshoptDecoder }, { loadFounders }] = await Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js"), import("@/components/three/stage/founders")]);
    const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const model = async (n: string) => { const { scene: g } = await gltf.loadAsync(`/3d/models/${n}.glb`); g.traverse((o: Object3D) => { o.castShadow = o.receiveShadow = true; }); return g; };
    const { meghal, ujjwal } = await loadFounders({ still: false, model } as unknown as StageContext, 0.0105);
    if (gone) return;
    both = [meghal, ujjwal];
    both.forEach((f, i) => {
      for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) f.pose(j, 0, 0, 0);
      f.pose("shoulderL", 0.05, 0, 0.1); f.pose("shoulderR", 0.05, 0, -0.1); f.pose("elbowL", -0.18); f.pose("elbowR", -0.18);
      f.root.position.set(heads[i].x, 0.77, heads[i].z);
      f.root.rotation.y = i ? -0.3 : 0.45;
      cast.add(f.root);
    });
  })();

  let now = 0, turn = 0, line = 1, shake = 0;
  const level = { v: 1, off: false };
  const things: Thing[] = [
    { at: new Vector3(TREE[0], 4.6, TREE[2]), r: 2.6, hover: 0, act: () => { shake = 1; } },
    { at: new Vector3(4.6, 1.8, 0), r: 2.4, hover: 0, act: () => { level.off = !level.off; } },
    ...heads.map((h, i): Thing => ({ at: new Vector3(h.x, 1.1, h.z), r: 0.5, hover: 0, on: () => now < 6 || now > 12.7, act: () => both[i]?.play(i ? "nod" : "explain") })),
  ];
  const dir = new Vector3();

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, mission: 1, leadership: 2, "founder-0": [2.95, 3.05], "founder-1": [3.95, 4.05], belief: 5, story: 6, "year-0": [6.95, 7.05], "year-1": [7.95, 8.05], "year-2": [8.95, 9.05], "year-3": [9.95, 10.05], "year-4": [10.95, 11.05], "year-5": [11.95, 12.05], team: 13, philosophy: [13.95, 14.05], compare: 15, designed: [15.95, 16.05], close: 17 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const s = now, d = row("day", s), g = row("gold", s), gy = row("grey", s), rainy = row("rain", s), mist = row("mist", s), near = during(2.1, 2.8, 5.2, 5.8, s);
      day.value = d;
      gold.value = g;
      grey.value = gy;
      wet.value = rainy;
      bloom.value = row("bloom", s);
      const a = (row("az", s) * Math.PI) / 180, e = (row("el", s) * Math.PI) / 180;
      dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
      air.sun.value.copy(dir);
      const pale = smooth(0.35, 0.62, d) * (1 - gy);
      const m = T.ride(f);
      if (!f.probe) {
        level.v += ((level.off ? 0.06 : 1) - level.v) * (1 - Math.exp(-m.dt * 6));
        shake = Math.max(0, shake - m.dt * 0.3);
      }
      const n = 1 - d;
      lit.value = level.v * mix(0.16, 1, clamp(n * 1.25 + gy * 0.45));
      sun.intensity = 4.3 * smooth(0.05, 0.6, d) * (1 - 0.92 * gy) * (1 - 0.35 * mist) + 0.35 * n * (1 - gy);
      sun.color.setRGB(mix(0.5, 1, smooth(0, 0.3, d)), mix(0.6, mix(0.92, 0.64, g), smooth(0, 0.3, d)), mix(0.95, mix(0.80, 0.34, g), smooth(0, 0.3, d)));
      fill.intensity = mix(0.34, 1.15, d) + 0.3 * gy;
      fill.color.setRGB(mix(0.42, 0.78, d), mix(0.5, 0.84, d), mix(0.8, 0.95, d));
      fill.groundColor.setRGB(mix(0.10, 0.46, d), mix(0.09, 0.41, d), mix(0.10, 0.27, d));
      air.body.value.set(0.0012 + 0.006 * gy + 0.024 * mist, 0.02 + 0.10 * mist, 0, mix(20, 3.5, mist));
      air.colour.value.setRGB(mix(0.05, mix(0.72, 0.46, gy), d + gy * 0.4), mix(0.055, mix(0.75, 0.50, gy), d + gy * 0.4), mix(0.09, mix(0.76, 0.53, gy), d + gy * 0.4));
      air.glow.value.setRGB(mix(0.08, 1.15, d) * (1 - 0.6 * gy), mix(0.06, mix(1.0, 0.76, g), d) * (1 - 0.55 * gy), mix(0.07, mix(0.86, 0.45, g), d) * (1 - 0.5 * gy));
      look.exposure = 1;
      look.contrast = 0.34;
      look.saturation = mix(1.1, 0.9, gy);
      look.vignette = 0.22 * (1 - pale);
      drops.gain.value = rainy;
      drops.mesh.visible = rainy > 0.01;
      petals.gain.value = 0.55 * bloom.value * (1 - gy) * smooth(0.15, 0.5, d) + shake;
      birds.mesh.visible = d > 0.3 && gy < 0.6;

      // ---- the years ----
      const k = row("tall", s);
      tree.scale.set(k, k * mix(1.12, 1, k), k);
      const built = row("up", s);
      up.value[0] = built;
      stages.forEach((q, i) => { const p = clamp(built - i), h = p >= 1 ? 99 : p * TOPS[i + 1]; up.value[i + 1] = h; q.visible = p > 0; });
      const bay = [[1.0, 0.35, 0], [6.0, 0.35, 0], [2.6, 0.5, 3.2], [11.4, 1.35, 0], [3.0, 0.2, 6.2]];
      bay.forEach(([x, z, y], i) => { const p = clamp(built - i), q = smooth(0.02, 0.16, p) * (1 - smooth(0.84, 0.98, p)); poles.put(i, x, y - (1 - q) * 3.4, z, 0, q > 0.01 ? 1 : 0.0001); });
      string.visible = k > 0.68 && built > 2.95;
      seat.visible = k > 0.4;
      cycle.visible = s < 5.9 || s > 6.9;

      // ---- the two of them ----
      cast.visible = (s < 6.2 || s > 12.7) && both.length > 0;
      if (cast.visible) {
        visitor.copy(m.eye).add(dir.set(f.px * 2.4, -f.py * 1.2, 0));
        const talking = near < 0.5 || s > 4.6;
        both.forEach((p, i) => p.update(f.time, m.dt, talking ? heads[1 - i] : visitor, 0));
        turn += ((talking ? 1 : 0) - turn) * (1 - Math.exp(-m.dt * 2));
        both[0].root.rotation.y = mix(0.32, 1.0, turn);
        both[1].root.rotation.y = mix(-0.32, -1.0, turn);
        if (!f.probe && f.time > line) { line = f.time + 5 + 3 * Math.abs(Math.sin(f.time)); both[0].play("explain"); setTimeout(() => both[1]?.play("nod"), 1500); }
      }

      const w = lit.value;
      T.lamp(0, 3.1, 2.1, 0.9, 1.7 * w, 1.05 * w, 0.5 * w, 0.14);
      T.lamp(1, 8.4, 2.1, 1.0, built > 1.5 ? 1.7 * w : 0, built > 1.5 ? 1.05 * w : 0, built > 1.5 ? 0.5 * w : 0, 0.12);
      T.lamp(2, 6.3, 5.4, 0.3, built > 2.5 ? 1.3 * w : 0, built > 2.5 ? 0.8 * w : 0, built > 2.5 ? 0.38 * w : 0, 0.12);
      T.lamp(3, 14, 2.4, 2.4, built > 3.5 ? 2.2 * w : 0, built > 3.5 ? 1.4 * w : 0, built > 3.5 ? 0.7 * w : 0, 0.07);
      T.lamp(4, 1, 1.9, 9.9, 1.0 * w, 0.64 * w, 0.32 * w, 0.12);
      T.lamp(5, -1.2, 3.2, 3.6, string.visible ? 1.2 * w : 0, string.visible ? 0.76 * w : 0, string.visible ? 0.36 * w : 0, 0.08);
      if (f.probe) return;
      if (rainy > 0.02) T.reflect();
    },
    dispose: () => { gone = true; T.dispose(); },
  };
}
