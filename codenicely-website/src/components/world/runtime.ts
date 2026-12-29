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
  NoToneMapping,
  type Object3D,
  PCFShadowMap,
  type PerspectiveCamera,
  RepeatWrapping,
  type Scene,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { loadGsap } from "@/lib/gsap";
import { releaseContext } from "@/lib/webgl";
import type { Finish } from "./finish";

export type WorldName = "forest" | "dive" | "fabrication";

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
};

export type World = {
  scene: Scene;
  camera: PerspectiveCamera;
  finish: Finish;
  /** Where each beat sits on the timeline. A pair spans a section read from top to bottom. */
  keys: Record<string, number | [number, number]>;
  frame: (f: Frame) => void;
  /** Surfaces in the scene that carry the page's words: centre and facing (x right, y up), and size in metres. */
  places?: Record<string, { matrix: Matrix4; w: number; h: number }>;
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
        const geo = o.geometry as BufferGeometry;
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

export function createWorld(o: {
  name: WorldName;
  root: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  tier: 1 | 2;
  onReady: () => void;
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
  let raf = 0;
  let visible = false;
  let to: (scroll: number) => number = () => 0;
  let marks: { name: string; el: HTMLElement; mid: number; half: number; side: string }[] = [];
  let solids: [number, number][] = [];
  let spots: { el: HTMLElement; box: HTMLElement; mark: string; place: { matrix: Matrix4; w: number; h: number }; px: number; on: number }[] = [];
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
      if (typeof k === "number") pts.push([Math.max(0, y + b.height / 2 - vh / 2), k]);
      else pts.push([Math.max(0, y - vh * 0.35), k[0]], [y + b.height - vh * 0.65, k[1]]);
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
      spots.push({ el, box, mark: beat.dataset.beat ?? "", place, px, on: -1 });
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

  // ---- words on surfaces ----
  const lens = new Matrix4(), local = new Matrix4(), page = new Matrix4(), all = new Matrix4();
  const pin = (beats: Beat[]) => {
    if (!world || !spots.length) return;
    const cam = world.camera, cw = stage.clientWidth, ch = stage.clientHeight, s0 = stage.getBoundingClientRect();
    cam.updateMatrixWorld();
    lens.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    // Read every box first, then write, so the page is laid out at most once.
    const boxes = spots.map((s) => (beats.find((b) => b.name === s.mark)?.weight ?? 0) > 0.001 ? s.box.getBoundingClientRect() : null);
    spots.forEach((s, i) => {
      const b = boxes[i];
      let on = b ? smooth(0, 0.35, beats.find((q) => q.name === s.mark)!.weight) : 0;
      if (b) {
        const k = s.place.w / s.px;
        local.set(k, 0, 0, -s.place.w / 2, 0, -k, 0, s.place.h / 2, 0, 0, k, 0, 0, 0, 0, 1);
        page.set(cw / 2, 0, 0, cw / 2 + s0.left - b.left, 0, -ch / 2, 0, ch / 2 + s0.top - b.top, 0, 0, 1, 0, 0, 0, 0, 1);
        all.multiplyMatrices(page, lens).multiply(s.place.matrix).multiply(local);
        const e = all.elements;
        // Scaled so the last term is one: browsers are happiest with that.
        const q = 1 / (e[15] || 1);
        s.el.style.transform = `matrix3d(${e.map((v) => +(v * q).toPrecision(8)).join(",")})`;
        if (e[15] <= 0) on = 0;
      }
      if (on === s.on) return;
      s.on = on;
      s.el.style.opacity = on.toFixed(3);
      // Unseen, it still belongs to screen readers, search and the Tab key, but must not
      // catch the pointer or stretch the page.
      s.el.style.pointerEvents = on > 0.5 ? "" : "none";
      if (on === 0) s.el.style.transform = "none";
      s.el.toggleAttribute("data-on", on > 0.6);
    });
  };

  // Tabbing to a link on a surface goes to where that surface can be read.
  const onFocus = (e: FocusEvent) => {
    const s = spots.find((q) => q.el.contains(e.target as Node)), m = s && marks.find((q) => q.name === s.mark);
    if (s && m && s.on < 0.9) window.scrollTo({ top: m.mid - vh / 2, behavior: "instant" });
  };
  root.addEventListener("focusin", onFocus);

  // ---- the loop ----
  let last = 0, time = 0, at = 0, speed = 0, first = true, still = 0, odd = false, slow = 0, count = 0;
  const step = (now: number, force = false) => {
    if (!world) return;
    const raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(raw, 0.05);
    const scroll = state.p * span + top;
    // Nothing to draw while an opaque section covers the whole stage.
    if (!force && solids.some(([a, b]) => window.scrollY >= a && window.scrollY + vh <= b)) return;
    const next = to(scroll);
    const v = (next - at) / Math.max(dt, 0.001);
    if (first) speed = 0;
    else speed += (v - speed) * Math.min(1, dt * 6);
    still = Math.abs(next - at) < 1e-4 && Math.abs(tx - px) + Math.abs(ty - py) < 0.01 ? still + dt : 0;
    at = next;
    first = false;
    time += dt;
    px += (tx - px) * Math.min(1, dt * 2.4);
    py += (ty - py) * Math.min(1, dt * 2.4);
    // At rest the wind and the dust need no more than half the frames.
    odd = !odd;
    if (!force && still > 0.8 && odd) return;
    const mid = scroll + vh / 2;
    const beats = marks.map((m) => ({ name: m.name, el: m.el, side: m.side, at: 0, weight: 1 - smooth(vh * 0.32, vh * 0.72, Math.max(0, Math.abs(mid - m.mid) - Math.max(0, m.half - vh * 0.5))) }));
    world.frame({ at, speed, dt, time, aspect: w / h, wide: spots.length > 0, px, py, beats });
    pin(beats);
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
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    step(now);
  };
  const run = () => {
    const on = visible && !document.hidden && !!world && !dead;
    if (on && !raf) {
      last = 0;
      count = slow = 0;
      raf = requestAnimationFrame(loop);
    } else if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  io.observe(root);
  document.addEventListener("visibilitychange", run);

  // ---- start ----
  const build = {
    forest: () => import("./worlds/forest").then((m) => m.forest),
    dive: () => import("./worlds/dive").then((m) => m.dive),
    fabrication: () => import("./worlds/fabrication").then((m) => m.fabrication),
  }[o.name];

  Promise.all([build(), loadGsap()])
    .then(async ([make, { gsap, ScrollTrigger }]) => {
      if (dead) return;
      const made = await make(kit);
      await Promise.all(waits);
      if (dead) return made.dispose?.();
      world = made;
      resize();
      measure();
      // Upload and compile before the first frame is due, a little at a time.
      for (const t of textures) {
        renderer.initTexture(t);
        await new Promise((r) => setTimeout(r));
        if (dead) return;
      }
      renderer.setRenderTarget(made.finish.target);
      await renderer.compileAsync(made.scene, made.camera);
      if (dead) return;
      ctx = gsap.context(() => {
        gsap.fromTo(state, { p: 0 }, { p: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 } });
      });
      ScrollTrigger.addEventListener("refresh", measure);
      off = () => ScrollTrigger.removeEventListener("refresh", measure);
      state.p = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      measure();
      // Draw every stop once behind the still: buffers and shaders reach the GPU now, not mid-scroll.
      const seen = new Set<number>(Object.values(made.keys).flatMap((k) => (typeof k === "number" ? [k] : [k[0]])));
      for (const k of [...seen].sort((a, b) => a - b)) {
        for (const j of [k, k + 0.5]) {
          made.frame({ at: j, speed: 0, dt: 0.05, time: 0, aspect: w / h, wide: spots.length > 0, px: 0, py: 0, beats: [] });
          made.finish.render(made.scene, made.camera);
        }
        await new Promise((r) => setTimeout(r));
        if (dead) return;
      }
      step(performance.now(), true);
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
      cancelAnimationFrame(raf);
      raf = 0;
      off();
      root.removeEventListener("focusin", onFocus);
      ctx?.revert();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onPointer);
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
