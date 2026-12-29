/**
 * "The river journey" (/industries/property-community-management).
 *
 * One river through one neighbourhood, and one year on its banks. What residents ask
 * for comes down it as letters folded into boats: caught in the reeds in spring, let
 * through a single gate in autumn, taken in at the right jetty in winter, and moored in
 * rows below the clubhouse, where anybody can count them. The letters are a figure of
 * speech for resident requests; the neighbourhood is invented.
 *
 * Metres. The river runs along -z about the line `cx(z)`, half as wide as `hw(z)`, with
 * its water at y = 0; a place is given as z and how far to the side of that line.
 * Parts: tools/worlds/river.py.
 */
import { BufferGeometry, Color, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type StopAt, type V3, view } from "../set";

const cx = (z: number) => 9 * Math.sin(z * 0.021) + 5 * Math.sin(z * 0.047 + 1);
const hw = (z: number) => (mix(3.4, 6.4, smooth(30, -60, z)) + 40 * smooth(-285, -332, z)) * smooth(48, 28, z) * smooth(-418, -372, z);
const at = (z: number, off: number, y: number): V3 => [cx(z) + off, y, z];
type Stop = { cam: StopAt; year: number; dusk: number; sun: V3 };
const S: Stop[] = [
  { cam: view(at(46, 5, 17), at(-64, 2, 0), 0.34, { fov: 46, up: -0.12, tall: { eye: at(48, 4, 19), at: at(-50, 0, 0), fov: 54 } }), year: 0, dusk: 0, sun: [-0.5, 0.42, -0.62] }, // arrival
  { cam: view(at(-55, -1.6, 1.25), at(-66, 6, 0.3), 0.4, { fov: 40, tall: { eye: at(-54, 0.6, 1.9), at: at(-66, 4.6, 0.2), fov: 50 } }), year: 0.1, dusk: 0, sun: [-0.6, 0.44, 0.1] }, // requests live in email
  { cam: view(at(-91, -1, 2.3), at(-106, -16, 1.9), -0.36, { fov: 44, tall: { eye: at(-88, 0, 3), at: at(-106, -14, 1.6), fov: 52 } }), year: 0.55, dusk: 0, sun: [0.3, 0.5, 0.66] }, // violations by hand
  { cam: view(at(-125.4, 11.4, 2.1), at(-133.4, 15.2, 1.9), 0.4, { fov: 40, up: -0.1, tall: { eye: at(-124, 13, 2.8), at: at(-138, 15, 1.2), fov: 52 } }), year: 1, dusk: 1, sun: [-0.62, 0.05, -0.8] }, // the pool gate
  { cam: view(at(-120, 14, 34), at(-190, 4, 0), 0.32, { fov: 44, tall: { eye: at(-118, 8, 42), at: at(-186, 0, 0), fov: 54 } }), year: 2, dusk: 0, sun: [-0.6, 0.4, 0.36] }, // the first project
  { cam: view(at(-171.5, 2.6, 2.7), at(-185, 0, 1.1), -0.36, { fov: 44, tall: { eye: at(-169, 0.6, 3.4), at: at(-185, 0, 0.8), fov: 50 } }), year: 2.1, dusk: 0, sun: [-0.6, 0.34, 0.4] }, // one intake
  { cam: view(at(-203, 2, 2.1), at(-216, 14.5, 1.7), 0.38, { fov: 44, tall: { eye: at(-200, 1, 3), at: at(-216, 13, 1.4), fov: 52 } }), year: 2.4, dusk: 0, sun: [-0.62, 0.3, 0.1] }, // violation tracking
  { cam: view(at(-229, 1.6, 3.1), at(-254, -3.4, 1), -0.32, { fov: 42, tall: { eye: at(-226, 0.6, 4.4), at: at(-252, 0, 0.6), fov: 54 } }), year: 3, dusk: 1, sun: [-0.6, 0.045, -0.78] }, // work orders
  { cam: view(at(-321, 12, 2.7), at(-343, 42, 2.6), 0.32, { fov: 42, tall: { eye: at(-318, 14, 3.6), at: at(-343, 39, 1.8), fov: 54 } }), year: 3.2, dusk: 1, sun: [-0.7, 0.04, -0.7] }, // board reports
  { cam: view(at(-206, 4, 44), at(-318, 4, 0), -0.3, { fov: 44, up: -0.05, tall: { eye: at(-204, 0, 52), at: at(-312, 0, 0), fov: 56 } }), year: 4, dusk: 0, sun: [-0.52, 0.42, -0.56] }, // how it runs
  { cam: view(at(-300.5, -29.2, 2.9), at(-306, -24.6, 1.5), 0.62, { fov: 44, up: -0.2, tall: { eye: at(-299.6, -30, 3.1), at: at(-312, -17, 3.3), fov: 50 } }), year: 4.1, dusk: 0.26, sun: [0.42, 0.15, -0.88] }, // close
];
const LAST = S.length - 1, GATE = -137, SLUICE = -185;

