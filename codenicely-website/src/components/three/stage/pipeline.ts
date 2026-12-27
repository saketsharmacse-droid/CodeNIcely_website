/**
 * AI Studio: intelligent document processing, as a machine on a bench.
 * Paper documents ride a roller conveyor through a scanning gate; the fields
 * the model reads lift off each page as tags, and a diverter sends the page
 * to one of three trays: approved, needs review, routed. It illustrates the
 * capabilities the page lists (automation with decision-making, document
 * processing); the documents are generic layouts with no real names or
 * figures. Modelled here; lit by a Poly Haven studio HDRI (CC0).
 * Tap or click to feed a page.
 */
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SRGBColorSpace,
  Texture,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StageBuild, StageContext } from "./stageRuntime";

const BENCH = { w: 2.5, d: 1.05, t: 0.06, x: 0.05 };
const BELT = { x0: -1.1, x1: 0.66, w: 0.34, y: 0.2 };
const SHEET = { w: 0.21, d: 0.297 };
const TRAYS = [-0.38, 0, 0.38];
const LABELS = ["Approved", "Needs review", "Routed"];

/** A generic document: letterhead bar, address block, a table of lines, a total. */
function documentTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 420;
  c.height = 594;
  const g = c.getContext("2d")!;
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.fillStyle = "#f6f3ec";
  g.fillRect(0, 0, 420, 594);
  g.fillStyle = "#2b2b2b";
  g.fillRect(30, 34, 120 + rnd() * 60, 16);
  g.fillStyle = "#9a958c";
  for (let i = 0; i < 3; i++) g.fillRect(30, 66 + i * 14, 110 + rnd() * 50, 6);
  for (let i = 0; i < 3; i++) g.fillRect(270, 40 + i * 14, 110 - rnd() * 30, 6);
  g.fillStyle = "#c9c3b8";
  g.fillRect(30, 140, 360, 2);
  const rows = 6 + Math.floor(rnd() * 5);
  for (let r = 0; r < rows; r++) {
    const y = 160 + r * 28;
    g.fillStyle = "#7d786f";
    g.fillRect(30, y, 150 + rnd() * 70, 7);
    g.fillRect(300, y, 30, 7);
    g.fillRect(350, y, 40, 7);
  }
  const ty = 170 + rows * 28;
  g.fillStyle = "#c9c3b8";
  g.fillRect(230, ty, 160, 2);
  g.fillStyle = "#2b2b2b";
  g.fillRect(250, ty + 14, 50, 9);
  g.fillRect(330, ty + 14, 60, 9);
  g.fillStyle = "#b9b3a8";
  for (let i = 0; i < 2; i++) g.fillRect(30, 530 + i * 13, 200 + rnd() * 80, 5);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A small printed label (tray names, field tags). */
