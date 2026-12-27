/**
 * Small, contextual WebGL scenes for page headers. Loaded on demand (this
 * module pulls in three). Each one says something about its page:
 *   globe   — the offices and markets CodeNicely works across, joined to Raipur
 *   network — applied AI: layers of nodes with signals passing through
 *   stack   — modernisation: legacy layers below, modern layers above, pulled apart
 *   cards   — products and shipped work: a fan of application screens
 *   rings   — the studio and its principles: an interlocking gyroscope
 * All of them answer the pointer (they turn towards it and react near it),
 * drift on their own, and ease with the scroll. Decorative: aria-hidden.
 */
import {
  AdditiveBlending,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Line,
  Vector3,
  WebGLRenderer,
  EdgesGeometry,
  BoxGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { releaseContext } from "@/lib/webgl";

export type Variant = "globe" | "network" | "stack" | "cards" | "rings";

type Palette = { fg: Color; soft: Color; accent: Color; glow: Color; dark: boolean };
type Pointer = { nx: number; ny: number; active: number };
type Built = { root: Group; update: (t: number, dt: number, p: Pointer, scroll: number) => void; cameraZ: number };

const DEG = Math.PI / 180;

function latLon(lat: number, lon: number, r: number) {
  const phi = (90 - lat) * DEG;
  const th = (lon + 180) * DEG;
  return new Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

// ---------- globe ----------
function buildGlobe(pal: Palette, tier: 1 | 2): Built {
  const root = new Group();
  const R = 2.1;
  const N = tier === 2 ? 1800 : 900;
  const pts: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const th = golden * i;
    pts.push(Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R);
  }
  const dotsGeo = new BufferGeometry();
  dotsGeo.setAttribute("position", new Float32BufferAttribute(pts, 3));
  root.add(new Points(dotsGeo, new PointsMaterial({ color: pal.fg, size: 0.032, transparent: true, opacity: pal.dark ? 0.55 : 0.45, depthWrite: false })));
  // A faint core so the far side reads as behind.
  root.add(new Mesh(new SphereGeometry(R * 0.985, 48, 32), new MeshBasicMaterial({ color: pal.dark ? 0x000000 : 0xffffff, transparent: true, opacity: pal.dark ? 0.22 : 0.5 })));
  // Meridian and equator rings.
  for (const [rx, ry] of [[Math.PI / 2, 0], [0, 0], [0, Math.PI / 2]] as const) {
    const ring = new Mesh(new TorusGeometry(R * 1.002, 0.004, 4, 160), new MeshBasicMaterial({ color: pal.fg, transparent: true, opacity: 0.25 }));
    ring.rotation.set(rx, ry, 0);
    root.add(ring);
  }
  // Raipur, joined to the markets the site names.
  const home = { lat: 21.25, lon: 81.63 };
  const places = [
    { lat: 40.71, lon: -74.0 }, // United States
    { lat: 51.5, lon: -0.12 }, // United Kingdom & Europe
    { lat: 25.2, lon: 55.27 }, // Dubai & UAE
    { lat: 1.35, lon: 103.82 }, // Singapore
  ];
  const a = latLon(home.lat, home.lon, R);
  const marker = (v: Vector3, big: boolean) => {
    const m = new Mesh(new SphereGeometry(big ? 0.075 : 0.055, 16, 12), new MeshBasicMaterial({ color: pal.accent }));
    m.position.copy(v);
    root.add(m);
    const halo = new Mesh(new SphereGeometry(big ? 0.16 : 0.12, 16, 12), new MeshBasicMaterial({ color: pal.glow, transparent: true, opacity: 0.25, blending: AdditiveBlending, depthWrite: false }));
    halo.position.copy(v);
    root.add(halo);
    return halo;
  };
  const halos = [marker(a, true)];
  const travellers: { curve: QuadraticBezierCurve3; dot: Mesh; off: number }[] = [];
  for (const p of places) {
    const b = latLon(p.lat, p.lon, R);
    halos.push(marker(b, false));
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.setLength(R + a.distanceTo(b) * 0.42);
    const curve = new QuadraticBezierCurve3(a, mid, b);
    const line = new Line(new BufferGeometry().setFromPoints(curve.getPoints(64)), new LineBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.7 }));
    root.add(line);
    const dot = new Mesh(new SphereGeometry(0.045, 12, 8), new MeshBasicMaterial({ color: pal.glow }));
    root.add(dot);
    travellers.push({ curve, dot, off: Math.random() });
  }
  root.rotation.set(0.35, -1.9, 0); // start facing India
  let spin = 0;
  return {
    root,
    cameraZ: 7.2,
    update(t, dt, p, scroll) {
      spin += dt * (0.12 + p.active * 0.1);
      root.rotation.y = -1.9 + spin + p.nx * 0.5;
      root.rotation.x = 0.35 + p.ny * 0.25 + scroll * 0.4;
      halos.forEach((h, i) => h.scale.setScalar(1 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.4 + i))));
      for (const tr of travellers) {
        const u = (t * 0.28 + tr.off) % 1;
        tr.curve.getPoint(u, tr.dot.position);
      }
    },
  };
}

