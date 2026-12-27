/**
 * The shared stage for the purpose-built page scenes (industry dioramas, the
 * Earth, the product devices, the AI pipeline). It owns everything that is the
 * same for all of them: a physically lit renderer, an HDR environment for
 * reflections, one shadow-casting key light, a shadow catcher, a camera that
 * frames the subject at any aspect ratio, pointer orbit, scroll input, a
 * render loop that only runs while visible, a frame-rate watchdog and full
 * disposal. Each scene module only builds its subject.
 *
 * Decorative: the container is aria-hidden and every page states the same
 * content in text.
 */
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Group,
  HemisphereLight,
  type Light,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { releaseContext } from "@/lib/webgl";

export type StageKind = "city" | "desk" | "studio" | "plumb" | "turntable" | "door" | "loadboard" | "paperless" | "steel" | "fabrication" | "logistics" | "property" | "earth" | "devices" | "pipeline" | "assembly" | "migration" | "enterprise" | "shop" | "pharmacy" | "shelf" | "plinths" | "cameo-space" | "cameo-careers" | "cameo-stack" | "cameo-manifesto" | "cameo-leaders" | "cameo-whiteboard" | "fig-pod" | "fig-owner" | "fig-planning" | "fig-process";

export type Pointer = { nx: number; ny: number; active: number };

export type Palette = { ink: Color; bone: Color; ember: Color; brass: Color; patina: Color; dark: boolean };

export type StageContext = {
  tier: 1 | 2;
  dark: boolean;
  still: boolean;
  palette: Palette;
  renderer: WebGLRenderer;
  /** Loads a GLB from /3d/models, with meshopt decoding; shadows switched on. */
  model: (name: string) => Promise<Group>;
  texture: (url: string, srgb?: boolean) => Promise<Texture>;
  /** The box's size in CSS pixels (changes with the layout). */
  size: () => { w: number; h: number };
};

export type StageBuild = {
  root: Object3D;
  /** HDR file in /3d/env used for reflections only (never shown). */
  env?: string;
  envIntensity?: number;
  exposure?: number;
  /**
   * What the camera frames and from where. By default the camera fits the
   * subject's real bounding box (every corner in view, with a margin) and
   * aims at its centre; `fit` can name a different box (to leave out a large
   * floor, or to include room for movement), or `false` to fall back to the
   * sphere of `radius` around `target`.
   */
  frame: { target: Vector3; radius: number; yaw: number; pitch: number; fov?: number; orbit?: number; fit?: Box3 | false | ((w: number, h: number) => Box3); margin?: number; /** Re-measure a function `fit` every frame (a camera that travels). */ live?: boolean };
  key?: { dir: Vector3; intensity: number; color?: number; box: number };
  hemi?: { sky: number; ground: number; intensity: number };
  /** Shadow catcher at this height (omit for no ground). */
  ground?: { y: number; size: number; opacity: number };
  /**
   * Called every frame. `scroll` runs 0..1 as the scene's section passes the
   * top of the screen; `pin` runs 0..1 while a pinned (sticky) section is held
   * (negative before it arrives, above 1 after it leaves). `through` runs 0..1
   * across the scene box's own passage: 0 as its top comes up over the bottom
   * of the screen, 1 as its bottom leaves the top (about 0.5 when it is centred),
   * so a story paced by it plays while the scene itself is in view, whatever
   * the size of the section around it (optional for composed scenes). It's held at 0 while the intro loader or a
   * page transition covers the page.
   */
  update: (t: number, dt: number, p: Pointer, scroll: number, pin: number, through?: number) => void;
  /** Points whose screen positions are reported to `onTrack` every frame (for HTML labels). */
  anchors?: { id: string; at: Vector3; on?: number }[];
  tap?: (x: number, y: number) => void;
  /**
   * Page-driven state (MOTION_PLAN.md, motion and 3D): the page dispatches a
   * `cn:cue` CustomEvent on the scene box with { name, value } (for example
   * the active process step), and the scene answers. Optional.
   */
  cue?: (name: string, value: number) => void;
  dispose?: () => void;
  /** Called with the placed camera just before each render (sky and celestial bodies that keep their place on the sky). */
  beforeRender?: (camera: PerspectiveCamera) => void;
};

