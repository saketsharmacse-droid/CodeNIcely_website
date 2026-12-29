/**
 * "The founders' circle" (/founder-circle).
 *
 * An open round pavilion on the edge of a cliff, above a sea of cloud, before anyone has
 * come. The seats arrive one after another as the reader goes on, no two neighbours alike,
 * and every one is still empty: the page has nobody to show yet and says so. The three
 * things being prepared each have their moment: the circle seen whole from above, the lamps
 * that go on across it from side to side, a trunk whose lid lifts a little. At the end the
 * sun comes up and the last seat is set down in the place that was left for it.
 *
 * Metres; the deck is y = 0, the way in is +z, the drop is -z. Parts: tools/worlds/circle.py.
 */
import { CatmullRomCurve3, Matrix4, Quaternion, TubeGeometry, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type StopAt, view } from "../set";

const S: StopAt[] = [
  view([10.5, 4.3, 22], [0, 1.2, 0], 0.36, { fov: 42, up: 0.06, tall: { eye: [9, 7.2, 33], at: [0.4, 0.4, 0], fov: 46 } }), // arrival
  view([-1.6, 1.62, 3.1], [0.6, 0.95, -3.9], -0.32, { fov: 48, tall: { eye: [-0.9, 1.7, 3.2], at: [0.3, 0.7, -3.9], fov: 56 } }), // coming soon
  view([0.2, 13.2, 2.2], [0, 0, -0.1], 0.40, { fov: 48, tall: { eye: [0, 25, 1.8], at: [0, 0, 0.6], fov: 50 } }), // community
  view([-2.7, 1.2, 2.0], [2.6, 1.75, -2.6], -0.34, { fov: 54, tall: { eye: [-2.4, 1.35, 2.2], at: [2.4, 1.5, -2.6], fov: 62 } }), // networking
  view([-0.85, 1.3, 3.3], [0.3, 0.46, 1.75], 0.4, { fov: 44, tall: { eye: [0.0, 1.45, 3.5], at: [0.3, 0.32, 1.75], fov: 48 } }), // resources
  view([-1.5, 1.75, 6.0], [0.35, 1.35, -3], 0.36, { fov: 48, tall: { eye: [-0.4, 1.9, 7.2], at: [0.2, 0.9, -3], fov: 56 } }), // the sun
];
const LAST = S.length - 1, N = 24, KINDS = 8, SEA = -12.5;
/** Where the reader's own place is: the gap nearest the way in. */
const PLACE = 0;

