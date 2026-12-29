/**
 * "The evolution machine" (/digital-transformation).
 *
 * Six machines stand in a daylit hall and none of them reaches the next; what
 * they should be carrying lies about the floor. As the page goes on each one is
 * put right and a length of track joins it to the rest: a wheel whose cups are
 * changed while it turns, a track bent to a stone nobody cut, a ring that reads
 * and sorts, tipping cups that keep their own record, five funnels over one
 * tank, a glass lift. At the end the last track closes the ring and the same
 * balls go round without a break.
 *
 * Metres. x runs along the hall, the windows stand at z = -7. Balls and track are
 * drawn from one line (`road`). Parts: tools/worlds/circuit.py.
 */
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, steady, type V3, view } from "../set";

const R = 0.17, GAP = 0.9874, RW = 4.4, WY = 5.3, STONE = 10, READ = 17.5, STAIR = 25, TANK = 36, LIFT = 45;
const S = [
  view([-9.5, 3.0, 15.5], [16, 4.6, -1], 0.3, { fov: 40, tall: { eye: [-5, 5, 27], at: [6, 5.4, -1], fov: 52 } }), // arrival
  view([-3.2, 1.5, 10.2], [5.2, 2.7, 0], 0.32, { fov: 44, tall: { eye: [-1, 3, 17], at: [4, 3.6, 0], fov: 54 } }), // six
  view([2.6, 2.6, 10.6], [-0.4, 5.5, 0], -0.34, { fov: 52, tall: { eye: [2, 4.6, 20], at: [0, 6, 0], fov: 54 } }), // 1 wheel
  view([6.6, 6.7, 7.0], [10.2, 7.5, 0], 0.34, { fov: 48, tall: { eye: [8, 7.8, 11], at: [10.2, 7.8, 0], fov: 54 } }), // 2 stone
  view([22.6, 7.3, 4.0], [18.1, 5.75, 0], -0.34, { fov: 44, tall: { eye: [22.6, 7.8, 7], at: [18.6, 5.9, 0], fov: 54 } }), // 3 reader
  view([25.4, 4.6, 6.6], [28.4, 3.8, 0], 0.36, { fov: 44, tall: { eye: [25.4, 6, 13], at: [28, 4.6, 0], fov: 52 } }), // 4 stair
  view([38.4, 5.9, 5.4], [35.9, 3.1, 0], -0.34, { fov: 48, tall: { eye: [37.6, 6.6, 10.5], at: [36, 3.9, 0], fov: 54 } }), // 5 tank
  view([40.4, 1.4, 8.2], [45, 7.0, 0], 0.34, { fov: 60, tall: { eye: [42.6, 2.4, 15], at: [45, 7.4, 0], fov: 62 } }), // 6 lift
  view([22.5, 7.8, 39], [22.5, 7.7, 0], 0, { fov: 50, tall: { eye: [-14, 13, 40], at: [16, 5, 0], fov: 56 } }), // steps
  view([20.4, 8.9, -0.6], [30, 7.9, -4.7], 0.32, { fov: 44, tall: { eye: [17.4, 9.8, 2.6], at: [27, 8.2, -4.6], fov: 54 } }), // proof
  view([-8.6, 2.0, 5.6], [0.6, 3.9, 0], 0.34, { fov: 50, tall: { eye: [-9.5, 3.4, 13], at: [0, 5, 0], fov: 56 } }), // own
  view([56, 2.3, 13.5], [31, 4.9, -1.5], 0.32, { fov: 38, tall: { eye: [55, 5, 25], at: [41, 5.6, -1], fov: 50 } }), // close
];
const LAST = S.length - 1;