export type StageModule = { build: (ctx: StageContext) => Promise<StageBuild> };

export type StageHandle = { dispose: () => void };

type Options = {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  kind: StageKind;
  tier: 1 | 2;
  dark: boolean;
  still: boolean;
  onReady: () => void;
  onTrack?: (pts: TrackPoint[]) => void;
  /** The element whose scroll position drives `scroll`/`pin` (default: the enclosing header or section). */
  zone?: HTMLElement;
};

export type TrackPoint = { id: string; x: number; y: number; front: boolean; on: number };

function cssColor(el: HTMLElement, name: string, fallback: string) {
  return new Color(getComputedStyle(el).getPropertyValue(name).trim() || fallback);
}

const modules: Record<StageKind, () => Promise<StageModule>> = {
  city: () => import("./city"),
  desk: () => import("./desk"),
  studio: () => import("./studio"),
  plumb: () => import("./plumb"),
  turntable: () => import("./turntable"),
  door: () => import("./door"),
  loadboard: () => import("./loadboard"),
  paperless: () => import("./paperless"),
  steel: () => import("./steel"),
  fabrication: () => import("./fabrication"),
  logistics: () => import("./logistics"),
  property: () => import("./property"),
  earth: () => import("./earth"),
  devices: () => import("./devices"),
  pipeline: () => import("./pipeline"),
  assembly: () => import("./systems").then((m) => ({ build: m.buildAssembly })),
  migration: () => import("./systems").then((m) => ({ build: m.buildMigration })),
  enterprise: () => import("./systems").then((m) => ({ build: m.buildEnterprise })),
  shop: () => import("./counter").then((m) => ({ build: m.buildShop })),
  pharmacy: () => import("./counter").then((m) => ({ build: m.buildPharmacy })),
  shelf: () => import("./collection").then((m) => ({ build: m.buildShelf })),
  plinths: () => import("./collection").then((m) => ({ build: m.buildPlinths })),
  "cameo-space": () => import("./cameos").then((m) => ({ build: m.buildSpace })),
  "cameo-careers": () => import("./cameos").then((m) => ({ build: m.buildCareers })),
  "cameo-stack": () => import("./cameos").then((m) => ({ build: m.buildStack })),
  "cameo-manifesto": () => import("./cameos").then((m) => ({ build: m.buildManifesto })),
  "cameo-leaders": () => import("./cameos").then((m) => ({ build: m.buildLeaders })),
  "cameo-whiteboard": () => import("./cameos").then((m) => ({ build: m.buildWhiteboard })),
  // Illustrative figures (stylised, unnamed; not staff): MOTION_PLAN.md section 4.
  "fig-pod": () => import("./figures").then((m) => ({ build: m.buildPod })),
  "fig-owner": () => import("./figures").then((m) => ({ build: m.buildOwner })),
  "fig-planning": () => import("./figures").then((m) => ({ build: m.buildPlanning })),
  "fig-process": () => import("./figures").then((m) => ({ build: m.buildProcess })),
};

/** Resolves at the browser's next idle moment (or soon, where there is no idle callback). */
function idle() {
  return new Promise<void>((resolve) => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(() => resolve(), { timeout: 400 });
    else window.setTimeout(resolve, 16);
  });
}

// Decoded environment maps, shared by every scene on the page: several scenes
// often use the same studio HDR, and decoding it is the slow part. Each
// renderer still uploads and prefilters its own copy (disposing frees only
// that renderer's GPU copy; the decoded data stays here).
const hdrCache = new Map<string, ReturnType<HDRLoader["loadAsync"]>>();
function loadEnv(name: string) {
  let p = hdrCache.get(name);
  if (!p) {
    p = new HDRLoader().loadAsync(`/3d/env/${name}.hdr`);
    p.catch(() => hdrCache.delete(name));
    hdrCache.set(name, p);
  }
  return p;
}

