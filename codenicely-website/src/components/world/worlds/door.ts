/**
 * "The open door" (/contact).
 *
 * A plastered front in the morning, leaf shade moving over it, and a green door
 * standing just ajar with Meghal beside it. The words are on the wall. The door
 * opens a little further with each field you fill in and all the way when you go
 * on; behind it is a lit hall with a long table and a garden at its far end.
 *
 * Metres; pavement y = 0, the front z = 0, the hall runs away along -z. Stops:
 * 0 the front, 1 the form, 2 the doorway (no words), 3 the hall, 4 the table,
 * 5 past it, 6 the garden doors, 7 the table at the end of the path, where a small
 * timber pavilion puts itself together. Everything but the figures: tools/worlds/door.py.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Quaternion,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Founder } from "@/components/three/stage/founders";
import { AIR_GLSL, airUniforms, createAir, inAir } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL } from "../mirror";
import type { Thing, World, WorldKit } from "../runtime";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const DOOR = 1.9, HALF = 0.65, FLOOR = 0.34;
const FROM: [number, number, number][] = [[0.05, 1.7, 7.1], [0.42, 1.66, 5.7], [1.88, 1.72, 0.35], [1.35, 1.72, -1.1], [3.3, 1.8, -2.9], [3.35, 1.78, -6.2], [1.86, 1.8, -10.4], [1.62, 1.86, -15.1]];
const AT: [number, number, number][] = [[0.05, 1.98, 0], [0.42, 1.78, 0], [1.88, 1.62, -6], [1.95, 1.62, -7], [1.2, 1.45, -7.6], [1.6, 1.5, -11.5], [1.9, 1.62, -16], [2.05, 1.36, -18.4]];

const NOISE = /* glsl */ `
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
`;
const WORLD_N = "inverseTransformDirection(normal, viewMatrix)";