/** The line everything rolls along, by the metre. */
function layOut() {
  const P: Vector3[] = [], marks: Record<string, number> = {}, at: number[] = [0];
  const put = (x: number, y: number, z: number) => { const p = new Vector3(x, y, z), q = P[P.length - 1]; if (q && q.distanceTo(p) < 1e-4) return; if (q) at.push(at[at.length - 1] + q.distanceTo(p)); P.push(p); };
  const mark = (name: string) => { marks[name] = at[at.length - 1]; };
  /** From here to there, leaving and arriving in the given directions. */
  const run = (to: V3, d0: V3, d1: V3) => { const a = P[P.length - 1].clone(), b = new Vector3(...to), l = a.distanceTo(b), u = new Vector3(...d0).normalize().multiplyScalar(l), v = new Vector3(...d1).normalize().multiplyScalar(l), n = Math.ceil(l / 0.12); for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, q = new Vector3().addScaledVector(a, 2 * t3 - 3 * t2 + 1).addScaledVector(u, t3 - 2 * t2 + t).addScaledVector(b, -2 * t3 + 3 * t2).addScaledVector(v, t3 - t2); put(q.x, q.y, q.z); } };
  for (let i = 0; i <= 120; i++) { const a = Math.PI * (1.5 - i / 120); put(Math.cos(a) * RW, WY + Math.sin(a) * RW, 0); }
  mark("wheel");
  const wide = (y: number) => 1.42 + 0.42 * Math.sin(y * 0.9 + 0.6) + 0.2 * Math.sin(y * 2.1) + 0.27, Y0 = 9.15, Y1 = 6.35;
  run([STONE, Y0, wide(Y0)], [1, -0.02, 0], [1, -0.06, 0]); mark("onStone");
  for (let i = 1; i <= 300; i++) { const t = i / 300, a = Math.PI * (0.5 - 6 * t), y = mix(Y0, Y1, t), r = wide(y); put(STONE + Math.cos(a) * r, y, Math.sin(a) * r); }
  mark("stone");
  run([READ - 1.4, 6.06, 0], [1, -0.05, 0], [1, -0.02, 0]); run([READ + 0.7, 6.0, 0], [1, -0.02, 0], [1, -0.05, 0]); mark("lanes"); run([STAIR - 1.2, 5.68, 0], [1, -0.05, 0], [1, -0.05, 0]); mark("lanesEnd"); run([STAIR + 0.5, 5.38, 0], [1, -0.05, 0], [1, -0.4, 0]); mark("stair");
  for (let i = 0; i < 6; i++) { const y = 5.38 - 0.34 * i; for (let j = 1; j <= 10; j++) { const t = j / 10, x = STAIR + 0.5 + i + t * (i < 5 ? 1 : 0.8); put(x, y + 0.42 * t - 0.76 * t * t, 0); } mark(`cup${i + 1}`); }
  mark("stairEnd"); run([TANK - 2.35, 3.05, 0], [1, -0.1, 0], [1, -0.05, 0]); mark("tank"); run([TANK - 1.6, 1.9, 0], [1, 0, 0], [0.4, -1, 0]); run([TANK + 1.6, 1.0, 0], [0.6, -1, 0], [1, -0.05, 0]); run([TANK + 2.2, 0.95, 0], [1, 0, 0], [1, 0, 0]); mark("tankEnd");
  run([LIFT, 0.95, 1.9], [1, 0, 0], [1, 0.06, 0]); mark("lift");
  for (let i = 1; i <= 260; i++) { const t = i / 260, a = Math.PI * (0.5 - 6 * t), y = mix(0.95, 11.1, t); put(LIFT + Math.cos(a) * 1.9, y, Math.sin(a) * 1.9); }
  mark("liftEnd");
  for (let i = 1; i <= 160; i++) { const t = i / 160, a = Math.PI * (0.5 - 3 * t), r = mix(1.9, 3.2, smooth(0, 0.25, t)); put(LIFT + Math.cos(a) * r, 11.12 + 0.1 * Math.sin(Math.PI * t), Math.sin(a) * r); }
  mark("ring");
  run([37, 10.3, -4.6], [-1, -0.06, 0], [-1, -0.14, 0]); run([15, 6.6, -4.6], [-1, -0.14, 0], [-1, -0.2, 0]); run([7.5, 2.7, -3.4], [-1, -0.2, 0], [-0.8, -0.5, 0.5]); run([3.2, 0.92, 0], [-0.8, -0.5, 0.5], [-1, 0, 0]); run([0, 0.9, 0], [-1, 0, 0], [-1, 0, 0]);
  const length = at[at.length - 1]; marks.end = length;
  let k = 0;
  /** Where the line is after d metres. */
  const where = (d: number, out: Vector3) => { if (at[k] > d) k = 0; if (at[k + 40] < d) { let lo = 0, hi = at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= d) lo = m; else hi = m; } k = lo; } while (k < at.length - 2 && at[k + 1] < d) k++; return out.lerpVectors(P[k], P[k + 1], clamp((d - at[k]) / (at[k + 1] - at[k]))); };
  return { where, marks, length };
}