export async function river(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, night = { value: 0 }, snow = { value: 0 }, bare = { value: 0 }, petal = { value: 1 };
  const grass = { value: new Color() }, dry = { value: new Color() }, leafA = { value: new Color() }, leafB = { value: new Color() };
  const white = "{ float up = inverseTransformDirection(normalize(vNormal), viewMatrix).y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.84, 0.88) * (0.88 + 0.16 * n2(vWorld.xz * 3.0)), uSnow * smoothstep(0.42, 0.75, up + 0.16 * (n2(vWorld.xz * 1.4) - 0.5))); }";
  const T = await createSet(kit, "river", {
    stops: S.map((q) => q.cam),
    far: 1200,
    sway: 0.35,
    decl: `uniform float uNight, uSnow, uBare, uPetal; uniform vec3 uGrass, uDry, uLeafA, uLeafB;
      float cx(float z) { return 9.0 * sin(z * 0.021) + 5.0 * sin(z * 0.047 + 1.0); }
      float hw(float z) { return (mix(3.4, 6.4, smoothstep(30.0, -60.0, z)) + 40.0 * smoothstep(-285.0, -332.0, z)) * smoothstep(48.0, 28.0, z) * smoothstep(-418.0, -372.0, z); }`,
    uniforms: { uNight: night, uSnow: snow, uBare: bare, uPetal: petal, uGrass: grass, uDry: dry, uLeafA: leafA, uLeafB: leafB },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), s = max(dot(d, uToSun), 0.0), low = 1.0 - smoothstep(0.08, 0.34, uToSun.y); vec2 a = normalize(d.xz + 1e-4), b = normalize(uToSun.xz + 1e-4); float to = 0.5 + 0.5 * dot(a, b); to *= to;
      vec3 day = mix(mix(vec3(0.76, 0.80, 0.77), vec3(1.0, 0.74, 0.46), low * to), mix(vec3(0.14, 0.38, 0.55), vec3(0.24, 0.40, 0.50), low), smoothstep(0.0, 0.55, y));
      vec3 eve = mix(mix(vec3(0.26, 0.20, 0.23), vec3(1.25, 0.50, 0.20), to), mix(vec3(0.045, 0.070, 0.12), vec3(0.10, 0.13, 0.19), to), smoothstep(0.0, 0.42, y)); vec3 c = mix(day, eve, uNight);
      float k = clouds(d, 0.52, uTime * 0.003); vec3 lit = mix(mix(vec3(0.92, 0.90, 0.85), vec3(1.15, 0.86, 0.58), low * to), mix(vec3(0.17, 0.13, 0.16), vec3(1.1, 0.40, 0.20), to * 0.85), uNight); c = mix(c, lit, k * 0.72);
      c += stars(d) * uNight * smoothstep(0.18, 0.5, y) * (1.0 - k); c += vec3(1.0, 0.72, 0.42) * (pow(s, 26.0) * 0.32 + pow(s, 500.0) * 4.0) * mix(1.0, 0.55, uNight); return c; }`,
    ground: [0.12, 0.13, 0.08],
    dresses: {
      land: {
        colour: 0xffffff, flat: true,
        grain: `{ vec2 q = vWorld.xz; float side = q.x - cx(q.y), d = abs(side) - hw(q.y), n = fbm(q * 0.045), m = n2(q * 0.8), g = n2(q * 6.0) * 0.6 + n2(q * 17.0) * 0.4;
          vec3 k = mix(uGrass, uDry, smoothstep(0.32, 0.62, n + 0.25 * (m - 0.5))) * (0.70 + 0.34 * m + 0.34 * g);
          float lawn = smoothstep(9.0, 10.0, d) * smoothstep(34.0, 30.0, d) * step(-292.0, q.y); k = mix(k, uGrass * (0.82 + 0.16 * step(0.5, fract(q.y / 1.7 + side * 0.02)) + 0.3 * g), lawn * 0.7);
          float w = 0.25 * (n2(q * 0.7) - 0.5), path = smoothstep(4.0, 4.3, d + w) * smoothstep(6.3, 6.0, d + w) * smoothstep(-396.0, -388.0, q.y) * smoothstep(30.0, 22.0, q.y); k = mix(k, vec3(0.40, 0.335, 0.245) * (0.68 + 0.3 * m + 0.4 * n2(q * 23.0)), path * 0.92);
          float mud = smoothstep(0.9, -0.1, d + 0.5 * (m - 0.5)) * smoothstep(-412.0, -400.0, q.y) * smoothstep(48.0, 40.0, q.y); k = mix(k, vec3(0.115, 0.092, 0.062) * (0.7 + 0.5 * g), mud);
          float far = smoothstep(44.0, 62.0, d); k = mix(k, mix(uGrass, uDry, n) * (0.55 + 0.4 * m), far * 0.6); diffuseColor.rgb = k; ${white} diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.35, 0.30, 0.24), uSnow * path * 0.45); }`,
      },
      wall: { colour: 0xffffff, rough: 0.8, grain: "{ float r = h2(floor(vOwn.xz * 0.31) + 5.0); vec3 t = r < 0.25 ? vec3(0.68, 0.61, 0.49) : r < 0.45 ? vec3(0.30, 0.38, 0.37) : r < 0.65 ? vec3(0.56, 0.34, 0.21) : r < 0.82 ? vec3(0.74, 0.71, 0.63) : vec3(0.42, 0.45, 0.36); float old = 1.0 - smoothstep(6.0, 9.0, distance(vOwn.z, -108.0)) * 1.0; old *= step(vOwn.x, cx(vOwn.z)); t = mix(t, vec3(0.44, 0.42, 0.36) * (0.6 + 0.6 * n2(vMetre * vec2(0.7, 3.0))), old * 0.8); diffuseColor.rgb = t * (0.90 + 0.10 * step(0.12, fract(vMetre.y / 0.2))) * (0.86 + 0.2 * n2(vMetre * 1.3)); }" },
      trim: { colour: 0xe4ddce, rough: 0.6, grain: "diffuseColor.rgb *= 0.84 + 0.2 * n2(vMetre * 3.0);" },
      roof: { colour: 0xffffff, rough: 0.8, grain: `{ vec2 q = vMetre / vec2(0.34, 0.24); q.x += 0.5 * mod(floor(q.y), 2.0); float r = h2(floor(vOwn.xz * 0.27) + 3.0); diffuseColor.rgb = (r < 0.35 ? vec3(0.27, 0.125, 0.08) : r < 0.7 ? vec3(0.15, 0.145, 0.145) : vec3(0.25, 0.20, 0.15)) * (0.7 + 0.5 * h2(floor(q))) * (1.0 - 0.4 * joint(q, 0.06)); ${white} }` },
      stone: { colour: 0x9d907a, rough: 0.9, grain: `{ vec2 q = vMetre / vec2(0.7, 0.34); q.x += 0.5 * mod(floor(q.y), 2.0); diffuseColor.rgb *= (0.66 + 0.34 * h2(floor(q)) + 0.2 * n2(vMetre * 7.0)) * (1.0 - 0.45 * joint(q, 0.05)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.085, 0.05), smoothstep(0.7, 0.05, vWorld.y) * 0.75); ${white} }` },
      brick: { colour: 0x8a4a30, grain: "{ vec2 b = bricks(vMetre, vec2(0.24, 0.08)); diffuseColor.rgb = mix(diffuseColor.rgb * (0.7 + 0.5 * b.y), vec3(0.42, 0.36, 0.30), b.x * 0.6); }" },
      door: { colour: 0x8c3a1e, rough: 0.6 }, board: { colour: 0xa98c5f, rough: 0.8 }, flag: { colour: 0xd2552b, rough: 0.5 }, rope: { colour: 0xc0a878 },
      pane: { colour: 0x2a3a40, rough: 0.12, shine: 1, glow: "{ float r = h2(floor(vOwn.xz * 0.5) + floor(vWorld.y * 0.6)); float home = 1.0 - step(abs(vOwn.z + 108.0), 4.0) * step(vOwn.x, cx(vOwn.z)); own = mix(vec3(2.3, 1.10, 0.36), vec3(1.8, 1.15, 0.58), r) * uNight * home * (0.6 + 0.5 * n2(vMetre * 2.0)); }" },
      lamp: { colour: 0xffe3b0, glow: "own = vec3(5.0, 2.5, 0.90) * (0.06 + uNight);" }, flame: { colour: 0xffd9a0, glow: "own = vec3(4.6, 2.1, 0.62) * (0.25 + uNight) * (0.85 + 0.2 * sin(uTime * 9.0 + vOwn.x * 40.0));" },
      timber: { colour: 0x7a5d41, rough: 0.8, grain: `diffuseColor.rgb *= 0.62 + 0.36 * n2(vMetre * vec2(1.4, 22.0)) + 0.2 * n2(vMetre * 5.0); ${white}` }, iron: { colour: 0x2a2b29, rough: 0.45, metal: 0.4, shine: 0.5 },
      paper: { colour: 0xf3ecdc, sides: true, thin: 0.35, grain: "diffuseColor.rgb *= 1.0 - 0.42 * step(0.62, fract(vMetre.y * 26.0)) * step(0.3, fract(vMetre.x * 4.0 + h1(floor(vMetre.y * 26.0)))) * 0.45;", glow: "own = vec3(0.62, 0.26, 0.08) * uNight;" },
      leaf: { colour: 0xffffff, sides: true, thin: 0.35, vert: "", move: "transformed += 0.05 * sin(uTime * 1.3 + position.x * 1.3 + position.z) * smoothstep(2.0, 7.0, position.y);", grain: `if (vMetre.x < uBare) discard; diffuseColor.rgb = mix(uLeafA, uLeafB, clamp(0.55 * vMetre.x + 0.6 * h2(floor(vOwn.xz)) - 0.1, 0.0, 1.0)) * (0.68 + 0.5 * vMetre.y); ${white}` },
      blossom: { colour: 0xffffff, sides: true, thin: 0.45, move: "transformed += 0.05 * sin(uTime * 1.3 + position.x * 1.3 + position.z) * smoothstep(2.0, 6.0, position.y);", grain: `if (vMetre.x < uBare) discard; diffuseColor.rgb = mix(mix(uLeafA, uLeafB, vMetre.x), mix(vec3(0.88, 0.62, 0.58), vec3(0.95, 0.86, 0.80), vMetre.x), uPetal) * (0.72 + 0.4 * vMetre.y); ${white}` },
      bark: { colour: 0x54422f, grain: "diffuseColor.rgb *= 0.6 + 0.6 * n2(vMetre * vec2(9.0, 2.0));" }, pine: { colour: 0xffffff, sides: true, thin: 0.25, grain: `diffuseColor.rgb = mix(vec3(0.030, 0.080, 0.045), vec3(0.085, 0.13, 0.055), h2(floor(vOwn.xz * 0.5))) * (0.65 + 0.6 * vMetre.y); ${white}` },
      reed: { colour: 0xffffff, sides: true, thin: 0.4, move: "transformed.x += 0.10 * position.y * sin(uTime * 1.1 + toWorld[3].z * 0.8 + position.x);", grain: "diffuseColor.rgb = mix(uGrass * 1.35, vec3(0.42, 0.33, 0.16), clamp(0.25 + 0.75 * uSnow + 0.3 * vMetre.x, 0.0, 1.0)) * (0.55 + 0.6 * vMetre.y);" },
      grass: { colour: 0xffffff, sides: true, thin: 0.4, move: "transformed.x += 0.12 * position.y * sin(uTime * 1.4 + toWorld[3].x * 0.6);", grain: "diffuseColor.rgb = mix(uGrass * 1.3, uDry, vMetre.x) * (0.6 + 0.6 * vMetre.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7, 0.72, 0.72), uSnow * 0.55);" },
      petal: { colour: 0xffffff, sides: true, thin: 0.4, grain: "if (uBare > 0.35) discard; diffuseColor.rgb = h2(floor(vOwn.xz * 1.3)) < 0.5 ? vec3(0.92, 0.80, 0.60) : vec3(0.82, 0.36, 0.20);" },
      lily: { colour: 0x4d6b34, sides: true, grain: "if (uSnow > 0.5) discard; diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * 9.0);" }, rock: { colour: 0x7b7060, rough: 0.9, grain: `diffuseColor.rgb *= 0.55 + 0.6 * n2(vMetre * 2.3); ${white}` },
      pool: { colour: 0x1c6f78, rough: 0.05, shine: 1, glow: "{ vec2 q = vWorld.xz * 1.5; float c = abs(n2(q + uTime * 0.35) - n2(q * 1.3 - uTime * 0.28)); own = vec3(0.05, 0.62, 0.66) * (0.06 + uNight) * (0.45 + 0.6 * smoothstep(0.16, 0.0, c)); }" },
    },
    sun: { dir: S[0].sun, colour: 0xfff0d6, power: 3.4, reach: 44 },
    fill: { sky: 0xa9c0c8, ground: 0x6a6048, power: 1 },
    lamps: 3,
    mirror: { y: 0, scale: big ? 0.34 : 0.25 },
    finish: { bloom: 0.42, knee: 1.1 },
  });
  const { air, look, sun, fill } = T, rnd = seeded(31);

  // ---- the land, carved along the river ----
  const nz = (x: number, z: number) => { const q = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return q - Math.floor(q); };
  const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(nz(i, j), nz(i + 1, j), a), mix(nz(i, j + 1), nz(i + 1, j + 1), a), b); };
  const high = (z: number, off: number) => { const x = cx(z) + off, d = Math.abs(off) - hw(z) + 5 * (1 - smooth(-424, -404, z) + smooth(36, 56, z)), n = vn(x * 0.021 + 9, z * 0.021) * 0.7 + vn(x * 0.06, z * 0.06 + 5) * 0.3;
    return -1.5 + 2.35 * smooth(-2.4, 1.3, d) + 0.022 * Math.max(0, d - 3) + smooth(42, 135, d) * (10 + 42 * n) + smooth(26, 92, z) * (9 + 22 * n) * smooth(-6, 10, d + 4) + smooth(-410, -520, z) * (4 + 20 * n); };
  { const O = [0, 0.4, 0.7, 0.9, 1], D = [0.35, 0.8, 1.3, 2.4, 4, 6, 9, 13, 18, 24, 31, 40, 50, 62, 76, 92, 112, 140, 180, 240], half = (z: number) => [...O.map((o) => { const w = hw(z); return o < 0.8 ? o * w : w - 2.2 * (1 - o) * 10 * Math.min(1, w / 6); }), ...D.map((d) => d + hw(z))];
    const pos: number[] = [], idx: number[] = [], rows = 236, cols = (O.length + D.length) * 2 - 1;
    for (let j = 0; j <= rows; j++) { const z = 110 - j * 2.7, h = half(z).map((v, i, a) => (i ? Math.max(v, a[i - 1] + 0.001) : v)), line = [...h.slice(1).reverse().map((v) => -v), ...h]; for (const o of line) pos.push(cx(z) + o, high(z, o), z); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, b = a + cols; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); T.own(g, "land", true); }
  const water = T.water(120, 480, 0, -190, { deep: [0.030, 0.058, 0.050], chop: 0.55, size: 0.8, flow: [0.05, 0.32], gain: "(1.0 - uNight)" });

  /** Along the bank here: the turn that faces the river from the right (or left) side. */
  const facing = (z: number, right: boolean) => Math.atan2(-1, (cx(z - 1) - cx(z + 1)) / -2) + (right ? 0 : Math.PI);
  /** A part standing `d` metres back from the water. */
  const bank = (z: number, right: boolean, d: number, turn = 0, k = 1, sink = 0): number[] => { const o = (hw(z) + d) * (right ? 1 : -1); return [cx(z) + o, high(z, o) - sink, z, facing(z, right) + turn, k]; };

  // ---- the houses ----
  const plots: { z: number; right: boolean; d: number; kind: number }[] = [];
  for (let i = 0; i < 11; i++) for (const right of [false, true]) { const z = -22 - i * 25 - (right ? 11 : 0); if ((right && Math.abs(z - GATE - 1) < 17) || z < -288) continue; plots.push({ z: !right && Math.abs(z + 108) < 14 ? -108 : z, right, d: 16 + (i % 3) * 1.6, kind: (i * 2 + (right ? 1 : 0)) % 3 }); }
  for (const [z, right, d] of [[-306, true, 15], [-372, true, 13], [-322, false, 15], [-346, false, 14], [-370, false, 16]] as [number, boolean, number][]) plots.push({ z, right, d, kind: Math.abs(z) % 3 });
  ["house_a", "house_b", "house_c"].forEach((h, k) => T.place(h, plots.filter((p) => p.kind === k).map((p) => bank(p.z, p.right, p.d, 0, 1, 0.12)), big));
  const back: number[][] = plots.filter((_, i) => i % 2 === 0 && i < 20).map((p) => bank(p.z - 9, p.right, p.d + 25, 0.1, 1, 0.3)); T.place("house_a", back, false);
  const fences: number[][] = [], broken: number[][] = [], boxes: number[][] = [];
  plots.forEach((p, i) => { for (const u of [-7.6, -4.2, 2.6, 6]) { const z = p.z + u; (p.z === -108 && !p.right ? broken : fences).push(bank(z, p.right, 8.4, 0, 1, 0.03)); } if (i % 2) boxes.push(bank(p.z + 0.4, p.right, 8.2)); });
  T.place("fence", fences, big); T.place("broken", broken); T.place("mailbox", boxes);
  T.place("marker", [[-211.6, 7.7], [-215.2, 7.5], [-218.8, 7.7], [-222.6, 7.5]].map(([z, d]) => bank(z, true, d, 0.1, 1.35)));
  T.place("lamppost", Array.from({ length: 22 }, (_, i) => bank(-10 - i * 13, i % 2 === 0, 6.8)), false);

  // ---- what stands in the river, and beside the pool and the lake ----
  const [sx, , sz] = at(SLUICE, 0, 0), along_ = Math.atan2(cx(SLUICE + 2) - cx(SLUICE - 2), 4); T.place("sluice", [[sx, 0, sz, along_]]);
  T.place("bridge", [-42, -160, -276].map((z) => [cx(z), 0.1, z, Math.atan2(cx(z + 2) - cx(z - 2), 4), hw(z) / 6.1, 1])); 
  const piers = [[-238, false], [-246, true], [-255, false], [-264, true], [-272, false]] as [number, boolean][];
  T.place("jetty", piers.map(([z, r]) => { const o = (hw(z) + 0.6) * (r ? 1 : -1); return [cx(z) + o, 0, z, facing(z, r), 0.62, 0.9]; }));
  const px = cx(GATE) + 15, py = high(GATE, 15), gx = px, gz = GATE + 4.4; T.place("pool", [[px + 1.2, py + 0.02, GATE - 3.2]]); T.place("gatepost", [[gx, py, gz]]); const gate = T.many("gate", 1);
  T.place("railing", [...[-3, -2, -1].map((i) => [gx + 0.68 + i * 2.6 - 0.02, py, gz]), ...[1, 2].map((i) => [gx - 0.68 + i * 2.6, py, gz])].map(([x, y, z]) => [x > gx ? x - 0.62 : x + 0.62, y, z]));
  T.place("lamppost", [[gx - 4.6, py, gz - 1.2], [gx + 6, py, gz - 7]], false);
  const lakeX = cx(-344) + hw(-344); T.place("club", [[lakeX + 13, high(-344, hw(-344) + 13) - 0.1, -344, -Math.PI / 2 + 0.1]]); T.place("notice", [[lakeX + 1.2, high(-338, hw(-338) + 1.4), -337, -Math.PI / 2 - 0.5]]);
  T.place("jetty", [-333, -350].map((z) => [cx(z) + hw(z) + 0.4, 0, z, -Math.PI / 2, 1.5, 1.1]));
  const bz = -306, bo = -(hw(bz) + 1.9), bx = cx(bz) + bo; T.place("bench", [[bx, high(bz, bo), bz, 2.45]]);

  // ---- what grows ----
  const clear = (z: number, o: number) => { const d = Math.abs(o) - hw(z); return d > 2.4 && !(d > 3.6 && d < 7.4) && !plots.some((p) => p.right === o > 0 && Math.abs(p.z - z) < 7 && Math.abs(d - p.d) < 7) && !(o > 0 && z < GATE + 10 && z > GATE - 10 && d < 20) && !(o > 0 && Math.abs(z + 344) < 16 && d < 24) && !S.some((q) => Math.hypot(q.cam.eye[0] - cx(z) - o, q.cam.eye[2] - z) < 6.5 && q.cam.eye[1] < 10); };
  const wood = (part: string, n: number, d0: number, d1: number, z0: number, z1: number, k0: number, k1: number, thick: number, cast: boolean, sink = 0.1) => { const o: number[][] = []; for (let i = 0; i < n * 20 && o.length < n; i++) { const z = mix(z0, z1, rnd()), s = rnd() < 0.5 ? -1 : 1, a = s * (hw(z) + mix(d0, d1, rnd())); if (!clear(z, a) || vn(z * 0.07 + s * 9, a * 0.07) < thick) continue; o.push([cx(z) + a, high(z, a) - sink, z, rnd() * 6.3, mix(k0, k1, rnd())]); } return T.place(part, o, cast); };
  wood("tree_a", big ? 46 : 26, 9, 42, 14, -400, 0.8, 1.25, 0.3, true); wood("tree_b", big ? 46 : 26, 9, 46, 14, -400, 0.8, 1.2, 0.3, true); wood("blossom", big ? 30 : 18, 7.6, 14, 24, -330, 0.75, 1.1, 0.2, true); wood("pine", big ? 210 : 110, 46, 135, 60, -470, 0.9, 1.9, 0.4, false, 0.3);
  T.place("blossom", [[14, 22, 1.2], [4, 13.5, 1.1], [-2, -12.6, 1], [-12, 12, 1.05], [-302, -15.6, 1.05]].map(([z, o, k]) => { const a = Math.sign(o) * (Math.abs(o) + (z < -290 ? 2 : 0)); return [cx(z) + a, high(z, a) - 0.1, z, z, k]; }));
  { const r: number[][] = [], l: number[][] = [], t: number[][] = [], k: number[][] = [], m = big ? 1 : 0.55;
    for (let i = 0; i < 150 * m; i++) { const z = mix(16, -300, rnd()), s = rnd() < 0.5 ? -1 : 1; if (vn(z * 0.12 + s * 7, 3) < 0.42 || Math.abs(z - SLUICE) < 8) continue; const o = s * (hw(z) + mix(-1.3, 0.1, rnd())); r.push([cx(z) + o, -0.25, z, rnd() * 6, mix(0.75, 1.2, rnd())]); }
    for (let i = 0; i < 26; i++) { const z = -61 - rnd() * 13, o = hw(z) - 0.2 - rnd() * 1.9; r.push([cx(z) + o, -0.3, z, rnd() * 6, mix(0.7, 1.1, rnd())]); }
    for (let i = 0; i < 42 * m; i++) { const z = mix(0, -170, rnd()), s = rnd() < 0.5 ? -1 : 1, o = s * (hw(z) - mix(1.2, 2.6, rnd())); l.push([cx(z) + o, 0.02, z, rnd() * 6, mix(0.7, 1.2, rnd())]); }
    for (let i = 0; i < 520 * m; i++) { const z = mix(30, -312, rnd()), s = rnd() < 0.5 ? -1 : 1, o = s * (hw(z) + 0.7 + rnd() * rnd() * 9); const d = Math.abs(o) - hw(z); if (d > 3.7 && d < 6.5) continue; t.push([cx(z) + o, high(z, o) - 0.04, z, rnd() * 6, mix(0.7, 1.5, rnd())]); }
    for (let i = 0; i < 46; i++) { const o = -20 - rnd() * 2, z = -100 - rnd() * 14, d = -(hw(z) + 7 + rnd() * 8); t.push([cx(z) + (i % 3 ? d : o), high(z, d) - 0.04, z, rnd() * 6, mix(1.7, 2.7, rnd())]); }
    for (let i = 0; i < 60; i++) { const z = mix(48, -300, rnd() * rnd()), s = rnd() < 0.5 ? -1 : 1, o = s * (hw(z) + mix(-1, 1.2, rnd())); k.push([cx(z) + o, high(z, o) - 0.05, z, rnd() * 6, mix(0.3, z > 20 ? 1.6 : 0.8, rnd())]); }
    T.place("reeds", r, false); T.place("lilies", l, false); T.place("tuft", t, false); T.place("rock", k, false); }

  // ---- the letters ----
  const DRIFT = 46, STUCK = 15, ROWS = 48, kept = piers.length * 2, boats = T.many("boat", DRIFT + STUCK + ROWS + kept), M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), K = new Vector3(), Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), lane = Array.from({ length: DRIFT }, () => rnd() * 2 - 1);
  const stuck = Array.from({ length: STUCK }, (_, i) => { const z = -60.6 - i * 0.92 - rnd() * 0.5; return [cx(z) + hw(z) - 1.0 - rnd() * 2.1, z, 1.2 + rnd() * 3.2]; });
  const float = (i: number, x: number, z: number, ry: number, k: number, t: number) => { const w = i * 1.7; boats.set(i, M.compose(P.set(x, 0.015 + 0.02 * Math.sin(t * 1.3 + w), z), Q.setFromAxisAngle(Y, ry + 0.08 * Math.sin(t * 0.7 + w)).multiply(Q2.setFromAxisAngle(X, 0.07 * Math.sin(t * 1.6 + w))), K.setScalar(k))); };

  const petals = T.motes({ count: big ? 260 : 130, box: [26, 14, 26], size: 0.07, colour: [0.93, 0.74, 0.70], drift: [0.5, -0.45, -0.3], wander: 0.6, solid: true }), falling = T.motes({ count: big ? 200 : 100, box: [28, 14, 28], size: 0.12, colour: [0.72, 0.30, 0.08], drift: [0.6, -0.7, -0.2], wander: 0.9, solid: true }), flakes = T.motes({ count: big ? 900 : 450, box: [26, 14, 26], size: 0.055, colour: [0.86, 0.89, 0.93], drift: [0.25, -0.9, -0.1], wander: 0.4, solid: true });
  const birds = T.flock({ count: 14, at: [0, 22, -90], round: 26, size: 0.8, colour: [0.2, 0.19, 0.17] });

  let now = 0, free = 0, freed = 0, swing = 0, push = 0, beat = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42;
  const things: Thing[] = [
    { at: new Vector3(cx(-67) + 4, 0.4, -67), r: 5, hover: 0, on: by(1), act: () => { free = 1; } },
    { at: new Vector3(gx, py + 1, gz), r: 2.6, hover: 0, on: by(3), act: () => { push = 1; } },
    { at: new Vector3(...at(-90, 0, 18)), r: 30, hover: 0, on: by(0), act: () => { birds.startle.value = 1; } },
  ];
  sun.shadow.autoUpdate = false;
  const YEAR = S.map((q) => q.year), DUSK = S.map((q) => q.dusk), DIR = [0, 1, 2].map((i) => S.map((q) => q.sun[i]));
  // Spring, summer, autumn, winter, spring: grass, dry grass, leaf in the shade, leaf in the light.
  type C = [number, number, number]; const tint = (v: C[]) => (y: number, o: Color) => o.setRGB(...([0, 1, 2].map((c) => along(v.map((q) => q[c]), y)) as C));
  const TG = tint([[0.125, 0.205, 0.045], [0.115, 0.175, 0.042], [0.17, 0.165, 0.055], [0.15, 0.145, 0.085], [0.125, 0.205, 0.045]]), TD = tint([[0.215, 0.255, 0.075], [0.25, 0.235, 0.085], [0.32, 0.225, 0.085], [0.24, 0.21, 0.14], [0.215, 0.255, 0.075]]), TA = tint([[0.12, 0.22, 0.045], [0.065, 0.135, 0.030], [0.36, 0.115, 0.030], [0.22, 0.10, 0.04], [0.12, 0.22, 0.045]]), TB = tint([[0.33, 0.38, 0.09], [0.21, 0.27, 0.06], [0.66, 0.37, 0.075], [0.30, 0.17, 0.06], [0.33, 0.38, 0.09]]);

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, letters: 1, fence: 2, gate: 3, plan: [3.94, 4.08], intake: [4.95, 5.06], visits: [5.95, 6.05], orders: [6.95, 7.06], report: 8, how: [8.93, 9.07], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, y = clamp(along(YEAR, s), 0, 4), n = along(DUSK, s);
      night.value = n; TG(y, grass.value); TD(y, dry.value); TA(y, leafA.value); TB(y, leafB.value); snow.value = during(2.55, 2.95, 3.3, 3.75, y); bare.value = 0.97 * during(2.3, 2.85, 3.35, 3.95, y); petal.value = 1 - during(0.35, 0.7, 3.6, 3.95, y);
      petals.gain.value = clamp(during(-1, -0.5, 0.6, 1.1, s) + smooth(9.2, 9.9, s)) * 0.9; falling.gain.value = during(3.6, 4.3, 6.1, 6.6, s); flakes.gain.value = during(6.4, 6.9, 8.2, 8.7, s); petals.mesh.visible = petals.gain.value > 0.01; falling.mesh.visible = falling.gain.value > 0.01; flakes.mesh.visible = flakes.gain.value > 0.01; birds.mesh.visible = s < 1 || s > 8.7; birds.at.set(cx(s < 5 ? -80 : -290), 24, s < 5 ? -80 : -300); birds.startle.value = Math.max(0, birds.startle.value - dt * 0.25);
      freed += (free - freed) * Math.min(1, dt * 0.5); if (s > 2 || s < 0.3) free = 0; push = Math.max(0, push - dt * 0.35); swing += dt * (0.5 + 2 * push);

      // ---- the letters ----
      for (let i = 0; i < DRIFT; i++) { const q = ((i / DRIFT) * 334 + t * 0.55) % 334, z = 14 - q, one = smooth(-150, -179, z), wide = lane[i] * (hw(z) - 1.6) * mix(1, 0.02, one) * (z < -262 ? mix(1, 14, smooth(-262, -300, z)) : 1), x = cx(z) + clamp(wide, -20, 20); float(i, x, z, -Math.PI / 2 - Math.atan2(cx(z - 1) - cx(z + 1), 2) + lane[i] * 0.5 * (1 - one), 1.75 * smooth(14, 9, z) * smooth(-320, -312, z), t); }
      stuck.forEach(([x, z, a], i) => { const w = smooth(0, 1, clamp(freed * 1.6 - (i % 5) * 0.12)); float(DRIFT + i, mix(x, cx(z - 6 * w) + ((i % 5) - 2) * 0.9, w), z - 7 * w, mix(a, -Math.PI / 2, w), 1.75, t); });
      piers.forEach(([z, r], i) => { for (const k of [0, 1]) { const o = (hw(z) - 2.4 + k * 1.3) * (r ? 1 : -1); float(DRIFT + STUCK + i * 2 + k, cx(z) + o, z + 1.05 - 2.2 * k, facing(z, r) - Math.PI / 2, 1.6, t); } });
      for (let i = 0; i < ROWS; i++) { const c = i % 8, r = Math.floor(i / 8); float(DRIFT + STUCK + kept + i, lakeX - 17 + c * 1.65, -349 + r * 2.5, 0.0, 1.75, t * 0.6); }
      gate.put(0, gx - 0.56, py, gz, 0.95 + 0.42 * Math.sin(swing) * (0.45 + 0.55 * push));

      // ---- the light ----
      const pale = 1 - smooth(0.25, 0.6, n), fly = during(3.4, 3.95, 4.1, 4.6, s) + during(8.4, 8.95, 9.1, 9.6, s) + 1 - smooth(0.2, 0.75, s), bankOf: V3 = [mix(0.0105, 0.82, pale), mix(0.0085, 0.75, pale), mix(0.0075, 0.625, pale)];
      air.sun.value.set(along(DIR[0], s), along(DIR[1], s), along(DIR[2], s)).normalize();
      T.ride(f, { side: 0.95, foot: 0.94, near: mix(mix(0.6, 0.2, smooth(9.6, 9.95, s)), 14, clamp(fly)), far: mix(mix(9, 1.6, smooth(9.6, 9.95, s)), 80, clamp(fly)), colour: bankOf, left: [mix(0.37, 0.44, smooth(9.5, 9.95, s)), mix(0.62, 0.66, smooth(9.5, 9.95, s))], right: [0.37, 0.62], low: [0.24, 0.40] });
      const e = air.sun.value.y, gold = 1 - smooth(0.1, 0.42, e); if (n > 0.6) sun.position.copy(sun.target.position).add(P.set(-50, 80, 46));
      sun.intensity = mix(mix(3.7, 3.3, gold), mix(0.55, 0.95, snow.value), smooth(0.3, 0.8, n)) * (1 - 0.75 * during(0.35, 0.55, 0.6, 0.85, n)); sun.color.setRGB(mix(1, 0.56, n), mix(mix(0.93, 0.72, gold), 0.68, n), mix(mix(0.80, 0.44, gold), 1, n));
      fill.intensity = mix(1.12, 0.9, n); fill.color.setRGB(mix(0.66, 0.42, n), mix(0.77, 0.46, n), mix(0.84, 0.64, n)); fill.groundColor.setRGB(mix(0.42, 0.20, n), mix(0.40, 0.17, n), mix(0.28, 0.15, n));
      const soft = 1 - 0.6 * clamp(fly); air.body.value.set(mix(0.0034, 0.0046, n) * soft, 0.03, 0, 16); air.colour.value.setRGB(mix(0.72, 0.13, n), mix(0.74, 0.12, n), mix(0.69, 0.16, n)); air.glow.value.setRGB(mix(1, 0.5, n), mix(mix(0.86, 0.66, gold), 0.22, n), mix(mix(0.66, 0.34, gold), 0.13, n));
      look.exposure = mix(1.0, 1.16, n); look.contrast = 0.36; look.saturation = 1.08; look.vignette = 0.15 * (1 - pale); look.veilColour.setRGB(mix(0.0105, 0.83, pale), mix(0.0085, 0.765, pale), mix(0.0075, 0.65, pale));
      const g = during(2.4, 2.8, 3.3, 3.7, s), o = during(6.4, 6.8, 7.3, 7.7, s), r = during(7.4, 7.8, 8.3, 8.6, s); if (g > 0) { T.lamp(0, gx - 4.6, py + 3.2, gz - 0.9, 2.6 * g, 1.5 * g, 0.6 * g, 0.09); T.lamp(1, px + 1, py + 0.4, GATE - 3, 0.10 * g, 1.1 * g, 1.2 * g, 0.10); T.lamp(2, 0, -99, 0, 0, 0, 0); } else { const [a, b, c] = o > 0 ? [0, 1, 2].map((i) => { const [z, side] = piers[i]; return [cx(z) + (hw(z) - 2.6) * (side ? 1 : -1), 1.7, z]; }) : [[lakeX + 5, 3.4, -342], [lakeX - 6, 1.7, -333], [lakeX - 6, 1.7, -350]]; const p = Math.max(o, r); [a, b, c].forEach((q, i) => T.lamp(i, q[0], q[1], q[2], 2.4 * p, 1.25 * p, 0.46 * p, 0.07)); }
      sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0; T.reflect([water, petals.mesh, falling.mesh, flakes.mesh]);
    },
    dispose: T.dispose,
  };
}