function label(text: string, w: number, h: number, bg: string, fg: string, font = 600) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * 4000);
  c.height = Math.round(h * 4000);
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg;
  g.font = `${font} ${Math.round(c.height * 0.5)}px Switzer, ui-sans-serif, system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, c.width / 2, c.height / 2 + 1);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

type Sheet = { mesh: Mesh; x: number; z: number; tray: number; live: boolean; tagged: boolean; rot: number; fly: number };
type Tag = { mesh: Mesh; life: number; from: Vector3 };

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { palette } = ctx;
  const steel = new MeshStandardMaterial({ color: 0x9a9ea3, metalness: 1, roughness: 0.42 });
  const anod = new MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.8, roughness: 0.38 });

  // ---------- The bench ----------
  const bench = new Mesh(
    new RoundedBoxGeometry(BENCH.w, BENCH.t, BENCH.d, 2, 0.01),
    new MeshStandardMaterial({ color: ctx.dark ? 0x3a3631 : 0xbdb5a8, metalness: 0.1, roughness: 0.82 }),
  );
  bench.position.set(BENCH.x, -BENCH.t / 2, 0);
  bench.receiveShadow = true;
  bench.castShadow = true;
  root.add(bench);

  // ---------- The conveyor ----------
  const len = BELT.x1 - BELT.x0;
  const midX = (BELT.x0 + BELT.x1) / 2;
  for (const side of [-1, 1]) {
    const rail = new Mesh(new BoxGeometry(len + 0.06, 0.05, 0.02), steel);
    rail.position.set(midX, BELT.y - 0.005, side * (BELT.w / 2 + 0.012));
    rail.castShadow = rail.receiveShadow = true;
    root.add(rail);
    for (const x of [BELT.x0 + 0.08, midX, BELT.x1 - 0.08]) {
      const leg = new Mesh(new BoxGeometry(0.03, BELT.y - 0.02, 0.03), anod);
      leg.position.set(x, (BELT.y - 0.02) / 2, side * (BELT.w / 2 + 0.012));
      leg.castShadow = true;
      root.add(leg);
    }
  }
  const ROLLERS = Math.round(len / 0.07);
  const rollers = new InstancedMesh(new CylinderGeometry(0.016, 0.016, BELT.w, 14), steel, ROLLERS);
  const m4 = new Matrix4();
  const rotX = new Matrix4().makeRotationX(Math.PI / 2);
  for (let i = 0; i < ROLLERS; i++) {
    m4.makeTranslation(BELT.x0 + 0.035 + i * 0.07, BELT.y - 0.016, 0).multiply(rotX);
    rollers.setMatrixAt(i, m4);
  }
  rollers.castShadow = rollers.receiveShadow = true;
  root.add(rollers);

  // ---------- The scanning gate ----------
  const GX = -0.25;
  const gate = new Group();
  for (const side of [-1, 1]) {
    const post = new Mesh(new RoundedBoxGeometry(0.07, 0.46, 0.08, 2, 0.01), anod);
    post.position.set(0, 0.23, side * (BELT.w / 2 + 0.07));
    post.castShadow = true;
    gate.add(post);
  }
  const head = new Mesh(new RoundedBoxGeometry(0.14, 0.09, BELT.w + 0.22, 2, 0.012), anod);
  head.position.set(0, 0.46, 0);
  head.castShadow = true;
  gate.add(head);
  const lensMat = new MeshBasicMaterial({ color: palette.ember, toneMapped: false });
  const lens = new Mesh(new BoxGeometry(0.03, 0.006, BELT.w), lensMat);
  lens.position.set(0, 0.413, 0);
  gate.add(lens);
  // The light curtain: a thin sheet of light down onto the belt.
  const curtainMat = new MeshBasicMaterial({
    color: palette.ember,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: DoubleSide,
    toneMapped: false,
  });
  const curtain = new Mesh(new PlaneGeometry(BELT.w, 0.2), curtainMat);
  curtain.rotation.y = Math.PI / 2;
  curtain.position.set(0, 0.31, 0);
  gate.add(curtain);
  const glow = new PointLight(palette.ember, 0.6, 0.9, 2);
  glow.position.set(0, 0.3, 0);
  gate.add(glow);
  // A small status screen on the head.
  const panel = new Mesh(new PlaneGeometry(0.11, 0.05), new MeshBasicMaterial({ map: label("READING", 0.11, 0.05, "#101113", "#e46a3f"), toneMapped: false }));
  panel.position.set(0.0705, 0.46, 0);
  panel.rotation.y = Math.PI / 2;
  gate.add(panel);
  gate.position.x = GX;
  root.add(gate);

  // ---------- Trays at the end ----------
  const TX = 0.98;
  const trayMat = new MeshStandardMaterial({ color: 0x24262a, metalness: 0.7, roughness: 0.45 });
  const stacks: Mesh[][] = [[], [], []];
  TRAYS.forEach((z, i) => {
    const tray = new Group();
    const base = new Mesh(new BoxGeometry(0.3, 0.012, 0.36), trayMat);
    base.position.y = 0.006;
    tray.add(base);
    for (const [w, d, x, zz] of [
      [0.3, 0.008, 0, -0.176],
      [0.3, 0.008, 0, 0.176],
      [0.008, 0.36, -0.146, 0],
      [0.008, 0.36, 0.146, 0],
    ] as const) {
      const wall = new Mesh(new BoxGeometry(w, 0.06, d), trayMat);
      wall.position.set(x, 0.03, zz);
      tray.add(wall);
    }
    const tagMesh = new Mesh(
      new PlaneGeometry(0.2, 0.034),
      new MeshStandardMaterial({ map: label(LABELS[i], 0.2, 0.034, "#ece6d8", "#1d1b18"), roughness: 0.8 }),
    );
    tagMesh.position.set(0.151, 0.032, 0);
    tagMesh.rotation.y = Math.PI / 2;
    tray.add(tagMesh);
    tray.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).castShadow = (o as Mesh).receiveShadow = true;
    });
    tray.position.set(TX, 0, z);
    root.add(tray);
  });

  // ---------- Pages ----------
  const docs: Texture[] = [0, 1, 2, 3].map((i) => documentTexture(i + 1));
  const paperEdge = new MeshStandardMaterial({ color: 0xefebe2, roughness: 0.9 });
  const sheets: Sheet[] = [];
  for (let i = 0; i < 7; i++) {
    const top = new MeshStandardMaterial({ map: docs[i % docs.length], roughness: 0.88 });
    const mesh = new Mesh(new BoxGeometry(SHEET.w, 0.0012, SHEET.d), [paperEdge, paperEdge, top, paperEdge, paperEdge, paperEdge]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.visible = false;
    root.add(mesh);
    sheets.push({ mesh, x: 0, z: 0, tray: 0, live: false, tagged: false, rot: 0, fly: -1 });
  }
  // Field tags that lift off a page as it is read.
  const tagNames = ["Vendor", "Date", "Total", "Terms"];
  const tagTex = tagNames.map((n) => label(n, 0.09, 0.026, "#1d1b18", "#f2c6a2", 600));
  const tags: Tag[] = [];
  for (let i = 0; i < 12; i++) {
    const mesh = new Mesh(
      new PlaneGeometry(0.09, 0.026),
      new MeshBasicMaterial({ map: tagTex[i % tagTex.length], transparent: true, toneMapped: false, depthWrite: false }),
    );
    mesh.visible = false;
    root.add(mesh);
    tags.push({ mesh, life: 0, from: new Vector3() });
  }

  let routed = 0;
  const feed = () => {
    const s = sheets.find((q) => !q.live);
    if (!s) return;
    s.live = true;
    s.tagged = false;
    s.fly = -1;
    s.x = BELT.x0 + 0.05;
    s.z = (Math.random() - 0.5) * 0.04;
    s.rot = (Math.random() - 0.5) * 0.08;
    s.tray = [0, 0, 1, 0, 2][routed++ % 5];
    s.mesh.visible = true;
  };
  const land = (s: Sheet) => {
    const stack = stacks[s.tray];
    const z = TRAYS[s.tray];
    // Pages that land become part of the tray's stack (capped; the oldest leaves).
    const page = s.mesh.clone();
    page.position.set(TX + (Math.random() - 0.5) * 0.02, 0.014 + stack.length * 0.0016, z + (Math.random() - 0.5) * 0.02);
    page.rotation.set(0, Math.PI / 2 + (Math.random() - 0.5) * 0.12, 0);
    root.add(page);
    stack.push(page);
    if (stack.length > 9) root.remove(stack.shift()!);
    s.live = false;
    s.mesh.visible = false;
  };

  // Start with a few pages already on the belt.
  if (!ctx.still) {
    for (const x of [BELT.x0 + 0.05, -0.62, 0.2]) {
      feed();
      const s = sheets.filter((q) => q.live).at(-1)!;
      s.x = x;
    }
  } else {
    for (const x of [-0.85, GX, 0.4]) {
      feed();
      sheets.filter((q) => q.live).at(-1)!.x = x;
    }
  }
  let nextFeed = 1.4;
  let scan = 0;

  const place = (s: Sheet) => {
    s.mesh.position.set(s.x, BELT.y + 0.0006, s.z);
    s.mesh.rotation.set(0, Math.PI / 2 + s.rot, 0);
  };
  /** At the end of the belt the page is lifted across to its tray. */
  const flyTo = (s: Sheet) => {
    const f = s.fly;
    const e = f * f * (3 - 2 * f);
    const tz = TRAYS[s.tray];
    const top = 0.014 + stacks[s.tray].length * 0.0016;
    s.mesh.position.set(
      BELT.x1 + (TX - BELT.x1) * e,
      BELT.y + (top - BELT.y) * e + Math.sin(f * Math.PI) * 0.12,
      s.z + (tz - s.z) * e,
    );
    s.mesh.rotation.set(Math.sin(f * Math.PI) * 0.15 * Math.sign(tz || 1), Math.PI / 2 + s.rot * (1 - e), 0);
  };
  sheets.forEach((s) => s.live && place(s));

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 1.0,
    exposure: 1.12,
    frame: { target: new Vector3(0.05, 0.14, 0), radius: 1.32, yaw: 0.62, pitch: 0.4, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.5, 1, 0.45), intensity: 2.3, color: 0xfff1e0, box: 1.6 },
    hemi: { sky: 0xfff6ec, ground: 0x3a3028, intensity: 0.45 },
    ground: { y: -BENCH.t - 0.1, size: 10, opacity: ctx.dark ? 0.5 : 0.18 },
    tap() {
      feed();
    },
    update(t, dt, _p, scroll) {
      if (ctx.still) return;
      const speed = 0.2 * (1 + Math.min(1.5, Math.max(0, scroll) * 2));
      if (t > nextFeed) {
        feed();
        nextFeed = t + 2.1;
      }
      scan = Math.max(0, scan - dt * 1.6);
      for (const s of sheets) {
        if (!s.live) continue;
        s.x += speed * dt;
        // Read as it passes under the gate.
        if (!s.tagged && s.x > GX - 0.02) {
          s.tagged = true;
          scan = 1;
          let n = 0;
          for (const tg of tags) {
            if (tg.life > 0 || n >= 3) continue;
            tg.life = 1;
            tg.from.set(GX + 0.08 + n * 0.02, BELT.y + 0.05, s.z + (n - 1) * 0.09);
            tg.mesh.visible = true;
            n++;
          }
        }
        if (s.fly >= 0) {
          s.fly += dt / 0.8;
          if (s.fly >= 1) {
            land(s);
            continue;
          }
          flyTo(s);
          continue;
        }
        if (s.x > BELT.x1 - 0.12) {
          s.fly = 0;
          s.x = BELT.x1;
          flyTo(s);
          continue;
        }
        place(s);
      }
      for (const tg of tags) {
        if (tg.life <= 0) continue;
        tg.life -= dt * 0.55;
        const a = 1 - tg.life;
        tg.mesh.position.set(tg.from.x + a * 0.3, tg.from.y + a * 0.32, tg.from.z);
        tg.mesh.rotation.y = 0.5;
        (tg.mesh.material as MeshBasicMaterial).opacity = Math.min(1, tg.life * 3) * Math.min(1, a * 6);
        if (tg.life <= 0) tg.mesh.visible = false;
      }
      curtainMat.opacity = 0.1 + scan * 0.25 + Math.sin(t * 9) * 0.02;
      glow.intensity = 0.4 + scan * 1.4;
      lensMat.color.copy(palette.ember).multiplyScalar(0.8 + scan * 0.6);
    },
  };
}
