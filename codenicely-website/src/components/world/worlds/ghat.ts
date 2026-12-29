/**
 * "The journey of creation: one load" (/case-studies/vahak).
 *
 * One painted lorry takes on its load at a godown after dark, climbs a mountain
 * road bend by bend, reaches the pass as the night thins, and there the plain
 * opens with every other road, town and lorry on it. It comes down in the day,
 * delivers, and at dusk the whole country of roads is alight. An invented road:
 * neither the lorries, the godown nor the network are records of real ones.
 *
 * Metres; the climb faces +z, the pass is at z = -130, the plain runs on from
 * z = -400. `u` is the lorry's place along the road. Parts: tools/worlds/ghat.py.
 */
import { BufferGeometry, CatmullRomCurve3, Euler, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

// ---- the road: along the yard, four bends up, over the pass and down to the plain ----
const WAY: V3[] = [[-110, 0, 52], [-60, 0, 49], [-10, 0, 48], [36, 0.6, 47], [66, 3, 43], [82, 5.6, 32], [80, 7.6, 19], [62, 9.4, 11], [30, 12, 9], [-10, 15.4, 7], [-44, 18.6, 3], [-60, 20.8, -6], [-59, 22.6, -18], [-42, 24.6, -25], [-8, 27.6, -28], [28, 31, -31], [58, 34, -36], [71, 36.4, -46], [67, 38.4, -57], [48, 40.4, -63], [20, 43.4, -66], [-8, 46.6, -71], [-24, 49.4, -82], [-22, 52, -95], [-8, 54.6, -108], [6, 56.6, -122], [12, 57.4, -138], [8, 55.6, -160], [-10, 49, -194], [-34, 38, -236], [-40, 26, -284], [-18, 13, -336], [10, 4, -388], [18, 0.6, -440], [16, 0, -520], [14, 0, -640], [14, 0, -800], [14, 0, -960], [40, 0, -1100], [120, 0, -1260], [160, 0, -1500]];
const road = new CatmullRomCurve3(WAY.map((p) => new Vector3(...p)), false, "centripetal");
road.arcLengthDivisions = 900;
const LONG = road.getLength(), SAMPLES = road.getSpacedPoints(900);
/** How far along the road the place nearest to (x, z) is. */
const markAt = (x: number, z: number) => { let b = 0, d = 1e9; SAMPLES.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; b = i; } }); return (b / 900) * LONG; };
const TMP = new Vector3(), DIR = new Vector3();
/** The left-hand lane at `m` metres along, and which way it runs. */
const onRoad = (m: number, lane: number, out: Vector3, dir: Vector3) => { const t = clamp(m / LONG); road.getPointAt(t, out); road.getTangentAt(t, dir); const l = Math.hypot(dir.x, dir.z); out.x += (dir.z / l) * lane; out.z -= (dir.x / l) * lane; return out; };

const h1 = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p: number, q: number) => h1(p + q * 57.3); return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
const rough = (x: number, z: number) => vn(x * 0.021, z * 0.021) * 0.55 + vn(x * 0.06, z * 0.06) * 0.27 + vn(x * 0.17, z * 0.17) * 0.12 + vn(x * 0.4, z * 0.4) * 0.06;
/** The mountain without its road. */
const bare = (x: number, z: number) => {
  const up = z > 24 ? 0 : z > -120 ? 58 * smooth(24, -124, z) : 58 * smooth(-430, -140, z);
  const ridge = Math.exp(-(((z + 128) / 96) ** 2)), away = Math.abs(x - 8);
  return up + ridge * (smooth(22, 150, away) * 62 + 14) * (0.25 + 1.3 * rough(x + 40, z)) + (rough(x, z) - 0.5) * 16 * smooth(46, 10, z) * smooth(-440, -380, z) + smooth(110, 230, away) * 26 * rough(x * 0.7, z * 0.7) * smooth(-440, -360, z) - 6 * smooth(82, 130, z);
};
const X0 = -270, Z0 = -450, CELL = 3, NX = 180, NZ = 196;

/** Where the load is at each stop, then the camera seen from it. */
const YARD = markAt(-9, 48);
const AT = [YARD, YARD, YARD + 34, markAt(40, 10), markAt(-58, -12), markAt(20, -30), markAt(9, -130), markAt(-10, -194), markAt(-18, -336), markAt(15, -590), markAt(14, -790), markAt(14, -960)];
const from = (i: number, eye: V3, see: V3, put: number, fov: number, tall?: { eye?: V3; at?: V3; fov?: number }) => {
  const p = onRoad(AT[i], 1.75, TMP, DIR), add = (q: V3): V3 => [p.x + q[0], p.y + q[1], p.z + q[2]];
  return view(add(eye), add(see), put, { fov, tall: tall && { eye: tall.eye && add(tall.eye), at: tall.at && add(tall.at), fov: tall.fov } });
};
const STOPS = [
  from(0, [13.5, 1.2, 10.5], [0.6, 2.3, 0], 0.36, 40, { eye: [15, 3.4, 12], at: [0.8, 2.2, 0], fov: 50 }),
  from(1, [9.4, 0.5, 2.9], [3, 1.9, 0], 0.46, 38, { eye: [11, 1.6, 4.5], at: [2, 2.0, 0], fov: 46 }),
  from(2, [-17, 4.2, 10], [6, 5, -8], 0.36, 46, { eye: [-16, 6, 13], at: [6, 4, -6], fov: 58 }),
  from(3, [-15, 4.6, 12.5], [0, 1.6, 0], 0.4, 42, { eye: [-15, 8, 25], at: [0, 0, 0], fov: 50 }),
  from(4, [30, 21, 27], [2, -1, -2], -0.38, 42, { eye: [20, 26, 32], at: [0, -2, 0], fov: 50 }),
  from(5, [-13, 2.6, 12], [2, 2.4, 0], 0.42, 42, { eye: [-14, 5, 15], at: [2, 1, 0], fov: 52 }),
  from(6, [2.4, 5.6, 21], [-1, 2.4, -8], -0.3, 48, { eye: [0, 8, 24], at: [0, 0, -10], fov: 58 }),
  from(7, [30, 34, 34], [-20, -40, -190], 0.3, 48, { eye: [16, 34, 34], at: [-10, -50, -190], fov: 60 }),
  from(8, [-10, 84, -10], [40, -30, -420], 0.32, 50, { eye: [0, 90, 0], at: [30, -60, -420], fov: 62 }),
  from(9, [-15, 2.6, -17], [0, 2, 2], 0.42, 40, { eye: [-13, 5, -20], at: [0, 1, 2], fov: 52 }),
  from(10, [10.5, 1.5, -13], [-1, 2.5, 0], 0.4, 42, { eye: [9, 3, -16], at: [-1, 2.2, 0], fov: 54 }),
  from(11, [-26, 74, 46], [30, -40, -330], 0.32, 48, { eye: [0, 66, 80], at: [30, -90, -330], fov: 62 }),
];
/** Oncoming lorries pull off into the yard from here, behind whoever is watching. */
const BEND = markAt(74, 38);
const LAST = STOPS.length - 1;

