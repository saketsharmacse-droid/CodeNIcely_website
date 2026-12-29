/**
 * "The first spark" (/startups).
 *
 * An ember on a balloon maker's bench, and nothing else to see by. It brightens,
 * and there is a drawing under it; the pencil lines finish themselves, stand up
 * off the paper as a frame, are covered strip by strip, and the ember goes in as
 * the fire. What was a drawing leaves by the window, and by the time it is over
 * the valley it is full size, with others lighting up on every side, until the sun
 * comes up on all of them.
 *
 * Metres; the bench top is y = 0. The timeline counts stops: 0 the ember, 1..5 the
 * bench, 6 the window (no words), 7 the valley, 8..10 the stories, 11 the sunrise,
 * 12 the close. Bench, room, basket, houses and trees: tools/worlds/spark.py.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshDistanceMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  Vector4,
  type WebGLProgramParametersWithUniforms,
  DataTexture,
  LinearFilter,
  RedFormat,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL } from "../mirror";
import type { Thing, World, WorldKit } from "../runtime";
import { SKY_GLSL } from "../sky";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/** Where the balloon is made, and where the ember begins. */
const FOOT = new Vector3(-0.02, 0.0026, 0), DISH = new Vector3(0.33, 0.0135, 0.02);
const GORES = 12, WAIST = 0.45, MOUTH = 0.024, WIDE = 0.155, KNEE = 0.245;
/** The balloon from the side: t from the mouth (0) to the crown (1) → [radius, height above the mouth]. */
const outline = (t: number): [number, number] => {
  if (t > WAIST) { const a = ((t - WAIST) / (1 - WAIST)) * (Math.PI / 2); return [WIDE * Math.cos(a), KNEE + 0.155 * Math.sin(a)]; }
  const u = t / WAIST;
  return [MOUTH + (WIDE - MOUTH) * Math.sin((u * Math.PI) / 2) ** 1.15, u * KNEE];
};
const LIFT = 0.1; // the mouth is this far above the foot of the basket

/** What each stop looks from, and at. */
const FROM: [number, number, number][] = [[0.255, 0.075, 0.215], [0.13, 0.3, 0.72], [0.17, 0.6, 0.4], [-0.5, 0.2, 0.74], [0.16, 0.3, 0.98], [-0.32, 0.36, 1.16], [0.02, 0.86, -1.1], [0, 26, -70], [6, 40, -170], [-4, 38, -290], [10, 92, -400], [0, 104, -500], [0, 112, -560]];
const AT: [number, number, number][] = [[0.262, 0.03, 0], [0.06, 0.05, -0.05], [0.17, 0, 0.035], [-0.17, 0.19, 0], [0.17, 0.27, 0], [-0.14, 0.52, -0.5], [0, 1.15, -4], [0, 26, -260], [10, 32, -330], [-4, 40, -460], [8, 6, -480], [0, 104, -900], [0, 122, -960]];
/** An upright screen looks straight at what each stop is about, and sits the words below it. */
const SUBJECT: [number, number, number][] = [[0.33, 0.02, 0.02], [0.24, 0.02, 0.02], [0.01, 0, 0.02], [-0.02, 0.27, 0], [-0.02, 0.27, 0], [0.12, 0.7, -0.5]];
/** Where the balloon is, and how large. */
const SHIP: [number, number, number, number][] = [[FOOT.x, FOOT.y, FOOT.z, 1], [FOOT.x, FOOT.y, FOOT.z, 1], [FOOT.x, FOOT.y, FOOT.z, 1], [FOOT.x, FOOT.y, FOOT.z, 1], [FOOT.x, FOOT.y, FOOT.z, 1], [0.12, 0.42, -0.5, 1], [0.3, 1.5, -6, 4], [13, 22, -128, 34], [15, 34, -222, 34], [10, 29.5, -323, 34], [-15, 62, -452, 34], [20, 100, -590, 34], [24, 112, -650, 34]];

const NOISE = /* glsl */ `
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
`;
const WORLD_N = "inverseTransformDirection(normal, viewMatrix)";

// ---- the lie of the land ----
const fold = (x: number, z: number) => Math.sin(x * 0.011 + 1.3) * Math.sin(z * 0.009 + 0.4) + 0.5 * Math.sin(x * 0.023 - z * 0.017) + 0.25 * Math.sin(x * 0.051 + z * 0.043 + 2);
const RIVER = -46, river = (z: number) => 34 * Math.sin(z * 0.0065 + 0.6) + 12 * Math.sin(z * 0.017);
const land = (x: number, z: number) => {
  const d = Math.abs(x - river(z)), side = smooth(90, 520, d);
  const bank = smooth(7, 24, d) * 3.2;
  const far = smooth(-700, -1500, z);
  return RIVER - 2 + bank + side * (92 + 46 * fold(x, z)) + smooth(40, 200, d) * (7 + 6 * fold(x * 2, z * 2)) + far * smooth(60, 700, d) * 120 + 42 * smooth(-95, -4, z);
};

