/**
 * "The journey of creation: out of the paper" (/case-studies/cashpo, KarroFin).
 *
 * A records hall after hours, its aisles walled in with loan files tied in red
 * tape. In the middle of it one stack lets go; the change spreads outwards ring
 * by ring, and wherever it has passed a lit glass pillar stands on a clean floor,
 * joined to its neighbours, while the shutters of the hall open to the day. An
 * invented hall; the pillars are a figure of speech, not a picture of the system.
 *
 * Metres; the aisle runs along -z at x = 0, the change begins at HEART. `reach`
 * is how far it has got. Parts: tools/worlds/files.py.
 */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const HEART: V3 = [2.5, 0, -9], DX = 2.3, DZ = 2.6, NX = 5, NZ = 15, HIGH = 11, LAYER = 0.34;
const go = (eye: V3, see: V3, put: number, fov: number, tall?: { eye?: V3; at?: V3; fov?: number }) => view(eye, see, put, { fov, tall });
const S = [
  { at: go([-0.5, 1.5, 13.2], [1.3, 2.7, 2], 0.36, 46, { eye: [-0.3, 1.7, 14], at: [0.4, 2.4, 2], fov: 56 }), reach: -1.2, day: 0 }, // arrival
  { at: go([0.35, 1.5, 7.2], [2.5, 1.35, 4.7], 0.4, 40, { eye: [0.2, 1.7, 7.6], at: [2.4, 1.2, 4.7], fov: 48 }), reach: -1.2, day: 0 }, // figures
  { at: go([-0.8, 1.3, 2.4], [1.6, 3.9, -6], 0.32, 50, { eye: [-0.4, 1.4, 3], at: [0.7, 3.4, -6], fov: 60 }), reach: -1.2, day: 0.06 }, // context
  { at: go([-0.7, 1.7, -3.6], [2.5, 2.2, -9], 0.38, 44, { eye: [-0.6, 1.9, -3], at: [2.2, 1.9, -9], fov: 54 }), reach: 0.15, day: 0.12 }, // challenge
  { at: go([-0.7, 1.9, -5.2], [2.6, 2.1, -9], -0.4, 46, { eye: [-0.4, 2.1, -4.6], at: [2.5, 1.7, -9], fov: 56 }), reach: 1.5, day: 0.3 }, // needs
  { at: go([-4.2, 6.4, 1.6], [2.8, 1.4, -10.5], 0.36, 46, { eye: [-1.6, 7.4, 3], at: [2.4, 1.6, -10], fov: 56 }), reach: 4.6, day: 0.75 }, // solution
  { at: go([3.65, 1.7, -4.9], [2.5, 1.7, -11.6], -0.4, 46, { eye: [3.65, 1.9, -4.9], at: [3.2, 1.6, -11], fov: 56 }), reach: 8, day: 0.95 }, // features
  { at: go([-9.5, 7.6, 7], [2.4, 1.0, -9.5], 0.34, 44, { eye: [-5, 9, 9], at: [1.6, 0.6, -9], fov: 56 }), reach: 13, day: 1 }, // engineering
  { at: go([-0.6, 0.62, -1.4], [2.6, 2.3, -14], 0.34, 48, { eye: [-0.3, 0.9, -0.4], at: [1.0, 2.2, -14], fov: 58 }), reach: 30, day: 1 }, // impact
  { at: go([13.2, 4.6, -28], [-1.5, 1.7, -12], 0.36, 44, { eye: [10, 6, -27], at: [-1, 1.4, -12], fov: 54 }), reach: 40, day: 1.1 }, // built
  { at: go([-3.6, 1.45, 1.2], [-2.5, 1.9, -6.8], 0.4, 42, { eye: [-3.6, 1.7, 2], at: [-2.6, 1.7, -7], fov: 52 }), reach: 40, day: 1.8 }, // quote
  { at: go([0, 5.6, 15.5], [2.6, 4.2, -30], 0.26, 50, { eye: [0, 6.4, 16], at: [0, 3.6, -30], fov: 62 }), reach: 40, day: 2 }, // close
];
const row = (k: "reach" | "day", s: number) => along(S.map((q) => q[k]), s);

