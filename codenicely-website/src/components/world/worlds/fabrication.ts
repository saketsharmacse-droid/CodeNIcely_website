/**
 * "Piece mark by piece mark" (/industries/metal-fabrication).
 *
 * One beam, from the rack to its place in the frame. The camera belongs to the
 * beam and the shop moves past: the empty level in the rack, the offcuts nobody
 * recorded, the whiteboard nobody trusts; then the lamps come on down the hall
 * and it is cut, drilled, welded, primed and raised. The words stand at the size
 * of shop lettering in the dark half of every picture, and at the end they are on
 * the panels of the finished frame.
 *
 * The shop is at work: a forklift goes up and down the far aisle, sparrows sit in
 * the crane and leave by the big door. Touch the beam and it rings, the saw and
 * it cuts, the welder and the arc flares, the hook and it swings.
 *
 * The timeline counts stops: 0 rack, 1 gap, 2 offcuts, 3 whiteboard, 4 lamps,
 * 5 cut, 6 drill, 7 weld, 8 lift, 9 frame, 10 close. Built and lit by
 * tools/worlds/fabrication.py: light is baked in four layers and mixed here.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineSegments,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir } from "../air";
import { createBirds } from "../birds";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL } from "../mirror";
import { SKY_GLSL } from "../sky";
import { curve, type Thing, type World, type WorldKit } from "../runtime";

type Place = { c: [number, number, number]; yaw: number; w: number; h: number };
type Layout = { places: Record<string, Place>; gain: { shell: number[]; props: number[]; yard: number[] } };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const DOOR_X = 54, ROLL = 0.95, WELD = 38, DRILL = 29;

/** Camera stops: where it stands and what it looks at. Wide screens frame the words, tall ones frame the work. */
type Stop = [number, number, number, number, number, number, number];
const WIDE: Stop[] = [
  [0, -1.5, 1.75, 4.7, 0.9, 2.05, -4],
  [1, 5.2, 2.0, 2.35, 5.2, 2.02, -3],
  [2, 9.6, 1.95, 1.2, 10.5, 1.55, -4.6],
  [3, 17.5, 1.95, 1.7, 17.1, 1.75, -4.4],
  [4, 15.4, 2.5, 4.2, 23.9, 2.75, -2.4],
  [5, 18.9, 1.7, 5.0, 19.9, 2.3, -0.6],
  [6, 32.9, 1.7, 5.4, 31.5, 2.2, -0.4],
  [7, 35.4, 1.6, 4.4, 36.0, 1.95, -0.6],
  [8, 47.9, 1.9, 5.9, 48.7, 2.75, -1],
  [8.5, 50.6, 2.5, 1.7, 60, 3.4, 0],
  [9, 54.6, 3.6, 0, 69, 4.4, 0],
  [10, 57.2, 1.7, 5.6, 69, 6.1, -12.4],
];
const TALL: Stop[] = [
  [0, 0.4, 1.7, 4.8, 3.4, 0.3, -4],
  [1, 4.2, 2.0, 3.5, 5.0, 1.6, -3],
  [2, 11.5, 2.2, 1.7, 11.95, 1.35, -3.8],
  [3, 16.4, 2.0, 2.6, 17.0, 1.7, -4.4],
  [4, 15.6, 2.4, 1.6, 26, 3.2, -0.6],
  [5, 18.6, 2.15, 3.9, 21.3, 1.25, 0],
  [6, 33.6, 2.1, 3.3, 30.6, 1.25, -0.2],
  [7, 37.5, 1.75, 3.1, 38.1, 1.35, -0.6],
  [8, 43.4, 1.9, 4.4, 46.4, 2.9, -0.4],
  [8.5, 50.2, 2.5, 1.2, 60, 3.6, 0],
  [9, 55, 3.0, -1.5, 69, 5.2, 1.6],
  [10, 55.5, 2.2, 3.4, 69, 3.2, 0.4],
];
const path = (s: Stop[]) => [1, 2, 3, 4, 5, 6].map((k) => curve(s.map((q) => [q[0] * 100, q[k]])));

/** What stock materials don't know: the baked layers, and lamps that come on row by row. */
const LIGHT = /* glsl */ `
uniform vec4 uGain, uLit; uniform float uDoor;
const vec3 LAMP = vec3(1.0, 0.92, 0.80), ARC = vec3(0.66, 0.83, 1.0), DAWN = vec3(1.0, 0.70, 0.47);
float lampsOn(float x) { return smoothstep(uLit.x, uLit.x - 6.0, x); }
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const BAKED = /* glsl */ `
{ vec3 a = texture2D(tNight, vUv2).rgb, m = texture2D(tMix, vUv2).rgb; a *= a; m *= m;
  vec3 L = a * uGain.x * (1.0 - 0.45 * uLit.x / 80.0) + m.r * uGain.y * LAMP * lampsOn(vWorld.x) + m.g * uGain.z * ARC * uLit.y + m.b * uGain.w * DAWN * uLit.z;
  reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = L * diffuseColor.rgb * (1.0 - metalnessFactor);
  reflectedLight.indirectSpecular *= min(dot(L, vec3(0.45)), 1.6); }
`;
const LOOSE = /* glsl */ `
{ vec3 n = inverseTransformDirection(normal, viewMatrix); vec3 w = vec3(${WELD}.0, 1.22, 0.16) - vWorld; float r2 = dot(w, w) + 0.04;
  vec3 q = vec3(0.3, 1.5, -0.9) - vWorld; float k = dot(q, q); float in_ = 1.0 - smoothstep(${DOOR_X - 2}.0, ${DOOR_X + 1}.0, vWorld.x);
  vec3 L = vec3(0.016, 0.030, 0.045) * in_ + vec3(1.0, 0.72, 0.42) * 7.0 * max(dot(n, q) / sqrt(k), 0.0) / (k + 2.0) * in_;
  L += LAMP * (0.27 + 0.27 * n.y + 0.1 * abs(n.z)) * lampsOn(vWorld.x) * in_; L += ARC * uLit.y * 0.9 * max(dot(n, w) / sqrt(r2), 0.0) / r2;
  L += DAWN * uLit.z * mix(max(n.x, 0.0) * smoothstep(38.0, 54.0, vWorld.x) * 0.9, 1.1 + 0.25 * n.y + 2.2 * max(dot(n, uAirSun), 0.0), 1.0 - in_);
  reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = L * diffuseColor.rgb * (1.0 - metalnessFactor); reflectedLight.indirectSpecular *= min(dot(L, vec3(0.6)), 1.5); }
