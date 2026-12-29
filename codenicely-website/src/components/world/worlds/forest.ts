/**
 * "A way through the trees" (/non-tech-founders).
 *
 * First light in a fir forest. You walk a trail that winds so you never see far
 * ahead; an ember rope runs beside it from post to post, and at each stop a
 * lantern lights as you reach it. The trees thin out, and the trail ends at a
 * lookout with nothing in the way.
 *
 * The timeline is metres along the trail. Trees, ferns, rocks, stumps and logs
 * are CC0 photoscans (Poly Haven) prepared, planted and light-baked in Blender by
 * tools/worlds/forest.py; the posts and lanterns are modelled there.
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
  PointLight,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir, type Patch } from "../air";
import { SKY_GLSL } from "../sky";
import { createFinish, createLook } from "../finish";
import type { World, WorldKit } from "../runtime";

type Item = [number, number, number, number, number, number];
type Layout = { trail: [number, number, number][]; bounds: [number, number, number, number]; items: Record<string, Item[]> };

const UP = new Vector3(0, 1, 0);
const ROW = 13; // metres of trail per culling group
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** TEXCOORD_1 from Blender: x = where the plain bark takes over, y = light that reaches the point (GLB flips it). */
const SHADE_VERT = "attribute vec2 uv1;\nvarying vec2 vShade;\n";
const SHADE = "varying vec2 vShade;\n";
const SHADED = "reflectedLight.indirectDiffuse *= vShade.y;\n";
/** Needles and fronds let light through: lean their normals towards the sun. */
const LEAF_LIGHT = "normal = normalize(normal * 0.55 + (viewMatrix * vec4(uAirSun, 0.0)).xyz * 0.95);\n";
/** Cut-outs lose coverage in small mips: win it back so far crowns stay full. */
const KEEP_COVER = `{ vec2 tx = vMapUv * vec2(textureSize(map, 0)); vec2 dx = dFdx(tx), dy = dFdy(tx);
  diffuseColor.a *= 1.0 + max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))) * 0.09; }\n`;

