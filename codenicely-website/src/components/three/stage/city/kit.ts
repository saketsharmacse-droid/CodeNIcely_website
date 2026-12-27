/**
 * Building blocks for the city: a geometry collector that merges thousands of
 * boxes into a handful of draw calls, instanced "bags" for repeated props,
 * procedural facade textures, and the rise-in shader patch that lets every
 * merged building grow out of the street plan on its own schedule.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Material,
  Matrix4,
  MeshDepthMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  RGBADepthPacking,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type WebGLRenderer,
} from "three";

export type Rng = () => number;

/** A small deterministic generator, so the city is the same on every visit. */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T,>(r: Rng, a: readonly T[]) => a[Math.floor(r() * a.length) % a.length];

/** Shared animation inputs for every patched material. */
export type CityUniforms = { uBuild: { value: number } };

/**
 * Patches a material so vertices rise from their base height as uBuild passes
 * their delay. `aDelay`/`aBase` are per-vertex for merged geometry and
 * per-instance for instanced meshes (set `instanced`).
 */
export function rising<M extends Material>(mat: M, u: CityUniforms, instanced = false): M {
  const prev = mat.onBeforeCompile;
  const depth = (mat as Material & { isMeshDepthMaterial?: boolean }).isMeshDepthMaterial === true;
  mat.onBeforeCompile = (shader, r) => {
    prev?.call(mat, shader, r);
    shader.uniforms.uBuild = u.uBuild;
    if (!depth) {
      // Ground occlusion: walls darken towards the street, as light under a
      // close city is blocked by everything round it. World height, after the rise.
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vGroundY;")
        .replace(
          "#include <project_vertex>",
          `#include <project_vertex>
{
  vec4 wp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
  #endif
  vGroundY = (modelMatrix * wp).y;
}`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vGroundY;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.58, 1.0, smoothstep(0.06, 1.15, vGroundY));");
    }
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uBuild;
${instanced ? "attribute float aDelay;" : "attribute float aDelay;\nattribute float aBase;"}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
{
  float k = clamp((uBuild - aDelay) / 0.2, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float base = ${instanced ? "0.0" : "aBase"};
  transformed.y = base + (transformed.y - base) * max(k, 0.0001);
  ${instanced ? "transformed.xz *= mix(0.0001, 1.0, min(1.0, k * 3.0));" : ""}
}`,
      );
  };
  mat.customProgramCacheKey = () => `rise${instanced ? "i" : "m"}`;
  return mat;
}

export function risingDepth(u: CityUniforms, instanced = false) {
  return rising(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), u, instanced);
}

// ------------------------------------------------------------------ merging

/**
 * Collects quads for one material. Side faces get world-scaled UVs (so a
 * window module is the same size on every building) offset into a texture
 * atlas cell; tops get planar UVs.
 */
export class Batch {
  /** UV units per world unit on lids (for tiled paving). */
  constructor(public topScale = 0.1) {}
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  delay: number[] = [];
  base: number[] = [];
  private quad(
    a: Vector3,
    b: Vector3,
    c: Vector3,
    d: Vector3,
    n: Vector3,
    uvs: [number, number][],
    color: Color,
    delay: number,
    base: number,
  ) {
    const v = [a, b, c, a, c, d];
    const t = [uvs[0], uvs[1], uvs[2], uvs[0], uvs[2], uvs[3]];
    for (let i = 0; i < 6; i++) {
      this.pos.push(v[i].x, v[i].y, v[i].z);
      this.nor.push(n.x, n.y, n.z);
      this.uv.push(t[i][0], t[i][1]);
      this.col.push(color.r, color.g, color.b);
      this.delay.push(delay);
      this.base.push(base);
    }
  }
  /**
   * An axis-aligned box from (x0,y0,z0) to (x1,y1,z1). `module` = [u size,
   * v size] of one atlas cell in world units (0 = stretch once); `cell` =
   * which atlas cell column/row to start from; `atlas` = cells per side.
   * `sides` false skips the vertical faces; `top` false skips the lid.
   */
  box(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    o: {
      color: Color;
      delay?: number;
      base?: number;
      module?: [number, number];
      cell?: [number, number];
      atlas?: number;
      sides?: boolean;
      top?: boolean;
      bottom?: boolean;
    },
  ) {
    const { color, delay = 0, base = y0, module = [0, 0], cell = [0, 0], atlas = 1, sides = true, top = true, bottom = false } = o;
    const P = (x: number, y: number, z: number) => new Vector3(x, y, z);
    const h = y1 - y0;
    const side = (len: number): [number, number][] => {
      const us = module[0] ? len / module[0] : 1;
      const vs = module[1] ? h / module[1] : 1;
      const u0 = cell[0] / atlas;
      const v0 = cell[1] / atlas;
      return [
        [u0, v0],
        [u0 + us / atlas, v0],
        [u0 + us / atlas, v0 + vs / atlas],
        [u0, v0 + vs / atlas],
      ];
    };
    if (sides) {
      // +z, -z, +x, -x
      this.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), P(0, 0, 1), side(x1 - x0), color, delay, base);
      this.quad(P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), P(0, 0, -1), side(x1 - x0), color, delay, base);
      this.quad(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(1, 0, 0), side(z1 - z0), color, delay, base);
      this.quad(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), P(-1, 0, 0), side(z1 - z0), color, delay, base);
    }
    if (top) {
      this.quad(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), P(0, 1, 0), [
        [x0 * this.topScale, z1 * this.topScale],
        [x1 * this.topScale, z1 * this.topScale],
        [x1 * this.topScale, z0 * this.topScale],
        [x0 * this.topScale, z0 * this.topScale],
      ], color, delay, base);
    }
    if (bottom) {
      this.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(0, -1, 0), [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ], color, delay, base);
    }
  }
  /**
   * A prism: a convex profile drawn counter-clockwise in the (a, y) plane,
   * extruded from e0 to e1 along `axis`. With axis "z", a is x; with axis "x",
   * a is z. Used for gable and sawtooth roofs.
   */
  prism(profile: [number, number][], e0: number, e1: number, o: { color: Color; delay?: number; base?: number; axis?: "x" | "z" }) {
    const { color, delay = 0, base = profile[0][1], axis = "z" } = o;
    const swap = axis === "x";
    const tri: number[][] = [];
    const push = (a: number, y: number, e: number, na: number, ny: number, ne: number) => {
      tri.push(swap ? [e, y, a, ne, ny, na] : [a, y, e, na, ny, ne]);
    };
    const emit = () => {
      // Mirroring (swapping a and e) flips handedness: reverse each triangle.
      for (let t = 0; t < tri.length; t += 3) {
        const order = swap ? [t, t + 2, t + 1] : [t, t + 1, t + 2];
        for (const k of order) {
          const v = tri[k];
          this.pos.push(v[0], v[1], v[2]);
          this.nor.push(v[3], v[4], v[5]);
          this.uv.push(0, 0);
          this.col.push(color.r, color.g, color.b);
          this.delay.push(delay);
          this.base.push(base);
        }
      }
      tri.length = 0;
    };
    const n = profile.length;
    const ca = profile.reduce((s, p) => s + p[0], 0) / n;
    const cy = profile.reduce((s, p) => s + p[1], 0) / n;
    for (let i = 0; i < n; i++) {
      const p = profile[i];
      const q = profile[(i + 1) % n];
      // Caps: +e is counter-clockwise as drawn, -e reversed.
      push(ca, cy, e1, 0, 0, 1);
      push(p[0], p[1], e1, 0, 0, 1);
      push(q[0], q[1], e1, 0, 0, 1);
      push(ca, cy, e0, 0, 0, -1);
      push(q[0], q[1], e0, 0, 0, -1);
      push(p[0], p[1], e0, 0, 0, -1);
      // Side strip with the outward normal (dy, -dx).
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const len = Math.hypot(dx, dy) || 1;
      const na = dy / len;
      const ny = -dx / len;
      push(p[0], p[1], e0, na, ny, 0);
      push(q[0], q[1], e0, na, ny, 0);
      push(q[0], q[1], e1, na, ny, 0);
      push(p[0], p[1], e0, na, ny, 0);
      push(q[0], q[1], e1, na, ny, 0);
      push(p[0], p[1], e1, na, ny, 0);
    }
    emit();
  }
  /**
   * A vertical prism on a convex footprint (points in x, z, either winding)
   * from y0 to y1: wedge and chamfered towers. Side faces get world-scaled
   * UVs like box() does; the lid is planar.
   */
  extrude(
    poly: [number, number][],
    y0: number,
    y1: number,
    o: { color: Color; delay?: number; base?: number; module?: [number, number]; cell?: [number, number]; atlas?: number; top?: boolean },
  ) {
    const { color, delay = 0, base = y0, module = [0, 0], cell = [0, 0], atlas = 1, top = true } = o;
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const [ax, az] = poly[i];
      const [bx, bz] = poly[(i + 1) % poly.length];
      area += ax * bz - bx * az;
    }
    const pts = area > 0 ? poly : [...poly].reverse();
    const h = y1 - y0;
    const u0 = cell[0] / atlas;
    const v0 = cell[1] / atlas;
    const vs = module[1] ? h / module[1] : 1;
    for (let i = 0; i < pts.length; i++) {
      const [px, pz] = pts[i];
      const [qx, qz] = pts[(i + 1) % pts.length];
      const len = Math.hypot(qx - px, qz - pz);
      if (len < 1e-5) continue;
      const n = new Vector3((qz - pz) / len, 0, -(qx - px) / len);
      const us = module[0] ? len / module[0] : 1;
      // Seen from outside, q is on the left and p on the right.
      this.quad(
        new Vector3(qx, y0, qz),
        new Vector3(px, y0, pz),
        new Vector3(px, y1, pz),
        new Vector3(qx, y1, qz),
        n,
        [
          [u0, v0],
          [u0 + us / atlas, v0],
          [u0 + us / atlas, v0 + vs / atlas],
          [u0, v0 + vs / atlas],
        ],
        color,
        delay,
        base,
      );
    }
    if (top) {
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      const up = new Vector3(0, 1, 0);
      const ts = this.topScale;
      for (let i = 0; i < pts.length; i++) {
        const [px, pz] = pts[i];
        const [qx, qz] = pts[(i + 1) % pts.length];
        const tri: [number, number][] = [
          [cx, cz],
          [qx, qz],
          [px, pz],
        ];
        for (const [x, z] of tri) {
          this.pos.push(x, y1, z);
          this.nor.push(up.x, up.y, up.z);
          this.uv.push(x * ts, z * ts);
          this.col.push(color.r, color.g, color.b);
          this.delay.push(delay);
          this.base.push(base);
        }
      }
    }
  }
  /** A thin sloping plate between two points on a facade plane (a fire-escape stair, a crane tie). */
  slab(a: Vector3, b: Vector3, width: Vector3, thick: Vector3, o: { color: Color; delay?: number; base?: number }) {
    const { color, delay = 0, base = Math.min(a.y, b.y) } = o;
    const c = [a.clone(), b.clone(), b.clone().add(width), a.clone().add(width)];
    const n = new Vector3().subVectors(b, a).cross(width).normalize();
    const flat: [number, number][] = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    const top = c.map((v) => v.clone().add(thick));
    this.quad(c[0], c[1], c[2], c[3], n.clone().negate(), flat, color, delay, base);
    this.quad(top[3], top[2], top[1], top[0], n, flat, color, delay, base);
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute("color", new BufferAttribute(new Float32Array(this.col), 3));
    g.setAttribute("aDelay", new BufferAttribute(new Float32Array(this.delay), 1));
    g.setAttribute("aBase", new BufferAttribute(new Float32Array(this.base), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
  get empty() {
    return this.pos.length === 0;
  }
}

// ------------------------------------------------------------------ instancing

const tmpO = new Object3D();

/** Placements for one instanced prop: position, yaw, scale, colour, rise delay. */
export class Bag {
  items: { p: Vector3; yaw: number; s: Vector3; c?: Color; d: number }[] = [];
  add(x: number, y: number, z: number, o: { yaw?: number; s?: number | [number, number, number]; c?: Color; d?: number } = {}) {
    const s = typeof o.s === "number" ? new Vector3(o.s, o.s, o.s) : o.s ? new Vector3(...o.s) : new Vector3(1, 1, 1);
    this.items.push({ p: new Vector3(x, y, z), yaw: o.yaw ?? 0, s, c: o.c, d: o.d ?? 0 });
  }
  /** Builds the instanced mesh (null when empty). */
  mesh(geo: BufferGeometry, mat: Material, u: CityUniforms | null, shadow: { cast: boolean; receive: boolean }) {
    if (!this.items.length) return null;
    const m = new InstancedMesh(geo, mat, this.items.length);
    const delays = new Float32Array(this.items.length);
    this.items.forEach((it, i) => {
      tmpO.position.copy(it.p);
      tmpO.rotation.set(0, it.yaw, 0);
      tmpO.scale.copy(it.s);
      tmpO.updateMatrix();
      m.setMatrixAt(i, tmpO.matrix);
      if (it.c) m.setColorAt(i, it.c);
      delays[i] = it.d;
    });
    geo.setAttribute("aDelay", new InstancedBufferAttribute(delays, 1));
    if (u) {
      rising(mat, u, true);
      m.customDepthMaterial = risingDepth(u, true);
    }
    m.castShadow = shadow.cast;
    m.receiveShadow = shadow.receive;
    m.computeBoundingSphere();
    return m;
  }
}

/** An instanced mesh whose matrices are written every frame (vehicles, people, birds). */
export function liveMesh(geo: BufferGeometry, mat: Material, count: number, cast = true) {
  const m = new InstancedMesh(geo, mat, count);
  m.instanceMatrix.setUsage(DynamicDrawUsage);
  m.castShadow = cast;
  m.receiveShadow = false;
  m.frustumCulled = false;
  const hide = new Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < count; i++) m.setMatrixAt(i, hide);
  return m;
}

const mq = new Quaternion();
const mv = new Vector3();
const ms = new Vector3();
const UP = new Vector3(0, 1, 0);
const mm = new Matrix4();
/** Writes a placement into a live mesh. */
export function place(m: InstancedMesh, i: number, x: number, y: number, z: number, yaw: number, s = 1, sy = s) {
  mq.setFromAxisAngle(UP, yaw);
  mv.set(x, y, z);
  ms.set(s, sy, s);
  mm.compose(mv, mq, ms);
  m.setMatrixAt(i, mm);
}

// ------------------------------------------------------------------ textures

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function tex(c: HTMLCanvasElement, renderer: WebGLRenderer, srgb = true) {
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

/**
 * Plastered facades: an 8 × 8 atlas of window modules (a window in a wall),
 * with variety in the glass (blinds, curtains, reflections) and a matching
 * emissive map where some rooms are lit for the evening.
 */
export function facadeTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  const N = 8;
  const C = 64;
  const [c, g] = canvas(N * C, N * C);
  const [e, ge] = canvas(N * C, N * C);
  ge.fillStyle = "#000";
  ge.fillRect(0, 0, N * C, N * C);
  g.fillStyle = "#f2ede4";
  g.fillRect(0, 0, N * C, N * C);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = i * C;
      const y = j * C;
      // A faint floor band and grime under each sill.
      g.fillStyle = "rgba(0,0,0,0.06)";
      g.fillRect(x, y + C - 5, C, 5);
      const wx = x + 17;
      const wy = y + 16;
      const ww = C - 34;
      const wh = C - 30;
      g.fillStyle = "#cfc8bc";
      g.fillRect(wx - 3, wy - 3, ww + 6, wh + 7);
      const sky = g.createLinearGradient(0, wy, 0, wy + wh);
      const k = r();
      sky.addColorStop(0, k < 0.5 ? "#8f9ba4" : "#9a958c");
      sky.addColorStop(1, k < 0.5 ? "#4b5560" : "#5d5750");
      g.fillStyle = sky;
      g.fillRect(wx, wy, ww, wh);
      const kind = r();
      if (kind < 0.25) {
        // Blinds part-way down.
        g.fillStyle = "#d9d1c3";
        g.fillRect(wx, wy, ww, wh * (0.2 + r() * 0.5));
      } else if (kind < 0.4) {
        g.fillStyle = "#9a5a3c";
        g.fillRect(wx, wy, ww * 0.35, wh);
      }
      // Mullion.
      g.fillStyle = "#e6e0d5";
      g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      // Sill.
      g.fillStyle = "#ffffff";
      g.fillRect(wx - 4, wy + wh + 2, ww + 8, 3);
      if (r() < lit) {
        ge.fillStyle = r() < 0.7 ? "#ffc27a" : "#ffe2b0";
        ge.fillRect(wx, wy, ww, wh);
        ge.fillStyle = "#000";
        ge.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      }
    }
  return { map: tex(c, renderer), emissive: tex(e, renderer), atlas: N };
}

/** Curtain-wall glass for the office towers: a fine mullion grid with sky in the panes. */
export function glassTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  const N = 8;
  const C = 64;
  const [c, g] = canvas(N * C, N * C);
  const [e, ge] = canvas(N * C, N * C);
  ge.fillStyle = "#000";
  ge.fillRect(0, 0, N * C, N * C);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = i * C;
      const y = j * C;
      const k = 0.85 + r() * 0.3;
      const grd = g.createLinearGradient(x, y, x + C, y + C);
      grd.addColorStop(0, `rgb(${Math.round(150 * k)},${Math.round(170 * k)},${Math.round(182 * k)})`);
      grd.addColorStop(1, `rgb(${Math.round(96 * k)},${Math.round(112 * k)},${Math.round(124 * k)})`);
      g.fillStyle = grd;
      g.fillRect(x, y, C, C);
      g.fillStyle = "#c9c4bb";
      g.fillRect(x, y + C - 6, C, 6);
      g.fillRect(x, y, 3, C);
      g.fillRect(x + C / 2 - 1, y, 2, C);
      if (r() < lit) {
        ge.fillStyle = r() < 0.6 ? "#ffd59a" : "#fff0d6";
        ge.fillRect(x + 3, y, C / 2 - 4, C - 6);
        if (r() < 0.6) ge.fillRect(x + C / 2 + 1, y, C / 2 - 1, C - 6);
      }
    }
  return { map: tex(c, renderer), emissive: tex(e, renderer), atlas: N };
}

/** Corrugated cladding for sheds and warehouses. */
export function corrugatedTexture(renderer: WebGLRenderer) {
  const [c, g] = canvas(64, 64);
  for (let x = 0; x < 64; x++) {
    const v = 0.78 + 0.22 * Math.cos((x / 64) * Math.PI * 2 * 8);
    const k = Math.round(220 * v);
    g.fillStyle = `rgb(${k},${k},${k})`;
    g.fillRect(x, 0, 1, 64);
  }
  return tex(c, renderer);
}

/** Asphalt with a little grain, and paving for the pavements. */
export function groundTextures(renderer: WebGLRenderer, r: Rng) {
  const [a, ga] = canvas(256, 256);
  ga.fillStyle = "#2c2925";
  ga.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const k = 30 + Math.floor(r() * 30);
    ga.fillStyle = `rgba(${k + 10},${k + 6},${k},${0.5 + r() * 0.5})`;
    ga.fillRect(r() * 256, r() * 256, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  const [p, gp] = canvas(128, 128);
  gp.fillStyle = "#c9c2b6";
  gp.fillRect(0, 0, 128, 128);
  gp.strokeStyle = "rgba(60,50,40,0.18)";
  gp.lineWidth = 1;
  for (let i = 0; i <= 128; i += 16) {
    gp.beginPath();
    gp.moveTo(i, 0);
    gp.lineTo(i, 128);
    gp.moveTo(0, i);
    gp.lineTo(128, i);
    gp.stroke();
  }
  return { asphalt: tex(a, renderer), paving: tex(p, renderer) };
}

/** A soft dark disc, laid under buildings and trees as contact shadow (cheap ambient occlusion). */
export function aoTexture(renderer: WebGLRenderer) {
  const [c, g] = canvas(128, 128);
  const grd = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.55)");
  grd.addColorStop(0.6, "rgba(0,0,0,0.25)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return tex(c, renderer, false);
}

// ------------------------------------------------------------------ New York facades

type Draw = (g: CanvasRenderingContext2D, e: CanvasRenderingContext2D, x: number, y: number, C: number, r: Rng, lit: boolean) => void;

/** An N × N atlas of facade modules drawn by `cell`, with a matching emissive (lit rooms) map. */
function atlas(renderer: WebGLRenderer, r: Rng, lit: number, C: number, ground: string, cell: Draw, N = 8) {
  const [c, g] = canvas(N * C, N * C);
  const [e, ge] = canvas(N * C, N * C);
  ge.fillStyle = "#000";
  ge.fillRect(0, 0, N * C, N * C);
  g.fillStyle = ground;
  g.fillRect(0, 0, N * C, N * C);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cell(g, ge, i * C, j * C, C, r, r() < lit);
  return { map: tex(c, renderer), emissive: tex(e, renderer), atlas: N };
}

/** A pane of glass: sky above, room below, with blinds or curtains now and then. */
function pane(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: Rng, cool = false) {
  const k = r();
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, cool ? "#a9bccb" : k < 0.5 ? "#9aa7b1" : "#a39d93");
  sky.addColorStop(0.55, cool ? "#6f8596" : k < 0.5 ? "#5d6872" : "#665f57");
  sky.addColorStop(1, cool ? "#3f4f5d" : "#3a3a3c");
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  const kind = r();
  if (kind < 0.22) {
    g.fillStyle = "#ddd3c2";
    g.fillRect(x, y, w, h * (0.2 + r() * 0.55));
  } else if (kind < 0.34) {
    g.fillStyle = r() < 0.5 ? "#8f5a3e" : "#c9b38c";
    g.fillRect(x, y, w * 0.3, h);
    g.fillRect(x + w * 0.72, y, w * 0.28, h);
  }
}

function litRoom(e: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: Rng) {
  const k = r();
  e.fillStyle = k < 0.55 ? "#ffbf73" : k < 0.85 ? "#ffd9a6" : "#cfe2ff";
  e.fillRect(x, y, w, h);
}

/** Pre-war brick: two-over-two sash windows with stone lintels and sills, coursing in the brick. */
export function brickTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  return atlas(renderer, r, lit, 64, "#ffffff", (g, e, x, y, C, rr, on) => {
    // brick coursing: alternate courses a touch darker, with a few odd bricks
    for (let yy = 0; yy < C; yy += 3) {
      g.fillStyle = (yy / 3) % 2 ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.05)";
      g.fillRect(x, y + yy, C, 1);
      for (let xx = ((yy / 3) % 2) * 4; xx < C; xx += 8) {
        if (rr() < 0.18) {
          g.fillStyle = rr() < 0.5 ? "rgba(0,0,0,0.1)" : "rgba(255,240,220,0.12)";
          g.fillRect(x + xx, y + yy, 7, 3);
        }
      }
    }
    const ww = 22;
    const wh = 34;
    const wx = x + (C - ww) / 2;
    const wy = y + 15;
    // lintel and sill in stone
    g.fillStyle = "#e9e1d2";
    g.fillRect(wx - 4, wy - 5, ww + 8, 4);
    g.fillRect(wx - 3, wy + wh + 1, ww + 6, 3);
    g.fillStyle = "#2b2622";
    g.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
    pane(g, wx, wy, ww, wh, rr);
    // sashes: white frames, a meeting rail, glazing bars
    g.fillStyle = "#efe9dd";
    g.fillRect(wx, wy + wh / 2 - 1, ww, 2);
    g.fillRect(wx + ww / 2 - 0.5, wy, 1, wh);
    g.strokeStyle = "#efe9dd";
    g.lineWidth = 1.5;
    g.strokeRect(wx + 0.75, wy + 0.75, ww - 1.5, wh - 1.5);
    // a floor band of soot under the sill
    g.fillStyle = "rgba(0,0,0,0.05)";
    g.fillRect(x, y + C - 6, C, 6);
    if (on) {
      litRoom(e, wx + 1, wy + 1, ww - 2, wh - 2, rr);
      e.fillStyle = "#000";
      e.fillRect(wx, wy + wh / 2 - 1, ww, 2);
      e.fillRect(wx + ww / 2 - 0.5, wy, 1, wh);
    }
  });
}

/**
 * Limestone, Art Deco: deep vertical window strips between piers, with dark
 * spandrel panels between floors, so a tower reads as soaring piers.
 */
export function stoneTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  return atlas(renderer, r, lit, 64, "#ffffff", (g, e, x, y, C, rr, on) => {
    // stone grain
    for (let k = 0; k < 40; k++) {
      g.fillStyle = rr() < 0.5 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.05)";
      g.fillRect(x + rr() * C, y + rr() * C, 2 + rr() * 6, 1);
    }
    // piers: light, with a shadow on one side so they stand proud
    const sw = 30;
    const sx = x + (C - sw) / 2;
    g.fillStyle = "rgba(0,0,0,0.16)";
    g.fillRect(sx - 3, y, 3, C);
    g.fillStyle = "#2c2a28";
    g.fillRect(sx, y, sw, C);
    pane(g, sx + 1, y + 8, sw - 2, C - 22, rr, true);
    // spandrel: patterned dark metal
    g.fillStyle = "#4a4540";
    g.fillRect(sx, y + C - 13, sw, 11);
    g.fillStyle = "rgba(220,200,160,0.25)";
    for (let k = 0; k < 3; k++) g.fillRect(sx + 4 + k * 9, y + C - 11, 5, 7);
    g.fillStyle = "#e6decf";
    g.fillRect(sx + sw / 2 - 0.5, y + 8, 1, C - 22);
    if (on) litRoom(e, sx + 1, y + 8, sw - 2, C - 22, rr);
  });
}

/** Cast iron, SoHo: tall windows between slim columns, a moulded band at each floor. */
export function ironTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  return atlas(renderer, r, lit, 64, "#ffffff", (g, e, x, y, C, rr, on) => {
    const ww = 40;
    const wx = x + (C - ww) / 2;
    const wy = y + 8;
    const wh = C - 20;
    // column with capital, floor band
    g.fillStyle = "rgba(0,0,0,0.1)";
    g.fillRect(x, y, 4, C);
    g.fillRect(x + C - 4, y, 4, C);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(x + 1, y + 3, 2, C - 6);
    g.fillStyle = "rgba(0,0,0,0.12)";
    g.fillRect(x, y + C - 9, C, 3);
    g.fillRect(x, y, C, 2);
    g.fillStyle = "#26231f";
    g.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
    pane(g, wx, wy, ww, wh, rr);
    // arched head shading and sashes
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(wx, wy, ww, 4);
    g.fillStyle = "#ece6da";
    g.fillRect(wx, wy + wh * 0.58, ww, 2);
    g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    if (on) {
      litRoom(e, wx, wy, ww, wh, rr);
      e.fillStyle = "#000";
      e.fillRect(wx, wy + wh * 0.58, ww, 2);
      e.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    }
  });
}

/** Curtain wall: fine mullions, sky reflected in the glass (lighter at the top of each pane), some floors lit. */
export function curtainTextures(renderer: WebGLRenderer, r: Rng, lit: number) {
  return atlas(renderer, r, lit, 64, "#ffffff", (g, e, x, y, C, rr, on) => {
    const k = 0.86 + rr() * 0.28;
    const grd = g.createLinearGradient(x, y, x + C * 0.4, y + C);
    grd.addColorStop(0, `rgb(${Math.round(196 * k)},${Math.round(212 * k)},${Math.round(222 * k)})`);
    grd.addColorStop(0.5, `rgb(${Math.round(128 * k)},${Math.round(146 * k)},${Math.round(160 * k)})`);
    grd.addColorStop(1, `rgb(${Math.round(86 * k)},${Math.round(100 * k)},${Math.round(114 * k)})`);
    g.fillStyle = grd;
    g.fillRect(x, y, C, C);
    // a slab edge (spandrel) and mullions
    g.fillStyle = "rgba(40,46,52,0.55)";
    g.fillRect(x, y + C - 9, C, 9);
    g.fillStyle = "rgba(225,228,230,0.85)";
    g.fillRect(x, y + C - 10, C, 1);
    for (let m = 0; m <= C; m += 16) g.fillRect(x + m, y, 1, C - 9);
    if (on) {
      e.fillStyle = rr() < 0.65 ? "#ffe1ad" : "#e3efff";
      e.fillRect(x + 1, y, C - 2, C - 10);
      e.fillStyle = "#000";
      for (let m = 0; m <= C; m += 16) e.fillRect(x + m, y, 1, C - 10);
    }
  });
}

/** A rippled water normal map. */
export function waterNormal(renderer: WebGLRenderer) {
  const S = 256;
  const [c, g] = canvas(S, S);
  const img = g.createImageData(S, S);
  const h = (x: number, y: number) => {
    const u = (x / S) * Math.PI * 2;
    const v = (y / S) * Math.PI * 2;
    return Math.sin(u * 3 + v * 2) * 0.5 + Math.sin(u * 7 - v * 5 + 1.3) * 0.3 + Math.sin(u * 13 + v * 11 + 2.1) * 0.15 + Math.sin(v * 17 - u * 3) * 0.1;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = h(x + 1, y) - h(x - 1, y);
      const dy = h(x, y + 1) - h(x, y - 1);
      const n = new Vector3(-dx * 2.2, -dy * 2.2, 1).normalize();
      const i = (y * S + x) * 4;
      img.data[i] = (n.x * 0.5 + 0.5) * 255;
      img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return tex(c, renderer, false);
}

/** Asphalt with patches and wear, a little lighter in the wheel tracks. */
export function asphaltTexture(renderer: WebGLRenderer, r: Rng) {
  const [a, ga] = canvas(512, 512);
  ga.fillStyle = "#34312d";
  ga.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const k = 34 + Math.floor(r() * 34);
    ga.fillStyle = `rgba(${k + 8},${k + 5},${k},${0.35 + r() * 0.5})`;
    ga.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  for (let i = 0; i < 14; i++) {
    ga.fillStyle = r() < 0.5 ? "rgba(20,18,16,0.35)" : "rgba(90,86,80,0.18)";
    const w = 20 + r() * 70;
    ga.fillRect(r() * 512, r() * 512, w, 10 + r() * 40);
  }
  ga.strokeStyle = "rgba(15,14,13,0.5)";
  ga.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    ga.beginPath();
    let x = r() * 512;
    let y = r() * 512;
    ga.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (r() - 0.5) * 40;
      y += (r() - 0.5) * 40;
      ga.lineTo(x, y);
    }
    ga.stroke();
  }
  return tex(a, renderer);
}

export function std(params: ConstructorParameters<typeof MeshStandardMaterial>[0]) {
  return new MeshStandardMaterial(params);
}