export async function door({ tier, renderer, meshes, map }: WorldKit): Promise<World> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [parts, man] = await Promise.all([meshes("door"), loader.loadAsync("/3d/models/founder-meghal.glb").then((g) => g.scene)]);
  const late = loader.loadAsync("/3d/models/founder-ujjwal.glb").then((g) => g.scene);
  const scene = new Scene(), camera = new PerspectiveCamera(40, 1.6, 0.05, 200);
  const air = createAir();
  air.body.value.set(0.004, 0.05, 0, 6);
  air.colour.value.setRGB(0.72, 0.74, 0.76);
  air.glow.value.setRGB(1.0, 0.86, 0.66);
  air.bankEdge.value.set(0.42, 0.68);

  // ---- light: a low sun over your left shoulder, through a tree ----
  const TO_SUN = new Vector3(-0.52, 0.66, 0.6).normalize();
  air.sun.value.copy(TO_SUN);
  const sun = new DirectionalLight(0xffdcae, 5.6), fill = new HemisphereLight(0xb9cde6, 0xc2a888, 1.75);
  sun.position.copy(TO_SUN).multiplyScalar(16).add(new Vector3(1, 1.5, 0));
  sun.target.position.set(1, 1.5, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(tier === 2 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -6.6, right: 6.6, top: 5, bottom: -4.6, near: 1, far: 30 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = tier === 2 ? 4.5 : 3;
  scene.add(sun, sun.target, fill);

  const open = { value: 0.1 }, glad = { value: 0 }, wind = { value: 1 };
  const shared = { uOpen: open, uGlad: glad };

  /** Light inside: the garden at the far end, the lamps over the table, and the day coming in at the door. */
  const HALL = /* glsl */ `uniform float uOpen, uGlad; varying float vAo; varying vec2 vMetre; ${NOISE}
  vec3 hallLight(vec3 p, vec3 n) {
    vec3 a = vec3(1.9, 1.9, -11.6) - p; float d = length(a); a /= d; vec3 e = vec3(1.0, 0.97, 0.82) * 9.0 * max(dot(n, a) * 0.75 + 0.25, 0.0) * max(-a.z, 0.0) / (d * d + 5.0);
    a = vec3(1.9, 1.75, -0.35) - p; d = length(a); a /= d; e += vec3(0.95, 0.93, 0.86) * 3.4 * uOpen * max(dot(n, a) * 0.8 + 0.2, 0.0) * max(a.z, 0.0) / (d * d + 1.2);
    for (int i = 0; i < 3; i++) { a = vec3(1.75, 2.46, i == 0 ? -2.6 : i == 1 ? -5.4 : -7.2) - p; d = length(a); a /= d; float under = smoothstep(-0.05, 0.5, a.y); e += vec3(1.0, 0.66, 0.36) * (1.5 + uGlad * 0.8) * (max(dot(n, a), 0.0) * under + 0.07) / (d * d + 0.35); }
    return e + vec3(0.62, 0.52, 0.41) * (0.75 + 0.3 * n.y);
  }\n`;
  const maps = { oak: map("wood", { plane: true }), oakN: map("wood_n", { data: true, plane: true }), wall: map("plaster", { plane: true }), wallN: map("plaster_n", { data: true, plane: true }) };
  type Dress = { colour: number; sides?: boolean; rough?: number; metal?: number; shine?: number; grain?: string; leaf?: boolean; map?: "oak" | "wall"; scale?: number };
  const mirror = createMirror(renderer, { y: FLOOR, scale: tier === 2 ? 0.45 : 0.3, all: true });
  const dress = (key: string, o: Dress, within: boolean) => {
    const m = o.metal || o.rough !== undefined ? new MeshStandardMaterial({ color: o.colour, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0 }) : new MeshLambertMaterial({ color: o.colour });
    if (o.map) {
      m.map = maps[o.map];
      m.normalMap = maps[o.map === "oak" ? "oakN" : "wallN"];
      m.normalScale.setScalar(o.map === "oak" ? 0.7 : 0.55);
    }
    if (o.leaf || o.sides) m.side = DoubleSide;
    const tile = key === "tile";
    return inAir(m, air, {
      key: `door-${key}-${within ? 1 : 0}`,
      vert: "attribute vec2 shade; varying float vAo; varying vec2 vMetre; uniform float uWind;",
      move: `vAo = ${key === "tile" || key === "inner" ? "max(1.0 - shade.y, 0.86)" : "(1.0 - shade.y)"}; vMetre = uv; ${o.leaf ? "{ vec3 q = position; float g = sin(uTime * 1.7 + q.x * 1.9 + q.y * 1.3) + 0.5 * sin(uTime * 3.9 + q.x * 7.0 + q.z * 9.0); transformed += normal * 0.006 * g * uWind + vec3(0.007, 0.0, 0.002) * g * uWind; }" : ""}`,
      frag: `${HALL} ${tile ? MIRROR_GLSL : ""}`,
      colour: `${o.grain ?? ""} diffuseColor.rgb *= mix(0.42, 1.0, vAo);`,
      light: `{ vec3 wn = ${WORLD_N}, v = normalize(vWorld - cameraPosition), d = reflect(v, wn); float f = pow(1.0 - max(dot(-v, wn), 0.0), 5.0);
        ${within ? "reflectedLight.directDiffuse *= smoothstep(-5.2, -3.4, vWorld.z); reflectedLight.directSpecular *= smoothstep(-5.2, -3.4, vWorld.z); reflectedLight.indirectDiffuse = diffuseColor.rgb * hallLight(vWorld, wn) * vAo;" : "reflectedLight.indirectDiffuse *= vAo; reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.80, 0.56) * 0.16 * vAo * max(0.6 - wn.y * 0.6, 0.0);"}
        ${o.shine ? `vec3 seen = ${within ? "vec3(0.30, 0.24, 0.18) + vec3(1.0, 0.95, 0.8) * 1.6 * smoothstep(0.86, 0.96, dot(d, normalize(vec3(1.9, 1.9, -11.6) - vWorld)))" : "mix(vec3(0.42, 0.36, 0.29), mix(vec3(0.80, 0.84, 0.86), vec3(0.34, 0.50, 0.78), smoothstep(0.0, 0.8, d.y)), smoothstep(-0.08, 0.10, d.y + 0.05 * sin(d.x * 9.0)))"}; reflectedLight.indirectSpecular += seen * ${o.metal ? "diffuseColor.rgb * 1.25" : `(${(o.shine * 0.05).toFixed(3)} + f * ${o.shine.toFixed(2)} * 0.6)`} * vAo;` : ""}
        ${tile ? "{ float r = 0.35 + 0.65 * n2(vMetre * 3.0); vec3 c = mirrored(vWorld, (vec2(n2(vMetre * 9.0), n2(vMetre * 9.0 + 7.0)) - 0.5) * 0.008, 1.2 + r).rgb; reflectedLight.indirectSpecular += c * (0.06 + 0.7 * f) * r; }" : ""}
        ${o.leaf ? "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.9, 1.0, 0.45) * (0.32 + 0.45 * vMetre.y) * vAo;" : ""} }\n`,
      uniforms: { ...shared, uWind: wind, ...(tile ? mirror.uniforms : {}) },
    });
  };
  const D: Record<string, Dress> = {
    plaster: { colour: 0xffffff, map: "wall", grain: "diffuseColor.rgb = mix(vec3(0.80, 0.735, 0.62), diffuseColor.rgb * vec3(1.12, 1.04, 0.92), 0.4) * (0.93 + 0.12 * n2(vMetre * 1.3) + 0.05 * n2(vMetre * 13.0)) * (1.0 - 0.16 * smoothstep(0.55, 0.0, vMetre.y + 0.25 * n2(vMetre * vec2(2.0, 0.6))));" },
    stone: { colour: 0x9d9280, grain: "diffuseColor.rgb *= 0.80 + 0.24 * n2(vWorld.xy * 5.0 + vWorld.z * 7.0) + 0.14 * n2(vWorld.xy * 37.0 + vWorld.z * 41.0);" },
    pave: { colour: 0x8f8574, grain: "diffuseColor.rgb *= (0.82 + 0.26 * h2(floor(vWorld.xz * 1.3))) * (0.82 + 0.22 * n2(vWorld.xz * 7.0) + 0.12 * n2(vWorld.xz * 53.0));" },
    door: { colour: 0x1f3f34, rough: 0.34, shine: 1, grain: "diffuseColor.rgb *= 0.92 + 0.12 * n2(vMetre * vec2(220.0, 6.0));" },
    brass: { colour: 0xc8974a, rough: 0.24, metal: 0.85, shine: 1 },
    iron: { colour: 0x1b1a19, rough: 0.5, shine: 0.6 },
    oak: { colour: 0xe0b48a, rough: 0.55, shine: 0.5, map: "oak" },
    limb: { colour: 0x5d5347, rough: 0.95, grain: "{ float a = vMetre.x * 34.0; float ridge = abs(fract(a + 0.35 * sin(vMetre.y * 9.0) + 0.2 * sin(vMetre.y * 23.0 + a)) - 0.5) * 2.0; diffuseColor.rgb *= 0.5 + 0.62 * smoothstep(0.1, 0.75, ridge); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.13, 0.05), 0.35 * smoothstep(1.1, 0.0, vMetre.y)); }" },
    pane: { colour: 0x0b0f12, rough: 0.06, shine: 1.6 },
    lamp: { colour: 0x000000 },
    clay: { colour: 0xb4603a, grain: "diffuseColor.rgb *= 0.82 + 0.3 * n2(vMetre * 30.0) + 0.1 * step(0.9, n2(vMetre * vec2(3.0, 90.0)));" },
    leaf: { colour: 0xffffff, leaf: true, grain: "diffuseColor.rgb = mix(vec3(0.035, 0.085, 0.028), vec3(0.115, 0.185, 0.045), vMetre.x * vMetre.x) * (0.75 + 0.5 * vMetre.y);" },
    rose: { colour: 0xffffff, leaf: true, grain: "diffuseColor.rgb = mix(vec3(0.42, 0.055, 0.03), vec3(0.78, 0.20, 0.10), vMetre.x);" },
    tile: { colour: 0xffffff, grain: "{ vec2 q = vMetre * 2.0; vec2 w = fwidth(q), g = abs(fract(q) - 0.5); float line = smoothstep(0.5 - 0.012 - w.x, 0.5 - 0.008, max(g.x, g.y)); float dark = mod(floor(q.x) + floor(q.y), 2.0); diffuseColor.rgb = mix(vec3(0.56, 0.49, 0.38), vec3(0.17, 0.20, 0.18), dark) * (0.82 + 0.3 * n2(q * 2.3 + h2(floor(q)) * 9.0)) * (1.0 - 0.4 * line); }" },
    inner: { colour: 0xe3d2b4, grain: "diffuseColor.rgb *= 0.92 + 0.12 * n2(vMetre * 2.0) + 0.04 * n2(vMetre * 24.0);" },
    rug: { colour: 0xffffff, grain: "{ vec2 q = vMetre; float edge = step(0.06, q.x) * step(q.x, 0.94) * step(0.03, q.y) * step(q.y, 0.97); float zig = step(0.5, fract(q.y * 14.0 + abs(fract(q.x * 5.0) - 0.5) * 1.2)); diffuseColor.rgb = mix(vec3(0.07, 0.10, 0.085), mix(vec3(0.36, 0.085, 0.04), vec3(0.42, 0.27, 0.13), zig), edge) * (0.75 + 0.5 * n2(q * vec2(240.0, 660.0))); }" },
    print: { colour: 0xffffff, grain: "{ vec2 q = vMetre; float s = floor(vWorld.z * 0.4); float a = n2(q * 1.6 + s * 3.0), b = length(q - vec2(0.6, 0.55)); diffuseColor.rgb = b < 0.27 ? vec3(0.62, 0.13, 0.045) : q.y + 0.12 * sin(q.x * 5.0 + s) < 0.42 ? vec3(0.05, 0.12, 0.095) : vec3(0.70, 0.58, 0.40); diffuseColor.rgb *= 0.9 + 0.2 * a; }" },
    book: { colour: 0xffffff, grain: "{ float q = h2(floor(vWorld.zy * vec2(27.0, 2.17)) + 3.0); diffuseColor.rgb = q < 0.24 ? vec3(0.32, 0.075, 0.035) : q < 0.45 ? vec3(0.055, 0.12, 0.10) : q < 0.66 ? vec3(0.50, 0.42, 0.30) : q < 0.84 ? vec3(0.10, 0.09, 0.08) : vec3(0.42, 0.26, 0.09); }" },
    lawn: { colour: 0xffffff, grain: "diffuseColor.rgb = mix(vec3(0.07, 0.13, 0.03), vec3(0.15, 0.21, 0.055), n2(vWorld.xz * 1.1)) * (0.7 + 0.5 * n2(vWorld.xz * 42.0));" },
    paper: { colour: 0xffffff, sides: true, grain: "{ vec2 q = vMetre; vec3 ink = vec3(0.13, 0.20, 0.30); vec2 g = abs(fract(q * vec2(24.0, 16.0)) - 0.5); float line = 0.16 * smoothstep(0.46, 0.5, max(g.x, g.y)); vec2 p = (q - vec2(0.36, 0.42)) * vec2(0.98, 0.66); float e = 1.0; vec2 a = abs(p - vec2(0.0, -0.03)) - vec2(0.17, 0.09); e = min(e, abs(max(a.x, a.y))); e = min(e, max(abs(p.y - 0.17 + abs(p.x) * 0.55), abs(p.x) - 0.2)); e = min(e, max(abs(fract(p.x * 9.0) - 0.5) / 9.0, max(a.x, a.y))); vec2 r = q * vec2(0.98, 0.66) - vec2(0.78, 0.4); e = min(e, abs(length(r) - 0.09)); e = min(e, abs(length(r) - 0.05)); line = max(line, smoothstep(0.0032, 0.0012, e)); diffuseColor.rgb = mix(vec3(0.80, 0.75, 0.64), ink, line * 0.85); }" },
    coir: { colour: 0x8a6238, grain: "diffuseColor.rgb *= 0.55 + 0.7 * n2(vWorld.xz * 190.0);" },
    soil: { colour: 0x4a3f2e },
  };
  const made = new Map<string, Material>();
  const skin = (k: string, within: boolean) => {
    const id = `${k}${within}`;
    if (!made.has(id)) made.set(id, k === "lamp" ? inAir(new MeshBasicMaterial({ color: 0xffffff }), air, { key: "door-bulb", frag: "uniform float uGlad;", colour: `diffuseColor.rgb = vec3(1.0, 0.62, 0.30) * ${within ? "4.0" : "(0.9 + 4.0 * uGlad)"};`, uniforms: { uGlad: glad } }) : dress(k, D[k], within));
    return made.get(id) as Material;
  };
  const put = (name: string, into: Group | Scene, within = false, cast = true) => {
    for (const p of parts.get(name) ?? []) {
      p.geometry.setAttribute("shade", p.geometry.getAttribute("uv1"));
      const m = new Mesh(p.geometry, skin(p.material, within));
      m.castShadow = cast && p.material !== "lamp" && p.material !== "pane";
      m.receiveShadow = true;
      into.add(m);
    }
  };
  const outside = new Group(), inside = new Group();
  scene.add(outside, inside);
  put("front", outside);
  put("pavement", outside, false, false);
  put("pots", outside);
  put("climber", outside);
  put("hall", inside, true, false);
  put("garden", inside, false, false);
  // One round of leaves, many times over: hedges either side of the path, two trees behind.
  const BUSH: number[][] = [[-0.6, 0.9, -13.4, 1.15], [-1.3, 1.2, -15.4, 1.6], [-0.4, 0.8, -17.2, 1.2], [4.9, 1.0, -13.6, 1.2], [5.3, 1.3, -16, 1.7], [4.0, 0.8, -18, 1.1], [0.2, 3.5, -18.2, 1.5], [1.6, 4.1, -18.4, 1.6], [2.7, 4.0, -21, 1.8], [4.2, 3.6, -21.4, 1.7], [-2.6, 2.2, -20, 2.3], [1.0, 1.0, -23.5, 1.9], [3.4, 1.0, -24, 2.0], [6.8, 2.4, -20, 2.4], [-1.2, 3.9, -23, 2.2]];
  BUSH.forEach(([x, y, z, r], i) => {
    for (const p of parts.get("bush") ?? []) {
      if (!i) p.geometry.setAttribute("shade", p.geometry.getAttribute("uv1"));
      const m = new Mesh(p.geometry, skin("leaf", false));
      m.position.set(x, y, z);
      m.scale.set(r, r * 0.86, r);
      m.rotation.y = i * 2.1;
      inside.add(m);
    }
  });
  // The plaster also turns the hall's daylight away; one plain sheet does it for the shadow map.
  const tiles = inside.children.filter((m) => (m as Mesh).material === made.get("tiletrue"));

  const left = new Group(), right = new Group(), ring = new Group();
  left.position.set(DOOR - HALF + 0.036, FLOOR + 0.02, -0.26);
  right.position.set(DOOR + HALF - 0.036, FLOOR + 0.02, -0.26);
  put("leaf_a", left);
  const mirrored = new Group();
  mirrored.scale.x = -1;
  put("leaf_b", mirrored);
  ring.position.set((HALF - 0.038) / 2, 1.5, 0.048);
  put("knocker", ring);
  mirrored.add(ring);
  right.add(mirrored);
  scene.add(left, right);

  // The tree is behind you: it is only ever its shade.
  const bough = new Group();
  for (const p of parts.get("bough") ?? []) {
    const m = new Mesh(p.geometry, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }));
    m.castShadow = true;
    m.frustumCulled = false;
    bough.add(m);
  }
  bough.position.copy(TO_SUN).multiplyScalar(8.2).add(new Vector3(-1.9, 2.5, 0));
  scene.add(bough);

  // ---- Meghal, beside the door ----
  for (const c of man.children) c.position.set(0, 0, 0);
  man.scale.setScalar(0.0114);
  man.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true;
    for (const q of Array.isArray(m.material) ? m.material : [m.material]) if (!q.userData.aired) { q.userData.aired = true; inAir(q, air, { key: "figure", light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.82, 0.62) * 0.30;\n" }); }
  });
  const meghal = new Founder(man, "meghal", false);
  for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) meghal.pose(j, 0, 0, 0);
  meghal.pose("shoulderL", 0.05, 0, 0.1);
  meghal.pose("shoulderR", 0.05, 0, -0.1);
  meghal.pose("elbowL", -0.18);
  meghal.pose("elbowR", -0.18);
  man.position.set(2.9, FLOOR + 0.77 * (0.0114 / 0.0105), 0.36);
  man.rotation.y = -0.28;
  scene.add(man);

  // ---- the end of the path: a table under the trees, and what is being built on it ----
  const TABLE = new Vector3(2.1, 0.33, -18.4);
  const picnic = new Group();
  picnic.position.copy(TABLE);
  put("table", picnic, false);
  scene.add(picnic);
  // A little open pavilion of forty-odd sticks: sill, posts, plates, rafters, ridge, battens, in the order a carpenter would.
  const STICKS: { c: number[]; d: number[]; r: number }[] = [];
  const PW = 0.36, PD = 0.24, PH = 0.2, RISE = 0.115, S = 0.011;
  for (const z of [-PD / 2, 0, PD / 2]) STICKS.push({ c: [0, S / 2, z], d: [PW + 0.04, S, S], r: 0 });
  for (let i = 0; i < 9; i++) STICKS.push({ c: [-PW / 2 + (i * PW) / 8, S * 1.3, 0], d: [PW / 9.5, S * 0.5, PD + 0.03], r: 0 });
  for (const x of [-PW / 2, -PW / 6, PW / 6, PW / 2]) for (const z of [-PD / 2, PD / 2]) STICKS.push({ c: [x, S * 1.5 + PH / 2, z], d: [S, PH, S], r: 0 });
  for (const z of [-PD / 2, PD / 2]) STICKS.push({ c: [0, PH + S * 2, z], d: [PW + 0.05, S, S], r: 0 });
  for (const x of [-PW / 2, -PW / 6, PW / 6, PW / 2]) STICKS.push({ c: [x, PH + S * 2, 0], d: [S, S, PD + 0.02], r: 0 });
  STICKS.push({ c: [0, PH + S * 2.6 + RISE, 0], d: [PW + 0.07, S, S], r: 0 });
  const slope = Math.atan2(RISE, PD / 2), long = Math.hypot(RISE, PD / 2) + 0.03;
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) STICKS.push({ c: [-PW / 2 - 0.012 + (i * (PW + 0.024)) / 6, PH + S * 2.5 + RISE / 2, (s * PD) / 4], d: [S * 0.8, S * 0.8, long], r: s * slope });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; STICKS.push({ c: [0, PH + S * 3.4 + RISE * (1 - t), s * (PD / 2) * t * 1.08], d: [PW + 0.06, S * 0.35, PD / 11], r: s * slope }); }
  const stickGeo = new BoxGeometry(1, 1, 1);
  stickGeo.setAttribute("shade", new Float32BufferAttribute(new Float32Array(48), 2));
  const sticks = new InstancedMesh(stickGeo, dress("stick", { colour: 0xe2b27a, grain: "diffuseColor.rgb *= 0.86 + 0.2 * n2(vWorld.xz * 90.0 + vWorld.y * 60.0);" }, false), STICKS.length);
  sticks.frustumCulled = false;
  sticks.castShadow = true;
  picnic.add(sticks);
  const lantern = new Mesh(new SphereGeometry(0.02, 14, 10), new MeshBasicMaterial({ color: 0x000000 }));
  lantern.position.set(0.08, 0.77 + PH * 0.72, 0.02);
  picnic.add(lantern);
  const seat = new Matrix4(), turn = new Quaternion(), xAxis = new Vector3(1, 0, 0), spin = new Vector3(0.6, 0.5, 0.62).normalize(), away = new Vector3(), big = new Vector3(), q2 = new Quaternion();
  const chance = seeded(19), LOOSE = STICKS.map(() => [chance(), chance(), chance()]);
  const raise = (k: number) => STICKS.forEach((q, i) => {
    // Each lifts off the pile at the end of the table, swings over and is set down.
    const a = (i / STICKS.length) * 0.78, t = smooth(a, a + 0.22, k), [u, v, w] = LOOSE[i], up = Math.sin(Math.PI * t) * 0.16;
    away.set(mix(0.6 + u * 0.12, 0.08 + q.c[0], t), 0.772 + mix(0.006 + Math.floor(i / 6) * 0.009, q.c[1], t) + up, mix(-0.02 + w * 0.2 + v * 0.05, q.c[2] + 0.02, t));
    turn.setFromAxisAngle(xAxis, q.r).slerp(q2.setFromAxisAngle(spin, 0.0), 1 - t);
    if (t < 1) turn.multiply(q2.setFromAxisAngle(spin.set(0, 1, 0), (1 - t) * (1.4 + u * 0.4)));
    big.set(q.d[0], q.d[1], q.d[2]);
    sticks.setMatrixAt(i, seat.compose(away, turn, big));
  });
  let host: Founder | null = null, hostMan: Object3D | null = null, greeted = false, built = 0;
  void late.then((g) => {
    for (const c of g.children) c.position.set(0, 0, 0);
    g.scale.setScalar(0.0114);
    g.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      for (const q of Array.isArray(m.material) ? m.material : [m.material]) if (!q.userData.aired) { q.userData.aired = true; inAir(q, air, { key: "figure", light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.82, 0.62) * 0.30;\n" }); }
    });
    host = new Founder(g, "ujjwal", false);
    for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) host.pose(j, 0, 0, 0);
    host.pose("shoulderL", 0.05, 0, 0.1);
    host.pose("shoulderR", 0.05, 0, -0.1);
    host.pose("elbowL", -0.18);
    host.pose("elbowR", -0.18);
    g.position.set(TABLE.x + 0.95, 0.32 + 0.77 * (0.0114 / 0.0105), TABLE.z - 0.95);
    g.rotation.y = -0.36;
    hostMan = g;
    scene.add(g);
  }).catch(() => {});
  // Lights strung between the two trees: they come on as you walk up.
  const bulbs = new InstancedMesh(new SphereGeometry(0.035, 10, 8), new MeshBasicMaterial({ color: 0xffffff }), 22), glow = new Color();
  const wire: Vector3[] = [];
  for (let i = 0; i < 22; i++) { const t = i / 21, x = mix(-0.4, 4.6, t), p = new Vector3(x, 3.05 - 0.55 * Math.sin(Math.PI * ((t * 2) % 1)), -19.3 - 0.4 * Math.sin(t * 9)); wire.push(p); bulbs.setMatrixAt(i, seat.makeTranslation(p.x, p.y, p.z)); bulbs.setColorAt(i, glow.setRGB(1, 1, 1)); }
  bulbs.frustumCulled = false;
  const cord = new Mesh(new TubeGeometry(new CatmullRomCurve3(wire.map((p) => p.clone().setY(p.y + 0.045))), 80, 0.006, 5), new MeshBasicMaterial({ color: 0x1d1a16 }));
  const strung = new Group();
  strung.add(bulbs, cord);
  scene.add(strung);

  // ---- sky above the wall, and light beyond the garden ----
  const sky = new Mesh(new SphereGeometry(90, 24, 16), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...airUniforms(air) }, vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }", fragmentShader: `varying vec3 vWorld; ${AIR_GLSL} void main() { vec3 d = normalize(vWorld); gl_FragColor = vec4(banked(mix(vec3(1.05, 1.0, 0.82), vec3(0.42, 0.62, 0.92), smoothstep(0.02, 0.6, d.y)), 90.0), 1.0); }` }));
  sky.renderOrder = -1;
  scene.add(sky);

  // ---- petals coming down off the climber, and dust in the hall ----
  const rnd = seeded(77), PETALS = 46, DUST = tier === 2 ? 160 : 80;
  const petalGeo = new BufferGeometry(), P: number[] = [], C: number[] = [], K: number[] = [];
  for (let i = 0; i < PETALS; i++) { const o = [rnd(), rnd(), rnd()]; for (const [x, y] of [[-1, 0], [0, -0.7], [1, 0], [-1, 0], [1, 0], [0, 0.9]]) { P.push(...o); C.push(x, y); K.push(i / PETALS); } }
  petalGeo.setAttribute("position", new Float32BufferAttribute(P, 3)); petalGeo.setAttribute("corner", new Float32BufferAttribute(C, 2)); petalGeo.setAttribute("own", new Float32BufferAttribute(K, 1));
  const gust = { value: 0 };
  const petals = new Mesh(petalGeo, new ShaderMaterial({ side: DoubleSide, uniforms: { ...airUniforms(air), uGust: gust },
    vertexShader: "attribute vec2 corner; attribute float own; uniform float uTime, uGust; varying vec3 vWorld; varying float vL; varying float vK; void main() { float life = 9.0 + position.y * 7.0, a = fract(uTime / life + position.x + own), t = a * life; float most = step(own, 0.34 + uGust); vec3 p = vec3(0.7 + position.z * 3.6, 3.75 - t * 0.44, 0.16 + position.x * 0.7); p.x += 0.22 * sin(t * 1.1 + own * 40.0) + t * 0.05; p.z += 0.14 * cos(t * 1.4 + own * 30.0); float floor_ = abs(p.x - 1.9) < 1.25 && p.z < 0.62 ? 0.345 : 0.012; float down = step(p.y, floor_); p.y = max(p.y, floor_); float g = (1.0 - down) * t * 2.2 + own * 20.0; vec3 u = vec3(cos(g), 0.35 * sin(g * 1.3) * (1.0 - down), sin(g)), v = normalize(cross(u, vec3(0.2, 1.0 - 0.7 * (1.0 - down), 0.4 * sin(g)))); float s = 0.017 * most * smoothstep(0.0, 0.03, a) * smoothstep(1.0, 0.93, a); vWorld = p + (u * corner.x + v * corner.y) * s; vL = 0.65 + 0.35 * abs(cross(u, v).y); vK = own; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }",
    fragmentShader: `varying vec3 vWorld; varying float vL; varying float vK; ${AIR_GLSL} void main() { gl_FragColor = vec4(throughAir(mix(vec3(0.75, 0.15, 0.075), vec3(1.0, 0.36, 0.22), fract(vK * 9.0)) * vL, vWorld), 1.0); }` }));
  petals.frustumCulled = false;
  outside.add(petals);
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new Float32BufferAttribute(Array.from({ length: DUST * 3 }, () => rnd()), 3));
  const size = { value: 900 };
  const dust = new Points(dustGeo, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uSize: size }, vertexShader: "uniform float uTime, uSize; varying float vA; void main() { vec3 p = vec3(-0.5 + position.x * 4.8, 0.4 + fract(position.y + uTime * 0.006 * (position.z - 0.5)) * 3.0, -0.4 - position.z * 11.0); p.xz += 0.12 * vec2(sin(uTime * 0.2 + position.y * 40.0), cos(uTime * 0.17 + position.x * 50.0)); vec4 v = viewMatrix * vec4(p, 1.0); vA = (0.3 + 0.7 * position.x) * smoothstep(0.2, 1.0, -v.z); gl_PointSize = clamp(uSize * 0.008 / -v.z, 1.0, 7.0); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * exp(-r * r * 4.0) * vA * 0.32 * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  dust.frustumCulled = false;
  inside.add(dust);

  const look = createLook();
  look.shaftColour.setRGB(1, 0.84, 0.6);
  look.tint.setRGB(1, 0.99, 0.965);
  look.veilColour.setRGB(0.83, 0.755, 0.64);
  const finish = createFinish(renderer, air, look, { steps: tier === 2 ? 12 : 0, reach: 9, detail: 0.85, bloom: true, knee: 1.15, light: sun, density: "float density(vec3 p) { return step(p.z, -0.05) * smoothstep(-5.0, -3.0, p.z) * smoothstep(3.6, 3.0, p.y); }" });

  // ---- what answers ----
  const buildThing: Thing = { at: TABLE.clone().add(new Vector3(0.08, 0.95, 0)), r: 0.3, hover: 0, on: () => stop > 6.3, act: () => (built = 0) };
  const hostThing: Thing = { at: new Vector3(TABLE.x + 0.95, 1.8, TABLE.z - 0.95), r: 0.4, hover: 0, on: () => stop > 6.3, act: () => host?.play("wave") };
  let stop = 0, wide = 0.08, filled = 0, looked = -1, knock = -1, sent = false, nodded = false, gustOn = 0, rattle = 0;
  const LAST = FROM.length - 1, curveOf = (p: [number, number, number][]) => new CatmullRomCurve3(p.map((q) => new Vector3(...q)), false, "centripetal");
  const from = curveOf(FROM), to = curveOf(AT), eye = new Vector3(), aim = new Vector3(), meet = new Vector3();
  const onSent = () => { sent = true; meghal.play("wave"); };
  window.addEventListener("cn:contact-sent", onSent);
  const doorThing: Thing = { at: new Vector3(DOOR, 1.7, 0), r: 0.75, hover: 0, on: () => stop < 1.7, act: () => (knock = 0) };
  const manThing: Thing = { at: new Vector3(2.92, 1.5, 0.36), r: 0.42, hover: 0, on: () => stop < 1.6, act: () => meghal.play("nod") };
  const roseThing: Thing = { at: new Vector3(1.2, 3.75, 0.1), r: 0.7, hover: 0, on: () => stop < 1.6, act: () => (gustOn = 1) };
  const roseThing2: Thing = { at: new Vector3(3.6, 3.7, 0.1), r: 0.7, hover: 0, on: () => stop < 1.6, act: () => (gustOn = 1) };

  return {
    scene,
    camera,
    finish,
    things: [manThing, doorThing, roseThing, roseThing2, buildThing, hostThing],
    keys: { arrival: 0, form: [0.9, 1.2], talk: [2.95, 3.03], ask: [3.95, 4.05], leave: [6.1, 7] },
    frame(f) {
      const s = clamp(f.at, 0, LAST), portrait = clamp((1.05 - f.aspect) / 0.3), dt = Math.min(f.dt, 0.05), T = f.time;
      air.time.value = T;
      stop = s;
      from.getPoint(s / LAST, eye);
      to.getPoint(s / LAST, aim);
      const within = smooth(1.75, 2.3, s);
      if (portrait > 0) {
        // Upright: stand square to the door, a little nearer the middle of things.
        const k = portrait * (1 - within);
        eye.x = mix(eye.x, 2.15, k);
        aim.x = mix(aim.x, 2.15, k);
        eye.z = mix(eye.z, eye.z + 1.1, k);
      }
      // At the table an upright screen steps to the right, so the chairs and the host are all in it.
      const end = portrait * smooth(6.2, 7, s);
      eye.x += end * 0.5;
      eye.z += end * 0.5;
      let l = 0, all = 0;
      for (const b of f.beats) {
        if (b.side === "left") l = Math.max(l, b.weight);
        if (b.side === "wide") all = Math.max(all, b.weight);
      }
      eye.x += f.px * 0.16;
      eye.y -= f.py * 0.05;
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.rotateX(-portrait * mix(0.2, 0.16, within));
      const fov = mix(mix(40, 52, within), 58, portrait);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      if (f.wide) {
        // Words are on the wall: it only has to be a quiet piece of wall.
        air.bank.value.set(Math.max(l * mix(0.86, 0.84, within), all * 0.62), 0, all * 0.3, 0);
        air.bankColour.value.setRGB(mix(0.84, 0.74, within), mix(0.70, 0.62, within), mix(0.52, 0.455, within));
        air.bankAt.value.x = mix(1, 0.6, within);
        air.bankAt.value.y = mix(3, 2.4, within);
        const near = smooth(0.2, 0.8, s);
        air.bankEdge.value.set(mix(mix(0.36, 0.5, near), 0.42, within), mix(mix(0.56, 0.63, near), 0.7, within));
        look.veil.set(0, 0, 0, 0);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        const own = f.beats.reduce((m, b) => (b.name === "arrival" ? Math.max(m, b.weight) : m), 0);
        look.veil.set(own * (1 - portrait) * 0.95, 0, own * portrait * 0.97, 0);
      }
      look.exposure = mix(1.0, 1.12, within) + 0.6 * smooth(4.8, 5.8, s) * (1 - 0.25 * smooth(6.2, 6.9, s));
      look.shafts = tier === 2 ? 0.05 * smooth(1.3, 2, s) * (1 - smooth(3.1, 4, s)) : 0;
      look.bloom = mix(0.16, 0.32, within);
      look.saturation = 1.06;
      look.contrast = 0.2;
      look.vignette = 0.16;
      if (f.probe) return;
      size.value = renderer.domElement.height;

      // ---- the door listens to the form ----
      const form = f.beats.find((b) => b.name === "form")?.el;
      if (form && T - looked > 0.2) {
        looked = T;
        const need = form.querySelectorAll<HTMLInputElement>("input[required],textarea[required]");
        if (need.length) filled = Array.from(need).filter((q) => q.value.trim()).length / need.length;
      }
      const want = Math.max(0.07 + 0.09 * doorThing.hover + 0.07 * smooth(0.4, 1, s) + filled * 0.42 + (sent ? 0.45 : 0), smooth(1.2, 1.85, s));
      wide += (Math.min(1, want) - wide) * (1 - Math.exp(-dt * 2.1));
      if (knock >= 0) {
        knock += dt;
        if (knock > 1.5) knock = -1;
      }
      // Three knocks, each lifting the ring and letting it fall.
      const beat = knock >= 0 && knock < 0.96 ? (knock % 0.32) / 0.32 : 0, lift = beat ? Math.sin(Math.min(1, beat * 1.35) * Math.PI) : 0;
      ring.rotation.x = -0.75 * lift - 0.12 * doorThing.hover;
      rattle = knock >= 0 && knock < 1.0 ? 0.012 * Math.exp(-(beat || 1) * 9) : 0;
      open.value = wide;
      right.rotation.y = -(wide * 1.52 + rattle);
      left.rotation.y = smooth(0.32, 1, wide) * 1.5;
      glad.value += ((sent || (knock > 0.9 && knock < 1.5) ? 1 : 0.15 + filled * 0.6) - glad.value) * Math.min(1, dt * 1.8);
      gustOn = Math.max(0, gustOn - dt * 0.12);
      gust.value = Math.max(gustOn, 0.3 * Math.max(roseThing.hover, roseThing2.hover));
      wind.value = 1 + 1.6 * Math.max(roseThing.hover, roseThing2.hover, gustOn);
      if (!nodded && wide > 0.12 && T > 2.5) {
        nodded = true;
        meghal.play("nod");
      }
      meet.copy(eye).setX(eye.x + f.px * 1.2);
      if (stop < 2.1) meghal.update(T, dt, meet);

      // ---- the garden ----
      const out = smooth(5.6, 6.4, s), near = smooth(6.25, 6.98, s);
      picnic.visible = strung.visible = s > 3.4;
      built += (near - built) * Math.min(1, dt * 1.6);
      raise(built);
      sticks.instanceMatrix.needsUpdate = true;
      const lamp = smooth(0.9, 1, built);
      (lantern.material as MeshBasicMaterial).color.setRGB(0.2 + 5 * lamp, 0.14 + 3 * lamp, 0.08 + 1.3 * lamp);
      if (strung.visible) {
        for (let i = 0; i < 22; i++) { const on = smooth(i / 30, i / 30 + 0.2, near) * (0.85 + 0.15 * Math.sin(T * 2 + i * 1.7)); bulbs.setColorAt(i, glow.setRGB(0.8 + 4.2 * on, 0.62 + 2.4 * on, 0.4 + 0.9 * on)); }
        if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
      }
      if (hostMan) hostMan.visible = s > 3.4;
      if (host && s > 5) {
        host.update(T, dt, meet);
        if (!greeted && near > 0.25) { greeted = true; host.play("wave"); }
        if (s < 5.2) greeted = false;
      }
      gust.value = Math.max(gust.value, out * 0.4);

      // The bough moves in the wind, so its shade does.
      bough.rotation.set(0.03 * Math.sin(T * 0.7), 0.02 * Math.sin(T * 0.45), 0.045 * Math.sin(T * 0.55) + 0.02 * Math.sin(T * 1.7));
      bough.position.y += Math.sin(T * 0.9) * 0.0008;
      outside.visible = s < 2.6;
      man.visible = bough.visible = s < 2.2;
      left.visible = right.visible = s < 3.2;
      inside.visible = s > 0.4 || wide > 0.02;
      sun.castShadow = s < 3.4;
      if (s > 1.35) mirror.render(scene, camera, tiles);
    },
    dispose: () => {
      window.removeEventListener("cn:contact-sent", onSent);
      mirror.dispose();
    },
  };
}

