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
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { AIR_GLSL, airUniforms, createAir, inAir, type Patch } from "../air";
import { SKY_GLSL } from "../sky";
import { createFinish, createLook } from "../finish";
import { createBirds } from "../birds";
import type { Thing, World, WorldKit } from "../runtime";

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
  const [deer, trees, floor, land, post, plan] = await Promise.all([kit.meshes("deer"), kit.meshes("trees"), kit.meshes("floor"), kit.meshes("land"), kit.meshes("post"), kit.json<Layout>("layout")]);

  const scene = new Scene();
  const camera = new PerspectiveCamera(46, 1.6, 0.12, 420);
  const air = createAir();
  air.sun.value.set(0.3, 0.5, -0.82).normalize();
  air.colour.value.set(0xcfcdc0);
  air.glow.value.setRGB(1.3, 1.12, 0.87);
  air.focus.value = 6;
  air.bankAt.value.set(0.4, 2.6, 1, 1);
  air.bankEdge.value.set(0.38, 0.82);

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
        gl_FragColor = vec4(banked(mix(vec3(0.05, 0.062, 0.05), airColour(d), a), far), 1.0); }`,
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
          gl_FragColor = vec4(banked(c, 999.0), 1.0); }`,
      side: BackSide,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky, beyond);

  // ---- the guide rope, its posts and their lanterns ----
  const posts = plan.items.post ?? [];
  const lamps: { at: number; glass: Mesh; pos: Vector3; lit: number; flare: number }[] = [];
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
      lamps.push({ at: it[1], glass, pos: new Vector3(-0.315, 1.24, 0).applyMatrix4(M), lit: 0, flare: 0 });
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
  const pluck = { uPluck: { value: new Vector4(0, 0, 9, 0) } };
  const ropeMat = inAir(new MeshLambertMaterial({ color: 0xd2552b, emissive: 0x7a2408, emissiveIntensity: 0.55 }), air, {
    key: "rope",
    vert: "varying vec2 vR; uniform vec4 uPluck;\n",
    // Plucked: x, how far along; y, how hard; z, for how long it has been ringing.
    move: "vR = uv; { float d = transformed.z - uPluck.x; transformed.y += uPluck.y * exp(-d * d * 0.28) * exp(-uPluck.z * 2.2) * sin(uPluck.z * 34.0 - abs(d) * 5.0) * 0.07; }",
    uniforms: pluck,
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

  // ---- who lives here ----
  // A stag keeps ahead of you from one client to the next, always on the side the words leave free.
  const landMeshes = [...land].map(([name]) => scene.getObjectByName(name)).filter((m): m is Mesh => m instanceof Mesh);
  const down = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const beat = { uStep: { value: 0 }, uGo: { value: 0 }, uHead: { value: new Vector2() } };
  const stag = new Group(), stagAt = new Vector3(), ahead = new Vector3();
  const stands = [[46, -1.8], [52.4, -1.5], [56.5, 0], [60.8, 0.95], [66.5, 0.6], [73, -0.35], [79, 0.4], [85.6, 0.75], [92, 0.4], [99, -4]].map(([y, x]) => {
    onTrail(y, foot);
    onTrail(y + 2, aim);
    side.subVectors(aim, foot).setY(0).normalize().cross(UP);
    const p = foot.clone().addScaledVector(side, -x);
    down.ray.origin.set(p.x, p.y + 6, p.z);
    p.y = down.intersectObjects(landMeshes, false)[0]?.point.y ?? p.y;
    return p;
  });
  const wander = new CatmullRomCurve3(stands, false, "centripetal"), range = wander.getLength();
  for (const p of deer.get("deer") ?? []) {
    const m = new Mesh(
      p.geometry,
      inAir(new MeshLambertMaterial({ color: 0xffffff }), air, {
        key: "stag",
        vert: "attribute vec2 uv1; uniform float uStep, uGo; uniform vec2 uHead; varying float vCoat;\n",
        move: /* glsl */ `{ float leg = uv.x, ph = uStep + (1.0 - uv.y) * 6.2832, neck = uv1.x; vCoat = 1.0 - uv1.y;
          transformed.x += sin(ph) * leg * leg * 0.34 * uGo; transformed.y += max(cos(ph), 0.0) * leg * 0.12 * uGo + (1.0 - leg) * abs(sin(uStep)) * 0.025 * uGo;
          float a = -uHead.x * 1.75 * neck, c = cos(a), s = sin(a); vec2 q = transformed.xy - vec2(0.44, 1.05); q = mat2(c, s, -s, c) * q; transformed.xy = q + vec2(0.44, 1.05);
          a = uHead.y * neck; c = cos(a); s = sin(a); q = transformed.xz - vec2(0.55, 0.0); q = mat2(c, s, -s, c) * q; transformed.xz = q + vec2(0.55, 0.0); }`,
        frag: "varying float vCoat;\n",
        colour: "diffuseColor.rgb = vCoat < 0.15 ? vec3(0.20, 0.13, 0.075) : mix(vec3(0.155, 0.075, 0.034), vec3(0.50, 0.40, 0.29), smoothstep(0.4, 1.0, vCoat));\n",
        uniforms: beat,
      }),
    );
    m.frustumCulled = false;
    stag.add(m);
  }
  const under = new Mesh(
    new PlaneGeometry(1.9, 0.9).rotateX(-Math.PI / 2).translate(-0.05, 0.03, 0),
    inAir(new MeshBasicMaterial({ color: 0x0c0a07, transparent: true, depthWrite: false }), air, { key: "under", vert: "varying vec2 vQ;\n", move: "vQ = uv * 2.0 - 1.0;", frag: "varying vec2 vQ;\n", colour: "diffuseColor.a = 0.55 * smoothstep(1.0, 0.1, length(vQ));\n" }),
  );
  stag.add(under);
  scene.add(stag);
  let gone = 0, hurry = 0, gaze = 0, graze = 1;
  const stagThing: Thing = { at: stagAt, r: 1.1, hover: 0, on: () => stag.visible, act: () => (hurry = 5) };

  // Robins sit along the rope and fly on to the next post as you come up to them.
  const flock = createBirds(air, { count: tier === 2 ? 6 : 4, size: 0.25, back: 0x6b5a40, breast: 0xd0561f });
  scene.add(flock.mesh);
  const seat = (post: number, i: number) => line[Math.min(line.length - 1, Math.max(0, (post - 1) * 10 + [5, 7, 8, 9, 6, 4][i]))];
  const wing = new Vector3();
  let perch = -1, early = 0;
  const birdThings: Thing[] = flock.birds.map((b) => ({ at: b.at, r: 0.22, hover: 0, on: () => b.shown, act: () => (early = 7) }));

  // The rope can be plucked; a lantern flares when you touch it.
  const ropeThings: (Thing & { was: number })[] = tie.slice(0, -1).map((a, i) => ({ at: line[i * 10 + 5], r: 0.3, hover: 0, was: 0, on: () => Math.abs(-a.z - walked) < 12 }));
  const lampThings: Thing[] = lamps.map((k) => ({ at: k.pos, r: 0.26, hover: 0, on: () => Math.abs(k.at - walked) < 16, act: () => (k.flare = 1) }));
  let walked = 0;

  const veil = { l: 0, r: 0, b: 0 };

  return {
    scene,
    camera,
    finish,
    things: [stagThing, ...birdThings, ...lampThings, ...ropeThings],
    keys: { trailhead: -3.5, simple: [2.7, 3.3], "pair-0": [11.1, 11.9], "pair-1": [19.8, 20.6], "pair-2": [28.6, 29.4], "pair-3": [37.4, 38.2], results: [45.3, 45.9], "proof-0": [54.0, 54.8], "proof-1": [66.2, 67], "proof-2": [78.4, 79.2], plan: [87.3, 88.3], questions: [90.4, 91.6], lookout: 97.5, vision: 99 },
    frame(f) {
      const s = clamp(f.at, -5, 101);
      const out = smooth(88, 100, s); // how far into the open
      air.time.value = f.time;
      walked = s;
      onTrail(s, foot);
      onTrail(Math.min(s + 7.5, Y1), aim);
      const portrait = clamp((1.05 - f.aspect) / 0.3);

      // Which side the words are on: look a little away from them.
      let l = 0, r = 0, haze = 0, foot_ = 0;
      for (const b of f.beats) {
        if (b.side === "left" || (b.side === "wide" && !f.wide)) l = Math.max(l, b.weight);
        if (b.side === "wide") haze = b.weight * (f.wide ? 0.76 : 0.5);
        if (b.side === "right") r = Math.max(r, b.weight);
        // On small screens a stop brings its own ground (stage.module.css); the first and last do not.
        if (b.name === "trailhead" || b.name === "vision") foot_ = Math.max(foot_, b.weight);
      }
      const ease = Math.min(1, f.dt * 2.5);
      turn += ((l - r) * (1 - portrait) - turn) * (f.dt > 0.04 ? 1 : ease);
      veil.l = l * (1 - portrait);
      veil.r = r * (1 - portrait);
      veil.b = foot_ * portrait;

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
      air.body.value.set(mix(mix(0.017, 0.0085, deep), 0.0046, out), mix(0.11, 0.1, out), mix(foot.y, -13, out), mix(5, 10, out));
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
      look.vignette = f.wide ? 0.07 : mix(0.26, 0.12, out);
      // On wide screens the words stand in the shade of the trees, which stay visible all
      // through it (`banked` in air.ts), and in open light at the lookout. Small screens
      // have the words below the picture.
      const open = smooth(92, 97, s);
      air.bankColour.value.setRGB(mix(0.0105, 0.93, open), mix(0.0165, 0.86, open), mix(0.0125, 0.74, open));
      if (f.wide) {
        air.bank.value.set(veil.l * mix(0.88, 0.55, open), veil.r * 0.88, 0, haze);
        look.veil.set(0, 0, 0, 0);
      } else {
        air.bank.value.set(0, 0, 0, 0);
        look.veilColour.set(s < 50 ? 0x141a15 : 0xe9e1d2);
        look.veil.set(foot_ * (1 - portrait) * 0.93, 0, veil.b * 0.95, haze * 0.4);
      }

      // ---- the living part ----
      // The stag stands while you read and moves on when you do.
      const legs = [[40, 0.121], [48, 0.121], [52, 0.284], [57.5, 0.284], [63.5, 0.51], [69.5, 0.51], [75.5, 0.74], [81.5, 0.74], [90, 1]];
      let want = 0;
      for (let i = 0; i < legs.length - 1; i++) if (s >= legs[i][0]) want = mix(legs[i][1], legs[i + 1][1], smooth(legs[i][0], legs[i + 1][0], s));
      hurry = Math.max(0, hurry - f.dt);
      if (hurry > 0) want = Math.min(1, want + 0.1);
      // It trots if you hurry, and is simply there already if you jump.
      const left_ = Math.abs(want - gone) * range, pace = (3 + Math.max(0, left_ - 2) * 1.6) / range, move = f.probe || left_ > 13 ? want - gone : Math.max(-pace * f.dt, Math.min(pace * f.dt, want - gone));
      gone += move;
      const going = Math.min(1, Math.abs(move) / Math.max(1e-6, pace * f.dt * 0.6));
      stag.visible = s > 38 && s < 93;
      if (stag.visible) {
        wander.getPointAt(clamp(gone), stagAt);
        wander.getPointAt(clamp(gone + 0.01), ahead);
        beat.uGo.value += (going - beat.uGo.value) * Math.min(1, f.dt * 5);
        beat.uStep.value += Math.abs(move) * range * 4.1;
        stag.position.copy(stagAt);
        const head = Math.atan2(-(ahead.z - stagAt.z), ahead.x - stagAt.x) + 1.15 * (1 - beat.uGo.value) * (Math.sin(gone * 9) > 0 ? 1 : -1);
        stag.rotation.y += Math.atan2(Math.sin(head - stag.rotation.y), Math.cos(head - stag.rotation.y)) * Math.min(1, f.dt * 3);
        const close = Math.hypot(camera.position.x - stagAt.x, camera.position.z - stagAt.z), look_ = Math.atan2(-(camera.position.z - stagAt.z), camera.position.x - stagAt.x) - stag.rotation.y;
        const turn_ = Math.max(-1.5, Math.min(1.5, Math.atan2(Math.sin(look_), Math.cos(look_))));
        // It grazes until you are near, or until you point at it: then it looks up, at you.
        const alert = Math.max(smooth(13, 9.5, close), stagThing.hover, going * 0.8);
        graze += ((1 - alert) * (0.72 + 0.1 * Math.sin(f.time * 0.9)) - graze) * Math.min(1, f.dt * 2.2);
        gaze += (turn_ * Math.max(stagThing.hover, smooth(12, 9, close) * (0.5 + 0.5 * Math.sin(f.time * 0.35))) * (1 - going) - gaze) * Math.min(1, f.dt * 2.6);
        beat.uHead.value.set(graze, gaze);
        stagAt.y += 1.1;
      }
      early = Math.max(0, early - f.dt);
      let next = posts.findIndex((p) => p[1] > s + 3.4);
      if (next < 0) next = posts.length - 1;
      if (early > 0) next = Math.min(posts.length - 1, next + 1);
      const last = s > 92.5 ? 99 : next;
      if (last !== perch) {
        flock.birds.forEach((b, i) => {
          wing.copy(seat(next, i));
          wing.y += 0.045;
          // At the lookout there is nothing left to lead you to: they go out over the valley.
          if (last === 99) wing.set(8 + i * 3.1, wing.y + 5 + i * 0.7, -150 - i * 6);
          if (perch < 0 || f.probe || (last !== 99 && b.at.distanceTo(wing) > 22)) b.put(wing, i * 1.3);
          else b.go(wing, { delay: i * 0.13, speed: last === 99 ? 9 : 5.2, bow: last === 99 ? 3 : 0.7 });
        });
        perch = last;
      }
      flock.update(f.dt, f.time);
      pluck.uPluck.value.z += f.dt;
      for (const t of ropeThings) {
        if (t.hover > 0.3 && t.was <= 0.3) pluck.uPluck.value.set(t.at.z, 1, 0, 0);
        t.was = t.hover;
      }

      // Lanterns light a few steps before you reach them, and stay lit.
      const near = [...lamps].sort((a, b) => Math.abs(a.at - s - 2.5) - Math.abs(b.at - s - 2.5));
      for (const k of lamps) {
        k.flare = Math.max(0, k.flare - f.dt * 0.35);
        k.lit = smooth(9.5, 5.5, k.at - s) * (1 - out * 0.4) * (1 + lampThings[lamps.indexOf(k)].hover * 0.9 + k.flare * 1.6);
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
      else if (!f.probe) shadowed = true; // only a drawn frame fills the shadow map
      beyond.visible = s > 70;
      moteMat.uniforms.tShadow.value = sun.shadow.map?.depthTexture ?? null;
      dust.visible = !!moteMat.uniforms.tShadow.value && out < 0.75;
      moteMat.uniforms.uSize.value = 13 * (camera.aspect > 1 ? 1 : 1.3);
    },
  };
}