export function createStage(o: Options): StageHandle | null {
  const { container, canvas, tier, dark, still } = o;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: tier === 2, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  // Production: skip the shader-error readback. It blocks until the driver has
  // finished compiling, which turned each scene's arrival into a hitch.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const palette: Palette = {
    ink: cssColor(container, "--color-ink", "#17130f"),
    bone: cssColor(container, "--color-bone", "#eee8dd"),
    ember: cssColor(container, "--color-ember", "#d2552b"),
    brass: cssColor(container, "--color-brass", "#b4925a"),
    patina: cssColor(container, "--color-patina", "#2f4a42"),
    dark,
  };

  const owned: { textures: Set<Texture> } = { textures: new Set() };
  const gltf = new GLTFLoader();
  gltf.setMeshoptDecoder(MeshoptDecoder);
  const ctx: StageContext = {
    tier,
    dark,
    still,
    palette,
    renderer,
    async model(name) {
      const g = await gltf.loadAsync(`/3d/models/${name}.glb`);
      g.scene.traverse((obj) => {
        const m = obj as Mesh;
        if (m.isMesh) {
          m.castShadow = true;
          m.receiveShadow = true;
        }
      });
      return g.scene;
    },
    size: () => ({ w: width, h: height }),
    async texture(url, srgb = true) {
      const tex = await new TextureLoader().loadAsync(url);
      if (srgb) tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      owned.textures.add(tex);
      return tex;
    },
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 400);
  let built: StageBuild | null = null;
  // Last scroll, pointer or cue: a settled scene with nothing happening
  // renders at half rate (see frame()).
  let lastActive = 0;
  const poke = () => {
    lastActive = performance.now();
  };
  // Cues that arrive before the scene is built are kept and applied once it is.
  const pendingCues = new Map<string, number>();
  const onCue = (e: Event) => {
    const d = (e as CustomEvent<{ name: string; value: number }>).detail;
    if (!d) return;
    if (!built) {
      pendingCues.set(d.name, d.value);
      return;
    }
    built.cue?.(d.name, d.value);
    poke();
    if (still || !visible) draw();
  };
  container.addEventListener("cn:cue", onCue);
  let disposed = false;
  let envTex: Texture | null = null;
  const key = new DirectionalLight(0xffffff, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(tier === 2 ? 2048 : 1024, tier === 2 ? 2048 : 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const hemi = new HemisphereLight(0xfff1e0, 0x2a2018, 0.5);
  scene.add(hemi);

  // ---- framing ----
  let width = 1;
  let height = 1;
  const view = { yaw: 0, pitch: 0 };
  // The box the camera keeps in view (world space), its centre and corners.
  let fitBox: Box3 | null = null;
  const fitCentre = new Vector3();
  const corners = Array.from({ length: 8 }, () => new Vector3());
  const back = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const rel = new Vector3();
  const Y = new Vector3(0, 1, 0);
  function place() {
    if (!built) return;
    const f = built.frame;
    const fov = (f.fov ?? 30) * (Math.PI / 180);
    camera.fov = f.fov ?? 30;
    const yaw = f.yaw + view.yaw;
    const pitch = f.pitch + view.pitch;
    back.set(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
    let target = f.target;
    let dist: number;
    let reach = f.radius;
    if (fitBox) {
      // Solve for the nearest distance at which every corner is inside the
      // frustum: a corner at offset p from the centre has depth d - p·back,
      // and fits when |p·right| <= depth·tan(hfov/2) and |p·up| <= depth·tan(vfov/2).
      target = fitCentre;
      right.crossVectors(Y, back).normalize();
      up.crossVectors(back, right);
      const m = f.margin ?? 0.9;
      const ty = Math.tan(fov / 2) * m;
      const tx = ty * camera.aspect;
      dist = 0;
      for (const c of corners) {
        rel.subVectors(c, fitCentre);
        const need = Math.max(Math.abs(rel.dot(right)) / tx, Math.abs(rel.dot(up)) / ty) + rel.dot(back);
        if (need > dist) dist = need;
      }
      reach = fitBox.getSize(rel).length() / 2;
    } else {
      const hfov = 2 * Math.atan(Math.tan(fov / 2) * camera.aspect);
      dist = (f.radius / Math.sin(Math.min(fov, hfov) / 2)) * 1.02;
    }
    dist *= 1 + approach;
    camera.position.copy(target).addScaledVector(back, dist);
    camera.near = Math.max(0.02, dist - reach * 3);
    camera.far = dist + reach * 4;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }
  function measure(b: StageBuild) {
    if (b.frame.fit === false) return;
    const f = b.frame.fit;
    const box = typeof f === "function" ? f(width, height) : (f ?? new Box3().setFromObject(b.root, true));
    if (box.isEmpty()) return;
    fitBox = box;
    box.getCenter(fitCentre);
    const { min, max } = box;
    corners.forEach((c, i) => c.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));
  }
  let dprCap = tier === 2 ? 1.75 : 1.25;
  function resize() {
    const r = container.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (built && typeof built.frame.fit === "function") measure(built);
    place();
    if (built && (still || !visible)) draw();
  }

  // ---- pointer ----
  const zone = o.zone ?? (container.closest("header, section") as HTMLElement | null) ?? container;
  const pointer: Pointer = { nx: 0, ny: 0, active: 0 };
  const aim = { nx: 0, ny: 0, on: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = container.getBoundingClientRect();
    aim.nx = Math.max(-1.2, Math.min(1.2, ((e.clientX - r.left) / r.width) * 2 - 1));
    aim.ny = Math.max(-1.2, Math.min(1.2, ((e.clientY - r.top) / r.height) * 2 - 1));
    aim.on = 1;
    poke();
  };
  const onLeave = () => {
    aim.on = 0;
    aim.nx = 0;
    aim.ny = 0;
    poke();
  };
  const onDown = (e: PointerEvent) => {
    if (!built?.tap) return;
    const r = container.getBoundingClientRect();
    built.tap(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    poke();
    loop();
  };

  // ---- arrival ----
  // The first time a scene is seen it is lit up and the camera settles in:
  // exposure rises from a low key to the scene's own and the camera comes
  // in by a few percent, over ARRIVE s. It waits while the page is covered
  // (the intro loader, a page-transition plate), so it is seen, and under
  // reduced motion the first frame is the settled one.
  const ARRIVE = 1.9;
  let arrive = still ? 1 : 0;
  let approach = 0;
  let exposure = 1;
  const html = document.documentElement;
  const covered = () =>
    html.classList.contains("pt-covered") || (html.classList.contains("intro-run") && !html.classList.contains("intro-open"));
  function arrival(dt: number) {
    if (arrive >= 1) return;
    if (!covered()) arrive = Math.min(1, arrive + dt / ARRIVE);
    const a = 1 - Math.pow(1 - arrive, 3);
    approach = 0.075 * (1 - a);
    renderer.toneMappingExposure = exposure * (0.42 + 0.58 * a);
  }

  // ---- loop ----
  let t = 0;
  let last = 0;
  let raf = 0;
  let visible = false;
  let frames = 0;
  let windowStart = 0;
  let slow = 0;
  let shadowTick = 0;
  const projected = new Vector3();
  function draw() {
    built?.beforeRender?.(camera);
    renderer.render(scene, camera);
    if (o.onTrack && built?.anchors) {
      const pts: TrackPoint[] = built.anchors.map((a) => {
        projected.copy(a.at).project(camera);
        return { id: a.id, x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height, front: projected.z < 1, on: a.on ?? 1 };
      });
      o.onTrack(pts);
    }
  }
  function step(dt: number) {
    if (!built) return;
    pointer.nx += (aim.nx - pointer.nx) * Math.min(1, dt * 3);
    pointer.ny += (aim.ny - pointer.ny) * Math.min(1, dt * 3);
    pointer.active += (aim.on - pointer.active) * Math.min(1, dt * 2.5);
    const orbit = built.frame.orbit ?? 0.22;
    view.yaw = pointer.nx * orbit;
    view.pitch = -pointer.ny * orbit * 0.3;
    arrival(dt);
    if (built.frame.live && typeof built.frame.fit === "function") measure(built);
    place();
    const r = zone.getBoundingClientRect();
    const scroll = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    const pin = -r.top / Math.max(1, r.height - window.innerHeight);
    const b = zone === container ? r : container.getBoundingClientRect();
    // Held at 0 while the intro loader or a page transition still covers the
    // page, so a story never plays out unseen beneath it.
    const cl = document.documentElement.classList;
    const covered = (cl.contains("intro-run") && !cl.contains("intro-open")) || cl.contains("pt-covered");
    const through = covered ? 0 : Math.min(1, Math.max(0, (window.innerHeight - b.top) / Math.max(1, window.innerHeight + b.height)));
    built.update(t, dt, pointer, scroll, pin, through);
    draw();
  }
  function frame(now: number) {
    raf = 0;
    if (disposed || !visible || !built) return;
    // Settled (arrived, and no scroll, pointer or cue for 1.5 s): about 30 fps.
    // Idle motion is slow enough not to show it, and it halves the cost of a
    // scene that is only breathing. Anything the visitor does restores 60.
    const settled = arrive >= 1 && now - lastActive > 1500;
    if (settled && last && now - last < 30) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    t += dt;
    if (!renderer.shadowMap.autoUpdate && (++shadowTick & 3) === 0) renderer.shadowMap.needsUpdate = true;
    step(dt);
    // Watchdog: two slow seconds in a row → fewer pixels, then no shadows.
    // It only judges full-rate frames; the settled half rate is deliberate.
    if (settled) {
      frames = 0;
      windowStart = 0;
      raf = requestAnimationFrame(frame);
      return;
    }
    frames++;
    if (!windowStart) windowStart = now;
    if (now - windowStart > 1000) {
      const fps = (frames * 1000) / (now - windowStart);
      frames = 0;
      windowStart = now;
      slow = fps < 40 ? slow + 1 : 0;
      if (slow >= 2) {
        slow = 0;
        if (dprCap > 1) {
          dprCap = 1;
          resize();
        } else if (renderer.shadowMap.autoUpdate) {
          // Then shadows every fourth frame. Switching them off instead would
          // recompile every material at once: a freeze of a second or more.
          renderer.shadowMap.autoUpdate = false;
        }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (!raf && !disposed && visible && !still && built) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  const ro = new ResizeObserver(resize);
  let inView = false;
  const io = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    visible = inView && !document.hidden;
    loop();
  });
  const onVis = () => {
    visible = inView && !document.hidden;
    loop();
  };
  const onLost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", onLost);

  (async () => {
    const mod = await modules[o.kind]();
    if (disposed) return;
    const b = await mod.build(ctx);
    if (disposed) {
      b.dispose?.();
      return;
    }
    if (b.env) {
      const hdr = await loadEnv(b.env);
      // Decoding, prefiltering and setting up the scene each take a while;
      // done in separate idle slices, frames still get drawn in between.
      await idle();
      if (disposed) return;
      hdr.mapping = EquirectangularReflectionMapping;
      const pmrem = new PMREMGenerator(renderer);
      envTex = pmrem.fromEquirectangular(hdr).texture;
      hdr.dispose();
      pmrem.dispose();
      scene.environment = envTex;
      scene.environmentIntensity = b.envIntensity ?? 1;
      await idle();
      if (disposed) return;
    }
    exposure = b.exposure ?? 1;
    renderer.toneMappingExposure = exposure;
    if (b.key) {
      key.intensity = b.key.intensity;
      if (b.key.color !== undefined) key.color.set(b.key.color);
      const tgt = b.frame.target;
      key.position.copy(tgt).addScaledVector(b.key.dir.clone().normalize(), b.key.box * 2);
      key.target.position.copy(tgt);
      const s = key.shadow.camera;
      s.left = -b.key.box;
      s.right = b.key.box;
      s.top = b.key.box;
      s.bottom = -b.key.box;
      s.near = 0.1;
      s.far = b.key.box * 5;
      s.updateProjectionMatrix();
    } else {
      key.visible = false;
    }
    if (b.hemi) {
      hemi.color.set(b.hemi.sky);
      hemi.groundColor.set(b.hemi.ground);
      hemi.intensity = b.hemi.intensity;
    }
    if (b.ground) {
      const g = new Mesh(new PlaneGeometry(b.ground.size, b.ground.size), new ShadowMaterial({ opacity: b.ground.opacity, color: dark ? 0x000000 : 0x2a1e12 }));
      g.rotation.x = -Math.PI / 2;
      g.position.y = b.ground.y;
      g.receiveShadow = true;
      scene.add(g);
    }
    if (tier === 1) {
      key.shadow.mapSize.set(1024, 1024);
    }
    scene.add(b.root);
    built = b;
    pendingCues.forEach((v, k) => b.cue?.(k, v));
    pendingCues.clear();
    // Measure the subject as it stands in its first frame (through 0: no story
    // begins until the scene is actually on screen).
    b.update(2, 1 / 60, { nx: 0, ny: 0, active: 0 }, 0, 0, 0);
    b.root.updateMatrixWorld(true);
    measure(b);
    resize();
    // Compile shaders before the first visible frame so the fade-in is smooth.
    // three compiles only what is visible, and many scenes start with parts
    // hidden until their story reaches them (the city's night sky, moon,
    // water, crane, ferries...). Those used to compile synchronously as they
    // appeared, freezing the page mid-scroll. So hidden meshes are shown for
    // the compile and hidden again. A hidden group holding a light is left
    // alone: counting its light would change every shader's light count.
    const shown: Object3D[] = [];
    scene.traverse((obj) => {
      if (obj.visible || (obj as Light).isLight) return;
      let lit = false;
      obj.traverse((c) => {
        if ((c as Light).isLight) lit = true;
      });
      if (lit) return;
      obj.visible = true;
      shown.push(obj);
    });
    await renderer.compileAsync(scene, camera).catch(() => {});
    shown.forEach((obj) => (obj.visible = false));
    if (disposed) return;
    // Some GPU drivers (Direct3D through ANGLE among them) report a program
    // ready before it is, and finish it on first use: in one block at the
    // first draw, which is what froze the page for a second or two. Touching
    // each program in its own idle slice spreads that work into short pieces
    // the browser can fit between frames, before the scene is ever shown.
    const programs = (renderer.info.programs ?? []) as unknown as { getUniforms(): unknown; getAttributes(): unknown }[];
    for (const program of programs) {
      await idle();
      if (disposed) return;
      program.getUniforms();
      program.getAttributes();
    }
    if (disposed) return;
    t = 2;
    arrival(0);
    step(1 / 60);
    if (!still) {
      zone.addEventListener("pointermove", onMove);
      window.addEventListener("scroll", poke, { passive: true });
      zone.addEventListener("pointerleave", onLeave);
      container.addEventListener("pointerdown", onDown);
    }
    ro.observe(container);
    io.observe(container);
    document.addEventListener("visibilitychange", onVis);
    o.onReady();
  })().catch((err) => {
    // Asset failure: leave the box empty (the page text carries the content).
    if (process.env.NODE_ENV !== "production") console.error("[stage]", o.kind, err);
  });

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("cn:cue", onCue);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      zone.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", poke);
      zone.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
      built?.dispose?.();
      disposeTree(scene);
      owned.textures.forEach((tx) => tx.dispose());
      envTex?.dispose();
      const gl = renderer.getContext();
      renderer.dispose();
      releaseContext(gl);
    },
  };
}

export function disposeTree(root: Object3D) {
  root.traverse((obj) => {
    const m = obj as Mesh;
    if (!m.isMesh && !(obj as { isPoints?: boolean }).isPoints && !(obj as { isLine?: boolean }).isLine) return;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (!mat) continue;
      for (const v of Object.values(mat)) if (v && (v as Texture).isTexture) (v as Texture).dispose();
      mat.dispose();
    }
  });
}

/** Scales an object so its largest dimension is `size`, and sets it on y = 0 centred on x/z. */
export function fit(obj: Object3D, size: number) {
  const box = new Box3().setFromObject(obj);
  const dim = box.getSize(new Vector3());
  const s = size / Math.max(dim.x, dim.y, dim.z);
  obj.scale.multiplyScalar(s);
  const b2 = new Box3().setFromObject(obj);
  const c = b2.getCenter(new Vector3());
  obj.position.x -= c.x;
  obj.position.z -= c.z;
  obj.position.y -= b2.min.y;
  return obj;
}

/** Puts an object's base on y = 0 without scaling. */
export function ground(obj: Object3D) {
  const b = new Box3().setFromObject(obj);
  obj.position.y -= b.min.y;
  return obj;
}

export function std(params: ConstructorParameters<typeof MeshStandardMaterial>[0]) {
  return new MeshStandardMaterial(params);
}

export { Group };
