/**
 * A set: what every world needs before anything can happen in it. Materials in
 * the shared air with their baked shade, a sky that polished things reflect,
 * lamps, water, ground, dust, and the camera's ride from stop to stop. A world
 * file then holds only its own place and its own story.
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
  FrontSide,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineSegments,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  NormalBlending,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  Vector4,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir } from "./air";
import { createFinish, createLook } from "./finish";
import { createMirror, MIRROR_GLSL } from "./mirror";
import type { Frame, WorldKit } from "./runtime";
import { SKY_GLSL } from "./sky";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 0 outside [a, d], 1 between b and c. */
export const during = (a: number, b: number, c: number, d: number, x: number) => smooth(a, b, x) * (1 - smooth(c, d, x));
export const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
/** Piecewise: a value for each stop, eased between them. */
export const along = (v: number[], s: number) => { const i = clamp(Math.floor(s), 0, v.length - 2); return mix(v[i], v[i + 1], smooth(0, 1, s - i)); };
export const alongRGB = (v: [number, number, number][], s: number): [number, number, number] => [0, 1, 2].map((c) => along(v.map((q) => q[c]), s)) as [number, number, number];

export const NOISE_GLSL = /* glsl */ `
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.5 * n2(p) + 0.25 * n2(p * 2.03 + 7.1) + 0.125 * n2(p * 4.1 + 3.7) + 0.0625 * n2(p * 8.3 + 1.3); }
/** Clouds seen from below, 0..1, in direction d. The dome gives them body: warped by a slower noise, built up in layers from a flat grey base, and shaded by what stands between them and the sun. Reflections use the plain version. */
#ifdef DOME
float gCloud = 0.0, gLit = 1.0;
float puff(vec2 q) { return 0.5 * n2(q) + 0.25 * n2(q * 2.03 + 7.1) + 0.125 * n2(q * 4.1 + 3.7); }
float clouds(vec3 d, float cover, float drift) {
  float open = smoothstep(0.0, 0.16, d.y); if (open <= 0.0) return 0.0;
  vec2 q = d.xz / (abs(d.y) + 0.14) * 1.1 + vec2(drift, drift * 0.4);
  q += 0.42 * (vec2(n2(q * 1.2 + 3.1), n2(q * 1.2 + 8.7)) - 0.5) + 0.12 * (vec2(n2(q * 4.3 + 1.7), n2(q * 4.3 + 5.9)) - 0.5);
  float frill = 0.35 * puff(q * 3.1 + 4.0) + 0.0625 * n2(q * 8.3 + 1.3), low = 1.0 - cover, thin = 1.0, light = 0.0, seen = 0.0;
  vec2 to = uToSun.xz / (length(uToSun.xz) + 0.35) * 0.16;
  for (int i = 0; i < 4; i++) { float h = float(i) / 3.0; float n = (puff(q * (1.0 + 0.10 * h)) + frill * (0.7 + 0.5 * h)) * 1.35, body = smoothstep(low + 0.06 * h, low + 0.45, n);
    float ahead = smoothstep(low, low + 0.45, (puff(q * (1.0 + 0.10 * h) + to) + frill) * 1.35); float a = body * 0.55; light += thin * a * exp(-1.9 * ahead * (1.15 - 0.75 * h)); seen += thin * a; thin *= 1.0 - a; }
  gCloud = max(gCloud, seen * open); gLit = seen > 0.001 ? light / seen : 1.0; return min(seen * 1.12, 1.0) * open;
}
/** Their shade, on whatever colour the world gave them. */
vec3 bodied(vec3 c, vec3 d) { float edge = gCloud * (1.0 - gCloud) * 4.0; return c * mix(1.0, mix(0.70, 1.10, smoothstep(0.12, 0.85, gLit)), gCloud) * (1.0 + 0.35 * edge * pow(max(dot(d, uToSun), 0.0), 10.0)); }
#else
float clouds(vec3 d, float cover, float drift) { vec2 q = d.xz / (abs(d.y) + 0.14) * 1.1 + vec2(drift, drift * 0.4); float n = fbm(q) + 0.35 * fbm(q * 3.1 + 4.0); return smoothstep(1.0 - cover, 1.45 - cover, n * 1.35) * smoothstep(0.0, 0.16, d.y); }
#endif
float stars(vec3 d) { vec3 q = d * 190.0, i = floor(q); vec3 f = fract(q) - 0.5; float r = h2(i.xy + i.z * 17.0); return step(0.985, r) * smoothstep(0.42, 0.05, length(f + (vec3(h1(r * 91.0), h1(r * 57.0), h1(r * 23.0)) - 0.5) * 0.4)) * (0.35 + 0.65 * h1(r * 311.0)); }
/** A drawn line on a grid of cells: 1 on the joint. Fades out before it can shimmer. */
float joint(vec2 q, float w) { vec2 d = fwidth(q), g = abs(fract(q) - 0.5); return max(smoothstep(0.5 - w - d.x, 0.5 - w * 0.5, g.x), smoothstep(0.5 - w - d.y, 0.5 - w * 0.5, g.y)) * clamp(1.5 - max(d.x, d.y) * 2.2, 0.0, 1.0); }
/** Brick courses: joint in x, brick's own number in y. */
vec2 bricks(vec2 m, vec2 size) { vec2 q = m / size; q.x += 0.5 * mod(floor(q.y), 2.0); return vec2(joint(q, 0.06), h2(floor(q))); }
/** Windows on a wall, in metres. x: 1 on glass, y: that window's own number, z: how far in from its edge. */
vec3 windows(vec2 m, vec2 cell, vec2 gap) { vec2 q = m / cell, i = floor(q), f = abs(fract(q) - 0.5) * cell, e = (cell - gap) * 0.5 - f, w = fwidth(m); float far = clamp(1.6 - max(w.x / cell.x, w.y / cell.y) * 2.4, 0.0, 1.0); float in_ = smoothstep(-w.x, w.x, e.x) * smoothstep(-w.y, w.y, e.y); return vec3(mix((1.0 - gap.x / cell.x) * (1.0 - gap.y / cell.y), in_, far), h2(i + 0.5), min(e.x, e.y)); }
`;