// ---------- network ----------
function buildNetwork(pal: Palette, tier: 1 | 2): Built {
  const root = new Group();
  const layers = [4, 7, 7, 3];
  const nodes: Vector3[] = [];
  const layerOf: number[] = [];
  layers.forEach((n, li) => {
    for (let i = 0; i < n; i++) {
      const y = (i - (n - 1) / 2) * 0.62;
      const x = (li - (layers.length - 1) / 2) * 1.55;
      const z = Math.sin(i * 1.7 + li) * 0.5;
      nodes.push(new Vector3(x, y, z));
      layerOf.push(li);
    }
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = 0; j < nodes.length; j++) if (layerOf[j] === layerOf[i] + 1) edges.push([i, j]);
  const lp: number[] = [];
  edges.forEach(([i, j]) => lp.push(...nodes[i].toArray(), ...nodes[j].toArray()));
  const lg = new BufferGeometry();
  lg.setAttribute("position", new Float32BufferAttribute(lp, 3));
  root.add(new LineSegments(lg, new LineBasicMaterial({ color: pal.fg, transparent: true, opacity: pal.dark ? 0.22 : 0.18 })));
  const nodeMesh = new InstancedMesh(new IcosahedronGeometry(0.11, 2), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1 }), nodes.length);
  root.add(nodeMesh);
  const SIG = tier === 2 ? 36 : 18;
  const sigMesh = new InstancedMesh(new SphereGeometry(0.045, 10, 8), new MeshBasicMaterial({ color: pal.glow }), SIG);
  root.add(sigMesh);
  const sigs = Array.from({ length: SIG }, () => ({ e: Math.floor(Math.random() * edges.length), u: Math.random(), s: 0.5 + Math.random() * 0.7 }));
  const d = new Object3D();
  const c = new Color();
  const proj = new Vector3();
  const heat = new Float32Array(nodes.length);
  return {
    root,
    cameraZ: 7.4,
    update(t, dt, p, scroll) {
      root.rotation.y = Math.sin(t * 0.2) * 0.35 + p.nx * 0.55;
      root.rotation.x = p.ny * 0.25 + scroll * 0.3;
      for (const s of sigs) {
        s.u += dt * s.s;
        if (s.u >= 1) {
          // Arrive, light the node, and carry on along one of its outgoing edges.
          const to = edges[s.e][1];
          heat[to] = 1;
          const next = edges.map((e, k) => [e, k] as const).filter(([e]) => e[0] === to);
          s.e = next.length ? next[Math.floor(Math.random() * next.length)][1] : Math.floor(Math.random() * edges.length);
          s.u = 0;
        }
      }
      sigs.forEach((s, k) => {
        const [i, j] = edges[s.e];
        d.position.lerpVectors(nodes[i], nodes[j], s.u);
        d.scale.setScalar(1);
        d.updateMatrix();
        sigMesh.setMatrixAt(k, d.matrix);
      });
      sigMesh.instanceMatrix.needsUpdate = true;
      nodes.forEach((n, k) => {
        heat[k] = Math.max(0, heat[k] - dt * 1.6);
        // Nodes nearest the pointer (in the projected plane) swell.
        proj.copy(n).applyEuler(root.rotation);
        const dx = proj.x / 3.2 - p.nx;
        const dy = -proj.y / 2.4 - p.ny;
        const near = p.active * Math.exp(-(dx * dx + dy * dy) * 6);
        const s = 1 + heat[k] * 0.5 + near * 0.9;
        d.position.copy(n);
        d.scale.setScalar(s);
        d.updateMatrix();
        nodeMesh.setMatrixAt(k, d.matrix);
        c.copy(pal.soft).lerp(pal.accent, Math.min(1, heat[k] + near));
        nodeMesh.setColorAt(k, c);
      });
      nodeMesh.instanceMatrix.needsUpdate = true;
      if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
    },
  };
}

