/**
 * The connected metropolis: one avenue through a large city on a wet night, and
 * the landmark at its end. At first the districts keep their own hours, half of
 * them dark; as the page goes on ember lines run from roof to roof, and by the
 * end every window falls into the same slow step.
 *
 * Buildings, vehicles and railway: tools/worlds/metropolis.py. The rooms behind
 * the windows are worked out in the shader, so a thousand buildings cost a few
 * draws. Metres; the avenue runs towards -z; s is the page's timeline.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  Vector4,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir } from "../air";
import { createFinish, createLook } from "../finish";
import { createMirror, MIRROR_GLSL } from "../mirror";
import type { Thing, World, WorldKit } from "../runtime";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

const AVENUE = 21; // half its width, building line to centre
const LOT = 37, STREET = 18, PITCH = LOT * 2 + STREET;
const END = -1000; // where the landmark stands
const DECK = 14.98; // top of the rails

/** What each stop looks from, and at. */
const FROM: [number, number, number][] = [[34, 176, 176], [6, 118, 20], [-7, 70, -110], [7, 56, -232], [-7, 46, -350], [6, 52, -462], [0, 78, -545], [-8, 88, -628], [15.4, 3.1, -704], [-15.2, 3.0, -796], [-9, 122, -742], [0, 232, -588], [0, 252, -520]];
const AT: [number, number, number][] = [[-10, 74, -420], [0, 88, -420], [0, 52, -420], [0, 46, -540], [0, 48, -660], [0, 62, -780], [0, 66, -900], [0, 84, -940], [1, 13, -860], [0, 26, -930], [0, 160, -1000], [0, 206, -1000], [0, 222, -1000]];

const NOISE = /* glsl */ `
float h1(float n) { return fract(sin(n) * 43758.5453); }
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
`;
/** How awake the city is around a point: x where the light has reached along the avenue, y the shared step, z..w a wave sent out by a click. */
const CITY = /* glsl */ `
uniform vec4 uCity; uniform vec4 uWave; uniform vec4 uTouch;
float woken(vec2 p) { return smoothstep(-90.0, 60.0, p.y - uCity.x - abs(p.x) * 0.55); }
float rippled(vec3 p) { float d = distance(p, uWave.xyz) - uWave.w * 150.0; return exp(-d * d / 420.0) * exp(-uWave.w * 0.55) * step(0.001, uWave.w); }
`;
const FACE_VERT = "attribute float seed; varying vec3 vP; varying vec3 vNo; varying float vSeed; varying vec3 vMid;\n";
const FACE_MOVE = "vP = transformed * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vNo = normal; vSeed = seed; vMid = (toWorld * vec4(0.0, 0.0, 0.0, 1.0)).xyz;";
const FACE_FRAG = `varying vec3 vP; varying vec3 vNo; varying float vSeed; varying vec3 vMid; uniform vec4 uBay; vec3 glowing;\n${NOISE}\n${CITY}`;

/**
 * A wall with rooms behind it. uBay: bay and floor in metres, then the share of each that is glass.
 * Close to, a ray is followed into a box of a room; far off, the same rooms blur into their average.
 */
const FACE = /* glsl */ `{
  glowing = vec3(0.0); vec3 n = normalize(vNo);
  vec3 stone = mix(mix(vec3(0.30, 0.25, 0.21), vec3(0.36, 0.21, 0.15), step(0.55, h1(vSeed * 91.7))), vec3(0.17, 0.18, 0.20), step(0.8, h1(vSeed * 37.1)));
  diffuseColor.rgb = stone * (0.72 + 0.5 * n2(vP.xy * 0.4 + vP.zz * 0.4));
  if (abs(n.y) < 0.75) {
    vec3 t = normalize(cross(vec3(0.0, 1.0, 0.0), n)); vec2 q = vec2(dot(vP, t) + 400.0, vP.y), g = uBay.xy, c = floor(q / g), f = fract(q / g), px = fwidth(q / g);
    vec2 e = vec2(0.5) - 0.5 * uBay.zw, a = smoothstep(e - px, e + px, f) * smoothstep(e - px, e + px, 1.0 - f); float blur = clamp(max(px.x, px.y) * 1.3 - 0.25, 0.0, 1.0);
    float win = mix(a.x * a.y, uBay.z * uBay.w, blur);
    vec2 room = vec2(floor(q.x / (g.x * (uBay.z > 0.8 ? 3.0 : 1.0))), c.y); float side = dot(n, vec3(3.1, 0.0, 7.7)) + vSeed * 61.0;
    float r = h2(room + side * 13.0), late = h2(room.yy + side), wake = woken(vMid.xz), own = step(0.42, h1(vSeed * 17.3 + 2.0));
    float busy = mix(0.045 + 0.13 * own, 0.34, wake) + 0.25 * step(0.86, late) * mix(own, 1.0, wake);
    float on = smoothstep(r - 0.03, r + 0.03, busy);
    // In step: whole floors lift and settle together, travelling up every tower at once.
    float beat = 0.5 + 0.5 * sin(vP.y * 0.085 - uTime * 1.1); on = mix(on, max(on * 0.45, smoothstep(0.35, 0.95, beat) * step(r, 0.9)), uCity.y);
    float near = distance(vMid.xz, uTouch.xy); float lift = uTouch.z * smoothstep(34.0, 12.0, near); on = max(on, lift * step(r, 0.82) * smoothstep(0.0, 0.3, lift * 1.4 - vP.y / 190.0 + 0.1)); on = max(on, rippled(vec3(vMid.x, vP.y, vMid.z)) * step(r, 0.85));
    float mean = mix(on, busy, blur * (1.0 - uCity.y) * (1.0 - lift));
    vec3 lampC = mix(vec3(1.0, 0.62, 0.30), mix(vec3(1.0, 0.80, 0.56), vec3(0.66, 0.82, 1.0), step(0.86, h2(room + 5.0))), step(0.45, h2(room + side)));
    float inside = 0.8;
    if (blur < 0.9) {
      vec3 v = normalize(vWorld - cameraPosition); float nz = max(-dot(v, normalize(vWide)), 0.05); vec2 s = vec2(dot(v, normalize(vAlong)), v.y) / nz; // how far sideways for each metre in
      vec2 o = (f - 0.5) * g; float w = g.x * (uBay.z > 0.8 ? 3.0 : 1.0); o.x = (fract(q.x / w) - 0.5) * w; vec2 hit = (vec2(w, g.y) * 0.5 * sign(s) - o) / (abs(s) + 1e-3) * sign(s); float deep = min(min(hit.x, hit.y), 5.0); vec3 p = vec3(o + s * deep, deep);
      float back = step(4.99, deep), roof = step(hit.y, min(hit.x, 5.0)) * step(0.0, s.y), floor_ = step(hit.y, min(hit.x, 5.0)) * step(s.y, 0.0);
      float strip = smoothstep(0.32, 0.22, abs(p.x)) * roof * 4.0, desk = back * step(p.y, -g.y * 0.22) * step(0.35, h2(floor(p.xy * vec2(1.1, 1.0)) + room));
      inside = mix(0.42 + 0.42 * back + strip - 0.18 * floor_ - 0.45 * desk - 0.03 * deep, 0.8, blur); float blind = step(0.72, h2(room + 21.0)) * step(0.52 - 0.3 * h2(room + 8.0), f.y); inside *= mix(1.0, 0.42, blind);
    }
    glowing = lampC * win * mean * inside * (0.55 + 0.75 * h2(room + 3.0)) * mix(1.15, 1.7, step(vP.y, 6.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.024, 0.032), win);
    // Glass mirrors the far glow of the street and the sky.
    vec3 v2 = normalize(vWorld - cameraPosition), rf = reflect(v2, normalize(vWide)); float fres = 0.05 + 0.95 * pow(1.0 - max(-dot(v2, normalize(vWide)), 0.0), 5.0);
    glowing += win * fres * mix(vec3(0.42, 0.20, 0.085), vec3(0.035, 0.055, 0.095), smoothstep(-0.15, 0.35, rf.y)) * (1.0 - 0.5 * mean);
  }
}\n`;
const FACE_LIGHT = /* glsl */ `reflectedLight.indirectDiffuse += diffuseColor.rgb * (vec3(1.0, 0.50, 0.20) * 0.62 * exp(-vWorld.y / 15.0) + vec3(0.5, 0.34, 0.24) * 0.05); totalEmissiveRadiance += glowing;\n`;

