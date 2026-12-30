/**
 * One world per page. The page's sections scroll over a canvas that stays put;
 * each section that means something to the world carries `data-beat`, and the
 * world says where on its own timeline that beat belongs. Between beats the
 * timeline is a smooth monotone curve through those points, so a long section
 * slows the camera down and nothing ever runs backwards or jumps.
 *
 * GSAP owns the only link to the scroll (one scrubbed ScrollTrigger); the page
 * itself scrolls natively. A world never listens to scroll.
 */
import {
  type BufferGeometry,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Matrix4,
  Mesh,
  type MeshStandardMaterial,
  NoToneMapping,
  type Object3D,
  PCFShadowMap,
  type PerspectiveCamera,
  RepeatWrapping,
  type Scene,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { loadGsap } from "@/lib/gsap";
import { frameTime } from "@/lib/lenis";
import { calm, introCollecting, introOver } from "@/lib/readiness";
import { releaseContext } from "@/lib/webgl";
import type { Finish } from "./finish";
import { type Block, readBlocks } from "./legible";
import { mirrors } from "./mirror";

export type WorldName = "forest" | "dive" | "fabrication" | "metropolis" | "spark" | "door" | "engine" | "highway" | "coast" | "london" | "bazaar" | "workshop" | "studio" | "cableway" | "years" | "origin" | "ledger" | "ghat" | "dispensary" | "files" | "isles" | "circuit" | "swarm" | "house" | "viaduct" | "planet" | "coilhall" | "freight" | "river" | "blueprint" | "constellation" | "podcast" | "circle" | "archive" | "gallery" | "vault" | "clock" | "observatory";

export type WorldKit = {
  tier: 1 | 2;
  renderer: WebGLRenderer;
  /** Every mesh of a packed GLB, in plain floats and with its own transform applied. */
  meshes: (file: string) => Promise<Map<string, { geometry: BufferGeometry; material: string }[]>>;
  /** A texture from the world's folder, laid out for GLB coordinates (`plane`: for three.js ones). Data maps (normals, masks) pass `data`. */
  map: (file: string, o?: { data?: boolean; clamp?: boolean; anisotropy?: number; plane?: boolean }) => Texture;
  json: <T>(file: string) => Promise<T>;
};

export type Beat = { name: string; at: number; weight: number; side: string; el: HTMLElement };

export type Frame = {
  /** Where the page is on the world's timeline. */
  at: number;
  /** Timeline units per second, smoothed. */
  speed: number;
  dt: number;
  time: number;
  aspect: number;
  /** Words are on their surfaces in the scene (wide screens) rather than in the page's flow. */
  wide: boolean;
  /** Pointer, eased, -1..1. */
  px: number;
  py: number;
  /** How present each beat's words are, 0..1. */
  beats: Beat[];
  /** Only the camera is wanted (to compose words at a stop): skip anything expensive. */
  probe?: boolean;
};

/**
 * Something in the scene that notices the pointer. The runtime works out what is
 * under it; the world decides what that means. Never needed to read the page.
 */
export type Thing = {
  /** Where it is, kept up to date by the world. */
  at: Vector3;
  /** How near the pointer has to come, in metres. */
  r: number;
  /** 0..1, eased by the runtime. */
  hover: number;
  on?: () => boolean;
  act?: () => void;
};

export type World = {
  scene: Scene;
  camera: PerspectiveCamera;
  finish: Finish;
  /** Where each beat sits on the timeline. A pair spans a section read from top to bottom. */
  keys: Record<string, number | [number, number]>;
  /** How far the camera goes on moving while a stop is read, as a share of the way to its neighbour (0.05). Less where that way is long and the words stand close. */
  drift?: Record<string, number>;
  frame: (f: Frame) => void;
  /** Surfaces in the scene that carry the page's words: centre and facing (x right, y up), and size in metres. */
  places?: Record<string, { matrix: Matrix4; w: number; h: number }>;
  things?: Thing[];
  dispose?: () => void;
};

const BASE = "/3d/worlds/";

function createKit(name: WorldName, renderer: WebGLRenderer, tier: 1 | 2, textures: Set<Texture>, waits: Promise<unknown>[]): WorldKit {
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const loader = new TextureLoader();
  return {
    tier,
    renderer,
    async meshes(file) {
      const g = await gltf.loadAsync(`${BASE}${name}/${file}.glb`);
      g.scene.updateMatrixWorld(true);
      const out = new Map<string, { geometry: BufferGeometry; material: string }[]>();
      g.scene.traverse((o: Object3D) => {
        if (!(o instanceof Mesh)) return;
        // Packing stores identical geometry once; every part needs its own copy to be moved in place.
        const geo = (o.geometry as BufferGeometry).clone();
        // Meshes arrive quantised; back to floats so shaders can use real metres.
        for (const k of Object.keys(geo.attributes)) {
          const a = geo.attributes[k];
          const f = new Float32Array(a.count * a.itemSize);
          for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c);
          geo.setAttribute(k, new Float32BufferAttribute(f, a.itemSize));
        }
        geo.applyMatrix4(o.matrixWorld);
        // A mesh with several materials loads as a group of meshes: file them under the group.
        const owner = o.parent && o.parent !== g.scene && o.parent.name ? o.parent.name : o.name;
        const m = o.material as Material;
        out.set(owner, [...(out.get(owner) ?? []), { geometry: geo, material: m.name.replace("~", "") }]);
        m.dispose();
      });
      return out;
    },
    map(file, o = {}) {
      let t!: Texture;
      waits.push(
        new Promise((done) => {
          t = loader.load(`${BASE}${name}/${file}.webp`, done, undefined, done);
        }),
      );
      t.flipY = !!o.plane;
      if (!o.data) t.colorSpace = SRGBColorSpace;
      if (!o.clamp) t.wrapS = t.wrapT = RepeatWrapping;
      t.minFilter = LinearMipmapLinearFilter;
      t.magFilter = LinearFilter;
      t.anisotropy = o.anisotropy ?? (tier === 2 ? 4 : 2);
      textures.add(t);
      return t;
    },
    json: (file) => fetch(`${BASE}${name}/${file}.json`).then((r) => r.json()),
  };
}

