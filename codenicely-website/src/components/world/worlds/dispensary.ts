/**
 * "The journey of creation: one order's day" (/case-studies/healthpotli).
 *
 * Seen from the side, all the way: a prescription is read at a desk, its box
 * rides a belt past the pigeonholes, the checking gate and the bottle wheel, is
 * wrapped, and goes out of the door on a scooter, through the streets, to a
 * doorstep with its lamp lit. Then the town, with every other door in it. An
 * invented pharmacy and town, not HealthPotli's own; no label can be read.
 *
 * Metres; the belt runs along +x at z = 0, the wall behind is at z = -5, the
 * street starts at x = 44. Parts: tools/worlds/dispensary.py.
 */
import { CatmullRomCurve3, Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, following, mix, seeded, smooth, steady, type V3, view } from "../set";

/** Where the order is at each stop. */
const X = [-4.2, -3.4, 5.4, 9.6, 13.6, 19.6, 24.6, 31.6, 56, 82, 116.6, 118];
const from = (i: number, eye: V3, see: V3, put: number, fov: number, tall?: { eye?: V3; at?: V3; fov?: number }) => {
  const add = (q: V3): V3 => [X[i] + q[0], q[1], q[2]];
  return view(add(eye), add(see), put, { fov, tall: tall && { eye: tall.eye && add(tall.eye), at: tall.at && add(tall.at), fov: tall.fov } });
};
const STOPS = [
  from(0, [1.1, 1.75, 2.6], [0.1, 1.15, -0.6], 0.4, 42, { eye: [0.7, 2.1, 2.9], at: [0, 1.0, -0.6], fov: 50 }),
  from(1, [-1.5, 1.42, 1.5], [0.1, 1.06, 0], 0.42, 40, { eye: [-1, 1.8, 1.9], at: [0.1, 0.95, 0], fov: 48 }),
  from(2, [-2.6, 1.9, 3.5], [0.4, 1.5, -1.6], 0.42, 46, { eye: [-1.6, 2.2, 4], at: [0.2, 1.3, -1.4], fov: 58 }),
  from(3, [1.3, 1.45, 3.1], [-0.1, 1.35, -1], 0.38, 44, { eye: [1, 1.9, 3.8], at: [0, 1.2, -1], fov: 56 }),
  from(4, [-1.0, 2.7, 3.3], [0, 1.2, -1.2], -0.4, 44, { eye: [-0.8, 2.8, 3.8], at: [0, 1.0, -1.1], fov: 56 }),
  from(5, [-2.5, 1.5, 2.3], [0, 1.25, 0], 0.4, 42, { eye: [-2.4, 1.9, 2.6], at: [0, 1.05, 0], fov: 52 }),
  from(6, [1.9, 1.75, 2.5], [0.1, 1.4, -1.7], -0.4, 44, { eye: [1.2, 2.0, 2.9], at: [0.1, 1.2, -1.6], fov: 54 }),
  from(7, [-1.6, 1.7, 2.3], [0.3, 1.15, -0.8], 0.4, 42, { eye: [-1, 2.1, 2.7], at: [0.2, 1.0, -0.8], fov: 52 }),
  from(8, [-3.6, 1.35, 5.2], [0.1, 1.3, 0], 0.36, 42, { eye: [-3, 2, 6], at: [0, 1.2, 0], fov: 50 }),
  from(9, [4.8, 1.5, 4.6], [0, 1.2, 0], 0.38, 40, { eye: [4.6, 2.2, 5.4], at: [0, 1.0, 0], fov: 48 }),
  from(10, [-1.5, 1.25, -0.6], [0.15, 1.35, -5.2], 0.42, 44, { eye: [-0.7, 1.7, 0.4], at: [0.1, 1.2, -5.2], fov: 52 }),
  from(11, [-26, 15, 23], [6, 1.5, -14], 0.34, 44, { eye: [-22, 21, 25], at: [2, 0, -12], fov: 54 }),
];
const LAST = STOPS.length - 1, LANE = 0.6;

