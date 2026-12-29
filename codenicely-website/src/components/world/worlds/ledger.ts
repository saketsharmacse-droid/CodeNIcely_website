/**
 * "The journey of creation: financial architecture" (/case-studies/gimbooks).
 *
 * Before opening time in a corner shop. A year of paper bills blows about the
 * counter. Storey by storey they find their places and become one ordered
 * building, a paper house with its rooms lit, while the shutter goes up and the
 * day passes in the street. At closing time the camera walks out over the
 * counter and looks back in at it. An invented shop, not a real one; the paper
 * house is a figure of speech for the product, and no product screen is shown.
 *
 * Metres; the counter top is y = 0, the street lies towards -z, the house stands
 * at HOME. Parts: tools/worlds/ledger.py.
 */
import { Euler, Matrix4, PlaneGeometry, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const HOME: [number, number, number] = [0.3, 0, 0.02], H = 0.165, STOREYS = 7;
type P3 = [number, number, number];
const go = (eye: P3, see: P3, put: number, fov: number, tall?: { eye?: P3; at?: P3; fov?: number }) => view(eye, see, put, { fov, tall });
const S = [
  { at: go([-0.12, 0.4, 1.5], [0.3, 0.27, 0], 0.4, 42, { eye: [0.3, 0.5, 1.6], at: [0.3, 0.2, 0], fov: 46 }), up: 0, open: 0.1, day: 0.25, gold: 0.4 }, // arrival
  { at: go([0.78, 0.2, 0.86], [0.26, 0.16, -0.05], 0.38, 44, { eye: [0.5, 0.36, 1.1], at: [0.26, 0.1, 0], fov: 46 }), up: 0, open: 0.14, day: 0.3, gold: 0.5 }, // figures
  { at: go([-0.36, 0.34, 1.12], [0.2, 0.2, -0.3], 0.38, 46, { eye: [0, 0.42, 1.3], at: [0.25, 0.16, 0], fov: 46 }), up: 0.5, open: 0.24, day: 0.4, gold: 0.7 }, // context
  { at: go([0.98, 0.62, 0.86], [0.24, 0.1, 0], 0.36, 44, { eye: [0.7, 0.8, 1.1], at: [0.26, 0.08, 0], fov: 46 }), up: 1.2, open: 0.36, day: 0.55, gold: 0.8 }, // challenge
  { at: go([0.02, 0.32, 1.12], [0.28, 0.26, 0], -0.36, 44, { eye: [0.3, 0.46, 1.25], at: [0.3, 0.22, 0], fov: 46 }), up: 2.4, open: 0.52, day: 0.8, gold: 0.6 }, // requirements
  { at: go([-0.02, 0.3, 1.32], [0.3, 0.36, 0], 0.36, 46, { eye: [0.3, 0.42, 1.45], at: [0.3, 0.3, 0], fov: 48 }), up: 3.6, open: 0.7, day: 0.95, gold: 0.4 }, // solution
  { at: go([0.62, 0.5, 1.28], [0.3, 0.46, 0], -0.36, 48, { eye: [0.4, 0.55, 1.55], at: [0.3, 0.4, 0], fov: 50 }), up: 5, open: 0.86, day: 1, gold: 0.2 }, // features
  { at: go([0.0, 0.66, 0.74], [0.3, 0.6, 0], 0.4, 44, { eye: [0.2, 0.7, 1.0], at: [0.3, 0.5, 0], fov: 48 }), up: 6, open: 1, day: 1, gold: 0.1 }, // engineering
  { at: go([-0.06, 0.16, 1.5], [0.3, 0.64, 0], 0.36, 54, { eye: [0.25, 0.3, 1.75], at: [0.3, 0.5, 0], fov: 56 }), up: 7.6, open: 1, day: 1, gold: 0.15 }, // impact
  { at: go([1.12, 0.86, 0.94], [0.3, 0.56, 0], 0.34, 52, { eye: [0.7, 0.8, 1.55], at: [0.3, 0.48, 0], fov: 54 }), up: 9, open: 1, day: 0.95, gold: 0.35 }, // built
  { at: go([-0.3, 0.72, 1.3], [0.3, 0.62, 0], 0.34, 54, { eye: [0.1, 0.8, 1.7], at: [0.3, 0.5, 0], fov: 56 }), up: 9, open: 1, day: 0.32, gold: 1 }, // quote
  { at: go([-1.5, 0.72, -7.2], [0.1, 0.72, -2.6], 0.34, 44, { eye: [-0.3, 0.8, -8.4], at: [0.1, 0.5, -2.6], fov: 48 }), up: 9, open: 1, day: 0, gold: 0.5 }, // close, from the street
];
const row = (k: "up" | "open" | "day" | "gold", s: number) => along(S.map((r) => r[k]), s);

export async function ledger(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, day = { value: 0 }, gold = { value: 0 }, lit = { value: 0 }, inn = { value: 1 }, blow = { value: 1 };
  const T = await createSet(kit, "ledger", {
    stops: S.map((r) => r.at),
    far: 200,
    sway: 0.05,
    decl: "uniform float uDay, uGold, uLit, uIn, uBlow; varying float vPick;",
    uniforms: { uDay: day, uGold: gold, uLit: lit, uIn: inn, uBlow: blow },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0);
      vec3 night = mix(vec3(0.10, 0.10, 0.17), vec3(0.018, 0.026, 0.065), smoothstep(0.0, 0.6, y)) + stars(d) * 0.5 * smoothstep(0.1, 0.4, y);
      vec3 noon = mix(vec3(0.92, 0.92, 0.88), vec3(0.24, 0.44, 0.66), smoothstep(0.0, 0.7, y)), low = mix(vec3(1.30, 0.66, 0.30), vec3(0.36, 0.34, 0.48), smoothstep(0.0, 0.55, y));
      return mix(mix(night, noon, uDay), low, uGold * mix(0.35, 0.75, uDay)); }`,
    ground: [0.12, 0.09, 0.07],
    dresses: {
      wall: { colour: 0xd8c7a6, grain: "diffuseColor.rgb *= 0.78 + 0.3 * fbm(vWorld.xy * 1.3 + vWorld.z);" },
      teal: { colour: 0x3a6f68, rough: 0.55, shine: 0.3, grain: "diffuseColor.rgb *= 0.74 + 0.36 * fbm(vWorld.xy * 2.0 + vWorld.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.55, 0.42), 0.6 * smoothstep(0.72, 0.8, n2(vWorld.zy * 9.0 + vWorld.x)));" },
      floor: { colour: 0x8d7a64, rough: 0.6, shine: 0.3, grain: "{ vec2 q = vWorld.xz / 0.4; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.55, 0.42, 0.36), step(0.5, fract((floor(q.x) + floor(q.y)) * 0.5))) * (0.8 + 0.25 * n2(vWorld.xz * 5.0)); }" },
      wood: { colour: 0x9a6236, rough: 0.42, shine: 0.55, grain: "{ float g = n2(vMetre * vec2(26.0, 2.2) + floor(vWorld.z / 0.14) * 7.0); diffuseColor.rgb *= 0.58 + 0.5 * g + 0.18 * n2(vMetre * vec2(160.0, 7.0)); float ring = length(vWorld.xz - vec2(-0.05, 0.22)); diffuseColor.rgb *= 1.0 - 0.25 * smoothstep(0.006, 0.0, abs(ring - 0.045)); }" },
      woodd: { colour: 0x5f3b22, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb *= 0.66 + 0.5 * n2(vMetre * vec2(40.0, 3.0));" },
      iron: { colour: 0x4c4a46, rough: 0.5, shine: 0.4 },
      slat: { colour: 0x9a9b96, rough: 0.35, metal: 0.6, shine: 0.7, sides: true, grain: "diffuseColor.rgb *= 0.7 + 0.35 * fbm(vec2(vMetre.x * 2.0, vWorld.y * 3.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.20, 0.12), 0.5 * smoothstep(0.62, 0.78, n2(vWorld.xy * vec2(3.0, 9.0))));" },
      brass: { colour: 0xc59a4e, rough: 0.24, metal: 0.9, shine: 1.15, grain: "diffuseColor.rgb *= 0.82 + 0.25 * n2(vWorld.xy * 40.0);" },
      tin: { colour: 0xb7b2a6, rough: 0.3, metal: 0.7, shine: 0.8 },
      carton: { colour: 0xffffff, rough: 0.6, shine: 0.25, grain: "{ vec2 q = floor(vWorld.zy * vec2(3.1, 2.6) + vWorld.x); float r = h2(q + 1.0); vec3 c = r < 0.22 ? vec3(0.62, 0.16, 0.08) : r < 0.4 ? vec3(0.78, 0.52, 0.15) : r < 0.58 ? vec3(0.14, 0.32, 0.29) : r < 0.76 ? vec3(0.77, 0.70, 0.56) : vec3(0.36, 0.13, 0.12); diffuseColor.rgb = mix(c, vec3(0.86, 0.80, 0.68), step(0.55, fract(vMetre.y * 9.0)) * step(fract(vMetre.y * 9.0), 0.86) * 0.85) * (0.85 + 0.2 * n2(vMetre * 20.0)); }" },
      label: { colour: 0xffffff, rough: 0.5, shine: 0.35, grain: "{ vec2 q = floor(vWorld.zy * vec2(2.7, 2.6) + vWorld.x * 2.0); float r = h2(q + 7.0); vec3 c = r < 0.25 ? vec3(0.80, 0.42, 0.12) : r < 0.5 ? vec3(0.10, 0.25, 0.36) : r < 0.75 ? vec3(0.66, 0.13, 0.07) : vec3(0.25, 0.40, 0.20); float f = fract(vMetre.y * 7.0); diffuseColor.rgb = mix(c, vec3(0.90, 0.84, 0.72), step(0.3, f) * step(f, 0.5)); }" },
      jar: { colour: 0xcfe0dc, rough: 0.05, shine: 1.6, glass: 0.22 },
      sweet: { colour: 0xffffff, rough: 0.35, shine: 0.6, grain: "{ float r = h2(floor(vWorld.xy * 75.0) + floor(vWorld.z * 75.0)); diffuseColor.rgb = r < 0.3 ? vec3(0.80, 0.22, 0.08) : r < 0.55 ? vec3(0.90, 0.62, 0.14) : r < 0.8 ? vec3(0.26, 0.46, 0.22) : vec3(0.86, 0.80, 0.70); }" },
      grain: { colour: 0xc59a5a, grain: "diffuseColor.rgb *= 0.62 + 0.6 * h2(floor(vWorld.xz * 170.0) + floor(vWorld.y * 170.0));" },
      spice: { colour: 0xb4531c, grain: "diffuseColor.rgb *= 0.74 + 0.4 * n2(vWorld.xz * 120.0 + vWorld.y * 60.0);" },
      sack: { colour: 0xb39b6d, grain: "diffuseColor.rgb *= 0.70 + 0.2 * step(0.5, fract(vMetre.x * 110.0)) + 0.2 * step(0.5, fract(vMetre.y * 110.0));" },
      cloth: { colour: 0x8a3d28 }, steel: { colour: 0xb4b3ae, rough: 0.25, metal: 0.8, shine: 1 }, dark: { colour: 0x1b1b1a, rough: 0.35, shine: 0.6 },
      bulb: { colour: 0xfff0d2, glow: "own = vec3(5.0, 3.3, 1.6) * uIn;" },
      sheets: { colour: 0xefe6d2, sides: true, thin: 0.25, grain: "diffuseColor.rgb *= 0.86 + 0.16 * h1(floor(vWorld.y / 0.0016)) - 0.08 * n2(vWorld.xz * 40.0);" },
      lantern: { colour: 0xf4e4c2, glow: "{ float f = floor((vWorld.y + 0.02) / 0.165), r = h1(f * 3.7 + 1.0); own = vec3(1.7, 0.98, 0.42) * (0.42 + 0.5 * n2(vWorld.xy * 26.0) + 0.25 * r) * uLit; if (vWorld.z < -2.0) own = vec3(1.2, 0.75, 0.36) * (1.0 - uDay) * 0.8; }" },
      string: { colour: 0xa8472a },
      shopf: { colour: 0xffffff, grain: "{ float r = floor((vWorld.x + 12.0) / 4.8); vec3 c = r < 1.0 ? vec3(0.72, 0.60, 0.42) : r < 2.0 ? vec3(0.42, 0.56, 0.54) : r < 3.0 ? vec3(0.76, 0.70, 0.60) : r < 4.0 ? vec3(0.70, 0.42, 0.30) : vec3(0.62, 0.62, 0.52); diffuseColor.rgb = c * (0.72 + 0.4 * fbm(vWorld.xy * 0.9)) * (1.0 - 0.25 * smoothstep(1.2, 0.0, vWorld.y + 1.0)); }" },
      road: { colour: 0x8d8375, flat: true, rough: 0.7, shine: 0.25, grain: "diffuseColor.rgb *= 0.66 + 0.4 * fbm(vWorld.xz * 0.9) + 0.2 * n2(vWorld.xz * 18.0);" },
      paint: { colour: 0xb0432a, rough: 0.3, shine: 0.8 }, tyre: { colour: 0x181716 }, chrome: { colour: 0xc4c2bb, rough: 0.2, metal: 0.8, shine: 1 },
      awn: { colour: 0xb9502c, sides: true, thin: 0.3, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.77, 0.65), step(0.5, fract(vWorld.x / 0.6)));" }, tile: { colour: 0x8f4a30, sides: true },
      glassy: { colour: 0x32403a, rough: 0.1, shine: 1 }, key: { colour: 0x4d4a45, rough: 0.5 }, leafy: { colour: 0x4d6a30 },
      screen: { colour: 0x10181a, rough: 0.05, shine: 1.2, glow: "own = mix(vec3(0.10, 0.34, 0.30), vec3(0.75, 0.42, 0.18), smoothstep(0.0, 0.16, vWorld.y)) * 0.8;" },
      bill: {
        colour: 0xf3ebda, sides: true, thin: 0.35,
        vert: "varying float vPick; uniform float uBlow;",
        move: "{ vPick = fract(float(gl_InstanceID) * 0.618 + 0.11); float c = (vPick - 0.35) * 5.0 * mix(0.35, 1.0, uBlow); transformed.z += c * (position.y * position.y * 1.6 + position.x * position.y * 1.4); }",
        grain: `{ vec2 q = vMetre; float t = vPick; vec3 p = diffuseColor.rgb * mix(vec3(1.0), t < 0.12 ? vec3(1.0, 0.80, 0.78) : t < 0.24 ? vec3(0.96, 0.93, 0.70) : vec3(1.0), 0.75); vec3 ink = vec3(0.16, 0.15, 0.20); float fw = fwidth(q.y), sharp = clamp(1.6 - fw * 60.0, 0.0, 1.0);
          float head = step(0.86, q.y) * step(q.y, 0.93) * step(0.12, q.x) * step(q.x, 0.52 + 0.3 * h1(t * 9.0)); float rowy = q.y * 15.0, line = step(0.30, fract(rowy)) * step(fract(rowy), 0.58) * step(0.22, q.y) * step(q.y, 0.78);
          float words = step(0.10, q.x) * step(q.x, 0.24 + 0.32 * h1(floor(rowy) + t * 31.0)) * step(0.25, h2(floor(vec2(q.x * 42.0, rowy)) + t * 7.0)); float sums = step(0.72, q.x) * step(q.x, 0.90) * step(0.2, h2(floor(vec2(q.x * 48.0, rowy)) + t * 3.0));
          float rule = smoothstep(0.004 + fw, 0.002, abs(q.y - 0.81)) + smoothstep(0.004 + fw, 0.002, abs(q.y - 0.19)); float total = step(0.09, q.y) * step(q.y, 0.15) * step(0.62, q.x) * step(q.x, 0.90);
          p = mix(p, ink, sharp * clamp(head * 0.85 + line * (words * 0.62 + sums * 0.75) + rule * 0.55 + total * 0.9, 0.0, 1.0)); p = mix(p, ink, (1.0 - sharp) * 0.16 * step(0.2, q.y));
          float r = length((q - vec2(0.34, 0.16)) * vec2(1.0, 1.4)); p = mix(p, vec3(0.70, 0.16, 0.07), 0.75 * step(0.72, h1(t * 17.0)) * (smoothstep(0.014, 0.006, abs(r - 0.12)) + step(r, 0.07) * step(0.5, n2(q * 60.0)))); diffuseColor.rgb = p; }`,
      },
    },
    sun: { dir: [-0.32, 0.44, -1], colour: 0xffd9a4, power: 4, reach: 4 },
    fill: { sky: 0xb8c8dc, ground: 0x8a6a48, power: 0.6 },
    lamps: 4,
    finish: { shafts: 0.09, density: "float density(vec3 p) { return smoothstep(-2.7, -2.3, p.z) * (0.6 + 0.4 * smoothstep(1.4, 0.0, p.y)); }", bloom: 0.34, knee: 1.3, reach: 6 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(8);
  for (const p of ["room", "shelves", "counter", "things", "sacks", "street", "scooter", "front"]) T.one(p);
  T.place("spike", [[0.72, 0, 0.27], [-0.02, 0, 0.3]]);
  T.place("lamp", [[-0.34, 0.98, -0.12], [0.62, 0.98, -0.12], [0.1, 1.1, -1.7]], false);
  const N = 36, slats = T.many("slat", N), storeys = T.many("storey", STOREYS), roof = T.one("roof");

  // ---- the bills: where each one starts, and the place that is waiting for it ----
  const sheet = new PlaneGeometry(0.105, 0.148, 3, 6);
  T.parts.set("bill", [{ geometry: sheet, material: "bill" }]);
  type Bill = { a: Vector3; qa: Quaternion; b: Vector3; qb: Quaternion; t: number; fly: number; o: number; r: number };
  const bills: Bill[] = [], e = new Euler(), q0 = (x: number, y: number, z: number) => new Quaternion().setFromEuler(e.set(x, y, z, "YXZ"));
  const add = (b: Vector3, qb: Quaternion, t: number) => {
    const fly = rnd() < 0.3 ? 1 : 0, a = new Vector3(), n = bills.length;
    if (fly) a.set(rnd() * 6.283, 0.12 + rnd() * 0.75, 0.24 + rnd() * 0.75);
    else { const g = Math.sqrt(-2 * Math.log(rnd() + 0.001)) * 0.21, h = rnd() * 6.283; a.set(clamp(HOME[0] - 0.02 + Math.cos(h) * g * 1.5, -0.45, 1.1), 0, clamp(0.02 + Math.sin(h) * g, -0.34, 0.36)); a.y = 0.006 + 0.17 * Math.exp(-(((a.x - 0.28) / 0.24) ** 2) - ((a.z / 0.18) ** 2)) * rnd(); }
    bills.push({ a, qa: fly ? new Quaternion() : q0(-Math.PI / 2 + (rnd() - 0.5) * (a.y > 0.03 ? 0.9 : 0.12), 0, rnd() * 6.3), b, qb, t, fly, o: n * 0.37, r: rnd() });
  };
  for (let j = 0; j < STOREYS; j++) {
    const y = j * H + 0.03 + 0.069;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) add(new Vector3(HOME[0] - 0.172 + (i * 0.344) / 8, y, HOME[2] + s * 0.142), q0(0, (s > 0 ? 0 : Math.PI) + 0.95, 0), j + 0.15 + rnd() * 0.75);
      for (let i = 0; i < 6; i++) add(new Vector3(HOME[0] + s * 0.192, y, HOME[2] - 0.11 + (i * 0.22) / 5), q0(0, (s * Math.PI) / 2 + 0.95, 0), j + 0.15 + rnd() * 0.75);
    }
  }
  const piles = [[-0.05, -0.2], [0.72, -0.22], [-0.24, 0.14], [0.66, 0.12]];
  while (bills.length < (big ? 560 : 380)) { const k = bills.length % 4, m = Math.floor(bills.length / 4) - 50; add(new Vector3(piles[k][0] + (rnd() - 0.5) * 0.004, 0.002 + Math.max(0, m) * 0.0011, piles[k][1] + (rnd() - 0.5) * 0.004), q0(-Math.PI / 2, 0, 0.1 * (k - 1.5) + (rnd() - 0.5) * 0.05), 1 + rnd() * 6); }
  const paper = T.many("bill", bills.length);
  const dust = T.motes({ count: big ? 380 : 140, box: [2.4, 1.6, 2.6], size: 0.0035, colour: [1, 0.86, 0.62], drift: [0.008, 0.012, 0.006], wander: 0.08, gain: 0.5 });

  let now = 0, gust = 0, wasUp = -1, wasOpen = -1, spin = 0;
  const things: Thing[] = [
    { at: new Vector3(HOME[0], 0.4, HOME[2]), r: 0.34, hover: 0, on: () => now < 10.5, act: () => { gust = 1; } },
    { at: new Vector3(-0.62, 0.2, -0.1), r: 0.2, hover: 0, on: () => now < 10.5, act: () => { gust = 0.5; } },
  ];
  const M = new Matrix4(), pos = new Vector3(), mid = new Vector3(), Q = new Quaternion(), Qa = new Quaternion(), one = new Vector3(1, 1, 1), dir = new Vector3();

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, figures: 1, context: 2, challenge: 3, needs: [3.95, 4.05], solution: 5, features: [5.95, 6.05], engineering: [6.95, 7.05], impact: [7.95, 8.05], built: [8.95, 9.05], quote: 10, close: 11 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const s = now, d = row("day", s), g = row("gold", s), up = row("up", s), open = row("open", s), out = smooth(10.35, 10.75, s), t = f.time;
      day.value = d; gold.value = g;
      const a = ((s < 9 ? mix(-26, 14, s / 9) : mix(14, 30, s - 9)) * Math.PI) / 180, el = ((s < 9 ? mix(17, 25, during(3, 6, 7, 9, s)) : 12) * Math.PI) / 180;
      air.sun.value.copy(dir.set(Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el)));
      const pale = smooth(0.62, 0.9, d) * (1 - out);
      // The counter is close and the street is far: what gathers behind the words starts just past the counter's edge.
      T.ride(f, { side: 0.95, foot: 0.93, near: mix(0.06, 1.2, out), far: mix(mix(0.34, 1.5, smooth(5.6, 7, s)), 5.5, out), colour: [mix(0.034, 0.80, pale), mix(0.026, 0.735, pale), mix(0.022, 0.63, pale)], left: [0.36, 0.64], right: [0.36, 0.64] }, (m) => {
        // On the way out the camera clears the paper house and the lamps.
        const over = during(10.0, 10.35, 10.55, 10.85, s);
        m.eye.x += -0.55 * over; m.eye.y += 0.12 * over;
      });
      if (!f.probe) gust = Math.max(0, gust - f.dt * 0.35);
      const inside = 1 - out;
      inn.value = mix(1, 0.4, smooth(0.5, 1, d));
      lit.value = smooth(0.4, 3, up) * mix(1.25, 0.5, smooth(0.5, 1, d)) * (1 + 0.5 * out);
      sun.intensity = 5.2 * smooth(0.02, 0.6, d) * mix(1, 0.75, g);
      sun.color.setRGB(1, mix(0.92, 0.62, g), mix(0.80, 0.32, g));
      fill.intensity = mix(0.16, mix(0.34, 0.95, smooth(0.1, 0.9, open)), d);
      fill.color.setRGB(mix(0.42, 0.86, d), mix(0.46, 0.84, d), mix(0.72, 0.84, d));
      fill.groundColor.setRGB(mix(0.16, 0.50, d), mix(0.10, 0.40, d), mix(0.08, 0.28, d));
      air.body.value.set(0.012, 0.004, 0, 30);
      air.colour.value.setRGB(mix(0.06, 0.72, d), mix(0.055, 0.66, d), mix(0.075, 0.56, d));
      air.glow.value.setRGB(mix(0.10, 1.0, d), mix(0.07, mix(0.85, 0.55, g), d), mix(0.06, mix(0.66, 0.28, g), d));
      look.exposure = 1; look.contrast = 0.34; look.saturation = 1.06; look.vignette = 0.26 * (1 - pale);
      look.shafts = big ? mix(0.13, 0.03, smooth(0.55, 1, d)) * inside : 0;
      look.veilColour.setRGB(mix(0.012, 0.86, pale), mix(0.009, 0.79, pale), mix(0.008, 0.68, pale));
      dust.gain.value = 0.6 * inside;

      if (Math.abs(open - wasOpen) > 1e-4) { wasOpen = open; for (let i = 0; i < N; i++) { const y = -0.98 + i * 0.0705 + open * 2.42; slats.put(i, 0, y, -2.5, 0, y < 1.5 ? 1 : 0.0001); } }
      if (Math.abs(up - wasUp) > 1e-4) { wasUp = up; for (let i = 0; i < STOREYS; i++) { const h = smooth(i - 0.35, i + 0.35, up); storeys.put(i, HOME[0], i * H, HOME[2], 0, h > 0.002 ? 1 : 0.0001, Math.max(h, 0.0001)); } const r = smooth(STOREYS - 0.3, STOREYS + 0.7, up); roof.visible = r > 0.01; roof.position.set(HOME[0], STOREYS * H + (1 - r) * 0.5, HOME[2]); roof.scale.setScalar(Math.max(r, 0.001)); }

      // ---- the bills ----
      if (!f.probe) spin += f.dt * (0.32 + gust * 0.9);
      const calm = 1 - smooth(6, 8, up); blow.value = 0.25 + 0.75 * calm + gust * 0.5;
      bills.forEach((b, i) => {
        const p = smooth(0, 1, (up - b.t) / 0.95);
        if (b.fly) { const an = b.a.x + spin * (0.6 + 0.6 * b.r), rr = b.a.z * (1 + 0.15 * Math.sin(t * 0.4 + b.o)); mid.set(HOME[0] + Math.cos(an) * rr * 1.25, b.a.y + 0.07 * Math.sin(t * 0.9 + b.o), HOME[2] + Math.sin(an) * rr * 0.75 - 0.05); Qa.setFromEuler(e.set(-0.9 + 0.9 * Math.sin(t * 0.8 + b.o), -an + 0.6 * Math.sin(t * 0.6 + b.o * 2), 0.8 * Math.sin(t * 0.7 + b.o * 3), "YXZ")); }
        else { mid.copy(b.a); Qa.copy(b.qa); if (gust > 0.01 && p < 1) { const l = gust * (0.25 + 0.5 * b.r) * Math.sin(Math.PI * clamp(gust)); mid.y += l * 0.35; mid.x += 0.1 * l * Math.sin(b.o); Q.setFromEuler(e.set(l * 1.4, l * Math.sin(b.o * 5) * 2, 0)); Qa.multiply(Q); } }
        const lift = Math.sin(Math.PI * p);
        pos.lerpVectors(mid, b.b, p);
        pos.y += lift * (0.12 + 0.2 * b.r);
        pos.x += lift * 0.12 * Math.sin(b.o * 7); pos.z += lift * (0.14 + 0.1 * b.r);
        Q.copy(Qa).slerp(b.qb, p);
        if (p > 0.98 && gust > 0) { Qa.setFromEuler(e.set(0, gust * 0.5 * Math.sin(t * 9 + b.o), 0)); Q.multiply(Qa); }
        paper.set(i, M.compose(pos, Q, one));
      });

      const L = inn.value;
      T.lamp(0, -0.34, 0.9, 0.12, 1.5 * L, 0.98 * L, 0.5 * L, 1.1);
      T.lamp(1, 0.62, 0.9, 0.12, 1.5 * L, 0.98 * L, 0.5 * L, 1.1);
      T.lamp(2, 0.1, 1.0, 1.7, 1.7 * L, 1.08 * L, 0.55 * L, 0.6);
      const w = 1 - d;
      T.lamp(3, 0, 1.4, -4.2, 1.8 * w * out, 1.15 * w * out, 0.58 * w * out, 0.12);
    },
    dispose: () => T.dispose(),
  };
}
