/**
 * "Beneath the surface" (/case-studies).
 *
 * Four buoys on a calm grey sea, one for each study. You go under with the
 * camera and sink around a rock pinnacle; each buoy's tether runs down past its
 * own study, marked with a lamp, and all four are tied into one block on the
 * seabed. At the end you look back up.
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
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  Vector4,
} from "three";
import { airUniforms, createAir, inAir, type Patch } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL, MIRRORED } from "../mirror";
import { curve, type World, type WorldKit } from "../runtime";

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
  return mix(dry, wet, beneath(v));
}
float caustic(vec2 p) {
  p *= 0.62; vec2 i = p; float c = 1.0, t = uTime * 0.42;
  for (int n = 0; n < 3; n++) { float k = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.007), p.y / (cos(i.y + k) / 0.007))); }
  c /= 3.0; return clamp(pow(abs(1.17 - pow(c, 1.4)), 8.0), 0.0, 3.0);
}`;

const LIT = /* glsl */ `
{ vec3 d = dim(vWorld.y); float open_ = vShade.y;
  float c = caustic(vWorld.xz - uAirSun.xz / uAirSun.y * vWorld.y) * smoothstep(-24.0, -3.0, vWorld.y);
  reflectedLight.directDiffuse *= d * (0.35 + 0.65 * open_) * (0.55 + 1.5 * c); reflectedLight.indirectDiffuse *= d * (0.12 + 0.88 * open_ * open_) * uRise;
  vec3 nW = inverseTransformDirection(normal, viewMatrix);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 l = uLamps[i].xyz - vWorld; float r2 = dot(l, l); float k = uLamps[i].w * (0.25 + 0.75 * max(dot(nW, l) / sqrt(r2), 0.0)) / (0.8 + r2);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.40, 0.13) * k * (0.4 + 0.6 * open_); } }
`;

