/**
 * "The intelligence laboratory" (/ai-studio).
 *
 * A round room at night. Over the stage in the middle hangs a swarm of some
 * twenty-five thousand lights, and four jointed arms tend it. It begins as noise;
 * with each thing the page explains it is taught another shape: a network, four
 * jobs at once, a conversation, a team, a loop of paperwork, a crowd, a wall of
 * candidates, a cloud, a thinking head. The camera goes once round the room.
 *
 * Metres; the stage is the middle, the swarm hangs at 3.4. A shape is a texture of
 * positions, and each light flies from its place in one to its place in the next.
 * Parts: tools/worlds/swarm.py. The figures are general shapes, nobody's likeness.
 */
import { AdditiveBlending, BufferGeometry, DataTexture, Float32BufferAttribute, FloatType, Matrix4, NearestFilter, Points, Quaternion, RGBAFormat, ShaderMaterial, Vector3, Vector4 } from "three";
import { AIR_GLSL, airUniforms } from "../air";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const HANG = 3.4;
/** Where the camera stands on its way round, in radians from +z. */
const TH = [-0.62, -0.05, 0.52, 1.12, 1.78, 2.42, 3.06, 3.7, 4.36, 5.02, 5.68];
const round = (i: number, r: number, y: number, see: number, put: number, fov: number, tall: [number, number, number, number]) => {
  const a = TH[i], at = (q: number, h: number): V3 => [Math.sin(a) * q, h, Math.cos(a) * q];
  return view(at(r, y), [0, see, 0], put, { fov, tall: { eye: at(tall[0], tall[1]), at: [0, tall[2], 0], fov: tall[3] } });
};
const S = [
  round(0, 9.9, 2.5, 3.5, 0.36, 48, [10, 3, 3.3, 58]), // arrival: noise
  round(1, 8.6, 3.5, 3.3, -0.34, 46, [9.4, 3.8, 3.2, 54]), // a network
  round(2, 10, 3.2, 4.0, 0, 62, [10, 3.6, 3.2, 64]), // four jobs
  round(3, 8.2, 2.7, 3.3, 0.35, 46, [9, 3.2, 3.2, 54]), // a conversation
  round(4, 8.8, 2.9, 3.1, -0.34, 46, [9.4, 3.2, 3.0, 54]), // a team
  round(5, 8.6, 5.3, 3.2, 0.35, 46, [9.4, 5.6, 3.1, 54]), // a loop
  round(6, 9.0, 5.7, 2.7, -0.34, 44, [9.6, 6, 2.7, 54]), // a crowd
  round(7, 8.6, 3.2, 3.4, 0.35, 46, [9.4, 3.4, 3.3, 54]), // candidates
  round(8, 8.8, 2.4, 3.4, -0.34, 48, [9.6, 2.8, 3.3, 56]), // a cloud
  round(9, 8.0, 3.2, 3.5, 0.36, 46, [9, 3.4, 3.4, 54]), // a head
  round(10, 10.1, 4.4, 3.2, 0.36, 50, [10.1, 4.6, 3.1, 60]), // close
];
const LAST = S.length - 1;

