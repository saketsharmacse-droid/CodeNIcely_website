/**
 * "The sound studio" (/podcast).
 *
 * A recording room, set up and waiting: two chairs, two microphones, a wall of oak blocks
 * that stands like a sound. Nobody has sat down yet, the needle is off the record and the
 * recording lamp is dark, because the first season is still being prepared. As the reader
 * goes round, each planned topic has its place: the two chairs, the desk whose faders move
 * by themselves, the patch bay where things are joined by hand, the groove of a record.
 *
 * Metres. The wall of blocks is z = -7, the desk stands on the right, the patch bay on the
 * left. Parts: tools/worlds/podcast.py.
 */
import { CatmullRomCurve3, Float32BufferAttribute, Matrix4, Mesh, Quaternion, TubeGeometry, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type StopAt, type V3, view } from "../set";

const DESK: V3 = [4.05, 0, -4.4], BAY: V3 = [-4.72, 0, -3.3], DISC: V3 = [-2.6, 0, -6.2], REC: V3 = [-2.6, 0.834, -6.2], W = 2.6;
const S: StopAt[] = [
  view([1.5, 1.62, 2.1], [0.1, 1.25, -4], 0.36, { fov: 44, up: -0.05, tall: { eye: [0, 1.9, 2.6], at: [0, 1.0, -3.4], fov: 54 } }), // arrival
  view([0.32, 1.3, -1.15], [-0.36, 1.22, -2.5], -0.34, { fov: 36, tall: { eye: [0.05, 1.34, -0.95], at: [-0.36, 1.36, -2.5], fov: 44 } }), // coming soon
  view([-1.5, 1.3, 0.1], [0.05, 0.95, -2.6], 0.36, { fov: 42, tall: { eye: [0, 1.45, 0.75], at: [0, 1.08, -2.6], fov: 52 } }), // two chairs
  view([2.35, 1.62, -2.75], [3.75, 0.98, -4.3], -0.36, { fov: 42, tall: { eye: [2.3, 1.75, -3.1], at: [3.9, 0.85, -4.4], fov: 52 } }), // the desk
  view([-2.75, 1.5, -2.35], [-4.55, 1.16, -3.3], 0.46, { fov: 42, tall: { eye: [-3.2, 1.55, -3.1], at: [-4.6, 1.1, -3.3], fov: 48 } }), // the patch bay
  view([-2.36, 0.93, -5.86], [-2.66, 0.834, -6.24], -0.32, { fov: 40, tall: { eye: [-2.5, 0.95, -5.8], at: [-2.6, 0.82, -6.2], fov: 48 } }), // the groove
  view([0, 1.9, 2.4], [0, 1.6, -7], 0, { fov: 50, up: 0.12, tall: { eye: [0, 2.2, 1.4], at: [0, 1.4, -7], fov: 62 } }), // why early
  view([-0.75, 1.36, -1.05], [0.36, 1.24, -2.5], 0.36, { fov: 36, tall: { eye: [0.05, 1.34, -0.95], at: [0.36, 1.36, -2.5], fov: 44 } }), // be the first
];
const LAST = S.length - 1;

