/**
 * The hero scene: an architectural model of a business's systems, built in
 * WebGL. Loaded on demand (this module pulls in three), never for the loader
 * and never on the low tier.
 *
 * A plan of columns (the systems a business runs on) rises out of the
 * blueprint as the loader opens, while the camera swings from the plan view
 * down to a three-quarter view. It is live from then on:
 *   - the model rises to meet the pointer, and blocks near it light up;
 *   - every click or tap sends a ripple through it (clicks add up);
 *   - data moves along the streets between blocks;
 *   - the AI tower glows and pulses;
 *   - scrolling away tilts and lowers the model.
 * Callouts are only reported once the opening travel has finished, then
 * tracked to their anchors as the model moves.
 */
import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  EdgesGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RingGeometry,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  AdditiveBlending,
  DoubleSide,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { anchors } from "./drawingSet";
import { releaseContext } from "@/lib/webgl";

export type Tier = 1 | 2;
export type Callout = { id: string; index: string; label: string; x: number; y: number; side: "l" | "r"; compact: boolean };
export type TrackPoint = { id: string; x: number; y: number };

export type SceneHandle = {
  /** Play the opening (the model rises, the camera travels). `duration` in ms. */
  play: (duration: number) => void;
  /** Jump to the settled state without animating. */
  settle: () => void;
  /** Build with the scroll instead of the clock: the model rises as its section comes into view (one way). */
  scrub: () => void;
  dispose: () => void;
};

type Options = {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  tier: Tier;
  onSettled: (callouts: Callout[]) => void;
  onMoving: () => void;
  onTrack?: (points: TrackPoint[]) => void;
  onFail: () => void;
};

// ---------- The plan ----------
const NX = 12;
const NZ = 9;
const GAP = 1.24;
const SIZE = 0.84;

type Cell = { ix: number; iz: number; x: number; z: number; base: number; delay: number; lift: number; anchor?: string };

/** Which cells carry the four callouts, and how tall they stand. */
const ANCHOR_CELLS: Record<string, { ix: number; iz: number; h: number }> = {
  plan: { ix: 1, iz: 7, h: 0.55 },
  frame: { ix: 2, iz: 1, h: 2.1 },
  module: { ix: 7, iz: 7, h: 2.7 },
  link: { ix: 9, iz: 2, h: 3.9 }, // the AI tower
};