type Dot = [number, number, number, number]; // x, y, z and how strongly it is picked out
function shapes(n: number): Float32Array[] {
  const rnd = seeded(41), g = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, pick = <A,>(l: A[]) => l[Math.floor(rnd() * l.length)];
  const ball = (r: number): V3 => { for (;;) { const p: V3 = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1], l = Math.hypot(...p); if (l < 1 && l > 0.05) return [p[0] * r, p[1] * r, p[2] * r]; } };
  const shell = (r: number): V3 => { const p = ball(1), l = Math.hypot(...p) / r; return [p[0] / l, p[1] / l, p[2] / l]; };
  const make = (f: (i: number) => Dot) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(f(i), i * 4); return a; };
  /** On the edge of a rounded rectangle, or (fill) anywhere inside it. */
  const rect = (x: number, y: number, w: number, h: number, r: number, fill = 0): [number, number] => {
    if (rnd() < fill) return [x + (rnd() - 0.5) * w, y + (rnd() - 0.5) * h];
    const t = rnd() * (2 * (w + h)); let px = 0, py = 0; if (t < w) { px = t - w / 2; py = h / 2; } else if (t < 2 * w) { px = t - 1.5 * w; py = -h / 2; } else if (t < 2 * w + h) { px = w / 2; py = t - 2 * w - h / 2; } else { px = -w / 2; py = t - 2 * w - 1.5 * h; }
    const cx = clamp(px, -w / 2 + r, w / 2 - r), cy = clamp(py, -h / 2 + r, h / 2 - r), dx = px - cx, dy = py - cy, l = Math.hypot(dx, dy); if (Math.abs(dx) > 0 && Math.abs(dy) > 0 && l > 0) { px = cx + (dx / l) * r; py = cy + (dy / l) * r; } return [x + px, y + py];
  };
  /** A standing figure 1.75 high, feet at 0. */
  const limb = (a: V3, b: V3, r0: number, r1: number): V3 => { const t = rnd(), q = shell(mix(r0, r1, t)); return [mix(a[0], b[0], t) + q[0], mix(a[1], b[1], t) + q[1], mix(a[2], b[2], t) + q[2]]; };
  const person = (lean = 0): V3 => {
    const u = rnd(), s = rnd() < 0.5 ? -1 : 1; let p: V3;
    if (u < 0.2) { const q = shell(1); p = [q[0] * 0.095, 1.62 + q[1] * 0.125, q[2] * 0.11]; } else if (u < 0.24) p = limb([0, 1.5, 0], [0, 1.42, 0], 0.05, 0.06);
    else if (u < 0.56) { const t = rnd(), a = rnd() * 6.283, w = t > 0.82 ? mix(0.215, 0.09, (t - 0.82) / 0.18) : mix(0.155, 0.215, t / 0.82) - 0.03 * Math.sin((t / 0.82) * Math.PI); p = [Math.cos(a) * w, 0.9 + t * 0.55, Math.sin(a) * w * 0.55]; }
    else if (u < 0.74) p = rnd() < 0.5 ? limb([s * 0.225, 1.36, 0], [s * 0.29, 1.08, -0.02], 0.05, 0.042) : limb([s * 0.29, 1.08, -0.02], [s * 0.25, 0.8, 0.09], 0.042, 0.03);
    else p = rnd() < 0.5 ? limb([s * 0.09, 0.92, 0], [s * 0.1, 0.48, 0.02], 0.085, 0.06) : limb([s * 0.1, 0.48, 0.02], [s * 0.11, 0.04, 0], 0.058, 0.042);
    return [p[0] + lean * p[1], p[1], p[2]];
  };
  const noise = make(() => { const p = ball(1), l = Math.hypot(...p), k = 1.05 + 1.0 * Math.pow(l, 0.5), a = l * 2.6 + p[1]; return [(p[0] * Math.cos(a) - p[2] * Math.sin(a)) * k * 1.12 + g() * 0.1, p[1] * k * 0.92 + 0.22 * Math.sin(p[0] * 5), (p[0] * Math.sin(a) + p[2] * Math.cos(a)) * k * 1.12, rnd() < 0.08 ? 1 : 0]; });
  // Four layers of nodes, and what passes between them.
  const layers = [4, 6, 6, 3].map((c, l) => Array.from({ length: c }, (_, i): V3 => [-1.95 + l * 1.3, (i - (c - 1) / 2) * (c > 4 ? 0.68 : 0.86), 0.45 * Math.sin(i * 2.1 + l * 1.7)]));
  const ways = Array.from({ length: 72 }, (_, i) => { const l = i % 3; return [pick(layers[l]), pick(layers[l + 1])]; });
  const net = make((i) => { if (i % 10 < 4) { const q = pick(pick(layers)), e = shell(0.13 * (rnd() < 0.7 ? 1 : 0.55)); return [q[0] + e[0], q[1] + e[1], q[2] + e[2], 1]; } const [a, b] = ways[i % 72], t = rnd(), e = t * t * (3 - 2 * t); return [mix(a[0], b[0], t) + g() * 0.012, mix(a[1], b[1], e) + g() * 0.012, mix(a[2], b[2], t) + g() * 0.012, 0]; });
  // Four jobs side by side: a gear, a forecast, a document, an answer.
  const jobs = make((i) => {
    const k = i % 4, cx = [-7.1, -2.4, 2.4, 7.1][k], cy = 1.35, z = g() * 0.1; let p: [number, number] = [0, 0], w = 0;
    if (k === 0) { const a = rnd() * 6.283, u = rnd(), tooth = Math.sin(a * 10) > 0 ? 1 : 0.8; if (u < 0.55) p = [Math.cos(a) * 1.12 * tooth, Math.sin(a) * 1.12 * tooth]; else if (u < 0.7) { const e = (Math.floor(rnd() * 20) / 20) * 6.283, r = mix(0.9, 1.12, rnd()); p = [Math.cos(e) * r, Math.sin(e) * r]; } else { p = [Math.cos(a) * 0.42, Math.sin(a) * 0.42]; w = 1; } }
    if (k === 1) { if (rnd() < 0.62) { const b = Math.floor(rnd() * 6), h = 0.5 + b * 0.27 + (b % 2) * 0.12; p = rect(-1.1 + b * 0.42, -1.1 + h / 2, 0.27, h, 0.03, 0.3); } else { const t = rnd(); p = [-1.2 + t * 2.5, -0.4 + 1.5 * t * t + 0.16 * Math.sin(t * 9)]; w = 1; } }
    if (k === 2) { const u = rnd(); if (u < 0.36) p = rect(0, 0, 1.7, 2.3, 0.06); else { const l = Math.floor(rnd() * 9), len = [0.6, 1.3, 1.2, 1.3, 0.8, 1.3, 1.15, 1.3, 0.5][l]; p = [-0.65 + rnd() * len, 0.9 - l * 0.22 + g() * 0.02]; w = l === 0 || l === 4 ? 1 : 0; } }
    if (k === 3) { const u = rnd(); if (u < 0.45) { p = rect(-0.25, 0.45, 1.7, 0.95, 0.24); if (u < 0.05) p = [-0.85 + g() * 0.1, -0.12 + rnd() * 0.12]; } else if (u < 0.85) { p = rect(0.35, -0.65, 1.55, 0.85, 0.22, 0.3); w = 1; } else p = [-0.8 + rnd() * (rnd() < 0.5 ? 1.1 : 0.7), pick([0.62, 0.36]) + g() * 0.02]; }
    return [cx + p[0], cy + p[1], z, w];
  });
  // An assistant on a telephone, half way through a conversation.
  const TALK: [number, number, number, number][] = [[-0.32, 1.32, 1.15, 0.42], [0.36, 0.76, 1.05, 0.36], [-0.24, 0.13, 1.3, 0.62], [0.42, -0.48, 0.95, 0.36], [-0.32, -1.0, 1.15, 0.42]];
  const talk = make((i) => { const u = i % 20; if (u < 5) { const p = rect(0, 0, 2.15, 4.0, 0.3); return [p[0], p[1], g() * 0.05 + (rnd() < 0.5 ? 0.07 : -0.07), 0]; } if (u < 6) { const p = rect(0, -1.6, 1.8, 0.34, 0.16); return [p[0], p[1], 0.06, 0]; } const b = Math.floor(rnd() * 5), [x, y, w, h] = TALK[b], mine = b % 2; if (u < 13 || mine) { const p = rect(x, y, w, h, 0.14, mine ? 0.75 : 0.12); return [p[0], p[1], 0.16 + g() * 0.03 + mine * 0.06, mine]; } const rows = h > 0.5 ? 3 : 2, r = Math.floor(rnd() * rows); return [x - w / 2 + 0.12 + rnd() * (w - 0.24) * (r === rows - 1 ? 0.6 : 1), y + (r - (rows - 1) / 2) * -0.15 + g() * 0.012, 0.2, 0]; });
  const team = make((i) => { const k = i % 5, p = person((k - 2) * -0.012), h = [1.62, 1.72, 1.8, 1.66, 1.7][k] * 1.12, x = (k - 2) * 0.98, z = -0.34 * Math.abs(k - 2) + 0.3, a = -(k - 2) * 0.2; return [x + (p[0] * Math.cos(a) + p[2] * Math.sin(a)) * h, -2.05 + p[1] * h * 1.12, z + (p[2] * Math.cos(a) - p[0] * Math.sin(a)) * h, k === 2 ? 1 : 0.0]; });
  // Sheets of paper going round by themselves.
  const loop = make((i) => { if (i % 9 === 0) { const p = shell(0.62 * (rnd() < 0.6 ? 1 : 0.7)); return [p[0], p[1], p[2], 1]; } if (i % 9 === 1) { const a = rnd() * 6.283; return [Math.cos(a) * 1.85, -0.5 + g() * 0.01, Math.sin(a) * 1.85, 0]; } const k = i % 16, a = (k / 16) * 6.283, u = rnd(); let p = rect(0, 0, 0.44, 0.6, 0.02); if (u > 0.5) { const l = Math.floor(rnd() * 4); p = [-0.15 + rnd() * (l === 3 ? 0.16 : 0.3), 0.18 - l * 0.12]; } const r = 1.85, tip = 0.35, y = p[1] * Math.cos(tip), o = p[1] * Math.sin(tip); return [Math.cos(a) * (r + o) - Math.sin(a) * p[0], y + 0.18 * Math.sin(a * 2), Math.sin(a) * (r + o) + Math.cos(a) * p[0], k % 4 === 0 ? 1 : 0]; });
  const SPOT = Array.from({ length: 46 }, (_, i) => { const r = 0.32 * Math.sqrt(i + 0.6), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r, 0.44 + rnd() * 0.07, rnd() * 6.28, rnd() < 0.2 ? 1 : 0]; });
  const crowd = make((i) => { const [x, z, h, a, w] = SPOT[i % 46], p = person(); return [x + (p[0] * Math.cos(a) + p[2] * Math.sin(a)) * h, -1.75 + p[1] * h * 1.1, z + (p[2] * Math.cos(a) - p[0] * Math.sin(a)) * h, w]; });
  // Fifteen candidates; one of them is the match.
  const cards = make((i) => { const k = i % 17 > 14 ? 7 : i % 17, c = k % 5, r = Math.floor(k / 5), on = k === 7, s = on ? 1.28 : 0.9, u = rnd(); let p: [number, number]; if (u < 0.34) p = rect(0, 0, 0.78, 1.12, 0.07); else if (u < 0.54) { const a = rnd() * 6.283, q = 0.13 * Math.sqrt(rnd()); p = [Math.cos(a) * q, 0.27 + Math.sin(a) * q]; } else if (u < 0.76) { const a = rnd() * Math.PI, q = Math.sqrt(rnd()); p = [Math.cos(a) * 0.23 * q, -0.06 + Math.sin(a) * 0.15 * q]; } else { const l = Math.floor(rnd() * 3); p = [-0.25 + rnd() * [0.5, 0.4, 0.28][l], -0.2 - l * 0.11 + g() * 0.01]; } return [(c - 2) * 0.88 + p[0] * s, (1 - r) * 1.24 + p[1] * s, (on ? 0.75 : 0) - 0.12 * (c - 2) ** 2 + g() * 0.015, on ? 1 : 0]; });
  // Work that goes on in a cloud, and the lines that run down from it.
  const PUFF: V3[] = [[-1.15, 0.75, 0.62], [-0.45, 1.2, 0.82], [0.45, 1.12, 0.9], [1.2, 0.72, 0.62], [0.05, 0.6, 0.7]];
  const cloud = make((i) => { if (i % 10 < 6) { for (;;) { const b = pick(PUFF), p = shell(b[2]), x = b[0] + p[0], y = b[1] + p[1], z = p[2] * 0.8; if (y < 0.36) return [x, 0.36 + g() * 0.02, z * rnd(), 0]; if (!PUFF.some((q) => q !== b && Math.hypot(x - q[0], y - q[1], z / 0.8) < q[2] - 0.02)) return [x, y, z, 0]; } } const k = i % 7, a = (k / 7) * 6.283, X = Math.cos(a) * 1.75, Z = Math.sin(a) * 1.3; if (i % 10 < 8) { const t = rnd(); return [mix(X * 0.45, X, smooth(0, 1, t)), mix(0.34, -1.35, t), mix(Z * 0.4, Z, smooth(0, 1, t)), Math.floor(t * 9 + k) % 3 === 0 ? 1 : 0]; } const p = rect(0, 0, 0.62, 0.42, 0.04, 0.1); return [X + p[0], -1.6 + p[1], Z, rnd() < 0.3 ? 1 : 0]; });
  // A head in profile, and what lights up in it.
  const FACE: [number, number][] = [[-0.42, -1.55], [-0.46, -1.1], [-0.58, -0.72], [-0.84, -0.32], [-0.97, 0.2], [-0.88, 0.72], [-0.56, 1.12], [-0.05, 1.3], [0.42, 1.2], [0.74, 0.92], [0.87, 0.6], [0.85, 0.42], [0.9, 0.3], [1.1, -0.02], [1.06, -0.1], [0.9, -0.14], [0.95, -0.27], [0.88, -0.35], [0.92, -0.45], [0.82, -0.56], [0.85, -0.7], [0.74, -0.86], [0.42, -0.94], [0.22, -1.12], [0.26, -1.55]];
  const inFace = (x: number, y: number) => { let c = false; for (let i = 0, j = FACE.length - 1; i < FACE.length; j = i++) { const [a, b] = FACE[i], [d, e] = FACE[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
  const head = make((i) => { const u = i % 20; if (u < 8) { const j = Math.floor(rnd() * (FACE.length - 1)), t = rnd(), a = FACE[j], b = FACE[j + 1]; return [mix(a[0], b[0], t) * 1.42 + g() * 0.018, mix(a[1], b[1], t) * 1.42 + g() * 0.018, g() * 0.08, 0]; } if (u < 14) { for (;;) { const x = -1 + rnd() * 2.1, y = -1.55 + rnd() * 2.9; if (inFace(x, y)) return [x * 1.42, y * 1.42, (rnd() - 0.5) * 1.5 * Math.sqrt(Math.max(0.05, 1 - (x * x + y * y * 0.6) / 1.4)), 0]; } } const k = i % 9, t = rnd(), a = (k / 9) * 6.283 + t * 1.8; return [(-0.1 + Math.cos(a) * 0.62 * Math.sqrt(t)) * 1.42, (0.44 + Math.sin(a) * 0.5 * Math.sqrt(t)) * 1.42, Math.sin(k * 2.1) * 0.3 * t, 1]; });
  const calm = make((i) => { if (i % 6 === 0) { const p = shell(0.55); return [p[0], p[1], p[2], 1]; } const k = i / n, y = 1 - 2 * k, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r * 1.75, y * 1.75, Math.sin(a) * r * 1.75, 0]; });
  return [noise, net, jobs, talk, team, loop, crowd, cards, cloud, head, calm];
}

export async function swarm(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, W = big ? 160 : 112, n = W * W, glow = { value: 1 };
  const T = await createSet(kit, "swarm", {
    stops: S,
    far: 60,
    sway: 0.2,
    decl: "uniform float uGlow;",
    uniforms: { uGlow: glow },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0); return mix(vec3(0.05, 0.055, 0.06), vec3(0.016, 0.03, 0.055), smoothstep(0.1, 0.9, y)) + stars(d) * 0.8; }`,
    ground: [0.05, 0.045, 0.04],
    dresses: {
      floor: { colour: 0x2a2621, rough: 0.34, shine: 0.6, mirror: [0.8, 0.4], grain: "{ vec2 p = vWorld.xz; float r = length(p), a = atan(p.x, p.y); vec2 q = vec2(a * 20.0 / 6.2831853, r / 1.3); diffuseColor.rgb = vec3(0.050, 0.052, 0.048) * (0.75 + 0.5 * h2(floor(q))) * (0.85 + 0.25 * n2(p * 3.0)); diffuseColor.rgb *= 1.0 - 0.7 * joint(q, 0.012); }" },
      deck: { colour: 0x24221e, rough: 0.3, metal: 0.4, shine: 0.9, grain: "diffuseColor.rgb *= 0.7 + 0.4 * n2(vWorld.xz * vec2(9.0, 9.0));" }, joint: { colour: 0x24272a, rough: 0.42, metal: 0.4, shine: 0.7 },
      enamel: { colour: 0xe3d8c4, rough: 0.3, shine: 0.7, grain: "diffuseColor.rgb *= 0.90 + 0.12 * n2(vMetre * 5.0);" }, ember: { colour: 0xd2552b, rough: 0.35, shine: 0.6 }, copper: { colour: 0xc07a45, rough: 0.26, metal: 0.9, shine: 1.1 },
      glow: { colour: 0xffc48a, glow: "own = vec3(3.0, 1.25, 0.42) * uGlow;" }, tip: { colour: 0xffd9b0, glow: "own = vec3(5.0, 2.6, 1.1) * uGlow;" },
      panel: { colour: 0x232a2a, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vMetre * vec2(5.0, 1.4) + vOwn.xz);" }, rib: { colour: 0x33302b, rough: 0.45, metal: 0.4, shine: 0.6 },
      led: { colour: 0x553018, glow: "{ float a = floor(vMetre.y * 22.0), r = h2(vec2(a, floor(vWorld.y * 7.0) + vOwn.x * 3.0)); own = mix(vec3(1.7, 0.55, 0.16), vec3(0.30, 1.15, 0.85), step(0.72, r)) * step(0.4, r) * (0.35 + 0.65 * step(0.3, fract(r * 7.0 + uTime * (0.2 + r * 0.8)))); }" },
      screen: { colour: 0x101a1a, rough: 0.2, shine: 0.8, glow: "{ vec2 p = vMetre * vec2(9.0, 26.0); float r = h2(floor(vec2(1.0, p.y))), l = step(fract(p.y), 0.42) * step(fract(vMetre.x * 1.4 + r), 0.25 + 0.5 * r); own = vec3(0.10, 0.17, 0.15) + mix(vec3(0.9, 0.5, 0.22), vec3(0.35, 0.8, 0.66), step(0.6, r)) * l * 0.8; }" },
      warm: { colour: 0x6b4a2e, glow: "{ vec2 p = vMetre; float r = h2(floor(vOwn.xz) + 2.0); own = vec3(0.95, 0.50, 0.20) * (0.10 + 0.30 * step(0.45, r)) * (0.6 + 0.5 * n2(vWorld.xy * 0.9 + vOwn.xz)) * smoothstep(3.2, 5.6, vWorld.y); }" },
      rubber: { colour: 0x14120f, rough: 0.75 }, seat: { colour: 0x7b3b20, rough: 0.6 }, wood: { colour: 0x7a5232, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(2.0, 30.0));" }, glass: { colour: 0xcfe0da, glass: 0.15 },
    },
    sun: { dir: [0.3, 1, 0.24], colour: 0xffd2a4, power: 1.5, reach: 12 },
    fill: { sky: 0x4d5a62, ground: 0x4a3524, power: 0.7 },
    lamps: 4,
    mirror: { y: 0, scale: big ? 0.45 : 0.28 },
    finish: { bloom: 0.55, knee: 1.0, shafts: 0.022, density: "float density(vec3 p) { return 0.7 * smoothstep(3.4, 1.6, length(p.xz)) * smoothstep(0.4, 2.0, p.y); }", reach: 22 },
  });
  const { scene, air, look, sun, fill } = T;
  T.land("floor", -14, 14, -14, 14, () => 0, 6, 6);
  const turn = (k: number, of: number) => [0, 0, 0, (k / of) * Math.PI * 2];
  T.place("bay", Array.from({ length: 20 }, (_, k) => turn(k, 20)), false); T.place("ceiling", Array.from({ length: 20 }, (_, k) => turn(k, 20)), false);
  T.place("stage", [[0, 0, 0]]); T.place("crown", [[0, 6.6, 0]], false);
  const DESK = [0.35, 1.6, 2.9, 4.1, 5.35]; T.place("desk", DESK.map((a) => [0, 0, 0, a]), false);
  T.place("stool", DESK.flatMap((a) => [[Math.cos(a + 0.12) * 8.4, 0, -Math.sin(a + 0.12) * 8.4], [Math.cos(a - 0.14) * 8.7, 0, -Math.sin(a - 0.14) * 8.7]]), false);
  const ARM = [0.92, 2.35, 3.85, -0.92], base = T.many("arm_base", 4), upper = T.many("arm_upper", 4), fore = T.many("arm_fore", 4), hand = T.many("arm_hand", 4);

  // ---- the swarm ----
  const maps = shapes(n).map((a) => { const t = new DataTexture(a, W, W, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t; });
  const U = { uA: { value: maps[0] }, uB: { value: maps[1] }, uMix: { value: 0 }, uTurn: { value: new Vector4(0, 0, 0, 0) }, uBurst: { value: 0 }, uPx: { value: 900 }, uWave: { value: 0 }, uFine: { value: 1 }, uFit: { value: new Vector4(1, 0, 0, 0) } };
  const geo = new BufferGeometry(), rnd = seeded(8); geo.setAttribute("position", new Float32BufferAttribute(Array.from({ length: n * 3 }, () => rnd()), 3)); geo.setAttribute("aAt", new Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => (i % 2 ? (Math.floor((i >> 1) / W) + 0.5) / W : (((i >> 1) % W) + 0.5) / W)), 2));
  const dust = new Points(geo, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), ...U },
    vertexShader: /* glsl */ `attribute vec2 aAt; uniform sampler2D uA, uB; uniform float uMix, uBurst, uPx, uTime, uWave, uFine; uniform vec4 uTurn, uFit; varying vec3 vTint;
      vec3 turn(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
      // On a narrow screen the four jobs stand two over two.
      vec3 fold(vec3 p) { float s = sign(p.x), far = step(4.7, abs(p.x)); vec2 o = vec2(p.x - s * mix(2.4, 7.1, far), p.y - 1.35); return vec3(s * 1.28 + o.x * 0.95, mix(-1.25, 1.35, far) + o.y * 0.95, p.z); }
      void main() {
        vec4 a = texture2D(uA, aAt), b = texture2D(uB, aAt); if (uFit.y > 0.5) a.xyz = fold(a.xyz); if (uFit.z > 0.5) b.xyz = fold(b.xyz); vec3 r = position; float d = r.x * 0.42, k = smoothstep(d, d + 0.58, uMix), go = sin(3.14159 * k);
        vec3 p = mix(turn(a.xyz, uTurn.x), turn(b.xyz, uTurn.y), k); vec3 q = p * 1.1 + r * 0.6;
        p += vec3(sin(q.y * 2.1 + uTime * 0.7 + r.y * 6.0), sin(q.z * 1.9 - uTime * 0.6 + r.z * 6.0) * 0.8, sin(q.x * 2.3 + uTime * 0.5 + r.x * 6.0)) * (go * 0.62 + uBurst * (0.5 + r.z));
        p += 0.012 * sin(uTime * (1.0 + r * 2.0) + r * 40.0) + uWave * 0.05 * sin(vec3(p.y, p.z, p.x) * 5.0 + uTime * 4.0);
        p *= uFit.x; vec4 v = viewMatrix * vec4(p + vec3(0.0, uFit.w + ${HANG}, 0.0), 1.0); float w = mix(a.w, b.w, k), near = max(-v.z, 0.3);
        gl_PointSize = clamp(uPx * (0.0024 + 0.0030 * r.y * r.y + 0.0012 * w) / near * uFine * 5.2, 1.0, 14.0); gl_Position = projectionMatrix * v;
        vTint = mix(mix(vec3(0.95, 0.30, 0.09), vec3(1.0, 0.74, 0.46), r.z), vec3(0.42, 1.0, 0.82), w) * (0.22 + 0.5 * r.y) * (0.8 + 0.2 * sin(uTime * (0.6 + r.x * 2.0) + r.y * 60.0)) * (1.0 + 0.7 * go) * (1.0 + 0.5 * w); }`,
    fragmentShader: /* glsl */ `varying vec3 vTint; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vTint * smoothstep(1.0, 0.1, r) * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }`,
  }));
  dust.frustumCulled = false; dust.renderOrder = 4; dust.onBeforeRender = (r) => { U.uPx.value = r.domElement.height; }; scene.add(dust);

  let now = 0, burst = 0, spin = 0;
  const things: Thing[] = [{ at: new Vector3(0, HANG, 0), r: 2.2, hover: 0, on: () => true, act: () => { burst = 1; } }];
  const M = new Matrix4(), B = new Matrix4(), Q = new Quaternion(), P = new Vector3(), one = new Vector3(1, 1, 1), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
  // What turns by itself, and what must face the reader.
  const TURNS = [0.1, 0, 0, 0, 0, 0.32, 0.1, 0, 0.0, 0, 0.12], MOOD = [0.9, 1, 1, 1, 1.05, 1, 1, 1, 1, 1.05, 1.25];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: [0, 0.08], pillar: [0.92, 1.08], jobs: [1.92, 2.08], "offer-A": [2.92, 3.08], "offer-E": [3.92, 4.08], "offer-F": [4.92, 5.08], built: [5.92, 6.08], "product-1": [6.92, 7.08], "product-2": [7.92, 8.08], belief: [8.92, 9.08], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, i = Math.min(LAST - 1, Math.floor(s)), fr = s - i, k = smooth(0.1, 0.9, fr), hover = things[0].hover;
      if (!f.probe) { burst = Math.max(0, burst - f.dt * 0.75); spin += f.dt; }
      const face = (j: number) => TH[j] + (TURNS[j] ? spin * TURNS[j] : 0.1 * Math.sin(t * 0.3 + j)) + (f.wide ? f.px * 0.16 : 0);
      U.uA.value = maps[i]; U.uB.value = maps[i + 1]; U.uMix.value = k; U.uTurn.value.set(face(i), face(i + 1), 0, 0); U.uBurst.value = burst * burst * (3 - 2 * burst); U.uWave.value = hover; U.uFine.value = big ? 1 : 1.3; if (f.wide) U.uFit.value.set(1, 0, 0, 0); else U.uFit.value.set(0.74, i === 2 ? 1 : 0, i === 1 ? 1 : 0, -0.22);

      T.ride(f, { side: 0.94, foot: 0.93, near: 2.2, far: 9, colour: [0.0125, 0.0125, 0.0115], left: [0.37, 0.65], right: [0.37, 0.65], low: [0.22, 0.38] });

      // ---- four arms, each reaching for its own place on the swarm ----
      // They travel round their rail with the reader, so none ever stands in the way.
      const about = along(TH, s);
      ARM.forEach((off, j) => {
        const a = about + off;
        const busy = 1 - during(1.4, 1.9, 2.1, 2.6, s) * 0.55 - smooth(9.4, 10, s) * 0.6, go = Math.sin(Math.PI * k);
        const lift = 0.7 * Math.sin(i * 1.7 + j * 2.1) * (1 - k) + 0.7 * Math.sin((i + 1) * 1.7 + j * 2.1) * k + 0.16 * Math.sin(t * (0.5 + j * 0.07) + j * 2) - (1 - busy) * 1.5;
        const reach = mix(1.45, 1.75, busy) - 0.35 * go + 0.08 * Math.sin(t * 0.6 + j), sway = 0.28 * Math.sin(t * 0.34 + j * 1.9) + 0.3 * go * (j % 2 ? 1 : -1);
        const L1 = 2.0, L2 = 1.8, x = reach, y = clamp(HANG + lift - 1.05, 0.5, 3.1), d = Math.min(Math.hypot(x, y), L1 + L2 - 0.05), up = Math.atan2(y, x) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), ex = Math.cos(up) * L1, ey = Math.sin(up) * L1, to = Math.atan2(y - ey, x - ex);
        const yaw = Math.atan2(Math.cos(a), -Math.sin(a)) + sway * 0.6; P.set(Math.sin(a) * 4.0, 0, Math.cos(a) * 4.0);
        B.compose(P, Q.setFromAxisAngle(Y, yaw), one); base.set(j, B);
        upper.set(j, M.compose(P.set(0, 1.05, 0), Q.setFromAxisAngle(Z, up), one).premultiply(B));
        fore.set(j, M.compose(P.set(ex, 1.05 + ey, 0), Q.setFromAxisAngle(Z, to), one).premultiply(B));
        const hx = ex + Math.cos(to) * 1.86, hy = 1.05 + ey + Math.sin(to) * 1.86; hand.set(j, M.compose(P.set(hx, hy, 0), Q.setFromAxisAngle(Z, Math.atan2(HANG - hy, 4 - hx)), one).premultiply(B));
      });

      // ---- the light ----
      const mood = along(MOOD, s), lit = mood * (1 + burst * 0.8 + 0.25 * hover + 0.35 * Math.sin(Math.PI * k)); glow.value = (0.75 + 0.25 * Math.sin(t * 0.8)) * mood;
      sun.color.setRGB(1, 0.80, 0.60); sun.intensity = 1.1; air.sun.value.set(0.16, 1, 0.12).normalize(); fill.color.setRGB(0.36, 0.43, 0.47); fill.groundColor.setRGB(0.34, 0.24, 0.15); fill.intensity = mix(0.62, 0.95, smooth(9, 10, s));
      air.body.value.set(0.012, 0.05, 0, 5); air.colour.value.setRGB(0.030, 0.030, 0.028); air.glow.value.setRGB(0.075, 0.05, 0.03);
      look.exposure = 1.04; look.contrast = 0.36; look.saturation = 1.08; look.vignette = 0.3; look.veilColour.setRGB(0.0105, 0.0105, 0.0095);
      T.lamp(0, 0, HANG, 0, 3.0 * lit, 1.5 * lit, 0.7 * lit, 0.1); T.lamp(1, 0, 6.3, 0, 1.0, 0.56, 0.28, 0.1); const a = TH[Math.round(s)] + 2.6; T.lamp(2, Math.sin(a) * 9, 5, Math.cos(a) * 9, 1.6, 0.8, 0.32, 0.05); T.lamp(3, Math.sin(a + 1.2) * 9, 2, Math.cos(a + 1.2) * 9, 0.35, 0.95, 0.75, 0.07);
      T.reflect();
    },
    dispose: () => { maps.forEach((m) => m.dispose()); geo.dispose(); (dust.material as ShaderMaterial).dispose(); T.dispose(); },
  };
}