export async function ghat(kit: WorldKit): Promise<World> {
  const hour = { value: 0 }, lit = { value: 1 }, head = { value: new Vector3() }, headTo = { value: new Vector3(0, 0, -1) }, beam = { value: 1 }, big = kit.tier === 2;
  const T = await createSet(kit, "ghat", {
    stops: STOPS,
    far: 5200,
    sway: 0.4,
    // uHour: 0 night, 1 first light, 2 day, 3 dusk.
    decl: `uniform float uHour, uLit, uBeam; uniform vec3 uHead, uHeadTo; varying float vTone, vId;
      float beamed(vec3 p) { vec3 q = p - uHead; float l = length(q) + 0.01, c = dot(q / l, uHeadTo); return uBeam * smoothstep(0.80, 0.985, c) * 60.0 / (14.0 + l * l * 0.35) * smoothstep(0.5, 3.0, l); }
      float dayOf() { return smoothstep(0.7, 2.0, uHour) * (1.0 - smoothstep(2.1, 3.0, uHour)); }`,
    uniforms: { uHour: hour, uLit: lit, uHead: head, uHeadTo: headTo, uBeam: beam },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.045, 0.075, 0.105), vec3(0.008, 0.016, 0.038), smoothstep(0.0, 0.5, y));
      vec3 dawn = mix(mix(vec3(1.05, 0.56, 0.36), vec3(0.50, 0.40, 0.46), smoothstep(0.0, 0.14, y)), vec3(0.09, 0.19, 0.31), smoothstep(0.06, 0.6, y)); dawn = mix(mix(vec3(0.24, 0.33, 0.42), vec3(0.07, 0.15, 0.27), smoothstep(0.0, 0.5, y)), dawn, 0.25 + 0.75 * to);
      vec3 noon = mix(vec3(0.86, 0.86, 0.79), vec3(0.23, 0.45, 0.62), smoothstep(0.0, 0.55, y)) + vec3(0.2, 0.12, 0.02) * to * (1.0 - y);
      vec3 dusk = mix(mix(vec3(1.10, 0.40, 0.15), vec3(0.36, 0.20, 0.25), smoothstep(0.0, 0.15, y)), vec3(0.03, 0.06, 0.13), smoothstep(0.06, 0.55, y)); dusk = mix(dusk * vec3(0.35, 0.5, 0.8), dusk, 0.15 + 0.85 * to);
      vec3 c = uHour < 1.0 ? mix(night, dawn, uHour) : uHour < 2.0 ? mix(dawn, noon, uHour - 1.0) : mix(noon, dusk, uHour - 2.0);
      float k = clouds(d, 0.5, uTime * 0.0018), dark = 1.0 - smoothstep(0.2, 1.0, uHour);
      c = mix(c, c * 1.15 + vec3(0.30, 0.17, 0.10) * to * (1.0 - dark) + 0.02, k * 0.7); c += stars(d) * (dark + 0.3 * smoothstep(2.6, 3.0, uHour)) * (1.0 - k) * smoothstep(0.03, 0.3, y);
      float s = max(dot(d, uToSun), 0.0); c += vec3(1.0, 0.56, 0.26) * (pow(s, 60.0) * 0.5 + pow(s, 1600.0) * 8.0) * smoothstep(0.7, 1.2, uHour); return c; }`,
    ground: [0.07, 0.07, 0.06],
    dresses: {
      hill: { colour: 0x5d6b3c, flat: true, grain: "{ float up = normalize(vNormal).y; vec3 q = vWorld; float n = fbm(q.xz * 0.11), m = n2(q.xz * 1.7), g = n2(q.xz * 9.0); vec3 grass = mix(vec3(0.105, 0.145, 0.058), vec3(0.27, 0.255, 0.115), n) * (0.72 + 0.35 * m + 0.25 * g); float lay = n2(vec2(q.y * 0.9 + n * 3.0, 3.0)); vec3 rock = mix(vec3(0.17, 0.135, 0.105), vec3(0.36, 0.29, 0.22), lay) * (0.65 + 0.5 * n2(vec2(q.x + q.z, q.y * 2.0) * 0.9)); float steep = smoothstep(0.80, 0.62, up + (m - 0.5) * 0.16); diffuseColor.rgb = mix(grass, rock, steep); }", glow: "own = diffuseColor.rgb * vec3(3.4, 2.7, 1.7) * beamed(vWorld);" },
      yard: { colour: 0x8b7458, flat: true, rough: 0.75, shine: 0.25, grain: "diffuseColor.rgb *= 0.55 + 0.4 * fbm(vWorld.xz * 0.5) + 0.22 * n2(vWorld.xz * 11.0); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.35, 0.0, abs(abs(vWorld.z - 46.0) - 1.05)) * n2(vWorld.xz * vec2(0.3, 3.0));", glow: "own = diffuseColor.rgb * vec3(3.4, 2.7, 1.7) * beamed(vWorld);" },
      road: { colour: 0x33312f, flat: true, rough: 0.6, shine: 0.6, grain: "{ float x = vMetre.x, w = fwidth(x) + 0.01; diffuseColor.rgb *= 0.72 + 0.35 * n2(vMetre * vec2(18.0, 14.0)) + 0.2 * n2(vMetre * vec2(1.2, 0.08)); float e = smoothstep(0.07 + w, 0.07, abs(abs(x) - 3.15)), c = smoothstep(0.06 + w, 0.06, abs(x)) * step(fract(vMetre.y / 6.0), 0.5); float far = clamp(1.4 - w * 3.0, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.70, 0.62), max(e, c) * far * (0.55 + 0.4 * n2(vWorld.xz * 5.0))); float dirt = smoothstep(3.2, 3.75, abs(x) + 0.5 * n2(vWorld.xz * 1.3) - 0.2); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.155, 0.105), dirt); }", glow: "own = diffuseColor.rgb * vec3(4.6, 3.7, 2.4) * beamed(vWorld);" },
      plain: { colour: 0x6b6a3a, flat: true, grain: "{ vec2 p = vWorld.xz; p += 14.0 * (vec2(n2(p * 0.006), n2(p * 0.006 + 9.0)) - 0.5); vec2 q = p / vec2(62.0, 44.0); q.x += 0.4 * floor(q.y); vec2 id = floor(q), fr = abs(fract(q) - 0.5); float r = h2(id + 3.0); vec3 c = r < 0.3 ? vec3(0.115, 0.145, 0.05) : r < 0.5 ? vec3(0.255, 0.215, 0.08) : r < 0.68 ? vec3(0.21, 0.15, 0.085) : r < 0.86 ? vec3(0.145, 0.165, 0.065) : vec3(0.30, 0.25, 0.125); float fw = max(fwidth(q.x), fwidth(q.y)); c *= 0.80 + 0.3 * smoothstep(0.3, 0.7, abs(fract(q.x * 56.0) - 0.5) * 2.0) * clamp(1.0 - fw * 60.0, 0.0, 1.0); c *= 0.75 + 0.4 * n2(vWorld.xz * 3.1) * (0.5 + n2(vWorld.xz * 11.0)); float hedge = smoothstep(0.44 - fw, 0.49, max(fr.x, fr.y)) * step(0.35, n2(vWorld.xz * 0.09)); c = mix(c, vec3(0.05, 0.085, 0.035), hedge * clamp(1.4 - fw * 2.0, 0.25, 1.0)); diffuseColor.rgb = c * (0.8 + 0.3 * n2(vWorld.xz * 0.5)); }", glow: "own = diffuseColor.rgb * vec3(3.4, 2.7, 1.7) * beamed(vWorld);" },
      far: { colour: 0x55624a, flat: true, grain: "diffuseColor.rgb *= 0.7 + 0.5 * fbm(vWorld.xz * 0.01);" },
      net: { colour: 0x3a3732, flat: true, vert: "attribute float aId; varying float vId;", move: "vId = aId;", grain: "", glow: `{ float x = abs(vMetre.x), a = 1.0 - smoothstep(0.35, 1.0, x), l = vMetre.y; float dir = vMetre.x > 0.0 ? 1.0 : -1.0, c = l / 34.0 - dir * uTime * (0.38 + 0.1 * h1(vId)), i = floor(c), fr = fract(c); float dot_ = step(0.42, h2(vec2(i, vId * 7.0 + dir))) * smoothstep(0.34, 0.0, abs(fr - 0.5)); vec3 lamp = dir > 0.0 ? vec3(2.4, 1.7, 0.9) : vec3(2.4, 0.42, 0.12); float n = 1.0 - dayOf() * 0.86; own = (vec3(0.95, 0.42, 0.12) * a * 0.32 + lamp * dot_ * (1.0 - smoothstep(0.55, 1.0, x))) * uLit * n * smoothstep(-0.1, 0.35, uLit - 0.7 * smoothstep(-500.0, -3600.0, vWorld.z)); }` },
      house: { colour: 0xb9a688, grain: "vec3 wd = vec3(0.0); { vec2 q = vMetre; float t = h2(floor(vWorld.xz / 9.0)); vec3 c = t < 0.3 ? vec3(0.62, 0.50, 0.37) : t < 0.55 ? vec3(0.55, 0.56, 0.49) : t < 0.8 ? vec3(0.66, 0.60, 0.50) : vec3(0.42, 0.27, 0.19); wd = q.y < -5.0 ? vec3(0.0) : windows(q, vec2(2.7, 3.1), vec2(1.5, 1.7)); wd.y = h2(floor(q / vec2(2.7, 3.1)) + floor(vWorld.xz / 9.0)); diffuseColor.rgb = mix(c * 0.8, vec3(0.05), wd.x); }", glow: "own = vec3(2.4, 1.35, 0.5) * wd.x * step(0.45, wd.y) * uLit * (1.0 - 0.95 * dayOf());" },
      cabp: { colour: 0x0f5f63, rough: 0.32, shine: 0.9, grain: "{ float t = h1(floor(vOwn.x * 0.37 + vOwn.z * 0.11) * 0.0 + vTone * 9.0); diffuseColor.rgb = t < 0.4 ? vec3(0.025, 0.155, 0.165) : t < 0.7 ? vec3(0.46, 0.115, 0.03) : vec3(0.50, 0.29, 0.045); }", vert: "varying float vTone;", move: "vTone = fract(float(gl_InstanceID) * 0.618);" },
      art: { colour: 0xffffff, rough: 0.4, shine: 0.6, grain: "{ vec2 q = vMetre / 0.215; vec2 f = abs(fract(q) - 0.5); float d = f.x + f.y, fw = clamp(1.5 - max(fwidth(q.x), fwidth(q.y)) * 1.8, 0.0, 1.0); vec2 id = floor(q); float r = mod(id.x + id.y, 3.0); vec3 a = vec3(0.55, 0.30, 0.03), c = r < 0.5 ? vec3(0.42, 0.055, 0.025) : r < 1.5 ? vec3(0.02, 0.20, 0.20) : vec3(0.05, 0.11, 0.32); vec3 p = mix(a, c, step(d, 0.42)); p = mix(p, vec3(0.80, 0.72, 0.55), step(d, 0.20)); p = mix(p, vec3(0.50, 0.08, 0.03), step(length(f), 0.07)); diffuseColor.rgb = mix(vec3(0.32, 0.20, 0.07), p, fw) * (0.75 + 0.3 * n2(vMetre * 9.0)); }" },
      plank: { colour: 0x6b4a2c, grain: "diffuseColor.rgb *= 0.55 + 0.5 * n2(vMetre * vec2(60.0, 2.0)) + 0.15 * n2(vMetre * 7.0);" },
      wood: { colour: 0x5b3d24, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(60.0, 2.0));" },
      dark: { colour: 0x121211 }, chrome: { colour: 0xb6b8b8, rough: 0.2, metal: 0.8, shine: 1 }, steel: { colour: 0x55524c, rough: 0.5, shine: 0.4 }, tyre: { colour: 0x151413 }, rope: { colour: 0x7c5a30 },
      glass: { colour: 0x0c1214, rough: 0.08, shine: 1.4 },
      head: { colour: 0xfff2d8, glow: "own = vec3(7.0, 5.4, 3.4) * mix(1.0, 0.12, dayOf()) * (0.25 + 0.75 * max(dot(-v, wn), 0.0));" },
      tail: { colour: 0x5a0a05, glow: "own = vec3(3.0, 0.2, 0.06) * mix(1.0, 0.25, dayOf());" },
      marker: { colour: 0xc87820, glow: "{ float r = h1(floor(vMetre.y * 0.0) + floor(vWorld.x * 2.9 + vWorld.z * 2.9)); own = (r < 0.5 ? vec3(2.6, 1.0, 0.16) : vec3(0.35, 1.7, 0.9)) * mix(1.0, 0.06, dayOf()); }" },
      sack: { colour: 0xb59a68, grain: "diffuseColor.rgb *= 0.62 + 0.22 * n2(vWorld.xz * 6.0 + vWorld.y * 5.0) + 0.12 * step(0.5, fract(vMetre.x * 60.0)) + 0.12 * step(0.5, fract(vMetre.y * 60.0));" },
      cot: { colour: 0xc9b487, grain: "diffuseColor.rgb *= 0.5 + 0.5 * step(0.35, fract((vMetre.x + vMetre.y) * 14.0)) * step(0.35, fract((vMetre.x - vMetre.y) * 14.0));" },
      tarp: { colour: 0x2f4a52, sides: true, rough: 0.55, shine: 0.5, grain: "diffuseColor.rgb *= 0.7 + 0.45 * n2(vMetre * vec2(3.0, 5.0)); diffuseColor.rgb *= 1.0 - 0.25 * smoothstep(0.02, 0.0, abs(fract(vMetre.y / 1.4) - 0.5) - 0.0);" },
      plaster: { colour: 0xb9a37e, grain: "{ float s = fbm(vWorld.xy * vec2(0.5, 0.35)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.20, 0.20), step(vMetre.y, 2.05) * 0.85); diffuseColor.rgb *= 0.62 + 0.5 * s; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.155, 0.095), 0.7 * smoothstep(0.60, 0.68, s) * step(2.05, vMetre.y)); }" },
      tin: { colour: 0x87857c, rough: 0.45, metal: 0.4, shine: 0.6, sides: true, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.16, 0.08), smoothstep(0.42, 0.7, fbm(vMetre * vec2(1.6, 0.4)))) * (0.7 + 0.4 * n2(vMetre * vec2(5.0, 0.8)));" },
      concrete: { colour: 0x8b8272, grain: "diffuseColor.rgb *= 0.6 + 0.4 * fbm(vWorld.xz) + 0.15 * n2(vWorld.xz * 9.0);" },
      shutter: { colour: 0x1d4c4a, rough: 0.5, shine: 0.4, grain: "diffuseColor.rgb *= 0.7 + 0.4 * smoothstep(0.1, 0.5, abs(fract(vMetre.x * 5.0) - 0.5));" },
      bulb: { colour: 0xffe2b0, glow: "own = vec3(2.8, 1.65, 0.66) * mix(0.55, 1.0, smoothstep(5.0, 2.0, vWorld.y - 0.0)) * (0.8 + 0.3 * n2(vWorld.xy * 2.0)) * mix(1.0, 0.15, dayOf());" },
      white: { colour: 0xd8d0bf, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05), step(0.5, fract(vWorld.x * 0.0 + vMetre.y * 1.7))) * (0.75 + 0.3 * n2(vWorld.xz * 6.0));", glow: "own = diffuseColor.rgb * vec3(3.4, 2.7, 1.7) * beamed(vWorld);" },
      stone: { colour: 0x7c7061, grain: "diffuseColor.rgb *= 0.55 + 0.6 * n2(vMetre * 3.0 + vOwn.xz) * (0.6 + 0.7 * n2(vMetre * 13.0));", glow: "own = diffuseColor.rgb * vec3(3.0, 2.4, 1.5) * beamed(vWorld);" },
      bark: { colour: 0x3b2c20, glow: "own = diffuseColor.rgb * vec3(3.0, 2.4, 1.5) * beamed(vWorld);" },
      pine: { colour: 0x2c4430, sides: true, thin: 0.25, grain: "diffuseColor.rgb = mix(vec3(0.028, 0.062, 0.042), vec3(0.085, 0.135, 0.06), h2(vOwn.xz)) * (0.55 + 0.75 * n2(vWorld.xz * 5.0 + vWorld.y * 3.0));", glow: "own = diffuseColor.rgb * vec3(2.6, 2.1, 1.3) * beamed(vWorld);" },
      leaf: { colour: 0x4b6230, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(vec3(0.07, 0.12, 0.04), vec3(0.17, 0.21, 0.07), vMetre.x) * (0.8 + 0.4 * h2(vOwn.xz));", glow: "own = diffuseColor.rgb * vec3(2.6, 2.1, 1.3) * beamed(vWorld);" },
    },
    sun: { dir: [0.4, 0.3, -1], colour: 0xffd2a0, power: 2, reach: 44 },
    fill: { sky: 0x8ea8c8, ground: 0x4a4230, power: 0.6 },
    lamps: 5,
    finish: { bloom: 0.42, knee: 1.15 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(23);

  // ---- the mountain gives way to the road that is cut into it ----
  const near = road.getSpacedPoints(Math.round(LONG / 4)).filter((p) => p.z > -470), H = new Float32Array((NX + 1) * (NZ + 1)), D = new Float32Array(H.length);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = X0 + i * CELL, z = Z0 + j * CELL; let a = 0, w = 0, d = 1e9;
    for (const p of near) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q > 3600) continue; const k = 1 / (q + 0.6) ** 2; a += p.y * k; w += k; if (q < d) d = q; }
    d = Math.sqrt(d); const k = j * (NX + 1) + i, free = bare(x, z);
    D[k] = d; H[k] = w > 0 ? mix(a / w - 0.12, free, smooth(5.2, 30, d)) : free;
    if (z > 18) H[k] = mix(H[k], -0.12, smooth(18, 26, z) * smooth(44, 34, x) * smooth(84, 76, z) * smooth(-120, -100, x));
  }
  const at = (F: Float32Array, x: number, z: number) => { const u = clamp((x - X0) / CELL, 0, NX - 0.001), v = clamp((z - Z0) / CELL, 0, NZ - 0.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * (NX + 1) + i; return mix(mix(F[k], F[k + 1], a), mix(F[k + NX + 1], F[k + NX + 2], a), b); };
  const ground = (x: number, z: number) => (z < Z0 || z > Z0 + NZ * CELL ? 0 : at(H, x, z));
  const hill = T.land("hill", X0, X0 + NX * CELL, Z0, Z0 + NZ * CELL, (x, z) => at(H, x, z), NX, NZ);
  hill.receiveShadow = true;
  T.land("yard", -100, 36, 28, 60, () => -0.05);
  T.land("plain", -3600, 3600, -410, -4300, () => -0.35);
  T.land("far", -4200, 4200, -3500, -4700, (x, z) => smooth(-3500, -4300, z) * (120 + 330 * vn(x * 0.0021 + 4, z * 0.002)) - 4, 90, 8).castShadow = false;
  T.land("far", -3000, -262, 100, -460, (x, z) => (90 + 150 * vn(x * 0.004, z * 0.005 + 3)) * smooth(-262, -520, x) * Math.exp(-(((z + 130) / 190) ** 2)) + bare(-262, z) * smooth(-900, -262, x) - 3, 40, 24).castShadow = false;
  T.land("far", 262, 3000, 100, -460, (x, z) => (90 + 150 * vn(x * 0.004 + 9, z * 0.005 + 3)) * smooth(262, 520, x) * Math.exp(-(((z + 130) / 190) ** 2)) + bare(262, z) * smooth(900, 262, x) - 3, 40, 24).castShadow = false;

  /** A ribbon laid along a line: u across, v along, both in metres. */
  const ribbon = (pts: Vector3[], half: number, lift: number, into: { p: number[]; u: number[]; ix: number[]; id: number[] }, id: number, unit = false) => {
    let L = 0; const o = into.p.length / 3;
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; if (i) L += p.distanceTo(a); for (const s of [-1, 1]) { into.p.push(p.x + nx * half * s, p.y + lift, p.z + nz * half * s); into.u.push(unit ? s : s * half, L); into.id.push(id); } if (i) into.ix.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2); });
  };
  const made = (r: { p: number[]; u: number[]; ix: number[]; id: number[] }) => { const g = new BufferGeometry(); g.setIndex(r.ix); g.setAttribute("position", new Float32BufferAttribute(r.p, 3)); g.setAttribute("uv", new Float32BufferAttribute(r.u, 2)); g.setAttribute("aId", new Float32BufferAttribute(r.id, 1)); g.computeVertexNormals(); return g; };
  const R0 = { p: [] as number[], u: [] as number[], ix: [] as number[], id: [] as number[] };
  ribbon(road.getSpacedPoints(Math.round(LONG / 3)), 3.7, 0.02, R0, 0);
  T.own(made(R0), "road", false);

  // ---- every other road: towns, and the ways between them ----
  const towns: [number, number][] = [[14, -1000]];
  for (let i = 0; i < 900 && towns.length < 74; i++) { const z = -560 - 2700 * Math.pow(rnd(), 1.15), x = (rnd() - 0.5) * (1500 + -z * 0.75); if (Math.abs(x - 14) < 150 && z > -1060) continue; if (towns.every(([a, b]) => Math.hypot(a - x, b - z) > 175 + -z * 0.05)) towns.push([x, z]); }
  const N0 = { p: [] as number[], u: [] as number[], ix: [] as number[], id: [] as number[] }, seen = new Set<string>();
  let links = 0;
  towns.forEach(([x, z], i) => {
    towns.map(([a, b], j) => ({ j, d: Math.hypot(a - x, b - z) })).filter((q) => q.j !== i).sort((a, b) => a.d - b.d).slice(0, i === 0 ? 6 : 3).forEach(({ j, d }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`; if (seen.has(key)) return; seen.add(key);
      const [a, b] = towns[j], bend = (rnd() - 0.5) * d * 0.22, nx = -(b - z) / d, nz = (a - x) / d, w = (rnd() - 0.5) * d * 0.1;
      const c = new CatmullRomCurve3([new Vector3(x, 0, z), new Vector3(mix(x, a, 0.33) + nx * bend, 0, mix(z, b, 0.33) + nz * bend), new Vector3(mix(x, a, 0.66) + nx * (bend * 0.7 + w), 0, mix(z, b, 0.66) + nz * (bend * 0.7 + w)), new Vector3(a, 0, b)]);
      ribbon(c.getSpacedPoints(Math.ceil(d / 26)), 3.4 + Math.max(0, -(z + b) / 2 - 900) * 0.0026, 0.1 + (links % 7) * 0.05, N0, links++, true);
    });
  });
  T.own(made(N0), "net", false);
  T.place("town", towns.map(([x, z], i) => [x, 0, z, rnd() * 3, (i === 0 ? 1.2 : 0.8 + rnd() * 0.9) * (1 + -z / 5000), 1]), false);

  // ---- what stands along the way ----
  const slopes = (n: number, clear: number, z0: number, z1: number, k: () => number) => { const o: number[][] = []; for (let i = 0; i < n * 6 && o.length < n; i++) { const x = mix(-200, 210, rnd()), z = mix(z0, z1, rnd()); if (at(D, x, z) < clear || (z > 18 && z < 84 && x < 60 && x > -110) || rough(x * 1.6 + 70, z * 1.6) < 0.44) continue; o.push([x, ground(x, z) - 0.2, z, rnd() * 6.3, k()]); } return o; };
  T.place("pine_a", slopes(big ? 620 : 320, 6.5, 100, -400, () => 0.65 + rnd() * 0.75), big);
  T.place("pine_b", slopes(big ? 420 : 200, 6, 30, -300, () => 0.6 + rnd() * 0.8), big);
  T.place("rock", slopes(big ? 260 : 130, 4.6, 24, -330, () => 0.3 + rnd() ** 3 * 2.4));
  T.place("broad", [[-46, 0, 26, 1, 1.1], [24, 0, 27, 2, 1], [-74, 0, 34, 0, 1.2], [46, 1, 62, 3, 1], [-30, 0, 78, 2, 1.1], ...Array.from({ length: 34 }, (_, i) => [14 + (i % 2 ? 1 : -1) * (11 + rnd() * 26), -0.3, -480 - i * 17, rnd() * 6, 0.8 + rnd() * 0.6])]);
  const kerbs: number[][] = [];
  for (let m = markAt(50, 46); m < markAt(8, -400); m += 3.1) { const p = onRoad(m, 0, TMP, DIR), l = Math.hypot(DIR.x, DIR.z); for (const s of [1, -1]) { const x = p.x + (DIR.z / l) * 4.25 * s, z = p.z - (DIR.x / l) * 4.25 * s, fall = p.y - ground(p.x + (DIR.z / l) * 11 * s, p.z - (DIR.x / l) * 11 * s); if (fall > 1.6) kerbs.push([x, p.y, z, Math.atan2(-DIR.z, DIR.x)]); } }
  T.place("kerb", kerbs, false);
  T.place("mile", [markAt(30, 47), markAt(20, 9), markAt(-20, -27), markAt(20, -66), markAt(9, -150), markAt(16, -560), markAt(14, -760)].map((m) => { const p = onRoad(m, 4.7, TMP, DIR); return [p.x, p.y, p.z, Math.atan2(-DIR.x, -DIR.z)]; }));

  // ---- the yard it leaves, and the one it arrives at ----
  T.place("godown", [[-9, 0, 45], [8, 0, -790, Math.PI / 2]]);
  T.place("waiting", [[-9, 0, 45], [8, 0, -790, Math.PI / 2]]);
  T.one("jib").position.set(-6.4, 0, 43.8);
  T.place("stall", [[17, 0, 39.5, 0.25], [27, 0, -748, 1.35]]);
  T.place("cot", [[20.5, 0, 42.2, 0.6], [23.2, 0, 41.2, 1.5], [24, 0, -751, 0.4]]);
  const sling = T.one("sling");
  // The first lorry is the one the page follows; the rest are on their own way.
  const OTHERS = big ? 26 : 16, trucks = T.many("truck", OTHERS + 5), wheels = T.many("wheels", OTHERS + 5, false), covers = T.many("tarp", OTHERS + 5);
  const hero = T.one("truck"), rolls = [[-1, 3.25], [1, 3.25], [-1, -2.7], [1, -2.7]].map(([s, y]) => { const w = T.one("wheelr", hero); w.position.set(s * 1.04, 0.52, -y); if (s < 0) w.scale.x = -1; return w; });
  T.one("load", hero); const cover = T.one("tarp", hero);
  hero.rotation.order = "YXZ";
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(0, 0, 0, "YXZ"), one = new Vector3(1, 1, 1), p = new Vector3(), dir = new Vector3(), q = new Vector3();
  const stand = (i: number, m: Matrix4) => { trucks.set(i, m); wheels.set(i, m); covers.set(i, m); };
  ([[-34, 0, 45.2, -1.62], [-58, 0, 56, -1.5], [25, 0, -768, 2.8], [30, 0, -764, 2.8], [25, 0, -832, 0.3]] as number[][]).forEach(([x, y, z, r], i) => stand(OTHERS + i, M.compose(p.set(x, y, z), Q.setFromEuler(E.set(0, r, 0)), one)));
  T.motes({ count: big ? 420 : 160, box: [40, 16, 40], size: 0.05, colour: [0.9, 0.78, 0.6], drift: [0.4, 0.05, 0.1], wander: 0.7, gain: 0.35 });
  const birds = T.flock({ count: 26, at: [20, 70, -190], round: 46, size: 0.6, colour: [0.16, 0.15, 0.14] });

  // ---- the ride: the camera keeps its distance to the lorry, not to the ground it left ----
  const places = STOPS.map((_, i) => onRoad(AT[i], 1.75, new Vector3(), DIR).clone());
  const off = (pick: (s: (typeof STOPS)[number]) => V3) => new CatmullRomCurve3(STOPS.map((s, i) => new Vector3(...pick(s)).sub(places[i])), false, "centripetal");
  const eyes = off((s) => s.eye), aims = off((s) => s.at), eyesTall = off((s) => s.tall?.eye ?? s.eye), aimsTall = off((s) => s.tall?.at ?? s.at);
  // Monotone, so the lorry never rolls back.
  const run = (s: number) => { const i = clamp(Math.floor(s), 0, LAST - 1), t = s - i, d = (k: number) => (k < 0 || k >= LAST ? 0 : AT[k + 1] - AT[k]), slope = (k: number) => { const a = d(k - 1), b = d(k); return a <= 0 || b <= 0 ? 0 : (2 * a * b) / (a + b); }, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * AT[i] + (t3 - 2 * t2 + t) * slope(i) + (-2 * t3 + 3 * t2) * AT[i + 1] + (t3 - t2) * slope(i + 1); };
  let now = 0, horn = 0, low = 0;
  const things: Thing[] = [
    { at: new Vector3(), r: 3.2, hover: 0, on: () => now < 6.6 || now > 8.6, act: () => { horn = 1; } },
    { at: new Vector3(17, 1.6, 39), r: 2.6, hover: 0, on: () => now < 2.4 },
  ];
  const HOUR = [0, 0, 0.02, 0.1, 0.3, 0.6, 0.76, 0.8, 0.98, 2, 2.25, 3];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, figures: 1, context: 2, challenge: [2.92, 3.08], needs: [3.95, 4.05], solution: 5, features: [5.93, 6.07], engineering: [6.95, 7.05], impact: [7.95, 8.05], built: [8.95, 9.05], quote: 10, close: 11 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, m = run(s), i = clamp(Math.floor(s), 0, LAST - 1), hr = mix(HOUR[i], HOUR[i + 1], smooth(0, 1, s - i));
      hour.value = hr;
      const night = 1 - smooth(0.15, 1, hr), dawn = during(0.2, 0.9, 1.2, 1.9, hr), noon = during(1.2, 2, 2.1, 2.8, hr), dusk = smooth(2.3, 3, hr);
      // The lorry: on the road, pitched to it, rolling as far as it has travelled.
      onRoad(m, mix(1.75, 1.75, 1), p, dir);
      hero.position.copy(p); hero.rotation.set(Math.asin(dir.y), Math.atan2(-dir.x, -dir.z), 0.006 * Math.sin(m * 0.7));
      hero.position.y += 0.012 * Math.sin(t * 38) * smooth(0.8, 1.2, s) + 0.02;
      for (const w of rolls) w.rotation.x = -m / 0.52;
      const roped = smooth(0.15, 0.85, s); cover.scale.set(1, mix(0.62, 1, roped), Math.max(0.001, roped)); cover.position.z = -2.3 * (1 - roped); cover.position.y = 0.9 * (1 - roped) * 1.2; cover.visible = roped > 0.01;
      things[0].at.set(p.x, p.y + 1.8, p.z);
      if (!f.probe) horn = Math.max(0, horn - f.dt * 0.7);
      const blink = horn > 0 ? 0.6 + 0.6 * Math.sin(horn * 40) : 1, on = smooth(0.35, 0.8, s) * (night + 0.5 * dawn + dusk * 0.8);
      beam.value = Math.min(1, on) * blink * (1 + 0.3 * things[0].hover); q.copy(dir).setY(dir.y - 0.045).normalize(); headTo.value.copy(q);
      head.value.copy(p).addScaledVector(dir, 4.4); head.value.y += 1.15;
      const z = things[1].hover;

      sling.visible = s < 1.4; sling.position.set(-6.2 + 0.06 * Math.sin(t * 0.6), 1.75 + 2.4 * (0.5 + 0.5 * Math.sin(t * 0.35)) * (1 - smooth(0.1, 0.5, s)) + 3.5 * smooth(0.2, 0.7, s), 48.3 + 0.05 * Math.sin(t * 0.8)); sling.rotation.y = 0.25 * Math.sin(t * 0.3);
      for (let k = 0; k < OTHERS; k++) { const L = LONG - 30, a = (((k * 137.3 + (k / OTHERS) * L + t * (7.6 + 0.4 * (k % 3))) % L) + L) % L, mm = L - a; onRoad(mm, -1.75 - 15 * smooth(BEND, BEND - 46, mm), q, DIR); stand(k, M.compose(q, Q.setFromEuler(E.set(-Math.asin(DIR.y), Math.atan2(DIR.x, DIR.z), 0)), one)); }

      const day = Math.max(noon, dawn * 0.0);
      T.ride(f, { side: 0.94, foot: 0.92, near: mix(1.5, 8, smooth(6, 7, s) * (1 - smooth(8.2, 8.8, s)) + smooth(10.4, 11, s)), far: mix(mix(9, 60, smooth(6, 7, s) * (1 - smooth(8.2, 8.8, s)) + smooth(10.4, 11, s)), 15, during(2, 3, 5.4, 6, s)), colour: [mix(mix(0.010, 0.05, dawn), 0.80, day), mix(mix(0.017, 0.06, dawn), 0.755, day), mix(mix(0.024, 0.075, dawn), 0.66, day)], left: [0.36, 0.64], right: [0.38, 0.64] }, (w) => {
        const u = s / LAST;
        w.eye.copy(eyes.getPoint(u, q)); w.aim.copy(aims.getPoint(u, dir));
        if (w.portrait > 0) { w.eye.lerp(eyesTall.getPoint(u, q), w.portrait); w.aim.lerp(aimsTall.getPoint(u, dir), w.portrait); }
        w.eye.add(p); w.aim.add(p);
        // Never into the hillside: the ground pushes the camera up, softly.
        const lift = Math.max(0, ground(w.eye.x, w.eye.z) + 1.0 - w.eye.y); low = f.probe ? lift : mix(low, lift, 1 - Math.exp(-w.dt * 6)); w.eye.y += Math.max(low, lift);
      });
      const el = mix(mix(0.42, 0.10, smooth(0.3, 1, hr)), 0.62, noon) * (1 - dusk) + 0.035 * dusk + 0.07 * dawn * 0;
      air.sun.value.copy(dir.set(mix(mix(-0.7, 0.55, smooth(0.3, 0.8, hr)), -0.75, smooth(1.5, 2, hr)) + dusk * 0.35, el, mix(-0.4, -1, smooth(0.3, 0.8, hr)) + noon * 1.25)).normalize();
      sun.color.setRGB(mix(0.55, 1, 1 - night), mix(mix(0.66, 0.62, dawn + dusk), 0.92, noon), mix(mix(0.95, 0.38, dawn + dusk), 0.78, noon));
      sun.intensity = 1.25 * night + 3.0 * dawn + 4.0 * noon + 1.6 * dusk;
      fill.color.setRGB(mix(0.34, 0.72, dawn * 0.6 + noon), mix(0.50, 0.80, dawn * 0.5 + noon), mix(0.72, 0.90, dawn * 0.6 + noon)); fill.groundColor.setRGB(0.22, 0.20, 0.16);
      fill.intensity = 0.62 * night + 0.62 * dawn + 1.0 * noon + 0.42 * dusk;
      lit.value = smooth(4.6, 7.2, s) * 1.15;
      const high = smooth(5.6, 6.6, s) * (1 - smooth(8.3, 8.9, s)) + smooth(10.3, 11, s);
      air.body.value.set(mix(mix(0.0062, 0.0034, noon), 0.00062, high), mix(0.03, 0.022, high), mix(p.y - 26, -4, smooth(5, 7, s)), 14);
      air.colour.value.setRGB(0.022 * night + 0.21 * dawn + 0.70 * noon + 0.085 * dusk, 0.036 * night + 0.25 * dawn + 0.70 * noon + 0.072 * dusk, 0.052 * night + 0.33 * dawn + 0.64 * noon + 0.095 * dusk);
      air.glow.value.setRGB(0.05 * night + 0.88 * dawn * (1 - 0.45 * high) + 0.98 * noon + 0.74 * dusk, 0.075 * night + 0.50 * dawn * (1 - 0.45 * high) + 0.88 * noon + 0.29 * dusk, 0.10 * night + 0.33 * dawn * (1 - 0.35 * high) + 0.70 * noon + 0.13 * dusk);
      look.exposure = mix(1.12, 1, noon); look.contrast = 0.34; look.saturation = 1.08; look.vignette = 0.28 * (1 - noon);
      look.shafts = 0;
      look.veilColour.setRGB(mix(0.007, 0.80, day), mix(0.012, 0.755, day), mix(0.017, 0.66, day));
      birds.mesh.visible = s > 5.2 && s < 9.6; birds.at.set(s > 8.5 ? 40 : 30, s > 8.5 ? 34 : 74, s > 8.5 ? -640 : -230);
      const W = night + 0.4 * dawn, far = s > 6 ? 1 : 0;
      T.lamp(0, far ? p.x - 4.4 : -10, 4.4, far ? p.z : 44, 5.2 * W + 1.4 * dusk, 3.2 * W + 0.8 * dusk, 1.5 * W + 0.4 * dusk, 0.055);
      T.lamp(1, 2, 4.4, 44, 4.6 * W, 2.8 * W, 1.3 * W, 0.055);
      T.lamp(2, 17, 2.3, 41, (3.2 + z * 2) * W, (1.9 + z * 1.2) * W, (0.85 + z * 0.5) * W, 0.12);
      T.lamp(3, p.x + 9 * headTo.value.x, p.y + 0.5, p.z + 9 * headTo.value.z, 0.9 * on, 0.7 * on, 0.45 * on, 0.05);
      T.lamp(4, -30, 4.4, 46, 3 * W, 1.9 * W, 0.9 * W, 0.05);
    },
    dispose: () => T.dispose(),
  };
}