function buildPlan(): Cell[] {
  const cells: Cell[] = [];
  for (let ix = 0; ix < NX; ix++) {
    for (let iz = 0; iz < NZ; iz++) {
      const x = (ix - (NX - 1) / 2) * GAP;
      const z = (iz - (NZ - 1) / 2) * GAP;
      // A calm, plausible skyline: low at the edges, higher towards the middle.
      const edge = Math.min(ix, NX - 1 - ix, iz, NZ - 1 - iz);
      const wave = 0.5 + 0.5 * Math.sin(ix * 0.9 + iz * 0.4) * Math.cos(iz * 0.7 - ix * 0.3);
      // A few landmark towers and a few open plots, from a fixed hash.
      const h1 = fract(Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453);
      const h2 = fract(Math.sin(ix * 269.5 + iz * 183.3) * 24634.6345);
      let base = 0.2 + 0.3 * wave + Math.min(edge, 3) * 0.16;
      if (h1 > 0.86) base += 0.9 + h2 * 1.4;
      else if (h1 < 0.09) base = 0.06;
      let anchor: string | undefined;
      for (const [id, a] of Object.entries(ANCHOR_CELLS)) {
        if (a.ix === ix && a.iz === iz) {
          base = a.h;
          anchor = id;
        }
      }
      const delay = (ix / (NX - 1)) * 0.6 + (iz / (NZ - 1)) * 0.4;
      cells.push({ ix, iz, x, z, base, delay, lift: 0, anchor });
    }
  }
  return cells;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const fract = (v: number) => v - Math.floor(v);

function cssColor(el: HTMLElement, name: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return new Color(v || fallback);
}

export function createScene(opts: Options): SceneHandle | null {
  const { container, canvas } = opts;
  let tier = opts.tier;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: tier === 2,
      alpha: true,
      powerPreference: tier === 2 ? "high-performance" : "low-power",
    });
  } catch {
    return null;
  }
  // Production: skip the shader-error readback. It blocks until the driver has
  // finished compiling, which turned each scene's arrival into a hitch.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = tier === 2;
  renderer.shadowMap.type = PCFShadowMap;

  const bone = cssColor(container, "--color-bone", "#eee8dd");
  const ember = cssColor(container, "--color-ember", "#d2552b");
  const forge = cssColor(container, "--color-forge", "#1c1713");
  const carbon = cssColor(container, "--color-carbon", "#14110e");

  const scene = new Scene();
  scene.fog = new Fog(forge, 30, 50);
  const camera = new PerspectiveCamera(30, 1, 0.1, 200);
  const world = new Group();
  scene.add(world);

  // ---------- Light ----------
  scene.add(new HemisphereLight(0xf1e9dc, carbon, 0.85));
  scene.add(new AmbientLight(0xffffff, 0.1));
  const sun = new DirectionalLight(0xffffff, 1.35);
  sun.position.set(9, 16, 7);
  sun.castShadow = tier === 2;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 50;
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  let pmrem: PMREMGenerator | null = null;
  if (tier === 2) {
    pmrem = new PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.28;
  }

  // ---------- Ground: the blueprint the model stands on ----------
  const ground = new Mesh(new PlaneGeometry(80, 80), new ShadowMaterial({ color: 0x050302, opacity: 0.38 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  const gridPts: number[] = [];
  const ext = 15;
  for (let i = -ext; i <= ext; i++) {
    const v = i * GAP * 0.5;
    gridPts.push(-ext * GAP * 0.5, 0.002, v, ext * GAP * 0.5, 0.002, v);
    gridPts.push(v, 0.002, -ext * GAP * 0.5, v, 0.002, ext * GAP * 0.5);
  }
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute("position", new Float32BufferAttribute(gridPts, 3));
  const gridMat = new LineBasicMaterial({ color: bone, transparent: true, opacity: 0.12, depthWrite: false });
  const grid = new LineSegments(gridGeo, gridMat);
  world.add(grid);

  // ---------- The columns ----------
  const cells = buildPlan();
  const blocks = cells.filter((c) => c.anchor !== "link");
  const colGeo = new RoundedBoxGeometry(SIZE, 1, SIZE, 2, 0.07);
  colGeo.translate(0, 0.5, 0);
  const colMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.02 });
  const cols = new InstancedMesh(colGeo, colMat, blocks.length);
  cols.instanceMatrix.setUsage(DynamicDrawUsage);
  cols.castShadow = tier === 2;
  cols.receiveShadow = tier === 2;
  world.add(cols);

  // ---------- The AI tower ----------
  const aiCell = cells.find((c) => c.anchor === "link")!;
  const towerGeo = new RoundedBoxGeometry(SIZE, 1, SIZE, 2, 0.07);
  towerGeo.translate(0, 0.5, 0);
  const towerMat = new MeshStandardMaterial({
    color: ember,
    emissive: ember,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0.9,
  });
  const tower = new Mesh(towerGeo, towerMat);
  tower.position.set(aiCell.x, 0, aiCell.z);
  tower.castShadow = tier === 2;
  world.add(tower);
  const towerEdges = new LineSegments(new EdgesGeometry(new BoxGeometry(SIZE * 1.04, 1, SIZE * 1.04).translate(0, 0.5, 0)), new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  tower.add(towerEdges);
  const ringMat = new MeshBasicMaterial({ color: ember, transparent: true, opacity: 0, blending: AdditiveBlending, side: DoubleSide, depthWrite: false });
  const ring = new Mesh(new RingGeometry(0.75, 0.82, 64), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(aiCell.x, 0.01, aiCell.z);
  world.add(ring);

  // ---------- Data moving along the streets ----------
  const PACKETS = tier === 2 ? 64 : 32;
  const pktMat = new MeshBasicMaterial({ color: ember, transparent: true, opacity: 0 });
  const pkts = new InstancedMesh(new BoxGeometry(0.16, 0.08, 0.16), pktMat, PACKETS);
  pkts.instanceMatrix.setUsage(DynamicDrawUsage);
  world.add(pkts);
  type Packet = { axis: 0 | 1; lane: number; t: number; speed: number };
  const packets: Packet[] = Array.from({ length: PACKETS }, (_, i) => ({
    axis: (i % 2) as 0 | 1,
    lane: Math.floor(Math.random() * (i % 2 ? NX - 1 : NZ - 1)),
    t: Math.random(),
    speed: (0.035 + Math.random() * 0.05) * (Math.random() < 0.5 ? -1 : 1),
  }));
  const spanX = (NX - 1) * GAP + 2;
  const spanZ = (NZ - 1) * GAP + 2;

  // ---------- Camera path: plan view → three-quarter view ----------
  const target = new Vector3(0.4, 0.9, 0);
  const startSph = { r: 34, polar: 0.02, az: 0 };
  let endSph = { r: 25, polar: 0.98, az: 0.72 };
  const tmp = new Vector3();

  // ---------- Size and framing ----------
  let width = 1;
  let height = 1;
  let compact = false;
  function resize() {
    const r = container.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    const dprCap = tier === 2 ? 1.5 : 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    compact = aspect < 1.25;
    if (compact) {
      camera.clearViewOffset();
      camera.aspect = aspect;
      endSph = { r: aspect < 0.9 ? 34 : 30, polar: 0.95, az: 0.72 };
    } else {
      // A wider virtual frame with the model on its right: the headline keeps the left.
      const full = width * 1.5;
      camera.aspect = full / height;
      camera.setViewOffset(full, height, 0, height * 0.04, width, height);
      endSph = { r: 31, polar: 0.98, az: 0.72 };
    }
    camera.updateProjectionMatrix();
    if (state !== "playing") renderOnce();
  }

  // ---------- Pointer and ripples ----------
  const section = (container.closest("section") as HTMLElement | null) ?? container;
  const raycaster = new Raycaster();
  const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
  const ndc = new Vector2();
  const hit = new Vector3();
  let pointerOn = false;
  const pointer = { x: 0, z: 0, nx: 0, ny: 0 };
  let hover = 0;
  type Ripple = { x: number; z: number; t0: number };
  const ripples: Ripple[] = [];

  function toGround(clientX: number, clientY: number) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const p = raycaster.ray.intersectPlane(groundPlane, hit);
    if (!p) return null;
    // Into the world group's frame (it may be turned by the scroll).
    return world.worldToLocal(p.clone());
  }
  const onMove = (e: PointerEvent) => {
    const r = section.getBoundingClientRect();
    pointer.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (e.pointerType !== "mouse") return;
    const g = toGround(e.clientX, e.clientY);
    if (g) {
      pointer.x = g.x;
      pointer.z = g.z;
      pointerOn = true;
    }
  };
  const onLeave = () => {
    pointerOn = false;
  };
  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button, input, textarea, select")) return;
    const g = toGround(e.clientX, e.clientY);
    if (!g) return;
    ripples.push({ x: g.x, z: g.z, t0: time });
    if (ripples.length > 6) ripples.shift();
  };
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  section.addEventListener("pointerdown", onDown);

  // ---------- Per-frame model update ----------
  const dummy = new Object3D();
  const col = new Color();
  const boneTint = bone.clone().multiplyScalar(0.9);
  let grow = 0; // 0..1 overall build progress
  let scrollP = 0;

  function heightOf(c: Cell, g: number) {
    const local = clamp01((g * 1.7 - c.delay) / 0.7);
    return Math.max(0.001, c.base * easeOutBack(local) * (1 - scrollP * 0.55) + c.lift);
  }

  function updateModel(dt: number) {
    hover += ((pointerOn ? 1 : 0) - hover) * Math.min(1, dt * 4);
    const live = ripples.filter((r) => time - r.t0 < 3.2);
    ripples.length = 0;
    ripples.push(...live);

    let i = 0;
    for (const c of cells) {
      // Rise towards the pointer; ring out from each click.
      const dx = c.x - pointer.x;
      const dz = c.z - pointer.z;
      const d2 = dx * dx + dz * dz;
      let target = hover * 1.35 * Math.exp(-d2 / (2 * 1.7 * 1.7));
      for (const r of ripples) {
        const age = time - r.t0;
        const d = Math.hypot(c.x - r.x, c.z - r.z);
        const front = age * 7.5;
        const w = Math.exp(-Math.pow(d - front, 2) / 2.2);
        target += Math.sin((d - front) * 1.6) * w * 1.1 * Math.exp(-age * 1.1);
      }
      c.lift += (target - c.lift) * Math.min(1, dt * 7);
      const h = heightOf(c, grow);
      if (c.anchor === "link") {
        tower.scale.set(1, h, 1);
        continue;
      }
      dummy.position.set(c.x, 0, c.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      cols.setMatrixAt(i, dummy.matrix);
      const glow = clamp01(c.lift * 0.75);
      col.copy(boneTint).lerp(ember, glow * 0.85);
      cols.setColorAt(i, col);
      i++;
    }
    cols.instanceMatrix.needsUpdate = true;
    if (cols.instanceColor) cols.instanceColor.needsUpdate = true;

    // Data packets appear once the model has risen.
    const show = clamp01((grow - 0.75) / 0.25);
    pktMat.opacity = show * 0.95;
    for (let k = 0; k < PACKETS; k++) {
      const p = packets[k];
      p.t = (p.t + p.speed * dt + 1) % 1;
      if (p.axis === 0) {
        const z = (p.lane - (NZ - 2) / 2) * GAP;
        dummy.position.set(-spanX / 2 + p.t * spanX, 0.05, z);
      } else {
        const x = (p.lane - (NX - 2) / 2) * GAP;
        dummy.position.set(x, 0.05, -spanZ / 2 + p.t * spanZ);
      }
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pkts.setMatrixAt(k, dummy.matrix);
    }
    pkts.instanceMatrix.needsUpdate = true;

    // The AI tower breathes and sends out a ring.
    towerMat.emissiveIntensity = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(time * 2.2));
    const rp = (time * 0.45) % 1;
    ring.scale.setScalar(1 + rp * 3.2);
    ringMat.opacity = (1 - rp) * 0.55 * show;
    gridMat.opacity = 0.06 + 0.1 * clamp01(grow * 1.5);
  }

  // ---------- Camera ----------
  const look = { az: 0, polar: 0 };
  function placeCamera(u: number) {
    const e = easeInOut(clamp01(u));
    look.az += (pointer.nx * 0.16 - look.az) * 0.04;
    look.polar += (pointer.ny * 0.06 - look.polar) * 0.04;
    const r = startSph.r + (endSph.r - startSph.r) * e + scrollP * 6;
    const polar = startSph.polar + (endSph.polar - startSph.polar) * e + look.polar * e - scrollP * 0.25;
    const az = startSph.az + (endSph.az - startSph.az) * e + look.az * e;
    tmp.set(Math.sin(polar) * Math.sin(az), Math.cos(polar), Math.sin(polar) * Math.cos(az)).multiplyScalar(r);
    camera.position.copy(target).add(tmp);
    camera.lookAt(target);
    world.rotation.y = scrollP * 0.45;
  }

  // ---------- Callouts ----------
  const anchorTop = new Vector3();
  function anchorPoints(): TrackPoint[] {
    camera.updateMatrixWorld();
    world.updateMatrixWorld();
    return anchors.map((a) => {
      const c = cells.find((x) => x.anchor === a.id)!;
      anchorTop.set(c.x, heightOf(c, grow) + 0.02, c.z);
      world.localToWorld(anchorTop);
      anchorTop.project(camera);
      return { id: a.id, x: ((anchorTop.x + 1) / 2) * width, y: ((1 - anchorTop.y) / 2) * height };
    });
  }
  function reportCallouts() {
    const pts = anchorPoints();
    const out: Callout[] = anchors.map((a, i) => {
      const { x, y } = pts[i];
      const w = compact ? 34 : (a.index.length + 1 + a.label.length) * 7.4 + 22;
      let side: "l" | "r" = x > width * 0.72 ? "l" : "r";
      if (side === "r" && x + w > width - 12) side = "l";
      else if (side === "l" && x - w < 12) side = "r";
      return { id: a.id, index: a.index, label: a.label, x, y, side, compact: width < 640 };
    });
    opts.onSettled(out);
  }

  // ---------- Loop ----------
  type State = "idle" | "playing" | "settled";
  let state: State = "idle";
  let raf = 0;
  let start = 0;
  let duration = 4200;
  let scrubbing = false;
  let su = 0;
  let visible = true;
  let disposed = false;
  let time = 0;
  let last = 0;

  // Quality watcher: three slow seconds at the top tier drop shadows and resolution.
  let winStart = 0;
  let winFrames = 0;
  let slow = 0;
  let shadowTick = 0;
  function watch(now: number) {
    if (tier !== 2) return;
    winFrames++;
    if (!winStart) winStart = now;
    const span = now - winStart;
    if (span < 1000) return;
    const fps = (winFrames * 1000) / span;
    winStart = now;
    winFrames = 0;
    slow = fps < 40 ? slow + 1 : 0;
    if (slow >= 3) {
      tier = 1;
      // Shadows every fourth frame rather than off: switching them off
      // recompiles the materials, which is itself a visible freeze.
      renderer.shadowMap.autoUpdate = false;
      resize();
    }
  }

  function renderOnce() {
    if (disposed) return;
    placeCamera(state === "idle" ? 0 : 1);
    renderer.render(scene, camera);
  }

  function frame(now: number) {
    raf = 0;
    if (disposed || !visible) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    if (!renderer.shadowMap.autoUpdate && (++shadowTick & 3) === 0) renderer.shadowMap.needsUpdate = true;

    const r = section.getBoundingClientRect();
    scrollP = clamp01(-r.top / Math.max(1, r.height));

    let u = 1;
    if (state === "playing") {
      if (scrubbing) {
        // From the section's top entering the screen to its being 85% up it.
        const vh = window.innerHeight;
        const target = clamp01((vh - r.top) / (vh * 0.85));
        su = Math.max(su, su + (target - su) * Math.min(1, dt * 5));
        u = target >= 1 && su > 0.995 ? 1 : su;
      } else u = clamp01((now - start) / duration);
      grow = clamp01(u * 1.08);
      if (u >= 1) {
        state = "settled";
        grow = 1;
        reportCallouts();
      }
    }
    updateModel(dt);
    placeCamera(u);
    renderer.render(scene, camera);
    if (state === "settled") opts.onTrack?.(anchorPoints());
    watch(now);
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (!raf && !disposed && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  // ---------- Lifecycle ----------
  const ro = new ResizeObserver(() => {
    resize();
    if (state === "settled") reportCallouts();
  });
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !document.hidden;
    if (visible) loop();
  });
  io.observe(container);
  const onVis = () => {
    visible = !document.hidden;
    if (visible) loop();
  };
  document.addEventListener("visibilitychange", onVis);
  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onFail();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  // Hidden blank state until play/settle (the loader is over the page meanwhile).
  grow = 0;
  renderOnce();

  return {
    play(ms) {
      duration = ms;
      start = performance.now();
      state = "playing";
      opts.onMoving();
      loop();
    },
    scrub() {
      scrubbing = true;
      su = 0;
      state = "playing";
      opts.onMoving();
      loop();
    },
    settle() {
      state = "settled";
      grow = 1;
      reportCallouts();
      loop();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as { dispose?: () => void } | { dispose?: () => void }[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose?.());
        else mat?.dispose?.();
      });
      scene.environment?.dispose();
      pmrem?.dispose();
      const gl = renderer.getContext();
      renderer.dispose();
      releaseContext(gl);
    },
  };
}
