/**
 * "The product constellation" (/our-products).
 *
 * Four installations stand in a shallow lake after sunset, one for each product, and a
 * lit way over the water joins them. SteelOS is a frame made from the stock beside it.
 * RecruitNicely is a field of tall panels: most turn away, seven turn to the reader and
 * light the way to a door. PerformNicely is a mobile, where every small weight holds up a
 * larger one. OutPilot is a ring of glass cabins that go on working round a closed laptop.
 * They are figures of speech for what the products do, not pictures of their screens.
 *
 * Metres; the water is y = 0. Parts: tools/worlds/constellation.py.
 */
import { CatmullRomCurve3, Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type StopAt, type V3, view } from "../set";

const A: V3 = [0, 0, -36], B: V3 = [40, 0, -80], C: V3 = [-4, 0, -130], D: V3 = [38, 0, -180];
const S: StopAt[] = [
  view([5, 5.6, 21], [7.4, 2.6, -62], 0.34, { fov: 42, up: -0.12, tall: { eye: [20, 9, 26], at: [14, 0, -50], fov: 54 } }), // arrival
  view([-12, 2.3, -15], [0.4, 3.8, -36], 0.36, { fov: 46, tall: { eye: [-6, 3.6, -8], at: [0.6, 3.4, -36], fov: 52 } }), // SteelOS
  view([13, 2.3, -23.4], [4.9, 5, -36], -0.36, { fov: 48, tall: { eye: [13, 3.2, -20], at: [5, 4.4, -36], fov: 56 } }), // what it does
  view([25, 2.4, -62], [40, 2.2, -80], 0.36, { fov: 44, tall: { eye: [31, 3.6, -56], at: [40, 1.4, -80], fov: 52 } }), // RecruitNicely
  view([34.4, 2.3, -69.4], [40, 2.4, -92], -0.34, { fov: 42, tall: { eye: [39, 3.2, -64], at: [40, 1.6, -92], fov: 44 } }), // what it does
  view([-15, 1.9, -109], [-4, 7, -130], 0.36, { fov: 50, tall: { eye: [-4, 2.4, -103], at: [-4, 6.6, -130], fov: 54 } }), // PerformNicely
  view([5.4, 4.2, -118.6], [-4, 7.6, -130], -0.36, { fov: 52, tall: { eye: [4, 4, -116], at: [-4, 7, -130], fov: 60 } }), // what it does
  view([22, 2.4, -160], [38, 2.6, -181], 0.36, { fov: 46, tall: { eye: [32, 4, -152], at: [37, 1.6, -180], fov: 54 } }), // OutPilot
  view([40.9, 2.5, -176.9], [38, 1.5, -180], -0.36, { fov: 50, up: -0.1, tall: { eye: [40.4, 3.2, -173.4], at: [38, 1.2, -180], fov: 58 } }), // what it does
  view([34, 27, 24], [-10, 1, -98], 0.3, { fov: 52, up: 0.12, tall: { eye: [50, 78, 6], at: [18, 0, -112], fov: 52 } }), // ready
];
const LAST = S.length - 1, ROWS = 8, ACROSS = 12, CABINS = 7, MAIL = 42;