/** Tubes drawn along lines, gathered into one geometry. */
class Drawn {
  p: number[] = []; n: number[] = []; t: number[] = []; i: number[] = [];
  tube(pts: Vector3[], r: number, sides = 6) {
    const from = this.p.length / 3, T = new Vector3(), A = new Vector3(), B = new Vector3(), up = new Vector3(0, 1, 0); let l = 0;
    pts.forEach((q, i) => { T.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize(); A.crossVectors(T, Math.abs(T.y) > 0.96 ? new Vector3(1, 0, 0) : up).normalize(); B.crossVectors(A, T); if (i) l += q.distanceTo(pts[i - 1]);
      for (let j = 0; j <= sides; j++) { const a = (j / sides) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), x = A.x * c + B.x * d, y = A.y * c + B.y * d, z = A.z * c + B.z * d; this.p.push(q.x + x * r, q.y + y * r, q.z + z * r); this.n.push(x, y, z); this.t.push((j / sides) * 0.1, l); } });
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < sides; j++) { const a = from + i * (sides + 1) + j, b = a + sides + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  done() { const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new Float32BufferAttribute(this.n, 3)); g.setAttribute("uv", new Float32BufferAttribute(this.t, 2)); g.setIndex(this.i); return g; }
}

export async function circuit(kit: WorldKit): Promise<World> {
  const gold = { value: 0 }, run = { value: 0 }, eye = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "circuit", {
    stops: S,
    far: 400,
    sway: 0.22,
    decl: "uniform float uGold, uRun, uEye; varying float vId; vec3 orbOf(float k) { return k < 0.5 ? vec3(0.62, 0.115, 0.03) : k < 1.5 ? vec3(0.78, 0.70, 0.56) : vec3(0.035, 0.155, 0.12); }",
    uniforms: { uGold: gold, uRun: run, uEye: eye },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(d, uToSun), 0.0);
      vec3 c = mix(mix(vec3(0.70, 0.73, 0.69), vec3(1.05, 0.68, 0.38), uGold), mix(vec3(0.26, 0.46, 0.60), vec3(0.42, 0.50, 0.62), uGold), smoothstep(0.0, 0.75, y)); c += vec3(1.0, 0.78, 0.5) * pow(to, 8.0) * 0.35; c = mix(c, vec3(0.95, 0.89, 0.79), clouds(d, 0.5, uTime * 0.002) * 0.6);
      float a = atan(d.x, d.z) * 26.0, tree = 0.035 + 0.05 * n2(vec2(a, 1.0)) + 0.03 * n2(vec2(a * 4.0, 2.0)) + 0.09 * smoothstep(0.35, 0.0, abs(fract(a * 0.45) - 0.5)) * step(0.45, h1(floor(a * 0.45))); return mix(c, mix(vec3(0.30, 0.36, 0.30), c, 0.42), smoothstep(tree + 0.006, tree - 0.004, d.y)); }`,
    ground: [0.42, 0.37, 0.30],
    dresses: {
      floor: { colour: 0xb9ab93, rough: 0.5, shine: 0.12, mirror: [0.36, 0.5], grain: "{ vec2 p = vWorld.xz, c = floor(p * 26.0); float r = h2(c); vec2 q = fract(p * 26.0) - 0.5; float chip = step(length(q + 0.3 * (vec2(h2(c + 3.0), h2(c + 7.0)) - 0.5)), 0.16 + 0.22 * r); vec3 s = r < 0.3 ? vec3(0.20, 0.17, 0.13) : r < 0.6 ? vec3(0.60, 0.53, 0.42) : r < 0.85 ? vec3(0.36, 0.33, 0.28) : vec3(0.42, 0.17, 0.09); float near = smoothstep(26.0, 7.0, distance(vWorld, cameraPosition)); diffuseColor.rgb = mix(vec3(0.27, 0.225, 0.165), s * 0.72, chip * 0.55 * near + 0.0) * (0.86 + 0.2 * n2(p * 0.35)); diffuseColor.rgb *= 1.0 - 0.6 * joint(p / 3.0, 0.004); }" },
      steel: { colour: 0x24443b, rough: 0.42, shine: 0.6, metal: 0.1, grain: "diffuseColor.rgb *= 0.82 + 0.26 * n2(vMetre * 3.0 + vOwn.xz);" }, rail: { colour: 0xb9b2a4, rough: 0.22, metal: 0.85, shine: 1.1 }, brass: { colour: 0xc4934a, rough: 0.25, metal: 0.88, shine: 1.1, sides: true, grain: "diffuseColor.rgb *= 0.86 + 0.18 * n2(vMetre * 6.0);" },
      rust: { colour: 0x7b4527, rough: 0.8, grain: "diffuseColor.rgb = mix(vec3(0.10, 0.065, 0.045), vec3(0.36, 0.145, 0.05), fbm(vMetre * 3.0 + vOwn.xz * 3.0)) * (0.7 + 0.5 * n2(vMetre * 24.0));" }, oldcup: { colour: 0x6e4a30, rough: 0.85, sides: true, grain: "diffuseColor.rgb = mix(vec3(0.09, 0.07, 0.055), vec3(0.33, 0.15, 0.06), fbm(vMetre * 6.0 + vOwn.xy * 5.0)) * (0.7 + 0.5 * n2(vMetre * 30.0));" },
      stone: { colour: 0x8f8472, rough: 0.9, grain: "{ float l = fbm(vec2(vMetre.x * 0.7, vMetre.y * 2.2) + 3.0), n = n2(vMetre * 9.0); diffuseColor.rgb = mix(vec3(0.30, 0.265, 0.215), vec3(0.62, 0.55, 0.44), l) * (0.7 + 0.42 * n) * (0.88 + 0.2 * n2(vMetre * 44.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.24, 0.12), 0.35 * smoothstep(0.62, 0.8, fbm(vMetre * 0.9 + 9.0))); }" },
      wood: { colour: 0x9a6a3d, rough: 0.6, shine: 0.25, grain: "diffuseColor.rgb *= 0.62 + 0.5 * n2(vMetre * vec2(34.0, 2.0)) * (0.7 + 0.5 * n2(vMetre * vec2(90.0, 5.0)));" },
      glass: { colour: 0xe2efe9, rough: 0.05, shine: 1.5, glass: 0.17, sides: true }, enamel: { colour: 0xd9cdb6, rough: 0.28, shine: 0.7, sides: true, grain: "diffuseColor.rgb *= 0.92 + 0.1 * n2(vMetre * 4.0);" },
      eye: { colour: 0xffe0b0, glow: "own = mix(vec3(1.6, 0.75, 0.25), orbOf(mod(floor(uRun), 3.0)) * 9.0 + 0.6, 0.55) * (0.5 + 2.4 * uEye);" },
      paper: { colour: 0xf1e8d5, sides: true, thin: 0.3, grain: "{ float u = vMetre.x - uRun * 0.12, r = h1(floor(u / 0.06) + 40.0), row = floor(vMetre.y / 0.105); float tick = step(0.45, h2(vec2(floor(u / 0.06), row))) * step(0.3, fract(u / 0.06)) * step(fract(u / 0.06), 0.62) * step(0.25, fract(vMetre.y / 0.105)) * step(fract(vMetre.y / 0.105), 0.8) * step(0.05, vMetre.y) * step(vMetre.y, 0.79); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.11, 0.08), tick * 0.72); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.2, 0.08), 0.6 * step(abs(vMetre.y - 0.03), 0.004)); }" }, ink: { colour: 0x2a221a },
      plaster: { colour: 0xe9dfcc, flat: true, grain: "diffuseColor.rgb *= 0.90 + 0.13 * fbm(vWorld.xy * 0.7) + 0.03 * n2(vWorld.xy * 14.0);" }, dado: { colour: 0x47665a, flat: true, rough: 0.5, shine: 0.25, grain: "diffuseColor.rgb *= 0.86 + 0.2 * fbm(vWorld.xy * 1.3);" }, frame: { colour: 0x2c3a34, rough: 0.5 }, roof: { colour: 0xd9cdb8, sides: true, grain: "diffuseColor.rgb *= 0.8 + 0.2 * step(0.06, fract(vMetre.x / 0.9));" },
      ball: { colour: 0xa8321a, rough: 0.3, shine: 0.8, grain: "diffuseColor.rgb = orbOf(mod(floor(h2(floor(vOwn.xz * 1.7)) * 9.0 + vWorld.x * 0.0), 3.0));" }, lamp: { colour: 0xffe6bd, glow: "own = vec3(1.7, 1.15, 0.6) * (0.35 + 1.4 * uGold);" }, rubber: { colour: 0x201c18, rough: 0.8 },
      orb: { colour: 0xffffff, rough: 0.24, shine: 0.95, vert: "varying float vId;", move: "vId = float(gl_InstanceID);", grain: "{ float k = mod(vId + 0.5, 3.0); diffuseColor.rgb = orbOf(floor(k)); float band = smoothstep(0.045, 0.035, abs(vMetre.y - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, floor(k) == 1.0 ? vec3(0.50, 0.29, 0.10) : vec3(0.80, 0.70, 0.52), band); }" },
    },
    sun: { dir: [-0.42, 0.62, -0.72], colour: 0xfff0d6, power: 4.2, reach: 24 },
    fill: { sky: 0xe6e6de, ground: 0xb59f7f, power: 1.75 },
    lamps: 2,
    mirror: { y: 0, scale: big ? 0.45 : 0.28 },
    finish: { bloom: 0.3, knee: 1.2, shafts: 0.1, density: "float density(vec3 p) { return 0.55 * smoothstep(12.0, 3.0, p.y) * smoothstep(6.0, -4.0, p.z); }", reach: 40 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(17), road = layOut(), m = road.marks, L = road.length, N = Math.round(L / GAP / 3) * 3, gap = L / N;

  // ---- the hall ----
  T.land("floor", -40, 90, -7.2, 70, () => 0, 26, 16);
  const BAYS = Array.from({ length: 9 }, (_, i) => -13.5 + i * 9);
  T.place("bay", BAYS.map((x) => [x, 0, 0])); const trusses = T.many("truss", BAYS.length), pendants = T.many("pendant", 7, false);
  T.place("bench", [[-5.6, 0, 2.4, 0.22], [31.5, 0, -5.2, 0]]); T.place("crate", [[-7.6, 0, 0.6, 0.5], [3.4, 0, 2.9, -0.3], [21.5, 0, -2.4, 0.2], [40.6, 0, -2.6, 0.7], [49.6, 0, 2.2, 0.3]]); T.place("steps", [[14.2, 0, -1.4, 0.4], [51.5, 0, -3.2, -0.9]]);

  // ---- the six machines ----
  T.place("stand", [[0, 0, 0]]); T.place("stone", [[STONE, 0, 0]]); T.place("reader", [[READ, 0, 0]]); T.place("stairs", [[STAIR, 0, 0]]); T.place("strip", [[STAIR, 0, 0]]); T.place("tank", [[TANK, 0, 0]]); T.place("mast", [[LIFT, 0, 0]]);
  const flaps = T.many("flap", 2), cups = T.many("cup", 6), old = T.many("wedge_old", 28), fresh = T.many("wedge", 28);

  // ---- the track, drawn from the line ----
  const lane = (d: number) => smooth(m.lanes, m.lanes + 1.3, d) * (1 - smooth(m.lanesEnd - 1.3, m.lanesEnd, d)) * 0.8;
  const line = (a: number, b: number, off = 0) => { const n = Math.max(2, Math.ceil((b - a) / 0.16)); return Array.from({ length: n + 1 }, (_, i) => { const d = mix(a, b, i / n), p = road.where(d, new Vector3()); p.z += off * lane(d); return p; }); };
  const rails = (g: Drawn, pts: Vector3[]) => {
    const t = new Vector3(), side = new Vector3(), up = new Vector3(), Y = new Vector3(0, 1, 0), a: Vector3[] = [], b: Vector3[] = [], c: Vector3[] = [];
    pts.forEach((p, i) => { t.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize(); side.crossVectors(t, Y).normalize(); up.crossVectors(side, t); a.push(p.clone().addScaledVector(side, 0.11).addScaledVector(up, -0.15)); b.push(p.clone().addScaledVector(side, -0.11).addScaledVector(up, -0.15)); c.push(p.clone().addScaledVector(up, -0.27)); });
    g.tube(a, 0.021); g.tube(b, 0.021); g.tube(c, 0.03); for (let i = 1; i < pts.length; i += 5) { g.tube([a[i], c[i]], 0.013, 4); g.tube([b[i], c[i]], 0.013, 4); }
  };
  const track = (build: (g: Drawn) => void, key = "rail") => { const g = new Drawn(); build(g); return T.own(g.done(), key); };
  track((g) => rails(g, line(m.onStone, m.stone))); track((g) => { rails(g, line(m.lanes - 1.6, m.lanesEnd)); rails(g, line(m.lanes, m.lanesEnd, -1)); rails(g, line(m.lanes, m.lanesEnd, 1)); });
  track((g) => rails(g, line(m.liftEnd, m.ring)));
  const links = [[m.wheel, m.onStone], [m.stone, m.lanes - 1.6], [m.lanesEnd, m.stair - 0.25], [m.stairEnd, m.tank + 0.3], [m.tankEnd - 0.4, m.lift], [m.ring, L - 3.2]].map(([a, b], i) => {
    const posts: V3[] = [], q = new Vector3(), every = i === 5 ? 5.4 : 2.7; for (let d = a + 1.1; d < b - 0.4; d += every) { road.where(d, q); posts.push([q.x, q.y - 0.28, q.z]); }
    const feet = T.many("foot", posts.length); return { mesh: track((g) => rails(g, line(a, b))), posts, feet, was: -1 };
  });
  // Glass: the lift, and five pipes that come down from as many places to one tank.
  const FUN: V3[] = [[-1.5, 3.35, -0.2], [-0.75, 3.6, 0.35], [0, 3.85, -0.3], [0.75, 3.6, 0.35], [1.5, 3.35, -0.2]];
  const pipes = FUN.map(([x, y, z], i) => Array.from({ length: 41 }, (_, j) => { const t = j / 40, w = smooth(0, 0.75, t); return new Vector3(TANK + mix(x * 3.4, x, w), mix(13.2, y + 1.0, t), mix(-5.4 + i * 0.3, z, w)); }));
  track((g) => { g.tube(line(m.lift, m.liftEnd), 0.235, 10); pipes.forEach((p) => g.tube(p, 0.225, 10)); }, "glass").renderOrder = 3;
  track((g) => { const l = line(m.lift, m.liftEnd); for (let i = 0; i < l.length - 1; i += 8) g.tube([l[i], l[i].clone().lerp(l[i + 1], 0.35)], 0.25, 12); pipes.forEach((p) => { for (let i = 2; i < 41; i += 6) g.tube([p[i], p[i].clone().lerp(p[i + 1], 0.25)], 0.24, 12); }); }, "brass");
  T.place("panes", [[TANK, 0, 0]]).meshes.forEach((q) => { q.renderOrder = 2; });

  // ---- what runs ----
  T.parts.set("orb", [{ geometry: new SphereGeometry(R, 20, 14), material: "orb" }]); T.parts.set("bead", [{ geometry: new SphereGeometry(R, 12, 8), material: "orb" }]);
  const LOOSE = 78, HEAP = 168, orbs = T.many("orb", N), rain = T.many("orb", 30, false), loose = T.many("orb", LOOSE), heap = T.many("bead", HEAP, false);
  const LIE = Array.from({ length: LOOSE }, (_, i) => ({ x: i < 30 ? -5 + rnd() * 15 : -3 + rnd() * 54, z: 1.7 + rnd() * (i < 30 ? 6 : 7.5), a: rnd() * 6.3, t: rnd() }));
  const LAY = Array.from({ length: HEAP }, (_, i) => { const row = Math.floor(i / 42), k = i % 42; return [TANK - 1.86 + (k % 11) * 0.355 + (row % 2) * 0.12 + rnd() * 0.06, 0.93 + row * 0.29 + rnd() * 0.04, -0.62 + Math.floor(k / 11) * 0.39 + (row % 2) * 0.08 + rnd() * 0.05, rnd() * 6.3]; });

  let now = 0, phase = 0, rush = 0, turn = 0, was = -1;
  const things: Thing[] = ([[0, WY, 0, 4.4, 1], [STONE, 7.6, 0, 2.2, 3], [READ, 6, 0, 1.4, 4], [STAIR + 3, 4.4, 0, 2, 5], [TANK, 3, 0, 2, 6], [LIFT, 6.4, 0, 2.6, 7]] as number[][]).map(([x, y, z, r, q]) => ({ at: new Vector3(x, y, z), r, hover: 0, on: () => now > 1.4 && (Math.abs(now - q) < 0.7 || (q === 1 && Math.abs(now - 2) < 0.7)), act: () => { rush = 1; } }));
  const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), A = new Vector3(), B = new Vector3(), D = new Vector3(), one = new Vector3(1, 1, 1), none = new Vector3(1e-4, 1e-4, 1e-4), K = new Vector3(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
  // How far the machine is joined, by the page's own progress.
  const J: [number, number][] = [[0, 0], [1.45, 0], [1.8, m.wheel], [2.62, m.wheel], [2.95, m.stone], [3.62, m.stone], [3.95, m.lanesEnd + 0.8], [4.62, m.lanesEnd + 0.8], [4.95, m.stairEnd], [5.62, m.stairEnd], [5.95, m.tankEnd], [6.62, m.tankEnd], [6.95, m.ring], [7.35, m.ring], [7.95, L], [LAST, L]];
  const reachAt = (s: number) => { for (let i = 1; i < J.length; i++) if (s <= J[i][0]) return mix(J[i - 1][1], J[i][1], clamp((s - J[i - 1][0]) / (J[i][0] - J[i - 1][0]))); return L; };
  const lastTurn = steady([0, 0, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.45, 0.6, 0.8, 1]);

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, six: 1, p1: [1.95, 2.05], p2: [2.95, 3.05], p3: [3.95, 4.05], p4: [4.95, 5.05], p5: [5.95, 6.05], p6: [6.95, 7.05], steps: [7.96, 8.04], proof: 9, own: 10, close: 11 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, on = smooth(1.35, 1.75, s), over = during(7.3, 7.9, 8.1, 8.7, s), reach = reachAt(s), whole = s >= 7.95, late = lastTurn(s);
      if (!f.probe) { rush = Math.max(0, rush - f.dt * 0.4); phase += (f.dt * on * 1.5 * (1 + 1.6 * rush)) / gap; turn += f.dt; }
      gold.value = late; run.value = phase;
      const passed = (d: number) => { const u = phase - d / gap; return u - Math.floor(u); };
      eye.value = on * Math.max(0, 1 - Math.min(passed(m.lanes - 0.7), 1 - passed(m.lanes - 0.7)) * 5) * smooth(m.stone, m.lanes, reach);

      T.ride(f, { side: 0.93, foot: 0.93, near: mix(1.2, 3, over), far: mix(7, 20, over), colour: [0.80, 0.755, 0.66], left: [0.36, 0.63], right: [0.37, 0.63], low: [0.22, 0.36] });

      // ---- the wheel: every cup and its piece of rim is changed for a new one while it turns ----
      const done = clamp((s - 1.6) / 0.75) * 28;
      for (let j = 0; j < 28; j++) {
        const a = -Math.PI / 2 + ((phase + j) % 28) * ((2 * Math.PI) / 28), k = smooth(j, j + 1, done);
        Q.setFromAxisAngle(Z, -a).multiply(Q2.setFromAxisAngle(Y, Math.PI)); P.set(0, WY, 0);
        old.set(j, M.compose(P, Q, k < 0.5 ? one : none)); fresh.set(j, M.compose(P, Q, k >= 0.5 ? one : none));
      }
      // ---- lengths of track let down into place ----
      links.forEach((q, i) => {
        const j = smooth(i === 5 ? 7.3 : 2.28 + i, i === 5 ? 7.85 : 2.62 + i, s); if (j === q.was) return; q.was = j;
        q.mesh.visible = j > 0; q.mesh.position.y = 3.2 * (1 - j) * (1 - j); q.feet.show(j > 0); q.posts.forEach(([x, y, z], n) => q.feet.put(n, x, 0, z, 0, 1, (y * smooth(0.0, 0.8, j)) / 0.95 + 1e-3));
      });
      // ---- the balls ----
      const v = 1.5;
      for (let i = 0; i < N; i++) {
        const d = ((phase + i) % N) * gap;
        if (d > reach || on === 0) {
          // Past the loose end it simply falls.
          const w = (d - reach) / v; if (on === 0 || whole || w > 2.6 || reach < 0.5) { orbs.set(i, M.compose(P.set(0, -9, 0), Q.identity(), none)); continue; }
          road.where(reach, A); road.where(Math.max(0, reach - 0.1), B); D.subVectors(A, B).normalize();
          const drop = A.y - R, fall = Math.sqrt((2 * Math.max(0.01, drop + D.y * v * 0)) / 9.8), u = w - fall, y = w < fall ? A.y - 4.9 * w * w : R + Math.abs(Math.sin(Math.min(u * 4.2, Math.PI))) * 0.5 * Math.exp(-u);
          P.set(A.x + D.x * v * w, y, A.z + D.z * v * w + Math.max(0, u) * 0.9); orbs.set(i, M.compose(P, Q.setFromAxisAngle(Z, -w * 7), K.setScalar(clamp((2.6 - w) * 2)))); continue;
        }
        road.where(d, P); P.z += ((i % 3) - 1) * lane(d); road.where(Math.min(L, d + 0.08), B); D.subVectors(B, P).setY(0); if (D.lengthSq() < 1e-6) D.set(1, 0, 0); D.normalize();
        Q.setFromAxisAngle(A.crossVectors(Y, D), d / R); orbs.set(i, M.compose(P, Q, one));
      }
      // What lies on the floor is gathered into the trough and lifted with the rest.
      if (s < 2.4 || was !== s) LIE.forEach((q, i) => { const a = 1.05 + q.t * 0.35, k = smooth(a, a + 0.5, s), e = k * k * (3 - 2 * k); P.set(mix(q.x, 2.6 - q.t, e), mix(R, 0.86, smooth(0.86, 0.98, e)), mix(q.z, 0, e)); D.set(2.6 - q.x, 0, -q.z).normalize(); Q.setFromAxisAngle(A.crossVectors(Y, D), (e * Math.hypot(q.x - 2.6, q.z)) / R).multiply(Q2.setFromAxisAngle(X, q.a)); loose.set(i, M.compose(P, Q, e > 0.985 ? none : one)); });
      // ---- flaps, cups, funnels, tank ----
      const lead = Math.round(phase - m.lanes / gap), side = (((-lead % 3) + 3) % 3) - 1; [-1, 1].forEach((q, i) => flaps.put(i, READ + 0.95, 5.93, q * 0.2, -side * 0.42 + q * 0.12));
      for (let i = 0; i < 6; i++) { const u = passed(i ? m[`cup${i}`] : m.stair), tip = reach > m.stair ? Math.sin(Math.PI * clamp(u / 0.45)) : 0; M.compose(P.set(STAIR + 0.5 + i, 5.23 - 0.34 * i, 0), Q.setFromAxisAngle(Z, -0.85 * tip), one); cups.set(i, M); }
      const pour = smooth(5.2, 5.5, s), full = smooth(5.3, 6.2, s) * 0.82 + 0.18;
      pipes.forEach((p, k) => { for (let j = 0; j < 4; j++) { const id = k < 3 ? j * 3 + k : 12 + j * 3 + (k - 3), u = (turn * 0.34 + j / 4 + k * 0.13) % 1, h = Math.min(u / 0.62, 1) * 40, i0 = Math.min(39, Math.floor(h)), e = u > 0.62 ? (u - 0.62) / 0.38 : 0; P.lerpVectors(p[i0], p[i0 + 1], h - i0); if (e) P.y = mix(p[40].y, 1.9, e * e); rain.set(id, M.compose(P, Q.setFromAxisAngle(X, u * 40), pour > 0.02 ? K.setScalar(pour) : none)); } });
      for (let i = 24; i < 30; i++) rain.set(i, M.compose(P.set(0, -9, 0), Q.identity(), none));
      if (was !== s) LAY.forEach(([x, y, z, a], i) => { const k = clamp(full * HEAP - i); heap.set(i, M.compose(P.set(x, y + (1 - k) * 0.5, z), Q.setFromAxisAngle(X, a), k > 0 ? K.setScalar(k) : none)); });
      const near = s > 4.4 && (s < 8.7 || s > 10.4); heap.show(near); rain.show(near);
      // The roof is lifted off for the view of the whole.
      if (was !== s || was < 0) { BAYS.forEach((x, i) => trusses.put(i, x, over * 22, 0)); for (let i = 0; i < 7; i++) pendants.put(i, -9 + i * 9, 6.9 + over * 22, 2.6); }
      was = s;

      // ---- the light: mid-morning to late afternoon ----
      air.sun.value.set(mix(-0.5, 0.62, late), mix(0.7, 0.42, late), -0.72).normalize();
      sun.color.setRGB(1, mix(0.93, 0.74, late), mix(0.82, 0.48, late)); sun.intensity = 3.5; fill.color.setRGB(mix(0.90, 0.92, late), mix(0.90, 0.80, late), mix(0.87, 0.68, late)); fill.groundColor.setRGB(0.70, 0.60, 0.46); fill.intensity = mix(1.02, 0.86, late);
      air.body.value.set(0.0028, 0.02, 0, 12); air.colour.value.setRGB(0.74, mix(0.68, 0.58, late), mix(0.58, 0.42, late)); air.glow.value.setRGB(0.9, mix(0.92, 0.76, late), mix(0.78, 0.50, late));
      look.exposure = 0.94; look.contrast = 0.4; look.saturation = 1.16; look.vignette = 0; look.veilColour.setRGB(0.82, 0.775, 0.68);
      T.lamp(0, READ, 6, 0, 1.6 * eye.value, 0.8 * eye.value, 0.3 * eye.value, 0.3); T.lamp(1, LIFT, 7, 2.6, 0.5 * late, 0.3 * late, 0.12 * late, 0.1);
      T.reflect();
    },
    dispose: () => T.dispose(),
  };
}