export async function podcast(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, wave = { value: 0 }, hit = { value: new Vector3(0, 0, 9) }, talk = { value: 0 };
  const T = await createSet(kit, "podcast", {
    stops: S,
    far: 60,
    sway: 0.09,
    decl: "uniform float uWave, uTalk; uniform vec3 uHit; varying float vDeep; varying vec2 vPart;",
    uniforms: { uWave: wave, uHit: hit, uTalk: talk },
    sky: "vec3 skyIn(vec3 d) { float b = smoothstep(0.90, 0.99, d.y) + 0.5 * smoothstep(0.12, 0.02, abs(d.x - 0.3)) * smoothstep(0.55, 0.8, d.y); return mix(vec3(0.030, 0.020, 0.013), vec3(0.075, 0.048, 0.028), smoothstep(-0.2, 0.7, d.y)) + vec3(1.0, 0.62, 0.30) * b; }",
    ground: [0.035, 0.022, 0.014],
    dresses: {
      floor: { colour: 0xffffff, rough: 0.4, shine: 0.45, flat: true, grain: "{ vec2 q = vWorld.zx / vec2(1.9, 0.16); q.x += 0.37 * floor(q.y); float r = h2(floor(q)); diffuseColor.rgb = mix(vec3(0.145, 0.080, 0.042), vec3(0.215, 0.125, 0.066), r) * (0.66 + 0.4 * n2(vWorld.zx * vec2(3.0, 60.0) + r * 9.0)) * (1.0 - 0.6 * joint(q, 0.012)); }" }, plaster: { colour: 0x2a211a, rough: 0.9, flat: true },
      oak: { colour: 0xffffff, rough: 0.5, shine: 0.3, grain: "{ float r = h2(floor(vOwn.xy * 7.0) + floor(vMetre * vec2(12.0, 0.0))); diffuseColor.rgb = mix(vec3(0.40, 0.245, 0.125), vec3(0.56, 0.37, 0.20), r) * (0.62 + 0.45 * n2(vMetre * vec2(5.0, 70.0) + r * 13.0)); }" },
      block: { colour: 0xffffff, rough: 0.5, shine: 0.25, vert: "uniform float uWave, uTalk; uniform vec3 uHit; varying float vDeep; float hv(float n) { return fract(sin(n * 127.1) * 43758.5453); } float nv(float p) { float i = floor(p), f = fract(p); return mix(hv(i), hv(i + 1.0), f * f * (3.0 - 2.0 * f)); }", move: "{ vec2 q = toWorld[3].xy; float s = hv(floor(q.x * 5.9) + 57.0 * floor(q.y * 5.9)), t = uTime, x = q.x * 1.3; float a = (0.25 + 0.75 * nv(x * 1.7 - t * 0.9)) * (0.35 + 0.65 * nv(x * 5.0 + t * 1.6)) * (0.35 + 0.65 * nv(x * 0.55 + 4.0 - t * 0.25)); a = mix(0.05, a, uWave) * (0.8 + 0.5 * uTalk * sin(t * 7.0)); float inside = smoothstep(1.55 * a + 0.16, 1.55 * a - 0.12, abs(q.y - 1.95)); float d = length(q - uHit.xy), r = exp(-pow(d - uHit.z * 5.0, 2.0) * 3.0) * exp(-uHit.z * 1.1); float o = 0.07 * floor(s * 4.0) / 3.0 + inside * (0.10 + 0.22 * uWave) + r * 0.34; transformed.z += o; vDeep = o; }", grain: "{ float r = h2(floor(vOwn.xy * 5.9)); diffuseColor.rgb = mix(vec3(0.33, 0.195, 0.095), vec3(0.62, 0.41, 0.225), r * 0.5 + 0.5 * smoothstep(0.02, 0.36, vDeep)) * (0.66 + 0.4 * n2(vMetre * vec2(12.0, 80.0) + r * 13.0)) * mix(0.42, 1.0, smoothstep(-0.02, 0.22, vDeep)); }", glow: "own = vec3(0.60, 0.21, 0.05) * smoothstep(0.12, 0.40, vDeep) * 0.55;" },
      walnut: { colour: 0xffffff, rough: 0.35, shine: 0.45, grain: "diffuseColor.rgb = vec3(0.22, 0.120, 0.066) * (0.62 + 0.5 * n2(vMetre * vec2(4.0, 44.0)) + 0.15 * n2(vMetre * 60.0));" }, leather: { colour: 0xffffff, rough: 0.42, shine: 0.35, grain: "diffuseColor.rgb = vec3(0.40, 0.155, 0.070) * (0.72 + 0.35 * n2(vMetre * 9.0) + 0.14 * n2(vMetre * 90.0));" }, felt: { colour: 0x3b342d, rough: 1, grain: "diffuseColor.rgb *= 0.75 + 0.4 * n2(vMetre * 40.0);" },
      iron: { colour: 0x1d1c1b, rough: 0.4, metal: 0.4, shine: 0.6 }, steel: { colour: 0xa8a6a0, rough: 0.28, metal: 0.8, shine: 1 }, brass: { colour: 0xb98f4f, rough: 0.3, metal: 0.85, shine: 1 }, black: { colour: 0x1a1917, rough: 0.5, shine: 0.35 }, cream: { colour: 0xe5dac3, rough: 0.5 }, green: { colour: 0x47695b, rough: 0.4 }, cord: { colour: 0xb8401f, rough: 0.6, shine: 0.2 }, tape: { colour: 0x3a2417, rough: 0.3, shine: 0.6 }, needle: { colour: 0x8c1d10 }, label: { colour: 0xc7552e, rough: 0.6, vert: "varying vec2 vPart;", move: "vPart = position.xz;", grain: "diffuseColor.rgb = mix(vec3(0.62, 0.17, 0.07), vec3(0.88, 0.80, 0.66), step(0.034, length(vPart)));" },
      red: { colour: 0x5a1409, rough: 0.35, shine: 0.6, glow: "own = vec3(1.1, 0.06, 0.02) * uTalk * 1.6;" }, glass: { colour: 0x2c3230, glass: 0.45, rough: 0.05, shine: 2 }, lamp: { colour: 0xffe3b0, glow: "own = vec3(3.6, 2.2, 1.1);" }, vu: { colour: 0xf0dcb0, rough: 0.5, glow: "own = vec3(1.15, 0.72, 0.30);", grain: "{ float a = step(0.55, fract(vMetre.x * 60.0)); diffuseColor.rgb *= 0.95; }" },
      mesh: { colour: 0xffffff, rough: 0.35, metal: 0.75, shine: 0.9, grain: "{ vec2 q = vMetre * 520.0; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 w = fract(q) - 0.5; float f = clamp(1.6 - max(fwidth(q.x), fwidth(q.y)) * 2.0, 0.0, 1.0); diffuseColor.rgb = vec3(0.56, 0.53, 0.48) * mix(0.6, mix(1.0, 0.10, smoothstep(0.36, 0.26, length(w))), f); }" },
      rug: { colour: 0xffffff, rough: 1, vert: "varying vec2 vPart;", move: "vPart = position.xz;", grain: "{ float r = length(vPart), k = step(1.62, r) * step(r, 1.72) + step(1.46, r) * step(r, 1.5); diffuseColor.rgb = mix(vec3(0.125, 0.185, 0.165), vec3(0.50, 0.36, 0.20), k) * (0.65 + 0.5 * n2(vPart * 120.0)); }" },
      vinyl: { colour: 0xffffff, rough: 0.3, shine: 1, vert: "varying vec2 vPart;", move: "vPart = position.xz;", grain: "diffuseColor.rgb = vec3(0.020, 0.019, 0.018);", glow: "{ float r = length(vPart), a = atan(vPart.y, vPart.x), g = r * 2600.0 + a / 6.2831 + 0.9 * (n2(vec2(a * 160.0, floor(r * 2600.0))) - 0.5), f = clamp(1.5 - fwidth(r * 2600.0) * 1.8, 0.0, 1.0); float band = 1.0 - 0.75 * (smoothstep(0.0016, 0.0008, abs(r - 0.082)) + smoothstep(0.0016, 0.0008, abs(r - 0.112))); vec3 v = normalize(vWorld - cameraPosition), t = normalize(vec3(-vPart.y, 0.0, vPart.x)), h = normalize(normalize(vec3(-0.6, 0.62, -0.5)) - v); float an = pow(max(1.0 - dot(t, h) * dot(t, h), 0.0), 60.0); own = vec3(1.0, 0.60, 0.28) * an * band * mix(0.5, 0.15 + 1.1 * smoothstep(0.25, 0.75, abs(fract(g) - 0.5) * 2.0), f) * 0.85 * step(r, 0.1476); }" },
    },
    sun: { dir: [0.16, 0.95, 0.25], colour: 0xffd9a8, power: 1.5, reach: 5.6 },
    fill: { sky: 0x6a5a48, ground: 0x4a3322, power: 0.5 },
    lamps: 4,
    finish: { shafts: big ? 0.05 : 0, density: "float density(vec3 p) { return smoothstep(2.4, 0.9, length(p.xz - vec2(0.0, -2.6))) * smoothstep(0.0, 1.0, p.y) * 0.7; }", bloom: 0.35, knee: 1.15, reach: 7 },
  });
  const { air, look, sun, fill } = T, rnd = seeded(23), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(1, 1, 1), Zed = new Vector3(0, 0, 1);

  // ---- the room ----
  T.land("floor", -5.4, 5.4, -7.2, 4.6); T.place("slats", [...Array.from({ length: 12 }, (_, i) => [-5.2, 0, 4 - i, Math.PI / 2]), ...Array.from({ length: 12 }, (_, i) => [5.2, 0, 4 - i, -Math.PI / 2])], false);
  const NX = 60, NY = 22, wall = T.many("rod", NX * NY, false); wall.meshes.forEach((m) => { m.material = T.skin("block"); }); for (let i = 0; i < NX * NY; i++) wall.put(i, (i % NX) * 0.172 - 5.07, 0.12 + Math.floor(i / NX) * 0.172, -7.1);
  T.place("cloud", [[0, 3.1, -2.6], [-2.9, 3.2, -0.9, 0.08], [2.9, 3.2, -0.9, -0.08], [-2.7, 3.2, -4.6, -0.06], [2.7, 3.2, -4.6, 0.06]], false); T.place("rug", [[0, 0, -2.6]], false); T.place("table", [[0, 0, -2.6]]); T.place("armchair", [[-1.42, 0, -2.75, Math.PI / 2 - 0.12, 1.05], [1.42, 0, -2.75, -Math.PI / 2 + 0.12, 1.05]]);
  // A microphone's head is at (0, 1.25, 0) and speaks towards -z in the making, +z here.
  T.place("mic", [[-0.36, 0, -2.5, -Math.PI / 2 - 0.12], [0.36, 0, -2.5, Math.PI / 2 + 0.12]]); T.place("phones", [[-0.35, 0.75, -3.06, 0.5], [0.42, 0.75, -3.0, 2.4]]); T.place("sign", [[2.05, 2.72, -6.5]]); T.place("window", [[5.12, 0, DESK[2], -Math.PI / 2]], false); T.place("speaker", [[4.72, 1.22, DESK[2] + 1.05, -Math.PI / 2 + 0.3], [4.72, 1.22, DESK[2] - 1.05, -Math.PI / 2 - 0.3]]);

  // ---- the desk: faders and meters ----
  const desk = T.one("console"); desk.position.set(...DESK); desk.rotation.y = -Math.PI / 2; const faders = T.many("fader", 24, false, desk), needles = T.many("needle", 8, false, desk), mind = Array.from({ length: 24 }, () => [rnd(), rnd(), rnd()]), tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.184);
  // ---- the patch bay and the tape machine ----
  const bay = T.one("patch"); bay.position.set(...BAY); bay.rotation.y = Math.PI / 2; const jack = (i: number, j: number) => new Vector3(-0.64 + (i * 1.28) / 23, 1.02 + 0.11 * j, 0.101), joins = [[3, 3, 9, 1], [6, 2, 15, 4], [11, 3, 18, 0], [13, 1, 21, 3], [2, 0, 5, 4]], plugs = T.many("plug", 12, false, bay);
  const cable = (a: Vector3, b: Vector3) => { const p = a.clone().setZ(a.z + 0.13), q = b.clone().setZ(b.z + 0.13), sag = 0.10 + 0.28 * p.distanceTo(q); return new TubeGeometry(new CatmullRomCurve3([a.clone().setZ(a.z + 0.09), p, p.clone().lerp(q, 0.5).add(new Vector3(0, -sag, 0.05)), q, b.clone().setZ(b.z + 0.09)]), 30, 0.0052, 8); };
  joins.forEach(([a, b, c, d], i) => { const p = jack(a, b), q = jack(c, d); plugs.set(i * 2, M.makeTranslation(p)); plugs.set(i * 2 + 1, M.makeTranslation(q)); T.own(cable(p, q), "cord", false, bay); });
  const from = jack(8, 0), to = jack(16, 2), aside = new Vector3(0.2, 1.36, 0.34), last = T.own(cable(from, aside), "cord", false, bay) as Mesh; plugs.set(10, M.makeTranslation(from)); let joined = -1;
  const deck = T.one("tape"); deck.position.set(-4.72, 0, -1.7); deck.rotation.y = Math.PI / 2; const reels = [-0.2, 0.2].map((x) => { const r = T.one("reel", deck, false); r.position.set(x, 1.27, 0.16); return r; });
  T.place("turntable", [[...DISC]]); const platter = T.one("platter", undefined, false); platter.position.set(DISC[0], 0.8095, DISC[2]);
  const dust = T.motes({ count: big ? 170 : 80, box: [4, 2.6, 4], size: 0.004, colour: [1, 0.74, 0.46], drift: [0.01, 0.008, 0.006], wander: 0.12, gain: 0.4 });

  let now = 0, kick = 0, ring = 9, beat = 0, turn = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42, sound = (x: number, y: number) => () => { ring = 0; hit.value.set(x, y, 0); kick = 1; };
  const things: Thing[] = [
    { at: new Vector3(0, 1.2, -2.6), r: 1.6, hover: 0, on: () => now < 0.4 || Math.abs(now - 2) < 0.4, act: sound(0, 1.6) }, { at: new Vector3(-0.36, 1.25, -2.5), r: 0.35, hover: 0, on: by(1), act: sound(-0.8, 1.6) }, { at: new Vector3(...DESK).setY(1), r: 1.5, hover: 0, on: by(3), act: () => { kick = 1; } },
    { at: new Vector3(0, 2, -6.8), r: 5, hover: 0, on: by(6), act: sound(0, 1.9) }, { at: new Vector3(0.36, 1.25, -2.5), r: 0.4, hover: 0, on: by(7), act: sound(0.8, 1.6) },
  ];
  sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, soon: 1, "plan-1": 2, "plan-2": 3, "plan-3": 4, "plan-4": 5, figures: [5.93, 6.07], close: 7 },
    drift: { close: 0.012 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt; kick = Math.max(0, kick - dt * 0.45); if (ring < 9) { ring += dt; hit.value.z = Math.min(ring, 9); } talk.value = kick;
      wave.value = 0.12 + 0.35 * during(0.4, 1, 1.4, 2, s) + 0.7 * during(1.5, 2, 2.3, 2.9, s) + 0.88 * during(5.3, 5.9, 6.2, 6.8, s) + 0.3 * smooth(6.5, 7, s) + 0.3 * kick;

      const run = during(2.4, 2.95, 3.4, 3.8, s); for (let i = 0; i < 24; i++) { const [a, b, c] = mind[i], y = mix(-0.36, mix(-0.35, -0.15, clamp(0.5 + 0.34 * Math.sin(t * (0.35 + 0.5 * a) + b * 9) + 0.25 * Math.sin(t * 1.3 * c + a * 5) + kick * 0.5)), run); faders.set(i, M.compose(P.set(-W / 2 + 0.1 + (i * (W - 0.2)) / 23, 0.74 + 0.16 * (y / 0.86 + 0.5) + 0.012, -y), tilt, K.setScalar(1))); }
      for (let i = 0; i < 8; i++) { const v = clamp(run * (0.42 + 0.22 * Math.sin(t * 3.1 + i * 2) + 0.2 * Math.sin(t * 7.3 + i * 5)) + kick * 0.5); needles.set(i, M.compose(P.set(-W / 2 + 0.2 + (i * (W - 0.4)) / 7, 0.985, -0.398), Q.setFromAxisAngle(Zed, mix(0.75, -0.75, v)), K.setScalar(1))); }
      const j = smooth(3.55, 4.0, s); if (Math.abs(j - joined) > 0.002) { joined = j; P.copy(aside).lerp(to, smooth(0, 1, j)); P.z += 0.10 * Math.sin(j * Math.PI) * 0.4; plugs.set(11, M.makeTranslation(P)); last.geometry.dispose(); const g = cable(from, P); g.setAttribute("shade", new Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2)); last.geometry = g; }
      turn += dt * (0.25 + 0.6 * during(3.4, 4, 4.4, 5, s)); reels.forEach((r) => { r.rotation.z = -turn; }); platter.rotation.y = -t * 0.10;

      const bay4 = during(3.5, 3.9, 4.1, 4.5, s), wide = during(5.5, 5.95, 6.05, 6.5, s), near = during(4.6, 4.95, 5.05, 5.4, s), close = during(0.5, 0.95, 1.05, 1.5, s) + smooth(6.5, 6.95, s);
      T.ride(f, { side: 0.95, foot: 0.94, near: mix(mix(0.6, 0.02, near), 0.3, clamp(close + bay4)), far: mix(mix(3.6, 0.16, near), 1.2, clamp(close + bay4)), colour: [0.0105, 0.0085, 0.0075], left: [0.38, 0.63], right: [0.42, 0.64], low: [0.26, 0.42] });
      // The one hard light hangs over the table; the rest are where the reader is.
      sun.target.position.set(0, 0.6, -2.8); sun.position.set(0.7, 9, -1.4); sun.intensity = 1.5 * (1 - 0.5 * near); fill.intensity = 0.42 + 0.2 * wide;
      T.lamp(0, 0, 2.7, -2.4, 2.6, 1.55, 0.78, 0.32); T.lamp(1, -2.2 + 4.4 * smooth(1, 6, s) * 0.5, 3.9, -6.0, mix(2.0, 3.8, wide), mix(1.05, 2.1, wide), mix(0.42, 0.92, wide), 0.10);
      const q = s < 2.5 ? 0 : s < 3.5 ? 1 : s < 4.5 ? 2 : 3, at = [[2.4, 2.4, 0.6], [2.9, 2.5, -4.2], [-3.4, 2.4, -2.9], [-3.4, 1.8, -6.9]][q], g = Math.min(1, 2.2 * Math.abs(s - Math.round(s - 0.5) - 0.5)), m = [0.8, 2.2, 2.4, 1.0][q] * g; T.lamp(2, at[0], at[1], at[2], 1.0 * m, 0.72 * m, 0.46 * m, 0.4); T.lamp(3, 2.05, 2.5, -6.2, 1.2 * kick, 0.08 * kick, 0.03 * kick, 0.6);
      air.body.value.set(0.010, 0, 0, 3); air.colour.value.setRGB(0.050, 0.032, 0.020); air.glow.value.setRGB(0.3, 0.16, 0.07); dust.mesh.visible = near < 0.5;
      look.exposure = 1.32; look.contrast = 0.34; look.saturation = 1.06; look.vignette = 0.24; look.shafts = big ? 0.03 * (1 - near) : 0; look.veilColour.setRGB(0.0105, 0.0085, 0.0075); sun.shadow.needsUpdate = f.probe || beat++ % 4 === 0;
    },
    dispose: T.dispose,
  };
}