export async function constellation(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, on = { value: [1, 1, 1, 1] }, pick = { value: 0 }, live = { value: 1 }, go = { value: 0 }, thread = { value: 1 };
  const T = await createSet(kit, "constellation", {
    stops: S,
    far: 1600,
    sway: 0.35,
    decl: "uniform float uPick, uLive, uGo, uWay; uniform float uOn[4]; varying float vMate; varying vec2 vPart; float at(vec3 o) { return o.z > -58.0 ? uOn[0] : o.z > -104.0 ? uOn[1] : o.z > -152.0 ? uOn[2] : uOn[3]; }",
    uniforms: { uOn: on, uPick: pick, uLive: live, uGo: go, uWay: thread },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = 0.5 + 0.5 * dot(normalize(d.xz + 1e-4), normalize(vec2(0.55, -0.83))); to *= to;
      vec3 c = mix(mix(vec3(0.060, 0.085, 0.115), vec3(0.62, 0.235, 0.105), to), mix(vec3(0.010, 0.017, 0.034), vec3(0.026, 0.038, 0.072), to), smoothstep(0.0, 0.34, y)); c = mix(c, vec3(0.115, 0.17, 0.20), 0.6 * smoothstep(0.04, 0.12, y) * smoothstep(0.42, 0.12, y) * to);
      vec3 b = normalize(vec3(0.72, 0.36, 0.59)); float w = dot(d, b), n = fbm(d.xy * 3.1 + d.z * 2.3), band = exp(-w * w * 16.0) * smoothstep(0.02, 0.35, y); c += vec3(0.070, 0.075, 0.105) * band * smoothstep(0.25, 0.75, n) * 1.6 + vec3(0.09, 0.045, 0.03) * band * band * smoothstep(0.5, 0.8, fbm(d.zx * 5.0 + 2.0));
      float s = stars(d) + stars(d.yzx * 1.31) * (0.35 + 1.4 * band); c += vec3(1.0, 0.94, 0.86) * s * smoothstep(0.015, 0.16, y) * 1.7; return c; }`,
    ground: [0.02, 0.022, 0.028],
    dresses: {
      steel: { colour: 0xffffff, rough: 0.45, metal: 0.45, shine: 0.7, grain: "{ float r = h2(floor(vMetre * vec2(1.3, 0.4))); diffuseColor.rgb = mix(vec3(0.40, 0.43, 0.45), vec3(0.50, 0.235, 0.12), smoothstep(0.55, 0.8, n2(vMetre * vec2(2.0, 0.5) + vOwn.x)) * 0.55) * (0.72 + 0.2 * r + 0.25 * n2(vMetre * vec2(9.0, 2.0))); }" },
      coil: { colour: 0xb9bab8, rough: 0.28, metal: 0.7, shine: 1, grain: "diffuseColor.rgb = vec3(0.56, 0.55, 0.52) * (0.80 + 0.22 * sin(vMetre.y * 95.0)) * (0.85 + 0.25 * h2(floor(vWorld.xy * 0.7)));" }, dark: { colour: 0x25231f, rough: 0.5, shine: 0.3 },
      weld: { colour: 0xffb060, glow: "own = vec3(6.0, 2.2, 0.5) * uOn[0] * (0.35 + 0.9 * step(0.42, n2(vec2(uTime * 11.0, vWorld.x * 3.0 + vWorld.z))));" }, sheet: { colour: 0x8b9896, rough: 0.35, metal: 0.55, shine: 0.8, sides: true, grain: "diffuseColor.rgb *= 0.8 + 0.25 * n2(vMetre * 2.0);" },
      panel: { colour: 0xffffff, rough: 0.25, shine: 0.9, vert: "varying float vMate; varying vec2 vPart;", move: "vMate = step(1.005, length(toWorld[2].xyz)); vPart = position.xy;", grain: "{ vec2 q = vec2(vPart.x / 0.62 + 0.5, (vPart.y - 0.27) / 2.1); diffuseColor.rgb = mix(vec3(0.050, 0.075, 0.080), vec3(0.60, 0.42, 0.24), vMate * uPick) * (0.9 + 0.2 * q.y); }", glow: "{ vec2 q = vec2(vPart.x / 0.62 + 0.5, (vPart.y - 0.27) / 2.1); float r = floor(q.y * 22.0), id = h2(floor(vOwn.xz * 3.0)), len = 0.25 + 0.6 * h1(r + id * 40.0), row = step(0.35, fract(q.y * 22.0)) * step(fract(q.y * 22.0), 0.68) * step(0.12, q.x) * step(q.x, 0.12 + len * 0.8) * step(q.y, 0.70) * step(0.06, q.y) * step(0.18, h1(r * 3.0 + id * 7.0)); vec2 h = (q - vec2(0.3, 0.84)) * vec2(0.62, 2.1); float disc = smoothstep(0.125, 0.115, length(h)); vec3 idle = vec3(0.16, 0.30, 0.31), good = vec3(2.6, 1.25, 0.42); own = mix(idle * (0.7 + 0.5 * sin(uTime * 0.8 + id * 30.0)) * (1.0 - 0.65 * uPick), good, vMate * uPick) * (row * 0.8 + disc) * uOn[1]; own += vec3(0.42, 0.18, 0.05) * vMate * uPick * uOn[1]; }" },
      edge: { colour: 0x9a7a48, rough: 0.35, metal: 0.6, shine: 0.8 }, bronze: { colour: 0x8a6236, rough: 0.38, metal: 0.5, shine: 0.7, grain: "{ float v = smoothstep(0.5, 0.8, n2(vMetre * vec2(3.0, 0.8))); diffuseColor.rgb = mix(diffuseColor.rgb * (0.8 + 0.3 * n2(vMetre * 7.0)), vec3(0.13, 0.27, 0.235), v * 0.45 * smoothstep(3.0, 0.0, vWorld.y)); }" }, red: { colour: 0xb8401f, rough: 0.4, shine: 0.5 }, iron: { colour: 0x33302d, rough: 0.4, metal: 0.4, shine: 0.5 }, wire: { colour: 0x6b6256 },
      core: { colour: 0xffd9a0, glow: "{ float a = at(vWorld), q = vWorld.z < -152.0 ? uLive * (0.8 + 0.2 * sin(uTime * 2.0 + floor(vWorld.x * 0.3) * 2.0 + vWorld.y * 7.0)) : 1.0; own = vec3(4.2, 2.0, 0.72) * a * q; }" }, glass: { colour: 0x9fc4c4, glass: 0.16, shine: 1.2, rough: 0.05, sides: true, glow: "own = vec3(0.20, 0.10, 0.035) * uOn[3] * uLive;" },
      stone: { colour: 0x8a8274, rough: 0.85, grain: "diffuseColor.rgb *= (0.66 + 0.35 * n2(vMetre * 2.1) + 0.15 * n2(vMetre * 15.0)) * mix(0.45, 1.0, smoothstep(0.02, 0.35, vWorld.y));" }, alu: { colour: 0xb9bbb8, rough: 0.25, metal: 0.7, shine: 1 }, timber: { colour: 0x6d5138, rough: 0.8, vert: "varying vec2 vPart;", move: "vPart = position.xz;", glow: "own = vec3(1.5, 0.58, 0.15) * (uWay - 1.0) * 0.42 * smoothstep(0.35, 0.85, abs(vPart.x));", grain: "diffuseColor.rgb *= 0.55 + 0.4 * n2(vMetre * vec2(1.6, 24.0)) + 0.2 * n2(vMetre * 5.0);" },
      lamp: { colour: 0xffd9a0, vert: "varying float vMate;", move: "vMate = float(gl_InstanceID);", glow: "{ float p = fract(vMate / 26.0 - uTime * 0.16), r = exp(-p * 9.0); own = vec3(3.0, 1.25, 0.36) * (0.34 + 1.5 * r) * uWay * smoothstep(0.0, 8.0, uGo - vMate); }" }, rock: { colour: 0x4a433b, rough: 0.9, grain: "diffuseColor.rgb *= (0.5 + 0.6 * n2(vMetre * 2.3)) * mix(0.5, 1.0, smoothstep(0.0, 0.3, vWorld.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.60, 0.56), smoothstep(0.62, 0.8, n2(vWorld.xz * 1.8)) * 0.5);" },
      plane: { colour: 0xffffff, sides: true, glow: "own = vec3(2.6, 1.55, 0.72) * uOn[3];" }, mesa: { colour: 0xffffff, flat: true, grain: "{ float b = fract(vWorld.y * 0.045 + 0.3 * n2(vWorld.xz * 0.02)); diffuseColor.rgb = mix(vec3(0.17, 0.085, 0.055), vec3(0.28, 0.16, 0.10), smoothstep(0.3, 0.7, b)) * (0.6 + 0.5 * n2(vWorld.xz * 0.12 + vWorld.y * 0.2)); }" },
    },
    sun: { dir: [0.5, 0.12, -0.86], colour: 0xffc79c, power: 1.1, reach: 30 },
    fill: { sky: 0x5a7890, ground: 0x3a2c22, power: 0.8 },
    lamps: 3,
    mirror: { y: 0, scale: big ? 0.45 : 0.28 },
    finish: { bloom: 0.62, knee: 0.95 },
  });
  const { air, look, sun, fill } = T, rnd = seeded(17);
  const water = T.water(1900, 1900, 0, -150, { deep: [0.0035, 0.0060, 0.0085], chop: 0.11, size: 1.4, flow: [0.10, 0.06], gain: 0, still: 0.42 });

  // ---- the far shore ----
  const nz = (x: number, z: number) => { const q = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return q - Math.floor(q); };
  const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(nz(i, j), nz(i + 1, j), a), mix(nz(i, j + 1), nz(i + 1, j + 1), a), b); };
  T.land("mesa", -900, 900, -1000, 700, (x, z) => { const r = Math.hypot(x - 20, z + 100), n = vn(x * 0.007 + 4, z * 0.007), m = smooth(0.52, 0.60, n) * 44 + smooth(0.66, 0.72, n) * 34; return -4 + smooth(330, 420, r) * (m + 7 * vn(x * 0.03, z * 0.03)); }, 130, 124);
  T.place("rock", Array.from({ length: 26 }, () => { const a = rnd() * 6.3, r = 60 + rnd() * 150; return [20 + Math.cos(a) * r, -0.3, -100 + Math.sin(a) * r * 1.1, rnd() * 6, mix(0.5, 2.6, rnd() * rnd()), mix(0.25, 0.8, rnd())]; }).filter(([x, , z]) => ![A, B, C, D].some((p) => Math.hypot(x - p[0], z - p[2]) < 24) && !S.some((q) => Math.hypot(q.eye[0] - x, q.eye[2] - z) < 14)), false); T.place("rock_b", [[-14, -0.2, -20, 1, 0.8, 0.5], [20, -0.2, -56, 2, 1.1, 0.5], [-19, -0.2, -121, 0, 1.2, 0.6], [22, -0.2, -170, 3, 0.9, 0.5], [17, -0.2, -4, 3, 0.9, 0.4]], false);

  // ---- the way that joins them ----
  const way = new CatmullRomCurve3([[11, 14], [14, -8], [12, -26], [13.6, -46], [24, -61], [31, -66.4], [28.6, -84], [14, -102], [5.4, -116], [6, -140], [18, -156], [33, -164.6], [40.4, -167.6]].map(([x, z]) => new Vector3(x, 0, z))), LEN = way.getLength(), N = Math.floor(LEN / 2.02), P = new Vector3(), O = new Vector3();
  T.place("walk", Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N; way.getPointAt(u, P); way.getTangentAt(u, O); return [P.x, 0, P.z, Math.atan2(-O.x, -O.z)]; }), false);

  // ---- the four ----
  T.place("steel", [[A[0], 0, A[2]]]); T.place("door", [[B[0], 0, B[2] - 13]]); T.place("legs", [[C[0], 0, C[2]]]); T.place("shut", [[D[0], 0, D[2], 0.32]]); T.place("bowl", [[D[0] - 6.6, 0, D[2] + 8.6]]);
  const ringAt = Array.from({ length: CABINS }, (_, i) => { const a = 0.5 + (i / CABINS) * Math.PI * 2; return [D[0] + Math.cos(a) * 9.4, 0, D[2] - 1 + Math.sin(a) * 9.4] as V3; }).filter(([x, , z]) => Math.hypot(x - 42.6, z + 174.6) > 3.4); T.place("cabin", ringAt.map(([x, , z]) => [x, 0, z, Math.atan2(38 - x, -176 - z) + 0.2]), big);
  const mates = [15, 20, 38, 44, 65, 78, 91], panels = T.many("panel", ROWS * ACROSS, big), spots = Array.from({ length: ROWS * ACROSS }, (_, i) => { const r = Math.floor(i / ACROSS), c = i % ACROSS; return { x: B[0] + (c - 5.5) * 1.3 + (r % 2) * 0.5, z: B[2] + 7 - r * 1.9, mate: mates.includes(i), k: rnd() }; });

  // The mobile: every arm hangs from the end of the one above it.
  const arms = T.many("arm", 15), wires = T.many("wire", 31, false), hung = ["disc", "ring", "leaf", "bulb"].map((h) => T.many(h, 4)), M = new Matrix4(), Q = new Quaternion(), K = new Vector3(), Y = new Vector3(0, 1, 0), E = new Vector3(), SPAN = [7.6, 4.3, 2.6, 1.7], spin = Array.from({ length: 15 }, (_, i) => ({ v: (i % 2 ? 1 : -1) * mix(0.07, 0.2, rnd()), p: rnd() * 6.3 }));
  let push = 0, turned = 0;
  const hang = (t: number) => {
    let a = 0, w = 0; const n = [0, 0, 0, 0];
    const wire = (p: Vector3, len: number) => { wires.set(w++, M.compose(p, Q.identity(), K.set(0.02, len, 0.02))); };
    const go_ = (p: Vector3, depth: number, k: number) => {
      const i = a++, s = spin[i % 15], th = s.p + s.v * t + (0.5 / (depth + 1)) * turned * Math.sign(s.v), L = SPAN[depth], c = Math.cos(th), q = Math.sin(th); arms.set(i, M.compose(p, Q.setFromAxisAngle(Y, -th), K.set(L, 0.10 - depth * 0.014, 0.10 - depth * 0.014)));
      for (const side of [-1, 1]) { const e = new Vector3(p.x + c * side * L * 0.5, p.y - 0.004, p.z + q * side * L * 0.5), id = k * 2 + (side > 0 ? 1 : 0), len = [0.9, 0.75, 0.55, 0.3][depth] + (side > 0 ? [1.35, 0.7, 0.5, 0.25][depth] : 0); wire(e, len); e.y -= len;
        if (depth < 3) go_(e, depth + 1, id); else { const kind = (id * 3 + (id >> 2)) % 4, big_ = [1.1, 0.95, 0.9, 0.8][kind] * (0.75 + 0.5 * ((id * 7) % 5) / 4); hung[kind].set(n[kind]++ % 4, M.compose(e, Q.setFromAxisAngle(Y, -th + 0.6 * id + 0.3 * Math.sin(t * 0.5 + id)), K.setScalar(big_))); } }
    };
    go_(E.set(C[0], 11.02, C[2]).clone(), 0, 0);
  };

  const mail = T.many("plane", MAIL, false), D0 = new Vector3(), F = new Vector3(), Z = new Vector3(0, 0, -1), bowl = new Vector3(D[0] - 6.6, 1.1, D[2] + 8.6);
  let now = 0, shuffle = 0, rush = 0, beat = 0, lit = 1; const by = (n: number) => () => Math.abs(now - n) < 0.45 || Math.abs(now - n - 1) < 0.45;
  const things: Thing[] = [
    { at: new Vector3(A[0], 4, A[2]), r: 9, hover: 0, on: by(1), act: () => { lit = 0; } },
    { at: new Vector3(B[0], 2, B[2]), r: 9, hover: 0, on: by(3), act: () => { shuffle = 1; } },
    { at: new Vector3(C[0], 7, C[2]), r: 6, hover: 0, on: by(5), act: () => { push = 1; } },
    { at: new Vector3(D[0], 3, D[2]), r: 10, hover: 0, on: by(7), act: () => { rush = 1; } },
  ];
  sun.shadow.autoUpdate = false; let clock = 0;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, steelos: 1, "steelos-what": 2, recruitnicely: 3, "recruitnicely-what": [3.96, 4.05], performnicely: 5, "performnicely-what": 6, outpilot: 7, "outpilot-what": 8, close: 9 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, all = 1 - smooth(0.25, 0.8, s) + smooth(8.2, 8.8, s); push = Math.max(0, push - dt * 0.22); turned += push * dt * 3.2; rush = Math.max(0, rush - dt * 0.2); clock += dt * (1 + 2.2 * rush); shuffle = Math.max(0, shuffle - dt * 0.28); lit += (1 - lit) * Math.min(1, dt * 0.9);
      go.value = 24 + s * 26 + all * 160; const near = (i: number) => clamp(all + during(i * 2 + 0.1, i * 2 + 0.75, i * 2 + 2.3, i * 2 + 2.9, s)); on.value = [0, 1, 2, 3].map((i) => mix(0.35, 1, near(i)) * (i ? 1 : lit)); live.value = 1; thread.value = 1 + 5 * smooth(8.3, 8.9, s) + 1.5 * (1 - smooth(0.2, 0.7, s));
      const sort = smooth(3.15, 3.95, s) * (1 - during(0.1, 0.5, 0.6, 1, shuffle)); pick.value = smooth(0.4, 1, sort);
      spots.forEach((p, i) => { const w = clamp(sort * 1.6 - p.k * 0.6), idle = 0.5 * Math.sin(t * 0.25 + p.k * 20) + (p.k - 0.5) * 1.6 + shuffle * 6 * p.k, ry = p.mate ? mix(idle, 0.12 - 0.35 * ((i % ACROSS) / ACROSS - 0.5), w) : mix(idle, Math.PI / 2 - 0.12, w); panels.set(i, M.compose(P.set(p.x, 0, p.z), Q.setFromAxisAngle(Y, ry), K.set(1, 1, p.mate ? 1.01 : 1))); });
      if (all > 0 || Math.abs(s - 5.5) < 1.6) hang(t);
      for (let i = 0; i < MAIL; i++) { const c = ringAt[i % ringAt.length], u = (clock * 0.09 + i * 0.618) % 1, h = 5 + 2.4 * ((i * 7) % 5) / 4; const fly = (v: number, o: Vector3) => { const e = v * v * (3 - 2 * v); return o.set(mix(c[0], bowl.x, e) + Math.sin(v * Math.PI) * 2.6 * Math.sin(i * 2.4), mix(3.4, bowl.y, e) + Math.sin(v * Math.PI) * h, mix(c[2], bowl.z, e) + Math.sin(v * Math.PI) * 2.6 * Math.cos(i * 1.7)); }; fly(u, D0); fly(Math.min(1, u + 0.02), F).sub(D0).normalize(); mail.set(i, M.compose(D0, Q.setFromUnitVectors(Z, F.lengthSq() > 0.1 ? F : Z), K.setScalar(1.25 * smooth(0, 0.06, u) * smooth(1, 0.93, u)))); }

      const wide = clamp(all); T.ride(f, { side: 0.95, foot: 0.94, near: mix(mix(1.2, 0.2, during(3.3, 3.8, 4.3, 4.8, s)), 14, wide), far: mix(mix(12, 2.4, during(3.3, 3.8, 4.3, 4.8, s)), 70, wide), colour: [0.0105, 0.0085, 0.0075], left: [0.38, 0.63], right: [0.46, 0.66], low: [0.24, 0.4] });
      // The last of the daylight is behind the far shore; what lights the four is their own.
      sun.position.copy(sun.target.position).add(P.set(-22, 40, 44)); sun.intensity = 1.05; sun.color.setRGB(0.72, 0.80, 1); fill.intensity = 0.85; look.exposure = 1.18; look.contrast = 0.34; look.saturation = 1.1; look.vignette = 0.18; look.veilColour.setRGB(0.0105, 0.0085, 0.0075);
      air.body.value.set(0.0010, 0.02, 0, 40); air.colour.value.setRGB(0.055, 0.062, 0.080); air.glow.value.setRGB(0.42, 0.17, 0.08);
      const q = s < 0.6 || s > 8.5 ? 0 : clamp(Math.floor((s - 0.95) / 2 + 0.24), 0, 3), g = near(q);
      if (q === 0) { T.lamp(0, -4, 1.0, -31.4, 5.0 * g * lit, 2.7 * g * lit, 1.15 * g * lit, 0.045); T.lamp(1, 5.2, 1.0, -31.2, 5.2 * g * lit, 2.6 * g * lit, 1.0 * g * lit, 0.045); T.lamp(2, 5.2, 5.4, -36, 3.4 * g * lit, 1.5 * g * lit, 0.5 * g * lit, 0.08); }
      else if (q === 1) { T.lamp(0, B[0], 2.4, B[2] - 11.4, 5 * g, 2.4 * g, 0.86 * g, 0.05); T.lamp(1, B[0] - 6, 4, B[2] + 11, 1.3 * g, 1.6 * g, 1.7 * g, 0.03); T.lamp(2, B[0] + 5, 4, B[2] + 2, 1.4 * g * pick.value, 0.7 * g * pick.value, 0.26 * g * pick.value, 0.05); }
      else if (q === 2) { T.lamp(0, C[0] + 1, 0.8, C[2] + 5, 5.4 * g, 2.9 * g, 1.2 * g, 0.022); T.lamp(1, C[0] - 7, 3, C[2] + 6, 1.8 * g, 2.0 * g, 2.1 * g, 0.022); T.lamp(2, C[0], 7, C[2], 2.8 * g, 1.4 * g, 0.55 * g, 0.05); }
      else { T.lamp(0, D[0] + 0.4, 4.4, D[2] + 2.4, 4.4 * g, 2.4 * g, 1.05 * g, 0.10); T.lamp(1, bowl.x, 2.6, bowl.z, 3.4 * g, 1.7 * g, 0.62 * g, 0.10); T.lamp(2, D[0], 5, D[2] - 8, 1.6 * g, 1.3 * g, 0.9 * g, 0.02); }
      sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0; T.reflect([water]);
    },
    dispose: T.dispose,
  };
}