export async function files(kit: WorldKit): Promise<World> {
  const reach = { value: -1.2 }, day = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "files", {
    stops: S.map((q) => q.at),
    far: 500,
    sway: 0.16,
    // uDay: 0 night, 1 day, 2 dusk. done(): how clean this place has become.
    decl: `uniform float uReach, uDay; float duskOf() { return smoothstep(1.2, 2.0, uDay); } float dayOf() { return smoothstep(0.0, 1.0, uDay); }
      float done(vec3 p) { return smoothstep(0.6, -1.4, length(p.xz - vec2(${HEART[0].toFixed(1)}, ${HEART[2].toFixed(1)})) - uReach); }`,
    uniforms: { uReach: reach, uDay: day },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.05, 0.075, 0.11), vec3(0.015, 0.03, 0.06), y) + stars(d) * 0.4;
      vec3 noon = mix(vec3(1.0, 0.99, 0.94), vec3(0.42, 0.62, 0.74), smoothstep(0.0, 0.8, y)) + vec3(0.2, 0.13, 0.03) * to;
      vec3 low = mix(mix(vec3(1.25, 0.50, 0.18), vec3(0.50, 0.30, 0.32), smoothstep(0.0, 0.3, y)), vec3(0.07, 0.12, 0.22), smoothstep(0.15, 0.8, y));
      return mix(mix(night, noon, dayOf()), low, duskOf()); }`,
    ground: [0.2, 0.17, 0.13],
    dresses: {
      wall: { colour: 0xb9ad93, grain: "{ float c = smoothstep(0.0, 1.0, done(vWorld)); float s = fbm(vWorld.zy * 0.5 + vWorld.x); vec3 old = vec3(0.34, 0.27, 0.18) * (0.55 + 0.7 * s) * (1.0 - 0.4 * smoothstep(3.0, 0.0, vWorld.y)); diffuseColor.rgb = mix(old, diffuseColor.rgb * (0.90 + 0.12 * s), c); }" },
      stonew: { colour: 0xcfc5ae, grain: "{ float c = done(vWorld); float s = n2(vWorld.zy * 1.7 + vWorld.x); diffuseColor.rgb = mix(vec3(0.36, 0.30, 0.215) * (0.6 + 0.5 * s), diffuseColor.rgb * (0.92 + 0.1 * s), c); }" },
      roofm: { colour: 0xb3a88f, sides: true, flat: true, grain: "{ float c = done(vWorld); vec2 q = abs(fract(vMetre / vec2(1.5, 1.25)) - 0.5); float pan = smoothstep(0.40, 0.44, max(q.x, q.y)); diffuseColor.rgb = mix(vec3(0.24, 0.19, 0.135), diffuseColor.rgb, c) * mix(0.78, 1.0, pan) * (0.85 + 0.2 * n2(vWorld.xz)); }" },
      mull: { colour: 0x2f4a42, rough: 0.5, shine: 0.3 },
      floor: { colour: 0xc3baa5, flat: true, rough: 0.3, shine: 0.3, mirror: [0.16, 0.55], wet: "mix(0.10, 1.0, done(vWorld))",
        grain: "{ float c = done(vWorld); vec2 t = vWorld.xz / vec2(0.62); float j = joint(t, 0.012); vec3 old = vec3(0.20, 0.15, 0.105) * (0.6 + 0.6 * fbm(vWorld.xz * 0.8)) * (0.8 + 0.3 * h2(floor(t))); old *= 1.0 - 0.5 * j; vec3 neu = diffuseColor.rgb * (0.90 + 0.08 * h2(floor(t)) + 0.05 * n2(vWorld.xz * 3.0)) * (1.0 - 0.16 * j); diffuseColor.rgb = mix(old, neu, c); }",
        glow: `{ float c = done(vWorld); vec2 q = vec2((abs(vWorld.x) - 2.5) / ${DX.toFixed(1)}, (vWorld.z - 6.6) / ${DZ.toFixed(1)}); vec2 g = abs(q - floor(q + 0.5)) * vec2(${DX.toFixed(1)}, ${DZ.toFixed(1)}); float inX = step(-0.05, q.x) * step(q.x, ${(NX - 1 + 0.05).toFixed(2)}), inZ = step(q.y, 0.05) * step(${(-(NZ - 1) - 0.05).toFixed(2)}, q.y); if (abs(vWorld.x) < 2.5) { inX = 1.0; g.x = 9.0; }
          float w = 0.02, fx = fwidth(vWorld.x), fz = fwidth(vWorld.z); float lx = smoothstep(w + fx, w, g.x) * inX * inZ, lz = smoothstep(w + fz, w, g.y) * inX * inZ; float px = smoothstep(0.42, 0.5, fract(vWorld.z * 0.16 + uTime * 0.22 + h1(floor(q.x + 0.5)))) * step(fract(vWorld.z * 0.16 + uTime * 0.22 + h1(floor(q.x + 0.5))), 0.5), pz = smoothstep(0.42, 0.5, fract(vWorld.x * 0.16 - uTime * 0.2 + h1(floor(q.y + 0.5) + 40.0))) * step(fract(vWorld.x * 0.16 - uTime * 0.2 + h1(floor(q.y + 0.5) + 40.0)), 0.5);
          float n = mix(1.0, 0.75, dayOf() * (1.0 - duskOf())); own = c * n * (vec3(1.9, 0.62, 0.14) * max(lx, lz) + vec3(4.2, 2.3, 0.9) * (lx * px + lz * pz)); float ring = abs(length(vWorld.xz - vec2(${HEART[0].toFixed(1)}, ${HEART[2].toFixed(1)})) - uReach); own += vec3(1.9, 0.85, 0.28) * smoothstep(0.55, 0.0, ring) * step(0.2, uReach) * (0.5 + 0.5 * n2(vWorld.xz * 4.0 + uTime)); }` },
      file: { colour: 0x9a7850, grain: "{ float r = h2(floor(vWorld.xz * 2.3) + floor(vWorld.y * 5.9)); diffuseColor.rgb = (r < 0.3 ? vec3(0.42, 0.30, 0.17) : r < 0.55 ? vec3(0.50, 0.40, 0.25) : r < 0.75 ? vec3(0.25, 0.26, 0.20) : r < 0.9 ? vec3(0.42, 0.20, 0.12) : vec3(0.24, 0.27, 0.32)) * (0.75 + 0.4 * n2(vWorld.xz * 9.0 + vWorld.y * 7.0)); }" },
      edge: { colour: 0xcdbb94, flat: true, grain: "{ float l = vWorld.y / 0.0062, fw = fwidth(l); float s = mix(h2(vec2(floor(l), floor((vWorld.x + vWorld.z) * 2.6))), 0.5, clamp(fw * 1.2 - 0.3, 0.0, 1.0)); diffuseColor.rgb *= (0.58 + 0.42 * s) * (0.82 + 0.25 * n2(vWorld.xz * 5.0 + vWorld.y * 2.0)); }" },
      tape: { colour: 0xa8291a, rough: 0.6, shine: 0.25 },
      wood: { colour: 0x6e4527, rough: 0.4, shine: 0.55, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(36.0, 2.2)) + 0.12 * n2(vMetre * vec2(170.0, 7.0));" }, leather: { colour: 0x2f4a42, rough: 0.5, shine: 0.4 },
      brass: { colour: 0xa67f3e, rough: 0.24, metal: 0.9, shine: 1.1 }, iron: { colour: 0x2a2c2a, rough: 0.5, shine: 0.4 }, steel: { colour: 0xb9bab4, rough: 0.25, metal: 0.75, shine: 1 },
      lamp: { colour: 0xfff0d2, glow: "own = vec3(5.0, 3.3, 1.6) * mix(1.0, 0.18, dayOf() * (1.0 - duskOf()));" },
      glass: { colour: 0x7fb5a8, rough: 0.04, shine: 1.6, glass: 0.26 },
      core: { colour: 0xffe6b8, glow: "own = vec3(2.3, 1.22, 0.42) * (0.55 + 0.45 * sin(vWorld.y * 2.1 - uTime * 1.3 + h2(vOwn.xz) * 6.3)) * mix(1.2, 0.55, dayOf() * (1.0 - duskOf()));" },
      plate: { colour: 0xb9cfc6, rough: 0.15, shine: 1.2, glow: "own = vec3(0.60, 0.36, 0.15) * mix(0.55, 0.10, dayOf() * (1.0 - duskOf()));" },
      sheet: { colour: 0xf0e6cf, sides: true, thin: 0.4, grain: "{ vec2 q = fract(vMetre * vec2(1.0, 1.0)); float r = q.y * 16.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.14, 0.18), 0.55 * step(0.35, fract(r)) * step(fract(r), 0.6) * step(0.1, q.x) * step(q.x, 0.4 + 0.5 * h1(floor(r))) * clamp(1.5 - fwidth(r) * 1.5, 0.0, 1.0)); }", glow: "own = diffuseColor.rgb * vec3(0.5, 0.3, 0.12);" },
    },
    sun: { dir: [0.75, 0.62, -0.35], colour: 0xfff0d6, power: 4, reach: 20 },
    fill: { sky: 0xe8ece8, ground: 0xb7a98c, power: 1 },
    lamps: 5,
    mirror: { y: 0, scale: big ? 0.42 : 0.25 },
    finish: { bloom: 0.4, knee: 1.2, shafts: 0.02, reach: 34, density: "float density(vec3 p) { return smoothstep(16.2, 15.4, abs(p.x)) * smoothstep(-34.0, -33.0, p.z); }" },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(5);

  // ---- the hall ----
  const floor = T.land("floor", -16.4, 16.4, 20, -34.6, () => 0);
  const bays: number[][] = [];
  for (let i = 0; i < 11; i++) { const z = 17 - i * 5; bays.push([16, 0, z, -Math.PI / 2], [-16, 0, z, Math.PI / 2]); }
  T.place("bay", bays); T.place("vault", Array.from({ length: 11 }, (_, i) => [0, 0, 17 - i * 5]), big);
  T.place("end", [[0, 0, -34.4]]);
  T.one("desk").position.set(1.75, 0, 9.9); T.place("trolley", [[-0.95, 0, 4.4, 0.12]]);
  T.place("hanging", [[0, 4.9, 9.4], [0, 5.2, 1], [0, 5.2, -8], [0, 5.2, -17]], false);

  // ---- the stacks, and what takes the place of each ----
  type Stack = { x: number; z: number; d: number; n: number; r: number };
  const stacks: Stack[] = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) for (const s of [-1, 1]) {
    const x = s * (2.5 + i * DX), z = 6.6 - j * DZ, d = Math.hypot(x - HEART[0], z - HEART[2]);
    stacks.push({ x, z, d, n: Math.round(mix(6.5, HIGH, Math.pow(rnd(), 0.7))), r: rnd() });
  }
  stacks.sort((a, b) => a.d - b.d);
  const N = stacks.length, total = stacks.reduce((a, q) => a + q.n, 0), half = Math.ceil(total / 2);
  const layers = [T.many("layer_a", half + 1), T.many("layer_b", half + 1, big)];
  const shell = T.many("shell", N, false), inner = T.many("inner", N * 5, false), feet = T.many("foot", N, false), caps = T.many("cap", N, false);
  T.place("ladder", [[1.66, 0, 1.3, Math.PI / 2 + 0.0]]);
  const LOOSE = big ? 150 : 80, loose = T.many("folder", LOOSE, false);
  const dust = T.motes({ count: big ? 520 : 180, box: [9, 6, 9], size: 0.008, colour: [1, 0.84, 0.6], drift: [0.015, 0.02, 0.01], wander: 0.25, gain: 0.7 });

  let now = 0, was = -99, burst = 0, lift = 0;
  const things: Thing[] = [
    { at: new Vector3(HEART[0], 2.2, HEART[2]), r: 1.3, hover: 0, on: () => now > 2.6 && now < 8.6, act: () => { burst = 1; } },
    { at: new Vector3(-2.5, 1.9, -6.4), r: 1.0, hover: 0, on: () => now > 9.4 && now < 10.6, act: () => { burst = 1; } },
  ];
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(0, 0, 0, "YXZ"), P = new Vector3(), Z = new Vector3(), dir = new Vector3();
  const HIDE = new Matrix4().makeScale(1e-4, 1e-4, 1e-4);

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, figures: 1, context: 2, challenge: 3, needs: [3.93, 4.07], solution: 5, features: [5.95, 6.05], engineering: [6.93, 7.07], impact: 8, built: [8.95, 9.05], quote: 10, close: 11 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const s = now, t = f.time, R = row("reach", s), d = row("day", s), light = smooth(0, 1, d), dusk = smooth(1.2, 2, d), pale = smooth(0.35, 0.72, d) * (1 - smooth(1.25, 1.65, d));
      reach.value = R; day.value = d;
      if (!f.probe) { burst = Math.max(0, burst - f.dt * 0.45); lift = burst * Math.sin(Math.PI * burst); }

      // Files go up off the top of each stack and are gone; the pillar comes up inside.
      const p0 = (q: Stack) => clamp((R - q.d + 1.1) / 2.4);
      if (Math.abs(R - was) > 1e-4) {
        was = R; const n = [0, 0];
        stacks.forEach((q, i) => {
          const p = p0(q), h = q.n * LAYER * 0.94, up = smooth(0.25, 1, p);
          for (let k = 0; k < q.n; k++) {
            const go = smooth(0, 1, (p * 1.5 - ((q.n - 1 - k) / q.n) * 0.9) / 0.6), w = k % 2; if (go >= 1) continue;
            const a = q.r * 40 + k * 2.1; E.set(go * 0.7 * Math.sin(a), (k % 3 === 0 ? Math.PI : 0) + 0.07 * Math.sin(a * 3) + go * 1.8, go * 0.7 * Math.cos(a));
            M.compose(P.set(q.x + 0.045 * Math.sin(a) + go * 0.6 * Math.sin(a * 5), k * LAYER + go * go * 2.8, q.z + 0.04 * Math.cos(a) + go * 0.6 * Math.cos(a * 5)), Q.setFromEuler(E), Z.setScalar(1 - go * go)); layers[w].set(n[w]++, M);
          }
          if (up <= 0.001) { shell.set(i, HIDE); feet.set(i, HIDE); caps.set(i, HIDE); for (let k = 0; k < 5; k++) inner.set(i * 5 + k, HIDE); return; }
          const y = h * up; shell.put(i, q.x, 0.1, q.z, 0, 1, y); feet.put(i, q.x, 0, q.z, 0, smooth(0.2, 0.5, p)); caps.put(i, q.x, 0.1 + y, q.z);
          for (let k = 0; k < 5; k++) { const c = clamp(y - k, 0, 1); if (c <= 0.01) inner.set(i * 5 + k, HIDE); else inner.put(i * 5 + k, q.x, 0.1 + k, q.z, 0, 1, c); }
        });
        layers.forEach((l, w) => l.count(n[w]));
      }
      // Loose files caught in the change: rising in a slow turn along its edge.
      const flying = during(2.7, 3.6, 7.6, 8.4, s);
      for (let i = 0; i < LOOSE; i++) {
        const a = i * 2.39996 + t * 0.05, c = (i * 0.618 + t * (0.05 + 0.04 * ((i * 7) % 5) / 5)) % 1, rr = Math.max(0.35, R) + ((i * 13) % 10) * 0.12 - 0.6 + lift * 0.8, k = flying * Math.sin(Math.PI * c) * (Math.abs(HEART[0] + Math.cos(a) * rr) < 14 ? 1 : 0);
        if (k < 0.01) { loose.set(i, HIDE); continue; }
        E.set(t * 0.5 + i, t * 0.4 + i * 2, t * 0.3 + i * 3); loose.set(i, M.compose(P.set(HEART[0] + Math.cos(a) * rr, 1 + c * 5.4 + lift, HEART[2] + Math.sin(a) * rr), Q.setFromEuler(E), Z.setScalar(k * 0.9)));
      }

      const high = during(4.4, 5, 5.3, 5.8, s) + during(6.3, 7, 7.2, 7.8, s) + during(8.3, 8.9, 9.2, 9.7, s) + smooth(10.3, 11, s) * 1.2;
      T.ride(f, { side: 0.95, foot: 0.93, near: mix(0.6, 3, high), far: mix(2.4, 11, high), colour: [mix(0.026, 0.83, pale), mix(0.021, 0.795, pale), mix(0.017, 0.70, pale)], left: [0.37, 0.64], right: [0.38, 0.64] }, (m) => {
        // Over the stacks, not through them.
        const over = during(4.1, 4.4, 4.7, 5, s) * 1.6 + during(7.1, 7.4, 7.55, 7.95, s) * 0.8; m.eye.y += over;
      });
      air.sun.value.copy(dir.set(mix(0.75, 0.10, dusk), mix(mix(0.35, 0.66, light), 0.17, dusk), mix(-0.35, -1, dusk))).normalize();
      sun.color.setRGB(mix(0.55, 1, light), mix(0.68, mix(0.93, 0.50, dusk), light), mix(1, mix(0.80, 0.22, dusk), light)); sun.intensity = mix(0.35, mix(4.2, 2.6, dusk), light);
      fill.color.setRGB(mix(0.42, mix(0.96, 0.55, dusk), light), mix(0.42, mix(0.95, 0.46, dusk), light), mix(0.50, mix(0.90, 0.50, dusk), light)); fill.groundColor.setRGB(mix(0.20, mix(0.80, 0.30, dusk), light), mix(0.15, mix(0.72, 0.20, dusk), light), mix(0.10, mix(0.58, 0.14, dusk), light)); fill.intensity = mix(0.30, mix(0.82, 0.42, dusk), light);
      air.body.value.set(mix(0.022, 0.0025, light), 0.05, 0, 6);
      air.colour.value.setRGB(mix(0.030, mix(0.82, 0.20, dusk), light), mix(0.026, mix(0.80, 0.13, dusk), light), mix(0.026, mix(0.72, 0.11, dusk), light)); air.glow.value.setRGB(mix(0.10, mix(1.0, 0.85, dusk), light), mix(0.07, mix(0.93, 0.36, dusk), light), mix(0.05, mix(0.76, 0.14, dusk), light));
      look.exposure = 1.04; look.contrast = 0.34; look.saturation = 1.06; look.vignette = 0.26 * (1 - pale); look.shafts = big ? mix(0.02, mix(0.006, 0.006, dusk), light) : 0;
      look.veilColour.setRGB(mix(0.010, 0.85, pale), mix(0.008, 0.815, pale), mix(0.006, 0.72, pale));
      dust.gain.value = mix(0.8, 0.25, light);
      const W = mix(1, 0.12, light) + 0.35 * dusk;
      T.lamp(0, 1.05, 1.15, 9.7, 1.7 * W, 1.05 * W, 0.48 * W, 0.5); T.lamp(1, 0, 4.6, 8.2, 5.4 * W, 3.4 * W, 1.6 * W, 0.10); T.lamp(2, 0, 4.9, 1, 5.4 * W, 3.4 * W, 1.6 * W, 0.10); T.lamp(3, 0, 4.9, -8, 4 * W, 2.5 * W, 1.2 * W, 0.10);
      const g = smooth(0.1, 2, R) * (1 - 0.6 * light) + things[0].hover * 0.5 + lift; T.lamp(4, HEART[0] - 0.9, 2.2, HEART[2] + 0.9, 4.6 * g, 2.5 * g, 0.9 * g, 0.12);
      // The stacks stand on a dull floor: nothing of them shows in it, and at night nothing of their shadows either.
      const paper = layers.flatMap((l) => l.meshes);
      for (const m of paper) m.castShadow = light > 0.15;
      if (R > 0.2) T.reflect([floor, ...paper]);
    },
    dispose: () => T.dispose(),
  };
}