`;
/** The floor's shine: a reflected ray looked up against the lamps, the arc and the open door. */
const SHINE = /* glsl */ `
{ vec3 v = normalize(vWorld - cameraPosition), n = normalize(vec3((texture2D(tFine, vWorld.xz * 0.45).xy - 0.5) * 0.16, 1.0).xzy), r = reflect(v, n); float f = 0.035 + 0.6 * pow(1.0 - max(-dot(v, n), 0.0), 5.0);
  float wear = texture2D(tFloor, vWorld.xz * 0.11 + 0.3).r; f *= smoothstep(0.12, 0.42, wear) * 1.5; vec3 g = vec3(0.0);
  float t = 6.97 / max(r.y, 0.02); vec3 h = vWorld + r * t; float i = clamp(floor((h.x + 7.0) / 4.8333 + 0.5), 0.0, 12.0), x = i * 4.8333 - 7.0; vec2 d = vec2(h.x - x, abs(h.z) - 4.4); float w = 0.16 + t * 0.045;
  g += LAMP * 11.0 * lampsOn(x) * exp(-dot(d, d) / (w * w)) * 0.09 / (w * w);
  float td = (${DOOR_X}.0 - vWorld.x) / max(r.x, 0.02); vec3 e = vWorld + r * td; float s = 0.25 + td * 0.05; g += DAWN * 2.4 * uLit.z * smoothstep(-s, s, uDoor - e.y) * smoothstep(-s, s, 4.2 - abs(e.z)) * step(vWorld.x, ${DOOR_X}.0);
  vec3 a = vec3(${WELD}.0, 1.2, 0.15) - vWorld; float c = max(dot(normalize(a), r), 0.0); g += ARC * uLit.y * 34.0 * pow(c, 220.0) / dot(a, a);
  reflectedLight.indirectSpecular = g * f; }
`;

/** The same floor as a real mirror: the shop drawn from beneath it, blurred where the concrete is worn, sharp where it is wet. */
const POLISH = /* glsl */ `
{ vec3 v = normalize(vWorld - cameraPosition); vec2 b = texture2D(tFine, vWorld.xz * 0.45).xy - 0.5; float f = 0.045 + 0.7 * pow(1.0 - max(-v.y, 0.0), 5.0);
  float wear = texture2D(tFloor, vWorld.xz * 0.11 + 0.3).r, wet = WET;
  vec3 g = mirrored(vec3(vWorld.x, 0.0, vWorld.z), b * mix(0.05, 0.006, wet), mix(3.2 - 1.6 * smoothstep(0.12, 0.42, wear), 0.4, wet)).rgb;
  reflectedLight.indirectDiffuse *= 1.0 - 0.55 * wet; reflectedLight.indirectSpecular = g * f * mix(0.35 + 1.4 * smoothstep(0.10, 0.42, wear), 4.2, wet); }