export type V3 = [number, number, number];
/** One place the camera stands. `tall`: where it stands on an upright screen, if that differs. */
export type StopAt = { eye: V3; at: V3; fov?: number; tall?: { eye?: V3; at?: V3; fov?: number } };
export type Dress = {
  colour: number;
  rough?: number;
  metal?: number;
  /** How much of the surroundings it mirrors, 0..1.5. */
  shine?: number;
  /** GLSL on `diffuseColor`; `vMetre`, `vWorld`, `vOwn` (the copy's own place) and `vAo` are at hand. */
  grain?: string;
  /** GLSL giving the light it sends out: sets `vec3 own`. */
  glow?: string;
  /** GLSL on `transformed`. */
  move?: string;
  vert?: string;
  sides?: boolean;
  /** Big plain faces have too few corners to carry baked shade. */
  flat?: boolean;
  /** Leaves and cloth let light through. */
  thin?: number;
  /** A level surface that reflects the scene: strength and blur. */
  mirror?: [number, number];
  /** GLSL, 0..1: how wet it is here. */
  wet?: string;
  glass?: number;
  /** How much its joints, boards and stains stand out of the surface as well as being drawn on it. 1 unless it is smooth. */
  relief?: number;
};

/** A boulder: broken planes first, then weathering on them. Fills the box of the plain stone it stands in for. */
function boulder(plain: BufferGeometry, detail: number, seed: number) {
  const g = new IcosahedronGeometry(1, detail), p = g.getAttribute("position"), rnd = seeded(seed), v = new Vector3(), box = plain.boundingBox ?? (plain.computeBoundingBox(), plain.boundingBox!), size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3());
  // Where the stone split: each plane cuts off what stands past it.
  const cuts = Array.from({ length: 11 }, () => ({ n: new Vector3(rnd() * 2 - 1, rnd() * 1.6 - 0.6, rnd() * 2 - 1).normalize(), d: 0.62 + rnd() * 0.24 }));
  const w = (a: number, b: number, c: number) => Math.sin(a * 2.1 + seed) * Math.cos(b * 2.7 - seed) + 0.5 * Math.sin(c * 5.3 + a * 3.1) * Math.cos(b * 4.9 + c) + 0.25 * Math.sin(a * 11 + b * 7) * Math.cos(c * 13 - a * 5);
  const uv = new Float32Array(p.count * 2), sh = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let far = 1;
    for (const c of cuts) { const k = v.dot(c.n); if (k > 0.01) far = Math.min(far, c.d / k); }
    // The strata wear unevenly, which leaves shallow ledges.
    const y = v.y * far, ledge = 0.018 * Math.sin(y * 21 + 2.2 * w(v.x, v.y, v.z));
    v.multiplyScalar(far * (1 + 0.045 * w(v.x * 1.6, v.y * 1.6, v.z * 1.6)) + ledge);
    p.setXYZ(i, mid.x + v.x * size.x * 0.6, mid.y + v.y * size.y * 0.6, mid.z + v.z * size.z * 0.6);
    uv[i * 2] = p.getX(i) + p.getZ(i) * 0.7; uv[i * 2 + 1] = p.getY(i) - p.getZ(i) * 0.4;
    sh[i * 2 + 1] = 0.55 * clamp(0.5 - v.y * 1.1);
  }
  g.deleteAttribute("normal");
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("shade", new Float32BufferAttribute(sh, 2));
  // The sphere comes in loose triangles: joined where they meet, so its light runs over the edges.
  const at = new Map<string, number>(), ix: number[] = [], keep: number[] = [];
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = at.get(k); if (j === undefined) { j = keep.length; at.set(k, j); keep.push(i); } ix.push(j); }
  const out = new BufferGeometry();
  for (const n of ["position", "uv", "shade"]) { const a = g.getAttribute(n), q = new Float32Array(keep.length * a.itemSize); keep.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) q[j * a.itemSize + c] = a.getComponent(i, c); }); out.setAttribute(n, new Float32BufferAttribute(q, a.itemSize)); }
  out.setIndex(ix);
  out.computeVertexNormals();
  return out;
}