/** Monotone cubic through (x, y) points sorted by x (Fritsch–Carlson). */
export function curve(points: [number, number][]) {
  const p = points.filter((q, i) => i === 0 || q[0] > points[i - 1][0] + 0.5);
  const n = p.length;
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  const m = p.map((_, i) => (i === 0 ? d[0] ?? 0 : i === n - 1 ? d[n - 2] ?? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x: number) => {
    if (n === 0) return 0;
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, a = t * t, b = a * t;
    return p[i][1] * (2 * b - 3 * a + 1) + h * m[i] * (b - 2 * a + t) + p[i + 1][1] * (3 * a - 2 * b) + h * m[i + 1] * (b - a);
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The code of each world, fetched only when its page is open. */
const PLACES = {
  forest: () => import("./worlds/forest").then((m) => m.forest),
  metropolis: () => import("./worlds/metropolis").then((m) => m.metropolis),
  door: () => import("./worlds/door").then((m) => m.door),
  engine: () => import("./worlds/engine").then((m) => m.engine),
  coast: () => import("./worlds/coast").then((m) => m.coast),
  bazaar: () => import("./worlds/bazaar").then((m) => m.bazaar),
  workshop: () => import("./worlds/workshop").then((m) => m.workshop),
  studio: () => import("./worlds/studio").then((m) => m.studio),
  cableway: () => import("./worlds/cableway").then((m) => m.cableway),
  years: () => import("./worlds/years").then((m) => m.years),
  origin: () => import("./worlds/origin").then((m) => m.origin),
  ledger: () => import("./worlds/ledger").then((m) => m.ledger),
  ghat: () => import("./worlds/ghat").then((m) => m.ghat),
  dispensary: () => import("./worlds/dispensary").then((m) => m.dispensary),
  files: () => import("./worlds/files").then((m) => m.files),
  isles: () => import("./worlds/isles").then((m) => m.isles),
  circuit: () => import("./worlds/circuit").then((m) => m.circuit),
  swarm: () => import("./worlds/swarm").then((m) => m.swarm),
  house: () => import("./worlds/house").then((m) => m.house),
  viaduct: () => import("./worlds/viaduct").then((m) => m.viaduct),
  planet: () => import("./worlds/planet").then((m) => m.planet),
  coilhall: () => import("./worlds/coilhall").then((m) => m.coilhall),
  freight: () => import("./worlds/freight").then((m) => m.freight),
  river: () => import("./worlds/river").then((m) => m.river),
  blueprint: () => import("./worlds/blueprint").then((m) => m.blueprint),
  constellation: () => import("./worlds/constellation").then((m) => m.constellation),
  podcast: () => import("./worlds/podcast").then((m) => m.podcast),
  circle: () => import("./worlds/circle").then((m) => m.circle),
  archive: () => import("./worlds/archive").then((m) => m.archive),
  gallery: () => import("./worlds/gallery").then((m) => m.gallery),
  vault: () => import("./worlds/vault").then((m) => m.vault),
  clock: () => import("./worlds/clock").then((m) => m.clock),
  observatory: () => import("./worlds/observatory").then((m) => m.observatory),
  london: () => import("./worlds/london").then((m) => m.london),
  highway: () => import("./worlds/highway").then((m) => m.highway),
  spark: () => import("./worlds/spark").then((m) => m.spark),
  dive: () => import("./worlds/dive").then((m) => m.dive),
  fabrication: () => import("./worlds/fabrication").then((m) => m.fabrication),
};

/** Everything a world needs that is not work for the graphics card. */
export const fetchWorld = (name: WorldName) => Promise.all([PLACES[name](), loadGsap()]);

export function createWorld(o: {
  name: WorldName;
  root: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  tier: 1 | 2;
  onReady: () => void;
  /** Called as it gets further: made, uploaded, first picture. */
  onStep?: () => void;
  /** Its shaders are new to this browser and will take seconds: open the page on the still picture meanwhile. */
  onLater?: () => void;
}) {
  const { root, stage, canvas, tier } = o;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: "high-performance" });
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const textures = new Set<Texture>();
  const waits: Promise<unknown>[] = [];
  const kit = createKit(o.name, renderer, tier, textures, waits);

  let world: World | null = null;
  let dead = false;
  let visible = false;
  let to: (scroll: number) => number = () => 0;
  let marks: { name: string; el: HTMLElement; mid: number; half: number; side: string }[] = [];
  let solids: [number, number][] = [];
  /** Words that stand in the scene: `to` takes the element's own pixels to where they are in the world. */
  let spots: { el: HTMLElement; box: HTMLElement; mark: string; to: Matrix4; ox: number; oy: number; on: number; d?: number; m?: number[]; x?: number; y?: number; from?: number; till?: number }[] = [];
  let blocks: Block[] = [];
  const poses = new Map<string, { view: Matrix4; x: number; y: number }>();
  let posed = 0, snap = false;
  let top = 0;
  let span = 1;
  let vh = window.innerHeight;
  const state = { p: 0 };
  let ctx: { revert: () => void } | null = null;

  const measure = () => {
    if (!world || !root.getClientRects().length) return;
    vh = stage.clientHeight || window.innerHeight;
    const y0 = window.scrollY;
    const r = root.getBoundingClientRect();
    top = r.top + y0;
    span = Math.max(1, r.height - window.innerHeight);
    const pts: [number, number][] = [];
    const stops: { a: number; z: number; k0: number; k1: number; drift: number }[] = [];
    marks = [];
    const wide = window.matchMedia("(min-width: 64rem) and (min-aspect-ratio: 1/1)").matches;
    // Below 64rem every page sets its words on the left, whatever side they take on wide screens.
    const narrow = window.matchMedia("(max-width: 63.99rem)").matches;
    const sideOf = (el: HTMLElement) => (narrow && el.dataset.side === "right" ? "left" : (el.dataset.side ?? ""));
    root.querySelectorAll<HTMLElement>("[data-beat]").forEach((el) => {
      const b = el.getBoundingClientRect(), y = b.top + y0, name = el.dataset.beat ?? "";
      const k = world!.keys[name];
      if (k === undefined) return;
      const plates = wide ? [] : Array.from(el.querySelectorAll<HTMLElement>("[data-place]"));
      if (plates.length) {
        // In the flow the words sit under the picture, so the stop is where the plate has
        // just come fully into view, and it holds until the plate has been read.
        const a = plates[0].getBoundingClientRect().top + y0, z = plates[plates.length - 1].getBoundingClientRect().bottom + y0;
        const rest = Math.max(0, Math.min(z - vh * 0.95, a - vh * 0.42)), leave = Math.max(rest + 1, a - vh * 0.22);
        const [k0, k1] = typeof k === "number" ? [k, k] : k;
        pts.push([rest, k0], [leave, k1]);
        marks.push({ name, el, mid: (rest + leave + vh) / 2, half: (leave - rest + vh) / 2, side: sideOf(el) });
        return;
      }
      // A stop is a slow stretch, not a halt: the camera keeps drifting while its words are
      // read and has more than half of the way between two stops to pick up speed and lose it.
      // Sections taller than a stop (a form, a list) hold for as long as they take to read.
      const mid = y + b.height / 2 - vh / 2;
      const hold = wide ? Math.max((b.height - vh * 0.8) * 0.62, b.height - vh * 1.3, vh * 0.2) : Math.max(b.height - vh * 0.52, vh * 0.2);
      stops.push({ a: mid - hold / 2, z: mid + hold / 2, k0: typeof k === "number" ? k : k[0], k1: typeof k === "number" ? k : k[1], drift: world!.drift?.[name] ?? 0.05 });
      marks.push({ name, el, mid: y + b.height / 2, half: b.height / 2, side: sideOf(el) });
    });
    // `data-place` puts a piece of the page on a surface in the world. It stays the
    // same live HTML; only wide screens pin it, small ones read it in the flow.
    root.toggleAttribute("data-wide", wide);
    spots = [];
    root.querySelectorAll<HTMLElement>("[data-place]").forEach((el) => {
      const place = world!.places?.[el.dataset.place ?? ""], box = el.offsetParent as HTMLElement | null, beat = el.closest<HTMLElement>("[data-beat]");
      if (!wide || !place || !box || !beat) {
        el.removeAttribute("data-on");
        el.style.transform = el.style.width = el.style.height = el.style.opacity = el.style.pointerEvents = "";
        return;
      }
      const px = Number(el.dataset.px) || 720;
      el.style.width = `${px}px`;
      el.style.height = `${(px * place.h) / place.w}px`;
      const k = place.w / px;
      spots.push({ el, box, mark: beat.dataset.beat ?? "", to: new Matrix4().set(k, 0, 0, -place.w / 2, 0, -k, 0, place.h / 2, 0, 0, k, 0, 0, 0, 0, 1).premultiply(place.matrix), ox: 0, oy: 0, on: -1 });
    });
    // `data-set="7"` is composed by the page's own styles, on its own grid, and then stands
    // in the world seven metres from where you stop: at the stop it is exactly as designed,
    // on the way there and past it, it is part of the scene.
    const cw = stage.clientWidth, ch = stage.clientHeight, aspect = cw / ch;
    if (Math.abs(aspect - posed) > 0.001) poses.clear();
    posed = aspect;
    root.querySelectorAll<HTMLElement>("[data-set]").forEach((el) => {
      const beat = el.closest<HTMLElement>("[data-beat]"), box = el.closest<HTMLElement>("[data-hold]"), name = beat?.dataset.beat ?? "", k = world!.keys[name];
      if (!wide || !beat || !box || k === undefined) {
        el.removeAttribute("data-on");
        el.style.transform = el.style.opacity = el.style.pointerEvents = "";
        return;
      }
      let at = poses.get(name);
      if (!at) {
        const cam = world!.camera, m = marks.find((q) => q.name === name);
        mirrors.asleep = true;
        world!.frame({ at: typeof k === "number" ? k : (k[0] + k[1]) / 2, speed: 0, dt: 0.05, time: 0, aspect, wide: true, px: 0, py: 0, probe: true, beats: [{ name, el: beat, side: m?.side ?? "", at: 0, weight: 1 }] });
        mirrors.asleep = false;
        cam.updateMatrixWorld();
        at = { view: cam.matrixWorld.clone(), x: 1 / cam.projectionMatrix.elements[0], y: 1 / cam.projectionMatrix.elements[5] };
        poses.set(name, at);
        snap = true;
      }
      let x = 0, y = 0;
      for (let q: HTMLElement | null = el; q && q !== box; q = q.offsetParent as HTMLElement | null) {
        x += q.offsetLeft;
        y += q.offsetTop;
      }
      const d = Number(el.dataset.set) || 6, u = at.x * d, v = at.y * d;
      spots.push({ el, box, mark: name, to: new Matrix4().set((2 * u) / cw, 0, 0, ((2 * x) / cw - 1) * u, 0, (-2 * v) / ch, 0, (1 - (2 * y) / ch) * v, 0, 0, 1, -d, 0, 0, 0, 1).premultiply(at.view), ox: x, oy: y, on: -1, d });
    });
    // Read where the lines are with the words lying flat; they are stood up again with the next frame.
    spots.forEach((s) => (s.el.style.transform = "none"));
    blocks = readBlocks(root);
    // How far the lettering itself reaches across its place, which is often wider than its lines.
    spots.forEach((s) => {
      const own = blocks.filter((b) => b.host === s.el);
      s.from = own.length ? Math.min(...own.map((b) => b.x0)) : undefined;
      s.till = own.length ? Math.max(...own.map((b) => b.x1)) : undefined;
    });
    stops.sort((a, b) => a.a - b.a);
    stops.forEach((s, i) => {
      const before = stops[i - 1], after = stops[i + 1];
      const drift = s.drift * Math.min(before ? s.k0 - before.k1 : Infinity, after ? after.k0 - s.k1 : Infinity);
      if (Number.isFinite(drift) && drift > 0) {
        const c = (s.k0 + s.k1) / 2;
        if (before) s.k0 = Math.min(s.k0, c - drift);
        if (after) s.k1 = Math.max(s.k1, c + drift);
      }
      pts.push([Math.max(0, s.a), s.k0], [Math.max(1, s.z), s.k1]);
    });
    pts.sort((a, b) => a[0] - b[0]);
    to = curve(pts);
    solids = Array.from(root.querySelectorAll<HTMLElement>("[data-solid]")).map((el) => {
      const b = el.getBoundingClientRect();
      return [b.top + y0, b.bottom + y0];
    });
  };

  // ---- size and quality ----
  let w = 0, h = 0, scale = 1;
  const resize = () => {
    if (!world) return;
    const cw = stage.clientWidth, ch = stage.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(window.devicePixelRatio || 1, tier === 2 ? 1.5 : 1.25) * scale;
    const nw = Math.round(cw * dpr), nh = Math.round(ch * dpr);
    if (nw === w && nh === h) return;
    w = nw;
    h = nh;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    world.finish.resize(w, h);
    world.camera.aspect = cw / ch;
    world.camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => {
    resize();
    measure();
  });
  ro.observe(stage);
  ro.observe(root);

  // ---- pointer ----
  let tx = 0, ty = 0, px = 0, py = 0;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  // What the pointer is over, unless it is over words or a control.
  let mx = -1, my = -1, near: Thing | null = null;
  const WORDS = "a,button,summary,input,label,h1,h2,h3,p,dl,figure,li>div>*,[data-solid],[data-set],[data-place]";
  const open = (t: EventTarget | null) => t instanceof Element && root.contains(t) && !t.closest(WORDS);
  const spot = new Vector3();
  const under = (x: number, y: number) => {
    let best: Thing | null = null, least = Infinity;
    const cam = world?.camera, box = stage.getBoundingClientRect();
    if (!cam || !world?.things) return null;
    for (const t of world.things) {
      if (t.on && !t.on()) continue;
      spot.copy(t.at).project(cam);
      if (spot.z > 1 || spot.z < -1) continue;
      const depth = spot.copy(t.at).applyMatrix4(cam.matrixWorldInverse).z, reach = Math.max(22, (t.r * cam.projectionMatrix.elements[5] * box.height) / 2 / Math.max(0.1, -depth));
      spot.copy(t.at).project(cam);
      const d = Math.hypot(((spot.x + 1) / 2) * box.width + box.left - x, ((1 - spot.y) / 2) * box.height + box.top - y);
      if (d < reach && -depth < least) {
        least = -depth;
        best = t;
      }
    }
    return best;
  };
  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const free = open(e.target);
    mx = free ? e.clientX : -1;
    my = free ? e.clientY : -1;
  };
  const onTap = (e: MouseEvent) => {
    if (!open(e.target)) return;
    const t = under(e.clientX, e.clientY);
    if (!t) return;
    t.hover = 1;
    t.act?.();
    still = 0;
  };
  window.addEventListener("pointermove", onOver, { passive: true });
  root.addEventListener("click", onTap);

  // ---- words on surfaces ----
  const gaze = new Vector3(), lens = new Matrix4(), page = new Matrix4(), all = new Matrix4();
  const pin = (beats: Beat[]) => {
    if (!world || !spots.length) return;
    const cam = world.camera, cw = stage.clientWidth, ch = stage.clientHeight, s0 = stage.getBoundingClientRect();
    cam.updateMatrixWorld();
    lens.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    cam.getWorldDirection(gaze);
    // Read every box first, then write, so the page is laid out at most once.
    const boxes = spots.map((s) => (beats.find((b) => b.name === s.mark)?.weight ?? 0) > 0.001 ? s.box.getBoundingClientRect() : null);
    spots.forEach((s, i) => {
      const b = boxes[i];
      let on = b ? smooth(0, 0.35, beats.find((q) => q.name === s.mark)!.weight) : 0;
      if (b) {
        page.set(cw / 2, 0, 0, cw / 2 + s0.left - b.left - s.ox, 0, -ch / 2, 0, ch / 2 + s0.top - b.top - s.oy, 0, 0, 1, 0, 0, 0, 0, 1);
        all.multiplyMatrices(page, lens).multiply(s.to);
        const e = all.elements;
        // Scaled so the last term is one: browsers are happiest with that.
        const q = 1 / (e[15] || 1);
        const to3d = `matrix3d(${e.map((v) => +(v * q).toPrecision(8)).join(",")})`;
        // Walking up to words, they thin out before they loom: you never pass through them.
        // Nor do they hang far ahead as small print.
        const deep = e[3] * (s.el.offsetWidth / 2) + e[7] * (s.el.offsetHeight / 2) + e[15];
        if (e[15] <= 0 || deep <= 0) on = 0;
        else if (s.d) on *= smooth(0.5, 0.84, deep / s.d) * (1 - smooth(1.6, 2.3, deep / s.d));
        // Words are for reading: they are there while you face them, and gone before they turn edge-on.
        const n = s.to.elements;
        on *= smooth(0.8, 0.93, Math.abs(gaze.x * n[8] + gaze.y * n[9] + gaze.z * n[10]) / (Math.hypot(n[8], n[9], n[10]) || 1));
        // What is not seen stays where the page put it: projected from behind the camera it would land
        // anywhere, and make the page thousands of screens long.
        if (on > 0) s.el.style.transform = to3d;
        s.m = e.map((v) => v * q);
        s.x = b.left + s.ox - s0.left;
        s.y = b.top + s.oy - s0.top;
        // Lines the edge of the screen runs through cannot be read: they come as they come into the picture.
        if (on > 0 && s.from !== undefined && s.till !== undefined) {
          const m = s.m, mid = s.el.offsetHeight / 2;
          const at = (x: number) => (m[0] * x + m[4] * mid + m[12]) / Math.max(1e-3, m[3] * x + m[7] * mid + m[15]) + s.x!;
          const l = at(s.from), r = at(s.till), out = Math.max(0, -l) + Math.max(0, r - cw);
          on *= 1 - smooth(0.02, 0.26, out / Math.max(1, r - l));
        }
      }
      if (on === s.on) return;
      s.on = on;
      s.el.style.opacity = on.toFixed(3);
      // Unseen, it still belongs to screen readers, search and the Tab key, but must not
      // catch the pointer or stretch the page.
      s.el.style.pointerEvents = on > 0.5 ? "" : "none";
      if (on === 0) s.el.style.transform = "none";
      // Each line's own entrance begins as the words begin to show, so both are one movement.
      s.el.toggleAttribute("data-on", on > (s.el.hasAttribute("data-on") ? 0.06 : 0.22));
    });
  };

  /** Tells the picture where the words now are, so it can keep them readable. */
  const boxed: Parameters<Finish["words"]>[0] = [];
  const show = () => {
    boxed.length = 0;
    const cw = stage.clientWidth, ch = stage.clientHeight, s0 = stage.getBoundingClientRect(), frames = new Map<HTMLElement, DOMRect>();
    for (const b of blocks) {
      const s = spots.find((q) => q.el === b.host);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      if (s) {
        if (!s.m || s.on <= 0) continue;
        const m = s.m;
        for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) {
          const k = 1 / Math.max(1e-3, m[3] * x + m[7] * y + m[15]), u = (m[0] * x + m[4] * y + m[12]) * k + (s.x ?? 0), v = (m[1] * x + m[5] * y + m[13]) * k + (s.y ?? 0);
          x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
        }
      } else {
        let f = frames.get(b.host);
        if (!f) frames.set(b.host, (f = b.host.getBoundingClientRect()));
        x0 = f.left - s0.left + b.x0; x1 = f.left - s0.left + b.x1; y0 = f.top - s0.top + b.y0; y1 = f.top - s0.top + b.y1;
      }
      if (y1 < -ch * 0.15 || y0 > ch * 1.15 || x1 < 0 || x0 > cw) continue;
      boxed.push({ x0: Math.max(-0.2, x0 / cw), x1: Math.min(1.2, x1 / cw), y0: Math.max(-0.3, y0 / ch), y1: Math.min(1.3, y1 / ch), pale: b.pale, need: b.need * (s ? s.on : 1) });
    }
    world?.finish.words(boxed);
  };

  // Tabbing to a link on a surface goes to where that surface can be read.
  const onFocus = (e: FocusEvent) => {
    const s = spots.find((q) => q.el.contains(e.target as Node)), m = s && marks.find((q) => q.name === s.mark);
    if (s && m) {
      if (s.on < 0.9) window.scrollTo({ top: m.mid - vh / 2, behavior: "instant" });
      return;
    }
    // Anything else tabbed to comes fully into view, clear of the bar at the top.
    const el = e.target as HTMLElement;
    if (!root.hasAttribute("data-wide") || !el.matches(":focus-visible")) return;
    const b = el.getBoundingClientRect();
    if (b.top < 90 || b.bottom > vh - 24) window.scrollBy({ top: b.top + b.height / 2 - vh / 2, behavior: "instant" });
  };
  root.addEventListener("focusin", onFocus);

  // ---- the loop ----
  const PULL = 9;
  let pos = 0, vel = 0;
  let last = 0, time = 0, at = 0, speed = 0, first = true, still = 0, odd = false, slow = 0, count = 0;
  const step = (now: number, force = false) => {
    if (!world) return;
    const run_ = last, raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(raw, 0.05);
    // The camera has weight: it is drawn after the scroll by a critically damped spring,
    // so it always sets off from the speed it already has and never overshoots a stop.
    const goal = state.p * span + top;
    if (!run_ || Math.abs(goal - pos) > vh * 3.5) {
      // Too far to fly past everything between: dissolve there instead.
      if (run_ && !force) stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 560, easing: "cubic-bezier(.4,0,.2,1)" });
      pos = goal;
      vel = 0;
    } else {
      const k = Math.exp(-PULL * dt), x = pos - goal, j = (vel + PULL * x) * dt;
      pos = goal + (x + j) * k;
      vel = (vel - PULL * j) * k;
    }
    const scroll = pos;
    // Nothing to draw while an opaque section covers the whole stage.
    if (!force && solids.some(([a, b]) => window.scrollY >= a && window.scrollY + vh <= b)) {
      pos = goal;
      vel = 0;
      return;
    }
    const next = to(scroll);
    const v = (next - at) / Math.max(dt, 0.001);
    if (first) speed = 0;
    else speed += (v - speed) * Math.min(1, dt * 6);
    still = Math.abs(next - at) < 1e-4 && Math.abs(tx - px) + Math.abs(ty - py) < 0.01 ? still + dt : 0;
    at = next;
    first = false;
    time += dt;
    if (world.things) {
      const was = near;
      near = mx >= 0 ? under(mx, my) : null;
      if (near !== was) root.style.cursor = near ? "pointer" : "";
      for (const t of world.things) t.hover += ((t === near ? 1 : 0) - t.hover) * Math.min(1, dt * (t === near ? 7 : 1.6));
      if (near) still = 0;
    }
    px += (tx - px) * Math.min(1, dt * 2.4);
    py += (ty - py) * Math.min(1, dt * 2.4);
    // At rest the wind and the dust need no more than half the frames on a small machine.
    odd = !odd;
    if (!force && tier === 1 && still > 0.8 && odd) return;
    const mid = scroll + vh / 2;
    const beats = marks.map((m) => ({ name: m.name, el: m.el, side: m.side, at: 0, weight: 1 - smooth(vh * 0.32, vh * 0.72, Math.max(0, Math.abs(mid - m.mid) - Math.max(0, m.half - vh * 0.5))) }));
    world.frame({ at, speed, dt: snap ? 0.05 : dt, time, aspect: w / h, wide: spots.length > 0, px, py, beats });
    snap = false;
    pin(beats);
    show();
    world.finish.render(world.scene, world.camera);
    // Slow frames in a row: draw fewer pixels rather than fewer frames.
    // (One long frame is the browser doing something else, not the picture being too big.)
    if (!force && still === 0 && raw < 0.1) {
      count++;
      slow += raw;
      if (count >= 45) {
        const mean = slow / count;
        if (mean > 0.024 && mean < 0.2 && scale > 0.6) {
          scale = Math.max(0.6, scale * 0.85);
          resize();
        }
        count = slow = 0;
      }
    }
  };
  // One clock for everything: GSAP's ticker moves the page first (SmoothScroll), then the
  // scroll-tied text, then the camera and the words that stand in front of it, all in the
  // same frame. Two clocks would leave the words one frame of scrolling away from their place.
  let ticker: { add: (f: () => void) => void; remove: (f: () => void) => void } | null = null;
  let running = false;
  const loop = () => step(frameTime());
  const run = () => {
    const on = visible && !document.hidden && !!world && !dead && !!ticker;
    if (on === running) return;
    running = on;
    if (on) {
      last = 0;
      count = slow = 0;
      ticker?.add(loop);
    } else ticker?.remove(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  io.observe(root);
  document.addEventListener("visibilitychange", run);

  // ---- start ----
  const build = PLACES[o.name];

  Promise.all([build(), loadGsap()])
    .then(async ([make, { gsap, ScrollTrigger }]) => {
      if (dead) return;
      const made = await make(kit);
      await Promise.all(waits);
      if (dead) return made.dispose?.();
      world = made;
      ticker = gsap.ticker;
      resize();
      measure();
      o.onStep?.();
      // Compile and upload before the first frame is due, a little at a time. Shaders are built on
      // threads of their own, all at once; uploads and draws wait until the intro in front of them
      // stands still.
      const seen = new Set<number>(Object.values(made.keys).flatMap((k) => (typeof k === "number" ? [k] : [k[0]])));
      const stops = [...seen].sort((a, b) => a - b);
      const drawn = (at: number): Frame => ({ at, speed: 0, dt: 0.05, time: 0, aspect: w / h, wide: spots.length > 0, px: 0, py: 0, beats: [] });
      const built = () => {
        // Nothing is drawn meanwhile, so nothing else would send the work on its way.
        renderer.getContext().flush();
        return (renderer.info.programs as { isReady?: () => boolean }[] | null)?.every((p) => p.isReady?.() ?? true) ?? true;
      };
      if (introCollecting()) {
        // A browser keeps the shaders it has built. One of them tells whether it has been here before:
        // if so the rest are a moment's work, and the page opens on the living scene. If not, nobody
        // is kept waiting for them, and they are not built while the screen is opening either.
        let one: Object3D | undefined;
        made.scene.traverseVisible((x) => {
          if (!one && (x as Mesh).isMesh && ((x as Mesh).material as MeshStandardMaterial).isMeshStandardMaterial) one = x;
        });
        await calm();
        if (one) {
          renderer.setRenderTarget(made.finish.target);
          renderer.compile(one, made.camera, made.scene);
          const from = performance.now();
          while (!built() && performance.now() - from < 60) await new Promise((r) => setTimeout(r, 6));
          if (dead) return;
          if (!built()) {
            o.onLater?.();
            await introOver();
            if (dead) return;
          }
        }
      }
      made.finish.warm();
      const eyes = mirrors.eyes.splice(0);
      for (const j of stops.flatMap((k) => [k, k + 0.5])) {
        // A light or a shadow switched off at a stop means another version of every material.
        mirrors.asleep = true;
        made.frame({ ...drawn(j), probe: true });
        mirrors.asleep = false;
        renderer.setRenderTarget(made.finish.target);
        for (const eye of eyes) made.scene.traverse((x) => x.layers.test(eye.layers) && !x.children.length && renderer.compile(x, eye, made.scene));
        renderer.compile(made.scene, made.camera);
        renderer.getContext().flush();
        await new Promise((r) => setTimeout(r));
        if (dead) return;
      }
      await calm();
      for (const t of textures) {
        renderer.initTexture(t);
        await new Promise((r) => setTimeout(r));
        if (dead) return;
      }
      o.onStep?.();
      // Anything still being built is waited for here, not inside a draw.
      for (let i = 0; i < 400 && !built(); i++) {
        await new Promise((r) => setTimeout(r, 10));
        if (dead) return;
      }
      o.onStep?.();
      ctx = gsap.context(() => {
        gsap.fromTo(state, { p: 0 }, { p: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
      });
      ScrollTrigger.addEventListener("refresh", measure);
      off = () => ScrollTrigger.removeEventListener("refresh", measure);
      state.p = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      measure();
      // Draw every stop once behind the still: buffers and shaders reach the GPU now, not mid-scroll.
      for (const k of stops) {
        for (const j of [k, k + 0.5]) {
          mirrors.asleep = true;
          made.frame({ ...drawn(j), probe: true });
          mirrors.asleep = false;
          made.frame(drawn(j));
          made.finish.render(made.scene, made.camera);
        }
        await calm();
        await new Promise((r) => setTimeout(r));
        if (dead) return;
      }
      step(frameTime(), true);
      if (process.env.NODE_ENV !== "production") Object.assign(window, { __world: { world: made, renderer, state, step, info: () => ({ at, scale, w, h, ...renderer.info.render }) } });
      o.onReady();
      run();
    })
    .catch((e) => {
      if (process.env.NODE_ENV !== "production") console.error(e);
    });
  let off = () => {};

  return {
    dispose() {
      dead = true;
      run();
      off();
      root.removeEventListener("focusin", onFocus);
      ctx?.revert();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointermove", onOver);
      root.removeEventListener("click", onTap);
      root.style.cursor = "";
      if (world) {
        world.dispose?.();
        world.finish.dispose();
        world.scene.traverse((x) => {
          const m = x as Mesh;
          m.geometry?.dispose();
          const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
          mats.forEach((q) => q.dispose());
        });
      }
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      releaseContext(renderer.getContext());
      world = null;
    },
  };
}