// ---------- stack ----------
function buildStack(pal: Palette): Built {
  const root = new Group();
  const slabs: { g: Group; base: number }[] = [];
  const LAYERS = 5;
  for (let i = 0; i < LAYERS; i++) {
    const g = new Group();
    const modern = i >= 2;
    const slab = new Mesh(
      new RoundedBoxGeometry(3.2, 0.16, 2.2, 2, 0.05),
      new MeshStandardMaterial({
        color: modern ? (pal.dark ? 0xffffff : pal.soft) : pal.dark ? 0xb8ab97 : 0xd6cbb8,
        roughness: modern ? 0.35 : 0.85,
        metalness: 0.05,
        transparent: !modern,
        opacity: modern ? 1 : 0.75,
      }),
    );
    g.add(slab);
    const edges = new LineSegments(new EdgesGeometry(new BoxGeometry(3.22, 0.17, 2.22)), new LineBasicMaterial({ color: modern ? pal.accent : pal.fg, transparent: true, opacity: modern ? 0.9 : 0.35 }));
    g.add(edges);
    // Modules on each layer; the modern ones are tidy, the legacy ones scattered.
    const count = modern ? 6 : 4;
    for (let k = 0; k < count; k++) {
      const w = modern ? 0.62 : 0.4 + ((k * 37) % 5) * 0.08;
      const m = new Mesh(
        new RoundedBoxGeometry(w, 0.14, modern ? 0.62 : 0.5, 2, 0.03),
        new MeshStandardMaterial({ color: modern && k === 0 ? pal.glow : modern ? pal.accent : pal.fg, roughness: 0.4, emissive: modern && k === 0 ? pal.glow : 0x000000, emissiveIntensity: 0.4, transparent: true, opacity: modern ? 0.95 : 0.55 }),
      );
      const col = k % 3;
      const row = Math.floor(k / 3);
      m.position.set(modern ? (col - 1) * 0.9 : (col - 1) * 0.95 + Math.sin(k * 3) * 0.18, 0.15, modern ? (row - 0.5) * 0.85 : (row - 0.5) * 0.9 + Math.cos(k * 2) * 0.15);
      m.rotation.y = modern ? 0 : Math.sin(k * 5) * 0.4;
      g.add(m);
    }
    root.add(g);
    slabs.push({ g, base: i });
  }
  root.rotation.set(0.5, -0.6, 0);
  let open = 0;
  return {
    root,
    cameraZ: 8.2,
    update(t, dt, p, scroll) {
      open += (Math.max(p.active, scroll * 1.4) - open) * Math.min(1, dt * 3);
      const gap = 0.42 + open * 0.38 + Math.sin(t * 0.9) * 0.03;
      slabs.forEach((s, i) => {
        s.g.position.y = (i - (LAYERS - 1) / 2) * gap;
        s.g.rotation.y = Math.sin(t * 0.4 + i * 0.5) * 0.04 * (1 + open);
      });
      root.rotation.y = -0.6 + Math.sin(t * 0.18) * 0.25 + p.nx * 0.45;
      root.rotation.x = 0.5 + p.ny * 0.2;
    },
  };
}