export async function dispensary(kit: WorldKit): Promise<World> {
  const hour = { value: 0 }, run = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "dispensary", {
    stops: STOPS,
    far: 700,
    sway: 0.14,
    // uHour: 0 morning, 1 afternoon, 2 dusk.
    decl: "uniform float uHour, uRun; float duskOf() { return smoothstep(1.2, 1.95, uHour); }",
    uniforms: { uHour: hour, uRun: run },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 noon = mix(vec3(0.95, 0.95, 0.90), vec3(0.28, 0.52, 0.66), smoothstep(0.0, 0.7, y)) + vec3(0.14, 0.09, 0.02) * to;
      vec3 low = mix(mix(vec3(1.05, 0.50, 0.24), vec3(0.42, 0.34, 0.42), smoothstep(0.0, 0.22, y)), vec3(0.07, 0.13, 0.24), smoothstep(0.1, 0.7, y)); low = mix(low * vec3(0.42, 0.55, 0.8), low, 0.2 + 0.8 * to);
      vec3 c = mix(noon, low, duskOf()); float k = clouds(d, 0.4, uTime * 0.002); return mix(c, mix(vec3(1.0, 0.98, 0.94), vec3(0.75, 0.36, 0.26), duskOf()), k * 0.5); }`,
    ground: [0.34, 0.33, 0.29],
    dresses: {
      wall: { colour: 0xe6e1d3, grain: "diffuseColor.rgb *= 0.90 + 0.12 * fbm(vWorld.xy * 0.8);" },
      tile: { colour: 0x2f6a5c, rough: 0.25, shine: 0.8, grain: "{ vec2 b = bricks(vWorld.xy, vec2(0.2, 0.1)); diffuseColor.rgb = mix(diffuseColor.rgb * (0.78 + 0.4 * b.y), vec3(0.72, 0.70, 0.62), b.x); }" },
      floor: { colour: 0xcfc8b6, flat: true, rough: 0.35, shine: 0.4, mirror: [0.07, 0.8], grain: "{ float j = joint(vWorld.xz / 1.2, 0.006); float g = n2(vWorld.xz * 70.0); diffuseColor.rgb *= (0.86 + 0.16 * n2(vWorld.xz * 1.1)) * mix(1.0, 0.72, step(0.80, g)) * (1.0 - 0.45 * j); float line = smoothstep(0.045, 0.035, abs(abs(vWorld.z) - 1.0)) * step(-6.0, vWorld.x) * step(vWorld.x, 35.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.30, 0.25), line * 0.85); }" },
      roofin: { colour: 0xddd8ca, sides: true, flat: true },
      white: { colour: 0xe9e5da, rough: 0.4, shine: 0.5 }, green: { colour: 0x2a5f52, rough: 0.35, shine: 0.7 }, steel: { colour: 0xaeb2b0, rough: 0.25, metal: 0.75, shine: 0.9 }, brass: { colour: 0xc59a4e, rough: 0.24, metal: 0.9, shine: 1.1 },
      belt: { colour: 0x3c4140, flat: true, rough: 0.7, shine: 0.2, grain: "diffuseColor.rgb *= 0.8 + 0.25 * n2(vWorld.xz * 40.0) - 0.25 * smoothstep(0.03, 0.0, abs(fract((vWorld.x - uRun) / 1.25) - 0.5) * 1.25);" },
      roller: { colour: 0x8f9491, rough: 0.3, metal: 0.7, shine: 0.7 }, dark: { colour: 0x1c1f1e, rough: 0.4, shine: 0.6 },
      wood: { colour: 0xa9774a, rough: 0.45, shine: 0.5, grain: "diffuseColor.rgb *= 0.66 + 0.45 * n2(vMetre * vec2(30.0, 2.2)) + 0.12 * n2(vMetre * vec2(170.0, 7.0));" },
      carton: { colour: 0xffffff, rough: 0.5, shine: 0.3, grain: "{ float r = h2(floor(vWorld.xy * vec2(5.3, 3.55)) + floor(vOwn.xz) + 1.7); vec3 c = r < 0.25 ? vec3(0.09, 0.34, 0.29) : r < 0.45 ? vec3(0.70, 0.24, 0.09) : r < 0.62 ? vec3(0.08, 0.25, 0.42) : r < 0.8 ? vec3(0.72, 0.50, 0.14) : vec3(0.40, 0.14, 0.18); float f = fract(vMetre.y * 6.0 + r); diffuseColor.rgb = mix(vec3(0.88, 0.86, 0.80), c, step(0.42, f) * step(f, 0.80 + 0.1 * r)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22), step(0.12, f) * step(f, 0.17) * step(fract(vMetre.x * 13.0), 0.7) * 0.7); }" },
      sheet: { colour: 0xf2eddf, grain: "{ vec2 q = fract(vMetre * vec2(4.7, 3.4)); float row = q.y * 13.0; float ink = step(0.38, fract(row)) * step(fract(row), 0.60) * step(0.12, q.x) * step(q.x, 0.45 + 0.45 * h1(floor(row) + 3.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.16, 0.30), ink * 0.7 * clamp(1.5 - fwidth(row) * 1.6, 0.0, 1.0)); }" },
      amber: { colour: 0x8a4312, rough: 0.12, shine: 1.3, thin: 0.5, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.85, 0.78), step(0.045, vMetre.y - 0.02) * 0.0);" },
      liquid: { colour: 0xb4611c, rough: 0.1, shine: 1.2, glow: "own = diffuseColor.rgb * 0.45;" }, glass: { colour: 0xd4e4de, rough: 0.04, shine: 1.7, glass: 0.2 },
      lamp: { colour: 0xfff0d2, glow: "own = vec3(3.6, 2.5, 1.35) * (0.28 + 0.9 * duskOf());" },
      strip: { colour: 0x6fc0a8, glow: "own = vec3(0.55, 1.75, 1.25) * (0.65 + 0.35 * sin(uTime * 2.2 + vWorld.y * 6.0));" },
      kraft: { colour: 0xb98d5c, grain: "diffuseColor.rgb *= 0.82 + 0.2 * n2(vMetre * vec2(90.0, 12.0)) + 0.06 * n2(vMetre * 9.0);" }, ribbon: { colour: 0x2a6b5b, rough: 0.4, shine: 0.5 },
      house: { colour: 0xffffff, grain: "{ float r = h2(floor(vOwn.xz * 0.7) + 3.0); vec3 c = r < 0.2 ? vec3(0.62, 0.42, 0.27) : r < 0.4 ? vec3(0.44, 0.56, 0.53) : r < 0.58 ? vec3(0.74, 0.62, 0.42) : r < 0.76 ? vec3(0.70, 0.64, 0.55) : r < 0.9 ? vec3(0.58, 0.31, 0.22) : vec3(0.40, 0.47, 0.56); float s = fbm(vWorld.xy * vec2(0.8, 0.45) + vWorld.z * 0.6); diffuseColor.rgb = c * (0.74 + 0.4 * s) * (1.0 - 0.3 * smoothstep(1.1, 0.0, vWorld.y)); }" },
      trim: { colour: 0xcdbf9f, grain: "diffuseColor.rgb *= 0.74 + 0.36 * fbm(vWorld.xy * 1.6 + vWorld.z);" }, lintel: { colour: 0xa4532f, grain: "diffuseColor.rgb *= 0.75 + 0.35 * n2(vMetre * vec2(30.0, 3.0));" },
      shut: { colour: 0x3a6a62, grain: "diffuseColor.rgb = (h2(floor(vOwn.xz) + 5.0) < 0.5 ? diffuseColor.rgb : vec3(0.42, 0.20, 0.10)) * (0.6 + 0.5 * smoothstep(0.0, 0.5, abs(fract(vWorld.y * 11.0) - 0.5) * 2.0));" },
      pane: { colour: 0x2b3432, rough: 0.12, shine: 1.2, glow: "own = vec3(1.9, 1.08, 0.42) * step(0.34, h2(floor(vWorld.xy * vec2(0.3, 0.32)) + floor(vOwn.xz))) * duskOf() * (0.75 + 0.35 * n2(vWorld.xy * 3.0));" },
      door: { colour: 0x7a4021, rough: 0.5, shine: 0.4, grain: "diffuseColor.rgb = (h2(floor(vOwn.xz) + 9.0) < 0.6 ? diffuseColor.rgb : vec3(0.09, 0.20, 0.18)) * (0.68 + 0.45 * n2(vMetre * vec2(40.0, 2.0)));" }, step: { colour: 0xa79a83, grain: "diffuseColor.rgb *= 0.78 + 0.3 * n2(vWorld.xz * 7.0);" }, pot: { colour: 0xa1502c, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vWorld.xy * 14.0);" },
      road: { colour: 0x8f836e, flat: true, rough: 0.7, shine: 0.2, grain: "{ float z = vWorld.z, e = smoothstep(3.0, 3.5, abs(z - 1.6) + 0.35 * n2(vWorld.xz * 1.3)); vec3 tar = vec3(0.21, 0.205, 0.20) * (0.8 + 0.3 * n2(vWorld.xz * 14.0)); diffuseColor.rgb = mix(tar, diffuseColor.rgb * (0.66 + 0.4 * fbm(vWorld.xz * 0.9)), e); }" },
      earth: { colour: 0x9a8a68, flat: true, grain: "diffuseColor.rgb *= 0.55 + 0.6 * fbm(vWorld.xz * 0.12);" },
      leaf: { colour: 0x4b6b30, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(vec3(0.075, 0.135, 0.045), vec3(0.20, 0.25, 0.08), vMetre.x) * (0.8 + 0.4 * h2(vOwn.xz));" }, bark: { colour: 0x554534 }, wire: { colour: 0x2b2c2b },
      paint: { colour: 0xd2552b, rough: 0.25, shine: 1 }, tyre: { colour: 0x171716 }, skin: { colour: 0x8a5a3c }, shirt: { colour: 0x2a6b5b, grain: "diffuseColor.rgb *= 0.86 + 0.2 * n2(vWorld.xy * 30.0);" }, jean: { colour: 0x2c3a4c },
    },
    sun: { dir: [0.3, 0.6, -0.8], colour: 0xfff0d4, power: 4, reach: 13 },
    fill: { sky: 0xf0f2ec, ground: 0xb7a98c, power: 1.2 },
    lamps: 4,
    mirror: { y: 0, scale: big ? 0.4 : 0.25 },
    finish: { bloom: 0.34, knee: 1.25, shafts: 0.02, reach: 18, density: "float density(vec3 p) { return smoothstep(44.0, 42.0, p.x) * smoothstep(-5.0, -4.6, p.z); }" },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(17);

  // ---- inside ----
  T.land("floor", -7, 44, -5.2, 7, () => 0);
  T.land("roofin", -7, 44, -5.4, 5, () => 6.95);
  const inn = [T.one("hall"), T.one("desk"), T.one("gate"), T.one("wheelbase"), T.one("still"), T.one("packing")];
  inn[1].position.set(-4.3, 0, -1.15); inn[2].position.set(20.1, 0, 0); inn[3].position.set(24.7, 0, -1.75); inn[4].position.set(24.7, 0, -1.75); inn[5].position.set(32, 0, -1.15);
  const wheel = T.one("wheel"); wheel.position.copy(inn[3].position);
  const sets = [T.place("truss", Array.from({ length: 13 }, (_, i) => [-5 + i * 4, 0, 0]), false), T.place("pendant", Array.from({ length: 12 }, (_, i) => [-4 + i * 4, 3.75, -0.9]), false), T.place("belt", Array.from({ length: 21 }, (_, i) => [-6 + i * 2, 0, 0])), T.place("holes", Array.from({ length: 6 }, (_, i) => [2.4 + i * 3, 0, -2.45]))];
  const mast = T.one("mast"), arm = T.one("arm"), tote = T.one("tote"), order = T.one("order", tote), parcel = T.one("parcel"), held = T.one("parcel", arm);
  held.visible = false;
  // Other orders, before and behind.
  const others = T.many("tote", 7), goods = T.many("order", 7);

  // ---- the town ----
  T.land("road", 44, 230, -5.4, 11, () => -0.02);
  T.land("earth", -260, 460, -420, 160, () => -0.06);
  const rows: number[][][] = [[], [], []];
  const row = (z: number, face: number, x0: number, x1: number, gap: (x: number) => boolean = () => false) => { for (let x = x0; x < x1; ) { const k = Math.floor(rnd() * 3), w = [7.4, 6.8, 7.8][k] + (rnd() < 0.2 ? 3 : 0.1); if (!gap(x + w / 2)) rows[k].push([x + w / 2, 0, z + (rnd() - 0.5) * 0.5, face, 1]); x += w; } };
  row(-5.6, 0, 47, 108); row(-5.6, 0, 122.8, 200); row(12, Math.PI, 84, 200, (x) => x > 90 && x < 104);
  for (let j = 0; j < 7; j++) { row(-24 - j * 27, Math.PI, 40, 215); row(-33 - j * 27, 0, 40, 215); }
  const town = ["house_a", "house_b", "house_c"].map((n, i) => T.place(n, rows[i], big));
  const door = T.one("doorstep"); door.position.set(116.9, 0, -5.4);
  town.push(T.place("neem", [[64, 0, -4.6, 1, 0.8], [93.5, 0, -4.8, 2, 0.75], [106, 0, 9, 3, 0.9], [128, 0, -4.6, 0, 0.8], ...Array.from({ length: big ? 46 : 26 }, () => [mix(44, 212, rnd()), 0, -46.5 - 27 * Math.floor(rnd() * 6) + (rnd() - 0.5) * 4, rnd() * 6, 0.7 + rnd() * 0.5])], big));
  town.push(T.place("pole", [[50, 0, 7.4], [74, 0, 7.4], [98, 0, 7.4], [122, 0, 7.4], [146, 0, 7.4], ...[0, 1, 2].flatMap((j) => [[60, 0, -46 - j * 27], [84, 0, -46 - j * 27], [108, 0, -46 - j * 27], [132, 0, -46 - j * 27], [156, 0, -46 - j * 27]])], false));
  const bike = T.one("scooter"), rider = T.one("rider", bike), wheels = [-0.64, 0.62].map((x) => { const w = T.one("swheel", bike); w.position.set(x, 0.235, 0); return w; });
  const ROUND = big ? 14 : 8, bikes = T.many("scooter", ROUND, false), riders = T.many("rider", ROUND, false), rims = T.many("swheel", ROUND * 2, false);
  const dust = T.motes({ count: big ? 260 : 100, box: [9, 5, 8], size: 0.008, colour: [1, 0.95, 0.82], drift: [0.02, 0.01, 0.01], wander: 0.2, gain: 0.35 });
  T.flock({ count: 14, at: [116, 24, -36], round: 26, size: 0.4, colour: [0.2, 0.19, 0.18] });

  const along = steady(X), follow = following(STOPS, X.map((x) => [x, 0, 0])), M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1), p = new Vector3(), q = new Vector3(), here = new Vector3();
  const hop = new CatmullRomCurve3([new Vector3(31.7, 0.93, 0), new Vector3(33.6, 1.9, 0.2), new Vector3(36.4, 2.1, 0.5), new Vector3(38.6, 1.34, LANE)]);
  const HOUR = [0, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.65, 1, 1.35, 1.9, 2];
  let now = 0, spun = 0, spin = 0, fetch = 0, bell = 0;
  const things: Thing[] = [
    { at: new Vector3(), r: 0.8, hover: 0, on: () => now > 1.4 && now < 4.8, act: () => { fetch = 1; } },
    { at: new Vector3(24.7, 1.1, -1.75), r: 1.0, hover: 0, on: () => now > 5.3 && now < 7, act: () => { spin = 3.2; } },
    { at: new Vector3(), r: 1.1, hover: 0, on: () => now > 7.5 && now < 9.6, act: () => { bell = 1; } },
    { at: new Vector3(116.9, 1.7, -5.3), r: 1.4, hover: 0, on: () => now > 9.5, act: () => { bell = 1; } },
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, figures: 1, context: 2, challenge: 3, needs: [3.95, 4.05], solution: 5, features: [5.95, 6.05], engineering: [6.95, 7.05], impact: 8, built: 9, quote: 10, close: 11 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, x = along(s), i = clamp(Math.floor(s), 0, LAST - 1), hr = mix(HOUR[i], HOUR[i + 1], smooth(0, 1, s - i)), dusk = smooth(1.2, 1.95, hr), out = smooth(7.35, 7.7, s), indoors = s < 8.4;
      hour.value = hr; here.set(x, 0, 0);
      if (!f.probe) { spin = Math.max(0, spin - f.dt * 1.4); spun += f.dt * (0.12 + spin + things[1].hover * 0.5); fetch = Math.max(0, fetch - f.dt * 0.6); bell = Math.max(0, bell - f.dt * 0.8); }

      // ---- the belt and what rides on it ----
      const onBelt = Math.min(x, 31.7); run.value = onBelt;
      tote.position.set(onBelt, 0.906, 0); tote.visible = s < 8;
      const filled = smooth(1.8, 4.2, s); order.scale.set(1, Math.max(0.001, filled), 1); order.visible = filled > 0.02 && s < 6.75;
      for (let k = 0; k < 7; k++) { const ox = onBelt + (k < 3 ? -(k + 1) * 3.4 : (k - 2) * 3.4), ok = ox > -6.4 && ox < 34 ? 1 : 0.0001; others.put(k, ox, 0.906, 0, 0, ok); goods.put(k, ox, 0.906, 0, 0, ox > 4 && ok === 1 ? 1 : 0.0001); }
      // The arm: along the pigeonholes, out to one, back over the belt.
      const beat = t * 0.45 + fetch * 2, c = beat - Math.floor(beat), n = Math.floor(beat), slot = (m: number) => { const r = Math.sin(m * 91.7) * 43758.5; return r - Math.floor(r); };
      const near = clamp(onBelt, 2, 17), gx = near + mix(slot(n) - 0.5, slot(n + 1) - 0.5, smooth(0.75, 1, c)) * 2.6, gy = mix(0.7 + slot(n + 0.5) * 2.0, 1.5, smooth(0.4, 0.62, c) * (1 - smooth(0.86, 1, c)));
      mast.position.set(gx, 0, -1.05); arm.position.set(gx, gy, -1.05 - 0.42 * during(0.02, 0.18, 0.26, 0.38, c)); arm.rotation.y = Math.PI * during(0.4, 0.6, 0.78, 0.96, c);
      mast.visible = arm.visible = indoors; things[0].at.set(gx, gy, -1.05);
      wheel.rotation.y = spun;

      // ---- wrapped, and away ----
      const wrap = smooth(6.6, 6.95, s), lift = smooth(7.12, 7.42, s), given = smooth(9.35, 9.8, s);
      const ride = s < 8 ? mix(38.9, X[8], smooth(7.4, 8, s) * smooth(7.4, 8, s)) : s < 9.4 ? x : x + 9 * smooth(9.4, 10, s) + 34 * smooth(10, 11, s);
      bike.position.set(ride, 0.012 * Math.sin(t * 30) * out, mix(LANE, 1.6, smooth(9, 9.6, s))); bike.rotation.set(0, 0, 0); bike.rotation.x = 0.03 * Math.sin(ride * 0.35) * out;
      bike.visible = rider.visible = s > 5.5; for (const w of wheels) w.rotation.z = -ride / 0.235;
      if (lift < 1) { hop.getPoint(lift, p); parcel.position.copy(p); parcel.scale.setScalar(Math.max(0.001, wrap)); if (lift <= 0) parcel.position.set(onBelt, 0.93, 0); }
      else { p.set(ride - 0.8, 1.0, bike.position.z); q.set(117.35, 0.46, -5.0); parcel.position.lerpVectors(p, q, given); parcel.position.y += Math.sin(Math.PI * given) * 0.9; parcel.scale.setScalar(1); }
      parcel.visible = wrap > 0.01 && (lift < 1 || given > 0.02); parcel.rotation.y = mix(0, 0.5, given);
      things[2].at.set(ride, 1, LANE);
      for (let k = 0; k < ROUND; k++) { const lane = k % 5, dir = k % 2 ? 1 : -1, L = 170, a = (((k * 47 + t * (4.2 + (k % 3)) * dir) % L) + L) % L, z = lane === 0 ? 2.9 : -43 - 27 * (lane - 1) + dir * 1.2, on = s > 7.6 && (lane !== 0 || s > 9.6) ? 1 : 0.0001; M.compose(p.set(44 + a, 0, z), Q.setFromAxisAngle(Y, dir > 0 ? 0 : Math.PI), q.setScalar(on)); bikes.set(k, M); riders.set(k, M); for (const [j, wx] of [-0.64, 0.62].entries()) rims.set(k * 2 + j, M.compose(p.set(44 + a + dir * wx, 0.235, z), Q, q)); }
      for (const g of inn) g.visible = indoors; wheel.visible = s > 4 && indoors; for (const g of sets) g.show(indoors); others.show(indoors); for (const g of town) g.show(s > 6.9); goods.show(indoors);

      const pale = 1 - smooth(1.3, 1.8, hr), wide = smooth(10.3, 11, s);
      T.ride(f, { side: 0.95, foot: 0.93, near: mix(mix(0.8, 1.6, out), 8, wide), far: mix(mix(2.6, 6, out), 34, wide), colour: [mix(0.032, 0.84, pale), mix(0.030, 0.815, pale), mix(0.036, 0.735, pale)], left: [0.37, 0.64], right: [0.38, 0.64] }, (w) => follow(w, here));
      // Indoors the sun stands behind the high windows; out in the street it comes along the houses.
      air.sun.value.set(mix(0.35, mix(-0.55, -1, dusk), out), mix(0.72, mix(0.62, 0.16, dusk), out), mix(-1, mix(0.75, 0.42, dusk), out)).normalize();
      sun.color.setRGB(1, mix(0.93, 0.56, dusk), mix(0.80, 0.28, dusk)); sun.intensity = mix(4.6, 1.7, dusk);
      fill.color.setRGB(mix(0.94, 0.46, dusk), mix(0.95, 0.50, dusk), mix(0.92, 0.66, dusk)); fill.groundColor.setRGB(mix(0.72, 0.24, dusk), mix(0.66, 0.18, dusk), mix(0.55, 0.15, dusk)); fill.intensity = mix(mix(1.55, 1.0, out), 0.62, dusk);
      air.body.value.set(mix(0.003, 0.0035, dusk), 0.03, 0, 20);
      air.colour.value.setRGB(mix(0.86, 0.22, dusk), mix(0.86, 0.19, dusk), mix(0.80, 0.24, dusk)); air.glow.value.setRGB(mix(1.0, 0.85, dusk), mix(0.94, 0.38, dusk), mix(0.80, 0.18, dusk));
      look.exposure = 1; look.contrast = 0.32; look.saturation = 1.06; look.vignette = 0.2 * dusk; look.shafts = big ? 0.02 * (1 - out) : 0;
      look.veilColour.setRGB(mix(0.012, 0.86, pale), mix(0.010, 0.835, pale), mix(0.012, 0.755, pale));
      dust.gain.value = 0.4 * (1 - out);
      const L = 0.5 + dusk; T.lamp(0, -3.6, 1.55, -0.95, 1.5, 1.0, 0.5, 0.9);
      T.lamp(1, 117.85, 2.35, -4.95, 3.2 * dusk * (1 + 0.5 * things[3].hover), 1.95 * dusk, 0.85 * dusk, 0.45);
      T.lamp(2, ride + 2.4, 0.8, bike.position.z, (0.4 + bell) * dusk * 2, (0.3 + bell * 0.8) * dusk * 1.8, (0.18 + bell * 0.5) * dusk, 0.3);
      T.lamp(3, 122, 5.6, 6.1, 2.4 * dusk * L, 1.5 * dusk * L, 0.7 * dusk * L, 0.05);
      if (s < 8.6) T.reflect();
    },
    dispose: () => T.dispose(),
  };
}