export async function spark({ tier, renderer, meshes, map }: WorldKit): Promise<World> {
  const [shop, valley] = await Promise.all([meshes("shop"), meshes("valley")]);
  const scene = new Scene(), camera = new PerspectiveCamera(46, 1.6, 0.01, 4200);
  const air = createAir();
  air.focus.value = 6;
  air.bankColour.value.setRGB(0.006, 0.0045, 0.0036);
  air.bankEdge.value.set(0.36, 0.8);

  // ---- light ----
  const ember = new PointLight(0xffffff, 0.1, 0, 2);
  ember.castShadow = true;
  ember.shadow.mapSize.setScalar(tier === 2 ? 512 : 256);
  ember.shadow.camera.near = 0.006;
  ember.shadow.camera.far = 5;
  ember.shadow.bias = -0.004;
  ember.shadow.normalBias = 0.004;
  ember.shadow.radius = 3;
  const sun = new DirectionalLight(0x9db6e0, 0.3), fill = new HemisphereLight(0x2b3a58, 0x1c130c, 0.4);
  sun.position.set(0.25, 0.42, -1);
  scene.add(ember, sun, sun.target, fill);

  const fire = { value: new Vector4(DISH.x, DISH.y, DISH.z, 0) }, day = { value: 0 }, blue = { value: 1 };
  const shared = { uFire: fire, uDay: day, uBlue: blue };

  // ---- the bench and the room ----
  /** A dark room as polished things see it: the window, and a warm haze where the fire is. */
  const ROOM = /* glsl */ `uniform vec4 uFire; uniform float uBlue; varying float vAo;
  vec3 roomSeen(vec3 p, vec3 d) { float t = (-1.1 - p.z) / min(d.z, -1e-4); vec2 q = p.xy + d.xy * t; float pane = step(d.z, 0.0) * smoothstep(0.80, 0.76, abs(q.x)) * smoothstep(0.2, 0.24, q.y) * smoothstep(1.52, 1.48, q.y) * (1.0 - smoothstep(0.02, 0.0, abs(abs(q.x) - 0.74)));
    vec3 f = uFire.xyz - p; float near = pow(max(dot(d, normalize(f)), 0.0), 18.0) / (0.3 + dot(f, f) * 9.0);
    return pane * vec3(0.10, 0.15, 0.25) * uBlue + vec3(1.0, 0.42, 0.14) * near * uFire.w * 2.2 + vec3(0.02, 0.013, 0.009) * (0.3 + uFire.w); }\n`;
  const inside: Material[] = [];
  const stuff = (key: string, colour: number, o: { rough?: number; metal?: number; wood?: boolean; frag?: string; grain?: string }) => {
    const m = new MeshStandardMaterial({ color: colour, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0 });
    if (o.wood) {
      m.map = map("wood", { plane: true });
      m.normalMap = map("wood_n", { data: true, plane: true });
      m.normalScale.set(0.8, 0.8);
    }
    inside.push(m);
    return inAir(m, air, {
      key: `room-${key}`,
      vert: "attribute vec2 shade; varying float vAo; varying vec2 vMetre;",
      move: "vAo = 1.0 - shade.y; vMetre = uv;",
      frag: `${ROOM} varying vec2 vMetre; ${NOISE}`,
      colour: `diffuseColor.rgb *= mix(0.28, 1.0, vAo * vAo); ${o.grain ?? ""}`,
      light: `{ vec3 wn = ${WORLD_N}, d = reflect(normalize(vWorld - cameraPosition), wn); float f = pow(1.0 - max(dot(-normalize(vWorld - cameraPosition), wn), 0.0), 5.0); reflectedLight.indirectSpecular += roomSeen(vWorld, d) * ${o.metal ? "diffuseColor.rgb * 2.4" : `(0.04 + f * ${(1 - (o.rough ?? 0.8)).toFixed(2)})`} * vAo;
        // what the lit boards throw back up into the room
        vec3 g = vWorld - vec3(uFire.x, 0.0, uFire.z); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.36, 0.13) * uFire.w * 0.32 * (0.6 - 0.4 * wn.y) / (0.35 + dot(g, g) * 1.4) * vAo; }\n`,
      uniforms: shared,
    });
  };
  const SKIN: Record<string, Material> = {
    wood: stuff("wood", 0xffd9b4, { rough: 0.52, wood: true }),
    beam: stuff("beam", 0x9a7a62, { rough: 0.75, wood: true }),
    wall: stuff("wall", 0x9c8a76, { rough: 0.95, grain: "diffuseColor.rgb *= 0.78 + 0.3 * n2(vMetre * 5.0) + 0.16 * n2(vMetre * 41.0);" }),
    brass: stuff("brass", 0xc08a3a, { rough: 0.3, metal: 0.9 }),
    steel: stuff("steel", 0x8d9094, { rough: 0.32, metal: 0.9 }),
    paper: stuff("paper", 0xcbbb9d, { rough: 0.92, grain: "diffuseColor.rgb *= 0.92 + 0.12 * n2(vMetre * 90.0);" }),
    cloth: stuff("cloth", 0xa63c1e, { rough: 0.95, grain: "diffuseColor.rgb *= 0.82 + 0.3 * step(0.5, fract(vMetre.y * 900.0)) * step(0.5, fract(vMetre.x * 900.0));" }),
    thread: stuff("thread", 0x335a50, { rough: 0.9 }),
    leather: stuff("leather", 0x5c3320, { rough: 0.7, grain: "diffuseColor.rgb *= 0.8 + 0.35 * n2(vMetre * 160.0);" }),
    dark: stuff("dark", 0x1c1b1a, { rough: 0.45 }),
    coal: stuff("coal", 0x37322e, { rough: 1, grain: "diffuseColor.rgb *= 0.5 + n2(vMetre * 900.0);" }),
  };
  const room = new Group();
  scene.add(room);
  const place = (name: string, into: Group, dress?: (m: Mesh) => void) => {
    for (const p of shop.get(name) ?? []) {
      p.geometry.setAttribute("shade", p.geometry.getAttribute("uv1"));
      const m = new Mesh(p.geometry, SKIN[p.material]);
      m.castShadow = m.receiveShadow = true;
      dress?.(m);
      into.add(m);
    }
  };
  place("bench", room);
  place("room", room, (m) => (m.castShadow = false));
  const leaves = [-1, 1].map((e) => {
    const g = new Group();
    g.position.set(e * 0.73, 0.25, -1.24);
    g.scale.x = -e;
    place("casement", g, (m) => { m.castShadow = false; (m.material as Material).side = DoubleSide; });
    room.add(g);
    return g;
  });

  // ---- the drawing ----
  const draw = { value: 0 }, over = { value: 0 }, bare = { value: 1 };
  const sheet = new Mesh(new PlaneGeometry(0.5, 0.66, 40, 52).rotateX(-Math.PI / 2), stuff("sheet", 0xd8c8a8, { rough: 0.94 }));
  {
    const p = sheet.geometry.getAttribute("position");
    sheet.geometry.setAttribute("shade", new Float32BufferAttribute(new Float32Array(p.count * 2), 2));
    // A sheet that was rolled lifts a little at its corners.
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.25, z = p.getZ(i) / 0.33; p.setY(i, 0.0018 + 0.02 * Math.max(0, x * z * Math.sign(x) - 0.62) ** 1.5 + 0.012 * Math.max(0, -z - 0.86)); }
    sheet.geometry.computeVertexNormals();
    sheet.position.set(FOOT.x, 0, 0.005);
    sheet.receiveShadow = true;
    const m = sheet.material as MeshStandardMaterial, was = m.onBeforeCompile, ink = map("drawing", { data: true, clamp: true, anisotropy: 8, plane: true });
    m.onBeforeCompile = (s: WebGLProgramParametersWithUniforms, r) => {
      was.call(m, s, r);
      Object.assign(s.uniforms, { tInk: { value: ink }, uDraw: draw, uOver: over });
      s.fragmentShader = s.fragmentShader
        .replace("uniform vec4 uFire;", "uniform vec4 uFire; uniform sampler2D tInk; uniform float uDraw, uOver;")
        .replace("diffuseColor.rgb *= mix(0.28", "{ vec2 k = texture2D(tInk, vMetre).rg; float on = smoothstep(uDraw, uDraw - 0.015, k.g) * min(1.0, k.r * 1.9); diffuseColor.rgb *= 0.9 + 0.14 * n2(vMetre * 260.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.036, 0.032), on * 0.92); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.24, 0.05), on * uOver * 0.9); }\n diffuseColor.rgb *= mix(0.28");
    };
    m.customProgramCacheKey = () => "air:room-sheet";
    room.add(sheet);
  }

  // ---- the balloon ----
  const rise = { value: 0 }, sew = { value: 0 }, flame = { value: 0 }, wire = { value: 0 };
  const FLAT = `vec3 flat_ = vec3(P.x, 0.0006, 0.15 + ${FOOT.z.toFixed(4)} + 0.005 - (P.y - ${LIFT}) * 0.95); if (P.y < ${LIFT}) flat_.z = 0.155 + (${LIFT} - P.y) * 0.95;`;
  /** The frame first lies on the paper, exactly where it was drawn, and rises crown first. */
  const STAND = `{ vec3 P = transformed; ${FLAT} float h = clamp((P.y - 0.05) / 0.45, 0.0, 1.0); float t = clamp(uRise * 1.7 - (1.0 - h) * 0.7, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);
    float a = (1.0 - t) * 1.5708; vec3 up = vec3(P.x, P.y * cos(a) + 0.0006, P.z * t + 0.155 * sin(a) - (P.y - 0.1) * 0.95 * sin(a)); transformed = mix(flat_, mix(up, P, t), smoothstep(0.0, 0.02, uRise)); }`;
  const frame: BufferGeometry[] = [];
  const line = (pts: Vector3[], r: number, closed = false, from = 0, to = 1) => {
    const g = new TubeGeometry(new CatmullRomCurve3(pts, closed, "centripetal"), closed ? 60 : 34, r, 5, closed);
    const uv = g.getAttribute("uv") as Float32BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, mix(from, to, uv.getX(i)), uv.getY(i));
    frame.push(g);
  };
  const skinAt = (a: number, t: number, out = new Vector3(), k = 1) => { const [r, y] = outline(t); return out.set(Math.cos(a) * r * k, y + LIFT, Math.sin(a) * r * k); };
  for (let i = 0; i < GORES; i++) { const a = ((i + 0.5) / GORES) * Math.PI * 2, w = 0.1 + 0.05 * i; line(Array.from({ length: 26 }, (_, j) => skinAt(a, 0.995 * (j / 25), undefined, 0.992)), 0.0011, false, w, w + 0.3); }
  [0, 0.22, WAIST, 0.68, 0.88].forEach((t, i) => line(Array.from({ length: 36 }, (_, j) => skinAt((j / 36) * Math.PI * 2, t, undefined, 0.99)), 0.0011, true, 0.35 + i * 0.1, 0.55 + i * 0.1));
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; line([new Vector3(Math.cos(a) * 0.0175, 0.069, Math.sin(a) * 0.0175), skinAt(a, 0)], 0.0006, false, 0.85, 1); }
  const joined = new BufferGeometry();
  for (const k of ["position", "normal", "uv"] as const) { const s = k === "uv" ? 2 : 3, all: number[] = []; for (const g of frame) { const q = g.toNonIndexed(); all.push(...(q.getAttribute(k).array as Float32Array)); } joined.setAttribute(k, new Float32BufferAttribute(all, s)); }
  const ribs = new Mesh(joined, inAir(new MeshLambertMaterial({ color: 0x8a6238 }), air, {
    key: "ribs", vert: "uniform float uRise; varying float vAlong;", move: `vAlong = uv.x; ${STAND}`,
    frag: "varying float vAlong; uniform float uWire, uDraw; uniform vec4 uFire;",
    colour: "if (vAlong > uDraw) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.034, 0.03), uWire < 0.0 ? 1.0 : 0.0);",
    light: "totalEmissiveRadiance += vec3(1.0, 0.30, 0.075) * max(uWire, 0.0) * (0.75 + 0.5 * sin(vAlong * 40.0 - uTime * 3.0)) + vec3(1.0, 0.5, 0.2) * 3.0 * exp(-abs(vAlong - uDraw) * 60.0) * step(uDraw, 0.999) * step(0.001, uDraw);\n",
    uniforms: { uRise: rise, uWire: wire, uDraw: draw, uFire: fire },
  }));
  {
    const d = new MeshDistanceMaterial();
    d.onBeforeCompile = (s) => { s.uniforms.uRise = rise; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uRise;").replace("#include <begin_vertex>", `#include <begin_vertex>\n${STAND}`); };
    ribs.customDistanceMaterial = d;
    ribs.castShadow = true;
  }
  /** The cloth: strips between the ribs, each bellying out a little, stitched at the edges. */
  const cloth = (round: number, up: number) => {
    const P: number[] = [], U: number[] = [], N: number[] = [], I: number[] = [], per = round / GORES;
    const w = per + 1; // each strip has its own edges
    for (let g = 0; g < GORES; g++) for (let i = 0; i <= up; i++) for (let j = 0; j <= per; j++) {
      const t = (i / up) * 0.998, f = j / per, a = ((g + f + 0.5) / GORES) * Math.PI * 2, belly = 1 + 0.05 * Math.sin(f * Math.PI) * smooth(0, 0.3, t) * smooth(1, 0.9, t);
      const p = skinAt(a, t, undefined, belly), [r0, y0] = outline(Math.max(0, t - 0.01)), [r1, y1] = outline(Math.min(1, t + 0.01)), s = Math.hypot(r1 - r0, y1 - y0);
      const lean = a + 0.35 * Math.cos(f * Math.PI) * -1 * smooth(1, 0.7, t);
      P.push(p.x, p.y, p.z); U.push(g + f * 0.998, t); N.push(((y1 - y0) / s) * Math.cos(lean), -(r1 - r0) / s, ((y1 - y0) / s) * Math.sin(lean));
      if (i < up && j < per) { const k = g * (up + 1) * w + i * w + j; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    }
    const G = new BufferGeometry();
    G.setAttribute("position", new Float32BufferAttribute(P, 3)); G.setAttribute("normal", new Float32BufferAttribute(N, 3)); G.setAttribute("uv", new Float32BufferAttribute(U, 2)); G.setIndex(I);
    return G;
  };
  const SKY_LIGHT = /* glsl */ `
  vec3 strip(float i, float t, float seed) { float k = mod(i + floor(seed * 7.0), 12.0), way = floor(fract(seed * 5.7) * 4.0);
    vec3 A = vec3(0.60, 0.125, 0.045), B = vec3(0.80, 0.70, 0.54), C = vec3(0.50, 0.30, 0.10), D = vec3(0.055, 0.135, 0.115);
    vec3 a = way < 0.5 ? A : way < 1.5 ? D : way < 2.5 ? C : B, b = way < 0.5 ? B : way < 1.5 ? C : way < 2.5 ? A : A;
    float turn = way < 1.5 ? mod(k, 2.0) : step(5.5, mod(k + floor(t * 9.0), 12.0)); vec3 c = mix(a, b, turn); return mix(c, way < 0.5 ? D : B, step(abs(t - 0.52), 0.035)); }\n`;
  const skin = (many: boolean) => inAir(new MeshLambertMaterial({ color: 0xffffff, side: DoubleSide }), air, {
    key: many ? "cloths" : "cloth",
    vert: `${many ? "attribute vec4 own; varying vec4 vOwn;" : ""} varying vec2 vS; varying vec3 vIn; uniform float uSew; uniform float uPuff;`,
    move: `vS = uv; vIn = position; ${many ? "vOwn = own;" : "float mine = clamp(uSew * 13.0 - floor(uv.x) * 1.0, 0.0, 1.0); mine = mine * mine * (3.0 - 2.0 * mine); transformed += normal * (1.0 - mine) * 0.06 + vec3(0.0, (1.0 - mine) * 0.035, 0.0);"}
      transformed += normal * 0.0016 * sin(uTime * 1.3 + uv.y * 9.0 + floor(uv.x) * 1.7) * smoothstep(0.0, 0.4, uv.y) * uPuff;`,
    frag: `${many ? "varying vec4 vOwn;" : ""} varying vec2 vS; varying vec3 vIn; uniform float uSew, uFlame, uDay; ${NOISE} ${SKY_LIGHT} float lit_;`,
    colour: `float gore = floor(vS.x), f = fract(vS.x); ${many ? "" : "{ float mine = clamp(uSew * 13.0 - gore, 0.0, 1.0); if (h2(floor(gl_FragCoord.xy)) > mine * 1.02 - 0.01) discard; }"}
      vec3 dye = strip(gore, vS.y, ${many ? "vOwn.x" : "0.03"}); float seam = smoothstep(0.035, 0.012, min(f, 1.0 - f)), hem = smoothstep(0.012, 0.004, abs(fract(vS.y * 7.0 + 0.5) - 0.5) / 7.0);
      vec2 w = fwidth(vS * vec2(26.0, 220.0)); float weave = (0.5 + 0.5 * sin(vS.x * 340.0)) * (0.5 + 0.5 * sin(vS.y * 1700.0));
      diffuseColor.rgb = dye * (0.86 + 0.2 * n2(vS * vec2(9.0, 40.0)) + 0.1 * weave * smoothstep(1.4, 0.3, max(w.x, w.y))) * (1.0 - 0.45 * max(seam, hem * 0.7));`,
    // Lit from inside: the cloth is thin, so the fire shows through it in the colour of the dye.
    light: `lit_ = ${many ? "vOwn.y" : "uFlame"}; { vec3 q = vIn - vec3(0.0, 0.115, 0.0); float d = dot(q, q); float reach = 0.0062 / (d + 0.0035) * (0.55 + 0.75 * smoothstep(0.0, 0.25, vS.y)) + 0.16;
      totalEmissiveRadiance += pow(diffuseColor.rgb, vec3(1.25)) * vec3(1.0, 0.62, 0.30) * reach * lit_ * 2.9; }
      { vec3 wn = ${WORLD_N}; reflectedLight.indirectDiffuse += diffuseColor.rgb * uDay * mix(vec3(0.30, 0.20, 0.16), vec3(0.95, 0.55, 0.32), clamp(0.5 - wn.z * 0.5, 0.0, 1.0)) * 0.42; }\n`,
    uniforms: { uSew: sew, uFlame: flame, uDay: day, uPuff: bare },
  });
  const ship = new Group();
  const envelope = new Mesh(cloth(72, 30), skin(false));
  envelope.frustumCulled = ribs.frustumCulled = false;
  const car = new Group();
  place("car", car);
  ship.add(ribs, envelope, car);
  scene.add(ship);

  // ---- the ember, the flame it becomes, and what flies off it ----
  const heat = { value: 1 };
  const coal = new Mesh(new IcosahedronGeometry(0.0085, 5), new ShaderMaterial({
    uniforms: { ...airUniforms(air), uHeat: heat },
    vertexShader: `varying vec3 vO; varying vec3 vN; varying vec3 vWorld; ${NOISE} void main() { vO = position * 118.0; vec3 p = position * (1.0 + 0.55 * (n2(vO.xy * 1.6 + vO.z * 1.9) - 0.5) + 0.22 * (n2(vO.yz * 4.1 + vO.x * 3.0) - 0.5)); p.y *= 0.72; vN = normalize(normalMatrix * normal); vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vO; varying vec3 vN; varying vec3 vWorld; uniform float uHeat; ${AIR_GLSL} ${NOISE} void main() { float a = n2(vO.xy * 2.3 + vO.z * 2.0) * 0.55 + n2(vO.yz * 5.7 - vO.x * 3.0) * 0.3 + n2(vO.xz * 13.0) * 0.15; float breath = 0.5 + 0.5 * sin(uTime * 0.9 + a * 9.0); float hot = smoothstep(0.80 - uHeat * 0.24 - breath * 0.10, 0.52 - uHeat * 0.26, a); float ash = n2(vO.xz * 9.0 + 3.0);
      vec3 c = mix(vec3(0.020, 0.014, 0.012) + ash * vec3(0.05, 0.045, 0.042), vec3(3.4, 0.62, 0.07), hot); c += vec3(3.2, 1.35, 0.32) * smoothstep(0.55, 1.0, hot) * (0.3 + 0.9 * uHeat) * (0.7 + 0.3 * breath); gl_FragColor = vec4(c * (0.7 + 0.3 * vN.z) * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }`,
  }));
  scene.add(coal);
  const FLAME = "vec2 p = vU; float up = p.y, t = uTime * 5.0 + vK * 40.0; p.x += (n2(vec2(p.y * 3.0 - t * 0.55, vK * 9.0)) - 0.5) * 0.55 * up; float w = 0.44 * pow(1.0 - up, 0.75) * smoothstep(-0.05, 0.22, up); float e = abs(p.x - 0.5) / max(w, 1e-3); float b = smoothstep(1.0, 0.15, e) * smoothstep(1.0, 0.75, up); float tongue = 0.6 + 0.6 * n2(vec2(p.x * 5.0 + vK * 7.0, p.y * 4.0 - t)); vec3 c = mix(vec3(1.0, 0.24, 0.03), vec3(1.0, 0.66, 0.28), b * (1.0 - up * 0.6)) * b * tongue + vec3(0.06, 0.16, 0.5) * smoothstep(0.25, 0.0, up) * b * 0.8;";
  const lick = new Mesh(new PlaneGeometry(0.03, 0.062).translate(0, 0.031, 0), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uFlame: flame },
    vertexShader: "varying vec2 vU; varying float vK; varying vec3 vWorld; uniform float uFlame; void main() { vU = uv; vK = 0.0; vec4 o = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); float s = length(modelMatrix[1].xyz); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - o.xyz)); vec3 w = o.xyz + (r * position.x + vec3(0.0, position.y * (0.4 + 0.6 * uFlame), 0.0)) * s; vWorld = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",
    fragmentShader: `varying vec2 vU; varying float vK; varying vec3 vWorld; uniform float uFlame; ${AIR_GLSL} ${NOISE} void main() { ${FLAME} gl_FragColor = vec4(c * 4.0 * uFlame * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }`,
  }));
  lick.position.y = 0.075;
  ship.add(lick);
  const SPARKS = tier === 2 ? 90 : 50, sparkGeo = new BufferGeometry(), rs = seeded(91), size = { value: 900 }, spit = { value: 0 }, span = { value: 1 };
  sparkGeo.setAttribute("position", new Float32BufferAttribute(Array.from({ length: SPARKS * 3 }, () => rs()), 3));
  const sparks = new Points(sparkGeo, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uFire: fire, uSize: size, uSpit: spit, uSpan: span },
    vertexShader: "uniform float uTime, uSize, uSpit, uSpan; uniform vec4 uFire; varying float vA; void main() { float life = 2.2 + position.x * 3.4, a = fract(uTime / life + position.y), t = a * life; float g = 6.28 * position.z; vec2 out_ = vec2(cos(g), sin(g)) * (0.012 + 0.03 * position.x); vec3 p = uFire.xyz + uSpan * vec3(out_.x * t + 0.012 * sin(t * 3.1 + g * 5.0) * t, 0.006 + t * (0.045 + 0.06 * position.y) * (1.0 + uSpit * 1.5), out_.y * t + 0.012 * cos(t * 2.6 + g * 3.0) * t); vec4 v = viewMatrix * vec4(p, 1.0); vA = pow(1.0 - a, 1.6) * smoothstep(0.0, 0.06, a) * step(position.x * 0.9 + 0.05, 0.42 + uSpit) * (0.6 + 0.4 * sin(uTime * 21.0 + g * 9.0)); gl_PointSize = clamp(uSize * 0.0023 * uSpan / -v.z * (0.5 + position.y), 1.5, 22.0); gl_Position = projectionMatrix * v; }",
    fragmentShader: `varying float vA; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(3.4, 1.05, 0.22) * exp(-r * r * 4.5) * vA * (1.0 - 0.85 * bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }`,
  }));
  sparks.frustumCulled = false;
  scene.add(sparks);

  // ---- outside ----
  const outside = new Group();
  scene.add(outside);
  const rnd = seeded(2027);
  const homes: { x: number; z: number; k: number; turn: number; s: number }[] = [];
  const HOMES = tier === 2 ? 460 : 280;
  // Houses gather in hamlets along the river, thickest at the bend you look down on.
  const hamlets = [[-150, -34], [-255, 40], [-330, -46], [-455, 34], [-480, -40], [-560, 50], [-640, -48], [-760, 40], [-900, -30]];
  for (let i = 0; homes.length < HOMES && i < 6000; i++) {
    const h = hamlets[Math.floor(rnd() ** 1.2 * hamlets.length)], g = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, z = h[0] + g() * 82, x = river(h[0]) + h[1] + Math.sign(h[1]) * 22 + g() * 64;
    if (Math.abs(x - river(z)) < 20 || homes.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 190)) continue;
    homes.push({ x, z, k: homes.length % 57 === 9 ? 3 : Math.floor(rnd() * 3), turn: Math.atan2(river(z + 4) - river(z - 4), 8) + (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.3, s: mix(0.85, 1.15, rnd()) });
  }
  // The light the houses shed, gathered once into a small picture the ground looks up.
  const GRID = 256, X0 = -420, XS = 840, Z0 = -1080, ZS = 1080, glowData = new Uint8Array(GRID * GRID), sum = new Float32Array(GRID * GRID);
  for (const q of homes) {
    const cx = ((q.x - X0) / XS) * GRID, cz = ((q.z - Z0) / ZS) * GRID;
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const a = Math.round(cx) + i, b = Math.round(cz) + j; if (a >= 0 && b >= 0 && a < GRID && b < GRID) sum[b * GRID + a] += Math.exp(-((a - cx) ** 2 + (b - cz) ** 2) / 4.2); }
  }
  sum.forEach((v, i) => (glowData[i] = Math.min(255, 255 * (1 - Math.exp(-v * 0.42)))));
  const glow = new DataTexture(glowData, GRID, GRID, RedFormat);
  glow.minFilter = glow.magFilter = LinearFilter;
  glow.needsUpdate = true;
  const GLOW = `uniform sampler2D tGlow; float townLight(vec3 p) { vec2 q = vec2((p.x - ${X0}.0) / ${XS}.0, (p.z - ${Z0}.0) / ${ZS}.0); return texture2D(tGlow, q).r * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); }\n`;
  const lamps = { value: 1 }, wave = { value: new Vector4(0, 0, 0, 0) };
  const world = { ...shared, tGlow: { value: glow }, uLamps: lamps, uWave: wave };
  const soil = (key: string, colour: string, extra = "") => inAir(new MeshLambertMaterial({ color: 0xffffff }), air, {
    key, vert: "varying vec3 vO; varying vec2 vShade; varying float vSeed; attribute vec2 shade; attribute float seed;", move: "vO = position; vShade = vec2(shade.x, 1.0 - shade.y); vSeed = seed;",
    frag: `varying vec3 vO; varying vec2 vShade; varying float vSeed; uniform float uDay, uLamps; uniform vec4 uWave; ${NOISE} ${GLOW}`,
    colour: `diffuseColor.rgb = ${colour};`,
    light: `{ float g = townLight(vWorld); reflectedLight.indirectDiffuse += diffuseColor.rgb * (vec3(1.0, 0.50, 0.20) * g * 0.42 * uLamps * exp(-vO.y * 0.12) + mix(vec3(0.075, 0.10, 0.165), vec3(0.34, 0.29, 0.30), uDay)); } ${extra}\n`,
    uniforms: world,
  });
  const NX = tier === 2 ? 190 : 120, NZ = tier === 2 ? 210 : 130, ground = new BufferGeometry();
  {
    const P: number[] = [], S: number[] = [], I: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      // Finer near the river, coarser out on the hills.
      const u = (i / NX) * 2 - 1, v = j / NZ, z = 10 - 2100 * v ** 1.35, x = river(z) * (1 - Math.abs(u)) + Math.sign(u) * (Math.abs(u) ** 2.1) * 1150;
      P.push(x, land(x, z), z); S.push(0, 1);
      if (i < NX && j < NZ) { const k = j * (NX + 1) + i; I.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); }
    }
    ground.setAttribute("position", new Float32BufferAttribute(P, 3)); ground.setAttribute("shade", new Float32BufferAttribute(S, 2)); ground.setAttribute("seed", new Float32BufferAttribute(new Float32Array(S.length / 2), 1)); ground.setIndex(I); ground.computeVertexNormals();
  }
  const ridge = "smoothstep(-22.0, 6.0, vWorld.y + 14.0 * n2(vWorld.xz * 0.03))";
  const earth = new Mesh(ground, soil("earth", `mix(mix(vec3(0.115, 0.135, 0.058), vec3(0.20, 0.165, 0.075), smoothstep(0.35, 0.65, h2(floor(vWorld.xz * mat2(0.016, 0.006, -0.007, 0.021) + 0.25 * n2(vWorld.xz * 0.013))))), vec3(0.045, 0.062, 0.036), ${ridge}) * (0.72 + 0.5 * n2(vWorld.xz * 0.35)) * (0.93 + 0.07 * sin(dot(vWorld.xz, vec2(0.9, 0.5)) * 1.6) * (1.0 - ${ridge}))`));
  earth.frustumCulled = false;
  outside.add(earth);

  const m4 = new Matrix4(), qt = new Quaternion(), pos = new Vector3(), scl = new Vector3(), UP = new Vector3(0, 1, 0);
  const set = (name: string, list: { m: Matrix4; seed: number }[], dress: Record<string, Material>) => {
    if (!list.length) return;
    for (const p of valley.get(name) ?? []) {
      p.geometry.setAttribute("shade", p.geometry.getAttribute("uv1"));
      p.geometry.setAttribute("seed", new InstancedBufferAttribute(new Float32Array(list.map((q) => q.seed)), 1));
      const m = new InstancedMesh(p.geometry, dress[p.material], list.length);
      list.forEach((q, i) => m.setMatrixAt(i, q.m));
      m.frustumCulled = false;
      outside.add(m);
    }
  };
  const HOUSE = {
    stone: soil("stone", "mix(vec3(0.36, 0.31, 0.25), vec3(0.42, 0.37, 0.31), vSeed) * mix(0.45, 1.0, vShade.y)"),
    roof: soil("roof", "mix(vec3(0.22, 0.095, 0.055), vec3(0.11, 0.085, 0.075), step(0.5, fract(vSeed * 7.0))) * (0.8 + 0.25 * step(0.5, fract(vO.y * 2.6))) * mix(0.6, 1.0, vShade.y)"),
    // Some windows are dark; in the morning they go out one house at a time.
    pane: soil("pane", "vec3(0.02)", `{ float own = h2(floor(vO.xz * 0.6) + floor(vO.y * 0.4) + vSeed * 91.0); float on = step(own, 0.62) * step(uDay * 1.15, 0.25 + vSeed); float w = exp(-pow(distance(vWorld.xz, uWave.xy) - uWave.z, 2.0) / 300.0) * uWave.w; totalEmissiveRadiance += vec3(1.0, 0.50, 0.17) * (on * (2.3 + 1.6 * own) * uLamps + w * 5.0); }`),
  };
  ["cottage", "farm", "tall", "chapel"].forEach((n, k) =>
    set(n, homes.filter((q) => q.k === k).map((q) => ({ m: new Matrix4().compose(pos.set(q.x, land(q.x, q.z) - 0.4, q.z), qt.setFromAxisAngle(UP, q.turn), scl.setScalar(q.s)), seed: rnd() })), HOUSE));
  const LEAF = { leaf: soil("leaf", "mix(vec3(0.035, 0.060, 0.030), vec3(0.085, 0.095, 0.034), vSeed * vSeed) * (0.55 + 0.6 * vShade.y) * (0.75 + 0.5 * n2(vO.xz * 1.7 + vO.y))"), leather: soil("bole", "vec3(0.07, 0.05, 0.035)") };
  const woods: Record<string, { m: Matrix4; seed: number }[]> = { fir: [], round: [] };
  for (let i = 0; i < (tier === 2 ? 4200 : 2000); i++) {
    const z = -40 - rnd() ** 1.25 * 1150, x = river(z) + (rnd() < 0.5 ? -1 : 1) * (26 + rnd() ** 0.8 * 430), y = land(x, z), high = y > -30;
    if (!high && rnd() < 0.72) continue;
    if (Math.abs(x) < 16 && z > -90) continue;
    if (!high && homes.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 70)) continue;
    const s = mix(0.7, 1.25, rnd());
    (high && rnd() < 0.86 ? woods.fir : rnd() < 0.25 ? woods.round : woods.fir).push({ m: new Matrix4().compose(pos.set(x, y - 0.5, z), qt.setFromAxisAngle(UP, rnd() * 6.3), scl.set(s, s * mix(0.85, 1.2, rnd()), s)), seed: rnd() });
  }
  for (const k of ["fir", "round"]) set(k, woods[k], LEAF);

  // The river gives back the sky and every fire over it.
  const mirror = createMirror(renderer, { y: RIVER, scale: tier === 2 ? 0.4 : 0.28, all: true });
  const stream = new BufferGeometry();
  { const P: number[] = [], I: number[] = []; for (let i = 0; i <= 240; i++) { const z = 0 - i * 8; for (const e of [-1, 1]) P.push(river(z) + e * 17, RIVER, z); if (i < 240) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } stream.setAttribute("position", new Float32BufferAttribute(P, 3)); stream.setIndex(I); }
  const water = new Mesh(stream, new ShaderMaterial({ uniforms: { ...airUniforms(air), ...mirror.uniforms }, vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vWorld; ${AIR_GLSL} ${NOISE} ${MIRROR_GLSL} void main() { vec2 p = vWorld.xz; vec2 r = vec2(n2(p * 0.55 + vec2(0.0, uTime * 0.5)) - 0.5, n2(p * 0.5 + vec2(9.0, uTime * 0.6)) - 0.5) + 0.5 * vec2(n2(p * 1.9 + uTime * 0.7) - 0.5); float d = distance(vWorld, cameraPosition); vec3 v = (vWorld - cameraPosition) / d; float f = 0.05 + 0.95 * pow(1.0 - max(-v.y, 0.0), 5.0); vec3 c = mirrored(vWorld, r * vec2(0.012, 0.03) * smoothstep(900.0, 60.0, d), 0.8).rgb * mix(0.34, 1.0, f) + vec3(0.004, 0.006, 0.007); gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }` }));
  water.frustumCulled = false;
  outside.add(water);

  // ---- the others ----
  const MANY = tier === 2 ? 170 : 100, base = 34;
  const others = Array.from({ length: MANY }, (_, i) => {
    const near = i < 16, z = near ? -130 - i * 38 - rnd() * 20 : -160 - rnd() ** 0.8 * 1050, e = i % 2 ? 1 : -1;
    // Nobody crosses your bows: the way ahead is kept clear.
    const x = e * (near ? 34 + rnd() * 46 : 30 + rnd() ** 0.9 * (110 + -z * 0.42)), low = land(x, z) + 14;
    return { x, y: Math.max(low, near ? 6 + rnd() * 66 : low + rnd() ** 1.3 * 165), z, seed: rnd(), s: base * mix(0.8, 1.12, rnd()), lit: 0, push: 0, at: new Vector3() };
  });
  const own = new InstancedBufferAttribute(new Float32Array(MANY * 4), 4);
  const fleetGeo = cloth(48, 16);
  fleetGeo.setAttribute("own", own);
  const fleet = new InstancedMesh(fleetGeo, skin(true), MANY);
  fleet.frustumCulled = false;
  const baskets = new InstancedMesh(new SphereGeometry(0.03, 8, 6).scale(1, 0.62, 1).translate(0, 0.02, 0), soil("basket", "vec3(0.10, 0.06, 0.035)"), MANY);
  baskets.geometry.setAttribute("shade", new Float32BufferAttribute(new Float32Array(baskets.geometry.getAttribute("position").count * 2), 2));
  baskets.geometry.setAttribute("seed", new InstancedBufferAttribute(new Float32Array(MANY), 1));
  baskets.frustumCulled = false;
  const fires = new BufferGeometry(), fireAt = new Float32BufferAttribute(new Float32Array(MANY * 3), 3), fireOwn = new Float32BufferAttribute(new Float32Array(MANY), 1);
  fires.setAttribute("position", fireAt);
  fires.setAttribute("lit", fireOwn);
  const burners = new Points(fires, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uSize: size }, vertexShader: "attribute float lit; uniform float uSize; varying float vA; void main() { vec4 v = viewMatrix * vec4(position, 1.0); vA = lit; gl_PointSize = clamp(uSize * 3.4 / -v.z, 2.0, 60.0); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(3.6, 1.5, 0.42) * exp(-r * r * 9.0) * vA * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  burners.frustumCulled = false;
  outside.add(fleet, baskets, burners);

  // ---- the sky ----
  const sunAt = { value: new Vector3(0.16, 0.02, -1).normalize() };
  const sky = new Mesh(new SphereGeometry(3400, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...airUniforms(air), uDay: day, uSun: sunAt },
    vertexShader: "varying vec3 vDir; void main() { vDir = position; vec4 v = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = v.xyww; }",
    fragmentShader: `varying vec3 vDir; uniform float uDay; uniform vec3 uSun; ${AIR_GLSL} ${NOISE} ${SKY_GLSL} void main() { vec3 d = normalize(vDir); float y = max(d.y, 0.0), toward = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0);
      vec3 night = mix(vec3(0.030, 0.043, 0.078), vec3(0.0055, 0.0085, 0.020), smoothstep(0.0, 0.5, y)) + vec3(0.13, 0.055, 0.035) * exp(-y * 9.0) * pow(toward, 3.0) * smoothstep(0.0, 0.35, uDay + 0.12);
      float st = step(0.9982, h2(floor(d.xy / (1.0 + abs(d.z) * 0.1) * 460.0))) * smoothstep(0.06, 0.4, y); night += st * 0.34 * (0.6 + 0.4 * sin(uTime * 2.0 + d.x * 900.0)) * (1.0 - smoothstep(0.1, 0.5, uDay));
      vec3 c = mix(night, physicalSky(d, uSun, 3.0) * vec3(0.30, 0.255, 0.33) + vec3(0.03, 0.05, 0.10) * smoothstep(0.05, 0.6, y), smoothstep(0.12, 0.9, uDay));
      vec2 q = d.xz / (y + 0.16); float n = n2(q * vec2(1.1, 2.0) + uTime * 0.004) * 0.46 + n2(q * vec2(2.7, 5.2)) * 0.27 + n2(q * vec2(6.1, 12.0)) * 0.16 + n2(q * vec2(14.0, 27.0)) * 0.11, band = smoothstep(0.48, 0.80, n) * smoothstep(0.015, 0.10, y) * smoothstep(0.75, 0.2, y);
      c = mix(c, mix(vec3(0.016, 0.020, 0.034), mix(vec3(0.42, 0.30, 0.32), vec3(1.7, 0.80, 0.42), pow(toward, 5.0)), smoothstep(0.1, 0.85, uDay)), band * 0.62);
      float k = bankShare(gl_FragCoord.xy / uBankAt.zw); gl_FragColor = vec4(mix(banked(c, 1e4), uBankColour, k * k * 0.5), 1.0); }` }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  const look = createLook();
  look.shade.setRGB(0.0011, 0.0008, 0.0010);
  look.tint.setRGB(1, 0.985, 0.955);
  look.veilColour.setRGB(0.008, 0.006, 0.005);
  const finish = createFinish(renderer, air, look, { steps: 0, reach: 0, detail: 0.85, bloom: true, knee: 1.0 });

  // ---- what answers the pointer ----
  let stop = 0, burst = 0, flare = 0, sent = 0;
  const LAST = FROM.length - 1, curveOf = (p: [number, number, number][]) => new CatmullRomCurve3(p.map((q) => new Vector3(...q)), false, "centripetal");
  const from = curveOf(FROM), to = curveOf(AT), ways = curveOf(SHIP.map((p) => [p[0], p[1], p[2]] as [number, number, number]));
  const eye = new Vector3(), aim = new Vector3(), home = new Vector3(), v3 = new Vector3(), way = new Vector3();
  const at = (c: CatmullRomCurve3, s: number, out: Vector3) => c.getPoint(clamp(s / LAST), out);
  const emberThing: Thing = { at: new Vector3(), r: 0.05, hover: 0, on: () => stop < 5.6, act: () => (burst = 1) };
  const sheetThing: Thing = { at: new Vector3(FOOT.x, 0, 0.02), r: 0.2, hover: 0, on: () => stop > 0.6 && stop < 2.6 };
  const shipThing: Thing = { at: new Vector3(), r: 6, hover: 0, on: () => stop > 3.4, act: () => { flare = 1; burst = 1; } };
  const near: (Thing & { i: number })[] = others.map((o, i) => ({ i, at: o.at, r: 7, hover: 0, on: () => stop > 6.4 && o.at.z < eye.z - 20 && o.at.z > eye.z - 420, act: () => { o.push = 1; wave.value.set(o.at.x, o.at.z, 0, 1); sent = 1; } }));

  return {
    scene,
    camera,
    finish,
    things: [emberThing, sheetThing, shipThing, ...near],
    keys: { arrival: 0, numbers: [0.44, 0.52], process: [0.96, 1.04], "phase-0": [1.95, 2.05], "phase-1": [2.94, 3.06], "phase-2": [3.92, 4.08], "phase-3": [4.95, 5.05], build: [6.95, 7.05], stories: [7.95, 8.05], "story-0": [8.95, 9.05], "story-1": [9.95, 10.05], founders: [10.5, 10.6], leave: 11, close: 12 },
    frame(f) {
      const s = clamp(f.at, 0, LAST), portrait = clamp((1.05 - f.aspect) / 0.3), dt = Math.min(f.dt, 0.05), T = f.time;
      air.time.value = T;
      stop = s;
      at(from, s, eye);
      at(to, s, aim);
      let l = 0, r = 0, all = 0;
      for (const b of f.beats) {
        if (b.side === "left") l = Math.max(l, b.weight);
        if (b.side === "right") r = Math.max(r, b.weight);
        if (b.side === "wide") all = Math.max(all, b.weight);
      }
      const out = smooth(5.7, 6.4, s), indoors = s < 6.35;
      const sway = mix(0.012 + 0.03 * smooth(0, 1, s), 1.6, out);
      eye.x += f.px * sway;
      eye.y += -f.py * sway * 0.5 + Math.sin(T * 0.4) * mix(0.0012, 0.5, out);
      camera.position.copy(eye);
      if (portrait > 0) {
        const i0 = Math.min(SUBJECT.length - 1, Math.floor(s)), i1 = Math.min(SUBJECT.length - 1, i0 + 1), q = smooth(0, 1, s - i0), a = SUBJECT[i0], b = SUBJECT[i1];
        aim.lerp(v3.set(mix(a[0], b[0], q), mix(a[1], b[1], q), mix(a[2], b[2], q)), portrait * (1 - smooth(5.2, 6, s)));
      }
      camera.lookAt(aim);
      camera.rotateX(-portrait * mix(0.27 + 0.13 * (1 - smooth(0, 0.8, s)), 0.2, out));
      const fov = mix(mix(44, 48, out), 60, portrait);
      const nearAt = mix(0.01, 0.6, out);
      if (Math.abs(camera.fov - fov) > 0.01 || Math.abs(camera.near - nearAt) > 1e-4) {
        camera.fov = fov;
        camera.near = nearAt;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      camera.getWorldDirection(way);

      // ---- the making of it ----
      draw.value = smooth(0.7, 2.15, s) * 1.02;
      over.value = sheetThing.hover * 0.8;
      rise.value = smooth(2.2, 2.95, s);
      wire.value = Math.max(0, smooth(2.1, 2.5, s) * (1 - smooth(3.5, 4.1, s))) * 0.9;
      sew.value = smooth(3.15, 4.02, s);
      bare.value = 1;
      const into = smooth(4.12, 4.6, s);
      flare = Math.max(0, flare - dt * 0.55);
      burst = Math.max(0, burst - dt * 0.7);
      const flick = 1 + 0.09 * Math.sin(T * 9.1) * Math.sin(T * 5.3 + 1) + 0.05 * Math.sin(T * 23);
      flame.value = smooth(0.7, 1, into) * (1 + 0.5 * Math.max(flare, shipThing.hover * 0.7)) * flick;
      // ---- where the balloon is ----
      const i = Math.min(LAST - 1, Math.floor(s)), t = s - i, k = Math.exp(mix(Math.log(SHIP[i][3]), Math.log(SHIP[i + 1][3]), t * t * (3 - 2 * t)));
      at(ways, s, home);
      if (s < 4.6) home.copy(FOOT); else if (s < 5) home.lerpVectors(FOOT, v3.set(...(SHIP[5].slice(0, 3) as [number, number, number])), smooth(4.6, 5, s));
      if (portrait > 0) home.x = mix(home.x, eye.x + way.x * Math.abs(home.z - eye.z), portrait * smooth(5.8, 6.8, s) * 0.8);
      home.y += Math.sin(T * 0.7) * 0.006 * k * smooth(4.7, 5.2, s);
      ship.position.copy(home);
      ship.scale.setScalar(k);
      ship.rotation.set(Math.sin(T * 0.5) * 0.02 * smooth(4.7, 5, s), T * 0.05 * out, Math.sin(T * 0.43) * 0.022 * smooth(4.7, 5, s));
      ribs.visible = draw.value > 0.005;
      envelope.visible = sew.value > 0.001;
      // The basket waits beside the drawing until it is wanted.
      const hang = smooth(3.0, 3.6, s);
      car.position.set(mix(-0.17, 0, hang), mix(-0.0016, 0, hang) + Math.sin(hang * Math.PI) * 0.09, mix(0.17, 0, hang));
      car.rotation.y = mix(0.6, 0, hang);
      // ---- the fire ----
      v3.set(0, 0.079 * k, 0).add(home);
      const strength = mix(mix(0.03, 0.2, smooth(0.15, 1, s)), 0.34, smooth(1, 3, s)) + into * 0.2 * k;
      coal.position.lerpVectors(DISH, v3, into);
      coal.position.y += Math.sin(into * Math.PI) * 0.16;
      coal.scale.setScalar(mix(1, 0.55, into) * k * (1 + burst * 0.08));
      coal.rotation.set(into * 4, into * 7, 0);
      coal.visible = s < 7;
      heat.value = clamp(0.35 + 0.65 * smooth(0, 1.2, s) + 0.5 * Math.max(burst, emberThing.hover));
      emberThing.at.copy(coal.position);
      const power = strength * flick * (1 + 0.9 * Math.max(burst, emberThing.hover * 0.6));
      ember.position.copy(coal.position).add(v3.set(0, mix(0.045, 0.045, into) * Math.min(k, 3), 0));
      ember.color.setRGB(1, mix(0.36, 0.47, into), mix(0.12, 0.19, into));
      ember.intensity = indoors ? power * 3.0 : 0;
      ember.castShadow = indoors;
      fire.value.set(coal.position.x, coal.position.y, coal.position.z, indoors ? Math.min(1.6, power * 3.2) : 0);
      span.value = k;
      spit.value = clamp(0.05 + burst * 0.9 + emberThing.hover * 0.4 + 0.5 * smooth(0.5, 0, Math.abs(into - 0.5)));
      sparks.visible = s < 8;
      shipThing.at.set(home.x, home.y + 0.3 * k, home.z);
      shipThing.r = 0.17 * k;

      // ---- night into morning ----
      const morning = smooth(8.6, 11.6, s);
      day.value = morning;
      blue.value = 1;
      sunAt.value.set(0.15, mix(-0.03, 0.075, smooth(9.5, 12, s)), -1).normalize();
      sun.position.copy(sunAt.value).setY(mix(0.42, 0.16, morning));
      sun.color.setRGB(mix(0.42, 1, morning), mix(0.52, 0.56, morning), mix(0.8, 0.28, morning));
      sun.intensity = mix(mix(0.12, 0.5, out), 3.2, morning);
      fill.intensity = mix(mix(0.12, 0.5, out), 1.5, morning);
      fill.color.setRGB(mix(0.05, 0.34, morning), mix(0.075, 0.27, morning), mix(0.14, 0.31, morning));
      lamps.value = 1 - smooth(0.55, 1, morning) * 0.8;
      if (sent) {
        wave.value.z += dt * 120;
        wave.value.w = Math.max(0, wave.value.w - dt * 0.28);
        if (!wave.value.w) sent = 0;
      }

      // Indoors the air only holds a little dust; outside, mist lies along the river.
      air.sun.value.copy(sunAt.value);
      air.body.value.set(mix(0.0, mix(0.0036, 0.0024, morning), out), 0.034, RIVER + 6, mix(0, 40, out));
      air.colour.value.setRGB(mix(0.020, 0.26, morning), mix(0.027, 0.215, morning), mix(0.047, 0.245, morning));
      air.glow.value.setRGB(mix(0.045, 1.0, morning), mix(0.036, 0.52, morning), mix(0.047, 0.30, morning));
      room.visible = s < 6.3;
      water.visible = fleet.visible = baskets.visible = burners.visible = s > 5.2;
      leaves[0].rotation.y = mix(0.25, 1.75, smooth(4.3, 5.1, s));
      leaves[1].rotation.y = -leaves[0].rotation.y;

      look.exposure = mix(mix(1.55, 1.25, smooth(0, 2, s)), mix(1.75, 0.95, morning), out);
      look.bloom = mix(0.7, 0.55, morning);
      look.saturation = 1.05;
      look.contrast = 0.28;
      look.vignette = mix(0.5, 0.26, out);
      if (f.wide) {
        air.bank.value.set(Math.max(l * 0.9, all * 0.74), r * 0.9, all * 0.86, 0);
        const g = mix(0.02, 1, out);
        air.bankAt.value.x = 14 * g * mix(0.1, 1, out);
        air.bankAt.value.y = mix(0.12, 46, out);
        air.bankColour.value.setRGB(mix(0.006, 0.0085, out), mix(0.0045, 0.0085, out), mix(0.0036, 0.0125, out));
        air.bankEdge.value.set(0.36 + 0.1 * all, 0.8 + 0.08 * all);
        look.veil.set(0, 0, 0, 0);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        const ownWords = f.beats.reduce((m, b) => (b.name === "arrival" || b.name === "close" ? Math.max(m, b.weight) : m), 0);
        look.veil.set(ownWords * (1 - portrait) * 0.9, 0, ownWords * portrait * 0.94, 0);
      }
      if (f.probe) return;
      size.value = renderer.domElement.height;

      // ---- the others, waking as you come ----
      if (s > 5.2) {
        const woken = mix(-150, -1400, smooth(6.6, 11, s));
        others.forEach((o, j) => {
          o.push = Math.max(0, o.push - dt * 0.25);
          const want = o.z + (o.seed - 0.5) * 160 > woken ? 1 : 0;
          o.lit += (want - o.lit) * Math.min(1, dt * 1.6);
          if (sent) { const d = Math.hypot(o.at.x - wave.value.x, o.at.z - wave.value.y) - wave.value.z; if (Math.abs(d) < 12) o.push = Math.max(o.push, wave.value.w * 0.8); }
          const h = near[j].hover, y = o.y + Math.sin(T * 0.21 + o.seed * 40) * 2.4 + h * 1.6 + smooth(9, 12, s) * o.seed * 22;
          o.at.set(o.x + Math.sin(T * 0.07 + o.seed * 9) * 3, y + 0.3 * o.s, o.z);
          m4.compose(pos.set(o.at.x, y, o.z), qt.setFromAxisAngle(UP, T * 0.03 * (o.seed - 0.5) * 3 + o.seed * 30), scl.setScalar(o.s));
          fleet.setMatrixAt(j, m4);
          baskets.setMatrixAt(j, m4);
          const burn = o.lit * (0.5 + 0.5 * Math.max(0, Math.sin(T * 0.6 + o.seed * 50)) ** 3) + h * 0.9 + o.push * 1.3;
          own.setXYZW(j, o.seed, burn, 0, 0);
          fireAt.setXYZ(j, o.at.x, y + 0.095 * o.s, o.z);
          fireOwn.setX(j, burn * (1 - 0.4 * morning));
        });
        fleet.instanceMatrix.needsUpdate = baskets.instanceMatrix.needsUpdate = own.needsUpdate = fireAt.needsUpdate = fireOwn.needsUpdate = true;
      }
      if (s > 6.4) { mirror.render(scene, camera, [water]); }
    },
    dispose: () => { mirror.dispose(); glow.dispose(); inside.length = 0; },
  };
}
