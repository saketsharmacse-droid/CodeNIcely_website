/**
 * "The engine upgrade" (/scaleups).
 *
 * A white-tiled engine hall in the morning. One cylinder turns a heavy wheel and
 * shakes doing it. Nobody stops it: three more cylinders come down off the crane
 * while it runs, the knot of pipes behind it draws itself straight, a cylinder
 * is lifted out and put back without the others missing a turn, and then there
 * are four engines in step down the length of the hall.
 *
 * Metres; floor y = 0, shafts along x at y = 2, tall windows behind (z = -6.5).
 * Stops: 0 arrival, 1 the wheel, 2 cylinders, 3 pipes, 4 the swap, 5 along the
 * rods, 6 four engines, 7 to 10 the row, 11 the hall. Parts: tools/worlds/engine.py.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL } from "../mirror";
import type { Thing, World, WorldKit } from "../runtime";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/** Shaft height, crank throw, rod length (as modelled); then the row. */
const SH = 2.0, R = 0.33, L = 1.35, PITCH = 1.5, ROW = 10, ENGINES = 4, UNITS = 4;
const PHASE = [0, Math.PI, Math.PI / 2, -Math.PI / 2];
const FROM: [number, number, number][] = [[-2.3, 2.3, 13.6], [-5.5, 1.9, 6.3], [5.0, 2.2, 10.8], [5.6, 3.6, 5.2], [5.6, 6.2, 9.8], [9.4, 2.7, 2.7], [16.5, 3.6, 25.2], [42, 8.4, 9.5], [31, 2.2, 6.6], [10.5, 6.6, 7.2], [20.6, 2.0, 5.4], [41.5, 1.7, 7.0]];
const AT: [number, number, number][] = [[-2.6, 3.4, 0], [-3.9, 2.6, 0], [5.5, 4.0, 0], [6.0, 3.3, -3.6], [6.3, 4.5, 0], [1, 2.7, 1.5], [16.5, -1.3, 0], [22, 2.9, -1.5], [22.6, 2.9, 0], [20.5, 3.2, -1.2], [11, 3.0, 0], [20, 4.0, -1.5]];

const NOISE = /* glsl */ `
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
`;
/** What polished metal sees: the row of windows, the wall between them, the roof and the bright floor. */
const HALL = /* glsl */ `
uniform float uLit, uGold; uniform vec4 uPick; varying float vAo; varying vec2 vMetre; ${NOISE}
vec3 daylight() { return mix(vec3(0.90, 0.97, 1.06), vec3(1.25, 0.86, 0.52), uGold); }
vec3 seenIn(vec3 p, vec3 d) {
  float tf = d.y < -0.001 ? -p.y / d.y : 1e3, tw = d.z < -0.001 ? (-6.5 - p.z) / d.z : 1e3;
  vec3 up = mix(vec3(0.34, 0.31, 0.26), vec3(0.10, 0.12, 0.11), smoothstep(0.35, 0.9, d.y));
  if (tf < tw) { vec3 q = p + d * tf; return mix(vec3(0.42, 0.38, 0.31), daylight() * 0.9, smoothstep(1.0, 3.0, q.z) * smoothstep(9.0, 6.0, q.z) * 0.6 * smoothstep(1.5, 1.1, abs(fract(q.x / 5.0) - 0.5) * 5.0)); }
  vec3 q = p + d * tw; if (tw > 90.0) return up;
  float e = 0.12 + tw * 0.012; float w = smoothstep(1.35 + e, 1.35 - e, abs(fract(q.x / 5.0) - 0.5) * 5.0) * smoothstep(2.7 - e, 2.7 + e, q.y) * smoothstep(8.5 + e, 8.5 - e, q.y);
  return mix(q.y > 11.0 ? up : vec3(0.36, 0.33, 0.28), daylight() * 2.1, w);
}
float lampOn(float x) { float i = floor((x + 3.5) / 10.0); return smoothstep(i, i + 0.6, uLit) * (0.75 + 0.6 * (i < 0.5 ? uPick.x : i < 1.5 ? uPick.y : i < 2.5 ? uPick.z : uPick.w)); }
vec3 lamps(vec3 p, vec3 n) { float i = clamp(floor((p.x + 3.5) / 10.0), 0.0, 3.0); vec3 e = vec3(0.0); for (int k = 0; k < 2; k++) { vec3 a = vec3(-0.9 + i * 10.0 + float(k) * 4.8, 7.4, 2.6) - p; float d = length(a); e += vec3(1.0, 0.66, 0.34) * 7.0 * max(dot(n, a / d) * 0.8 + 0.2, 0.0) / (d * d + 2.0); } return e * lampOn(p.x) * smoothstep(-4.5, -3.0, p.x); }
`;