export async function circle(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, dawn = { value: 0 }, lit = { value: 0 }, fire = { value: 0 }, sunAt = { value: new Vector3() };
  const T = await createSet(kit, "circle", {
    stops: S,
    far: 1500,
    sway: 0.16,
    decl: /* glsl */ `uniform float uDawn, uLit, uFire; uniform vec3 uSunAt;
      float puff(vec2 p) { return abs(2.0 * n2(p) - 1.0); }
      float seaOf(vec2 p, float t) { p += vec2(0.55, 0.2) * t; return 4.6 * puff(p / 31.0 + 3.0) + 2.4 * puff(p / 13.0 - t * 0.004) + 1.15 * puff(p / 5.6 + t * 0.010) + 0.50 * puff(p / 2.5) + 0.2 * puff(p / 1.1); }
      vec3 cloudTone(float up, float high) { vec3 night = mix(vec3(0.020, 0.030, 0.060), vec3(0.115, 0.155, 0.255), up), day = mix(vec3(0.40, 0.255, 0.265), vec3(1.25, 0.80, 0.46), up); return mix(night, day, uDawn) * (0.45 + 0.75 * high); }
      float rings(vec2 m, float n) { return fract(length(m) * n); }`,
    uniforms: { uDawn: dawn, uLit: lit, uFire: fire, uSunAt: sunAt },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(d.xz + 1e-4), normalize(vec2(0.22, -1.0))), 0.0);
      vec3 blue = mix(mix(vec3(0.085, 0.115, 0.185), vec3(0.30, 0.185, 0.165), to * to * to), vec3(0.012, 0.022, 0.058), smoothstep(0.0, 0.42, y));
      vec3 gold = mix(mix(vec3(0.50, 0.36, 0.36), vec3(1.30, 0.60, 0.23), pow(to, 5.0)), mix(vec3(0.13, 0.20, 0.34), vec3(0.30, 0.31, 0.40), to), smoothstep(0.0, 0.36, y));
      vec3 c = mix(blue, gold, uDawn); c += (stars(d) + 0.5 * stars(d.yzx * 1.31)) * vec3(0.85, 0.92, 1.0) * smoothstep(0.03, 0.2, y) * (1.0 - uDawn) * 1.5;
      float streak = smoothstep(0.52, 0.80, fbm(vec2(d.x * 3.2 / (y + 0.35), y * 26.0) + 3.0)) * smoothstep(0.03, 0.10, y) * smoothstep(0.42, 0.14, y); c = mix(c, mix(vec3(0.16, 0.115, 0.14), vec3(1.5, 0.72, 0.40), uDawn), 0.55 * streak * (0.25 + 0.75 * to));
      float s = max(dot(d, uSunAt), 0.0); c += uDawn * (vec3(1.6, 0.85, 0.35) * pow(s, 60.0) * 0.5 + vec3(26.0, 17.0, 8.5) * smoothstep(0.99962, 0.99980, s)); return c; }`,
    ground: [0.05, 0.06, 0.09],
    dresses: {
      oak: { colour: 0xffffff, rough: 0.55, shine: 0.25, grain: "{ float r = h2(floor(vOwn.xz * 7.0)); diffuseColor.rgb = mix(vec3(0.40, 0.25, 0.13), vec3(0.52, 0.35, 0.20), r) * (0.62 + 0.45 * n2(vMetre * vec2(60.0, 6.0) + r * 13.0)); }" }, beam: { colour: 0xffffff, rough: 0.7, shine: 0.12, grain: "diffuseColor.rgb = vec3(0.30, 0.185, 0.105) * (0.6 + 0.5 * n2(vMetre * vec2(26.0, 3.0)));" },
      deck: { colour: 0xffffff, rough: 0.62, shine: 0.25, flat: true, grain: "{ float r = length(vWorld.xz), a = atan(vWorld.x, vWorld.z), band = floor(r / 1.32), n = floor((band + 0.7) * 1.32 * 6.2832 / 0.15); vec2 q = vec2(a / 6.2832 * n, r / 1.32); float k = h2(floor(q) + 3.0); diffuseColor.rgb = mix(vec3(0.23, 0.155, 0.095), vec3(0.34, 0.235, 0.15), k) * (0.6 + 0.45 * n2(vec2(q.x * 9.0, r * 2.4) + k * 11.0)); diffuseColor.rgb *= 1.0 - 0.72 * joint(vec2(q.x, 0.5), 0.05) - 0.6 * smoothstep(0.02 + fwidth(q.y), 0.01, abs(fract(q.y + 0.5) - 0.5)); }" },
      shingle: { colour: 0xffffff, rough: 0.85, grain: "{ vec2 q = vec2(vMetre.x / 0.16 + 0.37 * floor(length(vWorld.xz) * 2.3), 0.5); float k = h2(vec2(floor(q.x), floor(length(vWorld.xz) * 2.3))); diffuseColor.rgb = mix(vec3(0.135, 0.115, 0.10), vec3(0.235, 0.195, 0.16), k) * (0.75 + 0.35 * n2(vMetre * vec2(50.0, 7.0))) * (1.0 - 0.6 * joint(q, 0.05)); }" },
      iron: { colour: 0x24221f, rough: 0.5, metal: 0.4, shine: 0.5 }, dark: { colour: 0x15130f, rough: 0.6 }, brass: { colour: 0xb98f4f, rough: 0.32, metal: 0.8, shine: 0.9 }, paint: { colour: 0xffffff, rough: 0.45, shine: 0.35, grain: "diffuseColor.rgb = h2(floor(vOwn.xz * 3.0)) > 0.5 ? vec3(0.60, 0.115, 0.035) : vec3(0.055, 0.135, 0.11);" },
      cloth: { colour: 0xffffff, rough: 0.95, grain: "{ float k = h2(floor(vOwn.xz * 3.0) + 5.0); diffuseColor.rgb = (k < 0.4 ? vec3(0.42, 0.16, 0.075) : k < 0.7 ? vec3(0.13, 0.20, 0.17) : vec3(0.44, 0.36, 0.25)) * (0.72 + 0.35 * n2(vMetre * 120.0)); }" },
      canvas: { colour: 0xffffff, rough: 0.95, sides: true, thin: 0.25, grain: "{ float k = h2(floor(vOwn.xz * 3.0) + 9.0); vec3 a = k < 0.5 ? vec3(0.62, 0.22, 0.10) : vec3(0.16, 0.25, 0.22); diffuseColor.rgb = mix(vec3(0.70, 0.62, 0.48), a, step(0.5, fract(vMetre.x * 9.8))) * (0.85 + 0.2 * n2(vMetre * 160.0)); }" },
      bark: { colour: 0xffffff, rough: 1, grain: "diffuseColor.rgb = vec3(0.16, 0.115, 0.08) * (0.4 + 0.95 * n2(vMetre * vec2(34.0, 5.0)));" }, rings: { colour: 0xffffff, rough: 0.8, grain: "diffuseColor.rgb = vec3(0.52, 0.37, 0.215) * (0.72 + 0.3 * smoothstep(0.2, 0.8, rings(vWorld.xz - vOwn.xz + 0.02, 62.0)));" },
      stone: { colour: 0xffffff, rough: 0.9, grain: "diffuseColor.rgb = vec3(0.36, 0.33, 0.29) * (0.65 + 0.5 * n2(vMetre * 9.0) + 0.15 * n2(vMetre * 60.0));" },
      bulb: { colour: 0xffe3b0, glow: "own = vec3(6.0, 3.1, 1.15) * (0.03 + smoothstep(0.0, 0.04, uLit - fract(atan(vOwn.x, vOwn.z) / 6.2832 + 0.5))) * mix(1.0, 0.45, uDawn);" },
      flame: { colour: 0xffffff, sides: true, glass: 0.99, vert: "uniform float uFire;", move: "transformed.y = 0.32 + (transformed.y - 0.32) * (0.35 + 0.65 * uFire);", grain: "diffuseColor = vec4(0.0);", glow: "{ float x = fract(vMetre.x) - 0.5, y = vMetre.y, k = floor(vMetre.x / 3.0), t = uTime; x += (n2(vec2(k * 7.0, y * 2.2 - t * 1.7)) - 0.5) * 0.34 * y; float n = 0.62 * n2(vec2(x * 7.0 + k * 9.0, y * 3.4 - t * 2.9)) + 0.38 * n2(vec2(x * 17.0, y * 8.0 - t * 4.6)); float w = 0.46 * pow(1.0 - y, 0.8) * smoothstep(-0.12, 0.16, y) + 0.02; float f = smoothstep(0.0, 0.55, (1.0 - abs(x) / w) * 0.85 + (n - 0.62) * 1.25 - y * 0.18) * uFire; own = mix(vec3(2.4, 0.50, 0.06), vec3(6.0, 3.3, 1.1), f * f); diffuseColor.a = f * 0.62 * smoothstep(1.0, 0.8, y); }" },
      coal: { colour: 0xffffff, rough: 1, grain: "diffuseColor.rgb = vec3(0.05, 0.042, 0.038) * (0.5 + n2(vMetre * 30.0));", glow: "own = vec3(5.2, 1.35, 0.18) * uFire * smoothstep(0.30, 0.85, n2(vMetre * 16.0 + vec2(0.0, uTime * 0.12)) + 0.16 * sin(uTime * 1.3 + vWorld.x * 9.0));" },
      paper: { colour: 0xe2d3b4, rough: 0.9 }, book: { colour: 0xffffff, rough: 0.75, grain: "{ float k = h1(floor((vWorld.x - vOwn.x) * 22.0) + 3.0); diffuseColor.rgb = (k < 0.25 ? vec3(0.44, 0.13, 0.05) : k < 0.5 ? vec3(0.09, 0.17, 0.145) : k < 0.75 ? vec3(0.52, 0.42, 0.27) : vec3(0.20, 0.11, 0.07)) * (0.8 + 0.25 * n2(vMetre * 40.0)); }" },
      pine: { colour: 0xffffff, rough: 1, sides: true, grain: "diffuseColor.rgb = mix(vec3(0.030, 0.062, 0.046), vec3(0.085, 0.125, 0.075), n2(vMetre * vec2(18.0, 3.0))) * (0.6 + 0.5 * n2(vOwn.xz));" },
      rock: { colour: 0xffffff, rough: 0.95, grain: "{ vec2 q = vWorld.xz * 0.7 + vWorld.y * vec2(0.5, 0.9); float n = fbm(q), band = fbm(vec2(vWorld.y * 1.7 + n * 1.6, 3.0)); vec3 wn = inverseTransformDirection(normalize(vNormal), viewMatrix); diffuseColor.rgb = mix(vec3(0.12, 0.105, 0.095), vec3(0.34, 0.30, 0.26), 0.45 * band + 0.75 * n) * (0.7 + 0.4 * n2(vWorld.xz * 6.0 + vWorld.y * 4.0)); float moss = smoothstep(0.74, 0.90, wn.y + 0.3 * (n - 0.4)) * smoothstep(-6.0, -3.0, vWorld.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.105, 0.125, 0.060) * (0.55 + 0.8 * n2(vWorld.xz * 5.0)), moss); }", glow: "{ float m = smoothstep(-6.6, -10.2, vWorld.y + 2.4 * (fbm(vWorld.xz * 0.35 + uTime * 0.03) - 0.4)); diffuseColor.rgb *= 1.0 - m; own = cloudTone(0.55, 0.6) * m; }" },
      peak: { colour: 0xffffff, rough: 1, flat: true, grain: "{ vec3 wn = inverseTransformDirection(normalize(vNormal), viewMatrix); float s = smoothstep(0.42, 0.62, wn.y + 0.35 * (fbm(vWorld.xz * 0.05) - 0.4)) * smoothstep(4.0, 32.0, vWorld.y); diffuseColor.rgb = mix(vec3(0.115, 0.105, 0.11) * (0.6 + 0.8 * fbm(vWorld.xz * 0.12)), vec3(0.72, 0.74, 0.80), s); }", glow: "{ float m = smoothstep(3.0, -9.0, vWorld.y + 9.0 * (fbm(vWorld.xz * 0.03) - 0.4)); diffuseColor.rgb *= 1.0 - m; own = cloudTone(0.5, 0.62) * m; }" },
      sea: { colour: 0x000000, rough: 1, flat: true, vert: "float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }", move: "{ vec2 p = transformed.xz + vec2(0.55, 0.2) * uTime; float t = uTime; float h = 4.6 * abs(2.0 * ns(p / 31.0 + 3.0) - 1.0) + 2.4 * abs(2.0 * ns(p / 13.0 - t * 0.004) - 1.0) + 1.15 * abs(2.0 * ns(p / 5.6 + t * 0.010) - 1.0); vec2 e = abs(transformed.xz - vec2(0.0, -70.0)); transformed.y += h * smoothstep(150.0, 110.0, max(e.x, e.y)); }",
        glow: "{ vec2 p = vWorld.xz; float far = length(vWorld - cameraPosition), e = 0.35 + far * 0.012, t = uTime, h = seaOf(p, t); vec3 wn = normalize(vec3(h - seaOf(p + vec2(e, 0.0), t), e * 1.35, h - seaOf(p + vec2(0.0, e), t))); vec3 l = normalize(mix(vec3(-0.45, 0.62, 0.25), uSunAt + vec3(0.0, 0.22, 0.0), uDawn)); float up = clamp(0.5 + 0.5 * dot(wn, l), 0.0, 1.0); own = cloudTone(up * up, smoothstep(0.2, 6.6, h)); own += vec3(0.9, 0.42, 0.16) * uDawn * pow(max(dot(normalize(vWorld - cameraPosition), uSunAt), 0.0), 14.0) * (0.3 + smoothstep(1.0, 6.0, h)); }" },
    },
    sun: { dir: [-0.45, 0.62, 0.25], colour: 0x9fb6e6, power: 1, reach: 11 },
    fill: { sky: 0x5c74a8, ground: 0x2b2a35, power: 0.6 },
    lamps: 3,
    finish: { shafts: 0, bloom: 0.35, knee: 1.2, reach: 7 },
  });
  const { air, look, sun, fill, place } = T, rnd = seeded(41), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(1, 1, 1), UP = new Vector3(0, 1, 0);

  // ---- the cliff, the cloud below it, and the mountains that stand out of the cloud ----
  const wave = (x: number, z: number) => Math.sin(x * 0.61 + 1.3 * Math.sin(z * 0.37)) * Math.cos(z * 0.53 + x * 0.21), spine = (z: number) => 5.5 * smooth(10, 40, z) - 3 * smooth(30, 70, z);
  const rise = (x: number, z: number) => { const d = z > -1 ? Math.abs(x - spine(z)) : Math.hypot(x, (z + 1) * 1.2), w = 5.6 + 0.10 * Math.max(0, z) + 1.3 * wave(x * 0.6, z * 0.6), top = -0.95 - 1.9 * smooth(9, 17, z) + 9 * smooth(26, 70, z) + 0.22 * wave(x, z) * smooth(8, 12, z); const c = clamp((d - w) / 11), steep = 1 - (1 - c) * (1 - c); return top - 27 * steep - 1.1 * Math.abs(wave(x * 1.7 + 4, z * 1.5)) * smooth(0, 0.12, c) - 0.25 * smooth(0, 3, 8 - Math.hypot(x, z)); };
  T.land("rock", -34, 40, -22, 76, rise, big ? 130 : 90, big ? 170 : 110);
  T.land("sea", -150, 150, -220, 80, () => SEA, big ? 136 : 90, big ? 136 : 90); T.land("sea", -1300, 1300, -1300, 700, () => SEA - 1.4, 8, 8);
  const ridge = (x: number, z: number) => { let h = 0, a = 1, k = 0.0062; for (let i = 0; i < 5; i++) { h += a * (1 - Math.abs(Math.sin(x * k + i * 2.1 + 1.4 * Math.sin(z * k * 0.7 + i))) ** 0.8) * (1 - 0.5 * Math.abs(Math.cos(z * k * 1.3 + i * 1.7))); a *= 0.5; k *= 2.03; } return h; };
  T.land("peak", -900, 900, -860, -330, (x, z) => { const edge = smooth(-330, -470, z) * smooth(-860, -700, z), open = 0.35 + 0.65 * smooth(40, 330, Math.abs(x - 90)); return -40 + 128 * ridge(x, z) * edge * open; }, big ? 130 : 90, big ? 44 : 30);
  const on = (x: number, z: number) => rise(x, z) - 0.15;
  place("pine", [[-7.6, on(-7.6, 13), 13, 0.4, 0.72], [-4.4, on(-4.4, 27), 27, 1.9, 1], [12.4, on(12.4, 27), 27, 2.6, 0.95], [14.5, on(14.5, 36), 36, 4.1, 1.15], [-2.5, on(-2.5, 38), 38, 5, 1.2]]); place("pine2", [[-6.1, on(-6.1, 15.2), 15.2, 1.2, 0.75], [-9.2, on(-9.2, 17), 17, 3, 0.8], [11, on(11, 22), 22, 0.3, 0.9], [9.6, on(9.6, 13.6), 13.6, 3.3, 0.55], [-6.6, on(-6.6, 23), 23, 4.2, 1]]);
  place("rock", Array.from({ length: 26 }, (_, i) => { const z = 9 + rnd() * 16, x = spine(z) + (i % 2 ? 1 : -1) * (2.4 + rnd() * 5); return [x, on(x, z), z, rnd() * 6.3, 0.18 + 0.5 * rnd() ** 2]; }));
  place("step", [0, 1, 2].map((i) => [0, -0.32 - 0.27 * i - 0.04, 8.12 + 0.46 * i, (rnd() - 0.5) * 0.06]));

  // ---- the pavilion ----
  const T0 = Math.PI / 12, twelve = Array.from({ length: 12 }, (_, i) => T0 + (i * Math.PI) / 6);
  place("deck", [[0, 0, 0]]); place("roof", twelve.map((a) => [0, 0, 0, a])); place("post", twelve.map((a) => [0, 0, 0, a])); place("rail", twelve.filter((a) => Math.abs(((a / Math.PI) % 2) - 1) > 0.09).map((a) => [0, 0, 0, a]));
  const bulbs: number[][] = [], corner = (i: number) => { const a = twelve[i % 12]; return new Vector3(Math.sin(a) * 6.72, 3.3, Math.cos(a) * 6.72); };
  for (let i = 0; i < 12; i++) { const a = corner(i), b = corner(i + 4), m = a.clone().lerp(b, 0.5).setY(2.86), c = new CatmullRomCurve3([a, a.clone().lerp(b, 0.25).setY(2.98), m, a.clone().lerp(b, 0.75).setY(2.98), b]); T.own(new TubeGeometry(c, 26, 0.006, 5), "dark", false); for (let j = 0; j < 9; j++) { const p = c.getPointAt((j + 0.6) / 9.2); bulbs.push([p.x, p.y, p.z, 0, 1.1]); } }
  place("bulb", bulbs, false); place("bowl", [[0, 0, 0]]); place("flame", [[0, 0, 0]], false);
  const chest = [0.3, 0, 1.75]; place("trunk", [[chest[0], 0, chest[2], 0.12]]); const lid = T.one("lid"); lid.position.set(chest[0] - 0.28 * Math.sin(0.12), 0.47, chest[2] - 0.28 * Math.cos(0.12)); lid.rotation.order = "YXZ"; lid.rotation.y = 0.12;

  // ---- the seats ----
  const kinds = Array.from({ length: KINDS }, (_, i) => T.many(`seat${i}`, N / KINDS)), order = [2, 0, 5, 1, 6, 3, 7, 4];
  const seats = Array.from({ length: N }, (_, i) => { const k = (i * 5 + (i >> 3) * 3) % 8, far = i === PLACE ? 1 : 0; return { k: i === PLACE ? order[3] : order[k], n: 0, a: Math.PI * (2 * i) / N + (rnd() - 0.5) * 0.035, r: 3.92 + (rnd() - 0.5) * 0.16, turn: (rnd() - 0.5) * 0.24, from: [(rnd() - 0.5) * 0.5, 5.75 + rnd() * 0.5, (rnd() - 0.5) * 2.4], when: far ? 4.35 : i % 5 === 2 ? -1 : 0.2 + 1.45 * ((i * 7) % N) / N }; });
  { const used = Array(KINDS).fill(0), full = N / KINDS; for (const q of seats) { while (used[q.k] >= full) q.k = (q.k + 1) % KINDS; q.n = used[q.k]++; } }
  const flown = T.flock({ count: big ? 16 : 9, at: [-20, 3, -60], round: 34, size: 0.5, speed: 0.06, colour: [0.02, 0.018, 0.02] });

  let now = 0, warm = 0, beat = 0, nudge = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42;
  const things: Thing[] = [
    { at: new Vector3(0, 0.9, 0), r: 1.2, hover: 0, on: () => now > 0.6 && Math.abs(now - 4) > 0.4, act: () => { warm = 1; } }, { at: new Vector3(chest[0], 0.4, chest[2]), r: 0.8, hover: 0, on: by(4), act: () => { nudge = 1; } }, { at: new Vector3(0, 1.8, 0), r: 6, hover: 0, on: by(0), act: () => { warm = 1; } },
  ];
  sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, soon: 1, "plan-1": 2, "plan-2": 3, "plan-3": 4, close: 5 },
    drift: { close: 0.015 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, d = smooth(4.1, 4.85, s); warm = Math.max(0, warm - dt * 0.3); nudge = Math.max(0, nudge - dt * 0.35); dawn.value = d;
      for (const q of seats) { const u = smooth(q.when, q.when + 0.62, s), a = q.a + q.from[0] * (1 - u) * 0.5, r = mix(q.from[1], q.r, u); kinds[q.k].set(q.n, M.compose(P.set(Math.sin(a) * r, 0.05 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0), Math.cos(a) * r), Q.setFromAxisAngle(UP, a + Math.PI + q.turn + q.from[2] * (1 - u)), K.setScalar(1))); }
      fire.value = (0.42 + 0.33 * smooth(0.5, 1.6, s) + 0.25 * smooth(2.2, 3, s) + 0.45 * warm) * (1 - 0.35 * d); lit.value = Math.max(0.06, 0.10 + 0.95 * smooth(2.25, 3.05, s)) + 0.5 * warm; const open = 0.62 * smooth(3.5, 4.0, s) * (1 - 0.4 * smooth(4.2, 4.7, s)) + 0.5 * nudge; lid.rotation.x = -open;

      const box = during(3.4, 3.9, 4.1, 4.5, s), over = during(1.4, 1.9, 2.1, 2.6, s) + smooth(0.6, 0.2, s) + smooth(4.4, 5, s);
      T.ride(f, { side: 0.96, foot: 0.95, near: mix(mix(mix(0.8, 3, over), 0.35, box), 0.3, d), far: mix(mix(mix(6, 13, over), 1.7, box), 2.2, d), colour: [mix(0.0105, 0.82, d), mix(0.0085, 0.75, d), mix(0.0075, 0.625, d)], left: [mix(0.40, 0.27, over), mix(0.65, 0.46, over)], right: [0.42, 0.64] });
      const east = smooth(4.25, 5, s); sunAt.value.set(0.17, mix(-0.01, 0.105, east), -1).normalize();
      if (d < 0.35) { sun.color.setRGB(0.46, 0.58, 0.95); sun.intensity = 1.7 * (1 - d / 0.35); sun.target.position.set(0, 0, 0); sun.position.set(-18, 25, 10); } else { sun.color.setRGB(1.0, 0.60, 0.30); sun.intensity = 4.2 * smooth(0.35, 1, d); sun.target.position.set(0, 0, 1); sun.position.copy(sunAt.value).multiplyScalar(40).add(P.set(0, 4.2, 1)); }
      fill.color.setRGB(mix(0.12, 0.66, d), mix(0.18, 0.56, d), mix(0.38, 0.56, d)); fill.groundColor.setRGB(mix(0.035, 0.42, d), mix(0.035, 0.28, d), mix(0.055, 0.20, d)); fill.intensity = mix(1.35, 1.25, d);
      const w = fire.value * (0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 7.3)) * (1 - 0.5 * d), l = clamp(lit.value) * (1 - 0.6 * d); T.lamp(0, 0, 1.0, 0, 4.4 * w, 1.75 * w, 0.48 * w, 0.16); T.lamp(1, 0, 3.3, 0, 1.5 * l, 0.85 * l, 0.36 * l, 0.05); const c = during(3.5, 4, 4.1, 4.6, s); T.lamp(2, -0.5, 1.3, 2.7, 1.6 * c, 0.95 * c, 0.5 * c, 0.7);
      air.body.value.set(mix(0.0021, 0.0011, d), 0.012, SEA, 14); air.colour.value.setRGB(mix(0.060, 0.52, d), mix(0.082, 0.36, d), mix(0.140, 0.32, d)); air.glow.value.setRGB(mix(0.10, 1.0, d), mix(0.06, 0.55, d), mix(0.055, 0.24, d));
      flown.mesh.visible = d > 0.05 || s < 0.6;
      look.exposure = mix(1.5, 0.98, d); look.contrast = 0.30; look.saturation = 1.06; look.vignette = mix(0.24, 0.12, d); look.veilColour.setRGB(mix(0.0105, 0.83, d), mix(0.0085, 0.765, d), mix(0.0075, 0.65, d)); sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
    },
    dispose: T.dispose,
  };
}
