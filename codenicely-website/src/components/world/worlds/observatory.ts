/**
 * "The observatory" (/global-impact).
 *
 * A small observatory on the Moon with its telescope turned on the Earth. The reader
 * stands at the eyepiece, goes in through it, down the tube and out across the dark, and
 * is carried once round the planet: late afternoon over America, night over Europe, the
 * Gulf with the sun right behind the globe, dawn at Singapore, full morning in India.
 * Then back, to see the observatory from above and at last from its own front path, with
 * the Earth over the dome. The five lights mark countries, never addresses.
 *
 * Metres at the observatory; the Earth is a ball of radius R standing where the telescope
 * points, near enough to fly to. The floor is y = 0, the slot opens to -z, the door is at
 * +z. The Sun never moves. Parts: tools/worlds/observatory.py. Maps: Solar System Scope,
 * CC BY 4.0 (public/CREDITS.md).
 */
import { AdditiveBlending, BackSide, CatmullRomCurve3, Matrix3, Matrix4, Mesh, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { getLenis } from "@/lib/lenis";
import { AIR_GLSL, airUniforms } from "../air";
import type { Frame, Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, type Moment, seeded, smooth, steady, type StopAt, type V3, view } from "../set";

const RAD = Math.PI / 180, R = 36, FAR = 420, LIFT = 35 * RAD, MOON = 1500, GROUND = -0.62;
const O = new Vector3(0, 2.9, 0), AXIS = new Vector3(0, Math.sin(LIFT), -Math.cos(LIFT)), E = O.clone().addScaledVector(AXIS, FAR), EV: V3 = [E.x, E.y, E.z];
/** Turned about the Earth: degrees round, degrees up, metres away; then how the picture is set. */
type Orbit = { az: number; el: number; d: number; put: number; up: number; fov: number; tall: number };
const above: V3 = [-24, 21, 92];
const HOME = { az: 360 - Math.atan2(-above[0], above[2] - E.z) / RAD, el: Math.atan2(above[1] - E.y, Math.hypot(above[0], above[2] - E.z)) / RAD, d: Math.hypot(above[0], above[1] - E.y, above[2] - E.z) };
const Q: Orbit[] = [
  { az: -8, el: -16, d: 112, put: 0.42, up: 0, fov: 42, tall: 168 }, // markets
  { az: 42, el: -4, d: 96, put: -0.42, up: 0.06, fov: 42, tall: 160 }, // United States
  { az: 80, el: 6, d: 92, put: 0.46, up: -0.12, fov: 42, tall: 156 }, // United Kingdom & Europe
  { az: 122, el: -13, d: 104, put: -0.42, up: 0, fov: 42, tall: 160 }, // Dubai & UAE
  { az: 180, el: -5, d: 94, put: 0.44, up: 0.04, fov: 42, tall: 158 }, // Singapore
  { az: 236, el: -3, d: 96, put: -0.42, up: 0, fov: 42, tall: 160 }, // India
  { ...HOME, put: 0.3, up: 0.58, fov: 58, tall: HOME.d }, // what comes next
];
const from = (az: number, el: number, d: number, v: Vector3) => v.set(E.x + d * Math.sin(az * RAD) * Math.cos(el * RAD), E.y + d * Math.sin(el * RAD), E.z + d * Math.cos(az * RAD) * Math.cos(el * RAD));
const orbit = (q: Orbit): StopAt => { const e = from(q.az, q.el, q.d, new Vector3()); return view([e.x, e.y, e.z], EV, q.put, { fov: q.fov, up: q.up, tall: { fov: q.d > 300 ? 46 : 60 } }); };
const S: StopAt[] = [
  view([-0.72, 1.5, 4.35], [0, 2.75, 0], 0.34, { fov: 58, up: -0.12, tall: { eye: [-0.5, 1.4, 4.5], at: [0, 3.0, 0], fov: 74 } }), // arrival
  view([-0.78, 1.72, 3.5], [0, 1.62, 1.7], 0.42, { fov: 46, tall: { eye: [-0.5, 1.75, 3.75], at: [0, 1.45, 1.7], fov: 58 } }), // the mission
  ...Q.map(orbit),
  view([-4.6, 1.0, 18.4], [0, 3.0, 0], 0.5, { fov: 58, up: -0.31, tall: { eye: [-4.2, 1.7, 27], at: [0.1, 1.6, 0], fov: 60 } }), // close
];
const LAST = S.length - 1, FUTURE = 8, yard: V3 = [6, -1, 0];
const run = (pick: (q: Orbit) => number) => { const g = steady(Q.map(pick)); return (s: number) => g(s - 2); };
const az = run((q) => q.az), el = run((q) => q.el), dist = run((q) => Math.log(q.d)), distTall = run((q) => Math.log(q.tall)), put = run((q) => q.put), up = run((q) => q.up);
/** Country level only: United States, United Kingdom, United Arab Emirates, Singapore, India. */
const PLACES: [number, number][] = [[39.5, -98.4], [52.6, -1.6], [24.2, 54.4], [1.35, 103.8], [21.3, 81.6]];
/** What is turned to the reader at each stop: latitude, longitude. */
const FACING: [number, number][] = [[14, 38], [14, 38], [20, 48], [33, -93], [43, 9], [21, 50], [6, 106], [18, 79], [14, 60], [14, 60]];
const ball = (lat: number, lon: number, r = 1) => new Vector3(r * Math.cos(lat * RAD) * Math.cos(lon * RAD), r * Math.sin(lat * RAD), -r * Math.cos(lat * RAD) * Math.sin(lon * RAD));

export async function observatory(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, px = big ? "" : "-s";
  const day = kit.map(`day${px}`, { plane: true, anisotropy: 8 }), night = kit.map(`night${px}`, { plane: true, data: true, anisotropy: 8 }), cloud = kit.map(`clouds${px}`, { plane: true, data: true });
  const turn = { value: new Matrix3() }, on = { value: [0, 0, 0, 0, 0] }, pins = PLACES.map(([a, b]) => ball(a, b)), inside = { value: 1 }, flow = { value: 0 }, warmth = { value: 1 };
  const T = await createSet(kit, "observatory", {
    stops: S,
    far: 1500,
    sway: 0.14,
    decl: /* glsl */ `uniform sampler2D uDay, uNight, uClouds; uniform mat3 uTurn; uniform vec3 uPin[5]; uniform float uOn[5]; uniform float uInside, uFlow, uWarmth;
      const vec3 EARTH = vec3(${E.x.toFixed(3)}, ${E.y.toFixed(3)}, ${E.z.toFixed(3)});
      /** Bowls of every size in the dust, as the light finds them: + on the side turned to the sun. */
      float bowls(vec2 p, vec2 l) { vec2 i = floor(p), f = fract(p); float s = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float r = h2(i + g + 5.0); if (r < 0.45) continue; vec2 d = f - g - 0.2 - 0.6 * vec2(h2(i + g), h2(i + g + 9.0)); float k = 0.09 + 0.34 * (r - 0.45), q = length(d) / k; s += dot(d / (k * max(q, 0.15)), l) * (smoothstep(0.0, 0.72, q) * smoothstep(1.02, 0.8, q) * -1.0 + smoothstep(0.92, 1.08, q) * smoothstep(1.6, 1.08, q) * 0.5); } return s; }`,
    uniforms: { uDay: { value: day }, uNight: { value: night }, uClouds: { value: cloud }, uTurn: turn, uPin: { value: pins }, uOn: on, uInside: inside, uFlow: flow, uWarmth: warmth },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float s = max(dot(d, uToSun), 0.0), way = fbm(d.xy * 3.0 + d.z * 2.0) * fbm(d.yz * 5.0 - d.x * 3.0), belt = exp(-pow(dot(d, normalize(vec3(0.42, 0.62, 0.66))) * 3.4, 2.0));
      vec3 c = vec3(0.0016, 0.0019, 0.0030) + vec3(0.020, 0.017, 0.016) * belt * way * 3.2; c += (stars(d) + 0.6 * stars(d.zxy * 1.37) * (0.4 + belt)) * mix(vec3(1.0, 0.86, 0.70), vec3(0.78, 0.88, 1.0), h1(floor(d.x * 60.0))) * 1.5;
      return c + vec3(1.0, 0.95, 0.86) * (60.0 * smoothstep(0.99985, 0.99992, s) + 0.7 * pow(s, 1400.0) + 0.05 * pow(s, 60.0)); }`,
    ground: [0.03, 0.03, 0.032],
    dresses: {
      enamel: { colour: 0xe4dccb, rough: 0.28, shine: 0.7 }, brass: { colour: 0xffffff, rough: 0.27, metal: 0.85, shine: 1.1, grain: "diffuseColor.rgb = vec3(0.60, 0.41, 0.185) * (0.86 + 0.2 * n2(vMetre * vec2(12.0, 140.0)));" }, steel: { colour: 0xb4b6b4, rough: 0.25, metal: 0.9, shine: 1.1 }, iron: { colour: 0x202123, rough: 0.5, metal: 0.4 }, dark: { colour: 0x0e0e0d, rough: 0.7 }, chrome: { colour: 0x9b9c9a, rough: 0.35, metal: 0.8, shine: 0.8 }, tyre: { colour: 0x3a3936, rough: 0.9 },
      green: { colour: 0xffffff, rough: 0.42, shine: 0.4, grain: "diffuseColor.rgb = vec3(0.052, 0.112, 0.092) * (0.9 + 0.2 * n2(vMetre * 24.0));" }, grey: { colour: 0x8c8b87, rough: 0.6, metal: 0.2, shine: 0.3 }, bore: { colour: 0x0a0a0a, rough: 0.95, sides: true }, lens: { colour: 0xffffff, rough: 0.06, shine: 1.4, glass: 0.16 },
      skin: { colour: 0xffffff, rough: 0.46, shine: 0.45, sides: true, grain: "{ vec2 q = vec2(vMetre.x / 1.35, vMetre.y / 0.92); float r = h2(floor(q)); vec2 e = abs(fract(q) - 0.5); float rivet = smoothstep(0.35, 0.22, length(fract(vMetre / 0.13) - 0.5)) * step(0.455, max(e.x, e.y)) * clamp(1.4 - fwidth(vMetre.x) * 40.0, 0.0, 1.0); diffuseColor.rgb = vec3(0.62, 0.605, 0.57) * (0.84 + 0.16 * r + 0.10 * (fbm(vMetre * 1.7 + r * 7.0) - 0.4)) * (1.0 - 0.55 * joint(q, 0.012)) * (1.0 - 0.25 * rivet); }" },
      liner: { colour: 0xffffff, rough: 0.6, shine: 0.25, sides: true, grain: "{ vec2 q = vec2(vMetre.x / 0.982, vMetre.y / 0.92); float r = h2(floor(q)); diffuseColor.rgb = vec3(0.115, 0.150, 0.138) * (0.86 + 0.2 * r + 0.14 * (fbm(vMetre * 2.0) - 0.4)) * (1.0 - 0.45 * joint(q, 0.010)); }" }, rib: { colour: 0xffffff, rough: 0.5, shine: 0.35, sides: true, grain: "diffuseColor.rgb = vec3(0.30, 0.285, 0.245) * (0.85 + 0.2 * n2(vMetre * 9.0));" },
      floor: { colour: 0xffffff, rough: 0.36, shine: 0.6, flat: true, sides: true, grain: "{ float r = length(vWorld.xz), a = atan(vWorld.x, vWorld.z), band = floor(r / 0.62), n = floor((band + 0.7) * 0.62 * 6.2832 / 0.17); vec2 q = vec2(a / 6.2832 * n, 0.5); float k = h2(vec2(floor(q.x), band)); diffuseColor.rgb = mix(vec3(0.19, 0.115, 0.062), vec3(0.30, 0.19, 0.105), k) * (0.62 + 0.45 * n2(vec2(q.x * 8.0, r * 4.0) + k * 11.0)) * (1.0 - 0.6 * joint(q, 0.03)) * (1.0 - 0.6 * smoothstep(0.02, 0.008, abs(fract(r / 0.62) - 0.5) - 0.485 + 0.02)); }" },
      oak: { colour: 0xffffff, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb = vec3(0.30, 0.175, 0.09) * (0.62 + 0.5 * n2(vMetre * vec2(36.0, 4.0)));" }, drawer: { colour: 0xffffff, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb = vec3(0.36, 0.215, 0.115) * (0.62 + 0.45 * n2(vMetre * vec2(50.0, 5.0)));" }, leather: { colour: 0x7c2d16, rough: 0.55, shine: 0.3 }, paper: { colour: 0xe0d2b4, rough: 0.9 },
      chart: { colour: 0xffffff, rough: 0.7, grain: "{ vec2 q = vMetre - 0.5; float r = length(q * vec2(1.4, 1.0)), a = atan(q.y, q.x), w = fwidth(r) + 0.0015; float l = 0.0; for (int i = 1; i < 6; i++) l = max(l, smoothstep(w, 0.0, abs(r - 0.085 * float(i)))); l = max(l, smoothstep(0.008, 0.0, abs(fract(a * 1.9099) - 0.5) * r * 0.52) * step(r, 0.43)); vec2 c = q * 26.0; float st = h2(floor(c)); l = max(l * 0.55, step(0.72, st) * smoothstep(0.34 * st, 0.1, length(fract(c) - 0.5))); diffuseColor.rgb = mix(vec3(0.020, 0.052, 0.070), vec3(0.80, 0.64, 0.38), l); }" },
      cell: { colour: 0xffffff, rough: 0.16, shine: 0.9, grain: "diffuseColor.rgb = mix(vec3(0.012, 0.020, 0.050), vec3(0.30, 0.31, 0.33), max(joint(vMetre, 0.012), 0.35 * joint(vMetre * vec2(5.0, 1.0), 0.02)));" },
      port: { colour: 0x000000, rough: 0.1, shine: 0.5, glow: "{ vec3 q = normalize(vWorld - cameraPosition); float land = smoothstep(0.012, -0.012, q.y + 0.04 - 0.05 * fbm(q.xz * 5.0)); own = mix(vec3(3.4, 1.9, 0.78) * (0.75 + 0.25 * uWarmth), mix(skyIn(q), vec3(0.20, 0.195, 0.185) * (0.6 + 0.6 * fbm(q.xz * 30.0)), land), uInside); }" },
      warm: { colour: 0x000000, glow: "own = vec3(3.8, 2.1, 0.86) * (0.75 + 0.25 * uWarmth);" }, lamp: { colour: 0xffd9a0, glow: "own = vec3(6.5, 3.5, 1.3);" },
      rock: { colour: 0xffffff, rough: 1, grain: "diffuseColor.rgb = vec3(0.200, 0.192, 0.182) * (0.6 + 0.7 * fbm(vMetre * 3.0));" },
      dust: {
        colour: 0xffffff, rough: 1, flat: true,
        grain: /* glsl */ `{ vec2 p = vWorld.xz, l = normalize(uToSun.xz); float far = length(vWorld - cameraPosition), n = fbm(p * 0.045 + 3.0), m = fbm(p * 0.7);
          float b = bowls(p * 0.085, l) * 0.9 + bowls(p * 0.31 + 7.0, l) * 0.7 * smoothstep(320.0, 90.0, far) + bowls(p * 1.1 + 3.0, l) * 0.6 * smoothstep(90.0, 24.0, far) + bowls(p * 3.7, l) * 0.42 * smoothstep(26.0, 7.0, far);
          float g = (fbm(p * 7.0 + l * 0.35) - fbm(p * 7.0)) * 3.0 * smoothstep(34.0, 8.0, far);
          float x = p.x - 1.0 * sin((p.y - 7.0) * 0.16), trod = smoothstep(0.95, 0.45, abs(x) + 0.3 * (m - 0.45)) * smoothstep(6.0, 8.6, p.y); vec2 q = vec2(x * 3.2 + 40.0, p.y * 1.9); q.y += 0.5 * mod(floor(q.x), 2.0) + 0.5 * h1(floor(q.x)); vec2 e = (fract(q) - 0.5) + 0.22 * (vec2(h2(floor(q)), h2(floor(q) + 3.0)) - 0.5); float sole = smoothstep(0.42, 0.34, length(e * vec2(1.5, 1.0))) * step(0.35, h2(floor(q) + 8.0)); b = mix(b, b * 0.3 + sole * (0.55 * dot(normalize(e + 1e-4), -l) - 0.42 + 0.3 * step(0.5, fract(e.y * 7.0))), trod * smoothstep(40.0, 14.0, far));
          float rx = p.x - 5.6 - 0.05 * (p.y - 12.0) * (p.y - 12.0) * 0.10; float rut = smoothstep(0.17, 0.10, abs(abs(rx) - 0.84)) * smoothstep(12.5, 14.5, p.y) * smoothstep(60.0, 20.0, far); b = mix(b, -0.32 + 0.25 * step(0.5, fract(p.y * 5.0)), rut);
          diffuseColor.rgb = mix(vec3(0.118, 0.113, 0.108), vec3(0.232, 0.223, 0.212), clamp(0.55 * n + 0.6 * m, 0.0, 1.0)) * clamp(1.0 + b + g, 0.08, 2.0); }`,
      },
      earth: {
        colour: 0x000000, flat: true,
        glow: /* glsl */ `{ vec3 n = normalize(vWorld - EARTH), e = normalize(cameraPosition - vWorld), me = uTurn * n; vec2 q = vMetre; float mu = dot(n, uToSun), near = clamp(1.5 - fwidth(q.y) * 900.0, 0.0, 1.0);
          vec3 land = texture2D(uDay, q).rgb; float sea = smoothstep(-0.004, 0.022, land.b - land.r); float fine = fbm(q * vec2(1100.0, 550.0)) - 0.45; land *= 1.0 + near * fine * mix(0.9, 0.2, sea); land = mix(land / (0.62 + 0.75 * land), vec3(0.010, 0.030, 0.058) + dot(land, vec3(0.3, 0.5, 0.2)) * vec3(0.36, 0.70, 0.95), sea);
          vec2 w = q + vec2(uTime * 0.00022, 0.0), soft = (vec2(fbm(q * vec2(260.0, 130.0)), fbm(q * vec2(260.0, 130.0) + 9.0)) - 0.45) * 0.004; float c = texture2D(uClouds, w + soft).r, hid = texture2D(uClouds, w + soft + vec2(-0.0024, 0.0010)).r; c = smoothstep(0.10, 0.78, c * (0.86 + 0.5 * near * fine));
          float up_ = smoothstep(-0.05, 0.42, mu); vec3 warm = mix(vec3(1.0, 0.42, 0.18), vec3(1.0, 0.97, 0.92), smoothstep(0.0, 0.34, mu)); own = land * (1.0 - 0.55 * smoothstep(0.1, 0.8, hid)) * up_ * warm * 1.75;
          own += vec3(1.0, 0.76, 0.48) * pow(max(dot(n, normalize(uToSun + e)), 0.0), 90.0) * sea * 0.75 * up_; own = mix(own, vec3(0.92, 0.95, 1.0) * warm * up_ * 1.25, c * 0.94);
          float t = texture2D(uNight, q).r, dusk = smoothstep(0.08, -0.12, mu); own += (vec3(3.6, 1.75, 0.60) * pow(t, 1.7) * (0.75 + 0.5 * near * (0.5 + fine)) + vec3(0.004, 0.007, 0.014) + land * 0.05) * dusk * (1.0 - 0.72 * c) + vec3(0.006, 0.008, 0.012) * c * dusk;
          float f = pow(1.0 - max(dot(n, e), 0.0), 3.2); own += vec3(0.16, 0.40, 1.0) * f * smoothstep(-0.22, 0.35, mu) * 1.25 + vec3(0.9, 0.35, 0.10) * f * f * smoothstep(-0.26, 0.0, mu) * smoothstep(0.22, 0.0, mu) * 0.7;
          for (int i = 0; i < 5; i++) { float r = length(me - uPin[i]) * ${R.toFixed(1)}, k = uOn[i], beat_ = fract(uTime * 0.22 + float(i) * 0.37); if (r > 6.0) continue; float core = smoothstep(0.30 + 0.16 * k, 0.16 + 0.12 * k, r), ring = smoothstep(0.10, 0.0, abs(r - mix(0.6, 3.6, beat_))) * (1.0 - beat_) * k; own = mix(own, vec3(7.0, 3.1, 1.2) * (0.35 + 0.65 * k), core * min(1.0, 0.25 + k)); own *= 1.0 - 0.55 * k * smoothstep(3.0, 0.4, r) * (1.0 - core) * up_; own += vec3(3.0, 0.95, 0.28) * (ring + 0.30 * k * exp(-r * 1.6)); } }`,
      },
      arc: { colour: 0x000000, glass: 0.99, grain: "diffuseColor = vec4(0.0);", glow: "{ float u = vMetre.x, k = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u), run_ = fract(u * 1.0 - uTime * 0.16 + vMetre.y * 0.0); own = vec3(2.6, 0.92, 0.30); diffuseColor.a = uFlow * k * (0.26 + 0.74 * smoothstep(0.80, 0.99, run_)); }" },
    },
    sun: { dir: [-0.8, 0.3, 0.52], colour: 0xfff4e4, power: 4.4, reach: 13 },
    fill: { sky: 0x3a4a66, ground: 0x2a2520, power: 0.6 },
    lamps: 4,
    finish: { shafts: 0, bloom: 0.34, knee: 1.25, reach: 9 },
  });
  const { air, look, sun, fill, place } = T, rnd = seeded(63), M = new Matrix4(), v1 = new Vector3(), v2 = new Vector3(), tv = new Vector3();

  // ---- the ground: old craters with worn rims, falling away as the Moon does ----
  const holes: number[][] = [[-46, -38, 26], [62, -70, 34], [-105, -140, 52], [120, 40, 40], [30, -190, 60], [-85, 45, 24], [48, 52, 16], [-24, 58, 11], [-230, -60, 80], [240, -230, 90], [-60, -300, 90], [14.5, -17, 6], [-15, 26, 4.2], [19, 22, 5]]; for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 26 + 330 * rnd() ** 0.7; holes.push([Math.cos(a) * r, Math.sin(a) * r, 2.5 + 15 * rnd() ** 3]); }
  const wave = (x: number, z: number) => Math.sin(x * 0.061 + 1.3 * Math.sin(z * 0.037)) * Math.cos(z * 0.053 + x * 0.021);
  const ground = (x: number, z: number) => { const d = Math.hypot(x, z); let h = 1.7 * wave(x, z) + 0.35 * wave(x * 5, z * 5 + 3) + 7 * smooth(120, 330, d) * wave(x * 0.35 + 9, z * 0.35); for (const [cx, cz, r] of holes) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 2) h += r * (q < 1 ? 0.19 * (q * q - 1) + 0.055 : 0.055 * (2 - q) ** 2.2); } const flat = Math.max(smooth(17, 8.5, d), smooth(5, 1.8, Math.abs(x - 1)) * smooth(3, 7, z) * smooth(32, 20, z)); return GROUND + h * (1 - flat) - (d * d) / (2 * MOON); };
  const n1 = big ? 150 : 90; const soil = [T.land("dust", -44, 44, -44, 44, ground, n1, n1), T.land("dust", -480, 480, -480, 480, (x, z) => ground(x, z) - 1.6 * smooth(47, 40, Math.max(Math.abs(x), Math.abs(z))), n1, n1)];
  const on_ = (x: number, z: number) => ground(x, z);
  const stones = place("rock", Array.from({ length: 46 }, () => { const a = rnd() * 6.283, r = 9.5 + 30 * rnd(), x = Math.cos(a) * r, z = Math.sin(a) * r, k = 0.08 + 0.75 * rnd() ** 4; return [x, on_(x, z) + 0.12 * k, z, rnd() * 6.3, k]; }).filter(([x, , z]) => Math.abs(x) > 2.4 || z < 0));

  // ---- the building ----
  const dome = T.one("dome"), drum = T.one("drum"), shell = [dome, drum], fork = place("fork", [[0, 0, 0]]);
  const tube = T.one("tube"); tube.position.copy(O); tube.rotation.x = LIFT; const eyeend = T.one("eyeend", tube);
  const hands = [0, 1].map((i) => { const h = T.one("hand"); h.position.set(i ? 0.9 : 0.94, i ? 2.34 : 2.42, i ? 0.02 : 0.12); return h; });
  const indoors = [place("steps", [[1.75, 0, 2.25, 0.5]]), place("desk", [[3.55, 0, -1.75, -1.12]]), place("chair", [[2.75, 0, -1.35, 2.2]]), place("cabinet", [[-3.75, 0, -2.0, 1.08], [1.75, 0, -4.15, -0.4]]), place("clock", [[2.62, 2.35, -4.14, -0.565]]), place("framed", [[4.52, 1.35, -1.55, -1.24], [-4.1, 1.35, -2.45, 1.02]]), place("hang", [[2.7, 3.75, -1.4], [-2.2, 3.9, -2.2], [2.5, 3.9, 1.9]], false)];

  // ---- outside ----
  const yardParts = [place("bollard", [10, 14, 18.5, 24].flatMap((z) => [-1, 1].map((s) => { const x = Math.sin((z - 7) * 0.16) + s * 1.35; return [x, on_(x, z), z]; }))),
    place("panel", [0, 1, 2, 3].map((i) => [10.6 + i * 2.9, on_(10.6 + i * 2.9, 3 - i * 1.3), 3 - i * 1.3, -1.0])), place("rover", [[6.1, on_(6.1, 12), 12, 0.25]]), stones];
  const dish = T.one("dish"); dish.position.set(17, on_(17, -17), -17); dish.rotation.y = Math.PI;

  // ---- the Earth ----
  const globe = new Mesh(); globe.position.copy(E); T.scene.add(globe); T.own(new SphereGeometry(R, big ? 128 : 80, big ? 80 : 50), "earth", false, globe);
  { const home = ball(...PLACES[4], R); for (const i of [0, 1, 2, 3]) { const b = ball(...PLACES[i], R), w = home.angleTo(b), pts = Array.from({ length: 41 }, (_, j) => { const u = j / 40; return home.clone().multiplyScalar(Math.sin((1 - u) * w)).addScaledVector(b, Math.sin(u * w)).divideScalar(Math.sin(w)).setLength(R * (1.002 + 0.17 * w * u * (1 - u) * 2)); });
    const g = new TubeGeometry(new CatmullRomCurve3(pts), 90, 0.075, 5); T.own(g, "arc", false, globe); } }
  const limb = new Mesh(new SphereGeometry(R * 1.075, 96, 60), new ShaderMaterial({ side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), ...T.shared },
    vertexShader: "varying vec3 vWorld; void main() { vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }",
    fragmentShader: `varying vec3 vWorld; ${AIR_GLSL} ${T.GLSL} void main() { vec3 d = normalize(vWorld - cameraPosition), p = cameraPosition + d * dot(EARTH - cameraPosition, d); float h = max(length(p - EARTH) / ${R.toFixed(1)} - 1.0, 0.0) / 0.075, mu = dot(normalize(p - EARTH), uToSun), s = max(dot(d, uToSun), 0.0);
      float thick = exp(-h * 5.2) * (1.0 - smoothstep(0.7, 1.0, h)); vec3 c = vec3(0.17, 0.42, 1.0) * smoothstep(-0.34, 0.40, mu) * 0.95 * thick; float through = pow(s, 5.0); c += (vec3(0.30, 0.55, 1.0) * thick + vec3(1.9, 0.75, 0.24) * exp(-h * 17.0)) * through * smoothstep(-0.62, 0.0, mu) * 1.7; gl_FragColor = vec4(c * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  limb.position.copy(E); limb.renderOrder = 3; T.scene.add(limb);
  const specks = T.motes({ count: big ? 160 : 70, box: [7, 5, 7], size: 0.0045, colour: [1.0, 0.72, 0.42], drift: [0.012, -0.010, 0.008], wander: 0.2, gain: 0.35 });

  /** The globe is held so that the place being told about faces the reader, its north a little off upright. */
  const north = steady(FACING.map((q) => q[0])), facing = steady(FACING.map((q) => q[1])), X1 = new Vector3(), Y1 = new Vector3(), Z1 = new Vector3(), B = new Matrix4();
  const ways = [S[1].eye, [0, 0.72, 3.62], [0, 1.12, 2.55], [0, 2.9, 0], [0, 2.9 + 3.4 * AXIS.y, 3.4 * AXIS.z]].map((q) => new Vector3(...(q as V3))), way = new CatmullRomCurve3(ways, false, "centripetal"), waysTall = new CatmullRomCurve3([new Vector3(...(S[1].tall?.eye as V3)), ...ways.slice(1)], false, "centripetal");
  const pose = (m: Moment) => {
    const { s, portrait } = m;
    if (s > 1 && s < 2) {
      const u = s - 1, IN = 0.5, a = clamp(u / IN), z = clamp((u - IN) / (1 - IN)); from(az(2), el(2), Math.exp(mix(dist(2), distTall(2), portrait)), v1);
      if (u < IN) { way.getPoint(a, m.eye); if (portrait) m.eye.lerp(waysTall.getPoint(a, v2), portrait); }
      else { const L = E.distanceTo(v1), k = z * z * (3 - 2 * z), out = Math.exp(mix(Math.log(3.4), Math.log(FAR - L), Math.pow(z, 0.62))); v2.copy(O).addScaledVector(AXIS, out); m.eye.copy(v2).lerp(v1, smooth(0.45, 1, k) ** 1.5); }
      const f0 = mix(1, 0, smooth(0.02, 0.24, u)); v2.copy(E); if (f0 > 0) { tv.copy(portrait > 0.5 ? new Vector3(...(S[1].tall?.at as V3)) : new Vector3(...S[1].at)).sub(m.eye).normalize(); v2.sub(m.eye).normalize().lerp(tv, f0).multiplyScalar(4).add(m.eye); }
      const g = smooth(0.62, 1, u); if (g > 0 && portrait < 1) { const w = view([m.eye.x, m.eye.y, m.eye.z], EV, Q[0].put * g * (1 - portrait), { fov: 42, up: Q[0].up * g }).at; v2.set(...w); } m.aim.copy(v2);
      return;
    }
    if (s >= 2 && s < FUTURE) {
      from(az(s), el(s), Math.exp(mix(dist(s), distTall(s), portrait)), m.eye); const w = view([m.eye.x, m.eye.y, m.eye.z], EV, put(s) * (1 - portrait), { fov: along(S.map((q) => q.fov ?? 42), s), up: up(s) * (1 - portrait) }).at; m.aim.set(...w);
      // An upright screen cannot hold both the Earth and the ground: it comes home to the ground.
      if (portrait > 0) { m.aim.y += portrait * 0.045 * m.eye.distanceTo(E); const k = smooth(7.35, 8, s) * portrait; if (k > 0) { v1.copy(m.aim).sub(m.eye).normalize(); v2.set(...yard).sub(m.eye).normalize(); m.aim.copy(m.eye).addScaledVector(v1.lerp(v2, k).normalize(), 40); } }
      return;
    }
    if (s >= FUTURE) { const u = s - FUTURE, k = u * u * (3 - 2 * u), a = S[FUTURE], b = S[LAST]; m.eye.set(...above).lerp(v1.set(...(portrait > 0.5 ? (b.tall?.eye as V3) : b.eye)), k); m.eye.y = Math.max(m.eye.y, on_(m.eye.x, m.eye.z) + 1.2); v1.set(...(portrait > 0.5 ? yard : a.at)).sub(v2.set(...above)).normalize(); tv.set(...(portrait > 0.5 ? (b.tall?.at as V3) : b.at)).sub(v2.set(...(portrait > 0.5 ? (b.tall?.eye as V3) : b.eye))).normalize(); m.aim.copy(m.eye).addScaledVector(v1.lerp(tv, k).normalize(), 40); }
  };

  let now = 0, spin = 0, spun = 0, glow = 0, beat = 0, beats: Frame["beats"] = [];
  const at = (n: number) => () => Math.abs(now - n) < 0.42, pinAt = PLACES.map(() => new Vector3()), show = PLACES.map(() => 0);
  /** Down the page to the stop a light belongs to. */
  const goTo = (name: string) => {
    const el = beats.find((b) => b.name === name)?.el, lenis = getLenis(); if (!el) return;
    const r = el.getBoundingClientRect(), top = r.top + window.scrollY + (r.height - window.innerHeight) / 2;
    if (lenis) lenis.scrollTo(top, { duration: 1.8 }); else window.scrollTo({ top, behavior: "smooth" });
  };
  const things: Thing[] = [
    { at: new Vector3(0, 2.7, 0.4), r: 2.2, hover: 0, on: () => now < 1.3, act: () => { spin += 6.283; } },
    ...PLACES.map((_, i) => ({ at: pinAt[i], r: 4, hover: 0, on: () => now > 1.6 && now < 7.5 && show[i] > 0.2, act: () => goTo(`market-${i + 1}`) })),
    { at: new Vector3(0, 3, 4), r: 5, hover: 0, on: at(LAST), act: () => { glow = 1; spin += 3.14; } },
  ];
  sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, mission: 1, markets: 2, "market-1": 3, "market-2": 4, "market-3": 5, "market-4": 6, "market-5": 7, future: FUTURE, close: LAST },
    drift: { mission: 0.02, markets: 0.012, "market-1": 0.014, "market-2": 0.014, "market-3": 0.014, "market-4": 0.014, "market-5": 0.012, future: 0.006, close: 0.012 },
    frame(f) {
      now = clamp(f.at, 0, LAST); if (!f.probe) beats = f.beats;
      const s = now, t = f.time, dt = f.probe ? 0 : Math.min(f.dt, 0.05), home = s < 1.28, space = s > 1.9 && s < 7.55; spun += (spin - spun) * Math.min(1, dt * 1.1); glow = Math.max(0, glow - dt * 0.25);
      inside.value = s < 1.5 ? 1 : 0; warmth.value = Math.max(things[6].hover, glow);
      // The five lights: the one being told about is the brightest, the rest wait.
      for (let i = 0; i < 5; i++) { const mine = during(i + 2.3, i + 2.75, i + 3.25, i + 3.7, s); on.value[i] = Math.max(mine, 0.55 * during(1.7, 1.95, 2.3, 2.8, s), things[i + 1].hover * 0.9, 0.14); }
      flow.value = during(1.75, 2, 7.2, 7.6, s) * (0.55 + 0.45 * during(1.8, 2, 2.3, 2.7, s));

      const box = smooth(1.25, 1.9, s) * (1 - smooth(8.2, 8.8, s)); T.ride(f, { side: 0.94, foot: 0.95, near: mix(mix(1.4, 0.7, smooth(0.3, 0.9, s)), 26, box), far: mix(mix(3.6, 2.5, smooth(0.3, 0.9, s)), 90, box), colour: [0.0105, 0.0085, 0.0075], left: [0.36, 0.56], right: [0.40, 0.60] }, pose);
      // Turn the asked-for longitude to the reader.
      const lat = north(s) * RAD, lon = (facing(s) + 0.7 * Math.sin(t * 0.05)) * RAD; Z1.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)); X1.set(-Math.sin(lon), 0, -Math.cos(lon)); Y1.crossVectors(Z1, X1); B.makeBasis(X1, Y1, Z1).transpose();
      Z1.copy(T.camera.position).sub(E).normalize(); X1.set(0.17, 1, 0).applyAxisAngle(v1.set(0, 1, 0), Math.atan2(Z1.x, Z1.z)).cross(Z1).normalize(); Y1.crossVectors(Z1, X1); globe.quaternion.setFromRotationMatrix(M.makeBasis(X1, Y1, Z1).multiply(B)); globe.updateMatrixWorld(); turn.value.setFromMatrix4(M.copy(globe.matrixWorld).setPosition(0, 0, 0).transpose());
      for (let i = 0; i < 5; i++) { pinAt[i].copy(pins[i]).multiplyScalar(R).applyMatrix4(globe.matrixWorld); show[i] = v1.copy(pinAt[i]).sub(E).normalize().dot(v2.copy(T.camera.position).sub(E).normalize()); }

      // What the camera cannot see is not drawn; the way in goes through the eyepiece.
      for (const q of soil) q.visible = !home && !space; for (const q of yardParts) q.show(!home && !space); dish.visible = !home && !space; fork.show(s < 8.7 && !space); tube.visible = s < 8.7 && !space; eyeend.visible = s < 1.13 || s > 7.9; for (const q of indoors) q.show(s < 1.6); shell.forEach((q) => { q.visible = !space; q.traverse((o) => { o.castShadow = !home; }); }); globe.visible = limb.visible = true; specks.mesh.visible = s < 1.35;
      hands.forEach((h, i) => { h.rotation.x = (i ? -1.6 : 1) * (spun + 0.35 * t * 0.06); }); tube.rotation.x = LIFT + 0.05 * Math.sin(Math.min(Math.PI, Math.max(0, spin - spun))) * (s < 1.2 ? 1 : 0); dish.rotation.y = Math.PI + 0.35 * Math.sin(t * 0.05) + 0.25 * glow;

      if (home) { sun.color.setRGB(1.0, 0.70, 0.42); sun.intensity = 1.25; sun.target.position.set(0.4, 0, 0.3); sun.position.set(-4.5, 12, 5.5); fill.color.setRGB(0.34, 0.42, 0.52); fill.groundColor.setRGB(0.34, 0.22, 0.13); fill.intensity = 0.62; }
      else { sun.color.setRGB(1.0, 0.955, 0.89); sun.intensity = 5.2; const wide = smooth(8.6, 7.8, s); sun.target.position.set(3, 0, mix(8, 2, wide)); sun.position.copy(air.sun.value).multiplyScalar(30).add(sun.target.position); fill.color.setRGB(0.20, 0.30, 0.46); fill.groundColor.setRGB(0.30, 0.28, 0.26); fill.intensity = 0.32; }
      const l = home ? 1 : 0; T.lamp(0, 3.0, 1.35, -1.3, 2.6 * l, 1.45 * l, 0.62 * l, 0.55); T.lamp(1, 2.5, 3.2, 1.9, 1.9 * l, 1.0 * l, 0.42 * l, 0.28); T.lamp(2, -2.2, 3.2, -2.2, 1.5 * l, 0.85 * l, 0.38 * l, 0.30);
      if (home) T.lamp(3, 0, 6.2, -4.2, 0.55, 0.85, 1.35, 0.06); else { const w = 0.8 + 0.6 * warmth.value; T.lamp(3, 0, 2.2, 8.4, 2.3 * w, 1.25 * w, 0.5 * w, 0.16); }
      air.body.value.set(0, 0, 0, 1); air.colour.value.setRGB(0, 0, 0); air.glow.value.setRGB(0, 0, 0);
      look.exposure = mix(1.5, 1.12, smooth(1.2, 1.9, s)) + 1.6 * during(1.16, 1.3, 1.46, 1.75, s); look.contrast = 0.30; look.saturation = 1.05; look.vignette = 0.2; look.veilColour.setRGB(0.0105, 0.0085, 0.0075); sun.shadow.needsUpdate = !space && (f.probe || beat++ % 2 === 0);
    },
    dispose: () => { T.dispose(); (limb.material as ShaderMaterial).dispose(); limb.geometry.dispose(); },
  };
}