export async function engine({ tier, renderer, meshes }: WorldKit): Promise<World> {
  const parts = await meshes("engine");
  const scene = new Scene(), camera = new PerspectiveCamera(40, 1.6, 0.1, 220);
  const air = createAir();
  air.body.value.set(0.0022, 0.03, 0, 10);
  air.colour.value.setRGB(0.80, 0.80, 0.76);
  air.glow.value.setRGB(1.0, 0.95, 0.84);

  // ---- light: the sun comes in at the windows behind the engine ----
  const TO_SUN = new Vector3(-0.34, 0.56, -0.76).normalize();
  air.sun.value.copy(TO_SUN);
  const sun = new DirectionalLight(0xfff0d6, 6.2), fill = new HemisphereLight(0xdfe8ee, 0xd9c8ab, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(tier === 2 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 12, bottom: -12, near: 1, far: 60 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target, fill);

  const lit = { value: 0 }, gold = { value: 0 }, tidy = { value: 0 }, shake = { value: 0 }, pick = { value: new Quaternion(0, 0, 0, 0) };
  const shared = { uLit: lit, uGold: gold, uPick: pick };
  type Dress = { colour: number; rough?: number; metal?: number; shine?: number; grain?: string; sides?: boolean; flat?: boolean };
  const mirror = createMirror(renderer, { y: 0, scale: tier === 2 ? 0.45 : 0.3, all: true });
  const dress = (key: string, o: Dress, extra?: { vert: string; move: string; uniforms: Record<string, { value: unknown }> }) => {
    const m = o.metal || o.rough !== undefined ? new MeshStandardMaterial({ color: o.colour, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0 }) : new MeshLambertMaterial({ color: o.colour });
    if (o.sides) m.side = DoubleSide;
    m.shadowSide = DoubleSide;
    const floor = key === "floor";
    return inAir(m, air, {
      key: `engine-${key}`,
      vert: `attribute vec2 shade; varying float vAo; varying vec2 vMetre; ${extra?.vert ?? ""}`,
      move: `vAo = ${o.flat ? "max(1.0 - shade.y, 0.88)" : "(1.0 - shade.y)"}; vMetre = uv; ${extra?.move ?? ""}`,
      frag: `${HALL} ${floor ? MIRROR_GLSL : ""}`,
      colour: `${o.grain ?? ""} diffuseColor.rgb *= mix(0.5, 1.0, vAo);`,
      light: `{ vec3 wn = inverseTransformDirection(normal, viewMatrix), v = normalize(vWorld - cameraPosition), d = reflect(v, wn); float f = pow(1.0 - max(dot(-v, wn), 0.0), 5.0);
        reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(1.15, 0.80, 0.52), uGold); reflectedLight.indirectDiffuse *= vAo * mix(vec3(1.0), vec3(0.78, 0.66, 0.56), uGold);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * (daylight() * 0.34 * max(-wn.z * 0.7 + 0.3, 0.0) + vec3(1.0, 0.86, 0.66) * 0.20 * max(0.5 - wn.y * 0.5, 0.0) + lamps(vWorld, wn)) * vAo;
        ${o.shine ? `reflectedLight.indirectSpecular += seenIn(vWorld, d) * ${o.metal ? "diffuseColor.rgb * 1.15" : `(${(o.shine * 0.055).toFixed(3)} + f * ${(o.shine * 0.55).toFixed(2)})`} * mix(0.25, 1.0, vAo);` : ""}
        ${floor ? "{ float r = 0.5 + 0.5 * n2(vWorld.xz * 1.7); vec3 c = mirrored(vWorld, (vec2(n2(vWorld.xz * 6.0), n2(vWorld.xz * 6.0 + 9.0)) - 0.5) * 0.006, 1.6 + r).rgb; reflectedLight.indirectSpecular += c * (0.10 + 0.6 * f) * r; }" : ""} }\n`,
      uniforms: { ...shared, ...(floor ? mirror.uniforms : {}), ...extra?.uniforms },
    });
  };
  const TILE = "{ vec2 q = vMetre * vec2(5.0, 10.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 w = fwidth(q), g = abs(fract(q) - 0.5); float line = max(smoothstep(0.5 - 0.02 - w.x, 0.5 - 0.012, g.x), smoothstep(0.5 - 0.035 - w.y, 0.5 - 0.02, g.y)) * clamp(1.4 - max(w.x, w.y) * 2.0, 0.0, 1.0); diffuseColor.rgb *= (0.93 + 0.09 * h2(floor(q))) * (1.0 - 0.34 * line); }";
  const D: Record<string, Dress> = {
    enamel: { colour: 0x27503f, rough: 0.34, shine: 1, grain: "diffuseColor.rgb *= 0.93 + 0.12 * n2(vWorld.xy * 3.0 + vWorld.z);" },
    cream: { colour: 0xbfa979, rough: 0.42, shine: 0.8, grain: "diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.42, 0.5, abs(fract(vMetre.x * 9.0) - 0.5));" },
    steel: { colour: 0x8f9292, rough: 0.26, metal: 0.8, shine: 1 },
    brass: { colour: 0xb08340, rough: 0.26, metal: 0.8, shine: 1 },
    copper: { colour: 0x8d4a2a, rough: 0.3, metal: 0.8, shine: 1, grain: "diffuseColor.rgb *= 0.88 + 0.2 * n2(vMetre * vec2(40.0, 3.0));" },
    iron: { colour: 0x2a2a28, rough: 0.5, shine: 0.6 },
    oxide: { colour: 0x7c2410, rough: 0.38, shine: 1 },
    yellow: { colour: 0xa06c1c, rough: 0.5, shine: 0.6 },
    plinth: { colour: 0xb9ad98, grain: "diffuseColor.rgb *= 0.86 + 0.2 * n2(vWorld.xz * 5.0 + vWorld.y * 3.0);" },
    tile: { colour: 0xe9e3d5, rough: 0.3, shine: 1.2, flat: true, grain: TILE },
    wall: { colour: 0xe6dac2, flat: true, sides: true, grain: "diffuseColor.rgb *= 0.93 + 0.10 * n2(vWorld.xy * 1.1 + vWorld.z) + 0.03 * n2(vWorld.xy * 17.0);" },
    frame: { colour: 0x20382f },
    tread: { colour: 0x55584f, rough: 0.5, shine: 0.7 },
    floor: { colour: 0xcfc3ab, rough: 0.5, grain: "{ vec2 q = vWorld.xz; float a = n2(q * 38.0), b = n2(q * 61.0 + 5.0); diffuseColor.rgb = mix(diffuseColor.rgb, a > 0.72 ? vec3(0.34, 0.12, 0.07) : a < 0.24 ? vec3(0.10, 0.15, 0.12) : diffuseColor.rgb, 0.5 * smoothstep(26.0, 6.0, length(cameraPosition - vWorld))); diffuseColor.rgb *= 0.92 + 0.12 * b; vec2 g = abs(fract(q / 2.5) - 0.5) * 2.5, w = fwidth(q); float l = max(smoothstep(1.25 - 0.012 - w.x, 1.246, g.x), smoothstep(1.25 - 0.012 - w.y, 1.246, g.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.29, 0.13), l * 0.6 * clamp(1.3 - max(w.x, w.y) * 8.0, 0.0, 1.0)); vec2 e = max(abs(vec2(mod(q.x + 3.5, 10.0) - 5.0, q.y)) - vec2(4.1, 1.42), 0.0); float on = step(-3.5, q.x) * step(q.x, 36.5); diffuseColor.rgb *= 1.0 - 0.55 * on * exp(-length(e) * 2.2); }" },
  };
  const made = new Map<string, Material>();
  const skin = (k: string) => {
    if (!made.has(k)) made.set(k, k === "lamp" ? inAir(new MeshBasicMaterial({ color: 0xffffff }), air, { key: "engine-lamp", frag: HALL, vert: "varying float vAo; varying vec2 vMetre;", move: "vAo = 1.0; vMetre = uv;", colour: "diffuseColor.rgb = mix(vec3(0.55, 0.50, 0.40), vec3(6.0, 3.9, 1.9), min(lampOn(vWorld.x), 1.4));", uniforms: shared }) : dress(k, D[k]));
    return made.get(k) as Material;
  };
  /** A part, once for every place it is needed. */
  const many = (name: string, count: number, cast = true) => {
    const set = (parts.get(name) ?? []).map((p) => {
      if (!p.geometry.getAttribute("shade")) p.geometry.setAttribute("shade", p.geometry.getAttribute("uv1"));
      const m = new InstancedMesh(p.geometry, skin(p.material), count);
      m.castShadow = cast && p.material !== "lamp";
      m.receiveShadow = true;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    });
    return { set: (i: number, q: Matrix4) => set.forEach((m) => { m.setMatrixAt(i, q); m.instanceMatrix.needsUpdate = true; }), count: (n: number) => set.forEach((m) => { m.count = n; m.visible = n > 0; }) };
  };
  const M = new Matrix4(), T = new Matrix4(), RX = new Matrix4();
  const beds = many("bed", ENGINES), units = many("unit", ENGINES * UNITS), cross = many("cross", ENGINES * UNITS), rods = many("rod", ENGINES * UNITS), cranks = many("crank", ENGINES * UNITS), wheels = many("wheel", ENGINES), governors = many("governor", ENGINES), galleries = many("gallery", ENGINES), mains = many("main", ENGINES);
  for (let e = 0; e < ENGINES; e++) { M.makeTranslation(e * ROW, 0, 0); beds.set(e, M); galleries.set(e, M); mains.set(e, M); }
  const lamps = many("pendant", ENGINES * 2, false);
  for (let i = 0; i < ENGINES * 2; i++) lamps.set(i, M.makeTranslation((i >> 1) * ROW - 0.9 + (i % 2) * 4.8, 11, 2.6));
  // The hall: thirteen bays by seven, and a truss over every pier.
  const bays = many("bay", 40), trusses = many("truss", 14, false);
  let n = 0;
  for (let i = 0; i < 13; i++) { bays.set(n++, M.makeTranslation(-12.5 + i * 5, 0, -6.5)); bays.set(n++, M.makeRotationY(Math.PI).setPosition(-12.5 + i * 5, 0, 27.5)); }
  for (let i = 0; i < 7; i++) { bays.set(n++, M.makeRotationY(Math.PI / 2).setPosition(-15, 0, -4.4 + i * 5)); bays.set(n++, M.makeRotationY(-Math.PI / 2).setPosition(50, 0, -4.4 + i * 5)); }
  for (let i = 0; i < 14; i++) trusses.set(i, M.makeTranslation(-15 + i * 5, 0, -6.5));
  const slab = (w: number, h: number, key: string) => {
    const g = new PlaneGeometry(w, h, 1, 1), k = g.getAttribute("position").count;
    g.setAttribute("shade", new Float32BufferAttribute(new Float32Array(k * 2), 2));
    const m = new Mesh(g, skin(key));
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const floor = slab(66, 35, "floor");
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(17.5, 0, 10.5);
  const pitch = Math.atan2(3.2, 17);
  for (const s of [-1, 1]) { const r = slab(66, 17.6, "wall"); r.rotation.x = Math.PI / 2 - s * pitch; r.position.set(17.5, 12.72, 10.5 + s * 8.5); r.castShadow = true; }

  // ---- the crane, and what it carries ----
  const crane = many("crane", 1, false), hook = many("hook", 1, false);

  // ---- the pipes: each knows a tangled way round and a straight one ----
  const rnd = seeded(41), PIPES = 9, N = 84, SEG = 12;
  const tube = { index: [] as number[], position: [] as number[], normal: [] as number[], uv: [] as number[], shade: [] as number[], a: [] as number[], b: [] as number[], ta: [] as number[], tb: [] as number[], ring: [] as number[] };
  for (let j = 0; j < PIPES; j++) {
    const x = 6.05 + j * 0.3, top = 5.5 - j * 0.34, end = 10.6, z = -4.6, bend = 0.22;
    const straight = new CatmullRomCurve3([[x, 0, z], [x, top * 0.35, z], [x, top * 0.7, z], [x, top - bend, z], [x + bend * 0.3, top - bend * 0.3, z], [x + bend, top, z], [mix(x, end, 0.4), top, z], [mix(x, end, 0.7), top, z], [end, top, z]].map((q) => new Vector3(...(q as [number, number, number]))), false, "centripetal");
    const knot = new CatmullRomCurve3([new Vector3(x, 0, z), new Vector3(x + (rnd() - 0.5) * 0.3, 0.8, z), ...Array.from({ length: 6 }, () => new Vector3(6 + rnd() * 3.3, 1.1 + rnd() * 4.2, z + rnd() * 1.7)), new Vector3(end - 0.8, top + (rnd() - 0.5) * 0.4, z + 0.3), new Vector3(end, top, z)], false, "centripetal");
    const r = j % 3 === 0 ? 0.105 : j % 3 === 1 ? 0.075 : 0.055, base = tube.position.length / 3;
    for (let i = 0; i <= N; i++) {
      const p = straight.getPointAt(i / N), q = knot.getPointAt(i / N), tp = straight.getTangentAt(i / N), tq = knot.getTangentAt(i / N);
      for (let k = 0; k <= SEG; k++) {
        tube.position.push(p.x, p.y, p.z); tube.normal.push(0, 0, 1); tube.uv.push((k / SEG) * r * 6.28, (i / N) * 7); tube.shade.push(0, 0);
        tube.a.push(q.x, q.y, q.z); tube.b.push(p.x, p.y, p.z); tube.ta.push(tq.x, tq.y, tq.z); tube.tb.push(tp.x, tp.y, tp.z); tube.ring.push((k / SEG) * Math.PI * 2, r, j / PIPES);
        if (i < N && k < SEG) { const u = base + i * (SEG + 1) + k; tube.index.push(u, u + 1, u + SEG + 1, u + 1, u + SEG + 2, u + SEG + 1); }
      }
    }
  }
  const pipeGeo = new BufferGeometry();
  pipeGeo.setIndex(tube.index);
  for (const [k, v, s] of [["position", tube.position, 3], ["normal", tube.normal, 3], ["uv", tube.uv, 2], ["shade", tube.shade, 2], ["aA", tube.a, 3], ["aB", tube.b, 3], ["aTa", tube.ta, 3], ["aTb", tube.tb, 3], ["aRing", tube.ring, 3]] as const) pipeGeo.setAttribute(k, new Float32BufferAttribute(v, s));
  const pipeSkin = dress("copper", { ...D.copper, sides: true }, {
    vert: "attribute vec3 aA, aB, aTa, aTb, aRing; uniform float uTidy, uShake;",
    move: "{ float k = smoothstep(0.0, 1.0, clamp(uTidy * 1.7 - aRing.z * 0.7, 0.0, 1.0)); vec3 t = normalize(mix(aTa, aTb, k) + 1e-4), u = normalize(cross(t, vec3(0.31, 0.22, 0.92))), w = cross(t, u); vec3 o = u * cos(aRing.x) + w * sin(aRing.x); float collar = 1.0 + 0.45 * smoothstep(0.03, 0.02, abs(fract(uv.y * 0.85 + aRing.z) - 0.5)); transformed = mix(aA, aB, k) + o * aRing.y * collar; transformed += vec3(0.0, 0.012, 0.02) * uShake * sin(uTime * 23.0 + aRing.z * 30.0 + uv.y * 2.0) * sin(uv.y * 0.449); vNormal = normalize(normalMatrix * o); }",
    uniforms: { uTidy: tidy, uShake: shake },
  });
  pipeSkin.customProgramCacheKey = () => "air:engine-pipes";
  const pipes = new Mesh(pipeGeo, pipeSkin);
  pipes.frustumCulled = false;
  scene.add(pipes);

  // ---- sky beyond the glass ----
  const sky = new Mesh(new SphereGeometry(150, 24, 16), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...airUniforms(air), uGold: gold }, vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }", fragmentShader: `varying vec3 vWorld; uniform float uGold; ${AIR_GLSL} void main() { vec3 d = normalize(vWorld); float h = smoothstep(-0.02, 0.6, d.y); gl_FragColor = vec4(banked(mix(mix(vec3(1.05, 1.02, 0.92), vec3(0.56, 0.74, 0.92), h), mix(vec3(1.35, 0.78, 0.36), vec3(0.72, 0.62, 0.62), h), uGold), 150.0), 1.0); }` }));
  sky.renderOrder = -1;
  scene.add(sky);

  // ---- steam off the first cylinder, while it is still working too hard ----
  const PUFFS = 44, puffGeo = new BufferGeometry(), leak = { value: 1 }, size = { value: 900 };
  puffGeo.setAttribute("position", new Float32BufferAttribute(Array.from({ length: PUFFS * 3 }, () => rnd()), 3));
  const steam = new Points(puffGeo, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uLeak: leak, uSize: size }, vertexShader: "uniform float uTime, uLeak, uSize; varying float vA; void main() { float a = fract(uTime * (0.30 + 0.15 * position.x) + position.y); vec3 p = vec3(0.2 + (position.x - 0.5) * 1.1 * a, 4.15 + a * 1.9 + a * a * 0.6, 0.62 + a * (0.5 + position.z)); vec4 v = viewMatrix * vec4(p, 1.0); vA = uLeak * smoothstep(0.0, 0.12, a) * (1.0 - a) * (1.0 - a); gl_PointSize = clamp(uSize * (0.12 + 0.8 * a) / -v.z, 2.0, 220.0); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.98, 0.94) * exp(-r * r * 3.5) * smoothstep(1.0, 0.7, r) * vA * 0.24 * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  steam.frustumCulled = false;
  scene.add(steam);

  const look = createLook();
  look.shaftColour.setRGB(1, 0.95, 0.84);
  look.veilColour.setRGB(0.86, 0.82, 0.74);
  const finish = createFinish(renderer, air, look, { steps: tier === 2 ? 14 : 0, reach: 26, detail: 0.85, bloom: true, knee: 1.3, light: sun, density: "float density(vec3 p) { return smoothstep(-6.6, -6.0, p.z) * (0.5 + 0.5 * smoothstep(11.0, 2.0, p.y)); }" });

  // ---- what answers ----
  let stop = 0, spin = 0, turn = 0, gust = 0, lookedAt = -1, whistle = 0;
  const LAST = FROM.length - 1, curveOf = (p: [number, number, number][]) => new CatmullRomCurve3(p.map((q) => new Vector3(...q)), false, "centripetal");
  const from = curveOf(FROM), to = curveOf(AT), eye = new Vector3(), aim = new Vector3();
  const wheelThing: Thing = { at: new Vector3(-1.75, SH, 0), r: 1.6, hover: 0, on: () => stop < 2.6, act: () => (gust = 1) };
  const headThing: Thing = { at: new Vector3(0, 4.7, 0.2), r: 0.6, hover: 0, on: () => stop < 4.6, act: () => (whistle = 1) };
  const pipeThing: Thing = { at: new Vector3(8, 3, -4.2), r: 1.6, hover: 0, on: () => stop > 2.5 && stop < 3.6, act: () => (gust = 1) };
  const rowThings: Thing[] = Array.from({ length: ENGINES }, (_, e) => ({ at: new Vector3(e * ROW + 1.5, 3.4, 0), r: 2.4, hover: 0, on: () => stop > 5.5, act: () => (gust = 1) }));
  const want = [0, 0, 0, 0], got = [0, 0, 0, 0];

  return {
    scene,
    camera,
    finish,
    things: [headThing, wheelThing, pipeThing, ...rowThings],
    keys: { arrival: 0, why: 1, "pair-0": [1.95, 2.05], "pair-1": [2.95, 3.05], "pair-2": [3.9, 4.1], "pair-3": [4.95, 5.05], results: [5.44, 5.54], pods: [5.97, 6.03], stories: 7, "story-0": 8, "story-1": 9, "story-2": 10, close: 11 },
    frame(f) {
      const s = clamp(f.at, 0, LAST), portrait = clamp((1.05 - f.aspect) / 0.3), dt = Math.min(f.dt, 0.05), time = f.time;
      air.time.value = time;
      stop = s;
      from.getPoint(s / LAST, eye);
      to.getPoint(s / LAST, aim);
      const row = smooth(5.3, 6, s) * (1 - smooth(6, 6.7, s));
      if (portrait > 0) {
        // Upright: the same engine, from straight in front of the part that matters.
        const X = [1.0, -1.7, 2.6, 7.6, 3.0, 2.2, 6.5, 24, 22, 20, 11, 22], i = Math.min(LAST - 1, Math.floor(s)), x = mix(X[i], X[i + 1], smooth(0, 1, s - i)), shift = (x - aim.x) * portrait;
        if (s < 4.6 || row > 0) { const k = s < 4.6 ? 1 - smooth(4, 4.6, s) : row; eye.x += shift * k; aim.x += shift * k; }
        eye.z -= portrait * row * 6;
      }
      let l = 0, r = 0, all = 0;
      for (const b of f.beats) {
        if (b.side === "left") l = Math.max(l, b.weight);
        if (b.side === "right") r = Math.max(r, b.weight);
        if (b.side === "wide") all = Math.max(all, b.weight);
      }
      eye.x += f.px * 0.3;
      eye.y -= f.py * 0.08;
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.rotateX(-portrait * 0.24);
      const fov = mix(mix(40, 56, row), 62, portrait);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      gold.value = smooth(6.4, 10.6, s);
      const g = gold.value;
      if (f.wide) {
        air.bank.value.set(l * 0.8, r * 0.8, all * 0.86, 0);
        air.bankColour.value.setRGB(mix(0.82, 0.84, g), mix(0.755, 0.68, g), mix(0.64, 0.49, g));
        air.bankAt.value.x = 1.5;
        air.bankAt.value.y = 5;
        air.bankEdge.value.set(r > l ? 0.45 : 0.36, r > l ? 0.60 : 0.53);
        air.bankFoot.value.set(0.46, 0.60);
        look.veil.set(0, 0, 0, 0);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        const own = f.beats.reduce((m, b) => (b.name === "arrival" || b.name === "close" ? Math.max(m, b.weight) : m), 0);
        look.veil.set(own * (1 - portrait) * 0.95, 0, own * portrait * 0.97, 0);
      }
      look.exposure = 0.98;
      look.shafts = tier === 2 ? 0.009 + 0.006 * g : 0;
      look.bloom = 0.16 + 0.2 * g;
      look.saturation = 1.05;
      look.contrast = 0.36;
      look.vignette = 0.05;
      sun.target.position.set(Math.round(aim.x), 2, 2);
      sun.position.copy(TO_SUN).multiplyScalar(30).add(sun.target.position);
      sun.shadow.camera.updateProjectionMatrix();

      // ---- the upgrade ----
      const drop = [0, 0, 0, 0].map((_, i) => (i ? (1 - smooth(1.2 + 0.22 * (i - 1), 1.62 + 0.22 * (i - 1), s)) * 5.6 : 0));
      const swap = smooth(3.35, 3.85, s) * (1 - smooth(4.2, 4.62, s));
      drop[2] = Math.max(drop[2], swap * 1.9);
      const power = (3 - (drop[1] + Math.min(drop[2], 5.6) * (s < 3 ? 1 : 0) + drop[3]) / 5.6) / 3, all4 = smooth(4.8, 5.4, s);
      tidy.value = smooth(2.35, 3.0, s);
      if (!f.probe) {
        gust = Math.max(0, gust - dt * 0.45);
        whistle = Math.max(0, whistle - dt * 0.7);
        spin += (3.0 + 2.6 * power + 1.0 * all4 + 5 * gust + 1.2 * wheelThing.hover - spin) * Math.min(1, dt * 1.6);
        turn += spin * dt;
        size.value = renderer.domElement.height;
        // The four columns under the row: pointing at one brings its engine forward.
        if (time - lookedAt > 0.12) {
          lookedAt = time;
          const pods = f.beats.find((b) => b.name === "pods")?.el.querySelectorAll("[data-pod]");
          pods?.forEach((q, i) => (want[i] = q.matches(":hover") ? 1 : 0));
        }
        for (let e = 0; e < ENGINES; e++) got[e] += (Math.max(want[e], rowThings[e].hover * smooth(5.5, 6, s)) - got[e]) * Math.min(1, dt * 5);
      }
      pick.value.set(got[0], got[1], got[2], got[3]);
      lit.value = smooth(5.2, 6, s) * 2.2 + smooth(6.2, 7.2, s) * 2.4;
      leak.value = 0.25 + 0.75 * (1 - power) * (1 - smooth(1.5, 2.2, s)) + 2 * whistle;
      steam.visible = s < 4.8;
      shake.value = (1 - tidy.value) * 0.8 + pipeThing.hover * 0.8;
      const rough = (1 - power) * 0.007, jx = Math.sin(turn * 2) * rough, jy = Math.abs(Math.sin(turn)) * rough;

      const shown = s > 4.9 ? ENGINES : 1;
      for (let e = 0; e < shown; e++) {
        for (let i = 0; i < UNITS; i++) {
          const k = e * UNITS + i, up = e ? 0 : drop[i], x = e * ROW + i * PITCH + (e ? 0 : jx), y = up + (e ? 0 : jy), in_ = 1 - smooth(0, 0.3, up);
          const a = turn * (1 + 0.12 * got[e]) + PHASE[i] + e * 0.0, py = SH + R * Math.cos(a), pz = R * Math.sin(a), rod = Math.sqrt(L * L - pz * pz);
          const cy = mix(SH + L, py + rod, in_) + y, tilt = Math.asin((pz * in_) / L);
          units.set(k, M.makeTranslation(x, y, 0));
          cross.set(k, M.makeTranslation(x, cy, 0));
          rods.set(k, M.makeRotationX(-tilt).setPosition(x, cy, 0));
          cranks.set(k, M.makeRotationX(a).setPosition(x, SH, 0));
        }
        wheels.set(e, M.makeRotationX(turn * (1 + 0.12 * got[e])).setPosition(e * ROW - 1.62, SH, 0));
        governors.set(e, M.makeRotationY(turn * 1.7).setPosition(e * ROW - 0.75, 2.52, 0));
      }
      const early = s < 1.18;
      beds.count(shown); wheels.count(shown); governors.count(shown);
      units.count(early ? 1 : shown * UNITS); cross.count(early ? 1 : shown * UNITS); rods.count(early ? 1 : shown * UNITS);
      cranks.count(shown * UNITS);
      galleries.count(s > 4.9 ? ENGINES : 0);
      mains.count(shown);
      pipes.visible = s < 5.2;

      // The crane follows the load: each cylinder down in turn, then the one that is changed.
      const q = clamp((s - 1.2) / 0.22, 0, 3), first = 1 + Math.min(2, Math.floor(q)) + smooth(0.75, 1, q - Math.min(2, Math.floor(q))) * (q < 2 ? 1 : 0);
      const cx = s < 2.3 ? first * PITCH : mix(3 * PITCH, 2 * PITCH, smooth(2.3, 3.2, s)) + smooth(4.7, 5.6, s) * 20;
      const held = s < 2.1 ? drop[Math.min(3, Math.max(1, Math.round(first)))] : drop[2] * (s > 3 ? 1 : 0);
      const slack = s < 2.1 ? 0 : 1.6 * (1 - smooth(3.0, 3.3, s)) * smooth(2.05, 2.3, s) + 2.4 * smooth(4.62, 4.9, s);
      crane.set(0, T.makeTranslation(cx, 9.42, 3.6));
      hook.set(0, RX.makeTranslation(cx, 5.35 + 0.8 + held + slack, 0));
      if (f.probe) return;
      mirror.render(scene, camera, [floor]);
    },
    dispose: () => mirror.dispose(),
  };
}