export async function dive(kit: WorldKit): Promise<World> {
  const { tier } = kit;
  const [reef, life, plan] = await Promise.all([kit.meshes("reef"), kit.meshes("life"), kit.json<Layout>("layout")]);
  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1.6, NEAR, 700);

  // ---- water and light ----
  const forward = new Vector3(0, 0, -1), rise = { value: 1 }, absorb = new Vector3(0.115, 0.044, 0.05);
  const air = createAir();
  air.glsl = WATER;
  air.sun.value.set(0.34, 0.78, -0.52).normalize();
  air.glow.value.setRGB(0.42, 0.52, 0.42);
  air.body.value.set(0.062, 0, 0, 0);
  air.extra = {
    uAbsorb: { value: absorb },
    uFall: { value: new Vector3(0.085, 0.043, 0.047) },
    uDeep: { value: new Color(0.012, 0.03, 0.028) },
    uShallow: { value: new Color(0.16, 0.36, 0.31) },
    uForward: { value: forward },
    uRise: rise,
  };
  const lampLight = Array.from({ length: LAMPS }, () => new Vector4(0, -100, 0, 0));
  const sun = new DirectionalLight(new Color(1, 0.95, 0.84), 4.6);
  sun.position.copy(air.sun.value).multiplyScalar(50);
  scene.add(sun, sun.target, new HemisphereLight(0xbfe0d2, 0x27443c, 2.1));

  // ---- materials ----
  const SHADE_V = "attribute vec2 uv1;\nvarying vec2 vShade;\nvarying vec3 vUp;\n";
  const SHADE_F = `varying vec2 vShade;\nvarying vec3 vUp;\nuniform vec4 uLamps[${LAMPS}];\n`;
  const FROM = "vShade = vec2(uv1.x, 1.0 - uv1.y); vUp = normalize(mat3(toWorld) * normal);";
  const wet = <M extends Material>(m: M, p: Partial<Patch> & { key: string }) =>
    inAir(m, air, {
      ...p,
      vert: SHADE_V + (p.vert ?? ""),
      frag: SHADE_F + (p.frag ?? ""),
      move: `${FROM}${p.move ?? ""}`,
      light: LIT + (p.light ?? ""),
      uniforms: { uLamps: { value: lampLight }, ...p.uniforms },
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
    iron: wet(new MeshLambertMaterial({ color: 0x4b3f35 }), { key: "iron", colour: "diffuseColor.rgb *= 0.55 + 0.8 * n2(vWorld.xy * 21.0 + vWorld.z * 13.0);\n" }),
    cast: wet(new MeshLambertMaterial({ map: kit.map("cast"), color: 0xb9aa92 }), { key: "cast", colour: "diffuseColor.rgb *= 1.5 * mix(vec3(1.0), vec3(0.5, 0.58, 0.36), smoothstep(0.45, 0.75, n2(vWorld.xy * 1.3) * 0.6 + n2(vWorld.zy * 4.0) * 0.4)) * (0.6 + 0.4 * smoothstep(0.0, 0.8, vUp.y + 0.4));\n" }),
    // The buoys sit across the waterline: dry above it, wet and dim below.
    buoy: wet(new MeshLambertMaterial({ map: kit.map("buoy") }), { key: "buoy", colour: "diffuseColor.rgb *= mix(vec3(0.36, 0.42, 0.36), vec3(0.66, 0.58, 0.54), smoothstep(-0.02, 0.1, vWorld.y - sea(vWorld.xz)));\n" }),
  };

  // ---- the reef ----
  for (const name of ["pinnacle", "bed"]) for (const p of reef.get(name) ?? []) scene.add(Object.assign(new Mesh(p.geometry, mats[p.material] ?? reefMat), { name }));
  const M = new Matrix4(), Q = new Quaternion(), V = new Vector3();
  for (const [kind, all] of Object.entries(plan.items)) {
    const parts = life.get(kind);
    if (!parts || kind === "block") continue;
    const list = tier === 1 && kind.startsWith("tuft") ? all.filter((_, i) => i % 2) : all;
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
    const a = orbit(stop * 100) + (i % 2 ? 0.05 : -0.05), y = -depth(stop * 100);
    const ring = new Vector3(i % 2 ? 0.85 : -0.85, 1.28, i < 2 ? 0.85 : -0.85).applyAxisAngle(new Vector3(0, 1, 0), face).add(base);
    const end = 4.9, pts = [at(a, 10.4, -0.7), at(a, 10.5, y * 0.5), at(a, 10.6, y - 0.15), at(a + 0.02, 10.7, y - 3)];
    for (let k = 1; k <= 4; k++) pts.push(at(mix(a, end, k / 5), 11.2 + Math.sin(k * 1.3) * 0.4, mix(y - 3, base.y + 3.4, k / 4.4)));
    pts.push(ring.clone().setY(ring.y + 0.9), ring);
    const line = new CatmullRomCurve3(pts, false, "centripetal");
    const rope = new Mesh(new TubeGeometry(line, 260, 0.017, 6), ropeMat);
    scene.add(rope);
    const lamp = at(a, 10.6, y - 0.15);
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
    return { stop, a, lamp, glow, buoy, top: new Vector3([9.6, 1, -9, -19][i], 0, [-1.7, -5.6, -3.2, 1.5][i]), spin: i * 1.9 };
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
    vertexShader: `varying vec3 vWorld; ${WATER} void main() { vec3 p = position; p.xz += cameraPosition.xz; p.y = sea(p.xz) * smoothstep(500.0, 60.0, length(position.xz)); vWorld = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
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
          c = c * exp(-uAbsorb * d * 0.8) + airColour(v) * (1.0 - exp(-uAirBody.x * d * 0.75));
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
      fragmentShader: `varying vec3 vDir; ${WATER} void main() { vec3 d = normalize(vDir); gl_FragColor = vec4(beneath(d) > 0.5 ? airColour(d) : sky(d), 1.0); }`,
    }),
  );
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  scene.add(dome, surface);

  // ---- a school that keeps you company through the first half ----
  const N = tier === 2 ? 230 : 110;
  const fishGeo = life.get("fish")?.[0].geometry;
  const school = { value: new Vector4(0, -9, 0, 0) };
  let fish: InstancedMesh | null = null;
  if (fishGeo) {
    const mat = new ShaderMaterial({
      uniforms: { ...airUniforms(air), uSchool: school, uCam: { value: 0 } },
      side: DoubleSide,
      vertexShader: /* glsl */ `varying vec3 vWorld; varying vec3 vN; varying float vK; uniform vec4 uSchool; ${WATER}
        void main() { vec3 s = instanceMatrix[3].xyz; float ph = instanceMatrix[0].x; float t = uTime * (0.85 + 0.2 * ph);
          float a = uSchool.x + s.x * 0.34 + 0.05 * sin(t * 0.5 + ph * 40.0), r = uSchool.z + s.z * 1.5 + 0.3 * sin(t * 0.37 + ph * 17.0), y = uSchool.y + s.y * 1.35 + 0.22 * sin(t * 0.6 + s.x * 3.0) + 0.7 * sin(s.x * 2.2 + uTime * 0.2);
          vec3 c = vec3(cos(a) * r, y, -sin(a) * r), f = normalize(vec3(-sin(a), 0.12 * cos(t * 0.6 + s.x * 3.0), -cos(a))), u = vec3(0.0, 1.0, 0.0), z = normalize(cross(f, u)); u = cross(z, f);
          float k = uv.x; vec3 p = position * (0.55 + 0.6 * ph) * 0.5; p.z += sin(uTime * 8.0 * (0.8 + ph * 0.4) - k * 5.0 + ph * 60.0) * 0.045 * k * k;
          vWorld = c + f * p.x + u * p.y + z * p.z; vN = normalize(f * normal.x + u * normal.y + z * normal.z); vK = position.y / 0.09;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec3 vWorld; varying vec3 vN; varying float vK; ${WATER}
        void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vWorld); if (dot(n, v) < 0.0) n = -n; vec3 l = dim(vWorld.y) * uRise;
          vec3 base = mix(vec3(0.34, 0.37, 0.33), vec3(0.025, 0.045, 0.04), smoothstep(-0.25, 0.55, vK)); base = mix(base, vec3(0.42, 0.36, 0.2), 0.6 * smoothstep(0.16, 0.0, abs(vK - 0.12))); vec3 h = normalize(v + uAirSun);
          vec3 c = base * (airColour(vec3(0.0, 1.0, 0.0)) * (0.9 + 0.7 * n.y) + vec3(0.9, 1.0, 0.85) * max(dot(n, uAirSun), 0.0) * l) + vec3(1.0) * pow(max(dot(n, h), 0.0), 30.0) * 0.8 * l;
          gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }`,
    });
    fish = new InstancedMesh(fishGeo, mat, N);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.35;
    for (let i = 0; i < N; i++) {
      M.identity().setPosition(gauss(), gauss(), gauss());
      M.elements[0] = rnd();
      fish.setMatrixAt(i, M);
    }
    fish.frustumCulled = false;
    scene.add(fish);
  }

  // ---- drifting silt, and the bubbles you take down with you ----
  const specks = (n: number, bubbles: boolean) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3).map(() => Math.random()), 3));
    const m = new ShaderMaterial({
      uniforms: { ...airUniforms(air), uBox: { value: bubbles ? new Vector3(4, 5, 4) : new Vector3(11, 9, 11) }, uSize: { value: 1 }, uOn: { value: 1 } },
      vertexShader: /* glsl */ `uniform vec3 uBox; uniform float uSize, uOn; varying float vA; ${WATER}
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
  // Each study's words hang in the water beside its lamp, square to where you will be floating.
  const places: NonNullable<World["places"]> = {};
  const probe = new PerspectiveCamera(), offset = new Vector3();
  for (let i = 0; i < 4; i++) places[`study-${i}`] = { matrix: new Matrix4(), w: 3.5, h: 4.0 };
  let laid = 0;
  const lay = (aspect: number) => {
    laid = aspect;
    for (let i = 0; i < 4; i++) {
      const u = (i + 2) * 100, y = -depth(u), left = i % 2 === 0 ? 1 : -1, D = 5.2;
      probe.position.copy(at(orbit(u), FAR, y));
      probe.lookAt(0, y - 0.9, 0);
      probe.rotateY(left * 0.3);
      const half = Math.tan((52 * Math.PI) / 360) * D * aspect;
      offset.set(-left * Math.max(0.4, half - 1.75 - 0.36), 0, -D).applyQuaternion(probe.quaternion);
      probe.position.add(offset);
      probe.rotateY(left * 0.1);
      probe.updateMatrix();
      places[`study-${i}`].matrix.copy(probe.matrix);
    }
  };
  const eye = new Vector3(), aim = new Vector3(), up = new Vector3(0, 1, 0);
  const veil = { l: 0, r: 0, b: 0 };

  return {
    scene,
    camera,
    finish,
    places,
    keys: { surface: 0, plunge: 1, "study-0": [1.92, 2.08], "study-1": [2.92, 3.08], "study-2": [3.92, 4.08], "study-3": [4.92, 5.06], seabed: 5.8, foundation: [5.9, 6.05], ascent: 7 },
    frame(f) {
      const s = clamp(f.at, 0, 7), portrait = clamp((1.05 - f.aspect) / 0.3), dt = f.dt > 0.04 ? 1 : Math.min(1, f.dt * 2.5);
      air.time.value = f.time;
      if (Math.abs(laid - f.aspect) > 0.004) lay(f.aspect);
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
      eye.copy(at(a + f.px * 0.012, mix(FAR + 1.6, FAR, under) + smooth(5.1, 5.8, s) * 3.6, y + Math.sin(f.time * 0.5) * float + (1 - under) * swell(0, 0, f.time) * 0.6));
      camera.position.copy(eye);
      aim.set(0, y - mix(0.55, 0.9, under), 0);
      camera.up.copy(up);
      camera.lookAt(aim);
      camera.rotateY(turn * (mix(f.wide ? 0.12 : 0.3, 0.3, under) + last * 0.2) - f.px * 0.04);
      camera.rotateX(mix(0.04, 0.0, under) - f.py * 0.03 + last * 0.62 - portrait * mix(0.0, 0.16, under) * (1 - last) - smooth(5.1, 5.75, s) * (1 - last) * 0.17);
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
      rise.value = 1 + deep * 1.6 + last * 1.9;
      absorb.set(mix(0.115, 0.05, last), mix(0.044, 0.016, last), mix(0.05, 0.022, last));
      air.body.value.x = mix(0.062, 0.03, last);
      look.exposure = mix(0.86, mix(1.12, 1.3, deep), under);
      look.shafts = under * mix(0.055, 0.02, deep) + last * 0.05;
      look.bloom = 0.5;
      look.saturation = mix(0.96, 1.12, under);
      look.contrast = mix(0.12, 0.3, under);
      look.vignette = mix(0.12, 0.3, under);
      const v = under * (f.wide ? 0.8 : 0.96);
      look.veil.set(veil.l * v, veil.r * v, veil.b * v, Math.max(haze, last * portrait * 0.55) * under);

      studies.forEach((k, i) => {
        const on = smooth(k.stop - 0.75, k.stop - 0.2, s);
        k.glow.uniforms.uOn.value = on * (1 + Math.sin(f.time * 7 + i) * 0.02);
        lampLight[i].set(k.lamp.x, k.lamp.y, k.lamp.z, on * 24);
        const h = swell(k.top.x, k.top.z, f.time);
        k.buoy.position.set(k.top.x, h, k.top.z);
        k.buoy.rotation.set((swell(k.top.x, k.top.z + 1.5, f.time) - h) * 0.9, k.spin, (h - swell(k.top.x + 1.5, k.top.z, f.time)) * 0.9);
      });
      if (s < 1.05 && camera.position.y > 0) {
        air.body.value.w = 1; // for the reflection, everything is above the water
        mirror.render(scene, camera, []);
        air.body.value.w = 0;
      }
      const tied = smooth(5.15, 5.9, s);
      lampLight[4].set(base.x * 1.13, base.y + 1.9, base.z * 1.13, tied * 9);
      lampLight[5].set(base.x * 0.86, base.y + 2.6, base.z * 0.86, tied * 6);

      if (fish) {
        const w = f.time * 0.05;
        school.value.set(a + 0.02 + Math.sin(w * 2.1) * 0.24, mix(-6.4, -17.5, smooth(1.2, 3.4, s)) + Math.sin(w * 3) * 0.6, 8.1 + Math.cos(w * 1.7) * 0.6, 0);
        fish.visible = s > 0.8 && s < 3.9;
      }
      surface.visible = s < 3 || s > 6.1;
      silt.uniforms.uSize.value = 11 * (f.aspect > 1 ? 1 : 1.3);
      bubbles.uniforms.uSize.value = 26;
      bubbles.uniforms.uOn.value = smooth(0.7, 1, s) * (1 - smooth(1.15, 1.8, s));
    },
    dispose: () => mirror.dispose(),
  };
}