export async function forest(kit: WorldKit): Promise<World> {
  const { tier } = kit;
  const [trees, floor, land, post, plan] = await Promise.all([kit.meshes("trees"), kit.meshes("floor"), kit.meshes("land"), kit.meshes("post"), kit.json<Layout>("layout")]);

  const scene = new Scene();
  const camera = new PerspectiveCamera(46, 1.6, 0.12, 420);
  const air = createAir();
  air.sun.value.set(0.3, 0.5, -0.82).normalize();
  air.colour.value.set(0xcfcdc0);
  air.glow.value.setRGB(1.3, 1.12, 0.87);
  air.focus.value = 6;

  // ---- light ----
  const HIGH = air.sun.value.clone(), LOW = new Vector3(0.34, 0.235, -0.9).normalize();
  const hemi = new HemisphereLight(0xe9e4d6, 0x4a4029, 1.9);
  const sun = new DirectionalLight(new Color(1, 0.8, 0.55), 6.2);
  scene.add(sun, sun.target, hemi);
  sun.castShadow = true;
  const S = tier === 2 ? 4096 : 2048;
  sun.shadow.mapSize.set(S, S);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 1.4;
  // One shadow map for the whole forest, drawn once: nothing that casts moves.
  sun.target.position.set(0, 2, -48);
  sun.position.copy(air.sun.value).multiplyScalar(110).add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 42, bottom: -42, near: 10, far: 230 });

  // ---- materials ----
  const mats: Record<string, Material> = {};
  const earthMap = kit.map("earth", { anisotropy: 8 });
  const barkMap = kit.map("bark");
  const swayPatch = (amount: string, extra: Partial<Patch> = {}): Partial<Patch> => ({
    vert: SHADE_VERT + (extra.vert ?? ""),
    move: `vShade = vec2(uv1.x, 1.0 - uv1.y); { vec3 o = (toWorld * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float w = uTime * 1.1 + o.x * 0.35 + o.z * 0.27;
      float a = ${amount}; transformed.x += (sin(w + position.y * 0.6) * 0.6 + sin(w * 2.7 + position.z * 3.0) * 0.4) * a; transformed.z += cos(w * 0.8 + position.x * 2.0) * a * 0.7; }`,
    ...extra,
  });
  const leaf = (map: string, tint: number, amount: string, key: string) =>
    inAir(
      new MeshLambertMaterial({ map: kit.map(map), color: tint, side: DoubleSide, alphaTest: 0.4 }),
      air,
      { key, frag: SHADE, colour: KEEP_COVER, normal: LEAF_LIGHT, light: SHADED, ...swayPatch(amount) } as Patch,
    );
  mats.twig = leaf("twig", 0xd8d6a8, "0.035 * smoothstep(3.0, 14.0, position.y) + 0.012 * length(position.xz)", "twig");
  mats.sapling = leaf("twig", 0xe2e0b6, "0.012 * position.y", "sapling");
  mats.fern = leaf("fern", 0xe6e2b0, "0.05 * position.y * position.y + 0.012 * position.y", "fern");
  mats.bark = inAir(new MeshLambertMaterial({ map: barkMap }), air, { key: "bark", vert: SHADE_VERT, frag: SHADE, move: "vShade = vec2(uv1.x, 1.0 - uv1.y);", light: SHADED });
  for (const k of "abc") {
    mats[`trunk_${k}`] = inAir(
      new MeshLambertMaterial({ map: kit.map(`trunk_${k}`, { anisotropy: 8 }), normalMap: kit.map(`trunk_${k}_n`, { data: true }), normalScale: new Vector2(1.3, 1.3) }),
      air,
      {
        key: "trunk",
        vert: `${SHADE_VERT}varying vec3 vObj; varying vec3 vObjN;\n`,
        move: "vShade = vec2(uv1.x, 1.0 - uv1.y); vObj = position; vObjN = normal;",
        frag: `${SHADE}varying vec3 vObj; varying vec3 vObjN; uniform sampler2D tBark;\n`,
        // The scan covers the foot of the trunk; above it the bark repeats, projected from the sides.
        colour: `{ vec2 n = abs(vObjN.xz); n /= max(n.x + n.y, 1e-3); vec2 s = vec2(1.4, 0.7);
          vec3 b = texture2D(tBark, vObj.zy * s).rgb * n.x + texture2D(tBark, vObj.xy * s).rgb * n.y;
          diffuseColor.rgb = mix(diffuseColor.rgb, b, vShade.x); }\n`,
        light: SHADED,
        uniforms: { tBark: { value: barkMap } },
      },
    );
  }
  const scan = (map: string, n?: string) =>
    inAir(new MeshLambertMaterial({ map: kit.map(map), normalMap: n ? kit.map(n, { data: true }) : null }), air, {
      key: `scan${n ? "n" : ""}`,
      vert: `${SHADE_VERT}varying float vTop;\n`,
      move: "vShade = vec2(uv1.x, 1.0 - uv1.y); vTop = normalize(mat3(toWorld) * normal).y;",
      frag: `${SHADE}varying float vTop; uniform sampler2D tFine;\n`,
      uniforms: { tFine: { value: earthMap } },
      // Moss settles on what faces up.
      colour: "{ vec3 e = texture2D(tFine, vWorld.xz * 0.9 + vWorld.y * 0.7).rgb; diffuseColor.rgb *= 0.35 + 3.6 * dot(e, vec3(0.33)); float m = smoothstep(0.45, 0.95, vTop + (diffuseColor.g - 0.25) * 0.8); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.86, 0.88, 0.84), vec3(0.10, 0.125, 0.03) * (0.5 + diffuseColor.g * 2.4), m * 0.72); }\n",
      light: SHADED,
    });
  mats.rock = scan("rock", "rock_n");
  mats.log = scan("log");
  mats.stump = scan("stump");
  mats.wood = inAir(new MeshLambertMaterial({ map: kit.map("wood"), color: 0xb7a68c }), air, { key: "wood" });
  mats.iron = inAir(new MeshStandardMaterial({ color: 0x2a2724, roughness: 0.5, metalness: 0.6 }), air, { key: "iron" });

  const [x0, x1, y0, y1] = plan.bounds;
  const ground = inAir(
    new MeshStandardMaterial({ map: kit.map("litter", { anisotropy: 8 }), normalMap: kit.map("litter_n", { data: true, anisotropy: 4 }), roughness: 0.95, normalScale: new Vector2(1.25, 1.25) }),
    air,
    {
      key: "ground",
      frag: `uniform sampler2D tMoss, tEarth, tEarthN, tMask; vec4 gMask;
        float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1.0, vec2(127.1, 311.7)))) * 43758.5);
          return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }\n`,
      colour: `{ vec2 g = vWorld.xz; gMask = texture2D(tMask, vMapUv);
        float n = gn(g * 0.45);
        vec3 litter = mix(texture2D(map, g * 0.42).rgb, texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * g * 0.27 + 0.4).rgb, smoothstep(0.3, 0.7, n));
        litter = mix(vec3(dot(litter, vec3(0.3, 0.6, 0.1))), litter, 0.62) * vec3(0.86, 0.74, 0.6);
        vec3 moss = texture2D(tMoss, g * 0.5).rgb * vec3(0.42, 0.5, 0.26);
        vec3 earth = texture2D(tEarth, g * 0.36).rgb * vec3(1.05, 0.92, 0.78);
        float mo = smoothstep(0.25, 0.75, gMask.b * 0.8 + (n - 0.5) * 0.5 + (litter.g - 0.2) * 0.8);
        float pa = smoothstep(0.3, 0.7, gMask.g + (litter.r - 0.25) * -0.9 * (1.0 - abs(gMask.g * 2.0 - 1.0)));
        diffuseColor.rgb = mix(mix(litter, moss, mo * 0.85), mix(earth, litter, 0.18), pa) * (0.78 + 0.4 * gn(g * 0.13 + 9.0)); }\n`,
      normal: `{ vec3 a = texture2D(normalMap, vWorld.xz * 0.42).xyz * 2.0 - 1.0, b = texture2D(tEarthN, vWorld.xz * 0.36).xyz * 2.0 - 1.0;
        vec3 t = mix(a, b, gMask.g) * vec3(1.25, 1.25, 1.0); vec3 up = inverseTransformDirection(vNormal, viewMatrix);
        normal = normalize((viewMatrix * vec4(normalize(up + vec3(t.x, 0.0, -t.y)), 0.0)).xyz); }\n`,
      light: "{ float o = gMask.r * gMask.r; reflectedLight.indirectDiffuse *= mix(0.22, 1.0, o); reflectedLight.directDiffuse *= mix(0.55, 1.0, o); }\n",
      uniforms: {
        tMoss: { value: kit.map("moss", { anisotropy: 4 }) },
        tEarth: { value: earthMap },
        tEarthN: { value: kit.map("earth_n", { data: true }) },
        tMask: { value: kit.map("ground_mask", { data: true, clamp: true, plane: true }) },
      },
    },
  );
  mats.ground = ground;

  // ---- the land ----
  for (const [name, parts] of land) {
    for (const p of parts) {
      const uv = p.geometry.attributes.uv;
      if (!uv && name === "valley") {
        const pos = p.geometry.attributes.position;
        p.geometry.setAttribute("uv", new Float32BufferAttribute(new Float32Array(pos.count * 2).fill(0.02), 2));
      }
      if (name !== "valley" && uv) {
        // The mask is addressed in metres so that quantisation can't shift it.
        const pos = p.geometry.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), (-pos.getZ(i) - y0) / (y1 - y0));
      }
      const m = new Mesh(p.geometry, ground);
      m.receiveShadow = true;
      m.name = name;
      scene.add(m);
    }
  }

  // ---- planting ----
  const q = new Quaternion(), tilt = new Quaternion(), X = new Vector3(1, 0, 0);
  const place = (i: Item, m: Matrix4) => m.compose(new Vector3(i[0], i[2], -i[1]), q.setFromAxisAngle(UP, i[3]).multiply(tilt.setFromAxisAngle(X, i[5])), new Vector3(i[4], i[4], i[4]));
  /** What is drawn: each patch of ground, near or far version, by distance along the trail. */
  const rows: { mesh: Mesh; at: number; lod?: "near" | "far"; swap: number; reach: number }[] = [];
  const M = new Matrix4();
  const matOf = (full: string, name: string): Material => {
    const kind = full.replace("far_", "");
    if (kind.startsWith("fern")) return mats.fern;
    if (kind.startsWith("rock")) return mats.rock;
    if (kind === "log" || kind === "stump") return mats[kind];
    if (kind.startsWith("sapling")) return name.includes("twig") ? mats.sapling : mats.bark;
    if (name.includes("trunk")) return mats[`trunk_${name.slice(-1)}`] ?? mats.trunk_a;
    return name.includes("twig") ? mats.twig : mats.bark;
  };
  const source = new Map([...trees, ...floor]);
  for (const [kind, all] of Object.entries(plan.items)) {
    const full = source.get(kind);
    if (!full) continue;
    const far = source.get(kind.startsWith("near_") ? kind.replace("near", "mid") : `far_${kind}`);
    const fern = kind.startsWith("fern"), swap = fern ? 8 : 17, reach = fern ? 30 : Infinity;
    const few = tier === 1 && kind.startsWith("fern");
    const groups = new Map<number, Item[]>();
    all.forEach((it, i) => {
      if (few && i % 2) return;
      // Patches are split left, middle and right too, so the ones out of view cost nothing.
      const g = Math.floor(it[1] / ROW) * 8 + Math.min(3, Math.max(0, Math.floor((it[0] + 24) / 12)));
      groups.set(g, [...(groups.get(g) ?? []), it]);
    });
    for (const [g, items] of groups) {
      for (const [lod, p] of [...full.map((x) => ["near", x] as const), ...(far ?? []).map((x) => ["far", x] as const)]) {
        const mesh = new InstancedMesh(p.geometry, matOf(kind, p.material), items.length);
        items.forEach((it, i) => mesh.setMatrixAt(i, place(it, M)));
        mesh.castShadow = (lod === "near" || !far) && (!kind.startsWith("fern") || tier === 2);
        mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        scene.add(mesh);
        rows.push({ mesh, at: (Math.floor(g / 8) + 0.5) * ROW, lod: far ? lod : undefined, swap, reach });
      }
    }
  }

  // ---- trees too far off to need a body: pictures of whole trees, facing you ----
  const cards = (["card_a", "card_b", "card_c"] as const).flatMap((k, i) => (plan.items[k] ?? []).map((it) => ({ it, i })));
  const cardGeo = new PlaneGeometry(10, 20).translate(0, 9.9, 0);
  const cardMat = new ShaderMaterial({
    uniforms: { ...airUniforms(air), tMap: { value: kit.map("cards", { clamp: true, plane: true }) } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vWorld; varying float vK;
      void main() { vec3 o = instanceMatrix[3].xyz; float s = length(instanceMatrix[1].xyz); vK = instanceMatrix[0].x / s;
        vec2 f = normalize(cameraPosition.xz - o.xz); vec3 side = vec3(f.y, 0.0, -f.x) * (fract(o.x * 7.0) > 0.5 ? 1.0 : -1.0);
        vWorld = o + side * position.x * s + vec3(0.0, position.y * s, 0.0); vUv = vec2((uv.x + floor(vK * 3.0 + 0.01)) / 3.0, uv.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 vWorld; varying float vK; uniform sampler2D tMap; ${AIR_GLSL}
      void main() { vec4 c = texture2D(tMap, vUv, -1.2); vec2 tx = vUv * vec2(textureSize(tMap, 0)); vec2 d = fwidth(tx); float a = c.a * (1.0 + max(0.0, log2(max(d.x, d.y))) * 0.1);
        if (a < 0.42) discard; float h = smoothstep(0.0, 1.0, vUv.y);
        vec3 l = c.rgb * mix(vec3(0.3, 0.34, 0.26), vec3(1.5, 1.4, 0.8), h * h) * (0.7 + 0.6 * vK * 3.0);
        gl_FragColor = vec4(throughAir(l, vWorld), a); }`,
    side: DoubleSide,
  });
  const byRow = new Map<number, { it: Item; i: number }[]>();
  for (const c of cards) {
    const g = Math.floor(c.it[1] / (ROW * 2));
    byRow.set(g, [...(byRow.get(g) ?? []), c]);
  }
  for (const [g, list] of byRow) {
    const mesh = new InstancedMesh(cardGeo, cardMat, list.length);
    list.forEach(({ it, i }, n) => {
      M.makeScale(it[4], it[4], it[4]).setPosition(it[0], it[2], -it[1]);
      M.elements[0] = (it[4] * i) / 3; // which picture
      mesh.setMatrixAt(n, M);
    });
    mesh.frustumCulled = false;
    scene.add(mesh);
    rows.push({ mesh, at: (g + 0.5) * ROW * 2, swap: 0, reach: Infinity });
  }

  // ---- the ridges beyond the lookout, and the sky ----
  const ridge = (r: number, base: number, high: number, seed: number) => {
    const n = 1500, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * 2.4, x = Math.sin(a) * r, z = -100 - Math.cos(a) * r;
      const k = i / n;
      let y = high * (0.5 + 0.32 * Math.sin(k * 9 + seed) + 0.2 * Math.sin(k * 23 + seed * 2.1) + 0.08 * Math.sin(k * 57 + seed));
      const tree = Math.abs(Math.sin(Math.floor(i / 3) * 12.9898 + seed) * 43758.5) % 1; // the tree line
      y += (i % 3 === 1 ? 0.5 + tree * 1.3 : tree * 0.5);
      pos.push(x, base + y, z, x, base - 40, z);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return new Mesh(g, ridgeMat);
  };
  const ridgeMat = new ShaderMaterial({
    uniforms: airUniforms(air),
    vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `varying vec3 vWorld; ${AIR_GLSL}
      void main() { vec3 d = normalize(vWorld - cameraPosition); float far = length(vWorld - cameraPosition);
        float a = mix(0.62, 0.9, smoothstep(140.0, 330.0, far)); a = max(a, 1.0 - smoothstep(-30.0, -8.0, vWorld.y));
        gl_FragColor = vec4(mix(vec3(0.05, 0.062, 0.05), airColour(d), a), 1.0); }`,
    side: DoubleSide,
  });
  const beyond = new Group();
  beyond.add(ridge(300, -20, 30, 1.7), ridge(225, -26, 24, 4.1), ridge(160, -30, 17, 2.6));
  const sky = new Mesh(
    new SphereGeometry(380, 32, 20),
    new ShaderMaterial({
      uniforms: airUniforms(air),
      vertexShader: "varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); gl_Position = p; }",
      fragmentShader: /* glsl */ `varying vec3 vDir; ${AIR_GLSL} ${SKY_GLSL}
        void main() { vec3 d = normalize(vDir); vec3 c = mix(airColour(d), physicalSky(vec3(d.x, max(d.y, 0.02), d.z), uAirSun, 6.0) * 0.9, smoothstep(0.0, 0.42, d.y) * 0.9);
          float s = max(dot(d, uAirSun), 0.0); c += vec3(1.0, 0.82, 0.55) * (pow(s, 40.0) * 0.5 + pow(s, 420.0) * 1.6 + smoothstep(0.99975, 0.99985, s) * 14.0);
          gl_FragColor = vec4(c, 1.0); }`,
      side: BackSide,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky, beyond);

  // ---- the guide rope, its posts and their lanterns ----
  const posts = plan.items.post ?? [];
  const lamps: { at: number; glass: Mesh; pos: Vector3; lit: number }[] = [];
  const poles = (name: string, list: Item[], mat: Material) => {
    for (const p of post.get(name) ?? []) {
      const mesh = new InstancedMesh(p.geometry, mat, list.length);
      list.forEach((it, i) => mesh.setMatrixAt(i, place([it[0], it[1], it[2], it[3], 1, it[5]], M)));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      scene.add(mesh);
    }
  };
  poles("post", posts, mats.wood);
  poles("lantern", posts.filter((p) => p[4] === 1), mats.iron);
  const glassGeo = post.get("glass")?.[0].geometry;
  if (glassGeo) {
    for (const it of posts.filter((p) => p[4] === 1)) {
      const mat = inAir(new MeshBasicMaterial({ color: 0x1a1512 }), air, { key: "glass" });
      const glass = new Mesh(glassGeo, mat);
      glass.applyMatrix4(place([it[0], it[1], it[2], it[3], 1, it[5]], M));
      scene.add(glass);
      lamps.push({ at: it[1], glass, pos: new Vector3(-0.315, 1.24, 0).applyMatrix4(M), lit: 0 });
    }
  }
  const tie = posts.map((it) => new Vector3(it[0], it[2] + 0.967, -it[1]));
  const line: Vector3[] = [];
  tie.forEach((a, i) => {
    const b = tie[i + 1];
    if (!b) return void line.push(a.clone());
    const sag = 0.2 + 0.07 * Math.sin(i * 2.3);
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      line.push(a.clone().lerp(b, t).setY(mix(a.y, b.y, t) - sag * 4 * t * (1 - t)));
    }
  });
  const ropeMat = inAir(new MeshLambertMaterial({ color: 0xd2552b, emissive: 0x7a2408, emissiveIntensity: 0.55 }), air, {
    key: "rope",
    vert: "varying vec2 vR;\n",
    move: "vR = uv;",
    frag: "varying vec2 vR;\n",
    // Three strands, laid over each other.
    colour: "{ float s = fract(vR.x * 900.0 + vR.y * 3.0); diffuseColor.rgb *= 0.55 + 0.75 * sin(s * 3.14159); }\n",
  });
  const rope = new Mesh(new TubeGeometry(new CatmullRomCurve3(line, false, "catmullrom", 0.2), line.length * 2, 0.0125, 6), ropeMat);
  rope.castShadow = true;
  scene.add(rope);
  const wrap = new InstancedMesh(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new Vector3(Math.cos((i / 12) * Math.PI * 4) * 0.056, (i / 12 - 0.5) * 0.034, Math.sin((i / 12) * Math.PI * 4) * 0.056))), 40, 0.0115, 6), ropeMat, tie.length);
  tie.forEach((p, i) => wrap.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z)));
  wrap.computeBoundingSphere();
  scene.add(wrap);
  const glow = [new PointLight(0xff9a4e, 0, 8, 1.7), new PointLight(0xff9a4e, 0, 8, 1.7)];
  scene.add(...glow);

  // ---- pollen in the beams ----
  const N = tier === 2 ? 1400 : 500, box = new Vector3(14, 6, 18);
  const seeds = new Float32Array(N * 3).map(() => Math.random());
  const motes = new BufferGeometry();
  motes.setAttribute("position", new Float32BufferAttribute(seeds, 3));
  const moteMat = new ShaderMaterial({
    uniforms: { ...airUniforms(air), uBox: { value: box }, uSize: { value: 1 }, tShadow: { value: null }, uShadow: { value: sun.shadow.matrix } },
    vertexShader: /* glsl */ `uniform vec3 uBox; uniform float uTime, uSize; uniform mat4 uShadow; uniform highp sampler2DShadow tShadow; varying float vA;
      void main() { vec3 s = position; vec3 p = s * uBox + vec3(sin(uTime * 0.13 + s.y * 40.0) * 0.5 + uTime * 0.05, -uTime * 0.03 + sin(uTime * 0.21 + s.x * 30.0) * 0.2, cos(uTime * 0.11 + s.z * 50.0) * 0.5);
        p = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5; float d = length(p); p += cameraPosition;
        vec4 q = uShadow * vec4(p, 1.0); float lit = texture(tShadow, q.xyz / q.w);
        vec4 v = viewMatrix * vec4(p, 1.0); vA = lit * smoothstep(0.4, 1.4, d) * (1.0 - smoothstep(5.0, 8.5, d)) * (0.35 + 0.65 * fract(s.x * 91.0));
        gl_PointSize = clamp(uSize * (0.6 + fract(s.y * 57.0)) / max(-v.z, 0.1), 1.0, 9.0); gl_Position = projectionMatrix * v; }`,
    fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * vA * smoothstep(1.0, 0.2, r) * 1.5, 1.0); }",
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const dust = new Points(motes, moteMat);
  dust.frustumCulled = false;
  scene.add(dust);

  // ---- finish ----
  const look = createLook();
  look.shaftColour = new Color(1.0, 0.78, 0.5);
  look.veilColour.set(0xeee8dd);
  look.shade = new Color(0.012, 0.012, 0.016);
  look.tint = new Color(1, 0.985, 0.955);
  const finish = createFinish(kit.renderer, air, look, {
    steps: tier === 2 ? 11 : 8,
    reach: 34,
    bloom: tier === 2,
    detail: tier === 2 ? 0.74 : 0.85,
    light: sun,
    knee: 1.25,
    density: "float density(vec3 p) { float n = sin(p.x * 0.9 + uTime * 0.12) * sin(p.z * 0.7 - uTime * 0.09) * 0.25 + 0.85; return n * exp(-max(p.y - uAirBody.z, 0.0) * 0.07); }",
  });

  // The sun's shadow map: everything visible once, then never again.
  kit.renderer.shadowMap.autoUpdate = false;
  kit.renderer.shadowMap.needsUpdate = true;
  // Nothing in a patch ever moves: don't work its place out again each frame.
  for (const g of rows) {
    g.mesh.updateMatrixWorld();
    g.mesh.matrixAutoUpdate = g.mesh.matrixWorldAutoUpdate = false;
  }
  let shadowed = false;

  // ---- the walk ----
  const path = new CatmullRomCurve3(plan.trail.map(([x, y, z]) => new Vector3(x, z, -y)), false, "centripetal");
  const Y0 = plan.trail[0][1], Y1 = plan.trail[plan.trail.length - 1][1];
  const onTrail = (y: number, v: Vector3) => path.getPoint(clamp((y - Y0) / (Y1 - Y0)), v);
  const eye = new Vector3(), aim = new Vector3(), foot = new Vector3(), side = new Vector3();
  let turn = 0;

  // ---- trail boards: the four worries, lettered where a walker would read them ----
  const BW = 2.2, BH = 1.28;
  const plank = inAir(new MeshLambertMaterial({ color: 0xffffff }), air, {
    key: "plank",
    vert: "varying vec3 vP;\n",
    move: "vP = position;",
    frag: `varying vec3 vP;
      float ph(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1, 0)), f.x), mix(ph(i + vec2(0, 1)), ph(i + vec2(1, 1)), f.x), f.y); }\n`,
    colour: "{ float row = floor((vP.y + 9.6) / 0.256); vec2 g = vec2(vP.x * 1.1 + row * 7.3, vP.y * 34.0 + 1.5 * pn(vec2(vP.x * 1.6, row))); float n = pn(g) * 0.6 + pn(g * vec2(2.0, 3.1)) * 0.4; float damp = pn(vP.xy * 2.3 + 9.0); diffuseColor.rgb = mix(vec3(0.055, 0.036, 0.023), vec3(0.20, 0.13, 0.078), n) * (0.75 + 0.25 * ph(vec2(row, 3.0))) * (0.75 + 0.35 * damp); diffuseColor.rgb *= 1.0 - 0.6 * smoothstep(0.118, 0.127, abs(fract((vP.y + 9.6) / 0.256) - 0.5) * 0.256); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.10, 0.03), 0.75 * smoothstep(0.55, 0.75, damp) * smoothstep(0.35, 0.95, abs(vP.y) / 0.64)); }\n",
  });
  const places: NonNullable<World["places"]> = {};
  const boards = [8.4, 20.4, 32.4, 44.4].map((stop, i) => {
    const g = new Group();
    const add = (w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0) => {
      const m = new Mesh(new BoxGeometry(w, h, d).translate(x, y, z), plank);
      m.rotation.z = tilt;
      m.receiveShadow = true;
      g.add(m);
    };
    for (let k = 0; k < 5; k++) add(BW + 0.08 + Math.sin(k * 5 + i) * 0.03, 0.253, 0.04, Math.sin(k * 3.1 + i * 2) * 0.016, (k - 2) * 0.256, 0);
    add(BW - 0.02, BH - 0.02, 0.02, 0, 0, -0.022);
    for (const x of [-0.84, 0.84]) add(0.1, 3.4, 0.1, x, -0.98, -0.08);
    add(BW + 0.26, 0.04, 0.24, 0, BH / 2 + 0.035, 0.02);
    scene.add(g);
    const p = { matrix: new Matrix4(), w: BW, h: BH };
    places[`pair-${i}`] = p;
    return { stop, g, p, left: i % 2 === 0 ? 1 : -1 };
  });
  const probe = new PerspectiveCamera(), step_ = new Vector3();
  let laid = 0;
  const lay = (aspect: number) => {
    laid = aspect;
    for (const b of boards) {
      const D = 3.7, half = Math.tan((46 * Math.PI) / 360) * D * aspect;
      onTrail(b.stop, foot);
      onTrail(b.stop + 7.5, aim);
      side.subVectors(aim, foot).setY(0).normalize().cross(UP);
      probe.position.copy(foot).addScaledVector(side, -0.35);
      const ground = probe.position.y;
      probe.position.y += 1.62;
      aim.y = probe.position.y;
      probe.lookAt(aim);
      probe.rotateY(b.left * (b.left < 0 ? 0.36 : 0.18));
      step_.set(-b.left * Math.max(0.3, half - BW / 2 - 0.34), 0, -D).applyQuaternion(probe.quaternion);
      probe.position.add(step_).setY(ground + 1.62);
      probe.rotateY(b.left * 0.13);
      probe.updateMatrix();
      b.g.position.copy(probe.position);
      b.g.quaternion.copy(probe.quaternion);
      probe.translateZ(0.034);
      probe.updateMatrix();
      b.p.matrix.copy(probe.matrix);
    }
  };
  const veil = { l: 0, r: 0, b: 0 };

  return {
    scene,
    camera,
    finish,
    places,
    keys: { trailhead: -3.5, simple: 3, "pair-0": [7.9, 8.9], "pair-1": [19.9, 20.9], "pair-2": [31.9, 32.9], "pair-3": [43.9, 44.9], results: 50, "proof-0": 56.4, "proof-1": 68.4, "proof-2": 80.4, plan: [84, 91], lookout: 97.5, vision: 99 },
    frame(f) {
      const s = clamp(f.at, -5, 101);
      const out = smooth(88, 100, s); // how far into the open
      air.time.value = f.time;
      if (f.wide && Math.abs(laid - f.aspect) > 0.004) lay(f.aspect);
      for (const b of boards) b.g.visible = f.wide && s > b.stop - 13 && s < b.stop + 8;
      onTrail(s, foot);
      onTrail(Math.min(s + 7.5, Y1), aim);
      const portrait = clamp((1.05 - f.aspect) / 0.3);

      // Which side the words are on: look a little away from them.
      let l = 0, r = 0, haze = 0;
      for (const b of f.beats) {
        if (b.side === "left" || b.side === "wide") l = Math.max(l, b.weight);
        if (b.side === "wide") haze = b.weight * (f.wide ? 0.14 : 0.5);
        if (b.side === "right") r = Math.max(r, b.weight);
      }
      const ease = Math.min(1, f.dt * 2.5);
      turn += ((l - r) * (1 - portrait) - turn) * (f.dt > 0.04 ? 1 : ease);
      // A board carries its own words: no mist needed behind them.
      if (f.wide && f.beats.some((b) => b.weight > 0.4 && b.name.startsWith("pair"))) l = r = 0;
      veil.l = l * (1 - portrait);
      veil.r = r * (1 - portrait);
      veil.b = Math.max(l, r) * portrait;

      // Eye height, with the slight rise and fall of a walk (none at rest).
      const gait = clamp(Math.abs(f.speed) / 3) * 0.022;
      eye.copy(foot).setY(foot.y + mix(1.62, 2.5, out) + Math.sin(s * 4.2) * gait);
      side.subVectors(aim, foot).setY(0).normalize().cross(UP);
      eye.addScaledVector(side, -0.35 * (1 - out) + f.px * 0.12);
      camera.position.copy(eye);
      if (s > 88) aim.set(mix(aim.x, 14, out), mix(aim.y, foot.y - 3, out), mix(aim.z, -150, out));
      aim.y += mix(1.75, 0.5, out);
      camera.lookAt(aim);
      camera.rotateY(turn * (turn < 0 ? 0.36 : 0.18) - f.px * 0.05 - portrait * 0.2 * (1 - out));
      // On a phone the words take the lower half, so the trail is framed in the upper one.
      camera.rotateX(mix(0.045, mix(-0.2, -0.12, out), portrait) - f.py * 0.025);
      const fov = mix(mix(46, 60, portrait), mix(42, 58, portrait), out);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      // Mist: closed in at the trailhead, opening as you go, wide at the lookout.
      const deep = smooth(-4, 40, s);
      air.body.value.set(mix(mix(0.034, 0.023, deep), 0.0052, out), mix(0.11, 0.1, out), mix(foot.y, -13, out), mix(5, 10, out));
      air.focus.value = mix(6, 11, out);
      air.colour.value.setRGB(mix(0.62, 0.55, out), mix(0.61, 0.56, out), mix(0.527, 0.54, out));
      air.glow.value.setRGB(mix(1.3, 1.75, out), mix(1.12, 1.22, out), mix(0.87, 0.74, out));
      // Over the valley the sun is just clear of the ridge.
      air.sun.value.copy(HIGH).lerp(LOW, smooth(90, 98, s)).normalize();
      sun.intensity = mix(6.2, 3, out);
      hemi.intensity = mix(1.9, 3.2, out);
      look.exposure = mix(1, 0.92, out);
      look.shafts = mix(mix(0.05, 0.03, smooth(40, 80, s)), 0.004, out);
      look.bloom = 0.42;
      look.saturation = 1.1;
      look.contrast = 0.35;
      look.vignette = mix(0.26, 0.12, out);
      look.veil.set(veil.l * 0.93, veil.r * 0.93, veil.b * 0.95, haze);

      // Lanterns light a few steps before you reach them, and stay lit.
      const near = [...lamps].sort((a, b) => Math.abs(a.at - s - 2.5) - Math.abs(b.at - s - 2.5));
      for (const k of lamps) {
        k.lit = smooth(9.5, 5.5, k.at - s) * (1 - out * 0.4);
        const flick = 1 + Math.sin(f.time * 9 + k.at) * 0.03 + Math.sin(f.time * 23 + k.at * 3) * 0.02;
        (k.glass.material as MeshBasicMaterial).color.setRGB(mix(0.05, 9, k.lit) * flick, mix(0.045, 3.6, k.lit) * flick, mix(0.04, 1.05, k.lit) * flick);
      }
      glow.forEach((g, i) => {
        const k = near[i];
        if (!k) return;
        g.position.copy(k.pos);
        g.intensity = k.lit * 5.5 * smooth(13, 8, Math.abs(k.at - s));
      });

      // Only what the mist lets you see is drawn.
      const far = mix(52, 400, out);
      if (shadowed)
        for (const g of rows) {
          const d = g.at - s;
          g.mesh.visible = d > -ROW * 1.1 && d < Math.min(far, g.reach + out * 400) && (!g.lod || (g.lod === "near") === d < g.swap);
        }
      else shadowed = true;
      beyond.visible = s > 70;
      moteMat.uniforms.tShadow.value = sun.shadow.map?.depthTexture ?? null;
      dust.visible = !!moteMat.uniforms.tShadow.value && out < 0.75;
      moteMat.uniforms.uSize.value = 13 * (camera.aspect > 1 ? 1 : 1.3);
    },
  };
}
