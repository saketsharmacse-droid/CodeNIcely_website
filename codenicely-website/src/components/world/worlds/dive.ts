/**
 * "Beneath the surface" (/case-studies).
 *
 * Four buoys on a calm grey sea, one for each study. You go under with the
 * camera and sink around a rock pinnacle: sunlit kelp and a turtle, a coral
 * garden, open twilight with mantas and jellyfish, then in through the mouth of a
 * cave where an octopus lives. When you leave it leaves with you, and settles on
 * the block that all four tethers are tied to. At the end you look back up.
 *
 * The timeline counts stops: 0 the surface, 1 just under it, 2..5 the studies,
 * 6 the block, 7 the look back. Reef, kelp, fish, lamps and block come from
 * tools/worlds/dive.py; the seabed, boulders and buoy are CC0 scans.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Points,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { airUniforms, BANK_GLSL, createAir, inAir, type Patch } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL, MIRRORED } from "../mirror";
import { curve, type Thing, type World, type WorldKit } from "../runtime";
import { createJellies, createOctopus, createShoal, OCTOPUS_SKIN, type Shoal } from "./deep";

type Layout = { floor: number; items: Record<string, [number, number, number, number, number, number, number, number][]> };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The same swell in the shaders and in here, so buoys and waterline agree. */
const WAVES = [
  [0.21, 0.09, 0.055, 0.62],
  [-0.12, 0.33, 0.035, 0.83],
  [0.55, -0.42, 0.018, 1.25],
  [0.9, 0.85, 0.009, 1.7],
] as const;
const swell = (x: number, z: number, t: number) => WAVES.reduce((s, [kx, kz, a, w]) => s + a * Math.sin(kx * x + kz * z + w * t), 0);

const NEAR = 0.24;
const LAMPS = 6;

const WATER = /* glsl */ `
uniform vec3 uAirSun, uAirGlow, uAbsorb, uFall, uDeep, uShallow, uForward; uniform vec4 uAirBody; uniform float uTime, uRise;
${BANK_GLSL}
float sea(vec2 p) { return ${WAVES.map(([kx, kz, a, w]) => `${a.toFixed(3)} * sin(${kx.toFixed(2)} * p.x + ${kz.toFixed(2)} * p.y + ${w.toFixed(2)} * uTime)`).join(" + ")}; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
/** 1 where this pixel's ray starts under the water: the waterline is cut at the lens. */
float beneath(vec3 dir) { if (uAirBody.w > 0.5) return 0.0; vec3 n = cameraPosition + dir * ${NEAR.toFixed(2)} / max(dot(dir, uForward), 0.05); return step(n.y, sea(n.xz)); }
vec3 sky(vec3 d) {
  float y = max(d.y, 0.0); vec3 c = mix(vec3(0.80, 0.755, 0.67), vec3(0.50, 0.545, 0.55), smoothstep(0.0, 0.55, y));
  vec2 p = d.xz / (y + 0.16); float cl = n2(p * 0.9 + uTime * 0.006) * 0.55 + n2(p * 2.3 - uTime * 0.008) * 0.3 + n2(p * 5.1) * 0.15; c *= 0.9 + 0.24 * smoothstep(0.3, 0.75, cl) * smoothstep(0.0, 0.2, y);
  float s = max(dot(d, uAirSun), 0.0); return c + vec3(1.0, 0.86, 0.66) * (pow(s, 7.0) * 0.32 + pow(s, 90.0) * 0.5);
}
vec3 dim(float y) { return exp(min(y, 0.0) * uFall); }
/** What the water itself looks like in a direction: brighter above, gone below. */
vec3 airColour(vec3 d) {
  vec3 l = dim(cameraPosition.y + d.y * 9.0); float up = smoothstep(-0.8, 1.0, d.y);
  return (mix(uDeep, uShallow, up * up) + uAirGlow * pow(max(dot(d, uAirSun), 0.0), 4.0)) * l * uRise;
}
vec3 throughAir(vec3 c, vec3 wp) {
  vec3 v = wp - cameraPosition; float d = length(v); v /= d;
  vec3 wet = c * exp(-uAbsorb * d) + airColour(v) * (1.0 - exp(-uAirBody.x * d));
  vec3 dry = mix(c, sky(normalize(vec3(v.x, 0.01, v.z))), 1.0 - exp(-max(d - 14.0, 0.0) * 0.011));
  return banked(mix(dry, wet, beneath(v)), d);
}
float caustic(vec2 p) {
  p *= 0.62; vec2 i = p; float c = 1.0, t = uTime * 0.42;
  for (int n = 0; n < 3; n++) { float k = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.007), p.y / (cos(i.y + k) / 0.007))); }
  c /= 3.0; return clamp(pow(abs(1.17 - pow(c, 1.4)), 8.0), 0.0, 3.0);
}`;

/** The same for vertex shaders, which have no pixel to look behind. */
const WATER_V = WATER.replace(BANK_GLSL, "vec3 banked(vec3 c, float d) { return c; }");

const LIT = /* glsl */ `
{ vec3 d = dim(vWorld.y); float open_ = vShade.y;
  float c = caustic(vWorld.xz - uAirSun.xz / uAirSun.y * vWorld.y) * smoothstep(-24.0, -3.0, vWorld.y);
  reflectedLight.directDiffuse *= d * (0.35 + 0.65 * open_) * (0.55 + 1.5 * c); reflectedLight.indirectDiffuse *= d * (0.12 + 0.88 * open_ * open_) * uRise;
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 l = uLamps[i].xyz - vWorld; float r2 = dot(l, l); float k = uLamps[i].w * (0.25 + 0.75 * max(dot(nW, l) / sqrt(r2), 0.0)) / (0.8 + r2);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.40, 0.13) * k * (0.4 + 0.6 * open_); }
  // Daylight falls through the roof of the cave in one pool.
  { vec2 q = vWorld.xz - uSkylight.xy - vec2(0.10, -0.16) * (vWorld.y + 30.0); float pool = smoothstep(1.9, 0.5, length(q)) * smoothstep(-28.5, -30.5, vWorld.y) * smoothstep(-40.5, -38.0, vWorld.y);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.62, 1.0, 0.84) * pool * uSkylight.z * (0.35 + 0.65 * max(nW.y, 0.0)) * (0.7 + 1.4 * caustic(vWorld.xz * 1.5)); } }
`;
/** The hole in the cave's roof (tools/worlds/dive.py, SKYLIGHT). */
const HOLE = new Vector2(Math.cos(4.0) * 11.2, -Math.sin(4.0) * 11.2);