export async function metropolis(kit: WorldKit): Promise<World> {
  const { tier, renderer } = kit;
  const parts = await kit.meshes("city");
  const scene = new Scene(), camera = new PerspectiveCamera(46, 1.6, 0.5, 2600);
  const air = createAir();
  air.sun.value.set(0, 0.06, -1).normalize();
  air.focus.value = 3;
  air.bankAt.value.set(16, 60, 1, 1);
  air.bankColour.value.setRGB(0.0045, 0.0065, 0.011);
  air.bankEdge.value.set(0.36, 0.8);

  const moon = new DirectionalLight(0x9db6e0, 0.62);
  moon.position.set(-0.5, 0.7, 0.35);
  const above = new HemisphereLight(0x2b3a58, 0x2a1a10, 0.75);
  scene.add(moon, moon.target, above);

  const city = { value: new Vector4(200, 0, 0, 0) }, wave = { value: new Vector4(0, 0, 0, 0) }, touch = { value: new Vector4(0, 0, 0, 0) };
  const shared = { uCity: city, uWave: wave, uTouch: touch };
  const face = (bay: number, floor: number, wide: number, tall: number) =>
    inAir(new MeshLambertMaterial({ color: 0xffffff }), air, {
      key: "face",
      vert: `${FACE_VERT} varying vec3 vWide; varying vec3 vAlong;`,
      move: `${FACE_MOVE} vWide = normalize(mat3(toWorld) * normal); vAlong = normalize(cross(vec3(0.0, 1.0, 0.0), vWide) + vec3(1e-5));`,
      frag: `varying vec3 vWide; varying vec3 vAlong; ${FACE_FRAG}`,
      colour: FACE,
      light: FACE_LIGHT,
      uniforms: { ...shared, uBay: { value: new Vector4(bay, floor, wide, tall) } },
    });
  const wall = face(3.1, 3.7, 0.52, 0.58), glass = face(1.55, 3.7, 0.93, 0.82);
  const metal = inAir(new MeshLambertMaterial({ color: 0x2a2b2e }), air, {
    key: "metal",
    vert: "", frag: `${NOISE}${CITY}`,
    light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.50, 0.20) * 0.75 * exp(-vWorld.y / 15.0);\n",
    uniforms: shared,
  });
  const lit = inAir(new MeshLambertMaterial({ color: 0x000000 }), air, { key: "lit", frag: `${NOISE}${CITY}`, light: "{ float k = woken(vWorld.xz); totalEmissiveRadiance += mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.36, 0.12), 0.55) * mix(0.9, 2.6, k); }\n", uniforms: shared });
  const paint = inAir(new MeshLambertMaterial({ color: 0xffffff }), air, { key: "paint", light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.55, 0.26) * 0.7;\n" });
  const skin: Record<string, MeshLambertMaterial> = { wall, glass, metal, lit, paint };

  // ---- the plan of the city ----
  const rnd = seeded(4711), kinds = ["slab", "deco", "shard", "brick", "terrace", "low", "twin", "hq"] as const;
  const put: Record<string, { m: Matrix4; seed: number }[]> = Object.fromEntries(kinds.map((k) => [k, []]));
  const far: { m: Matrix4; seed: number }[] = [];
  const roofs: Vector3[] = [];
  const turn = new Quaternion(), UP = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1);
  const tops: Record<string, number> = { slab: 126, deco: 197, shard: 180, brick: 66, terrace: 60, low: 26, twin: 108, hq: 315 };
  const across = tier === 2 ? 7 : 5;
  for (let bx = 0; bx < across * 2; bx++) {
    const right = bx >= across, n = right ? bx - across : across - 1 - bx, sx = right ? 1 : -1, x0 = sx * (AVENUE + LOT + n * PITCH);
    for (let bz = 0; bz < 17; bz++) {
      const z0 = 215 - bz * PITCH;
      for (let l = 0; l < 4; l++) {
        const x = x0 + (l % 2 ? 0.5 : -0.5) * LOT, z = z0 + (l < 2 ? 0.5 : -0.5) * LOT, r = rnd(), seed = rnd();
        if (Math.abs(x) < 62 && Math.abs(z - END) < 66) continue; // the landmark's own square
        const front = Math.abs(x) < AVENUE + LOT;
        // Tall along the avenue and round the landmark, lower between, tall again in a second cluster.
        const tall = (front ? 0.62 : 0.26) + 0.3 * Math.exp(-(((z - END) / 260) ** 2)) + 0.22 * Math.sin(x * 0.011 + 1) * Math.sin(z * 0.009);
        const kind = r < tall * 0.34 ? "shard" : r < tall * 0.62 ? "deco" : r < tall * 0.86 ? "slab" : r < tall ? "twin" : r < tall + (1 - tall) * 0.42 ? "brick" : r < tall + (1 - tall) * 0.78 ? "terrace" : "low";
        const faces = front ? (sx > 0 ? -Math.PI / 2 : Math.PI / 2) : l < 2 ? 0 : Math.PI;
        const h = mix(0.86, 1.12, rnd());
        if (Math.abs(x) > 260 || z > 150) {
          const w = mix(22, 32, rnd()), top = tops[kind] * 0.86 * h;
          far.push({ m: new Matrix4().compose(new Vector3(x, 0, z), turn.identity(), new Vector3(w, top, mix(20, 32, rnd()))), seed });
          continue;
        }
        put[kind].push({ m: new Matrix4().compose(new Vector3(x, 0, z), turn.setFromAxisAngle(UP, faces), new Vector3(1, h, 1)), seed });
        if (front && tops[kind] > 100 && z < 60) roofs.push(new Vector3(x, tops[kind] * h - (kind === "deco" ? 26 : 8), z));
      }
    }
  }
  put.hq.push({ m: new Matrix4().makeTranslation(0, 0, END), seed: 0.31 });

  const plant = (geometry: BufferGeometry, material: MeshLambertMaterial, list: { m: Matrix4; seed: number }[]) => {
    const g = geometry.clone(), mesh = new InstancedMesh(g, material, list.length);
    g.setAttribute("seed", new InstancedBufferAttribute(new Float32Array(list.map((q) => q.seed)), 1));
    list.forEach((q, i) => mesh.setMatrixAt(i, q.m));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  for (const k of kinds) for (const p of parts.get(k) ?? []) plant(p.geometry, skin[p.material], put[k]);
  const block = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  plant(block, wall, far.filter((_, i) => i % 2 === 0));
  plant(block, glass, far.filter((_, i) => i % 2 === 1));

  // ---- the railway down the middle, lamps, footbridges ----
  const rail: { m: Matrix4; seed: number }[] = [];
  for (let z = 240; z > END + 70; z -= 24) rail.push({ m: new Matrix4().makeTranslation(0, 0, z), seed: 0.2 });
  for (const p of parts.get("track") ?? []) plant(p.geometry, p.material === "wall" ? metal : skin[p.material], rail);
  const posts: { m: Matrix4; seed: number }[] = [];
  for (let z = 200; z > END + 60; z -= 30) for (const e of [-1, 1]) posts.push({ m: new Matrix4().compose(new Vector3(e * 16.6, 0, z + e * 7), turn.setFromAxisAngle(UP, e * Math.PI / 2), one), seed: 0 });
  for (const p of parts.get("lamp") ?? []) plant(p.geometry, skin[p.material], posts);
  const spans = [[-90, 30], [-338, 41], [-575, 27], [-742, 36]].map(([z, y]) => ({ m: new Matrix4().compose(new Vector3(0, y, z), turn.identity(), new Vector3(AVENUE * 2 + 6, 1, 1)), seed: z / 97 }));
  for (const p of parts.get("bridge") ?? []) plant(p.geometry, skin[p.material], spans);

  // ---- the ground ----
  const mirror = createMirror(renderer, { y: 0, scale: tier === 2 ? 0.45 : 0.3, all: true });
  const wet = { value: 0 };
  const ground = new Mesh(
    new PlaneGeometry(2600, 2400, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -480),
    new ShaderMaterial({
      uniforms: { ...airUniforms(air), ...shared, ...mirror.uniforms, uWet: wet },
      vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `varying vec3 vWorld; uniform float uWet; ${AIR_GLSL} ${NOISE} ${CITY} ${MIRROR_GLSL}
        float band(float x, float a, float w) { float p = fwidth(x); return smoothstep(a + w + p, a + w - p, x) * smoothstep(a - w - p, a - w + p, x); }
        void main() { vec2 p = vWorld.xz; float ax = abs(p.x);
          float zc = mod(p.y - 215.0 + ${LOT}.0 + ${STREET / 2}.0, ${PITCH}.0) - ${STREET / 2}.0; // 0 in the middle of a cross street
          float xc = ax < ${AVENUE}.0 ? 99.0 : mod(ax - ${AVENUE}.0 - ${LOT * 2}.0, ${PITCH}.0) - ${STREET / 2}.0; xc = ax < ${AVENUE + LOT * 2}.0 && ax > ${AVENUE}.0 ? 99.0 : abs(xc); zc = abs(zc);
          float ave = 1.0 - smoothstep(14.9, 15.1, ax), cross_ = 1.0 - smoothstep(6.9, 7.1, zc), side = 1.0 - smoothstep(6.9, 7.1, xc), road = max(ave, max(cross_, side));
          float grain = n2(p * 6.0) * 0.4 + n2(p * 1.7) * 0.35 + n2(p * 0.21) * 0.45;
          vec3 c = mix(vec3(0.115, 0.105, 0.098) * (0.8 + 0.35 * step(0.04, fract(p.x / 1.5)) * step(0.04, fract(p.y / 1.5))), vec3(0.032, 0.033, 0.036), road) * (0.6 + 0.6 * grain);
          float dash = step(0.45, fract(p.y / 9.0)), paint = max(band(ax, 8.1, 0.07) * dash, max(band(ax, 3.4, 0.07), band(ax, 14.2, 0.07))) * ave * (1.0 - cross_);
          paint = max(paint, step(0.5, fract(p.x / 1.1)) * band(zc, 9.2, 1.5) * ave * step(3.6, ax)); paint = max(paint, band(zc, 0.0, 0.08) * step(0.5, fract(p.x / 7.0)) * cross_ * (1.0 - ave));
          c = mix(c, vec3(0.42, 0.40, 0.36), paint * (0.45 + 0.4 * grain) * 0.8);
          // Lamplight falls in pools under the lamps; between the towers it is only the glow of the street.
          float z1 = mod(p.y - 200.0 - 7.0 * sign(p.x) + 15.0, 30.0) - 15.0; float pool = exp(-(z1 * z1 + (ax - 14.4) * (ax - 14.4)) / 46.0) * step(ax, 24.0);
          vec3 light = vec3(1.0, 0.56, 0.24) * (pool * 2.3 + 0.32 * exp(-max(ax - 18.0, 0.0) / 30.0) + 0.17 + 0.10 * road);
          vec3 v = vWorld - cameraPosition; float d = length(v); v /= d; float puddle = smoothstep(0.46, 0.60, n2(p * 0.17) * 0.6 + n2(p * 0.61) * 0.4 + 0.1 * road);
          vec3 col = c * light;
          float f = 0.04 + 0.96 * pow(1.0 - max(-v.y, 0.0), 5.0), rough = mix(3.6, 0.6, puddle);
          vec2 lift = (vec2(n2(p * 3.1), n2(p * 3.1 + 40.0)) - 0.5) * mix(0.016, 0.006, puddle);
          vec4 m = mirrored(vWorld, lift, rough); col = mix(col, col * 0.75 + m.rgb * mix(0.55, 1.0, puddle) * m.a, uWet * clamp(f * 1.6 + 0.10 + 0.12 * puddle, 0.0, 0.92) * mix(0.55, 1.0, road));
          // From the air there is no sharp reflection, only the light the wet street gives back.
          col += (1.0 - uWet) * road * vec3(1.0, 0.50, 0.19) * (0.10 + 0.32 * ave * (0.6 + 0.8 * n2(vec2(p.x * 0.7, p.y * 0.05)))) * mix(0.55, 1.0, woken(p));
          col += rippled(vWorld) * vec3(1.0, 0.36, 0.10) * 0.9 * road;
          gl_FragColor = vec4(throughAir(col, vWorld), 1.0); }`,
    }),
  );
  ground.frustumCulled = false;
  scene.add(ground);

  // ---- sky ----
  const dawn = { value: 0 };
  const sky = new Mesh(
    new SphereGeometry(2200, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { ...airUniforms(air), uDawn: dawn },
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); }",
      fragmentShader: `varying vec3 vDir; uniform float uDawn; ${AIR_GLSL} ${NOISE} void main() { vec3 d = normalize(vDir); float y = max(d.y, 0.0), a = max(dot(normalize(vec3(d.x, 0.0, d.z)), vec3(0.0, 0.0, -1.0)), 0.0);
        vec2 q = d.xz / (y + 0.16); float c = n2(q * 1.2 + uTime * 0.004) * 0.5 + n2(q * 2.7 - uTime * 0.006) * 0.3 + n2(q * 6.1) * 0.2, cloud = smoothstep(0.42, 0.78, c) * smoothstep(0.02, 0.16, y);
        vec3 k = mix(vec3(0.030, 0.041, 0.066), vec3(0.006, 0.010, 0.021), smoothstep(0.0, 0.55, y));
        // The city lights its own clouds from below.
        k += vec3(0.115, 0.052, 0.024) * exp(-y * 7.0) + cloud * vec3(0.050, 0.030, 0.022) * exp(-y * 2.2);
        k += uDawn * a * a * (vec3(1.25, 0.42, 0.13) * exp(-y * 9.0) + vec3(0.22, 0.13, 0.15) * exp(-y * 3.0) * (0.6 + 0.8 * cloud));
        float st = step(0.9975, h2(floor(d.xy / (1.0 + d.z * 0.1) * 420.0))) * (1.0 - cloud) * smoothstep(0.12, 0.4, y); k += st * 0.32 * (1.0 - uDawn);
        gl_FragColor = vec4(banked(k, 999.0), 1.0); }`,
    }),
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky);

  // ---- traffic: every car is a real car near you and a pair of lights far away ----
  const CARS = tier === 2 ? 300 : 170;
  type Car = { along: "x" | "z"; lane: number; dir: number; o: number; v: number };
  const cars: Car[] = [];
  for (let i = 0; i < CARS; i++) {
    const main = i < CARS * 0.62;
    // Each lane keeps one speed and its own places, so nobody drives through anybody.
    if (main) {
      const inner = i % 4 < 2, d = i % 2 ? 1 : -1, slot = Math.floor(i / 4), n = Math.ceil((CARS * 0.62) / 4);
      cars.push({ along: "z", lane: -d * (inner ? 5.7 : 10.9), dir: d, o: ((slot + 0.62 * rnd()) / n) * 1300, v: inner ? 13.5 : 10.5 });
    } else {
      const k = i - Math.ceil(CARS * 0.62), row = k % 26, slot = Math.floor(k / 26), n = Math.ceil((CARS * 0.38) / 26);
      cars.push({ along: "x", lane: 215 + LOT + STREET / 2 - PITCH * (1 + (row >> 1)) + (row % 2 ? 1 : -1) * 3.2, dir: row % 2 ? 1 : -1, o: ((slot + 0.7 * rnd()) / n) * 1000, v: 8 + (row % 5) });
    }
  }
  const bodies = (parts.get("car") ?? []).map((p) => {
    const m = new InstancedMesh(p.geometry, p.material === "paint" ? paint : p.material === "glass" ? metal : p.material === "lit" ? inAir(new MeshLambertMaterial({ color: 0 }), air, { key: "carlit", vert: "varying float vEnd;", move: "vEnd = position.z;", frag: "varying float vEnd;", light: "totalEmissiveRadiance += vEnd > 0.0 ? vec3(6.0, 5.2, 4.0) : vec3(3.4, 0.16, 0.05);\n" }) : metal, CARS);
    m.frustumCulled = false;
    if (p.material === "paint") cars.forEach((_, i) => m.setColorAt(i, new Color([0x8f8b84, 0x1d2023, 0x36424e, 0xb7b2a8, 0x54200f, 0x23272b][i % 6])));
    scene.add(m);
    return m;
  });
  const beams = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0.06, 0.5), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air) }, vertexShader: "varying vec2 vU; varying vec3 vWorld; void main() { vU = uv; vec4 w = instanceMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying vec2 vU; varying vec3 vWorld; ${AIR_GLSL} void main() { float x = abs(vU.x - 0.5) * 2.0, z = 1.0 - vU.y; float a = smoothstep(1.0, 0.1, x / (0.25 + z * 0.75)) * exp(-z * 3.4) * smoothstep(0.0, 0.06, z); gl_FragColor = vec4(vec3(1.0, 0.86, 0.66) * a * 0.36 * (1.0 - airAmount(vWorld)), 1.0); }` }), CARS);
  beams.frustumCulled = false;
  scene.add(beams);
  const dots = new BufferGeometry(), dotAt = new Float32BufferAttribute(new Float32Array(CARS * 6), 3), dotDir = new Float32BufferAttribute(new Float32Array(CARS * 6), 3), dotKind = new Float32BufferAttribute(new Float32Array(CARS * 2).map((_, i) => i % 2), 1);
  dots.setAttribute("position", dotAt);
  dots.setAttribute("facing", dotDir);
  dots.setAttribute("kind", dotKind);
  const size = { value: 900 };
  const lights = new Points(dots, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uSize: size }, vertexShader: "attribute vec3 facing; attribute float kind; uniform float uSize; varying float vA; varying float vK; varying vec3 vWorld; void main() { vWorld = position; vec4 v = viewMatrix * vec4(position, 1.0); float d = -v.z; vK = kind; vec3 c = normalize(cameraPosition - position); vA = smoothstep(-0.1, 0.6, dot(c, facing)) * smoothstep(14.0, 60.0, d); gl_PointSize = clamp(uSize * 1.7 / d, 1.6, 26.0); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; varying float vK; varying vec3 vWorld; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 5.0) * vA; vec3 c = vK < 0.5 ? vec3(2.6, 2.1, 1.5) : vec3(2.2, 0.12, 0.03); gl_FragColor = vec4(c * a * (1.0 - 0.75 * airAmount(vWorld)) * (1.0 - 0.8 * bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  lights.frustumCulled = false;
  scene.add(lights);

  // ---- two trains, which pass every so often and lead the eye down the line ----
  const TRAIN = 5, trains = [{ x: 2.2, dir: -1, at: 260, hurry: 0 }, { x: -2.2, dir: 1, at: -760, hurry: 0 }];
  const wagons = (parts.get("train") ?? []).map((p) => {
    const m = new InstancedMesh(p.geometry, p.material === "paint" ? inAir(new MeshLambertMaterial({ color: 0xcfc8ba }), air, { key: "wagon", light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.6, 0.32) * 0.22;\n" }) : p.material === "glass" ? inAir(new MeshLambertMaterial({ color: 0 }), air, { key: "cabin", light: "totalEmissiveRadiance += vec3(1.9, 1.35, 0.78);\n" }) : p.material === "lit" ? inAir(new MeshLambertMaterial({ color: 0 }), air, { key: "stripe", light: "totalEmissiveRadiance += vec3(3.2, 0.85, 0.20);\n" }) : metal, TRAIN * 2);
    m.frustumCulled = false;
    scene.add(m);
    return m;
  });

  // ---- the lines that connect it all ----
  roofs.sort((a, b) => b.z - a.z);
  const chain: Vector3[] = [];
  for (const r of roofs) if (!chain.length || (chain[chain.length - 1].z - r.z > 42 && Math.sign(r.x) !== Math.sign(chain[chain.length - 1].x))) chain.push(r);
  const crown = new Vector3(0, 226, END + 6);
  const link = { value: 0 };
  const cable = (a: Vector3, b: Vector3, from: number, to: number) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.y += Math.min(26, a.distanceTo(b) * 0.16);
    const m = new Mesh(new TubeGeometry(new CatmullRomCurve3([a, a.clone().lerp(mid, 0.55).setY(mix(a.y, mid.y, 0.76)), mid, b.clone().lerp(mid, 0.55).setY(mix(b.y, mid.y, 0.76)), b]), 36, 0.2, 5), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uLink: link, uSpan: { value: [from, to] } }, vertexShader: "varying vec2 vU; varying vec3 vWorld; uniform vec2 uSpan; void main() { vU = vec2(mix(uSpan.x, uSpan.y, uv.x), uv.x); vWorld = position; vec3 n = normal; float d = distance(position, cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(position + n * max(0.0, d * 0.0009 - 0.12), 1.0); }", fragmentShader: `varying vec2 vU; varying vec3 vWorld; uniform float uLink; ${AIR_GLSL} void main() { float on = smoothstep(uLink, uLink - 0.012, vU.x), head = exp(-abs(vU.x - uLink) * 90.0) * step(0.002, uLink) * step(uLink, 0.999); float run = pow(0.5 + 0.5 * sin(vU.y * 9.0 - uTime * 2.6), 14.0); vec3 c = vec3(1.0, 0.27, 0.07) * (0.75 + 2.6 * run) * on + vec3(1.0, 0.6, 0.3) * 5.0 * head; gl_FragColor = vec4(c * (1.0 - 0.6 * airAmount(vWorld)) * (1.0 - 1.0 * smoothstep(0.0, 0.34, bankShare(gl_FragCoord.xy / uBankAt.zw))), 1.0); }` }));
    m.frustumCulled = false;
    scene.add(m);
  };
  const legs = [...chain, crown];
  legs.slice(1).forEach((b, i) => cable(legs[i], b, i / (legs.length - 1), (i + 1) / (legs.length - 1)));
  // Near the end the rest of the skyline ties in as well.
  roofs.filter((r) => !chain.includes(r)).slice(0, 14).forEach((r) => cable(r, crown, 0.93, 1));

  // ---- red lights on the tall roofs ----
  const mast = new BufferGeometry();
  const masts = [...put.shard, ...put.deco, ...put.slab].map((q) => new Vector3().setFromMatrixPosition(q.m).setY((put.deco.includes(q) ? 226 : put.shard.includes(q) ? 184 : 122) * q.m.elements[5]));
  mast.setAttribute("position", new Float32BufferAttribute(masts.flatMap((v) => v.toArray()), 3));
  const beacons = new Points(mast, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), ...shared, uSize: size }, vertexShader: "uniform float uSize, uTime; uniform vec4 uCity; varying float vA; void main() { vec4 v = viewMatrix * vec4(position, 1.0); float own = fract(sin(dot(position.xz, vec2(12.9, 78.2))) * 437.0); vA = pow(0.5 + 0.5 * sin(uTime * 1.9 + own * 6.28 * (1.0 - uCity.y)), 6.0); gl_PointSize = clamp(uSize * 2.6 / -v.z, 2.0, 18.0); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; ${AIR_GLSL} void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(2.4, 0.10, 0.04) * exp(-r * r * 5.0) * vA * (1.0 - 0.8 * bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  beacons.frustumCulled = false;
  scene.add(beacons);

  // ---- the helicopter that goes ahead of you, with its searchlight ----
  const heli = new Group();
  const rotor = { value: 0 };
  for (const p of parts.get("heli") ?? []) heli.add(new Mesh(p.geometry, p.material === "paint" ? inAir(new MeshLambertMaterial({ color: 0x8a3a20 }), air, { key: "heli", light: "reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.0, 0.72, 0.5) * 0.22;\n" }) : p.material === "lit" ? lit : inAir(new MeshLambertMaterial({ color: 0x2a2b2e }), air, { key: "blade", vert: "uniform float uRotor;", move: "if (position.y > 3.0) { float a = uRotor; vec2 q = transformed.xz - vec2(0.0, -0.1); transformed.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q + vec2(0.0, -0.1); }", uniforms: { uRotor: rotor } })));
  scene.add(heli);
  const cone = new Mesh(new ConeGeometry(1, 1, 28, 1, true).translate(0, -0.5, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: BackSide, blending: AdditiveBlending, uniforms: { ...airUniforms(air) }, vertexShader: "varying float vH; varying vec3 vWorld; varying vec3 vN; void main() { vH = -position.y; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `varying float vH; varying vec3 vWorld; varying vec3 vN; ${AIR_GLSL} void main() { float e = abs(dot(normalize(vN), normalize(cameraPosition - vWorld))); gl_FragColor = vec4(vec3(1.0, 0.90, 0.74) * e * e * e * pow(1.0 - vH, 1.6) * 0.15 * (1.0 - 0.9 * bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  cone.frustumCulled = false;
  scene.add(cone);

  // ---- rain, seen only where there is light behind it ----
  const drops: number[] = [], tail: number[] = [];
  for (let i = 0; i < (tier === 2 ? 1300 : 500); i++) {
    const a = [rnd(), rnd(), rnd()];
    drops.push(...a, ...a);
    tail.push(0, 1);
  }
  const rainGeo = new BufferGeometry();
  rainGeo.setAttribute("position", new Float32BufferAttribute(drops, 3));
  rainGeo.setAttribute("tail", new Float32BufferAttribute(tail, 1));
  const fall = { value: 0 };
  const rain = new LineSegments(rainGeo, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uFall: fall }, vertexShader: "attribute float tail; uniform float uTime; varying float vA; void main() { vec3 box = vec3(34.0, 20.0, 34.0), p = position * box; p.y -= uTime * (15.0 + position.x * 4.0); p.x += uTime * 1.1; p = mod(p - cameraPosition, box) - box * 0.5 + cameraPosition; p.y += tail * 0.55; p.x -= tail * 0.04; vec4 v = viewMatrix * vec4(p, 1.0); vA = smoothstep(17.0, 5.0, -v.z) * smoothstep(1.0, 3.0, -v.z) * (1.0 - 0.8 * tail); gl_Position = projectionMatrix * v; }", fragmentShader: `varying float vA; uniform float uFall; ${AIR_GLSL} void main() { gl_FragColor = vec4(vec3(0.62, 0.58, 0.54) * vA * uFall * 0.30 * (1.0 - 0.85 * bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  rain.frustumCulled = false;
  scene.add(rain);

  // ---- picture ----
  const look = createLook();
  look.shade = new Color(0.004, 0.007, 0.012);
  look.veilColour.set(0x0c0f14);
  const finish = createFinish(renderer, air, look, { steps: 0, reach: 0, detail: tier === 2 ? 0.8 : 0.8, bloom: true, knee: 1.0 });

  // ---- what answers the pointer: whole towers, the trains, the helicopter ----
  let stop = 0, sent = 0, spin = 0;
  const from = new CatmullRomCurve3(FROM.map((p) => new Vector3(...p)), false, "centripetal"), to = new CatmullRomCurve3(AT.map((p) => new Vector3(...p)), false, "centripetal");
  const LAST = FROM.length - 1;
  const eye = new Vector3(), aim = new Vector3(), q = new Vector3(), lead = new Vector3(), goal = new Vector3(), way = new Vector3(), m4 = new Matrix4(), qt = new Quaternion(), pos = new Vector3(), scl = new Vector3();
  const towers: (Thing & { mid: Vector3 })[] = [...put.slab, ...put.deco, ...put.shard, ...put.twin, ...put.hq]
    .filter((t) => Math.abs(t.m.elements[12]) < AVENUE + LOT)
    .map((t) => {
      const mid = new Vector3().setFromMatrixPosition(t.m);
      return { mid, at: mid.clone().setY(60), r: 17, hover: 0, on: () => mid.z < eye.z - 34 && mid.z > eye.z - 330, act: () => (wave.value.set(mid.x, 40, mid.z, 0.002), (sent = 1)) };
    });
  const trainThings: Thing[] = trains.map((t) => ({ at: new Vector3(), r: 5, hover: 0, on: () => stop > 0.8, act: () => (t.hurry = 1) }));
  const heliThing: Thing = { at: heli.position, r: 5, hover: 0, act: () => (spin = 1) };
  const at = (c: CatmullRomCurve3, s: number, out: Vector3) => c.getPoint(clamp(s / LAST), out);

  return {
    scene,
    camera,
    finish,
    things: [heliThing, ...trainThings, ...towers],
    keys: { arrival: 0, numbers: [0.46, 0.54], power: [0.95, 1.05], "need-0": [1.95, 2.05], "need-1": [2.95, 3.05], "need-2": [3.95, 4.05], "need-3": [4.95, 5.05], build: [5.95, 6.05], models: [6.95, 7.05], stories: [7.42, 7.52], "story-0": [7.97, 8.04], "story-1": [8.97, 9.04], mind: [9.93, 10.07], leave: 11, close: 12 },
    frame(f) {
      const s = clamp(f.at, 0, LAST), portrait = clamp((1.05 - f.aspect) / 0.3), dt = Math.min(f.dt, 0.05);
      air.time.value = f.time;
      stop = s;
      at(from, s, eye);
      at(to, s, aim);
      let l = 0, r = 0, all = 0;
      for (const b of f.beats) {
        if (b.side === "left") l = Math.max(l, b.weight);
        if (b.side === "right") r = Math.max(r, b.weight);
        if (b.side === "wide") all = Math.max(all, b.weight);
      }
      const street = smooth(7.3, 7.95, s) * (1 - smooth(9.05, 9.6, s));
      eye.y += Math.sin(f.time * 0.5) * mix(0.5, 0.02, street);
      eye.x += f.px * mix(2.4, 0.25, street);
      camera.position.copy(eye);
      camera.lookAt(aim);
      // Banking into the turns, as anything that flies does.
      at(from, Math.min(LAST, s + 0.08), q);
      const sway = clamp((q.x - eye.x) * 0.02, -0.1, 0.1) * (1 - street) * clamp(Math.abs(f.speed) * 1.6);
      camera.rotateY((l - r) * (1 - portrait) * mix(0.2, 0.24, street) - f.px * 0.03);
      camera.rotateX(-f.py * 0.02 - portrait * mix(0.2, 0.12, street));
      camera.rotateZ(-sway);
      const fov = mix(mix(46, 54, street), 60, portrait);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      camera.getWorldDirection(way);

      // ---- the city's state ----
      const step_ = smooth(9.3, 10.2, s), end = smooth(10.4, 12, s);
      city.value.set(mix(150, -900, smooth(0.6, 7.4, s)) - 500 * step_, step_ * 0.85, 0, 0);
      link.value = smooth(0.9, 9.6, s) * 0.93 + 0.07 * smooth(9.5, 10.1, s);
      dawn.value = end * 0.5;
      above.intensity = 0.75 + end * 3.2;
      above.color.setRGB(0.024 + end * 0.3, 0.042 + end * 0.12, 0.098 + end * 0.08);
      if (sent) {
        wave.value.w += dt;
        if (wave.value.w > 6) wave.value.w = sent = 0;
      }
      let hot: (typeof towers)[number] | null = null;
      for (const t of towers) {
        t.at.y = clamp(eye.y * 0.8, 14, 110);
        if (!hot || t.hover > hot.hover) hot = t;
      }
      if (hot && hot.hover > 0.01) touch.value.set(hot.mid.x, hot.mid.z, hot.hover * 1.5, 0);
      else touch.value.z = 0;

      // Haze low over the streets, clear above; it takes the colour of the lamps.
      const high = smooth(60, 200, eye.y);
      air.body.value.set(mix(0.0034, 0.0021, high) * mix(1, 0.8, street), 0.0105, 0, mix(30, 10, street));
      air.colour.value.setRGB(mix(0.034, 0.05, street) + end * 0.05, mix(0.036, 0.035, street) + end * 0.02, mix(0.05, 0.036, street) + end * 0.012);
      air.glow.value.setRGB(0.15 + end * 0.34, 0.078 + end * 0.10, 0.046 + end * 0.03);
      look.exposure = mix(1.5, 1.3, street) - end * 0.25;
      look.bloom = 0.62;
      look.saturation = 1.08;
      look.contrast = 0.3;
      look.vignette = 0.3;
      if (f.wide) {
        air.bank.value.set(Math.max(l * 0.86, all * 0.66), r * 0.86, all * 0.88, all * 0.1);
        air.bankAt.value.x = mix(16, 2, street);
        air.bankAt.value.y = mix(60, 9, street);
        air.bankEdge.value.set(0.36 + 0.16 * all, 0.8 + 0.12 * all);
        look.veil.set(0, 0, 0, 0);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        const own = f.beats.reduce((m, b) => (b.name === "arrival" || b.name === "close" ? Math.max(m, b.weight) : m), 0);
        look.veil.set(own * (1 - portrait) * 0.9, 0, own * portrait * 0.94, 0);
      }

      if (f.probe) return;
      size.value = renderer.domElement.height * 0.9;

      // ---- traffic ----
      cars.forEach((c, i) => {
        const L = c.along === "z" ? 1300 : 1000, d = (c.o + f.time * c.v * c.dir) % L, t = d < 0 ? d + L : d, x = c.along === "z" ? c.lane : t - 500, z = c.along === "z" ? 250 - 1300 + 60 + t + 0 : c.lane;
        const yaw = c.along === "z" ? (c.dir > 0 ? 0 : Math.PI) : c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        // Nothing drives through the landmark or the railway's end.
        const gone = c.along === "z" ? z < END + 66 : false;
        qt.setFromAxisAngle(UP, yaw);
        m4.compose(pos.set(x, gone ? -50 : 0, z), qt, scl.setScalar(1));
        for (const b of bodies) b.setMatrixAt(i, m4);
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        m4.compose(pos.set(x + dx * 2.2, gone ? -50 : 0, z + dz * 2.2), qt, scl.set(5.6, 1, 17));
        beams.setMatrixAt(i, m4);
        dotAt.setXYZ(i * 2, x + dx * 2.4, gone ? -50 : 0.75, z + dz * 2.4);
        dotAt.setXYZ(i * 2 + 1, x - dx * 2.4, gone ? -50 : 0.8, z - dz * 2.4);
        dotDir.setXYZ(i * 2, dx, 0, dz);
        dotDir.setXYZ(i * 2 + 1, -dx, 0, -dz);
      });
      for (const b of bodies) b.instanceMatrix.needsUpdate = true;
      beams.instanceMatrix.needsUpdate = dotAt.needsUpdate = dotDir.needsUpdate = true;

      trains.forEach((t, k) => {
        t.hurry = Math.max(0, t.hurry - dt * 0.35);
        t.at += t.dir * dt * (24 + 34 * t.hurry + 10 * trainThings[k].hover);
        // It comes back round out of sight, behind you or past the last station.
        const back = eye.z + 150, front = END + 60;
        if (t.dir < 0 && t.at < front) t.at = back + 110;
        if (t.dir > 0 && t.at > back + 110) t.at = front - 40;
        if (t.at > back + 400 || t.at < front - 60) t.at = t.dir < 0 ? back : eye.z - 240;
        for (let i = 0; i < TRAIN; i++) {
          m4.compose(pos.set(t.x, DECK, t.at - t.dir * i * 20.6), qt.setFromAxisAngle(UP, t.dir > 0 ? 0 : Math.PI), scl.setScalar(t.at - t.dir * i * 20.6 < front - 6 ? 0.001 : 1));
          for (const w of wagons) w.setMatrixAt(k * TRAIN + i, m4);
        }
        trainThings[k].at.set(t.x, DECK + 2, t.at - t.dir * 26);
      });
      for (const w of wagons) w.instanceMatrix.needsUpdate = true;

      // ---- the helicopter keeps ahead, on the side where there are no words ----
      const hold = r > l ? -1 : 1, low = street;
      goal.copy(eye).addScaledVector(way, mix(74, 120, high) + low * 40).addScaledVector(q.crossVectors(way, UP).normalize(), hold * mix(17, 9, low) + Math.sin(f.time * 0.31) * 5);
      goal.y += mix(7, 34, low) + Math.sin(f.time * 0.47) * 2.4 - high * 26;
      if (heli.position.distanceTo(goal) > 420) heli.position.copy(goal);
      lead.copy(heli.position);
      heli.position.lerp(goal, 1 - Math.exp(-dt * 1.5));
      lead.sub(heli.position).negate();
      spin = Math.max(0, spin - dt * 0.4);
      const head = Math.atan2(-way.x, -way.z) + Math.sin(f.time * 0.2) * 0.35 + spin * spin * 6.28;
      heli.rotation.set(clamp(lead.length() / Math.max(dt, 1e-3) * 0.006, 0, 0.3), head, Math.sin(f.time * 0.6) * 0.05, "YXZ");
      rotor.value += dt * 26;
      // Its light looks where you point.
      q.set(f.px * 26, -46, 0).applyAxisAngle(UP, head).addScaledVector(way, 26 + f.py * -20).normalize();
      cone.position.copy(heli.position).addScaledVector(q, 1.5);
      cone.quaternion.setFromUnitVectors(UP, q.negate());
      cone.scale.set(9, 74 + heliThing.hover * 24, 9);

      fall.value = mix(0.35, 1, street) * (1 - end);
      wet.value = smooth(46, 14, eye.y);
      if (wet.value > 0.001) {
        const seen = [rain.visible, cone.visible];
        rain.visible = cone.visible = false;
        mirror.render(scene, camera, [ground, beams]);
        [rain.visible, cone.visible] = seen;
      }
    },
  };
}