// ---------- cards ----------
function screenTexture(pal: Palette, seed: number) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 336;
  const g = cv.getContext("2d")!;
  const bg = pal.dark ? "#14110e" : "#f7f3ec";
  const ink = `#${pal.fg.getHexString()}`;
  const acc = `#${pal.accent.getHexString()}`;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 336);
  g.fillStyle = ink;
  g.globalAlpha = 0.08;
  g.fillRect(0, 0, 512, 36);
  g.globalAlpha = 1;
  [16, 34, 52].forEach((x, i) => {
    g.fillStyle = i === 0 ? acc : ink;
    g.globalAlpha = i === 0 ? 1 : 0.25;
    g.beginPath();
    g.arc(x, 18, 6, 0, Math.PI * 2);
    g.fill();
  });
  g.globalAlpha = 1;
  const rnd = (n: number) => ((Math.sin(seed * 99 + n * 13) + 1) / 2);
  // A sidebar, a chart and rows: the outline of real software.
  g.fillStyle = ink;
  g.globalAlpha = 0.06;
  g.fillRect(0, 36, 110, 300);
  g.globalAlpha = 0.35;
  for (let i = 0; i < 6; i++) g.fillRect(18, 62 + i * 30, 60 + rnd(i) * 20, 8);
  g.globalAlpha = 1;
  g.fillStyle = acc;
  for (let i = 0; i < 9; i++) {
    const h = 30 + rnd(i + 10) * 90;
    g.globalAlpha = i === 6 ? 1 : 0.55;
    g.fillRect(140 + i * 38, 190 - h, 24, h);
  }
  g.globalAlpha = 0.25;
  g.fillStyle = ink;
  for (let i = 0; i < 4; i++) g.fillRect(140, 214 + i * 28, 300 - rnd(i + 30) * 90, 9);
  g.globalAlpha = 1;
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function buildCards(pal: Palette): Built {
  const root = new Group();
  const N = 5;
  const cards: { m: Mesh; frame: LineSegments; a: number; lift: number }[] = [];
  for (let i = 0; i < N; i++) {
    const m = new Mesh(new PlaneGeometry(2.2, 1.44), new MeshBasicMaterial({ map: screenTexture(pal, i + 1), side: DoubleSide, transparent: true }));
    const frame = new LineSegments(new EdgesGeometry(new PlaneGeometry(2.2, 1.44)), new LineBasicMaterial({ color: i === 2 ? pal.accent : pal.fg, transparent: true, opacity: i === 2 ? 1 : 0.35 }));
    m.add(frame);
    root.add(m);
    cards.push({ m, frame, a: (i - (N - 1) / 2) * 0.32, lift: 0 });
  }
  return {
    root,
    cameraZ: 7,
    update(t, dt, p, scroll) {
      const spread = 1 + p.active * 0.25 + scroll * 0.3;
      cards.forEach((c, i) => {
        const a = c.a * spread + p.nx * 0.2;
        const near = p.active * Math.exp(-Math.pow(c.a / 0.32 / 2 - p.nx, 2) * 3);
        c.lift += (near - c.lift) * Math.min(1, dt * 5);
        c.m.position.set(Math.sin(a) * 3.2, Math.sin(t * 0.8 + i) * 0.08 + c.lift * 0.25 - i * 0.02, Math.cos(a) * 3.2 - 3.2 + c.lift * 0.8);
        c.m.rotation.set(-0.12 + p.ny * 0.15, a * 0.9, 0);
      });
      root.rotation.y = Math.sin(t * 0.15) * 0.1;
    },
  };
}

// ---------- rings ----------
function buildRings(pal: Palette, tier: 1 | 2): Built {
  const root = new Group();
  const rings: Mesh[] = [];
  [2.0, 1.6, 1.2].forEach((r, i) => {
    const m = new Mesh(new TorusGeometry(r, i === 0 ? 0.05 : 0.04, 24, 160), new MeshStandardMaterial({ color: i === 1 ? pal.accent : pal.dark ? 0xffffff : pal.soft, roughness: 0.3, metalness: 0.35 }));
    rings.push(m);
    root.add(m);
  });
  const core = new Mesh(new IcosahedronGeometry(0.42, 3), new MeshStandardMaterial({ color: pal.glow, emissive: pal.glow, emissiveIntensity: 0.5, roughness: 0.3 }));
  root.add(core);
  const N = tier === 2 ? 600 : 300;
  const pts: number[] = [];
  for (let i = 0; i < N; i++) {
    const r = 2.4 + Math.random() * 0.9;
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 0.5;
    pts.push(Math.cos(a) * r, y, Math.sin(a) * r);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pts, 3));
  const dust = new Points(g, new PointsMaterial({ color: pal.fg, size: 0.03, transparent: true, opacity: 0.45, depthWrite: false }));
  root.add(dust);
  let speed = 1;
  return {
    root,
    cameraZ: 7.6,
    update(t, dt, p, scroll) {
      speed += (1 + p.active * 2.2 - speed) * Math.min(1, dt * 2);
      rings[0].rotation.x += dt * 0.35 * speed;
      rings[1].rotation.y += dt * 0.5 * speed;
      rings[1].rotation.x = 0.8;
      rings[2].rotation.z += dt * 0.7 * speed;
      rings[2].rotation.y = 1.1;
      core.scale.setScalar(1 + 0.06 * Math.sin(t * 2));
      dust.rotation.y += dt * 0.05 * speed;
      root.rotation.x = p.ny * 0.35 + scroll * 0.5;
      root.rotation.y = p.nx * 0.5;
    },
  };
}