export async function dive(kit: WorldKit): Promise<World> {
  const { tier } = kit;
  const [reef, life, garden, plan] = await Promise.all([kit.meshes("reef"), kit.meshes("life"), kit.meshes("garden"), kit.json<Layout>("layout")]);
  for (const [k, v] of garden) life.set(k, v);
  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1.6, NEAR, 700);

  // ---- water and light ----
  const forward = new Vector3(0, 0, -1), rise = { value: 1 }, absorb = new Vector3(0.072, 0.040, 0.047);
  const air = createAir();
  air.glsl = WATER;
  air.sun.value.set(0.34, 0.78, -0.52).normalize();
  air.glow.value.setRGB(0.42, 0.52, 0.42);
  air.body.value.set(0.062, 0, 0, 0);
  air.extra = {
    uAbsorb: { value: absorb },
    uFall: { value: new Vector3(0.050, 0.040, 0.045) },
    uDeep: { value: new Color(0.012, 0.03, 0.028) },
    uShallow: { value: new Color(0.16, 0.36, 0.31) },
    uForward: { value: forward },
    uRise: rise,
  };
  const lampLight = Array.from({ length: LAMPS }, () => new Vector4(0, -100, 0, 0));
  const sun = new DirectionalLight(new Color(1, 0.95, 0.84), 4.6);
  sun.position.copy(air.sun.value).multiplyScalar(50);
  scene.add(sun, sun.target, new HemisphereLight(0xbfe0d2, 0x27443c, 2.1));

  const skylight = { value: new Vector3(HOLE.x, HOLE.y, 0) };
  air.bankAt.value.set(1.6, 6.5, 1, 1);
  air.bankColour.value.setRGB(0.0045, 0.0125, 0.0125);

  // ---- materials ----
  const SHADE_V = "attribute vec2 uv1;\nvarying vec2 vShade;\nvarying vec3 vUp;\n";
  const SHADE_F = `varying vec2 vShade;\nvarying vec3 vUp;\nuniform vec4 uLamps[${LAMPS}]; uniform vec3 uSkylight;\n`;
  const FROM = "vShade = vec2(uv1.x, 1.0 - uv1.y); vUp = normalize(mat3(toWorld) * normal);";
  const wet = <M extends Material>(m: M, p: Partial<Patch> & { key: string }) =>
    inAir(m, air, {
      ...p,
      vert: SHADE_V + (p.vert ?? ""),
      frag: SHADE_F + (p.frag ?? ""),
      move: `${FROM}${p.move ?? ""}`,
      light: LIT + (p.light ?? ""),
      uniforms: { uLamps: { value: lampLight }, uSkylight: skylight, ...p.uniforms },
    });
  const rock = kit.map("rock", { anisotropy: 8 }), rockN = kit.map("rock_n", { data: true }), crust = kit.map("crust", { anisotropy: 4 }), crustN = kit.map("crust_n", { data: true });
  /** Rock projected from three sides, grown over: pale crust on top, rust and weed in patches. */
  const TRI = /* glsl */ `
    uniform sampler2D tRock, tRockN, tCrust, tCrustN;
    vec3 tri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
    vec3 bump(sampler2D t, vec3 p, vec3 w, vec3 n) { vec3 x = texture2D(t, p.zy).xyz * 2.0 - 1.0, y = texture2D(t, p.xz).xyz * 2.0 - 1.0, z = texture2D(t, p.xy).xyz * 2.0 - 1.0;
      return vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z; }
    vec3 weigh(vec3 n) { vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }
  `;
  const reefMat = wet(new MeshLambertMaterial(), {
    key: "reef",
    frag: TRI,
    colour: /* glsl */ `{ vec3 w = weigh(vUp); vec3 r = tri(tRock, vWorld * 0.21, w) * 3.4 + tri(tRock, vWorld * 0.83 + 0.3, w) * 1.2; vec3 k = tri(tCrust, vWorld * 0.34, w);
      float n = n2(vWorld.xz * 0.55 + vWorld.y * 0.4) * 0.6 + n2(vWorld.xy * 1.7 + 3.0) * 0.4; float g = smoothstep(0.42, 0.7, n + (k.r - 0.35) * 0.6 + vUp.y * 0.16);
      vec3 life = mix(k * vec3(0.95, 0.72, 0.5), mix(vec3(0.42, 0.13, 0.07), vec3(0.13, 0.19, 0.09), smoothstep(0.4, 0.62, n2(vWorld.yz * 0.8 + 11.0))) * (0.5 + k.g * 1.6), smoothstep(0.35, 0.6, n2(vWorld.xy * 0.6 + 5.0)));
      diffuseColor.rgb = mix(r * vec3(0.8, 0.86, 0.8), life, g * 0.9) * (0.45 + 0.65 * vShade.y); }\n`,
    normal: /* glsl */ `{ vec3 w = weigh(vUp); vec3 n = normalize(vUp + bump(tRockN, vWorld * 0.21, w, vUp) * 0.85 + bump(tCrustN, vWorld * 0.34, w, vUp) * 0.75); normal = normalize((viewMatrix * vec4(n, 0.0)).xyz); }\n`,
    uniforms: { tRock: { value: rock }, tRockN: { value: rockN }, tCrust: { value: crust }, tCrustN: { value: crustN } },
  });
  const bedMat = wet(new MeshLambertMaterial({ map: kit.map("bed", { anisotropy: 4 }) }), {
    key: "bed",
    frag: TRI,
    colour: `{ vec3 k = texture2D(tCrust, vWorld.xz * 0.3).rgb; diffuseColor.rgb = diffuseColor.rgb * (0.5 + k * 1.1) * (0.4 + 0.6 * vShade.y); }\n`,
    normal: `{ vec3 n = normalize(vUp + bump(tCrustN, vWorld * 0.3, vec3(0.0, 1.0, 0.0), vUp) * 0.9); normal = normalize((viewMatrix * vec4(n, 0.0)).xyz); }\n`,
    uniforms: { tRock: { value: rock }, tRockN: { value: rockN }, tCrust: { value: crust }, tCrustN: { value: crustN } },
  });
  const sway = (a: string) => `{ vec3 o = toWorld[3].xyz; float w = uTime * 0.55 + o.x * 0.5 + o.z * 0.4; float a = ${a}; transformed.x += (sin(w - position.y * 0.45) + 0.3 * sin(w * 2.3 + position.y)) * a; transformed.z += cos(w * 0.83 - position.y * 0.4) * a * 0.8; }`;
  const leafUp = "normal = normalize(normal * 0.5 + (viewMatrix * vec4(uAirSun, 0.0)).xyz * 0.8);\n";
  const mats: Record<string, Material> = {
    reef: reefMat,
    bed: bedMat,
    boulder: reefMat,
    outcrop: reefMat,
    kelp: wet(new MeshLambertMaterial({ side: DoubleSide }), {
      key: "kelp",
      vert: "varying vec2 vB;\n",
      move: `vB = uv;${sway("0.035 * position.y + 0.012 * position.y * position.y")}`,
      frag: "varying vec2 vB;\n",
      colour: "diffuseColor.rgb = mix(vec3(0.075, 0.055, 0.018), vec3(0.27, 0.19, 0.055), smoothstep(0.05, 0.9, vB.x)) * (0.55 + 0.8 * n2(vWorld.xy * 9.0)); if (vWorld.y > sea(vWorld.xz) - 0.12) discard;\n",
      normal: leafUp,
    }),
    sponge: wet(new MeshLambertMaterial({ side: DoubleSide }), {
      key: "sponge",
      vert: "varying vec3 vO;\n",
      move: "vO = position + toWorld[3].xyz;",
      frag: "varying vec3 vO;\n",
      colour: "{ float t = fract(sin(dot(floor(vO.xz * 0.5), vec2(12.9, 78.2))) * 437.0); vec3 c = mix(vec3(0.62, 0.34, 0.10), vec3(0.50, 0.13, 0.08), step(0.55, t)); diffuseColor.rgb = c * (0.5 + 0.7 * n2(vO.xy * 38.0) + 0.25 * n2(vO.zy * 14.0)); }\n",
    }),
    tuft: wet(new MeshLambertMaterial({ side: DoubleSide }), {
      key: "tuft",
      move: sway("0.09 * position.y"),
      colour: "{ float t = n2(vWorld.xz * 0.7 + 4.0); diffuseColor.rgb = mix(vec3(0.16, 0.19, 0.06), mix(vec3(0.46, 0.20, 0.11), vec3(0.50, 0.42, 0.26), step(0.62, t)), smoothstep(0.4, 0.5, t)) * (0.35 + 0.9 * vShade.x); }\n",
      normal: leafUp,
    }),
    fan: wet(new MeshLambertMaterial({ map: kit.map("fan", { clamp: true }), side: DoubleSide, alphaTest: 0.4 }), {
      key: "fan",
      move: sway("0.05 * position.y * position.y"),
      colour: "{ float t = fract(sin(dot(floor(vWorld.xz * 0.7), vec2(12.9, 78.2))) * 437.0); diffuseColor.rgb *= mix(vec3(1.25, 0.42, 0.24), mix(vec3(1.1, 0.72, 0.36), vec3(0.8, 0.3, 0.34), step(0.7, t)), step(0.45, t)); vec2 tx = vMapUv * 768.0, dx = dFdx(tx), dy = dFdy(tx); diffuseColor.a *= 1.0 + max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))) * 0.3; }\n",
      normal: leafUp,
    }),
    // Corals take one colour each, from where they stand; the growing tips are pale.
    coral: wet(new MeshLambertMaterial({ side: DoubleSide }), {
      key: "coral",
      vert: "varying vec3 vO; varying vec2 vB;\n",
      move: "vO = toWorld[3].xyz; vB = uv;",
      frag: "varying vec3 vO; varying vec2 vB;\n",
      colour: "{ float t = fract(sin(dot(floor(vO.xz * 0.9), vec2(12.9, 78.2))) * 437.0); vec3 c = t < 0.3 ? vec3(0.80, 0.27, 0.12) : t < 0.55 ? vec3(0.74, 0.52, 0.22) : t < 0.75 ? vec3(0.58, 0.20, 0.27) : vec3(0.46, 0.44, 0.24); diffuseColor.rgb = mix(c * (0.55 + 0.6 * n2(vWorld.xy * 34.0 + vWorld.z * 21.0)), vec3(0.95, 0.80, 0.62), smoothstep(0.72, 1.0, vB.x) * 0.6); }\n",
    }),
    brain: wet(new MeshLambertMaterial(), {
      key: "brain",
      vert: "varying vec3 vO; varying vec3 vP;\n",
      move: "vO = toWorld[3].xyz; vP = position;",
      frag: "varying vec3 vO; varying vec3 vP;\n",
      colour: "{ vec3 q = vP * 34.0; float m = sin(q.x + 2.4 * sin(q.z * 0.42 + 1.7 * sin(q.y * 0.3))) * cos(q.z * 0.9 + 2.2 * sin(q.x * 0.37 + q.y * 0.28)); float t = fract(sin(dot(floor(vO.xz), vec2(12.9, 78.2))) * 437.0); vec3 c = mix(vec3(0.60, 0.40, 0.18), vec3(0.42, 0.42, 0.20), step(0.5, t)); diffuseColor.rgb = c * mix(0.55, 1.0, smoothstep(-0.25, 0.3, m)); }\n",
    }),
    anemone: wet(new MeshLambertMaterial({ side: DoubleSide }), {
      key: "anemone",
      vert: "varying vec2 vB; varying vec3 vO;\n",
      move: `vB = uv; vO = toWorld[3].xyz;${sway("0.10 * position.y")}`,
      frag: "varying vec2 vB; varying vec3 vO;\n",
      colour: "{ float t = fract(sin(dot(floor(vO.xz * 0.8), vec2(12.9, 78.2))) * 437.0); vec3 c = mix(vec3(0.62, 0.20, 0.13), vec3(0.72, 0.56, 0.36), step(0.5, t)); diffuseColor.rgb = mix(c * 0.45, mix(c, vec3(1.0, 0.86, 0.70), smoothstep(0.75, 1.0, vB.x)), vB.x); }\n",
      normal: leafUp,
      light: "totalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.08, 0.07) * vB.x * uRise;\n",
    }),
    star: wet(new MeshLambertMaterial({ side: DoubleSide }), { key: "star", vert: "varying vec3 vO;\n", move: "vO = toWorld[3].xyz;", frag: "varying vec3 vO;\n", colour: "{ float t = fract(sin(dot(floor(vO.xz * 1.3), vec2(12.9, 78.2))) * 437.0); diffuseColor.rgb = mix(vec3(0.82, 0.26, 0.09), vec3(0.52, 0.13, 0.17), step(0.55, t)) * (0.55 + 0.9 * n2(vWorld.xz * 60.0 + vWorld.y * 50.0)); }\n" }),
    urchin: wet(new MeshLambertMaterial({ color: 0x2a1520, side: DoubleSide }), { key: "urchin" }),
    iron: wet(new MeshLambertMaterial({ color: 0x4b3f35 }), { key: "iron", colour: "diffuseColor.rgb *= 0.55 + 0.8 * n2(vWorld.xy * 21.0 + vWorld.z * 13.0);\n" }),
    cast: wet(new MeshLambertMaterial({ map: kit.map("cast"), color: 0xb9aa92 }), { key: "cast", colour: "diffuseColor.rgb *= 1.5 * mix(vec3(1.0), vec3(0.5, 0.58, 0.36), smoothstep(0.45, 0.75, n2(vWorld.xy * 1.3) * 0.6 + n2(vWorld.zy * 4.0) * 0.4)) * (0.6 + 0.4 * smoothstep(0.0, 0.8, vUp.y + 0.4));\n" }),
    // The buoys sit across the waterline: dry above it, wet and dim below.
    buoy: wet(new MeshLambertMaterial({ map: kit.map("buoy") }), { key: "buoy", colour: "diffuseColor.rgb *= mix(vec3(0.36, 0.42, 0.36), vec3(0.66, 0.58, 0.54), smoothstep(-0.02, 0.1, vWorld.y - sea(vWorld.xz)));\n" }),
  };

  // ---- the reef ----
  for (const name of ["pinnacle", "bed", "cave"]) for (const p of reef.get(name) ?? []) scene.add(Object.assign(new Mesh(p.geometry, mats[p.material] ?? reefMat), { name }));
  const M = new Matrix4(), Q = new Quaternion(), V = new Vector3();
  for (const [kind, all] of Object.entries(plan.items)) {
    const parts = life.get(kind);
    if (!parts || kind === "block") continue;
    const list = tier === 1 && /^(tuft|coral|star|urchin)/.test(kind) ? all.filter((_, i) => i % 2) : all;
    // Grouped by depth, so only the band around the camera is drawn.
    const bands = new Map<number, typeof list>();
    for (const it of list) bands.set(Math.floor(it[1] / 9), [...(bands.get(Math.floor(it[1] / 9)) ?? []), it]);
    for (const items of bands.values())
      for (const p of parts) {
        const mesh = new InstancedMesh(p.geometry, mats[p.material] ?? reefMat, items.length);
        items.forEach((i, n) => mesh.setMatrixAt(n, M.compose(V.set(i[0], i[1], i[2]), Q.set(i[3], i[4], i[5], i[6]), new Vector3(i[7], i[7], i[7]))));
        mesh.computeBoundingSphere();
        scene.add(mesh);
      }
  }

  // ---- the way down ----
  const STOPS = [0, 1, 2, 3, 4, 5, 6, 7];
  const depth = curve([0, 1, 2, 3, 4, 5, 6, 7].map((t, i) => [t * 100, [-1.05, 1.0, 8.2, 16.8, 25.6, 34.2, 41.3, 41.2][i]]));
  const orbit = curve(STOPS.map((t, i) => [t * 100, [0.02, 0.1, 0.5, 1.7, 2.9, 4.1, 4.9, 4.98][i]]));
  const FAR = 14.6; // from the pinnacle's axis
  const at = (a: number, r: number, y: number) => new Vector3(Math.cos(a) * r, y, -Math.sin(a) * r);

  // ---- the block, and the four lines tied to it ----
  const b = plan.items.block?.[0] ?? [2, plan.floor, 10, 0, 0, 0, 1, 1];
  const base = new Vector3(b[0], b[1], b[2]);
  const face = Math.atan2(base.x, base.z);
  for (const n of ["block", "rings"]) for (const p of life.get(n) ?? []) {
    const m = new Mesh(p.geometry, mats[p.material] ?? mats.iron);
    m.position.copy(base);
    m.rotation.y = face;
    scene.add(m);
  }
  const ropeMat = wet(new MeshLambertMaterial({ color: 0xd2552b, emissive: 0x9a3010, emissiveIntensity: 0.5 }), {
    key: "tether",
    vert: "varying vec2 vR;\n",
    move: "vR = uv; vShade = vec2(0.0, 1.0);",
    frag: "varying vec2 vR;\n",
    colour: "diffuseColor.rgb *= 0.55 + 0.7 * sin(fract(vR.x * 1400.0 + vR.y * 3.0) * 3.14159);\n",
  });
  const studies = [2, 3, 4, 5].map((stop, i) => {
    // Each line hangs a little to the open side of the rock, where that study's words are not.
    const a = i === 3 ? 3.99 : orbit(stop * 100) + (i % 2 ? 0.05 : -0.05), y = -depth(stop * 100) + (i === 3 ? 1.3 : 0);
    const ring = new Vector3(i % 2 ? 0.85 : -0.85, 1.28, i < 2 ? 0.85 : -0.85).applyAxisAngle(new Vector3(0, 1, 0), face).add(base);
    const end = 4.9, pts = [at(a, 10.4, -0.7), at(a, i === 3 ? 11.1 : 10.5, y * 0.5), at(a, i === 3 ? 11.1 : 10.6, y - 0.15), at(a + 0.02, i === 3 ? 11.4 : 10.7, y - 3)];
    for (let k = 1; k <= 4; k++) pts.push(at(mix(a, end, k / 5), 11.2 + Math.sin(k * 1.3) * 0.4, mix(y - 3, base.y + 3.4, k / 4.4)));
    pts.push(ring.clone().setY(ring.y + 0.9), ring);
    const line = new CatmullRomCurve3(pts, false, "centripetal");
    const rope = new Mesh(new TubeGeometry(line, 260, 0.017, 6), ropeMat);
    scene.add(rope);
    const lamp = at(a, i === 3 ? 11.1 : 10.6, y - 0.15);
    const glow = new ShaderMaterial({
      uniforms: { ...airUniforms(air), uOn: { value: 0 } },
      vertexShader: "varying vec3 vWorld; varying vec3 vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec3 vWorld; varying vec3 vN; uniform float uOn; ${WATER} void main() { float f = abs(normalize(vN).z); gl_FragColor = vec4(throughAir(mix(vec3(0.07, 0.05, 0.04), vec3(9.0, 3.5, 1.1) * (0.35 + f * f), uOn), vWorld), 1.0); }`,
    });
    for (const [n, m] of [["lamp", mats.iron], ["glow", glow]] as const) for (const p of life.get(n) ?? []) {
      const o = new Mesh(p.geometry, m);
      o.position.copy(lamp);
      o.scale.setScalar(1.5);
      scene.add(o);
    }
    const buoy = new Mesh(life.get("buoy")?.[0].geometry, mats.buoy);
    buoy.layers.enable(MIRRORED);
    scene.add(buoy);
    return { stop, a, lamp, glow, buoy, bob: 0, flare: 0, top: new Vector3([9.6, 1, -9, -19][i], 0, [-1.7, -5.6, -3.2, 1.5][i]), spin: i * 1.9 };
  });
  // The buoys gather where the page opens; each tether leaves for its own side below.

  // ---- the surface, from both sides ----
  const seg = 128, rings = 110, pos: number[] = [], idx: number[] = [];
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) {
    const R = 0.05 * Math.pow(12000, r / (rings - 1)), a = (s / seg) * Math.PI * 2;
    pos.push(Math.cos(a) * R, 0, Math.sin(a) * R);
    if (r < rings - 1) {
      const i = r * seg + s, j = r * seg + ((s + 1) % seg);
      idx.push(i, j, i + seg, j, j + seg, i + seg);
    }
  }
  const seaGeo = new BufferGeometry();
  seaGeo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  seaGeo.setIndex(idx);
  // The sea is a mirror first: buoys stand on their own reflections, broken up by the ripples.
  const mirror = createMirror(kit.renderer, { y: 0, scale: tier === 2 ? 0.5 : 0.33 });
  const seaMat = new ShaderMaterial({
    uniforms: { ...airUniforms(air), ...mirror.uniforms },
    side: DoubleSide,
    vertexShader: `varying vec3 vWorld; ${WATER_V} void main() { vec3 p = position; p.xz += cameraPosition.xz; p.y = sea(p.xz) * smoothstep(500.0, 60.0, length(position.xz)); vWorld = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vWorld; ${WATER} ${MIRROR_GLSL}
      vec2 slope(vec2 p, float d) { vec2 g = vec2(0.0); float e = 0.02, a = 0.034, f = 2.3; mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
        for (int i = 0; i < 5; i++) { float k = a * smoothstep(1.0, 0.1, d * f * 0.0045); vec2 q = p * f + uTime * vec2(0.32, 0.21) * float(i + 1); float n = n2(q); g += k * vec2(n2(q + vec2(e, 0.0)) - n, n2(q + vec2(0.0, e)) - n) / e; p = r * p + 3.1; f *= 1.9; a *= 0.82; } return g * 3.2; }
      void main() {
        vec3 v = vWorld - cameraPosition; float d = length(v); v /= d; float below = beneath(v), e = 0.05;
        vec2 g = vec2(sea(vWorld.xz + vec2(e, 0.0)) - sea(vWorld.xz - vec2(e, 0.0)), sea(vWorld.xz + vec2(0.0, e)) - sea(vWorld.xz - vec2(0.0, e))) / (2.0 * e) + slope(vWorld.xz, d);
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y)), c;
        if (below < 0.5) {
          float f = 0.02 + 0.98 * pow(1.0 - max(dot(-v, n), 0.0), 5.0); vec3 r = reflect(v, n); r.y = abs(r.y);
          c = mix(vec3(0.045, 0.085, 0.075) + vec3(0.03, 0.05, 0.04) * max(n.x * 4.0, 0.0), sky(r), f);
          vec4 m = mirrored(vec3(vWorld.x, 0.0, vWorld.z), vec2(g.x * 0.10, g.y * 0.34) / (1.0 + d * 0.03), 0.6); c = mix(c, m.rgb, m.a * clamp(f * 2.2 + 0.22, 0.0, 0.85));
          c += vec3(1.0, 0.88, 0.68) * pow(max(dot(r, uAirSun), 0.0), 260.0) * 5.0;
          c = throughAir(c, vWorld);
        } else {
          n = -n; vec3 t = refract(v, n, 1.333); float k = max(dot(-v, n), 0.0);
          if (dot(t, t) > 0.0) { float f = 0.02 + 0.98 * pow(1.0 - max(dot(t, -n), 0.0), 5.0); c = mix(sky(normalize(vec3(t.x, abs(t.y), t.z))) * vec3(0.85, 1.0, 0.92) * 1.7, airColour(reflect(v, n)), clamp(f, 0.0, 1.0)); }
          else c = airColour(reflect(v, n)) * 1.05;
          c = banked(c * exp(-uAbsorb * d * 0.8) + airColour(v) * (1.0 - exp(-uAirBody.x * d * 0.75)), d);
        }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const surface = new Mesh(seaGeo, seaMat);
  surface.frustumCulled = false;
  const dome = new Mesh(
    new SphereGeometry(640, 40, 24),
    new ShaderMaterial({
      uniforms: airUniforms(air),
      side: BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); }",
      fragmentShader: `varying vec3 vDir; ${WATER} void main() { vec3 d = normalize(vDir); gl_FragColor = vec4(banked(beneath(d) > 0.5 ? airColour(d) : sky(d), 999.0), 1.0); }`,
    }),
  );
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  scene.add(dome, surface);

  // ---- who lives here ----
  const many = (n: number) => (tier === 2 ? n : Math.round(n * 0.45));
  const shoals: Record<"silver" | "garden" | "jacks", Shoal> = {
    silver: createShoal(air, WATER, WATER_V, life.get("fish")![0].geometry, {
      key: "silver", count: many(230), size: 0.5, seed: 7, spread: [0.34, 1.35, 1.5],
      paint: "base = mix(vec3(0.34, 0.37, 0.33), vec3(0.025, 0.045, 0.04), smoothstep(-0.25, 0.55, vK.x)); base = mix(base, vec3(0.42, 0.36, 0.2), 0.6 * smoothstep(0.16, 0.0, abs(vK.x - 0.12)));",
    }),
    // Small, bright, and never far from the coral.
    garden: createShoal(air, WATER, WATER_V, life.get("fish_b")![0].geometry, {
      key: "garden", count: many(84), size: 0.36, seed: 21, spread: [0.26, 1.7, 0.75],
      paint: "float t = step(0.62, vK.z); base = mix(vec3(0.98, 0.33, 0.07), vec3(0.95, 0.70, 0.14), t); base = mix(base, vec3(0.92, 0.86, 0.74), smoothstep(0.045, 0.02, abs(vK.y - 0.27)) + (1.0 - t) * smoothstep(0.05, 0.025, abs(vK.y - 0.55))); base = mix(base, vec3(0.02), t * smoothstep(0.05, 0.03, abs(vK.y - 0.12))); base *= 1.25; shine = 0.25;",
    }),
    jacks: createShoal(air, WATER, WATER_V, life.get("fish_c")![0].geometry, {
      key: "jacks", count: many(46), size: 0.95, seed: 33, spread: [0.2, 1.05, 0.95],
      paint: "base = mix(vec3(0.50, 0.55, 0.53), vec3(0.05, 0.10, 0.11), smoothstep(-0.2, 0.7, vK.x)); base = mix(base, vec3(0.62, 0.44, 0.12), smoothstep(0.80, 0.88, vK.y)); shine = 1.5;",
    }),
  };
  for (const q of Object.values(shoals)) scene.add(q.mesh);
  const swimmer = (name: string, key: string, move: string, colour: string, size: number) => {
    const g = new Group();
    for (const p of life.get(name) ?? []) g.add(new Mesh(p.geometry, wet(new MeshLambertMaterial({ side: DoubleSide }), { key, vert: "varying vec3 vO; varying vec2 vB; uniform float uBeat;\n", move: `vO = position; vB = uv; ${move}`, frag: "varying vec3 vO; varying vec2 vB;\n", colour, light: "totalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.075, 0.07) * uRise;\n", uniforms: { uBeat: { value: 0 } } })));
    g.scale.setScalar(size);
    scene.add(g);
    return { g, at: new Vector3(), was: new Vector3(), yaw: 0, roll: 0, first: true, push: 0 };
  };
  const FLAP = (rate: string, up: string, lag: string) => `{ float w = uv.x, a = sin(uTime * ${rate} - w * ${lag} + toWorld[3].y) * w * ${up}; transformed.y += a; transformed.z *= 1.0 - 0.12 * w * abs(sin(uTime * ${rate} - w)); transformed.x += cos(uTime * ${rate} - w * ${lag}) * w * 0.06; }`;
  const turtle = swimmer("turtle", "turtle", FLAP("1.35", "0.42", "1.1"), `{ vec2 q = vO.xz * vec2(7.5, 8.5); q.x += 0.5 * step(1.0, mod(floor(q.y + 0.5), 2.0)); vec2 f = abs(fract(q) - 0.5); float plate = smoothstep(0.02, 0.09, 0.5 - max(f.x, f.y)); float n = n2(vO.xz * 26.0);
    vec3 shell = mix(vec3(0.62, 0.44, 0.20), mix(vec3(0.17, 0.095, 0.04), vec3(0.36, 0.20, 0.08), n), plate); vec3 skin = mix(vec3(0.62, 0.52, 0.34), vec3(0.15, 0.13, 0.08), smoothstep(0.35, 0.55, n2(vO.xz * 34.0)));
    diffuseColor.rgb = vShade.x > 0.9 ? shell : vShade.x > 0.6 ? vec3(0.66, 0.56, 0.36) : skin; }\n`, 1.25);
  const mantas = (tier === 2 ? [2.1, 1.5] : [2.1]).map((k) => swimmer("manta", "manta", FLAP("0.95", "0.55", "1.5"), "{ float top = vShade.x; vec3 back = mix(vec3(0.030, 0.045, 0.052), vec3(0.62, 0.64, 0.58), smoothstep(0.10, 0.03, abs(vO.x - 0.16 - abs(vO.z) * 0.22)) * smoothstep(0.62, 0.3, abs(vO.z)) * smoothstep(0.04, 0.12, abs(vO.z)) * 0.8); vec3 belly = vec3(0.72, 0.74, 0.66) * (1.0 - 0.7 * smoothstep(0.62, 0.95, vB.x)) * (1.0 - 0.75 * step(0.64, n2(vO.xz * 9.0))); diffuseColor.rgb = mix(belly, back, top); }\n", k));
  /** Points a swimmer the way it is going, leaning into its turns. */
  const steer = (o: (typeof mantas)[number], dt: number) => {
    V.subVectors(o.at, o.was);
    if (o.first || V.length() > 3) {
      o.first = false;
      o.was.copy(o.at);
    } else if (V.lengthSq() > 1e-9) {
      const yaw = Math.atan2(-V.z, V.x), d = Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw));
      o.yaw += d * Math.min(1, dt * 1.6);
      o.roll += (clamp(d * 0.9, -0.6, 0.6) - o.roll) * Math.min(1, dt * 1.5);
      o.g.rotation.set(o.roll, o.yaw, clamp(V.y / Math.max(1e-6, Math.hypot(V.x, V.z)), -0.5, 0.5), "YXZ");
      o.was.copy(o.at);
    }
    o.g.position.copy(o.at);
  };

  // Jellyfish hang in the open water at the third study.
  const homes = Array.from({ length: tier === 2 ? 11 : 6 }, (_, i) => at(orbit(400) + [0.16, 0.34, 0.02, 0.27, 0.44, 0.1, 0.38, 0.22, -0.12, 0.52, 0.3][i], [10.6, 11.4, 9.4, 9.0, 10.4, 11.9, 9.2, 12.2, 9.6, 11.6, 10.4][i], -depth(400) + [0.7, 1.9, 2.6, -1.2, 0.2, -2.1, 3.4, -2.9, -3.4, -1.4, 4.4][i]));
  const jellies = createJellies(air, WATER, homes), lifted = homes.map(() => 0), pushed = homes.map(() => 0);
  scene.add(jellies.mesh);

  // The octopus has a rock of its own in the cave, on the side the words leave free.
  const flush = { value: 0 };
  const octo = createOctopus(
    wet(new MeshLambertMaterial(), { key: "octopus", vert: "varying vec3 vO; varying vec2 vS;\n", move: "vO = position; vS = uv; vShade = vec2(0.0, 1.0);", frag: "varying vec3 vO; varying vec2 vS; uniform float uFlush;\n", colour: OCTOPUS_SKIN, uniforms: { uFlush: flush } }),
    1.15,
  );
  scene.add(octo.group);
  const den = at(3.965, 9.7, -36.4), cast = new Raycaster(), caveMesh = scene.getObjectByName("cave");
  const ledge = life.get("boulder_a")?.[0];
  if (ledge && caveMesh) {
    cast.set(new Vector3(den.x, -33.5, den.z), new Vector3(0, -1, 0));
    const floor = cast.intersectObject(caveMesh, false)[0]?.point.y ?? -37.6;
    ledge.geometry.computeBoundingBox();
    const bb = ledge.geometry.boundingBox!, rise_ = 1.75, stone = new Mesh(ledge.geometry, reefMat);
    stone.scale.set(1.5, rise_ / (bb.max.y - bb.min.y), 1.5);
    stone.position.set(den.x, floor - bb.min.y * stone.scale.y - 0.15, den.z);
    stone.updateMatrixWorld();
    scene.add(stone);
    den.y = cast.intersectObject(stone, false)[0]?.point.y ?? floor;
  }
  const trip = new CatmullRomCurve3([den, at(4.05, 11.2, den.y + 1.5), at(4.3, 12.6, -36.1), at(4.55, 13.2, -38.2), at(4.76, 12.4, -40), new Vector3(base.x * 1.06, base.y + 1.2, base.z * 1.06)], false, "centripetal");
  const tripLength = trip.getLength(), octoAt = den.clone(), octoDir = new Vector3(), going = new Vector3();
  let gone = 0, startled = 0;

  // One shaft of daylight stands in the cave.
  const ray = new Mesh(
    new CylinderGeometry(1.15, 1.9, 9.5, 40, 1, true).translate(0, -4.75, 0),
    new ShaderMaterial({
      uniforms: { ...airUniforms(air), uOn: { value: 0 } },
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: "varying vec3 vWorld; varying vec3 vN; varying float vH; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vH = -position.y / 9.5; vWorld = w.xyz; vN = normalize(vec3(position.x, 0.0, position.z)); gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec3 vWorld; varying vec3 vN; varying float vH; uniform float uOn; ${WATER} void main() { vec3 v = normalize(cameraPosition - vWorld); float e = abs(dot(normalize(vN.xz), normalize(v.xz))); float a = smoothstep(0.0, 0.75, e) * smoothstep(0.0, 0.10, vH) * (1.0 - smoothstep(0.25, 1.0, vH)) * (0.55 + 0.45 * sin(atan(vN.z, vN.x) * 9.0 + uTime * 0.3) * sin(atan(vN.z, vN.x) * 4.0 - uTime * 0.21)); float bk = banked(vec3(1.0), length(cameraPosition - vWorld)).g; gl_FragColor = vec4(vec3(0.42, 0.86, 0.70) * a * uOn * 0.13 * bk, 1.0); }`,
    }),
  );
  ray.position.set(HOLE.x, -29.2, HOLE.y);
  ray.rotation.set(0.12, 0, 0.1);
  scene.add(ray);

  // ---- what answers the pointer ----
  let here = 0;
  const thing = (at_: Vector3, r_: number, on: () => boolean, act: () => void): Thing => ({ at: at_, r: r_, hover: 0, on, act });
  const middle = { silver: new Vector3(), garden: new Vector3(), jacks: new Vector3() };
  const fright = { silver: 0, garden: 0, jacks: 0 };
  const things = {
    octo: thing(new Vector3(), 0.75, () => octo.group.visible, () => (startled = 1)),
    turtle: thing(turtle.at, 0.8, () => turtle.g.visible, () => (turtle.push = 1)),
    mantas: mantas.map((m) => thing(m.at, 1.6, () => m.g.visible, () => (m.push = 1))),
    jellies: jellies.at.map((p, i) => thing(p, 0.5, () => jellies.mesh.visible, () => (pushed[i] = 1))),
    lamps: studies.map((k) => thing(k.lamp, 0.4, () => Math.abs(here - k.stop) < 0.45, () => (k.flare = 1))),
    buoys: studies.map((k) => thing(k.buoy.position, 1.1, () => here < 0.55, () => (k.bob = 1))),
    shoals: (["silver", "garden", "jacks"] as const).map((k) => thing(middle[k], 1.7, () => shoals[k].mesh.visible, () => (fright[k] = 1))),
  };

  // ---- drifting silt, and the bubbles you take down with you ----
  const specks = (n: number, bubbles: boolean) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3).map(() => Math.random()), 3));
    const m = new ShaderMaterial({
      uniforms: { ...airUniforms(air), uBox: { value: bubbles ? new Vector3(4, 5, 4) : new Vector3(11, 9, 11) }, uSize: { value: 1 }, uOn: { value: 1 } },
      vertexShader: /* glsl */ `uniform vec3 uBox; uniform float uSize, uOn; varying float vA; ${WATER_V}
        void main() { vec3 s = position; vec3 p = s * uBox + ${bubbles ? "vec3(sin(uTime * 3.0 + s.x * 60.0) * 0.05, uTime * (0.6 + s.y * 0.9), cos(uTime * 2.6 + s.z * 50.0) * 0.05)" : "vec3(sin(uTime * 0.12 + s.y * 40.0) * 0.4, -uTime * (0.03 + 0.05 * s.x), cos(uTime * 0.1 + s.z * 50.0) * 0.4)"};
          p = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5; float d = length(p); p += cameraPosition; vec4 v = viewMatrix * vec4(p, 1.0);
          vA = uOn * step(p.y, sea(p.xz) - 0.03) * smoothstep(0.35, 1.0, d) * (1.0 - smoothstep(uBox.x * 0.32, uBox.x * 0.5, d)) * (0.25 + 0.75 * fract(s.x * 91.0)) * ${bubbles ? "1.0" : "(0.12 + dim(p.y).g)"};
          gl_PointSize = clamp(uSize * (0.4 + fract(s.y * 57.0)) / max(-v.z, 0.1), 1.0, 26.0); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float a = ${bubbles ? "smoothstep(0.55, 0.95, r) * smoothstep(1.0, 0.95, r) * 0.55 + pow(max(1.0 - length(gl_PointCoord - vec2(0.36, 0.34)) * 5.0, 0.0), 2.0)" : "smoothstep(1.0, 0.1, r) * 0.34"}; gl_FragColor = vec4(vec3(0.80, 0.95, 0.86) * a * vA, 1.0); }`,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const p = new Points(g, m);
    p.frustumCulled = false;
    scene.add(p);
    return m;
  };
  const silt = specks(tier === 2 ? 1100 : 450, false), bubbles = specks(tier === 2 ? 170 : 80, true);

  // ---- finish ----
  const look = createLook();
  look.veilColour.set(0x0f1c19);
  look.shade = new Color(0.004, 0.010, 0.010);
  look.shaftColour = new Color(0.62, 0.95, 0.78);
  const finish = createFinish(kit.renderer, air, look, {
    steps: tier === 2 ? 12 : 7,
    reach: 24,
    detail: tier === 2 ? 0.78 : 0.85,
    bloom: tier === 2,
    knee: 1.0,
    // Beams: the ripple pattern overhead, carried down along the light.
    density: "float density(vec3 p) { vec2 s = p.xz - uAirSun.xz / uAirSun.y * p.y; float n = n2(s * 0.42 + uTime * 0.05) * n2(s * 0.95 - uTime * 0.07 + 5.0); return smoothstep(0.22, 0.62, n) * dim(p.y).g * step(p.y, 0.0); }",
  });

  let turn = 0;
  const eye = new Vector3(), aim = new Vector3(), up = new Vector3(0, 1, 0);
  const veil = { l: 0, r: 0, b: 0 };

  return {
    scene,
    camera,
    finish,
    things: [things.octo, things.turtle, ...things.mantas, ...things.jellies, ...things.lamps, ...things.buoys, ...things.shoals],
    keys: { surface: 0, plunge: 1, "study-0": [1.95, 2.05], "study-1": [2.95, 3.05], "study-2": [3.95, 4.05], "study-3": [4.95, 5.04], seabed: 5.8, foundation: [5.9, 6.05], ascent: 7 },
    frame(f) {
      const s = clamp(f.at, 0, 7), portrait = clamp((1.05 - f.aspect) / 0.3), dt = f.dt > 0.04 ? 1 : Math.min(1, f.dt * 2.5);
      air.time.value = f.time;
      here = s;
      const y = -depth(s * 100), a = orbit(s * 100), under = smooth(0.5, 1, s), last = smooth(6.1, 7, s);
      let l = 0, r = 0, haze = 0;
      for (const q of f.beats) {
        if (q.side === "left" || q.side === "wide") l = Math.max(l, q.weight);
        if (q.side === "right") r = Math.max(r, q.weight);
        if (q.side === "wide") haze = Math.max(haze, q.weight * 0.72);
      }
      turn += ((l - r) * (1 - portrait) - turn) * dt;
      veil.l = l * (1 - portrait);
      veil.r = r * (1 - portrait);
      veil.b = Math.max(l, r) * portrait;

      // A slow drift, as if held by the water.
      const float = under * 0.09;
      eye.copy(at(a + f.px * 0.012, mix(FAR + 1.6, FAR, under) + smooth(5.35, 5.95, s) * 3.6, y + Math.sin(f.time * 0.5) * float + (1 - under) * swell(0, 0, f.time) * 0.6));
      camera.position.copy(eye);
      aim.set(0, y - mix(0.55, 0.9, under), 0);
      // Into the cave and out of it again you look where you are going.
      const along = Math.max(smooth(4.16, 4.42, s) * (1 - smooth(4.66, 4.93, s)), smooth(5.07, 5.2, s) * (1 - smooth(5.42, 5.8, s)) * 0.92);
      if (along > 0) {
        const n = Math.min(6.2, s + 0.24);
        going.copy(at(orbit(n * 100), 13.5, -depth(n * 100) - 0.2)).sub(eye).normalize().multiplyScalar(12).add(eye);
        aim.lerp(going, along);
      }
      camera.up.copy(up);
      camera.lookAt(aim);
      camera.rotateY(turn * (mix(f.wide ? 0.12 : 0.3, 0.3, under) - (f.wide ? 0.13 * smooth(4.6, 4.95, s) * (1 - smooth(5.1, 5.4, s)) : 0) + last * 0.2) - f.px * 0.04 + portrait * (smooth(4.6, 4.95, s) * (1 - smooth(5.1, 5.4, s)) * 0.3 - (1 - under) * 0.13));
      camera.rotateX((1 - under) * portrait * 0.1 + mix(0.04, 0.0, under) - f.py * 0.03 + last * 0.62 - portrait * mix(0.0, 0.16, under) * (1 - last) - smooth(5.3, 5.85, s) * (1 - last) * 0.17);
      camera.rotateZ(Math.sin(f.time * 0.31) * 0.006 * under);
      const fov = mix(mix(46, 52, under), mix(60, 64, under), portrait);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      camera.getWorldDirection(forward);

      // The deeper it gets the wider the eye opens; for the look back the water clears.
      const deep = smooth(8, 40, -y);
      const inside = smooth(4.44, 4.72, s) * (1 - smooth(5.2, 5.46, s));
      rise.value = (1 + deep * 1.6 + last * 1.9) * (1 + inside * 0.35);
      absorb.set(mix(0.072, 0.036, last), mix(0.04, 0.016, last), mix(0.047, 0.022, last));
      air.body.value.x = mix(0.062, 0.03, last);
      look.exposure = mix(0.86, mix(1.12, 1.3, deep), under);
      look.shafts = (under * mix(0.055, 0.02, deep) + last * 0.05) * (1 - inside);
      skylight.value.z = smooth(4.2, 4.6, s) * (1 - smooth(5.5, 5.8, s)) * 1.25;
      ray.visible = s > 4.2 && s < 5.6;
      (ray.material as ShaderMaterial).uniforms.uOn.value = smooth(4.3, 4.7, s);
      look.bloom = 0.5;
      look.saturation = mix(0.96, 1.12, under);
      look.contrast = mix(0.12, 0.3, under);
      look.vignette = mix(0.12, 0.3, under);
      // Wide: the words stand in a bank of darker water, with the reef's nearest things in front of it.
      if (f.wide) {
        air.bank.value.set(veil.l * 0.9 * under, veil.r * 0.9 * under, 0, haze * 1.1 * under);
        look.veil.set(veil.l * 0.35 * under, veil.r * 0.35 * under, 0, haze * 0.5 * under);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        const v = under * last * 0.96;
        look.veil.set(veil.l * v, 0, veil.b * v, Math.max(haze * 1.18, last * portrait * 0.55) * under);
      }

      studies.forEach((k, i) => {
        const on = smooth(k.stop - 0.75, k.stop - 0.2, s);
        k.flare = Math.max(0, k.flare - f.dt * 0.4);
        k.bob = Math.max(0, k.bob - f.dt * 0.45);
        const more = 1 + things.lamps[i].hover * 0.7 + k.flare * 1.5;
        k.glow.uniforms.uOn.value = on * (1 + Math.sin(f.time * 7 + i) * 0.02) * more;
        lampLight[i].set(k.lamp.x, k.lamp.y, k.lamp.z, on * (i === 3 ? 8 : 24) * more);
        const h = swell(k.top.x, k.top.z, f.time);
        const dip = things.buoys[i].hover * 0.05 + k.bob * k.bob * Math.sin(k.bob * 16) * 0.3;
        k.buoy.position.set(k.top.x, h - dip, k.top.z);
        k.buoy.rotation.set((swell(k.top.x, k.top.z + 1.5, f.time) - h) * 0.9 + k.bob * Math.sin(k.bob * 13) * 0.25, k.spin, (h - swell(k.top.x + 1.5, k.top.z, f.time)) * 0.9);
      });
      if (!f.probe && s < 1.05 && camera.position.y > 0) {
        air.body.value.w = 1; // for the reflection, everything is above the water
        mirror.render(scene, camera, []);
        air.body.value.w = 0;
      }
      const tied = smooth(5.15, 5.9, s);
      lampLight[4].set(base.x * 1.13, base.y + 1.9, base.z * 1.13, tied * 9);
      // On the way in and out of the cave its light comes to meet you.
      if (along > 0.01 && tied < 0.5) lampLight[4].set(eye.x + forward.x * 4.5, eye.y + forward.y * 4.5 + 1.6, eye.z + forward.z * 4.5, along * 55);
      lampLight[5].set(base.x * 0.86, base.y + 2.6, base.z * 0.86, tied * 6);

      // ---- the living part ----
      const t = f.time, w = t * 0.05, dl = Math.min(0.05, f.dt);
      const set = (k: keyof typeof shoals, a_: number, y_: number, r_: number, on: boolean, swim_: number) => {
        const q = shoals[k];
        q.mesh.visible = on;
        if (!on) return;
        q.at.set(a_, y_, r_, 0);
        middle[k].copy(at(a_, r_, y_));
        fright[k] = Math.max(0, fright[k] - dl * 0.5);
        // They open round the pointer, and round you if you swim through them.
        const h = things.shoals[["silver", "garden", "jacks"].indexOf(k)].hover, own = swim_ * Math.exp(-eye.distanceToSquared(middle[k]) * 0.05);
        if (own > h + fright[k]) q.scare.set(eye.x, eye.y, eye.z, own);
        else q.scare.set(middle[k].x, middle[k].y, middle[k].z, h * 0.9 + fright[k] * 1.8);
      };
      set("silver", a + 0.04 + Math.sin(w * 2.1) * 0.26, mix(-6.2, -15.4, smooth(1.3, 3.1, s)) + Math.sin(w * 3) * 0.6 + smooth(2.6, 3.2, s) * 3.2, 8.6 + Math.cos(w * 1.7) * 0.6, s > 0.8 && s < 3.7, 0.6);
      set("garden", orbit(300) - 0.1 + Math.sin(t * 0.13) * 0.16 + Math.sin(t * 0.031) * 0.1, -17.7 + Math.sin(t * 0.17) * 0.5, 9.5 + Math.sin(t * 0.11) * 0.5, s > 1.9 && s < 4.2, 0.6);
      // Below the garden the jacks take over, and go into the cave ahead of you.
      const lead = smooth(4.02, 4.4, s), ls = Math.min(6.3, s + 0.27);
      set("jacks", mix(orbit(400) + 0.26 + Math.sin(t * 0.09) * 0.34, orbit(ls * 100), lead), mix(-24.1 + Math.sin(t * 0.15) * 0.7, -depth(ls * 100) - 0.5, lead), mix(9.4, 13.3, lead), s > 3.1 && s < 4.86, 0.5);
      shoals.jacks.spread.set(mix(0.2, 0.1, lead), mix(1.05, 0.8, lead), mix(0.95, 0.8, lead));

      turtle.g.visible = s > 1.15 && s < 3.1;
      if (turtle.g.visible) {
        turtle.push = Math.max(0, turtle.push - dl * 0.3);
        const q = t * 0.15 + turtle.push * 0.8, b_ = orbit(200) + 0.13 - (s - 2) * 0.32;
        turtle.at.copy(at(b_ + Math.sin(q) * 0.2, 11.1 + Math.cos(q) * 1.15 - things.turtle.hover * 0.8, -7.6 + Math.sin(q * 1.7) * 0.5 + things.turtle.hover * 0.35 + (s - 2) * -2.2));
        steer(turtle, dl);
      }
      mantas.forEach((m, i) => {
        m.g.visible = s > 3.05 && s < 4.5;
        if (!m.g.visible) return;
        m.push = Math.max(0, m.push - dl * 0.25);
        const q = t * 0.13 + i * 2.6 + m.push * 0.7, h = things.mantas[i].hover;
        m.at.copy(at(orbit(400) + 0.2 - (s - 4) * 0.55 + Math.sin(q) * 0.42, 9.3 + Math.cos(q) * 2.2 + i * 0.6 + h * 0.7, -24.2 + i * 2.1 + Math.sin(q * 1.4) * 0.8 + h * 0.5));
        steer(m, dl);
      });
      jellies.mesh.visible = s > 3 && s < 4.7;
      if (jellies.mesh.visible) {
        pushed.forEach((p, i) => {
          pushed[i] = Math.max(0, p - dl * 0.22);
          lifted[i] += (pushed[i] * 1.3 - lifted[i]) * Math.min(1, dl * 1.8);
        });
        jellies.update(t, things.jellies.map((q, i) => q.hover * 0.8 + pushed[i] * 0.6), lifted);
      }

      // The octopus keeps still while you read, then goes on ahead and waits on the block.
      octo.group.visible = s > 4.3 && s < 6.6;
      if (octo.group.visible) {
        const want = smooth(5.08, 5.82, s), left = Math.abs(want - gone) * tripLength;
        const move = f.probe || left > 9 ? want - gone : clamp(want - gone, (-(2.4 + left) * dl) / tripLength, ((2.4 + left) * dl) / tripLength);
        gone += move;
        startled = Math.max(0, startled - dl * 0.55);
        const moving = gone > 0.012 && gone < 0.988 ? 1 : 0;
        trip.getPointAt(clamp(gone), octoAt);
        if (moving) trip.getTangentAt(clamp(gone + (move < 0 ? -0.02 : 0.02)), octoDir).multiplyScalar(move < 0 ? -1 : 1);
        else octoDir.subVectors(eye, octoAt).setY(0).normalize();
        const shy = things.octo.hover;
        flush.value += (Math.max(shy * 0.75, startled) - flush.value) * Math.min(1, dl * 5);
        octoAt.y += Math.sin(Math.min(1, startled) * Math.PI) * 0.3 * (1 - moving);
        octo.update(dl, t, octoAt, octoDir, moving, Math.max(shy * 0.45, startled));
        things.octo.at.copy(octoAt).y += 0.25;
      }
      surface.visible = s < 3 || s > 6.1;
      silt.uniforms.uSize.value = 11 * (f.aspect > 1 ? 1 : 1.3);
      bubbles.uniforms.uSize.value = 26;
      bubbles.uniforms.uOn.value = smooth(0.7, 1, s) * (1 - smooth(1.15, 1.8, s));
    },
    dispose: () => mirror.dispose(),
  };
}
