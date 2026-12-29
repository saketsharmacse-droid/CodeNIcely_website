/**
 * "The seven worlds" (/offerings).
 *
 * Seven islands lie one behind the other in a quiet sea. One causeway runs
 * through all of them, and every island is entered through its own stone gate;
 * from the first gate all seven stand inside one another. Each island is one
 * offering: trees that carry light, a glider leaving its ramp, a gear works, a
 * floating market, a crew's winter camp, windmills, two trees grown into one.
 * One day passes on the way, from before dawn to nightfall, when the lit line in
 * the gates joins them up again.
 *
 * Metres; island k lies at z = -64 k, its gate at z = -64 k + 21, the causeway on
 * x = 0. Parts: tools/worlds/isles.py.
 */
import { Matrix4, PlaneGeometry, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const STEP = 64, at = (k: number) => -STEP * k, gateZ = (k: number) => at(k) + 21;
const go = (k: number, eye: V3, see: V3, put: number, fov: number, tall?: { eye?: V3; at?: V3; fov?: number }) => {
  const z = at(k), add = (q: V3): V3 => [q[0], q[1], q[2] + z];
  return view(add(eye), add(see), put, { fov, tall: tall && { eye: tall.eye && add(tall.eye), at: tall.at && add(tall.at), fov: tall.fov } });
};
// Hours: 0 before dawn, 1 sunrise, 2 day, 3 evening gold, 4 night.
const S = [
  { at: go(0, [-0.9, 1.9, 50], [0.1, 3.9, 21], 0.36, 40, { eye: [-0.3, 2.4, 56], at: [0, 3.4, 21], fov: 48 }), hour: 0 }, // arrival
  { at: go(0, [1.9, 1.7, 36.5], [0.4, 3.6, 21], 0.4, 46, { eye: [0.8, 2.2, 42], at: [0.2, 3.2, 21], fov: 52 }), hour: 0.1 }, // numbers
  { at: go(0, [-0.6, 1.8, 17.2], [2.6, 3.6, -8], 0.3, 48, { eye: [0, 2, 18], at: [0.6, 3.4, -4], fov: 60 }), hour: 0.22 }, // core
  { at: go(0, [-1.6, 1.8, 11], [6.4, 4.2, -3], 0.36, 46, { eye: [-1, 2.2, 14], at: [5, 3.6, -3], fov: 58 }), hour: 0.4 }, // A
  { at: go(1, [1.4, 2.0, 13], [-7.2, 3.8, -4], -0.34, 44, { eye: [1, 2.6, 15], at: [-6.4, 3, -4], fov: 58 }), hour: 1 }, // B
  { at: go(2, [-1.5, 1.9, 13], [6.6, 3.7, 1], 0.36, 46, { eye: [-1.4, 2.4, 15], at: [6, 3.2, 1], fov: 58 }), hour: 1.75 }, // C
  { at: go(3, [1.0, 2.5, 13.5], [8.2, 0.7, -1], 0.36, 44, { eye: [-0.6, 3.6, 15], at: [6, 0.6, 0], fov: 56 }), hour: 2 }, // D
  { at: go(4, [1.5, 1.8, 11.5], [-6.6, 1.5, -1.5], -0.34, 44, { eye: [1, 2.4, 13], at: [-6, 1.4, -1.5], fov: 56 }), hour: 2 }, // E
  { at: go(5, [-1.6, 1.7, 14], [8.4, 5.6, -4], 0.36, 46, { eye: [-1.4, 2, 17], at: [7.4, 5, -4], fov: 58 }), hour: 2.35 }, // F
  { at: go(6, [1.5, 1.8, 12.5], [-6.8, 4.9, -2], -0.34, 46, { eye: [1, 2.2, 15], at: [-6.4, 4.4, -2], fov: 58 }), hour: 2.85 }, // G
  { at: go(6, [120, 56, -34], [0, -6, 84], 0.0, 54, { eye: [96, 90, -70], at: [0, -20, 90], fov: 62 }), hour: 3 }, // process
  { at: go(6, [-1.2, 2.6, -24], [7, 0.8, -46], 0.36, 44, { eye: [-1, 4, -22], at: [5, 0, -46], fov: 58 }), hour: 3.88 }, // who
  { at: go(6, [3.4, 1.9, -20.5], [-6.6, 4.8, -2], -0.36, 44, { eye: [2.4, 2.4, -24], at: [-6, 4.2, -2], fov: 56 }), hour: 3.95 }, // why
  { at: go(6, [2.2, 5.4, -33], [0, 4.4, 21], 0.36, 42, { eye: [0.6, 6, -38], at: [0, 3.4, 21], fov: 50 }), hour: 4 }, // close
];
const LAST = S.length - 1;

export async function isles(kit: WorldKit): Promise<World> {
  const hour = { value: 0 }, line = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "isles", {
    stops: S.map((q) => q.at),
    far: 1600,
    sway: 0.28,
    decl: `uniform float uHour, uLine; float darkOf() { return max(1.0 - smoothstep(0.2, 1.05, uHour), smoothstep(3.1, 3.9, uHour)); } float isle(vec3 p) { return clamp(floor((32.0 - p.z) / ${STEP}.0), 0.0, 6.0); }`,
    uniforms: { uHour: hour, uLine: line },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 pre = mix(mix(vec3(0.16, 0.24, 0.32), vec3(0.055, 0.12, 0.20), smoothstep(0.0, 0.3, y)), vec3(0.012, 0.03, 0.07), smoothstep(0.2, 0.9, y)) + vec3(0.24, 0.12, 0.06) * exp(-y * 9.0) * to;
      vec3 rise = mix(mix(vec3(1.15, 0.72, 0.46), vec3(0.72, 0.58, 0.56), smoothstep(0.0, 0.2, y)), vec3(0.24, 0.40, 0.56), smoothstep(0.1, 0.7, y)); rise = mix(rise * vec3(0.72, 0.82, 0.98), rise, 0.3 + 0.7 * to);
      vec3 noon = mix(vec3(0.66, 0.78, 0.80), vec3(0.10, 0.34, 0.54), smoothstep(0.0, 0.5, y)) + vec3(0.14, 0.09, 0.03) * to;
      vec3 gold = mix(mix(vec3(1.18, 0.66, 0.28), vec3(0.66, 0.46, 0.42), smoothstep(0.0, 0.2, y)), vec3(0.16, 0.26, 0.40), smoothstep(0.08, 0.7, y)); gold = mix(gold * vec3(0.58, 0.72, 0.96), gold, 0.2 + 0.8 * to);
      vec3 night = mix(vec3(0.10, 0.10, 0.155), vec3(0.012, 0.02, 0.05), smoothstep(0.0, 0.5, y)) + vec3(0.42, 0.15, 0.05) * exp(-y * 8.0) * to;
      vec3 c = uHour < 1.0 ? mix(pre, rise, uHour) : uHour < 2.0 ? mix(rise, noon, uHour - 1.0) : uHour < 3.0 ? mix(noon, gold, uHour - 2.0) : mix(gold, night, uHour - 3.0);
      float k = clouds(d, 0.46, uTime * 0.0016), dk = darkOf(); c = mix(c, c * 1.12 + vec3(0.16, 0.13, 0.11) * (1.0 - dk) + vec3(0.2, 0.08, 0.02) * to * (1.0 - dk), k * 0.75); c += stars(d) * dk * (1.0 - k) * smoothstep(0.05, 0.3, y);
      float s = max(dot(d, uToSun), 0.0); c += vec3(1.0, 0.62, 0.32) * (pow(s, 70.0) * 0.4 + pow(s, 1500.0) * 7.0) * (1.0 - dk); return c; }`,
    ground: [0.10, 0.12, 0.12],
    dresses: {
      earth: {
        colour: 0xffffff, flat: true,
        grain: `{ float k = isle(vWorld); vec2 p = vWorld.xz; float n = fbm(p * 0.16), m = n2(p * 1.9), g = n2(p * 9.0), up = normalize(vNormal).y;
          vec3 moss = mix(vec3(0.045, 0.085, 0.055), vec3(0.10, 0.14, 0.075), n) * (0.7 + 0.5 * m), sand = vec3(0.60, 0.42, 0.25) * (0.86 + 0.16 * sin((p.x * 0.8 + p.y + 3.0 * n) * 4.2) * 0.5 + 0.12 * g), pave = vec3(0.30, 0.275, 0.24) * (0.72 + 0.4 * h2(floor(p / vec2(1.4, 0.9)))) * (1.0 - 0.45 * joint(p / vec2(1.4, 0.9), 0.03)), shingle = vec3(0.50, 0.47, 0.40) * (0.62 + 0.5 * h2(floor(p * 7.0)));
          vec3 snow = vec3(0.80, 0.85, 0.90) * (0.88 + 0.12 * m), meadow = mix(vec3(0.115, 0.19, 0.05), vec3(0.30, 0.31, 0.10), n) * (0.72 + 0.35 * m + 0.25 * g), fallg = mix(vec3(0.30, 0.20, 0.06), vec3(0.42, 0.24, 0.07), n) * (0.72 + 0.35 * m + 0.3 * g);
          vec3 c = k < 0.5 ? moss : k < 1.5 ? sand : k < 2.5 ? pave : k < 3.5 ? shingle : k < 4.5 ? snow : k < 5.5 ? meadow : fallg;
          vec3 stone = vec3(0.30, 0.26, 0.22) * (0.6 + 0.6 * n2(vec2(p.x + p.y, vWorld.y * 3.0) * 1.3)); c = mix(c, k > 3.5 && k < 4.5 ? mix(stone, snow, 0.35) : stone, smoothstep(0.84, 0.66, up)); c = mix(c, vec3(0.20, 0.17, 0.13) * (0.8 + 0.4 * m), smoothstep(0.35, -0.1, vWorld.y) * (k > 0.5 && k < 1.5 ? 0.35 : 0.8)); diffuseColor.rgb = c; }`,
      },
      stone: { colour: 0x9a8d79, rough: 0.8, grain: "{ float k = isle(vWorld); vec3 t = k < 0.5 ? vec3(0.30, 0.31, 0.28) : k < 1.5 ? vec3(0.56, 0.40, 0.27) : k < 2.5 ? vec3(0.33, 0.30, 0.27) : k < 3.5 ? vec3(0.62, 0.58, 0.49) : k < 4.5 ? vec3(0.50, 0.53, 0.56) : k < 5.5 ? vec3(0.52, 0.48, 0.38) : vec3(0.50, 0.38, 0.25); diffuseColor.rgb = t * (0.66 + 0.42 * n2(vMetre * 2.3 + vOwn.xz) + 0.16 * n2(vMetre * 15.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.86, 0.9), step(3.5, k) * step(k, 4.5) * smoothstep(0.55, 0.8, normalize(vNormal).y) * 0.8); }" },
      slab: { colour: 0x9d907b, rough: 0.6, shine: 0.25, grain: "diffuseColor.rgb *= 0.62 + 0.45 * n2(vWorld.xz * 1.7) + 0.16 * n2(vWorld.xz * 13.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.82, 0.86), step(3.5, isle(vWorld)) * step(isle(vWorld), 4.5) * 0.6 * n2(vWorld.xz * 1.1));" },
      inlay: { colour: 0xb4622c, rough: 0.3, metal: 0.6, shine: 0.8, glow: "{ float lit = smoothstep(-0.2, 0.2, uLine - isle(vWorld)); own = vec3(3.4, 0.95, 0.26) * lit * mix(0.35, 1.0, darkOf()) * (0.82 + 0.18 * sin(uTime * 1.6 - vWorld.y * 1.4 + vWorld.z)); }" },
      bark: { colour: 0x4d3d30, grain: "diffuseColor.rgb *= 0.55 + 0.6 * n2(vMetre * vec2(30.0, 3.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.075, 0.07), step(isle(vWorld), 0.5) * 0.75);" },
      bud: { colour: 0xffe2b0, glow: "{ float r = h2(floor(vWorld.xz * 1.6) + floor(vWorld.y * 1.6)); own = mix(vec3(0.45, 2.1, 1.65), vec3(3.2, 1.5, 0.5), step(0.62, r)) * (0.55 + 0.45 * sin(uTime * (0.7 + r) + r * 40.0)) * mix(0.45, 1.0, darkOf()) * (1.0 + 1.4 * smoothstep(0.7, 1.0, sin(vWorld.y * 1.3 - uTime * 1.1))); }" },
      wood: { colour: 0x86603c, grain: "diffuseColor.rgb *= 0.55 + 0.55 * n2(vMetre * vec2(36.0, 2.4));" }, bench: { colour: 0x7a4f2c, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(36.0, 2.4));" }, log: { colour: 0x5c4531, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(24.0, 3.0));" },
      cloth: { colour: 0xe6d8bd, sides: true, thin: 0.5, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.21, 0.08), step(abs(vMetre.x - 4.1), 0.32)) * (0.86 + 0.16 * n2(vMetre * vec2(30.0, 6.0)));" }, rope: { colour: 0x4b3f31 },
      iron: { colour: 0x5a4a3c, rough: 0.42, metal: 0.55, shine: 0.7, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.17, 0.07), smoothstep(0.45, 0.75, fbm(vMetre * 1.7 + vOwn.xz))) * (0.75 + 0.35 * n2(vMetre * 9.0));" }, brass: { colour: 0xc08f45, rough: 0.24, metal: 0.9, shine: 1.1 }, steel: { colour: 0x2f4a42, rough: 0.45, shine: 0.5, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vWorld.xy * 2.0);" },
      pane: { colour: 0x99b0a8, rough: 0.12, shine: 1.2, sides: true, grain: "diffuseColor.rgb *= 0.5 + 0.35 * h2(floor(vWorld.xy / vec2(0.7, 0.6)));", glow: "own = vec3(1.7, 0.95, 0.38) * darkOf() * step(0.4, h2(floor(vWorld.xy / vec2(0.7, 0.6)) + 3.0));" },
      hull: { colour: 0x2f5f63, rough: 0.5, shine: 0.45, sides: true, grain: "{ float r = h1(floor(vOwn.x * 0.31 + vOwn.z * 0.17) + 2.0); diffuseColor.rgb = (r < 0.35 ? vec3(0.055, 0.22, 0.24) : r < 0.7 ? vec3(0.42, 0.13, 0.05) : vec3(0.40, 0.29, 0.12)) * (0.75 + 0.35 * n2(vMetre * vec2(3.0, 9.0))); }" },
      awning: { colour: 0xffffff, sides: true, thin: 0.45, grain: "{ float r = h2(floor(vOwn.xz * 0.6) + 4.0); vec3 c = r < 0.3 ? vec3(0.62, 0.17, 0.06) : r < 0.55 ? vec3(0.70, 0.44, 0.10) : r < 0.8 ? vec3(0.07, 0.29, 0.28) : vec3(0.52, 0.10, 0.12); diffuseColor.rgb = mix(c, vec3(0.80, 0.72, 0.56), step(0.5, fract(vMetre.y / 0.62))) * (0.86 + 0.16 * n2(vMetre * 6.0)); }" },
      goods: { colour: 0xffffff, rough: 0.5, shine: 0.3, grain: "{ float r = h2(floor(vWorld.xz * 2.6) + 1.0); diffuseColor.rgb = r < 0.25 ? vec3(0.72, 0.28, 0.05) : r < 0.5 ? vec3(0.62, 0.09, 0.06) : r < 0.75 ? vec3(0.28, 0.36, 0.08) : vec3(0.78, 0.56, 0.14); }" }, crate: { colour: 0x9a774c, grain: "diffuseColor.rgb *= 0.62 + 0.45 * n2(vMetre * vec2(30.0, 5.0));" },
      lantern: { colour: 0xffd9a0, glow: "own = vec3(3.4, 1.7, 0.6) * mix(0.35, 1.0, darkOf()) * (0.88 + 0.12 * sin(uTime * 7.0 + vOwn.x * 9.0));" },
      tent: { colour: 0xd9c49c, sides: true, thin: 0.35, grain: "diffuseColor.rgb *= 0.84 + 0.2 * n2(vMetre * 2.0);", glow: "own = diffuseColor.rgb * vec3(0.95, 0.52, 0.2) * smoothstep(2.6, 0.4, vWorld.y) * (0.55 + 0.45 * darkOf());" }, canvasin: { colour: 0xd9c49c, sides: true, glow: "own = vec3(0.85, 0.45, 0.17) * smoothstep(2.8, 0.2, vWorld.y);" },
      ember: { colour: 0xff7a2a, glow: "own = vec3(5.0, 1.5, 0.3) * (0.7 + 0.5 * n2(vWorld.xz * 9.0 + uTime * 2.0));" },
      plaster: { colour: 0xe4dac4, grain: "diffuseColor.rgb *= 0.80 + 0.25 * fbm(vMetre * 0.9);" }, sail: { colour: 0xe9dcc0, sides: true, thin: 0.45, grain: "diffuseColor.rgb *= 0.88 + 0.12 * n2(vMetre * 5.0);" }, roof: { colour: 0x7c3a20, grain: "diffuseColor.rgb *= 0.65 + 0.5 * h2(floor(vMetre * vec2(5.0, 7.0)));" },
      leaf: { colour: 0xb0622a, sides: true, thin: 0.5, grain: "diffuseColor.rgb = mix(vec3(0.36, 0.13, 0.03), vec3(0.62, 0.34, 0.07), vMetre.x) * (0.75 + 0.4 * n2(vWorld.xz * 0.8 + vWorld.y));" },
      pine: { colour: 0x2c4430, sides: true, thin: 0.2, grain: "diffuseColor.rgb = mix(mix(vec3(0.03, 0.065, 0.05), vec3(0.07, 0.12, 0.08), n2(vWorld.xz * 3.0)), vec3(0.78, 0.84, 0.90), smoothstep(0.35, 0.9, vMetre.y + 0.4 * n2(vWorld.xz * 2.0 + vWorld.y)));" },
      rock: { colour: 0x6f6456, grain: "{ float k = isle(vWorld); diffuseColor.rgb = (k > 0.5 && k < 1.5 ? vec3(0.42, 0.25, 0.15) : vec3(0.27, 0.245, 0.215)) * (0.55 + 0.6 * n2(vMetre * 3.0 + vOwn.xz) * (0.6 + 0.7 * n2(vMetre * 13.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.85, 0.9), step(3.5, k) * step(k, 4.5) * smoothstep(0.4, 0.75, normalize(vNormal).y)); }" },
      grass: { colour: 0x7f8f3a, sides: true, thin: 0.45, vert: "varying float vTip;", move: "{ vTip = uv.y; float w = sin(uTime * 1.7 + toWorld[3].x * 0.5 + toWorld[3].z * 0.7) * 0.12 + 0.1 * sin(uTime * 3.1 + toWorld[3].x * 1.9); transformed.x += w * uv.y * uv.y; }", grain: "{ float k = isle(vWorld); vec3 a = k < 0.5 ? vec3(0.03, 0.075, 0.06) : k < 1.5 ? vec3(0.40, 0.29, 0.14) : k < 5.5 ? vec3(0.10, 0.17, 0.04) : vec3(0.28, 0.17, 0.05), b = k < 0.5 ? vec3(0.07, 0.17, 0.13) : k < 1.5 ? vec3(0.66, 0.50, 0.27) : k < 5.5 ? vec3(0.38, 0.42, 0.12) : vec3(0.66, 0.42, 0.13); diffuseColor.rgb = mix(a, b, vMetre.y) * (0.75 + 0.5 * h2(floor(vOwn.xz * 3.0))); }" },
    },
    sun: { dir: [0.4, 0.2, -1], colour: 0xffd9a8, power: 3, reach: 26 },
    fill: { sky: 0x9fb6c4, ground: 0x5a5140, power: 0.8 },
    lamps: 5,
    mirror: { y: -0.7, scale: big ? 0.42 : 0.26 },
    finish: { bloom: 0.42, knee: 1.15 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(29);

  // ---- seven islands and the way through them ----
  const nz = (x: number, z: number) => { const q = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return q - Math.floor(q); };
  const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(nz(i, j), nz(i + 1, j), a), mix(nz(i, j + 1), nz(i + 1, j + 1), a), b); };
  const RISE = [1.5, 2.6, 0.2, 0.1, 4.2, 2.4, 1.8];
  const ground = (x: number, z: number) => {
    const k = clamp(Math.round(-z / STEP), 0, 6), dz = z - at(k), a = Math.atan2(dz, x), edge = 21.5 + 3.4 * Math.sin(a * 3 + k * 2) + 2.2 * Math.sin(a * 5 + k), d = Math.hypot(x, dz * 0.95), off = Math.abs(x), shore = k === 3 ? smooth(3.9, 2.7, off + 0.5 * Math.sin(dz * 0.7)) : smooth(edge + 1.5, edge - 4, d);
    return -2.6 + 2.54 * shore + shore * smooth(4, 15, off) * RISE[k] * (0.25 + 1.2 * vn(x * 0.13 + k * 9, dz * 0.13)) * (k === 2 ? smooth(12, 18, off) : 1);
  };
  T.land("earth", -30, 30, 30, at(6) - 30, ground, 84, 620);
  T.water(1800, 1800, 0, -200, { deep: [0.018, 0.075, 0.085], chop: 0.8, size: 2.6, gain: "mix(0.7, 0.05, darkOf())" });
  T.place("gate", Array.from({ length: 7 }, (_, k) => [0, 0, gateZ(k)]));
  T.place("way", Array.from({ length: 121 }, (_, i) => [0, 0, 66 - i * 4]).filter((q) => q[2] > at(6) - 31), big);
  const sets: { k: number; fine: boolean; show: (v: boolean) => void }[] = [], put = (k: number, part: string, list: number[][], cast = true) => { const m = T.place(part, list.map(([x, y, z, ...r]) => [x, y, z + at(k), ...r]), cast); sets.push({ k, fine: part === "grass" || part === "rock", show: m.show }); return m; }, on = (k: number, x: number, z: number) => ground(x, z + at(k));
  const scatter = (k: number, n: number, near: number, size: () => number, clear: (x: number, z: number) => boolean = () => false) => { const o: number[][] = []; for (let i = 0; i < n * 5 && o.length < n; i++) { const x = (rnd() < 0.5 ? -1 : 1) * mix(near, 23, rnd()), z = (rnd() - 0.5) * 42, y = on(k, x, z); if (y < -0.25 || clear(x, z)) continue; o.push([x, y - 0.03, z, rnd() * 6.3, size()]); } return o; };

  put(0, "lighttree", [[6.2, on(0, 6.2, -2), -2, 0.3, 1.05], [11.5, on(0, 11.5, 3.5), 3.5, 2.1, 0.85], [9.5, on(0, 9.5, -10), -10, 4, 1.1], [-7.5, on(0, -7.5, -6), -6, 1, 0.95], [-12, on(0, -12, 4), 4, 5, 0.8], [4.6, on(0, 4.6, -14), -14, 3.3, 0.8]], big);
  put(1, "ramp", [[-7.4, on(1, -7.4, 4) - 0.1, -1, Math.PI + 0.0]]);
  put(2, "ironhall", [[8.4, 0.0, -1.0, -Math.PI / 2 + 0.0]]); put(2, "ironhall", [[-9.4, 0, -5, Math.PI / 2]]);
  put(3, "jetty", [[5, 0.02, 0, Math.PI / 2], [-5, 0.02, 4, Math.PI / 2], [10.8, 0.02, 0, 0], [-10.8, 0.02, 4, 0]]); put(3, "booth", [[5.4, 0.02, -2.3, 0.1], [8.6, 0.02, -2.0, -0.06], [6.8, 0.02, 2.2, Math.PI], [-4.6, 0.02, 1.8, 0], [-10.8, 0.05, 1.5, Math.PI / 2], [10.8, 0.05, -3.2, -Math.PI / 2]]);
  const boats = T.many("boat", 14 + 5), BOATS = Array.from({ length: 14 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (6.6 + (i % 5) * 2.7 + rnd()), z: at(3) + (i % 2 ? 3 : 8) + (rnd() - 0.5) * 20, r: rnd() * 6.28, o: rnd() * 9 }));
  put(4, "tent", [[-6.6, on(4, -6.6, -4.5), -4.5, 0.55, 1.05], [-11, on(4, -11, 0.5), 0.5, 1.35], [-3.9, on(4, -3.9, -11), -11, 0.2, 0.95], [8, on(4, 8, -6), -6, -0.6]]); put(4, "fire", [[-5.6, on(4, -5.6, 1.4) + 0.03, 1.4]]);
  put(4, "fir", scatter(4, big ? 46 : 26, 7, () => 0.6 + rnd() * 0.6, (x, z) => x < -2 && x > -14 && z > -13 && z < 9));
  put(5, "mill", [[8.6, on(5, 8.6, -4) - 0.1, -4, 0.55, 1.05], [-12, on(5, -12, -9), -9, -0.3, 0.9], [15.5, on(5, 15.5, 7), 7, 0.9, 0.8], [-10, on(5, -10, 11), 11, 0.4, 0.75]]);
  const sails = T.many("sails", 4), MILLS = [[8.6, -4, 0.55, 1.05], [-12, -9, -0.3, 0.9], [15.5, 7, 0.9, 0.8], [-10, 11, 0.4, 0.75]];
  put(6, "twins", [[-7, on(6, -7, -2) - 0.1, -2, 0.4, 1.05]]); put(6, "bench", [[-4.2, on(6, -4.2, 2.4), 2.4, 0.5], [3.6, 0.0, -21, 0.2]]);
  [0, 1, 4, 5, 6].forEach((k) => put(k, "rock", scatter(k, 22, 4.5, () => 0.25 + rnd() ** 3 * 1.5)));
  // Grass by the blade, in tufts.
  { const g = new PlaneGeometry(0.09, 1, 1, 3).translate(0, 0.5, 0), p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - 0.85 * p.getY(i))); T.parts.set("grass", [{ geometry: g, material: "grass" }]);
    ([[0, 900], [1, 260], [5, 2600], [6, 2200]] as const).forEach(([k, n]) => put(k, "grass", scatter(k, big ? n : n >> 1, 2.9, () => 0.4 + rnd() * 0.5), false)); }
  const gears = [T.many("gear_a", 3), T.many("gear_b", 4), T.many("gear_c", 4)];
  const WHEELS: { g: number; i: number; y: number; z: number; x: number; v: number }[] = [
    { g: 0, i: 0, x: 8.0, y: 3.3, z: 1.6, v: 1 }, { g: 1, i: 0, x: 8.0, y: 5.6, z: -1.85, v: -1.82 }, { g: 1, i: 1, x: 8.0, y: 1.5, z: -1.95, v: -1.82 }, { g: 2, i: 0, x: 8.0, y: 3.45, z: -3.3, v: 3.3 }, { g: 0, i: 1, x: 9.6, y: 4.1, z: -4.4, v: -1 }, { g: 2, i: 1, x: 8.0, y: 6.3, z: 3.35, v: -3.3 },
    { g: 0, i: 2, x: -9.4, y: 3.3, z: -5, v: 1 }, { g: 1, i: 2, x: -9.4, y: 5.6, z: -8.45, v: -1.82 }, { g: 1, i: 3, x: -9.4, y: 1.5, z: -8.55, v: -1.82 }, { g: 2, i: 2, x: -9.4, y: 1.35, z: -2.2, v: -3.3 }, { g: 2, i: 3, x: -9.4, y: 6.3, z: -3.2, v: -3.3 }];
  const glider = T.one("glider"); glider.rotation.order = "YXZ";
  const motes = T.motes({ count: big ? 420 : 160, box: [26, 12, 26], size: 0.045, colour: [1, 0.86, 0.6], drift: [0.25, 0.08, 0.1], wander: 0.8, gain: 0.6 });
  const snow = T.motes({ count: big ? 700 : 260, box: [24, 14, 24], size: 0.05, colour: [0.95, 0.97, 1], drift: [0.35, -0.75, 0.15], wander: 0.5, gain: 0, solid: true });
  const birds = T.flock({ count: 24, at: [10, 24, at(3)], round: 40, size: 0.55, colour: [0.9, 0.88, 0.84] });

  let now = 0, turn = 0, rush = 0, gust = 0, flare = 0;
  const things: Thing[] = [
    { at: new Vector3(6.2, 4.4, -2), r: 3, hover: 0, on: () => now < 3.7, act: () => { flare = 1; } },
    { at: new Vector3(7.8, 3.6, at(2) + 0.5), r: 3, hover: 0, on: () => now > 4.4 && now < 5.7, act: () => { rush = 1; } },
    { at: new Vector3(8.4, 7.2, at(5) - 3), r: 4.4, hover: 0, on: () => now > 7.4 && now < 8.7, act: () => { gust = 1; } },
  ];
  const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), one = new Vector3(1, 1, 1), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), Y = new Vector3(0, 1, 0), dir = new Vector3();
  const HOURS = S.map((q) => q.hour);

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, numbers: 1, core: 2, "offer-A": [2.95, 3.05], "offer-B": [3.93, 4.12], "offer-C": [4.95, 5.05], "offer-D": [5.95, 6.05], "offer-E": [6.95, 7.05], "offer-F": [7.95, 8.05], "offer-G": [8.95, 9.05], process: [9.95, 10.05], who: 11, why: 12, close: 13 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, hr = along(HOURS, s), dark = Math.max(1 - smooth(0.2, 1.05, hr), smooth(3.1, 3.9, hr)), rise = during(0.5, 1, 1.1, 1.8, hr), noon = during(1.2, 2, 2.2, 2.9, hr), gold = during(2.2, 2.95, 3.1, 3.8, hr), late = smooth(3.1, 3.9, hr), cold = during(6.5, 6.9, 7.1, 7.5, s);
      hour.value = hr; line.value = s > 9.5 ? 7 : Math.max(0.5, s - 2.4);
      if (!f.probe) { rush = Math.max(0, rush - f.dt * 0.5); gust = Math.max(0, gust - f.dt * 0.35); flare = Math.max(0, flare - f.dt * 0.6); turn += f.dt * (0.16 + rush * 0.9 + things[1].hover * 0.2); }

      const over = during(9.25, 9.9, 10.1, 10.75, s);
      T.ride(f, { side: 0.94, foot: 0.9, near: mix(1.6, 14, over), far: mix(mix(8.5, 26, smooth(12.3, 13, s)), 80, over), colour: [mix(mix(0.012, 0.10, rise), 0.80, Math.max(noon, gold * 0.95, smooth(0.5, 0.8, hr) * (1 - late))), mix(mix(0.022, 0.09, rise), 0.755, Math.max(noon, gold * 0.95, smooth(0.5, 0.8, hr) * (1 - late))), mix(mix(0.030, 0.09, rise), 0.66, Math.max(noon, gold * 0.95, smooth(0.5, 0.8, hr) * (1 - late)))], left: [0.37, 0.64], right: [0.38, 0.64], low: [0.2, 0.36] }, (m) => {
        // Through the gates, never through their stones.
        if (s < 9.4) for (let k = 0; k < 7; k++) { const w = smooth(8, 2, Math.abs(m.eye.z - gateZ(k))); m.eye.x = mix(m.eye.x, m.eye.x * 0.12, w); m.eye.y = mix(m.eye.y, 2.1, w); }
      });
      const e = m2(T.camera.position.z);
      const high = over > 0.35, seen = (q: { k: number; fine: boolean }) => (high ? !q.fine : (s > 9.3 && s < 10.7 && !q.fine) || (q.k >= e - 1 && q.k <= e + 2));
      for (const q of sets) q.show(seen(q));
      sun.shadow.autoUpdate = !high; // from up there no shadow is a pixel wide

      // ---- what moves ----
      for (const w of WHEELS) { const a = turn * w.v + (w.v < 0 ? 0.08 : 0); M.compose(P.set(w.x, w.y, at(2) + w.z), Q.setFromAxisAngle(Y, Math.PI / 2).multiply(Q2.setFromAxisAngle(Z, a)), one); gears[w.g].set(w.i, M); }
      const wind = t * 0.42 + gust * 2.2;
      MILLS.forEach(([x, z, r, k], i) => { const y = on(5, x, z) - 0.1; Q.setFromAxisAngle(Y, r); P.set(0, 7.05 * k, 2.35 * k).applyQuaternion(Q).add(dir.set(x, y, z + at(5))); Q.multiply(Q2.setFromAxisAngle(Z, -wind * (1 + i * 0.13) - i)); sails.set(i, M.compose(P, Q, dir.setScalar(k))); });
      BOATS.forEach((b, i) => { Q.setFromAxisAngle(Y, b.r + 0.12 * Math.sin(t * 0.23 + b.o)).multiply(Q2.setFromAxisAngle(Z, 0.035 * Math.sin(t * 0.8 + b.o))); boats.set(i, M.compose(P.set(b.x + 0.5 * Math.sin(t * 0.13 + b.o), -0.66 + 0.04 * Math.sin(t * 0.9 + b.o), b.z + 0.5 * Math.cos(t * 0.11 + b.o)), Q, one)); });
      // Five boats come in to the last landing, one for each kind of client.
      const come = smooth(10.1, 11.1, s);
      for (let i = 0; i < 5; i++) { const x = 2.6 + i * 3.7 - (i % 2) * 0.6, z = at(6) - 36 - (i * 7) % 11 - (1 - come) * (46 + i * 9); Q.setFromAxisAngle(Y, Math.PI - 0.28 + i * 0.13).multiply(Q2.setFromAxisAngle(Z, 0.04 * Math.sin(t * 0.8 + i * 2))); boats.set(14 + i, M.compose(P.set(x, -0.66 + 0.05 * Math.sin(t * 0.9 + i), z), Q, one)); }
      // The glider: down its ramp and off, out over the sea.
      const fly = smooth(3.55, 5.05, s), run = clamp(fly / 0.42), air2 = clamp((fly - 0.42) / 0.58), gy = on(1, -7.4, 4) - 0.1;
      const zr = 7.2 - run * 15, hr2 = 0.5 + 3.4 * Math.pow(clamp((8 - zr) / 16), 1.6); // it climbs the trestle away from the path's end
      glider.position.set(-7.4 - 5 * air2 * air2, gy + hr2 + 0.1 + 9 * air2 + 0.12 * Math.sin(t * 1.1) * air2, at(1) - 1 + zr - air2 * 46); glider.rotation.set(0.1 + 0.16 * run - 0.12 * air2, 0.16 * air2, 0.14 * air2 * Math.sin(t * 0.5)); glider.visible = s > 2.6 && s < 6.4;

      // ---- the light ----
      const az = mix(-0.35, 0.5, smooth(0.9, 3, hr)), el = mix(0.10, 0.62, during(0.7, 1.9, 2.1, 2.95, hr)) * (1 - late) + 0.05 * late;
      air.sun.value.set(Math.sin(az * 2.4), el, -Math.cos(az * 2.4) * mix(1, -1, smooth(3.0, 3.35, hr))).normalize();
      if (dark > 0.6 && hr < 1) air.sun.value.set(0.35, 0.16, -1).normalize();
      sun.color.setRGB(mix(1, 0.60, dark), mix(mix(0.66, 0.94, noon), 0.72, dark), mix(mix(0.40, 0.80, noon), 0.95, dark)); sun.intensity = 0.7 * dark + 3.0 * rise + 4.0 * noon * (1 - 0.35 * cold) + 3.6 * gold;
      fill.color.setRGB(mix(0.72, 0.36, dark), mix(0.80, 0.52, dark), mix(0.86, 0.66, dark)); fill.groundColor.setRGB(0.34 - 0.2 * dark, 0.29 - 0.15 * dark, 0.22 - 0.08 * dark); fill.intensity = mix(1.05, 0.62, dark);
      air.body.value.set(mix(mix(0.0075, 0.0048, noon), 0.0011, over), 0.03, -0.7, 16);
      air.colour.value.setRGB(0.075 * dark + 0.42 * rise + 0.52 * noon + 0.40 * gold, 0.115 * dark + 0.40 * rise + 0.64 * noon + 0.42 * gold, 0.155 * dark + 0.43 * rise + 0.68 * noon + 0.46 * gold);
      air.glow.value.setRGB(0.20 * dark + 0.98 * rise + 0.92 * noon + 1.0 * gold, 0.155 * dark + 0.66 * rise + 0.90 * noon + 0.60 * gold, 0.135 * dark + 0.45 * rise + 0.82 * noon + 0.30 * gold);
      look.exposure = 1; look.contrast = 0.33; look.saturation = 1.08; look.vignette = 0.24 * dark;
      const pale = Math.max(noon, gold * 0.95, smooth(0.5, 0.8, hr) * (1 - late)); look.veilColour.setRGB(mix(0.008, 0.82, pale), mix(0.014, 0.775, pale), mix(0.019, 0.68, pale));
      motes.gain.value = 0.5 * dark + 0.12; snow.gain.value = smooth(6.35, 6.75, s) * (1 - smooth(7.35, 7.7, s)) * 0.9; snow.mesh.visible = snow.gain.value > 0.01;
      birds.mesh.visible = s > 4.5 && s < 10.8;
      const F = (1 + flare * 1.6 + things[0].hover * 0.4) * dark; T.lamp(0, 6, 4.4, -2, 0.9 * F, 2.5 * F, 2.0 * F, 0.05); T.lamp(1, -7.5, 4, -6, 0.6 * F, 1.7 * F, 1.4 * F, 0.06);
      const fire = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3); T.lamp(2, -5.6, on(4, -5.6, 1.4) + 0.8, at(4) + 1.4, 3.6 * fire, 1.7 * fire, 0.55 * fire, 0.12);
      const lit = dark * smooth(9, 12, s); T.lamp(3, 0, 3.4, gateZ(6) - 1, 3 * lit, 1.3 * lit, 0.5 * lit, 0.05); T.lamp(4, -4, 1.6, at(6) + 1, 2.4 * lit, 1.3 * lit, 0.5 * lit, 0.09);
      if (high) for (const q of sets) q.show(false);
      T.reflect();
      if (high) for (const q of sets) q.show(seen(q));
    },
    dispose: () => T.dispose(),
  };
}
/** Which island this is. */
const m2 = (z: number) => clamp(Math.round(-z / STEP), 0, 6);