`;

type Kind = { c: number; r?: number; m?: number; map?: string; s?: number; n?: string; ns?: number; colour?: string; double?: boolean };
/** Paint, steel, rubber. Colours stay within the site's palette. */
const KINDS: Record<string, Kind> = {
  wall: { c: 0x46504c, r: 0.7, n: "sheet_n", s: 0.55, ns: 1.1, map: "wear" },
  roof: { c: 0x454946, r: 0.8, n: "sheet_n", s: 0.55, ns: 0.8 },
  conc: { c: 0x8f8a81, r: 0.9, map: "concrete", s: 0.4 },
  colm: { c: 0x2f5a4e, r: 0.55, map: "wear", s: 0.7 },
  mull: { c: 0x2a2826, r: 0.7 },
  galv: { c: 0x9b9a95, r: 0.42, m: 0.55, map: "wear", s: 0.9 },
  crane: { c: 0xb78a35, r: 0.5, map: "wear", s: 0.8 },
  mach: { c: 0x484541, r: 0.5, m: 0.2, map: "wear", s: 0.8 },
  macp: { c: 0xcfc5b2, r: 0.45, map: "wear", s: 0.6 },
  raw: { c: 0xffffff, r: 0.5, m: 0.35, map: "rust", s: 0.6 },
  rub: { c: 0x1a1918, r: 0.75 },
  wood: { c: 0xa88458, r: 0.85, map: "concrete", s: 0.9 },
  chalk: { c: 0x232a27, r: 0.9, map: "concrete", s: 0.35 },
  white: { c: 0xe6e2d8, r: 0.35 },
  enamel: { c: 0x1b1714, r: 0.4 },
  leather: { c: 0x6a4a33, r: 0.8, map: "concrete", s: 1.7 },
  mask: { c: 0x24211e, r: 0.35 },
  visor: { c: 0x06100b, r: 0.08 },
  line: { c: 0xb78a35, r: 0.7, map: "concrete", s: 0.8 },
  steelg: { c: 0x918c84, r: 0.6, map: "wear", s: 0.7 },
  panel: { c: 0xf0eadf, r: 0.6 },
};

export async function fabrication(kit: WorldKit): Promise<World> {
  const { tier, renderer } = kit;
  const [shop, parts, plan] = await Promise.all([kit.meshes("shop"), kit.meshes("parts"), kit.json<Layout>("layout")]);
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1.6, 0.12, 400);

  // ---- air and light ----
  /** x: how far down the hall the lamps are on, y: the arc, z: daylight */
  const lit = { value: new Vector4(-12, 0, 0, 0) }, door = { value: 0 }, coat = { value: -4 };
  const air = createAir();
  air.sun.value.set(1, 0.17, 0.32).normalize();
  air.focus.value = 3;
  air.bankColour.value.setRGB(0.0045, 0.0062, 0.0068);
  air.extra = { uLit: lit, uDoor: door };

  // ---- materials ----
  const maps = new Map<string, Texture>();
  const map = (n: string, data = false) => maps.get(n) ?? maps.set(n, kit.map(n, { data, anisotropy: tier === 2 ? 8 : 2 })).get(n)!;
  const bakes = {
    shell: { tNight: { value: kit.map("shell_night", { data: true, clamp: true }) }, tMix: { value: kit.map("shell_mix", { data: true, clamp: true }) }, uGain: { value: new Vector4(...(plan.gain.shell as [number, number, number, number])) } },
    props: { tNight: { value: kit.map("props_night", { data: true, clamp: true }) }, tMix: { value: kit.map("props_mix", { data: true, clamp: true }) }, uGain: { value: new Vector4(...(plan.gain.props as [number, number, number, number])) } },
    yard: { tNight: { value: kit.map("yard_dawn", { data: true, clamp: true }) }, uGain: { value: new Vector4(plan.gain.yard[0]) } },
  };
  const made = new Map<string, Material>();
  const material = (kind: string, group: "shell" | "props" | "yard" | "loose"): Material => {
    const id = `${group}:${kind}`;
    const had = made.get(id);
    if (had) return had;
    const scan = kind.startsWith("s_");
    const k: Kind = KINDS[kind] ?? { c: 0xffffff, r: 0.55, map: scan ? kind : undefined, s: 1 };
    const m = new MeshStandardMaterial({ color: k.c, roughness: k.r ?? 0.6, metalness: k.m ?? 0, side: k.double ? DoubleSide : 0 });
    if (k.map) m.map = map(k.map);
    if (k.n) {
      m.normalMap = map(k.n, true);
      m.normalScale = new Vector2(k.ns ?? 1, k.ns ?? 1);
    }
    let colour = "";
    if (kind === "raw") colour = `{ float a = n3(vec3(vWorld.x * 0.25, vWorld.yz * 7.0)), b = n3(vWorld * vec3(1.3, 9.0, 9.0)); vec3 rust = diffuseColor.rgb; float l = dot(rust, vec3(0.4)); diffuseColor.rgb = mix(vec3(0.055, 0.060, 0.068) + l * 0.45, mix(vec3(l), rust, 0.62) * 0.8, smoothstep(0.50, 0.86, a * 0.65 + b * 0.45)); }\n`;
    else if (k.map === "wear") colour = `{ float w = diffuseColor.r / max(diffuse.r, 0.01); diffuseColor.rgb = diffuse * (0.62 + w * 3.4) * (0.86 + 0.24 * n3(vWorld * 1.7)); }\n`;
    else if (k.map === "concrete") colour = `{ float w = diffuseColor.r / max(diffuse.r, 0.01); diffuseColor.rgb = diffuse * (0.35 + w * 5.2) * (0.8 + 0.35 * n3(vWorld * 2.3)); }\n`;
    // Kinds that differ only in numbers share one shader.
    const type = kind === "raw" ? "raw" : scan ? "scan" : (k.map ?? "plain");
    const out = inAir(m, air, {
      key: `${group}:${type}:${k.n ? 1 : 0}`,
      vert: "attribute vec2 uv1;\nvarying vec2 vUv2;\nuniform float uScale;\n",
      move: `vUv2 = uv1;${k.map ? " vMapUv = uv * uScale;" : ""}${k.n ? " vNormalMapUv = uv * uScale;" : ""}`,
      frag: `varying vec2 vUv2; uniform sampler2D tNight, tMix;\n${LIGHT}`,
      colour,
      light:
        group === "loose"
          ? LOOSE
          : group === "yard"
            ? "{ vec3 a = texture2D(tNight, vUv2).rgb; vec3 L = a * a * uGain.x * uLit.z; reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = L * diffuseColor.rgb * (1.0 - metalnessFactor); reflectedLight.indirectSpecular *= dot(L, vec3(0.5)); }\n"
            : BAKED,
      uniforms: { uScale: { value: scan ? 1 : (k.s ?? 1) }, uLit: lit, uDoor: door, ...(group === "loose" ? { uGain: { value: new Vector4() } } : bakes[group]) },
    });
    made.set(id, out);
    return out;
  };
  // The floor and the wet yard outside reflect the scene itself; small devices keep the worked-out lamps.
  const mirror = tier === 2 ? createMirror(renderer, { y: 0, scale: 0.34, all: true }) : null;
  const glass = mirror?.uniforms ?? {}, look_ = mirror ? MIRROR_GLSL : "";
  const fine = map("concrete_n", true), floorMap = map("concrete");
  const floor = inAir(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, map: floorMap }), air, {
    key: "floor",
    vert: "attribute vec2 uv1;\nvarying vec2 vUv2;\n",
    move: "vUv2 = uv1; vMapUv = uv * 0.33;",
    frag: `varying vec2 vUv2; uniform sampler2D tNight, tMix, tFine, tFloor;\n${LIGHT}${look_}`,
    colour: "{ float w = diffuseColor.r, big = texture2D(tFloor, vWorld.xz * 0.07).r; float seam = min(abs(fract(vWorld.x / 6.0) - 0.5), abs(fract(vWorld.z / 6.0 + 0.5) - 0.5)) * 6.0; diffuseColor.rgb = vec3(1.0, 0.97, 0.92) * (0.05 + w * 1.35) * (0.45 + big * 6.0) * (0.55 + 0.45 * smoothstep(0.0, 0.03, seam)); }\n",
    light: BAKED + (mirror ? POLISH.replace("WET", "smoothstep(0.52, 0.64, n3(vec3(vWorld.xz * 0.45, 2.0)) * 0.75 + n3(vec3(vWorld.xz * 1.7, 5.0)) * 0.25)") : SHINE),
    uniforms: { uLit: lit, uDoor: door, tFine: { value: fine }, tFloor: { value: floorMap }, ...bakes.shell, ...glass },
  });
  const slab = inAir(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, map: floorMap }), air, {
    key: "slab",
    vert: "attribute vec2 uv1;\nvarying vec2 vUv2;\n",
    move: "vUv2 = uv1; vMapUv = uv * 0.2;",
    frag: `varying vec2 vUv2; uniform sampler2D tNight, tFloor, tFine;\n${LIGHT}${look_}`,
    colour: "{ float big = texture2D(tFloor, vWorld.xz * 0.04).r; diffuseColor.rgb = vec3(1.0, 0.95, 0.88) * (0.12 + diffuseColor.r * 1.3) * (0.4 + big * 6.0); }\n",
    light: "{ vec3 a = texture2D(tNight, vUv2).rgb; reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = a * a * uGain.x * uLit.z * diffuseColor.rgb; reflectedLight.indirectSpecular *= 0.0; }\n" + (mirror ? POLISH.replace("WET", "smoothstep(0.50, 0.62, n3(vec3(vWorld.xz * 0.24, 7.0)) * 0.7 + n3(vec3(vWorld.xz * 0.9, 3.0)) * 0.3) * uLit.z") : ""),
    uniforms: { uLit: lit, uDoor: door, tFloor: { value: floorMap }, tFine: { value: fine }, ...bakes.yard, ...glass },
  });
  const glowing = (frag: string, uniforms: Record<string, { value: unknown }> = {}) =>
    new ShaderMaterial({
      side: DoubleSide,
      uniforms: { ...airUniforms(air), ...uniforms },
      vertexShader: "attribute vec2 uv1; varying vec2 vUv, vUv2; varying vec3 vWorld; void main() { vUv = uv; vUv2 = uv1; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec2 vUv, vUv2; varying vec3 vWorld; ${AIR_GLSL} ${LIGHT} ${frag}`,
    });
  const own: Record<string, Material> = {
    bulb: glowing("void main() { gl_FragColor = vec4(vec3(1.0, 0.88, 0.70) * 5.0, 1.0); }"),
    floor,
    slab,
    bay: glowing("void main() { float r = floor((vWorld.x + 9.4) / 4.8333) * 4.8333 - 7.0; gl_FragColor = vec4(throughAir(mix(vec3(0.02), LAMP * 7.0, smoothstep(0.0, 1.0, (uLit.x - 3.0 - r))), vWorld), 1.0); }"),
    // A screen wakes as the beam reaches its machine: faint grid, a line that keeps sweeping.
    screen: glowing(
      "uniform float uAt; void main() { float on = smoothstep(9.5, 5.0, abs(vWorld.x - uAt)); vec2 g = abs(fract(vUv * 8.0) - 0.5); float l = smoothstep(0.485, 0.5, max(g.x, g.y)); vec3 c = mix(vec3(0.006, 0.008, 0.008), vec3(0.010, 0.026, 0.023) + l * vec3(0.012, 0.030, 0.026), on); c += on * vec3(0.014, 0.030, 0.026) * smoothstep(0.06, 0.0, abs(fract(vUv.y * 0.55 - uTime * 0.11) - 0.5)); gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }",
      { uAt: { value: 0 } },
    ),
    // Weld curtains: orange film with the arc behind it.
    curtain: glowing(
      "uniform sampler2D tMix, tNight; uniform vec4 uGain; void main() { vec3 m = texture2D(tMix, vUv2).rgb; m *= m; float fold = 0.65 + 0.35 * sin(vWorld.x * 21.0 + 0.6); vec3 c = vec3(0.85, 0.16, 0.035) * (0.012 + m.r * uGain.y * lampsOn(vWorld.x) * 0.9 + m.g * uGain.z * uLit.y * 0.9) * fold; gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }".replace("uniform vec4 uGain;", ""),
      bakes.props,
    ),
  };
  for (const [g, name] of [["shell", "shell"], ["props", "props"], ["yard", "yard"]] as const)
    for (const p of shop.get(name) ?? []) scene.add(Object.assign(new Mesh(p.geometry, own[p.material] ?? material(p.material, g)), { name: p.material }));

  const floorMesh = scene.getObjectByName("floor")!, slabMesh = scene.getObjectByName("slab")!;

  // ---- the beam ----
  const steel = inAir(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.45, map: map("rust") }), air, {
    key: "beam",
    vert: "varying float vAlong;\n",
    move: "vMapUv = uv * 0.6; vAlong = position.x;",
    frag: `varying float vAlong; uniform float uCoat;\n${LIGHT}`,
    colour: "{ vec3 rust = diffuseColor.rgb; float l = dot(rust, vec3(0.4)), a = n3(vec3(vAlong * 1.4, vMapUv * 9.0)); vec3 bare = mix(vec3(0.10, 0.105, 0.115) + l * 0.5, mix(vec3(l), rust, 0.55) * 0.8, smoothstep(0.6, 0.95, a) * 0.42); float wetEdge = uCoat + 0.12 * n3(vWorld * 14.0); diffuseColor.rgb = mix(bare, vec3(0.62, 0.105, 0.028) * (0.85 + 0.2 * a), smoothstep(wetEdge + 0.05, wetEdge - 0.05, vAlong)); }\n",
    light: LOOSE,
    uniforms: { uCoat: coat, uLit: lit, uDoor: door, uGain: { value: new Vector4() } },
  });
  const beam = new Group(), drop = new Group(), bow = new Group(), hook = new Group(), bridge = new Group(), trolley = new Group(), cable = new Group(), gate = new Group();
  const spindles = [new Group(), new Group(), new Group()];
  const fill = (g: Group, name: string, m?: Material) => {
    for (const p of parts.get(name) ?? []) g.add(new Mesh(p.geometry, m ?? material(p.material, "loose")));
    scene.add(g);
    return g;
  };
  fill(beam, "beam", steel);
  fill(drop, "drop", steel);
  const cleats = new Group();
  for (const p of parts.get("cleat") ?? []) cleats.add(new Mesh(p.geometry, steel));
  beam.add(cleats);
  // Holes exist only once they have been through the drill.
  const holes = new ShaderMaterial({ vertexShader: "varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec3 vWorld; uniform float uAll; void main() { if (uAll < 0.5 && vWorld.x < ${DRILL}.0) discard; gl_FragColor = vec4(0.004, 0.004, 0.004, 1.0); }`, uniforms: { uAll: { value: 0 } } });
  for (const p of parts.get("holes") ?? []) beam.add(new Mesh(p.geometry, holes));
  fill(bow, "bow");
  spindles.forEach((g) => fill(g, "spindle"));
  fill(hook, "hook");
  fill(bridge, "bridge");
  fill(trolley, "trolley");
  fill(cable, "cable");
  fill(gate, "door");
  const truck = fill(new Group(), "truck");
  const beacon = new Mesh(new SphereGeometry(0.055, 12, 8), new MeshBasicMaterial({ color: 0x000000 }));
  beacon.position.set(-0.62, 2.23, 0.3);
  truck.add(beacon);
  // Sparrows: along the crane's runway until the door goes up.
  const flock = createBirds(air, { count: tier === 2 ? 9 : 5, size: 0.3, back: 0x4a3a2a, breast: 0xb7a890, light: LOOSE, frag: LIGHT, uniforms: { uLit: lit, uDoor: door, uGain: { value: new Vector4() } } });
  scene.add(flock.mesh);
  const perch = flock.birds.map((_, i) => new Vector3(41.2 + i * 0.62 + (i % 3) * 0.2, 6.33, -8.12));
  flock.birds.forEach((b, i) => b.put(perch[i], -1.2));
  let roost = 0; // 0 indoors, 1 gone out
  // The section size, stencilled on the web.
  const ink = document.createElement("canvas");
  ink.width = 512;
  ink.height = 96;
  const face = getComputedStyle(document.querySelector("[data-world=fabrication]") ?? document.body).getPropertyValue("--font-antonio") || "sans-serif";
  const mark = new CanvasTexture(ink);
  mark.colorSpace = SRGBColorSpace;
  const stencil = () => {
    const c = ink.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 512, 96);
    c.font = `700 84px ${face}`;
    c.fillStyle = "#efe7da";
    c.textBaseline = "middle";
    c.fillText("W12x26", 6, 52);
    mark.needsUpdate = true;
  };
  stencil();
  document.fonts?.load(`700 84px ${face}`).then(stencil, () => {});
  const tag = new Mesh(new PlaneGeometry(1.28, 0.24), new MeshBasicMaterial({ map: mark, transparent: true, color: 0x8a8378, depthWrite: false }));
  tag.position.set(-1.55, 0.155, 0.0065);
  beam.add(tag);

  // ---- arc and sparks ----
  const arc = new Vector3(WELD, 1.2, 0.12);
  const star = new Mesh(new SphereGeometry(0.018, 12, 8), new ShaderMaterial({ uniforms: { uLit: lit }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec4 uLit; void main() { gl_FragColor = vec4(vec3(0.75, 0.88, 1.0) * 55.0 * uLit.y, 1.0); }" }));
  star.position.copy(arc);
  scene.add(star);
  const N = tier === 2 ? 340 : 140, sp: number[] = [], sd: number[] = [];
  for (let i = 0; i < N; i++) {
    const a = [Math.random(), Math.random(), Math.random()];
    sp.push(...a, ...a);
    sd.push(0, 1);
  }
  const sparkGeo = new BufferGeometry();
  sparkGeo.setAttribute("position", new Float32BufferAttribute(sp, 3));
  sparkGeo.setAttribute("tail", new Float32BufferAttribute(sd, 1));
  const spark = { uFrom: { value: arc.clone() }, uOn: { value: 0 }, uThrow: { value: new Vector3(0, 1, 0.6) } };
  const sparks = new LineSegments(
    sparkGeo,
    new ShaderMaterial({
      uniforms: { uTime: air.time, ...spark },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `attribute float tail; uniform float uTime, uOn; uniform vec3 uFrom, uThrow; varying float vHeat;
        void main() { vec3 s = position; float life = 0.35 + s.x * 0.75, t = fract(uTime / life + s.y * 17.0), u = max(t * life - tail * 0.022, 0.0), a = s.z * 6.2832 + floor(uTime / life + s.y * 17.0) * 2.4, p = 0.5 + s.y * 2.6;
          vec3 v = vec3(cos(a) * 1.3, 0.6 + 1.9 * s.x, sin(a) * 1.0) * p * 0.55 + uThrow * p * 0.5; vec3 q = uFrom + v * u - vec3(0.0, 4.9 * u * u, 0.0);
          q.y = abs(q.y - 0.02) * (q.y < 0.02 ? 0.35 : 1.0) + 0.02; vHeat = (1.0 - t) * step(s.x, uOn) * (1.0 - 0.7 * tail); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
      fragmentShader: "varying float vHeat; void main() { gl_FragColor = vec4(vec3(1.0, 0.46 + 0.3 * vHeat, 0.14 + 0.4 * vHeat * vHeat) * 7.0 * vHeat * vHeat, 1.0); }",
    }),
  );
  sparks.frustumCulled = false;
  scene.add(sparks);

  // ---- the sky the windows and the door open on ----
  const sky = new Mesh(
    new SphereGeometry(320, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { ...airUniforms(air) },
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); }",
      fragmentShader: `varying vec3 vDir; ${AIR_GLSL} ${LIGHT} ${SKY_GLSL} void main() { vec3 d = normalize(vDir); float y = max(d.y, 0.0), s = max(dot(d, uAirSun), 0.0);
        float c = n3(vec3(d.xz / (y + 0.18) * 1.3, 0.0)) * 0.6 + n3(vec3(d.xz / (y + 0.18) * 3.1, 4.0)) * 0.4;
        vec3 night = mix(vec3(0.030, 0.055, 0.085), vec3(0.008, 0.014, 0.026), smoothstep(0.0, 0.6, y)), day = physicalSky(vec3(d.x, max(d.y, 0.015), d.z), uAirSun, 14.0) * 1.8;
        day = mix(day, day * 0.55 + sunlight(uAirSun, 11.0) * (1.5 + 1.2 * pow(s, 3.0)), 0.6 * smoothstep(0.46, 0.8, c) * smoothstep(0.02, 0.2, y));
        gl_FragColor = vec4(mix(night, day, uLit.z), 1.0); }`,
    }),
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky);

  // ---- finish ----
  const look = createLook();
  look.shade = new Color(0.006, 0.009, 0.011);
  // Phones only: the foot of the picture sinks into the dark, or the morning mist, where the words are.
  look.veil.set(0, 0, 0, 0);
  const finish = createFinish(renderer, air, look, {
    steps: tier === 2 ? 14 : 8,
    reach: 26,
    detail: tier === 2 ? 0.8 : 0.85,
    bloom: true,
    knee: 1.15,
    // What hangs in the air: smoke round the arc, and the morning coming in through the door.
    density: `uniform vec4 uLit; uniform float uDoor; float density(vec3 p) { vec3 a = p - vec3(${WELD}.0, 1.35, 0.1); float s = uLit.y * 0.16 / (0.10 + dot(a, a)); vec3 q = p + uAirSun * (${DOOR_X}.0 - p.x) / uAirSun.x; s += step(p.x, ${DOOR_X}.0) * uLit.z * smoothstep(0.15, -0.15, q.y - uDoor) * smoothstep(0.15, -0.15, abs(q.z) - 4.2) * 0.55; return s; }`,
  });

  // ---- surfaces that carry words ----
  const places: World["places"] = {};
  for (const [n, p] of Object.entries(plan.places)) places[n] = { matrix: new Matrix4().makeRotationY(p.yaw).setPosition(...p.c), w: p.w, h: p.h };

  // Steel needs something to reflect: the shop itself, once, with its lamps on.
  await new Promise((r) => setTimeout(r));
  const wide = path(WIDE), tall = path(TALL);
  const home = new Vector3(...plan.places.missing.c);
  const bx = curve([[0, 5.2], [100, 5.2], [200, 11.4], [300, 16.2], [400, 18.4], [490, 19], [520, 19], [560, 25.6], [640, 32.4], [690, 40.55], [735, 40.55], [780, 45], [835, 45], [870, 55], [905, home.x], [1000, home.x]]);
  const eye = new Vector3(), aim = new Vector3();
  let prepared = false, stop = 0, ringing = 0, sawing = 0, flare = 0, push = 0, swingAt = 0, swingV = 0, honk = 0, way = 0;
  const thing = (r: number, a: number, b: number, act?: () => void): Thing => ({ at: new Vector3(), r, hover: 0, on: () => stop > a && stop < b, act });
  const things = {
    beam: thing(0.55, -0.5, 7.35, () => (ringing = 1)),
    saw: thing(0.7, 4.4, 5.6, () => (sawing = 1)),
    welder: thing(0.6, 6.4, 7.5, () => (flare = 1)),
    hook: thing(0.6, 7.4, 8.5, () => (push = 1)),
    truck: thing(1.1, 3.6, 8.4, () => (honk = 1)),
    birds: thing(1.4, 7.2, 8.3, () => flock.birds.forEach((b, i) => !b.flying && b.go(perch[(i * 4 + 1) % perch.length].clone().add(new Vector3(-0.3, 0, 0)), { delay: i * 0.07, bow: 0.9 }))),
  };

  return {
    scene,
    camera,
    finish,
    places,
    things: Object.values(things),
    keys: { mark: 0, gap: [0.95, 1.05], offcuts: [1.96, 2.04], board: [2.97, 3.03], plan: [3.9, 4.1], cut: [4.9, 5.1], drill: [5.9, 6.1], weld: [6.93, 7.08], lift: [7.9, 8.1], frame: [8.97, 9.05], close: 10 },
    frame(f) {
      if (!prepared) {
        prepared = true;
        const keep = lit.value.clone();
        lit.value.set(80, 0, 0, 0);
        const pm = new PMREMGenerator(renderer);
        beam.visible = false;
        const env = pm.fromScene(scene, 0.02, 0.1, 100, { position: new Vector3(26, 2.6, 2.4) });
        beam.visible = true;
        scene.environment = env.texture;
        pm.dispose();
        lit.value.copy(keep);
      }
      const s = clamp(f.at, 0, 10), portrait = f.aspect < 1, c = portrait ? tall : wide, u = s * 100;
      air.time.value = f.time;
      stop = s;
      const fade = (v: number, rate: number) => Math.max(0, v - f.dt * rate);
      ringing = fade(ringing, 0.7);
      sawing = fade(sawing, 0.75);
      flare = fade(flare, 0.8);
      honk = fade(honk, 0.6);

      // ---- light ----
      const day = smooth(7.95, 8.75, s), on = smooth(3.35, 4.15, s);
      const gate_ = smooth(7.85, 8.35, s);
      door.value = gate_ * 6.4;
      const strike = smooth(6.72, 6.8, s) * (1 - smooth(7.24, 7.32, s));
      const flick = 0.72 + 0.28 * Math.sin(f.time * 61) * Math.sin(f.time * 37.3) + 0.2 * Math.sin(f.time * 173);
      const burst = Math.sin(f.time * 1.7) + Math.sin(f.time * 2.9 + 1) > -1.35 ? 1 : 0.06;
      lit.value.set(mix(-12, 80, on), strike * flick * Math.max(burst, flare, things.welder.hover) * (1 + flare * 1.6), day, 0);
      const out = smooth(8.35, 8.8, s);
      air.colour.value.setRGB(mix(mix(0.008, 0.03, on), 0.86, out), mix(mix(0.013, 0.031, on), 0.66, out), mix(mix(0.02, 0.03, on), 0.52, out));
      air.glow.value.setRGB(mix(air.colour.value.r, 1.1, out), mix(air.colour.value.g, 0.78, out), mix(air.colour.value.b, 0.52, out));
      air.body.value.set(mix(0.014, 0.0075, out), 0.05, 0, 3);

      // ---- the beam's progress ----
      const x = bx(u), reach = smooth(0.35, 0.85, s);
      const up = smooth(7.62, 8.3, s), away = smooth(8.55, 9, s), land = smooth(8.86, 9.02, s);
      let y = mix(ROLL + 0.035, ROLL, reach), z = mix(-3.08, 0, reach);
      y = mix(y, 3.78, up);
      y = mix(y, home.y - 0.155 + 1.5, away);
      y = mix(y, home.y - 0.155, land);
      z = mix(z, home.z, away);
      const yaw = away * (Math.PI / 2), swing = up * (1 - land) * 0.012;
      beam.position.set(x, y, z);
      beam.rotation.set(Math.sin(f.time * 0.9) * swing, yaw + Math.sin(f.time * 0.5) * swing * 2 + swingAt * 0.5, Math.sin(f.time * 0.7) * swing);
      // Knocked, steel rings; leant on, it rolls a hand's width.
      beam.position.y += Math.sin(f.time * 88) * ringing * ringing * 0.007;
      beam.position.x += things.beam.hover * 0.05 * (1 - up);
      things.beam.at.set(clamp(camera.position.x + (aim.x - camera.position.x) * 0.9, x - 2.8, x + 2.8), y + 0.155, z);
      (tag.material as MeshBasicMaterial).color.setHex(0x8a8378).multiplyScalar(1 + things.beam.hover * 0.9 + ringing);
      coat.value = mix(-3.4, 3.4, smooth(7.3, 7.62, s));
      cleats.visible = s > 6.45;
      holes.uniforms.uAll.value = s > 6.6 ? 1 : 0;
      tag.visible = s < 7.4;

      const again = Math.sin(Math.PI * clamp(sawing)) * (s > 5.1 || s < 4.75 ? 1 : 0);
      const cutDown = Math.max(smooth(4.72, 5.05, s) * (1 - smooth(5.16, 5.34, s)), again * 0.82, things.saw.hover * 0.12), cutting = Math.max(smooth(4.8, 4.86, s) * (1 - smooth(5.02, 5.06, s)), smooth(0.7, 0.95, again));
      things.saw.at.set(22, 1.9, 0.6);
      things.welder.at.set(WELD + 0.05, 1.45, 0);
      const off = smooth(5.05, 5.5, s);
      drop.visible = s < 5.6;
      drop.position.set(x + 3.404 + off * 0.5, y - off * off * 1.2, z - off * 1.7);
      drop.rotation.set(-off * 1.1, off * 0.5, 0);
      if (s >= 5.2) drop.position.x = 22.4 + off * 0.5;
      bow.position.set(22, mix(1.72, 0.97, cutDown), 0);
      spindles.forEach((g, i) => {
        // One comes down, two come in from the sides, whenever a set of holes is under them.
        const near = [-2.2, -0.9, 0.9, 2.2].reduce((m, h) => Math.max(m, 1 - smooth(0.05, 0.42, Math.abs(x + h - DRILL))), 0) * smooth(5.45, 5.6, s);
        if (i === 0) g.position.set(DRILL, 1.9 - near * 0.42, 0);
        else {
          const k = i === 1 ? 1 : -1;
          g.rotation.x = (k * Math.PI) / 2;
          g.position.set(DRILL, 1.105, k * (0.62 - near * 0.4));
        }
      });

      // ---- crane and door ----
      const inside = s < 8.52, held = smooth(7.45, 7.62, s) * (1 - smooth(9.05, 9.25, s));
      const hy = held > 0 ? mix(5.2, y + 0.33, held) : s > 9 ? 40 : 5.2, hx = s < 7.45 ? mix(47.5, 45, smooth(7.2, 7.45, s)) : x;
      hook.position.set(hx, hy + (s > 9 ? smooth(9.05, 9.6, s) * 12 : 0), z);
      // A shove sets the hook swinging; it takes its time to settle.
      swingV += (-swingAt * 7.5 - swingV * 0.55) * f.dt + push * 0.42;
      push = 0;
      swingAt += swingV * f.dt;
      hook.rotation.set(swingAt * 0.5 + things.hook.hover * 0.02 * Math.sin(f.time * 3), yaw, swingAt);
      things.hook.at.set(hx, hy + 0.7, z);
      // The forklift: out with a bundle, back in reverse, slower when it is being watched.
      way = (way + f.dt * (1 - 0.75 * things.truck.hover) * 0.062) % 2;
      const lane = way < 1 ? way : 2 - way;
      truck.position.set(mix(19.5, 49, lane * lane * (3 - 2 * lane)), 0, -3.95);
      truck.visible = s > 3.3 && s < 8.5;
      things.truck.at.copy(truck.position).setY(1.2);
      const turnLight = (Math.sin(f.time * 7) > 0.2 ? 1 : 0.12) * (1 + honk * 3);
      (beacon.material as MeshBasicMaterial).color.setRGB(6 * turnLight, 2.2 * turnLight, 0.3 * turnLight);
      // The door goes up and the sparrows take their chance.
      const leave = s > 8.12 ? 1 : 0;
      if (leave !== roost) {
        roost = leave;
        flock.birds.forEach((b, i) => {
          if (leave) b.go(new Vector3(92 + i * 3, 13 + (i % 4) * 2.2, -9 + i * 2.6), { delay: i * 0.16, speed: 8.5, bow: -1.6 });
          else b.put(perch[i], -1.2);
        });
      }
      flock.mesh.visible = s > 6.9 && s < 9.4;
      if (flock.mesh.visible) flock.update(f.dt, f.time);
      things.birds.at.copy(perch[Math.floor(perch.length / 2)]);
      bridge.position.set(hx, 6.36, 0);
      trolley.position.set(hx, 6.98, z);
      bridge.visible = trolley.visible = inside;
      cable.position.set(hx, hook.position.y + 1.1, z);
      cable.scale.y = inside ? Math.max(0.1, 7.9 - hook.position.y - 1.1) : 40;
      gate.position.set(DOOR_X - 0.12, gate_ * 6.45, 0);
      gate.visible = gate_ < 0.995;
      (own.screen as ShaderMaterial).uniforms.uAt.value = s > 4.3 ? beam.position.x : -99;

      // ---- sparks: from the saw's cut, then from the arc ----
      const weldOn = lit.value.y > 0.2 ? strike : 0;
      spark.uOn.value = Math.max(weldOn, cutting * 0.45);
      if (cutting > 0) spark.uFrom.value.set(22, bow.position.y + 0.05, 0.1);
      else spark.uFrom.value.copy(arc);
      spark.uThrow.value.set(cutting > 0 ? 0.4 : 0.1, 0.4, cutting > 0 ? 1.6 : 0.8);
      sparks.visible = spark.uOn.value > 0.01;
      star.visible = strike > 0;

      // ---- camera ----
      eye.set(c[0](u), c[1](u), c[2](u));
      aim.set(c[3](u), c[4](u), c[5](u));
      // Narrower windows see as much from side to side as a 16:10 one does.
      const fov = portrait ? 58 : (360 / Math.PI) * Math.atan(Math.tan(Math.PI / 9) * Math.max(1, 1.6 / f.aspect));
      if (!portrait) {
        // Stand as far from the frame as its four panels need, whatever the window's shape.
        const fit = (13.3 / 2 / Math.tan((fov * Math.PI) / 360) / f.aspect) * 1.02, k = smooth(8.6, 8.97, s) * (1 - smooth(9.05, 9.6, s));
        eye.x = mix(eye.x, home.x - Math.max(fit, 11.8), k);
      }
      camera.position.copy(eye);
      camera.lookAt(aim);
      // On its side a phone has its words on the left, so the work moves right; the last headline needs the same room.
      if (!portrait) camera.rotateY(f.wide ? smooth(9.3, 10, s) * clamp(1.6 - f.aspect) * 0.4 : 0.3 * (1 - smooth(8.5, 8.9, s)) + 0.12 * smooth(9.3, 10, s));
      camera.rotateY(-f.px * 0.022);
      camera.rotateX(-f.py * 0.014 - (portrait ? 0.2 : 0));
      if (Math.abs(camera.fov - fov) > 1e-3) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      // ---- picture ----
      const last = f.beats.reduce((m, b) => (b.name === "close" ? Math.max(m, b.weight) : m), 0);
      // Behind the lettering the far side of the shop sinks into the dark; what is near stays.
      const bank = air.bank.value.set(0, 0, 0, 0);
      if (f.wide && s < 8.6) for (const b of f.beats) if (b.name !== "mark") {
        if (b.side === "left") bank.x = Math.max(bank.x, b.weight * 0.9);
        if (b.side === "right") bank.y = Math.max(bank.y, b.weight * 0.9);
      }
      air.bankAt.value.x = mix(4.4, 5.6, smooth(3.2, 4, s));
      air.bankAt.value.y = mix(6.5, 8.6, smooth(3.2, 4, s));
      const words = !f.wide ? f.beats.reduce((m, b) => (b.name === "mark" || b.name === "close" ? Math.max(m, b.weight) : m), 0) : 0;
      look.veil.z = portrait ? words * 0.96 : 0;
      look.veil.x = portrait ? 0 : Math.max(words * 0.9, last * 0.5);
      look.veil.w = portrait && s > 9.4 ? words * 0.62 : 0;
      look.veilColour.set(s < 5 ? 0x100f0e : 0xe6ddd0);
      // Upright, the empty level is all there is to see before the lamps come on, so the eye opens for it.
      look.exposure = mix(mix(3.4 + (portrait ? 3.4 * smooth(0.5, 1, s) * (1 - smooth(1.1, 1.8, s)) : 0), 2.75, on), 0.98, out);
      look.shafts = mix(0.16, 0.14, smooth(7.6, 7.9, s));
      look.shaftColour.setRGB(mix(0.45, 1, smooth(7.5, 7.9, s)), mix(0.62, 0.66, smooth(7.5, 7.9, s)), mix(0.9, 0.4, smooth(7.5, 7.9, s)));
      look.bloom = mix(0.38, 0.22, out);
      look.saturation = 1.04;
      look.contrast = mix(0.3, 0.12, out);
      look.vignette = mix(0.34, 0.12, out);
      if (f.probe) return;
      const l = bank.x, r = bank.y;
      bank.set(0, 0, 0, 0); // measured in the picture's own pixels, not the mirror's
      mirror?.render(scene, camera, [floorMesh, slabMesh]);
      bank.set(l, r, 0, 0);
    },
    dispose: () => mirror?.dispose(),
  };
}