// ---------- runtime ----------
type Options = { container: HTMLElement; canvas: HTMLCanvasElement; variant: Variant; tier: 1 | 2; dark: boolean; still?: boolean };
export type ContextHandle = { dispose: () => void };

function css(el: HTMLElement, name: string, fallback: string) {
  return new Color(getComputedStyle(el).getPropertyValue(name).trim() || fallback);
}

export function createContextScene(o: Options): ContextHandle | null {
  const { container, canvas, variant, tier, dark } = o;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: tier === 2, alpha: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  // Production: skip the shader-error readback. It blocks until the driver has
  // finished compiling, which turned each scene's arrival into a hitch.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setClearColor(0x000000, 0);
  const ink = css(container, "--color-ink", "#17130f");
  const bone = css(container, "--color-bone", "#eee8dd");
  const brass = css(container, "--color-brass", "#b4925a");
  const ember = css(container, "--color-ember", "#d2552b");
  const pal: Palette = dark
    ? { fg: bone, soft: bone.clone().lerp(ink, 0.2), accent: brass, glow: ember, dark }
    : { fg: ink, soft: bone.clone().lerp(ink, 0.12), accent: ember, glow: ember, dark };

  const scene = new Scene();
  scene.add(new HemisphereLight(0xfff4e6, dark ? 0x100c09 : 0xc4b9a8, 1.2));
  scene.add(new AmbientLight(0xffffff, 0.35));
  const key = new DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 6, 5);
  scene.add(key);

  const built =
    variant === "globe" ? buildGlobe(pal, tier) : variant === "network" ? buildNetwork(pal, tier) : variant === "stack" ? buildStack(pal) : variant === "cards" ? buildCards(pal) : buildRings(pal, tier);
  scene.add(built.root);
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, built.cameraZ);

  let width = 1;
  let height = 1;
  function resize() {
    const r = container.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 2 ? 1.5 : 1.15));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keep the whole object in frame on narrow boxes.
    camera.position.z = built.cameraZ * Math.max(1, 1.15 / camera.aspect);
    camera.updateProjectionMatrix();
    if (o.still) render(0, 0);
  }

  const zone = (container.closest("header, section") as HTMLElement | null) ?? container;
  const pointer: Pointer = { nx: 0, ny: 0, active: 0 };
  const aim = { nx: 0, ny: 0, on: 0 };
  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    aim.nx = Math.max(-1.2, Math.min(1.2, ((e.clientX - r.left) / r.width) * 2 - 1));
    aim.ny = Math.max(-1.2, Math.min(1.2, ((e.clientY - r.top) / r.height) * 2 - 1));
    aim.on = 1;
  };
  const onLeave = () => {
    aim.on = 0;
    aim.nx = 0;
    aim.ny = 0;
  };
  if (!o.still) {
    zone.addEventListener("pointermove", onMove);
    zone.addEventListener("pointerleave", onLeave);
  }

  let t = 0;
  let last = 0;
  let raf = 0;
  let visible = false;
  let disposed = false;
  function render(dt: number, scroll: number) {
    pointer.nx += (aim.nx - pointer.nx) * Math.min(1, dt * 4);
    pointer.ny += (aim.ny - pointer.ny) * Math.min(1, dt * 4);
    pointer.active += (aim.on - pointer.active) * Math.min(1, dt * 3);
    built.update(t, dt, pointer, scroll);
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    raf = 0;
    if (disposed || !visible) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    t += dt;
    const r = zone.getBoundingClientRect();
    const scroll = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    render(dt, scroll);
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    if (!raf && !disposed && visible && !o.still) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !document.hidden;
    loop();
  });
  io.observe(container);
  const onVis = () => {
    visible = !document.hidden;
    loop();
  };
  document.addEventListener("visibilitychange", onVis);
  const onLost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", onLost);
  resize();
  t = 1.5;
  render(1 / 60, 0);

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", onLeave);
      scene.traverse((obj) => {
        const m = obj as Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as { dispose?: () => void; map?: { dispose: () => void } | null } | undefined;
        mat?.map?.dispose();
        mat?.dispose?.();
      });
      const gl = renderer.getContext();
      renderer.dispose();
      releaseContext(gl);
    },
  };
}