/** A tuft of grass: blades of different heights, each bowing its own way. uv.y runs from root to tip. */
export function tuft(blades: number, spread: number, seed = 7) {
  const rnd = seeded(seed), p: number[] = [], u: number[] = [], n: number[] = [], ix: number[] = [];
  for (let b = 0; b < blades; b++) {
    const a = rnd() * 6.283, r = spread * Math.sqrt(rnd()), x = Math.cos(a) * r, z = Math.sin(a) * r, turn = rnd() * 6.283, h = 0.45 + 0.55 * rnd(), bow = (0.12 + 0.4 * rnd()) * h, w = 0.012 + 0.014 * rnd(), cx = Math.cos(turn), cz = Math.sin(turn), o = p.length / 3;
    for (let k = 0; k <= 3; k++) { const t = k / 3, q = bow * t * t, wide = w * (1 - t * t * 0.96); for (const s of [-1, 1]) { p.push(x + cx * q - cz * wide * s, h * t * (1 - 0.14 * t), z + cz * q + cx * wide * s); u.push(b / blades, t); n.push(cx * 0.3, 1, cz * 0.3); } }
    for (let k = 0; k < 3; k++) { const i = o + k * 2; ix.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new Float32BufferAttribute(u, 2));
  g.setAttribute("normal", new Float32BufferAttribute(n, 3));
  g.setIndex(ix);
  return g;
}

export type SetOptions = {
  stops: StopAt[];
  dresses: Record<string, Dress>;
  /** GLSL: `vec3 skyIn(vec3 d)`. The dome shows it and polished things reflect it. Night to noon is the world's own business. */
  sky: string;
  /** What is seen in a reflection that looks down. */
  ground?: V3;
  /** GLSL at the top of every material, with its uniforms. */
  decl?: string;
  uniforms?: Record<string, { value: unknown }>;
  sun: { dir: V3; colour?: number; power: number; reach?: number };
  fill: { sky: number; ground: number; power: number };
  lamps?: number;
  mirror?: { y: number; scale?: number };
  finish?: { shafts?: number; density?: string; bloom?: number; knee?: number; reach?: number };
  /** How finely loose stones are shaped, where they are seen from close by. */
  stones?: number;
  far?: number;
  fov?: number;
  /** How far the pointer moves the camera, in metres. */
  sway?: number;
  tilt?: number;
};

export type Moment = { s: number; portrait: number; dt: number; time: number; left: number; right: number; all: number; eye: Vector3; aim: Vector3 };
const curveOf = (p: V3[]) => new CatmullRomCurve3(p.map((q) => new Vector3(...q)), false, "centripetal");

export async function createSet(kit: WorldKit, name: string, o: SetOptions, file: string | null = name) {
  const { renderer, tier } = kit;
  const parts = file ? await kit.meshes(file) : new Map<string, { geometry: BufferGeometry; material: string }[]>();
  // GLB files count texture height from the top; everything here counts it from the ground up.
  for (const p of [...parts.values()].flat()) { const u = p.geometry.getAttribute("uv"); if (u) for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }
  for (const [k, list] of parts) if (/^rock/.test(k)) parts.set(k, list.map((q, i) => ({ ...q, geometry: boulder(q.geometry, tier === 2 ? (o.stones ?? 5) : 3, 3 + i * 4 + k.length) })));
  const scene = new Scene(), camera = new PerspectiveCamera(o.fov ?? 42, 1.6, 0.1, o.far ?? 900);
  const air = createAir(), look = createLook();
  const toSun = new Vector3(...o.sun.dir).normalize();
  air.sun.value.copy(toSun);
  const sun = new DirectionalLight(o.sun.colour ?? 0xffffff, o.sun.power), fill = new HemisphereLight(o.fill.sky, o.fill.ground, o.fill.power);
  const reach = o.sun.reach ?? 30;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(tier === 2 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 5 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.0012 * reach;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target, fill);

  const N = Math.max(1, o.lamps ?? 0);
  const lampAt = Array.from({ length: N }, () => new Vector4(0, -999, 0, 1)), lampOf = Array.from({ length: N }, () => new Color(0, 0, 0));
  const mirror = o.mirror ? createMirror(renderer, { y: o.mirror.y, scale: o.mirror.scale ?? (tier === 2 ? 0.45 : 0.3), all: true }) : null;
  const under = { value: new Color(...(o.ground ?? [0.2, 0.18, 0.15])) };
  const shared = { uLampAt: { value: lampAt }, uLampOf: { value: lampOf }, uUnder: under, uToSun: air.sun, ...o.uniforms };
  const GLSL = /* glsl */ `
    uniform vec4 uLampAt[${N}]; uniform vec3 uLampOf[${N}]; uniform vec3 uUnder, uToSun; ${NOISE_GLSL} ${SKY_GLSL} ${o.decl ?? ""} ${o.sky}
    vec3 lamplight(vec3 p, vec3 n) { vec3 e = vec3(0.0); ${o.lamps ? `for (int i = 0; i < ${N}; i++) { vec3 a = uLampAt[i].xyz - p; float q = dot(a, a); e += uLampOf[i] * max(dot(n, a) / sqrt(q + 1e-4) * 0.75 + 0.25, 0.0) / (1.0 + q * uLampAt[i].w); }` : ""} return e; }
    vec3 seenIn(vec3 p, vec3 d) { return mix(uUnder, skyIn(normalize(vec3(d.x, max(d.y, 0.02), d.z))), smoothstep(-0.05, 0.06, d.y)); }
  `;
  /** People, leaves and paper stay as they are: nothing on them is weathered. */
  const TENDER = /skin|hair|face|shirt|cloth|coat|trouser|sari|leaf|leaves|grass|paper|screen|photo|sail|flag|map|cards|books|water|wire/;
  const LEAFY = /^(leaf|bush|hedge|far)$/;
  // One modelled leaf is drawn as a sprig: leaflets in pairs along a stem, slanting forward. A fir bough gets its fringe of needles the same way. Far off, where they would shimmer, both close up again.
  const SPRIG = `if (vBlade > 0.05) { float v = vMetre.y, t = v * 6.0 - vBlade * 1.3, f = abs(fract(t) - 0.5) * 2.0, q = vBlade / max(v < 0.4 ? v / 0.4 : (1.0 - v) / 0.6, 0.02); if (f > mix(sqrt(max(1.0 - q * q, 0.0)) * 0.80 + 0.12, 1.1, smoothstep(0.35, 0.8, fwidth(v) * 6.0))) discard; }`;
  const FRINGE = `{ float q = abs(vMetre.x * 2.0 - 1.0), t = vMetre.y * 15.0 - q * 2.2; if (q > 0.12 && abs(fract(t) - 0.5) * 2.0 > mix(1.08 - 0.8 * q, 1.1, smoothstep(0.35, 0.8, fwidth(vMetre.y) * 15.0))) discard; }`;
  const VARY = "varying float vAo; varying vec2 vMetre; varying vec3 vOwn;";

  const dress = (key: string, d: Dress): Material => {
    const m = d.rough !== undefined || d.metal ? new MeshStandardMaterial({ color: d.colour, roughness: d.rough ?? 0.5, metalness: d.metal ?? 0 }) : new MeshLambertMaterial({ color: d.colour });
    m.side = d.sides || d.thin ? DoubleSide : FrontSide;
    m.shadowSide = DoubleSide;
    const worn = tier === 2 && !d.glass && !d.thin && !d.metal && !TENDER.test(key) ? (d.relief ?? ((d.shine ?? 0) > 0.9 || d.glow || d.mirror ? 0 : 1)) : 0;
    const leafy = !!d.thin && LEAFY.test(key), cut = leafy ? SPRIG : d.thin && key === "pine" ? FRINGE : "";
    if (d.glass) { m.transparent = true; m.opacity = d.glass; m.depthWrite = false; }
    return inAir(m, air, {
      key: `${name}-${key}`,
      vert: `attribute vec2 shade; ${leafy ? "attribute float blade; varying float vBlade;" : ""} ${VARY} ${d.vert ?? ""}`,
      move: `${leafy ? "vBlade = blade;" : ""} vAo = ${d.flat ? "max(1.0 - shade.y, 0.86)" : "(1.0 - shade.y)"}; vMetre = uv; vOwn = toWorld[3].xyz; ${d.move ?? ""}`,
      frag: `${VARY} ${leafy ? "varying float vBlade;" : ""} ${worn ? "float gRise = 0.0;" : ""} ${GLSL} ${d.mirror ? MIRROR_GLSL : ""}`,
      // Years of weather: broad stains that wander, and dirt that settles where the light doesn't reach.
      colour: `${cut} ${d.grain ?? ""} ${worn ? `{ float l = dot(diffuseColor.rgb, vec3(0.3333)), px = max(fwidth(vMetre.x), fwidth(vMetre.y)); gRise = l / (l + 0.12) * 0.012 + 0.0035 * n2(vMetre * 31.0) * clamp(1.4 - px * 60.0, 0.0, 1.0);
        vec2 q = vMetre * 0.55; q += 1.4 * (vec2(n2(q * 1.7 + 2.0), n2(q * 1.7 + 6.0)) - 0.5); float stain = n2(q) * 0.65 + n2(q * 3.3 + 5.0) * 0.35; diffuseColor.rgb *= 1.0 + (stain - 0.5) * ${(0.34 * worn).toFixed(2)};
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.74, 0.63, 0.52), clamp((1.0 - vAo) * (0.35 + 1.1 * stain), 0.0, 1.0) * ${(0.7 * worn).toFixed(2)}); }` : ""} diffuseColor.rgb *= mix(0.5, 1.0, vAo);`,
      // What is drawn darker lies deeper: joints, reveals and boards catch the light on their edges.
      ...(worn ? { normal: `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a), px = max(length(sx), length(sy)); vec3 g = (dFdx(gRise) * a + dFdy(gRise) * b) * sign(det) / max(abs(det), 1e-9);
        normal = normalize(normal - g / (1.0 + 1.3 * length(g)) * ${(0.75 * worn).toFixed(2)} * smoothstep(0.09, 0.02, px)); }` } : {}),
      light: `{ vec3 wn = inverseTransformDirection(normal, viewMatrix), v = normalize(vWorld - cameraPosition), d = reflect(v, wn); float f = pow(1.0 - max(dot(-v, wn), 0.0), 5.0), wet = ${d.wet ?? "1.0"};
        reflectedLight.indirectDiffuse *= vAo;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * lamplight(vWorld, wn) * vAo;
        ${d.thin ? `reflectedLight.indirectDiffuse += diffuseColor.rgb * ${d.thin.toFixed(2)} * vAo * (0.4 + 0.6 * max(dot(-wn, uToSun), 0.0));` : ""}
        ${d.shine ? `reflectedLight.indirectSpecular += seenIn(vWorld, d) * ${d.metal ? "diffuseColor.rgb * 1.1" : `(${(d.shine * 0.05).toFixed(3)} + f * ${(d.shine * 0.55).toFixed(2)})`} * mix(0.25, 1.0, vAo);` : ""}
        ${d.mirror ? `{ vec3 c = mirrored(vWorld, (vec2(n2(vWorld.xz * 5.0), n2(vWorld.xz * 5.0 + 9.0)) - 0.5) * 0.006, ${d.mirror[1].toFixed(2)}).rgb; reflectedLight.indirectSpecular += c * (${d.mirror[0].toFixed(3)} + ${(0.55 + d.mirror[0]).toFixed(2)} * f) * wet; }` : ""}
        ${d.glow ? `{ vec3 own = vec3(0.0); ${d.glow} totalEmissiveRadiance += own; }` : ""} }\n`,
      uniforms: { ...shared, ...(d.mirror && mirror ? mirror.uniforms : {}) },
    });
  };
  /** What reflects is left out of its own reflection. */
  const flows: Mesh[] = [];
  const made = new Map<string, Material>();
  const skin = (k: string) => {
    if (!made.has(k)) made.set(k, dress(k, o.dresses[k] ?? { colour: 0xff00ff }));
    return made.get(k) as Material;
  };
  /** Marks the wide corners of every leaf, so the shader knows how far out from its stem it is. */
  const bladed = (g: BufferGeometry) => {
    const u = g.getAttribute("uv"), ix = g.index, n = u.count, b = new Float32Array(n), near = (i: number, v: number) => Math.abs(u.getY(i) - v) < 0.03;
    for (let i = 0, m = ix ? ix.count : n; i < m; i += 3) {
      const t = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)), side = t.find((q) => near(q, 0.4));
      if (side !== undefined && t.some((q) => near(q, 0)) && t.some((q) => near(q, 1))) b[side] = 1;
    }
    g.setAttribute("blade", new Float32BufferAttribute(b, 1));
  };
  const shaded = (g: BufferGeometry, material = "") => {
    if (LEAFY.test(material) && !g.getAttribute("blade")) bladed(g);
    if (!g.getAttribute("shade")) g.setAttribute("shade", g.getAttribute("uv1") ?? new Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
    return g;
  };

  const M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), P = new Vector3(), Z = new Vector3();
  /** A part in many places. */
  const many = (part: string, count: number, cast = true, into: Object3D = scene) => {
    const set = (parts.get(part) ?? []).map((p) => {
      const m = new InstancedMesh(shaded(p.geometry, p.material), skin(p.material), count);
      m.castShadow = cast && !o.dresses[p.material]?.glow && !o.dresses[p.material]?.glass;
      m.receiveShadow = true;
      m.frustumCulled = false;
      into.add(m);
      return m;
    });
    return {
      set: (i: number, q: Matrix4) => set.forEach((m) => { m.setMatrixAt(i, q); m.instanceMatrix.needsUpdate = true; }),
      put: (i: number, x: number, y: number, z: number, ry = 0, k = 1, ky = k) => { M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, ry), Z.set(k, ky, k)); set.forEach((m) => { m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; }); },
      count: (n: number) => set.forEach((m) => { m.count = n; m.visible = n > 0; }),
      show: (v: boolean) => set.forEach((m) => (m.visible = v)),
      meshes: set,
    };
  };
  /** A part at each of `at`: x, y, z, turn, size, height. */
  const place = (part: string, at: number[][], cast = true) => {
    const m = many(part, at.length, cast);
    at.forEach(([x, y, z, ry = 0, k = 1, ky = k], i) => m.put(i, x, y, z, ry, k, ky));
    return m;
  };
  /** One of a part, free to move. */
  const one = (part: string, into: Object3D = scene, cast = true) => {
    const g = new Mesh();
    for (const p of parts.get(part) ?? []) {
      const m = new Mesh(shaded(p.geometry, p.material), skin(p.material));
      m.castShadow = cast && !o.dresses[p.material]?.glow && !o.dresses[p.material]?.glass;
      m.receiveShadow = true;
      g.add(m);
    }
    into.add(g);
    return g;
  };
  /** Any geometry of the world's own. */
  const own = (g: BufferGeometry, key: string, cast = true, into: Object3D = scene) => {
    const m = new Mesh(shaded(g), skin(key));
    m.castShadow = cast;
    m.receiveShadow = true;
    into.add(m);
    if (o.dresses[key]?.mirror) flows.push(m);
    return m;
  };
  /** Level ground, or ground with a shape: `h(x, z)` in metres. */
  const land = (key: string, x0: number, x1: number, z0: number, z1: number, h: (x: number, z: number) => number = () => 0, nx = 1, nz = 1) => {
    const p: number[] = [], u: number[] = [], ix: number[] = [], sh: number[] = [];
    if (z0 > z1) [z0, z1] = [z1, z0];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz); p.push(x, h(x, z), z); u.push(x, z); sh.push(0, 0); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    const g = new BufferGeometry();
    g.setIndex(ix);
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new Float32BufferAttribute(u, 2));
    g.setAttribute("shade", new Float32BufferAttribute(sh, 2));
    g.computeVertexNormals();
    return own(g, key, nx > 1 || nz > 1);
  };

  const dome = new Mesh(new SphereGeometry((o.far ?? 900) * 0.92, 32, 20), new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: { ...airUniforms(air), ...shared },
    vertexShader: "varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p; }",
    fragmentShader: `${o.sky.includes("clouds(") ? "#define DOME\n" : ""}varying vec3 vDir; ${AIR_GLSL} ${GLSL} void main() { vec3 d = normalize(vDir), c = skyIn(d);\n#ifdef DOME\nc = bodied(c, d);\n#endif\ngl_FragColor = vec4(c, 1.0); }`,
  }));
  dome.frustumCulled = false;
  // After everything solid, so the sky is only worked out where it shows.
  dome.renderOrder = 1;
  scene.add(dome);

  /** Open water, or a river: it reflects what stands on it and shows the sky's own colour in its slopes. */
  const water = (w: number, d: number, x: number, z: number, c: { deep: V3; chop?: number; size?: number; flow?: [number, number]; gain?: number | string; /** 0..1: how much more of a mirror than open water. */ still?: number; /** A river: GLSL for how far `p` is across it, how far along, and how fast it runs there. */ current?: string }) => {
    const chop = c.chop ?? 1, size = c.size ?? 1, flow = c.flow ?? [0.35, 0.2];
    const m = new Mesh(new PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2), new ShaderMaterial({
      uniforms: { ...airUniforms(air), ...shared, ...(mirror?.uniforms ?? {}), uDeep: { value: new Color(...c.deep) }, uFlow: { value: new Vector3(flow[0], flow[1], size) } },
      vertexShader: "varying vec3 vWorld; void main() { vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }",
      fragmentShader: `varying vec3 vWorld; uniform vec3 uDeep, uFlow; ${AIR_GLSL} ${GLSL} ${mirror ? MIRROR_GLSL : ""}
        vec2 ${c.current ? "ripple" : "slope"}(vec2 p) { const float e = 0.35; vec2 a = p * 0.9 / uFlow.z + uFlow.xy * uTime, b = p * vec2(2.3, 2.7) / uFlow.z - uFlow.yx * uTime * 1.3, c = p * 0.21 / uFlow.z + uFlow.xy * uTime * 0.3;
          return vec2(n2(a + vec2(e, 0)) - n2(a - vec2(e, 0)), n2(a + vec2(0, e)) - n2(a - vec2(0, e))) + 0.5 * vec2(n2(b + vec2(e, 0)) - n2(b - vec2(e, 0)), n2(b + vec2(0, e)) - n2(b - vec2(0, e))) + 0.8 * vec2(n2(c + vec2(e, 0)) - n2(c - vec2(e, 0)), n2(c + vec2(0, e)) - n2(c - vec2(0, e))); }
        ${c.current ? `// Carried downstream: two copies of the ripples, each let go before it is pulled out of shape, one fading in as the other fades out.
        vec2 slope(vec2 p) { vec3 c = ${c.current}; float a = fract(uTime * 0.16), b = fract(a + 0.5); vec2 q = vec2(c.x * 1.35, c.y * 0.62); return mix(ripple(q + vec2(0.0, c.z * a * 3.9)), ripple(q + vec2(7.3, 3.1 + c.z * b * 3.9)), abs(2.0 * a - 1.0)); }` : ""}
        void main() { vec3 v = vWorld - cameraPosition; float dist = length(v); v /= dist; float far = 1.0 / (1.0 + dist * 0.022);
          vec2 s = slope(vWorld.xz) * ${(0.16 * chop).toFixed(3)} * (0.25 + 0.75 * far); vec3 n = normalize(vec3(-s.x, 1.0, -s.y)); vec3 d = reflect(v, n); d.y = abs(d.y) + 0.015;
          float f = 0.03 + 0.97 * pow(1.0 - max(dot(-v, n), 0.0), 5.0); f *= 0.86;${c.still ? ` f = mix(f, 0.9, ${c.still.toFixed(2)});` : ""}
          vec3 sky = skyIn(normalize(d)); ${mirror ? "vec4 q = mirrored(vWorld, s * vec2(0.55, 0.9) * (0.35 + far), 0.6 + length(s) * 5.0); sky = mix(sky, q.rgb, clamp(q.a, 0.0, 1.0));" : ""}
          vec3 body = uDeep * (0.55 + 0.75 * max(uToSun.y, 0.12)) + uDeep * 1.6 * max(0.0, s.x + s.y);
          vec3 h = normalize(uToSun - v); float glint = pow(max(dot(n, h), 0.0), 420.0) * ${typeof c.gain === "string" ? c.gain : (c.gain ?? 1).toFixed(2)} * 9.0;
          gl_FragColor = vec4(throughAir(mix(body, sky, f) + skyIn(uToSun) * 0.0 + vec3(1.0, 0.82, 0.58) * glint, vWorld), 1.0); }`,
    }));
    m.position.set(x, o.mirror?.y ?? 0, z);
    scene.add(m);
    flows.push(m);
    return m;
  };

  /** Dust, snow, spray, sparks: a box of specks that goes with the camera and never runs out. */
  const motes = (c: { count: number; box: V3; size: number; colour: V3; drift: V3; wander?: number; gain?: number; solid?: boolean }) => {
    const rnd = seeded(77), g = new BufferGeometry(), gain = { value: c.gain ?? 1 }, px = { value: 900 };
    g.setAttribute("position", new Float32BufferAttribute(Array.from({ length: c.count * 3 }, () => rnd()), 3));
    const m = new Points(g, new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: c.solid ? NormalBlending : AdditiveBlending,
      uniforms: { ...airUniforms(air), uBox: { value: new Vector3(...c.box) }, uDrift: { value: new Vector3(...c.drift) }, uGain: gain, uPx: px, uTint: { value: new Color(...c.colour) } },
      vertexShader: `uniform float uTime, uGain, uPx; uniform vec3 uBox, uDrift; varying float vA; void main() { vec3 p = position * uBox + uDrift * uTime * (0.6 + 0.8 * position.yzx) + ${(c.wander ?? 0.3).toFixed(2)} * sin(uTime * (0.3 + position.zxy) + position * 40.0); p = cameraPosition + mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5; vec4 v = viewMatrix * vec4(p, 1.0); vec3 e = abs(p - cameraPosition) / uBox * 2.0; vA = uGain * smoothstep(0.4, 1.5, -v.z) * (1.0 - smoothstep(0.7, 1.0, max(e.x, max(e.y, e.z)))) * (0.4 + 0.6 * position.x); gl_PointSize = clamp(uPx * ${c.size.toFixed(4)} * (0.5 + position.y) / max(-v.z, 0.1), 1.0, 60.0); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying float vA; uniform vec3 uTint; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.25, r) * vA; gl_FragColor = vec4(uTint${c.solid ? "" : " * a"}, ${c.solid ? "a" : "1.0"}); }`,
    }));
    m.frustumCulled = false;
    m.onBeforeRender = () => { px.value = renderer.domElement.height; };
    scene.add(m);
    return { mesh: m, gain };
  };
  /** Rain: short strokes, falling with a lean. */
  const rain = (count: number, box: V3, colour: V3, lean = 0.12) => {
    const rnd = seeded(31), p: number[] = [], e: number[] = [], gain = { value: 1 }, g = new BufferGeometry();
    for (let i = 0; i < count; i++) { const a = [rnd(), rnd(), rnd()]; p.push(...a, ...a); e.push(0, 1); }
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("aEnd", new Float32BufferAttribute(e, 1));
    const m = new LineSegments(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uGain: gain }, vertexShader: `attribute float aEnd; uniform float uTime, uGain; varying float vA; void main() { vec3 B = vec3(${box.join(",")}); vec3 p = position * B + vec3(${lean.toFixed(2)}, -1.0, 0.04) * uTime * (9.0 + 3.0 * position.x); p = cameraPosition + mod(p - cameraPosition + B * 0.5, B) - B * 0.5; p += vec3(${lean.toFixed(2)}, -1.0, 0.04) * aEnd * (0.28 + 0.25 * position.z); vec4 v = viewMatrix * vec4(p, 1.0); vA = uGain * smoothstep(0.6, 2.5, -v.z) * (1.0 - smoothstep(0.35, 0.5, length((p - cameraPosition).xz) / B.x)) * mix(0.15, 1.0, aEnd); gl_Position = projectionMatrix * v; }`, fragmentShader: `varying float vA; ${AIR_GLSL} void main() { gl_FragColor = vec4(vec3(${colour.join(",")}) * vA, 1.0); }` }));
    m.frustumCulled = false;
    scene.add(m);
    return { mesh: m, gain };
  };

  /** Birds: circling over a place, wings beating, gliding for part of each round. `startle(1)` sends them up. */
  const flock = (c: { count: number; at: V3; round: number; size: number; speed?: number; colour?: V3 }) => {
    const rnd = seeded(19), p: number[] = [], w: number[] = [], b: number[] = [], up = { value: 0 }, g = new BufferGeometry();
    const wing = [[0, 0, 0.32], [0.5, 1, 0.1], [0, 0, -0.18], [0.5, 1, 0.1], [0.46, 1, -0.16], [0, 0, -0.18], [0.5, 1, 0.1], [1.15, 2, -0.16], [0.46, 1, -0.16]];
    for (let i = 0; i < c.count; i++) { const q = [rnd(), rnd(), rnd()]; for (const s of [1, -1]) for (const [x, k, z] of wing) { p.push(x * s, 0, z); w.push(k); b.push(...q); } for (const z of [[0.05, -0.55], [-0.05, -0.55], [0, 0.42]]) { p.push(z[0] * 1.6, -0.02, z[1]); w.push(0); b.push(...q); } }
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("aWing", new Float32BufferAttribute(w, 1));
    g.setAttribute("aBird", new Float32BufferAttribute(b, 3));
    const at = { value: new Vector3(...c.at) };
    const m = new Mesh(g, new ShaderMaterial({ side: DoubleSide, uniforms: { ...airUniforms(air), ...shared, uFlock: at, uUp: up, uFeather: { value: new Color(...(c.colour ?? [0.86, 0.84, 0.8])) } },
      vertexShader: `attribute float aWing; attribute vec3 aBird; uniform float uTime, uUp; uniform vec3 uFlock; varying vec3 vWorld; varying float vTip; void main() { float sp = ${(c.speed ?? 1).toFixed(2)} * (0.16 + 0.1 * aBird.x), t = uTime * sp + aBird.y * 6.283, r = ${c.round.toFixed(1)} * (0.35 + 0.65 * aBird.z) * (1.0 + uUp * 0.8);
        float beat = sin(uTime * (7.0 + 3.0 * aBird.x) + aBird.z * 20.0) * mix(0.12, 1.0, smoothstep(-0.2, 0.5, sin(t * 3.0 + aBird.x * 9.0))) * (1.0 + uUp);
        vec3 q = position * ${c.size.toFixed(2)}; q.y += (aWing * 0.26 * beat + step(1.5, aWing) * -0.1) * ${c.size.toFixed(2)};
        vec2 f = vec2(-sin(t), cos(t) * 0.7); f = normalize(f); vec3 fw = vec3(f.x, 0.0, f.y), sd = vec3(f.y, 0.24, -f.x);
        vec3 c = uFlock + vec3(cos(t) * r, aBird.x * ${(c.round * 0.3).toFixed(2)} + sin(t * 2.0 + aBird.y * 5.0) * 0.8 + uUp * ${(c.round * 0.4).toFixed(2)}, sin(t) * r * 0.7);
        vWorld = c + sd * q.x + vec3(0.0, 1.0, 0.0) * q.y + fw * q.z; vTip = aWing * 0.5; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
      fragmentShader: `varying vec3 vWorld; varying float vTip; uniform vec3 uFeather; ${AIR_GLSL} ${GLSL} void main() { vec3 c = uFeather * mix(1.0, 0.45, smoothstep(0.7, 1.0, vTip)) * (skyIn(vec3(0.0, 1.0, 0.0)) * 0.45 + skyIn(normalize(uToSun * vec3(1.0, 0.0, 1.0) + vec3(0.0, 0.2, 0.0))) * 0.55); gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }` }));
    m.frustumCulled = false;
    scene.add(m);
    return { mesh: m, at: at.value, startle: up };
  };

  const fin = o.finish ?? {};
  look.shafts = tier === 2 ? (fin.shafts ?? 0) : 0;
  look.bloom = fin.bloom ?? 0.3;
  const finish = createFinish(renderer, air, look, { steps: tier === 2 && fin.shafts ? 14 : 0, reach: fin.reach ?? reach * 1.4, detail: 0.85, bloom: true, fine: tier === 2, knee: fin.knee ?? 1.3, light: sun, ...(fin.density ? { density: fin.density } : {}) });

  // ---- the ride ----
  const LAST = o.stops.length - 1;
  const from = curveOf(o.stops.map((q) => q.eye)), to = curveOf(o.stops.map((q) => q.at));
  const fromTall = curveOf(o.stops.map((q) => q.tall?.eye ?? q.eye)), toTall = curveOf(o.stops.map((q) => q.tall?.at ?? q.at));
  const fovs = o.stops.map((q) => q.fov ?? o.fov ?? 42), fovsTall = o.stops.map((q) => q.tall?.fov ?? Math.min(70, (q.fov ?? o.fov ?? 42) * 1.42));
  const eye = new Vector3(), aim = new Vector3(), e2 = new Vector3(), a2 = new Vector3();
  const now: Moment = { s: 0, portrait: 0, dt: 0, time: 0, left: 0, right: 0, all: 0, eye, aim };
  /** Where the camera is this moment. */
  const ride = (f: Frame, move?: (m: Moment) => void) => {
    const s = clamp(f.at, 0, LAST), portrait = clamp((1.05 - f.aspect) / 0.3);
    Object.assign(now, { s, portrait, dt: Math.min(f.dt, 0.05), time: f.time });
    air.time.value = f.time;
    from.getPoint(s / LAST, eye);
    to.getPoint(s / LAST, aim);
    if (portrait > 0) { eye.lerp(fromTall.getPoint(s / LAST, e2), portrait); aim.lerp(toTall.getPoint(s / LAST, a2), portrait); }
    now.left = now.right = now.all = 0;
    for (const b of f.beats) {
      if (b.side === "left") now.left = Math.max(now.left, b.weight);
      if (b.side === "right") now.right = Math.max(now.right, b.weight);
      if (b.side === "wide") now.all = Math.max(now.all, b.weight);
    }
    move?.(now);
    const sway = o.sway ?? 0.25;
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.translateX(f.px * sway);
    camera.translateY(-f.py * sway * 0.3);
    camera.rotateX(-portrait * (o.tilt ?? 0.24));
    const fov = mix(along(fovs, s), along(fovsTall, s), portrait);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    look.focus = Math.max(1.2, eye.distanceTo(aim));
    const c = sun.target.position.copy(aim).sub(eye).setY(0).normalize().multiplyScalar(reach * 0.55).add(eye);
    // In whole steps of a shadow texel or so, or edges crawl as the camera moves.
    c.set(Math.round(c.x), Math.round(aim.y > 0 && aim.y < reach ? 0 : aim.y), Math.round(c.z));
    sun.position.copy(air.sun.value).multiplyScalar(reach * 2.2).add(c);
    return now;
  };
  return { scene, camera, air, look, finish, sun, fill, under, parts, shared, GLSL, skin, dress, many, place, one, own, land, water, motes, rain, flock, ride, mirror, last: LAST, dome,
    /** Local lamps: where, colour, how quickly they fall off. */
    lamp: (i: number, x: number, y: number, z: number, r: number, g: number, b: number, w = 0.12) => { lampAt[i].set(x, y, z, w); lampOf[i].setRGB(r, g, b); },
    /** The reflection, drawn once the camera is final. */
    reflect: (hide: Object3D[] = flows) => mirror?.render(scene, camera, hide),
    dispose: () => mirror?.dispose() };
}

/**
 * A stop described the way one would say it: stand at `eye`, look at `see`, and
 * have it `put` that far across the picture (-1 left edge, 0 middle, 1 right) and
 * `up` that far above its middle. Upright screens look straight at it.
 */
export const view = (eye: V3, see: V3, put = 0, o: { fov?: number; up?: number; tall?: StopAt["tall"] } = {}): StopAt => {
  const fov = o.fov ?? 42, half = Math.tan((fov * Math.PI) / 360), a = Math.atan(put * half * 1.6), b = Math.atan((o.up ?? 0) * half);
  const dx = see[0] - eye[0], dy = see[1] - eye[1], dz = see[2] - eye[2], flat = Math.hypot(dx, dz), c = Math.cos(a), s = Math.sin(a);
  const pitch = Math.atan2(dy, flat) - b, len = Math.hypot(flat, dy);
  const x = (dx * c + dz * s) / flat, z = (-dx * s + dz * c) / flat;
  return { eye, at: [eye[0] + x * Math.cos(pitch) * len, eye[1] + Math.sin(pitch) * len, eye[2] + z * Math.cos(pitch) * len], fov, tall: { at: see, ...o.tall } };
};

/** A value for each stop, never turning back between them: the way something travels. */
export const steady = (v: number[]) => (s: number) => {
  const n = v.length - 1, i = clamp(Math.floor(s), 0, n - 1), t = s - i, t2 = t * t, t3 = t2 * t, d = (k: number) => (k < 0 || k >= n ? 0 : v[k + 1] - v[k]);
  const slope = (k: number) => { const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  return (2 * t3 - 3 * t2 + 1) * v[i] + (t3 - 2 * t2 + t) * slope(i) + (-2 * t3 + 3 * t2) * v[i + 1] + (t3 - t2) * slope(i + 1);
};
/** A camera that keeps its distance to something that moves. `places`: where that thing is at each stop. Call from `ride`'s `move`. */
export const following = (stops: StopAt[], places: V3[]) => {
  const off = (pick: (s: StopAt) => V3) => new CatmullRomCurve3(stops.map((s, i) => new Vector3(...pick(s)).sub(new Vector3(...places[i]))), false, "centripetal");
  const eye = off((s) => s.eye), at = off((s) => s.at), eyeTall = off((s) => s.tall?.eye ?? s.eye), atTall = off((s) => s.tall?.at ?? s.at), q = new Vector3();
  return (m: Moment, where: Vector3) => {
    const u = m.s / (stops.length - 1);
    eye.getPoint(u, m.eye); at.getPoint(u, m.aim);
    if (m.portrait > 0) { m.eye.lerp(eyeTall.getPoint(u, q), m.portrait); m.aim.lerp(atTall.getPoint(u, q), m.portrait); }
    m.eye.add(where); m.aim.add(where);
  };
};
