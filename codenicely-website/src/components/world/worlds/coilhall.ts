/**
 * "Every lift known before it moves" (/industries/metals-distribution).
 *
 * A steel service centre's coil hall, before the lights are up. Rows of coils that
 * all look alike, a desk where a price is being guessed, boxes of certificates.
 * Then the hall is told apart: a ring lights on one coil after another down the
 * whole length of it. A coil on the weighing table gathers five rings, one for each
 * part of its cost; another passes the checking arch before it leaves; remnants get
 * their tags; certificates find their coils. By then it is morning and the door is open.
 *
 * Metres. The aisle runs along -z between rows of coils whose eyes look across it.
 * Parts: tools/worlds/coilhall.py. An invented hall; nothing on its screens is legible.
 */
import { Matrix4, PlaneGeometry, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const END = -150;
/** `known`: how far down the hall the coils have been told apart (z). `lift`: 0 dark, 1 day. */
const S = [
  { at: view([-1.7, 1.75, 5], [3.4, 2.7, -11], 0.34, { fov: 48, tall: { eye: [-1.2, 2.3, 8], at: [2.4, 2.4, -10], fov: 58 } }), known: 14, lift: 0.16 }, // arrival
  { at: view([-0.9, 1.75, -20.9], [3.3, 1.0, -24.2], 0.36, { fov: 46, tall: { eye: [-0.8, 2.1, -20.2], at: [3.2, 0.9, -24.2], fov: 52 } }), known: 14, lift: 0.04 }, // gut feel
  { at: view([0.7, 1.25, -33.2], [-4.2, 1.02, -36.6], -0.36, { fov: 44, tall: { eye: [1.2, 1.7, -32.6], at: [-4.2, 1.1, -36.6], fov: 48 } }), known: 14, lift: 0.1 }, // landed cost unknown
  { at: view([-1.5, 2.3, -44.4], [2.3, 0.4, -48.6], 0.36, { fov: 48, tall: { eye: [-1.6, 2.9, -43.4], at: [2.2, 0.3, -48.6], fov: 54 } }), known: 14, lift: 0.12 }, // certificates by hand
  { at: view([0.6, 6.4, -50], [0.4, 0.6, -73], 0.38, { fov: 54, tall: { eye: [0, 7.4, -48], at: [0, 0.8, -72], fov: 62 } }), known: -92, lift: 0.3 }, // the plan
  { at: view([1.5, 2.2, -77.8], [-3.9, 1.75, -83.6], -0.35, { fov: 46, tall: { eye: [1.6, 2.8, -77], at: [-3.8, 1.7, -83.6], fov: 52 } }), known: -110, lift: 0.7 }, // cost
  { at: view([-2.7, 2.1, -92.6], [0.2, 1.7, -100.6], 0.36, { fov: 48, tall: { eye: [-2.7, 2.7, -91], at: [0, 1.7, -100.6], fov: 56 } }), known: -124, lift: 0.8 }, // margin
  { at: view([1.4, 1.75, -110.9], [-4.4, 1.75, -115.6], -0.36, { fov: 46, tall: { eye: [2.2, 2.2, -110.4], at: [-4.4, 1.7, -115.6], fov: 52 } }), known: -136, lift: 0.86 }, // remnants
  { at: view([-1.9, 2.8, -119.6], [3.6, 1.25, -127.4], 0.36, { fov: 48, tall: { eye: [-2, 3.4, -118.4], at: [3.4, 1.1, -127.4], fov: 56 } }), known: -150, lift: 0.92 }, // certificates filed
  { at: view([-0.4, 7.2, -106], [0.6, 1.0, -134], 0.36, { fov: 50, tall: { eye: [0, 7.8, -104], at: [0, 1.0, -134], fov: 60 } }), known: -170, lift: 1 }, // how it works
  { at: view([-2.2, 1.85, -133], [0.6, 2.2, -152], 0.36, { fov: 44, tall: { eye: [-1, 2.3, -130], at: [0.4, 2.0, -152], fov: 52 } }), known: -170, lift: 1 }, // close
];
const LAST = S.length - 1;

export async function coilhall(kit: WorldKit): Promise<World> {
  const known = { value: 14 }, day = { value: 0 }, lampOn = { value: 1 }, look1 = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "coilhall", {
    stops: S.map((q) => q.at),
    far: 420,
    sway: 0.2,
    decl: `uniform float uKnown, uDay, uDesk, uOne; float lit(vec3 at) { return smoothstep(-1.5, 1.5, at.z - uKnown); }`,
    uniforms: { uKnown: known, uDay: day, uDesk: lampOn, uOne: look1 },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(d, uToSun), 0.0); vec3 c = mix(vec3(0.085, 0.105, 0.14), mix(vec3(1.18, 0.86, 0.60), vec3(0.42, 0.58, 0.68), smoothstep(0.0, 0.45, y)), uDay); c += vec3(0.8, 0.45, 0.2) * pow(to, 24.0) * uDay; c = mix(c, c * 1.12, clouds(d, 0.5, uTime * 0.002));
      float a = atan(d.x, -d.z) * 6.0, h = 0.028 + 0.045 * fbm(vec2(a, 2.0)); return mix(c, mix(vec3(0.05, 0.06, 0.07), vec3(0.42, 0.40, 0.36), uDay), smoothstep(h + 0.003, h - 0.003, d.y)); }`,
    ground: [0.10, 0.095, 0.085],
    dresses: {
      floor: { colour: 0x8f8778, flat: true, rough: 0.35, shine: 0.25, mirror: [0.10, 0.75], wet: "(0.35 + 0.8 * n2(vWorld.xz * 0.7))", grain: `{ vec2 p = vWorld.xz; vec2 s = p / vec2(6.0, 6.0); diffuseColor.rgb = vec3(0.225, 0.205, 0.175) * (0.72 + 0.25 * n2(p * 0.4) + 0.14 * n2(p * 9.0)) * (1.0 - 0.45 * joint(s, 0.004)); diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.5, 0.75, n2(vec2(p.x * 1.4, p.y * 0.12))) * smoothstep(3.2, 2.2, abs(p.x)); float edge = smoothstep(0.075, 0.055, abs(abs(p.x) - 3.05)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.41, 0.10) * (0.7 + 0.4 * n2(p * 6.0)), edge * smoothstep(0.25, 0.45, n2(p * 1.7) + 0.25)); }` },
      yard: { colour: 0x9c927f, flat: true, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vWorld.xz * 0.5);" },
      coil: { colour: 0xffffff, rough: 0.33, metal: 0.75, shine: 0.75, grain: "{ float r = h2(floor(vOwn.xz * 1.9) + 4.0); vec3 t = r < 0.46 ? vec3(0.50, 0.515, 0.52) : r < 0.74 ? vec3(0.36, 0.265, 0.20) : r < 0.9 ? vec3(0.21, 0.205, 0.20) : vec3(0.52, 0.40, 0.25); float w = 0.5 + 0.5 * sin(vMetre.y * 230.0), f = 0.5 + 0.5 * sin(vMetre.y * 41.0 + 3.0 * n2(vMetre * vec2(1.0, 14.0))); diffuseColor.rgb = t * (0.62 + 0.24 * w + 0.22 * f) * (0.82 + 0.3 * n2(vMetre * vec2(1.6, 5.0))); }" },
      tag: { colour: 0x2a2723, glow: "{ float k = lit(vOwn), edge = exp(-abs(vOwn.z - uKnown) * 0.16) * k; k = max(k, uOne * step(length(vOwn.xz - vec2(-4.2, -36.6)), 0.9)); own = mix(vec3(2.5, 0.80, 0.22), vec3(3.4, 1.7, 0.7), edge) * k * (0.62 + 1.6 * edge); }" },
      remnant: { colour: 0x8b8d8c, rough: 0.4, metal: 0.7, shine: 0.6, grain: "{ float r = h2(floor(vWorld.zy * vec2(1.7, 0.95))); diffuseColor.rgb = mix(vec3(0.46, 0.47, 0.48), vec3(0.37, 0.25, 0.17), step(0.5, r)) * (0.7 + 0.35 * n2(vMetre * vec2(3.0, 20.0))); }" },
      steel: { colour: 0x55666a, rough: 0.55, shine: 0.15, grain: "diffuseColor.rgb *= 0.75 + 0.35 * n2(vMetre * vec2(4.0, 0.6));" }, chrome: { colour: 0xb0b2b0, rough: 0.3, metal: 0.8, shine: 0.7 }, dark: { colour: 0x252320, rough: 0.5, shine: 0.2 }, rubber: { colour: 0x1c1b19 }, beam: { colour: 0x8a5a2c }, rope: { colour: 0x4a4641 },
      hazard: { colour: 0xcf8f22, rough: 0.5, shine: 0.25, grain: "diffuseColor.rgb *= 0.72 + 0.4 * n2(vMetre * vec2(5.0, 0.9));" }, clad: { colour: 0x8f8b7e, rough: 0.7, grain: "diffuseColor.rgb = vec3(0.34, 0.345, 0.32) * (0.80 + 0.22 * sin(vMetre.x * 22.0)) * (0.8 + 0.3 * n2(vMetre * vec2(0.8, 0.15)));" }, sky: { colour: 0xdfe6e4, glow: "own = mix(vec3(0.05, 0.075, 0.12), vec3(1.05, 0.95, 0.80), uDay) * (0.8 + 0.25 * n2(vWorld.xz * 0.3)) * mix(1.0, 1.25, uDay);" }, concrete: { colour: 0x9a9180, rough: 0.9, grain: "diffuseColor.rgb *= 0.7 + 0.4 * n2(vMetre * 1.1);" },
      wood: { colour: 0x8a6238, rough: 0.8, grain: "diffuseColor.rgb = mix(vec3(0.30, 0.19, 0.095), vec3(0.46, 0.32, 0.17), n2(vMetre * vec2(30.0, 1.5))) * (0.7 + 0.4 * h2(floor(vOwn.xz)));" }, oak: { colour: 0x7a4f2a, rough: 0.45, shine: 0.3, grain: "diffuseColor.rgb = mix(vec3(0.24, 0.125, 0.055), vec3(0.42, 0.25, 0.12), n2(vMetre * vec2(38.0, 1.6)));" },
      paper: { colour: 0xe9e2d2, sides: true, thin: 0.2, grain: "{ vec2 q = vMetre; float l = step(0.62, fract(q.y * 17.0)) * step(0.12, q.x) * step(q.x, 0.45 + 0.45 * h2(vec2(floor(q.y * 17.0), floor(vOwn.x * 7.0)))) * step(0.12, q.y) * step(q.y, 0.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.27, 0.23), l * 0.55); }" },
      glass: { colour: 0x5a6b70, glass: 0.4, rough: 0.1, shine: 1 }, lampglow: { colour: 0xffe0b0, glow: "own = vec3(6.0, 3.3, 1.3) * uDesk;" }, ring: { colour: 0xffb080, glow: "own = vec3(3.6, 1.15, 0.30);" }, scan: { colour: 0xbfe8dd, glow: "own = vec3(0.55, 2.3, 1.75) * (0.7 + 0.3 * sin(uTime * 3.0 - vWorld.y * 4.0));" }, screen: { colour: 0x16302b, glow: "{ vec2 q = vMetre * vec2(1.0, 1.0); own = vec3(0.16, 0.55, 0.44) * (0.35 + 0.65 * step(0.45, fract(q.y * 9.0)) * step(0.3, h2(floor(q * vec2(5.0, 9.0))))); }" },
      paint: { colour: 0x8f2f14, rough: 0.35, shine: 0.6 }, tyre: { colour: 0x1b1a18 }, head: { colour: 0xfff1d0 }, tail: { colour: 0x8c1d10, glow: "own = vec3(1.6, 0.12, 0.05);" },
    },
    sun: { dir: [0.42, 0.86, -0.3], colour: 0xffe6c4, power: 3.2, reach: 26 },
    fill: { sky: 0x9fb0b8, ground: 0x6a5c48, power: 0.6 },
    lamps: 4,
    mirror: { y: 0, scale: big ? 0.33 : 0.25 },
    finish: { shafts: 0.016, bloom: 0.42, knee: 1.1 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(5);

  // ---- the building ----
  T.own(new PlaneGeometry(37, 172).rotateX(-Math.PI / 2).translate(0, 0, -66), "floor", false); T.own(new PlaneGeometry(400, 200).rotateX(-Math.PI / 2).translate(0, -0.02, END - 100.2), "yard", false);
  const bays = Array.from({ length: 14 }, (_, i) => 12 - i * 12); T.place("bay", bays.map((z) => [0, 0, z])); T.place("truss", bays.map((z) => [0, 0, z + 6])); T.place("column", bays.flatMap((z) => [[17, 0, z + 6], [-17, 0, z + 6, Math.PI]])); T.place("runway", bays.flatMap((z) => [[17, 0, z], [-17, 0, z, Math.PI]])); T.place("endwall", [[0, 0, END - 0.4]]);

  // ---- the coils: those close by in full, the rest plainer ----
  const free = (x: number, z: number) => (x > 0 && x < 7 && z < -20.5 && z > -28.5) || (x > 0 && x < 5 && z < -45.5 && z > -52) || (x < 0 && x > -7.6 && z < -79.5 && z > -88) || (x < 0 && x > -7.6 && z < -110.6 && z > -120.6) || (x < 0 && x > -5 && ((z < -92 && z > -98) || (z < -132.5 && z > -140)));
  const spots: [number, number, number, number][] = [];
  for (const x of [4.2, 5.95, 8.9, 10.65, 13.3]) for (const s of [1, -1]) for (let i = 0; i < 74; i++) { const z = 7 - i * 1.98 - (s > 0 ? 0 : 0.7); if (z < END + 5 || free(x * s, z) || (rnd() > 0.95 && x > 5)) continue; spots.push([x * s + (rnd() - 0.5) * 0.08, 0, z, (rnd() - 0.5) * 0.03]); if (x > 5 && rnd() > 0.42 && !free(x * s, z - 1)) spots.push([x * s, 1.5, z - 0.99, 0]); }
  const NEAR = big ? 30 : 20, reel = T.many("reel", NEAR), plain = T.many("reel_far", spots.length), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(), Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);
  let from = 1e9; const swap = (z: number) => { if (Math.abs(z - from) < 0.9) return; from = z; const by = spots.map((q, i) => [Math.hypot(q[0] * 0.8, q[2] - z + 3.5), i]).sort((a, b) => a[0] - b[0]); let c = 0; by.forEach(([, i], n) => { const q = spots[i]; if (n < NEAR) reel.put(n, q[0], q[1], q[2], q[3]); else if (q[2] < z + 1 && q[2] > z - 88) plain.put(c++, q[0], q[1], q[2], q[3]); }); plain.count(c); };
  sun.shadow.autoUpdate = false; let turn = 0;

  // ---- the work ----
  T.place("desk", [[3.5, 0, -24.2, -0.55]]); T.place("boxes", [[1.5, 0, -48.8, 0.25], [2.9, 0, -49.7, -0.3], [3.7, 0, -47.6, 1.2], [4.0, 0, -125.6, 0.4]]); T.place("scale", [[-4.4, 0, -83.6]]); T.place("rails", [[0, 0, -98], [0, 0, -110]]); T.place("portal", [[0, 0, -100.6]]); T.place("rack", [[-4.9, 0, -115.6, Math.PI / 2], [-5.4, 0, -128, Math.PI / 2]]);
  const lone = T.many("reel", 3), rings = T.many("ring", 5), car = T.many("car", 1), bridge = T.many("bridge", 1), hoist = T.many("hoist", 1), hook = T.many("hook", 1), rope = T.many("rope", 4, false), lorry = T.many("lorry", 1); lorry.put(0, 0.9, 0, END - 9.6);
  const load = T.many("reel", 3); [0, 1, 2].forEach((i) => load.put(i, 0.9, 1.13, END - 6.6 - i * 1.95));
  const LOOSE = 54, FLY = big ? 90 : 50, sheets = T.many("sheet", LOOSE + FLY, false);
  for (let i = 0; i < LOOSE; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 3.1; sheets.put(i, 1.7 + Math.cos(a) * r * 0.9, 0.012 + 0.002 * i, -47.8 + Math.sin(a) * r, rnd() * 6.3); }
  const goals = spots.filter((q) => q[0] > 3.8 && q[0] < 4.6 && q[1] === 0 && q[2] < -121 && q[2] > -140), fly = Array.from({ length: FLY }, (_, i) => ({ to: goals[i % goals.length], w: rnd(), a: rnd() * 6.3, h: 1.3 + rnd() * 1.6, s: 0.8 + rnd() * 0.7 }));
  const dust = T.motes({ count: big ? 420 : 200, box: [13, 8, 26], size: 0.014, colour: [1, 0.86, 0.66], drift: [0.02, -0.01, 0.03], wander: 0.35 });

  let now = 0; const kick = Array(9).fill(0) as number[], hit = (i: number) => () => { kick[i] = 1; }, by = (n: number) => () => Math.abs(now - n) < 0.42; let desk = 1;
  const things: Thing[] = [
    { at: new Vector3(3.2, 3.4, -11), r: 2.4, hover: 0, on: by(0), act: hit(0) },
    { at: new Vector3(3.3, 1, -24.2), r: 1.3, hover: 0, on: by(1), act: () => { desk = desk > 0.5 ? 0.12 : 1; } },
    { at: new Vector3(-4.2, 1, -36.6), r: 1.4, hover: 0, on: by(2), act: hit(2) },
    { at: new Vector3(2.2, 0.4, -48.6), r: 1.7, hover: 0, on: by(3), act: hit(3) },
    { at: new Vector3(-4.4, 1.8, -83.6), r: 1.9, hover: 0, on: by(5), act: hit(5) },
    { at: new Vector3(0, 1.8, -100.6), r: 2.3, hover: 0, on: by(6), act: hit(6) },
    { at: new Vector3(-4.6, 1.8, -115.6), r: 2.4, hover: 0, on: by(7), act: hit(7) },
    { at: new Vector3(3.6, 1.3, -127), r: 2.4, hover: 0, on: by(8), act: hit(8) },
  ];
  const col = (k: "known" | "lift") => S.map((q) => q[k]), KNOWN = col("known"), LIFT = col("lift");

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, gut: 1, landed: 2, certs: 3, plan: [3.95, 4.12], cost: [4.92, 5.1], margin: [5.92, 6.1], remnants: 7, filed: [7.92, 8.1], how: [8.93, 9.07], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, d = along(LIFT, s), pale = smooth(4.35, 4.75, s);
      kick.forEach((_, i) => { kick[i] = Math.max(0, kick[i] - dt * 0.4); }); lampOn.value += (desk - lampOn.value) * Math.min(1, dt * 5); look1.value = Math.sin(Math.min(1, kick[2] * 1.2) * Math.PI * 0.5);
      day.value = smooth(0.1, 0.9, d); known.value = along(KNOWN, s);
      T.ride(f, { side: 0.95, foot: 0.93, near: 0.5, far: 7, colour: [mix(0.0105, 0.82, pale), mix(0.0085, 0.75, pale), mix(0.0075, 0.625, pale)], left: [0.38, 0.63], right: [0.38, 0.63] });
      const cz = T.camera.position.z; swap(cz);

      // ---- the crane: it waits over the arrival, then keeps ahead of the reader ----
      const bz = s < 3.4 ? -11 : mix(-11, -83.6, smooth(3.4, 4.3, s)), bx = mix(3.2, -4.4, smooth(3.4, 4.3, s)), over = during(4.2, 4.8, 9.2, 9.8, s), sway = 0.02 * Math.sin(t * 0.8) * (1 + 5 * kick[0]);
      const down = mix(4.7 + 0.12 * Math.sin(t * 0.3) - 1.2 * kick[0], mix(9.4, 3.42, smooth(4.3, 4.72, s)) + 5 * smooth(5.02, 5.35, s), over); bridge.put(0, 0, 0, bz); hoist.put(0, bx, 0, bz);
      hook.set(0, M.compose(P.set(bx + sway * 3, down, bz), Q.setFromAxisAngle(Y, 0), K.setScalar(1))); [[-0.14, -0.3], [0.14, -0.3], [-0.14, 0.3], [0.14, 0.3]].forEach(([x, z], i) => rope.set(i, M.compose(P.set(bx + x, down + 0.4, bz + z), Q.identity(), K.set(1, Math.max(0.1, 10.8 - down - 0.4), 1))));
      const landed = smooth(4.98, 5.04, s); lone.put(0, bx + sway * 3 - 0.02, mix(down - 3.32, 0.2, landed), bz);
      // Five rings, one for each part of what the lot really cost.
      for (let i = 0; i < 5; i++) { const e = smooth(4.72 + i * 0.075, 4.96 + i * 0.075, s) * (1 - smooth(5.5, 5.8, s)), out = kick[4] * 0; rings.set(i, M.compose(P.set(-4.42 + (i - 2) * 0.27, 1.22, -83.6), Q.setFromAxisAngle(X, t * 0.2 * (i % 2 ? 1 : -1)), K.setScalar(e > 0.01 ? mix(2.6, 0.66 + 0.05 * i + 0.12 * kick[5] * Math.sin(t * 5 + i), e) + out : 1e-3))); }
      // The lot that is checked before it goes: through the arch and on.
      const go = mix(-95.6, -106, smooth(5.72, 6.42, s)) - 1.6 * Math.sin(kick[6] * Math.PI); car.put(0, 0, 0, go); lone.put(1, 0, 0.42, go, Math.PI / 2 * 0); lone.put(2, -4.2, 0, -36.6 - 200);
      // Certificates find their coils.
      fly.forEach((q, i) => { const e = smooth(7.35 + q.w * 0.35, 7.8 + q.w * 0.35, s), back = Math.sin(kick[8] * Math.PI) * 0.8, k = clamp(e - back * (0.4 + 0.6 * q.w)), arc = Math.sin(k * Math.PI), z = mix(-125.4 + Math.sin(q.a) * 0.6, q.to[2] + (i % 3 - 1) * 0.36, k), x = mix(3.6 + Math.cos(q.a) * 0.5, q.to[0] - 0.71, k); Q.setFromAxisAngle(Y, mix(q.a, Math.PI / 2, k) + arc * 2 * q.s).multiply(QT.setFromAxisAngle(X, k * Math.PI / 2 + arc * Math.sin(t * 1.3 + i))); sheets.set(LOOSE + i, M.compose(P.set(x - arc * 1.8, mix(0.62 + 0.002 * i, 1.02 + ((i * 7) % 5 - 2) * 0.16, k) + arc * q.h, z), Q, K.setScalar(e > 0 || s > 6.6 ? 1 : 1e-3))); });
      if (kick[3] > 0) for (let i = 0; i < 16; i++) { const e = Math.sin(kick[3] * Math.PI), a = i * 2.4; sheets.set(i, M.compose(P.set(1.7 + Math.cos(a) * (0.6 + i * 0.12), 0.02 + e * (0.5 + 0.05 * i), -47.8 + Math.sin(a) * (0.6 + i * 0.12)), Q.setFromAxisAngle(Y, a + e * 2).multiply(QT.setFromAxisAngle(X, e * Math.sin(t * 3 + i))), K.setScalar(1))); }

      // ---- the light ----
      const v = day.value; sun.intensity = mix(0.75, 4.0, v); sun.color.setRGB(mix(0.62, 1, v), mix(0.76, 0.90, v), mix(1, 0.72, v)); fill.intensity = mix(0.22, 1.05, v); fill.color.setRGB(mix(0.50, 0.80, v), mix(0.60, 0.82, v), mix(0.78, 0.80, v)); fill.groundColor.setRGB(mix(0.2, 0.44, v), mix(0.17, 0.38, v), mix(0.14, 0.30, v));
      const on = lampOn.value; T.lamp(0, 3.0, 1.45, -24.0, 5.0 * on, 2.7 * on, 1.1 * on, 0.55); const g = over * (1 - landed * 0) * smooth(4.75, 5, s) * (1 - smooth(5.5, 5.8, s)); T.lamp(1, -3.4, 1.5, -82.2, 2.6 * g, 0.9 * g, 0.28 * g, 0.4); const p = during(5.4, 5.8, 6.4, 6.8, s); T.lamp(2, 0, 2.9, -100.6, 0.5 * p, 2.0 * p, 1.5 * p, 0.3); T.lamp(3, 2.4, 3.2, mix(-8, -45, smooth(2.4, 2.9, s)), 1.5 * (1 - v), 0.95 * (1 - v), 0.52 * (1 - v), 0.14);
      dust.mesh.position.set(0, 4, cz - 11); dust.gain.value = mix(0.25, 0.9, v);
      air.body.value.set(mix(0.014, 0.0042, v), 0, 0, 5); air.colour.value.setRGB(mix(0.040, 0.52, v), mix(0.050, 0.46, v), mix(0.066, 0.38, v)); air.glow.value.setRGB(mix(0.12, 0.95, v), mix(0.13, 0.76, v), mix(0.16, 0.52, v));
      look.exposure = mix(1.18, 0.98, v); look.contrast = 0.36; look.saturation = 1.08; look.vignette = 0.16 * (1 - pale); look.veilColour.setRGB(mix(0.0105, 0.83, pale), mix(0.0085, 0.765, pale), mix(0.0075, 0.65, pale));
      sun.shadow.needsUpdate = f.probe || turn++ % 2 === 0;
      T.reflect();
    },
    dispose: T.dispose,
  };
}
const QT = new Quaternion();
