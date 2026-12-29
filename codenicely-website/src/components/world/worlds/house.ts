/**
 * "The human engine" (/careers).
 *
 * A house of workshops cut open at the front, on a blue evening. Rooms light up as
 * they are spoken of, and through the middle runs a lift of trays that never
 * stops, carrying what one room has made to the next. Each open role is a room of
 * its own: the work is on the desk, the lamp is on, and the chair is empty.
 *
 * Metres. Rooms are 6 wide and 3.5 high; bay b stands at x = 6 (b - 2), the cut is
 * z = 0, the back wall z = -7. Every room has its own lamp, worked out in the
 * materials (`roomLight`). Parts: tools/worlds/house.py. An invented house, not
 * the company's office; that is shown in photographs on the same page.
 */
import { Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const S = [
  view([-13, 3.0, 31], [1.5, 4.9, -2], 0.33, { fov: 40, tall: { eye: [-6, 4, 38], at: [0, 5.4, 0], fov: 46 } }), // arrival
  view([0, 6.6, 39], [0, 4.7, 0], 0, { fov: 44, tall: { eye: [3, 6, 38], at: [0, 5.4, 0], fov: 46 } }), // why
  view([2.6, 5.4, 9.2], [0, 5.35, -2.4], -0.32, { fov: 48, tall: { eye: [1.6, 5.6, 15], at: [0, 5.6, -2], fov: 48 } }), // values
  view([-4.4, 1.3, 14], [2.4, 2.8, -2], 0.3, { fov: 48, tall: { eye: [-4, 1.8, 19], at: [0, 3.6, -1], fov: 50 } }), // roles
  view([-4.0, 1.8, 6.4], [-5.9, 1.35, -4], -0.32, { fov: 44, tall: { eye: [-5, 2.1, 9.4], at: [-5.9, 1.5, -3], fov: 50 } }), // developer
  view([4.2, 1.85, 6.4], [6.3, 1.35, -4], 0.32, { fov: 44, tall: { eye: [5, 2.1, 9.4], at: [6, 1.5, -3], fov: 50 } }), // designer
  view([7.9, 5.35, 6.4], [6.0, 4.85, -4], -0.32, { fov: 44, tall: { eye: [7, 5.7, 9.4], at: [6, 5.0, -3], fov: 50 } }), // success
  view([-7.8, 5.35, 6.4], [-5.8, 4.9, -4], 0.32, { fov: 44, tall: { eye: [-7, 5.7, 9.4], at: [-6, 5.0, -3], fov: 50 } }), // AI
  view([-4.0, 8.85, 6.4], [-5.9, 8.5, -4], -0.32, { fov: 44, tall: { eye: [-5, 9.2, 9.4], at: [-5.9, 8.6, -3], fov: 50 } }), // project
  view([9.4, 8.9, 7.4], [12.4, 8.35, -3], 0.32, { fov: 46, tall: { eye: [11, 9.4, 11], at: [12, 8.5, -3], fov: 52 } }), // office
  view([15, 2.2, 29], [-1.5, 5.0, -2], 0.33, { fov: 40, tall: { eye: [7, 3.4, 38], at: [0, 5.2, 0], fov: 46 } }), // close
];
const LAST = S.length - 1;
/** When each room's lamp comes on: bay, storey, stop. */
const ON: [number, number, number][] = [[0, 0, -1], [1, 0, 3.4], [2, 0, -1], [3, 0, 4.4], [4, 0, 0.7], [0, 1, 0.5], [1, 1, 6.4], [2, 1, -1], [3, 1, 5.4], [4, 1, -1], [0, 2, -1], [1, 2, 7.4], [2, 2, -1], [3, 2, -1], [4, 2, 8.4]];

export async function house(kit: WorldKit): Promise<World> {
  const rooms = { value: new Array<number>(15).fill(0) }, big = kit.tier === 2;
  const roomy = "own += diffuseColor.rgb * roomLight(vWorld, inverseTransformDirection(normal, viewMatrix));";
  const T = await createSet(kit, "house", {
    stops: S,
    far: 500,
    sway: 0.2,
    decl: /* glsl */ `uniform float uRoom[15];
      vec3 roomLight(vec3 p, vec3 n) { float b = floor((p.x + 15.0) / 6.0), f = floor((p.y + 0.03) / 3.5); if (b < 0.0 || b > 4.0 || f < 0.0 || f > 2.0 || p.z > 0.12 || p.z < -7.2) return vec3(0.0);
        vec3 l = vec3(b * 6.0 - 12.0, f * 3.5 + 2.15, -3.1) - p; float d = dot(l, l), on = uRoom[int(f * 5.0 + b + 0.5)]; float face = max(dot(n, normalize(l)), 0.0); return vec3(1.0, 0.64, 0.33) * on * (0.10 + face * 1.55 / (1.0 + 0.16 * d)); }`,
    uniforms: { uRoom: rooms },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(-0.7, 0.0, -1.0))), 0.0);
      vec3 c = mix(mix(vec3(0.088, 0.118, 0.172), vec3(0.038, 0.076, 0.142), smoothstep(0.0, 0.28, y)), vec3(0.012, 0.03, 0.075), smoothstep(0.2, 0.85, y)) + vec3(0.42, 0.17, 0.07) * exp(-y * 9.0) * to; float k = clouds(d, 0.5, uTime * 0.0012); c = mix(c, c * 0.8 + vec3(0.05, 0.045, 0.05) + vec3(0.16, 0.06, 0.02) * to * exp(-y * 4.0), k * 0.7); c += stars(d) * (1.0 - k) * smoothstep(0.08, 0.35, y) * 0.8;
      float a = atan(d.x, -d.z) * 24.0; for (int i = 0; i < 2; i++) { float s = float(i), q = a * (1.0 + 0.7 * s) + 7.3 * s, id = floor(q), h = (0.035 + 0.085 * h1(id + 3.0) * (0.4 + 0.6 * h1(floor(q * 0.2)))) * (1.0 - 0.45 * s); if (d.y < h) { c = mix(vec3(0.075, 0.095, 0.13), vec3(0.03, 0.042, 0.06), s); vec2 w = vec2(fract(q) * 6.0, d.y * 220.0); c += vec3(1.0, 0.6, 0.28) * step(0.72, h2(floor(w) + id * 7.0)) * step(0.3, fract(w.x)) * step(0.35, fract(w.y)) * 0.42 * step(0.003, d.y); } } return c; }`,
    ground: [0.05, 0.055, 0.06],
    dresses: {
      street: { colour: 0x4a453d, rough: 0.7, shine: 0.25, grain: "{ vec2 p = vWorld.xz, q = p / vec2(0.62, 0.62); q.x += 0.5 * floor(mod(q.y, 2.0)); diffuseColor.rgb = vec3(0.125, 0.115, 0.105) * (0.62 + 0.6 * h2(floor(q))) * (0.85 + 0.3 * n2(p * 2.6)); diffuseColor.rgb *= 1.0 - 0.6 * joint(q, 0.03); }", glow: "{ float s = 0.0; for (int b = 0; b < 5; b++) { vec2 q = vWorld.xz - vec2(float(b) * 6.0 - 12.0, 0.4); float w = uRoom[b] + 0.5 * uRoom[b + 5]; s += w * exp(-abs(q.x) * 0.36 - max(q.y, 0.0) * 0.24); } own = diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * s * 1.5 * step(0.0, vWorld.z); }" },
      wall: { colour: 0xffffff, flat: true, sides: true, grain: "{ float b = floor((vWorld.x + 15.0) / 6.0), f = floor(vWorld.y / 3.5), k = mod(b * 2.0 + f * 3.0, 5.0); vec3 c = b == 2.0 ? vec3(0.46, 0.40, 0.31) : k < 0.5 ? vec3(0.50, 0.33, 0.12) : k < 1.5 ? vec3(0.10, 0.20, 0.17) : k < 2.5 ? vec3(0.42, 0.155, 0.085) : k < 3.5 ? vec3(0.50, 0.44, 0.34) : vec3(0.14, 0.20, 0.25); if (normalize(vNormal).y < -2.0) c = vec3(0.5); float up = fract((vWorld.y + 0.001) / 3.5) * 3.5; c = up > 3.14 ? vec3(0.46, 0.41, 0.33) : c; diffuseColor.rgb = c * (0.86 + 0.2 * fbm(vMetre * 0.9)); }", glow: roomy },
      boards: { colour: 0x8a6038, rough: 0.5, shine: 0.3, grain: "{ float r = floor(vWorld.x / 0.16); diffuseColor.rgb = vec3(0.30, 0.175, 0.085) * (0.65 + 0.5 * h1(r + 80.0)) * (0.75 + 0.4 * n2(vec2(vWorld.x * 40.0, vWorld.z * 1.6))); diffuseColor.rgb *= 1.0 - 0.6 * step(fract(vWorld.x / 0.16), 0.05); }", glow: roomy },
      cut: { colour: 0xa8482a, rough: 0.75, flat: true, grain: "diffuseColor.rgb *= 0.86 + 0.2 * n2(vWorld.xy * 6.0);", glow: "own = diffuseColor.rgb * 0.06;" },
      frame: { colour: 0x2a2723, glow: roomy }, oak: { colour: 0x9a6b3e, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.62 + 0.5 * n2(vMetre * vec2(34.0, 2.4));", glow: roomy }, wood: { colour: 0x6b4c33, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(26.0, 3.0));", glow: roomy },
      dark: { colour: 0x1f1f1f, rough: 0.4, shine: 0.5, glow: roomy }, steel: { colour: 0x4a5552, rough: 0.4, metal: 0.3, shine: 0.6, glow: roomy }, brass: { colour: 0xc49349, rough: 0.28, metal: 0.8, shine: 1, glow: `${roomy} own *= 0.6;` }, rubber: { colour: 0x191715, glow: roomy }, white: { colour: 0xe6dfd2, rough: 0.4, shine: 0.35, glow: roomy }, ember: { colour: 0xc24a22, rough: 0.45, shine: 0.4, glow: roomy },
      screen: { colour: 0x0e1717, rough: 0.2, shine: 0.7, glow: "{ vec2 p = vec2(vMetre.x, vMetre.y); if (p.x < 0.0) p += 4.0; float row = floor(p.y * 42.0 + 0.001), r = h2(vec2(row, floor(vOwn.x))); float x = fract(p.x * 1.6), l = step(0.32, fract(p.y * 42.0)) * step(0.08 + 0.12 * floor(r * 3.0), x) * step(x, 0.35 + 0.5 * h1(row + 4.0)); own = vec3(0.05, 0.085, 0.08) + mix(vec3(1.0, 0.52, 0.2), vec3(0.42, 0.95, 0.78), step(0.55, r)) * l * 0.62; }" },
      shade: { colour: 0xb94a24, sides: true, rough: 0.5, glow: `${roomy} own += diffuseColor.rgb * 0.25;` }, bulb: { colour: 0xffe3b6, glow: "own = vec3(4.2, 2.3, 0.95) * (vWorld.z > 0.5 ? 1.0 : 0.12 + 1.1 * uRoom[int(clamp(floor(vWorld.y / 3.5), 0.0, 2.0) * 5.0 + clamp(floor((vWorld.x + 15.0) / 6.0), 0.0, 4.0) + 0.5)]);" },
      paper: { colour: 0xefe5d0, sides: true, grain: "{ vec2 p = vMetre * 9.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.22, 0.10), 0.55 * step(fract(p.y), 0.05) * step(0.3, h1(floor(p.y) + 5.0))); }", glow: roomy }, cloth: { colour: 0x2f5a4d, rough: 0.85, sides: true, grain: "{ float r = h2(floor(vOwn.xz * 0.5) + floor(vOwn.y)); diffuseColor.rgb = (r < 0.4 ? vec3(0.055, 0.16, 0.125) : r < 0.72 ? vec3(0.42, 0.125, 0.05) : vec3(0.42, 0.29, 0.12)) * (0.85 + 0.2 * n2(vMetre * 60.0)); }", glow: roomy },
      leaf: { colour: 0x3f6a3c, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(vec3(0.045, 0.12, 0.05), vec3(0.13, 0.24, 0.08), n2(vOwn.xz * 3.0 + vMetre * 2.0));", glow: roomy }, pot: { colour: 0xb3603a, rough: 0.7, glow: roomy },
      books: { colour: 0xffffff, rough: 0.7, grain: "{ float r = h2(floor(vMetre * vec2(1.0, 1.0)) + floor(vWorld.xz * vec2(24.0, 24.0))); diffuseColor.rgb = r < 0.22 ? vec3(0.42, 0.12, 0.05) : r < 0.42 ? vec3(0.06, 0.17, 0.14) : r < 0.6 ? vec3(0.46, 0.31, 0.10) : r < 0.8 ? vec3(0.55, 0.49, 0.38) : vec3(0.09, 0.13, 0.19); }", glow: roomy },
      led: { colour: 0x20302a, glow: "{ float r = h2(floor(vec2(vWorld.x * 30.0, vWorld.y * 7.2))); own = mix(vec3(1.9, 0.6, 0.15), vec3(0.3, 1.5, 1.0), step(0.5, r)) * step(0.3, fract(r * 9.0 + uTime * (0.3 + r))); }" },
      map: { colour: 0xe0d2b4, rough: 0.8, grain: "{ vec2 p = vMetre * vec2(1.0, 1.0); float l = fbm(p * 1.7 + 4.0); diffuseColor.rgb = l > 0.52 ? vec3(0.56, 0.42, 0.22) : vec3(0.14, 0.26, 0.26); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.72, 0.55), smoothstep(0.02, 0.0, abs(l - 0.52))); vec2 g = floor(p * 4.5), f = fract(p * 4.5) - 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.17, 0.05), step(0.80, h2(g + 9.0)) * step(length(f), 0.16)); }", glow: roomy },
      cards: { colour: 0xffffff, grain: "{ float r = h2(floor(vWorld.xy * vec2(1.25, 3.4)) + 3.0); vec3 c = r < 0.35 ? vec3(0.72, 0.60, 0.36) : r < 0.6 ? vec3(0.62, 0.24, 0.11) : r < 0.8 ? vec3(0.24, 0.40, 0.33) : vec3(0.70, 0.66, 0.56); float y = fract(vMetre.y * 18.0); diffuseColor.rgb = mix(c, c * 0.45, step(y, 0.28) * step(fract(vMetre.x * 1.9), 0.72) * 0.6); }", glow: roomy },
      tile: { colour: 0x5a5148, rough: 0.8, grain: "diffuseColor.rgb *= (0.7 + 0.4 * h2(floor(vMetre / 0.4))) * (1.0 - 0.5 * joint(vMetre / 0.4, 0.03));", glow: roomy }, brick: { colour: 0x7a4633, rough: 0.85, grain: "{ vec4 q = vec4(0.0); vec2 p = vec2(vWorld.x + vWorld.z, vWorld.y) / vec2(0.24, 0.08); p.x += 0.5 * mod(floor(p.y), 2.0); diffuseColor.rgb = vec3(0.21, 0.095, 0.06) * (0.65 + 0.55 * h2(floor(p))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.18, 0.155), joint(p, 0.06)); }" }, glass: { colour: 0xcfe0da, glass: 0.15 },
    },
    sun: { dir: [-0.5, 0.75, 0.62], colour: 0x9fb8dc, power: 1.0, reach: 24 },
    fill: { sky: 0x5a708c, ground: 0x4a3a2c, power: 0.55 },
    lamps: 3,
    finish: { bloom: 0.5, knee: 1.05 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(12);
  const X = (b: number) => (b - 2) * 6, F = (f: number) => f * 3.5;
  type P5 = [number, number, number, number, number?, number?, number?]; // bay, storey, dx, dz, turn, size, up
  const put = (part: string, l: P5[], cast = true) => T.place(part, l.map(([b, f, x, z, ry = 0, k = 1, up = 0]) => [X(b) + x, F(f) + up, z, ry, k]), cast);
  T.land("street", -90, 90, -70, 60, () => -0.5, 4, 4);
  const cells = ON.filter(([b, f]) => b !== 2 && !(b === 4 && f === 2)).map(([b, f]) => [b, f] as const);
  put("room", cells.map(([b, f]) => [b, f, 0, 0])); T.place("hall", [0, 1, 2].map((f) => [0, F(f), 0])); T.place("plinth", [0, 1, 2, 3, 4].map((b) => [X(b), -0.56, -3.5]));
  T.place("roof", [[X(0), 10.5, 0], [X(1), 10.5, 0], [X(3), 10.5, 0], [X(4), 7, 0]]); T.place("rail", [[X(4), 7, 0], [X(4), 7, -6.9], [X(2), 0 + 10.5, 0]]);
  put("pendant", cells.map(([b, f]) => [b, f, 0, -3.1, 0, 1, 2.02]));
  const side = Math.PI / 2, out = 0.62;
  // The five rooms where a chair is free.
  put("desk", [[1, 0, 0.2, -4.1], [0, 1, -0.9, -4.6], [0, 1, 1.4, -5.2, 0.1]]); put("rack", [[1, 0, 2.3, -5.9], [1, 0, 1.52, -5.9], [1, 1, 2.35, -6.2]]); put("board", [[3, 0, 0.4, -3.9]]); put("round", [[3, 1, 0.1, -3.7]]); put("robot", [[1, 1, 0.1, -4.2], [4, 0, -0.6, -5.6]]); put("tall", [[1, 2, 0.3, -3.7]]);
  put("pins", [[3, 0, -2.84, -3.5, side], [3, 0, 2.84, -4.2, -side]]); put("mapwall", [[3, 1, 2.84, -3.8, -side], [3, 1, -2.84, -3.8, side]]); put("cardwall", [[1, 2, -0.05, -6.8]]);
  put("chair", [[1, 0, 0.0, -2.95, out], [3, 1, 1.0, -2.7, 0.9], [3, 1, -1.15, -3.5, -1.5], [0, 1, -0.9, -3.6, 0.2], [0, 1, 1.4, -4.2, -0.2], ...[-1.1, 0, 1.1].flatMap((x): P5[] => [[0, 2, x, -2.6, 0.1], [0, 2, x, -4.7, Math.PI + 0.1]])]);
  put("stool", [[3, 0, 0.5, -2.95], [1, 1, 0.3, -3.1], [1, 2, 0.6, -2.75], [0, 0, -0.9, -2.5], [0, 0, 0.1, -2.6], [0, 0, 1.0, -2.4], [0, 0, -0.4, -4.6], [0, 0, 0.8, -4.6]]);
  // What the other rooms are for.
  put("kitchen", [[0, 0, -0.2, -6.45]]); put("long", [[0, 0, 0.1, -3.5], [0, 2, 0, -3.6]]); put("shelves", [[1, 0, -2.72, -4.0, side], [4, 1, -2.72, -3.6, side], [4, 1, 2.72, -3.6, -side], [1, 1, -2.72, -4.2, side], [3, 2, 2.72, -4.0, -side], [4, 0, 2.7, -3.6, -side]]);
  put("sofa", [[4, 1, 0, -5.2], [3, 2, -0.5, -5.2], [3, 1, 0, -6.1], [4, 2, 0.6, -4.9]]); put("plant", [[1, 0, -1.9, -1.4, 0, 0.9], [3, 0, -2.2, -6.1, 2], [3, 1, -2.2, -6.2, 1], [1, 1, -2.0, -6.3, 4, 0.9], [1, 2, 2.3, -5.6, 3, 1.1], [3, 2, -2.3, -1.6, 2], [4, 1, 2.0, -6.2, 5], [0, 2, 2.3, -6, 1], [4, 2, -2.2, -5.9, 3, 1.25], [4, 2, 2.4, -5.8, 1, 1.35], [4, 2, 2.5, -1.2, 5, 0.9], [2, 1, 2.5, -5.4, 2, 0.8], [2, 2, 2.4, -5.3, 4, 0.9]]);
  put("bicycle", [[4, 0, -1.2, -2.2, 0.3], [4, 0, 0.5, -1.7, 0.2]]); T.place("bicycle", [[8.6, -0.5, 1.5, 0.12]]); put("telescope", [[4, 2, -0.9, -2.2, 2.4, 1.15]]); put("string", [[4, 2, 0, -0.4, 0, 1, 2.7], [4, 2, 0, -3.4, 0, 1, 2.9], [4, 2, 0, -6.4, 0, 1, 2.7]], false); put("pins", [[3, 2, -2.84, -4.0, side]]);
  T.place("tree", [[-19.5, -0.5, -1, 1, 1.05], [-24, -0.5, -7, 3, 1.25], [20.5, -0.5, -2.5, 2, 1.15], [26, -0.5, -9, 5, 1.3], [-13, -0.5, -12, 0, 1.3], [10, -0.5, -13, 4, 1.4]]); T.place("street", [[-17.4, -0.5, 5.5, 0], [17.6, -0.5, 5.5, 0], [-6, -0.5, 9.8, 0], [30, -0.5, 6, 0]]);

  // ---- the lift that never stops ----
  const LZ = -2.2, LOW = 0.54, TOP = 9.54, W = 0.62, TRAYS = 12, ROUND = 2 * (TOP - LOW) + 2 * Math.PI * W;
  T.place("liftframe", [[0, 0, LZ, 0, 1, 0.9]]); const wheels = T.many("wheel", 4), trays = T.many("tray", TRAYS), cargo = [T.many("cargo_a", 4), T.many("cargo_b", 4), T.many("cargo_c", 4)];
  const dust = T.motes({ count: big ? 180 : 70, box: [16, 9, 14], size: 0.02, colour: [1, 0.72, 0.4], drift: [0.05, 0.03, 0.02], gain: 0.4 });

  let now = 0, run = 0, rush = 0; const level = new Array<number>(15).fill(0), click = new Array<number>(15).fill(0);
  const roles: [number, number, number][] = [[1, 0, 4], [3, 0, 5], [3, 1, 6], [1, 1, 7], [1, 2, 8]];
  const things: Thing[] = [
    ...ON.filter(([b]) => b !== 2).map(([b, f]): Thing => ({ at: new Vector3(X(b), F(f) + 1.7, -2.5), r: 2.1, hover: 0, on: () => now < 1.6 || now > 9.4 || Math.abs(now - (roles.find((q) => q[0] === b && q[1] === f)?.[2] ?? 99)) < 0.6, act: () => { click[f * 5 + b] = 1; } })),
    { at: new Vector3(0, 5, LZ), r: 2.4, hover: 0, on: () => now < 3.6 || now > 9.4, act: () => { rush = 1; } },
  ];
  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), one = new Vector3(1, 1, 1), Z = new Vector3(0, 0, 1);
  const hovers = ON.filter(([b]) => b !== 2).map(([b, f]) => f * 5 + b);

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, why: [0.95, 1.05], values: [1.95, 2.05], roles: 3, ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`role-${i}`, [2.95 + i, 3.05 + i] as [number, number]])), office: [8.95, 9.05], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, wide = during(0.35, 0.9, 1.1, 1.6, s), last = smooth(9.3, 10, s);
      if (!f.probe) { rush = Math.max(0, rush - f.dt * 0.4); run += f.dt * 0.42 * (1 + rush * 2.4 + 0.5 * things[things.length - 1].hover); for (let i = 0; i < 15; i++) click[i] = Math.max(0, click[i] - f.dt * 0.5); }
      ON.forEach(([b, g, when]) => {
        const i = g * 5 + b, h = hovers.indexOf(i), mine = roles.find((q) => q[0] === b && q[1] === g), here = mine ? during(mine[2] - 0.75, mine[2] - 0.25, mine[2] + 0.25, mine[2] + 0.75, s) : 0;
        const on = when < 0 ? 1 : smooth(when - 0.12, when + 0.12, s); level[i] = Math.max(on, last) * (b === 2 ? 0.75 : 0.85) + 0.3 * here + (h >= 0 ? 0.3 * things[h].hover : 0) + 0.7 * click[i] * (0.5 + 0.5 * Math.sin(click[i] * 9)); rooms.value[i] = level[i];
      });

      T.ride(f, { side: 0.94, foot: 0.93, near: mix(1.0, 6, wide), far: mix(mix(6.5, 20, Math.max(1 - smooth(0.2, 1.6, s), last)), 34, wide), colour: [0.0135, 0.0165, 0.0215], left: [0.37, 0.64], right: [0.37, 0.64], low: [0.2, 0.33] });

      // ---- trays: up on the right, over, down on the left ----
      for (let i = 0; i < TRAYS; i++) {
        let d = (run + (i / TRAYS) * ROUND) % ROUND; const H = TOP - LOW, A = Math.PI * W;
        if (d < H) P.set(W, LOW + d, LZ); else if ((d -= H) < A) P.set(Math.cos(d / W) * W, TOP + Math.sin(d / W) * W, LZ); else if ((d -= A) < H) P.set(-W, TOP - d, LZ); else { d -= H; P.set(-Math.cos(d / W) * W, LOW - Math.sin(d / W) * W, LZ); }
        Q.setFromAxisAngle(Z, 0.05 * Math.sin(t * 1.3 + i * 2)); trays.set(i, M.compose(P, Q, one)); P.y -= 0.385; cargo[i % 3].set(Math.floor(i / 3), M.compose(P, Q, one));
      }
      [[LOW, 0.75], [LOW, -0.75], [TOP, 0.75], [TOP, -0.75]].forEach(([y, z], i) => wheels.set(i, M.compose(P.set(0, y, LZ + z), Q.setFromAxisAngle(Z, run / W), one)));

      // ---- the evening ----
      air.sun.value.set(-0.5, 0.75, 0.62).normalize(); sun.color.setRGB(0.58, 0.70, 0.90); sun.intensity = mix(0.95, 0.6, last); fill.color.setRGB(0.32, 0.42, 0.56); fill.groundColor.setRGB(0.26, 0.19, 0.13); fill.intensity = mix(0.62, 0.46, last);
      air.body.value.set(0.0035, 0.04, -0.5, 18); air.colour.value.setRGB(0.055, 0.075, 0.105); air.glow.value.setRGB(0.13, 0.105, 0.10);
      look.exposure = mix(1.04, 0.78, wide); look.contrast = 0.36; look.saturation = 1.08; look.vignette = 0.26; look.veilColour.setRGB(0.011, 0.0135, 0.0175); dust.mesh.visible = s > 1.4 && s < 9.6;
      // Three real lamps follow the reader: on the desk that is spoken of, over the street, in the shaft.
      const near = roles.reduce((a, q) => (Math.abs(q[2] - s) < Math.abs(a[2] - s) ? q : a)), w = clamp(1.3 - Math.abs(near[2] - s) * 2); T.lamp(0, X(near[0]) + 0.7, F(near[1]) + 1.25, -3.7, 1.7 * w, 0.95 * w, 0.42 * w, 0.7); T.lamp(1, 0, 6, 0.6, 1.0, 0.56, 0.26, 0.12); T.lamp(2, s > 8.5 && s < 9.6 ? 12 : -17.4, s > 8.5 && s < 9.6 ? 9.4 : 4.3, s > 8.5 && s < 9.6 ? -2.6 : 5.5, 1.9, 1.05, 0.48, 0.16);
    },
    dispose: () => T.dispose(),
  };
}
