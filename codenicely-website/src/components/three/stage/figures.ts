/**
 * Illustrative figures (MOTION_PLAN.md, section 4): small scenes for pages
 * that describe a kind of work rather than a person. The figures are
 * stylised, faceless and unnamed, in the studio model's card-figure
 * language with muted clothing tones so the three people of a scene read
 * apart. They are not CodeNicely staff and are never presented as such.
 *
 *   pod      (/scaleups)       an engineering pod: two engineers at screens,
 *                              one at the board moving work across it
 *   owner    (/smb)            a business owner at the counter: the ledgers
 *                              fold away as the tablet lights
 *   planning (/what-its-like)  a team member carries a card across the
 *                              week board while a colleague follows from
 *                              the table
 *
 * Each story is paced by `through` (the scene box's own passage up the
 * screen), so it plays while the scene is in view and runs backwards when
 * scrolled back. A still (reduced motion, low tier) shows the story at a
 * settled middle point.
 */
import { Box3, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, Group, type Material, Mesh, MeshBasicMaterial, PointLight, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { rng } from "./city/kit";
import { woodGrain } from "./materials";

const CARD = 0xf4f0e8;
const INK = "#231e19";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

// ------------------------------------------------------------------ helpers

function solid(color: string | number, rough = 0.7, metal = 0) {
  return std({ color, roughness: rough, metalness: metal });
}

function box(parent: Group, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number, shadow = true) {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** A model-maker's base: a pale slab with an inked edge band. */
function plinth(root: Group, w: number, d: number) {
  box(root, w, 0.12, d, solid("#ebe5d9", 0.85), 0, -0.06, 0, false);
  box(root, w + 0.02, 0.03, d + 0.02, solid(INK, 0.6), 0, -0.135, 0, false);
}

export type Rig = {
  g: Group;
  head: Mesh;
  torso: Group;
  armL: Group;
  armR: Group;
  foreL: Group;
  foreR: Group;
};

/**
 * A card figure about 1.7 units tall, facing -z. Arms hang from shoulder
 * pivots with an elbow pivot each, so a pose is a few rotations: a positive
 * x rotation swings an arm forward and up. Seated figures fold at hip and
 * knee onto a seat 0.46 high.
 */
export function figure(shirt: string, trousers: string, pose: "stand" | "sit", hair = "#3b2f27"): Rig {
  const skin = solid(CARD, 0.78);
  const top = solid(shirt, 0.85);
  const legs = solid(trousers, 0.85);
  const shoe = solid("#1f1c1a", 0.55);
  const g = new Group();
  const cap = (r: number, len: number, mat: Material) => {
    const m = new Mesh(new CapsuleGeometry(r, len, 4, 12), mat);
    m.castShadow = true;
    return m;
  };
  const foot = (x: number, y: number, z: number) => {
    const f = new Mesh(new CapsuleGeometry(0.045, 0.12, 3, 8), shoe);
    f.rotation.x = Math.PI / 2;
    f.scale.set(1.15, 1, 0.7);
    f.position.set(x, y, z);
    f.castShadow = true;
    g.add(f);
  };
  const hip = pose === "sit" ? 0.47 : 0.88;
  if (pose === "stand") {
    // Legs taper from thigh to calf, as two capsules each, and end in shoes.
    for (const s of [-1, 1]) {
      const thigh = cap(0.07, 0.34, legs);
      thigh.position.set(s * 0.085, 0.66, 0);
      const calf = cap(0.056, 0.36, legs);
      calf.position.set(s * 0.085, 0.27, 0);
      g.add(thigh, calf);
      foot(s * 0.085, 0.035, -0.04);
    }
  } else {
    for (const s of [-1, 1]) {
      const thigh = cap(0.07, 0.34, legs);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(s * 0.09, hip, -0.2);
      const shin = cap(0.056, 0.34, legs);
      shin.position.set(s * 0.09, hip / 2 - 0.01, -0.41);
      g.add(thigh, shin);
      foot(s * 0.09, 0.035, -0.46);
    }
  }
  // The pelvis joins the legs to the body, in the trouser colour.
  const pelvis = cap(0.11, 0.1, legs);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.scale.set(1, 1, 0.75);
  pelvis.position.set(0, hip, pose === "sit" ? -0.03 : 0);
  g.add(pelvis);
  const torso = new Group();
  torso.position.set(0, hip, 0);
  // Chest wider at the shoulders than the waist.
  const chest = cap(0.16, 0.3, top);
  chest.position.y = 0.3;
  chest.scale.set(1.05, 1, 0.7);
  const shoulders = cap(0.085, 0.26, top);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.5;
  shoulders.scale.set(1, 1, 0.8);
  torso.add(chest, shoulders);
  const neck = cap(0.042, 0.05, skin);
  neck.position.y = 0.61;
  const head = new Mesh(new SphereGeometry(0.112, 20, 16), skin);
  head.castShadow = true;
  head.position.y = 0.75;
  head.scale.set(0.9, 1.08, 0.97);
  // A cap of hair over the crown and the back of the head: still faceless.
  const hairCap = new Mesh(new SphereGeometry(0.118, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), solid(hair, 0.9));
  hairCap.rotation.x = 0.35;
  hairCap.position.set(0, 0.012, 0.008);
  head.add(hairCap);
  torso.add(neck, head);
  const arm = (s: number) => {
    const a = new Group();
    a.position.set(s * 0.215, 0.5, 0);
    const upper = cap(0.05, 0.22, top);
    upper.position.y = -0.14;
    const fore = new Group();
    fore.position.y = -0.29;
    const lower = cap(0.042, 0.2, skin);
    lower.position.y = -0.13;
    const hand = new Mesh(new SphereGeometry(0.046, 10, 8), skin);
    hand.scale.set(0.85, 1.25, 0.65);
    hand.position.y = -0.275;
    hand.castShadow = true;
    fore.add(lower, hand);
    a.add(upper, fore);
    torso.add(a);
    return [a, fore] as const;
  };
  const [armL, foreL] = arm(-1);
  const [armR, foreR] = arm(1);
  g.add(torso);
  return { g, head, torso, armL, armR, foreL, foreR };
}

function chair(root: Group, x: number, z: number, yaw: number, mats: { seat: Material; frame: Material }) {
  const c = new Group();
  box(c, 0.46, 0.06, 0.44, mats.seat, 0, 0.44, 0);
  box(c, 0.44, 0.42, 0.05, mats.seat, 0, 0.72, 0.21);
  box(c, 0.05, 0.4, 0.05, mats.frame, 0, 0.22, 0);
  box(c, 0.42, 0.03, 0.06, mats.frame, 0, 0.02, 0);
  box(c, 0.06, 0.03, 0.42, mats.frame, 0, 0.02, 0);
  c.position.set(x, 0, z);
  c.rotation.y = yaw;
  root.add(c);
  return c;
}

function plant(root: Group, x: number, z: number, h: number) {
  const pot = new Mesh(new CylinderGeometry(0.13, 0.1, 0.24, 14), solid("#b5704f", 0.8));
  pot.position.set(x, 0.12, z);
  pot.castShadow = true;
  root.add(pot);
  const stem = new Mesh(new CylinderGeometry(0.018, 0.022, 0.3 + h * 0.6, 6), solid("#4f6a31", 0.8));
  stem.position.set(x, 0.2 + (0.3 + h * 0.6) / 2, z);
  root.add(stem);
  const leafM = solid("#5f7d3c", 0.75);
  const r = rng(Math.round(x * 100 + z * 10));
  for (let i = 0; i < 7; i++) {
    const l = new Mesh(new SphereGeometry(0.11 + r() * 0.05, 10, 8), leafM);
    l.position.set(x + (r() - 0.5) * 0.24, 0.32 + h * (0.2 + r() * 0.75), z + (r() - 0.5) * 0.24);
    l.scale.set(1, 1.3, 1);
    l.castShadow = true;
    root.add(l);
  }
}

/** A screen face: unlit, so it reads as lit from within, and recolourable. */
function screen(parent: Group, w: number, h: number, x: number, y: number, z: number, yaw = 0) {
  const m = new MeshBasicMaterial({ color: "#26333d" });
  const s = new Mesh(new BoxGeometry(w, h, 0.005), m);
  s.position.set(x, y, z);
  s.rotation.y = yaw;
  parent.add(s);
  return m;
}

const base = (ctx: StageContext, fit: Box3, target: Vector3, yaw: number): Omit<StageBuild, "root" | "update"> => ({
  env: "brown_photostudio_02",
  envIntensity: 0.55,
  exposure: 1.05,
  frame: { target, radius: 3.4, yaw, pitch: 0.2, fov: 30, orbit: 0.22, margin: 0.9, fit },
  key: { dir: new Vector3(0.45, 1.25, 0.8), intensity: 2.3, color: 0xfff1de, box: 5 },
  hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.6 },
  ground: { y: -0.15, size: 24, opacity: ctx.dark ? 0.45 : 0.16 },
});

// ------------------------------------------------------------------ pod (/scaleups)

export async function buildPod(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  plinth(root, 4.8, 3.0);
  const grain = woodGrain(31);
  const oak = std({ color: "#c49a69", roughness: 0.6, map: grain, bumpMap: grain, bumpScale: 0.4 });
  const metal = solid("#5d6062", 0.4, 0.7);
  const fabric = solid("#3f4a4f", 0.95);
  // The shared bench: one long top on trestles, two monitors and a laptop facing the camera.
  const desk = new Group();
  box(desk, 2.3, 0.05, 0.8, oak, 0, 0.74, 0);
  for (const sx of [-1.05, 1.05]) {
    box(desk, 0.05, 0.72, 0.05, metal, sx, 0.36, -0.33);
    box(desk, 0.05, 0.72, 0.05, metal, sx, 0.36, 0.33);
    box(desk, 0.05, 0.05, 0.66, metal, sx, 0.12, 0);
  }
  desk.position.set(-0.75, 0, 0.05);
  root.add(desk);
  const screens: MeshBasicMaterial[] = [];
  for (const sx of [-0.55, 0.35]) {
    box(desk, 0.06, 0.26, 0.04, metal, sx, 0.9, -0.22);
    box(desk, 0.2, 0.015, 0.14, metal, sx, 0.775, -0.22);
    box(desk, 0.68, 0.42, 0.03, solid("#1d2023", 0.5), sx, 1.18, -0.24);
    screens.push(screen(desk, 0.64, 0.38, sx, 1.18, -0.222));
  }
  box(desk, 0.4, 0.015, 0.26, metal, 0.95, 0.775, 0.1);
  box(desk, 0.4, 0.26, 0.012, solid("#1d2023", 0.5), 0.95, 0.9, -0.03);
  screens.push(screen(desk, 0.36, 0.22, 0.95, 0.9, -0.022));
  box(desk, 0.36, 0.012, 0.13, solid("#d9d4ca", 0.6), -0.55, 0.775, 0.12);
  box(desk, 0.36, 0.012, 0.13, solid("#d9d4ca", 0.6), 0.35, 0.775, 0.12);
  // Two engineers face the screens, backs to the viewer, so the screens show.
  const seatM = { seat: fabric, frame: metal };
  const sitters = [figure("#3f5b6b", "#2c2f33", "sit"), figure("#8c6b3e", "#3a3530", "sit")];
  const seatX = [-1.3, -0.4];
  sitters.forEach((f, i) => {
    chair(root, seatX[i], 0.72, 0, seatM);
    f.g.position.set(seatX[i], 0, 0.72);
    f.g.rotation.y = 0; // facing -z, towards the bench
    f.armL.rotation.x = 0.95;
    f.armR.rotation.x = 0.95;
    f.foreL.rotation.x = 0.5;
    f.foreR.rotation.x = 0.5;
    root.add(f.g);
  });
  // The board: three columns of work, cards moving from "to do" across to "done".
  const board = new Group();
  board.position.set(1.55, 0, -0.55);
  board.rotation.y = -0.42;
  root.add(board);
  box(board, 1.5, 1.0, 0.04, solid("#f7f4ee", 0.6), 0, 1.3, 0);
  box(board, 1.56, 0.04, 0.06, metal, 0, 0.78, 0.01);
  box(board, 1.56, 0.04, 0.06, metal, 0, 1.82, 0.01);
  for (const sx of [-0.74, 0.74]) box(board, 0.04, 1.6, 0.04, metal, sx, 0.8, 0);
  const colX = [-0.48, 0, 0.48];
  const ink = solid(INK, 0.6);
  for (const cx of [-0.24, 0.24]) box(board, 0.006, 0.86, 0.01, ink, cx, 1.3, 0.025, false);
  for (const cx of colX) box(board, 0.34, 0.05, 0.012, solid("#cfc8bb", 0.7), cx, 1.72, 0.025, false);
  const noteCols = ["#f1d36b", "#f3a37c", "#9fd0c1", "#b9c7ef"];
  const cards = noteCols.map((c, i) => {
    const m = box(board, 0.26, 0.15, 0.012, solid(c, 0.75), colX[0], 1.55 - i * 0.2, 0.03, false);
    return m;
  });
  // The third member stands at the board and moves the work along.
  const lead = figure("#6e7d5a", "#2f2c2a", "stand");
  lead.g.position.set(1.05, 0, 0.35);
  lead.g.rotation.y = -0.5; // facing the board
  root.add(lead.g);
  plant(root, -2.05, -1.05, 0.9);

  // Screen states: editor, design canvas, dashboard; they move on as the cards do.
  const states = ["#22303c", "#2c3d35", "#dfe6ea", "#e8e1d2"].map((c) => new Color(c));
  const tmp = new Color();
  const fit = new Box3(new Vector3(-2.4, -0.12, -1.5), new Vector3(2.4, 1.95, 1.5));
  return {
    root,
    ...base(ctx, fit, new Vector3(0.1, 0.85, 0), 0.5),
    update(t, _dt, _p, scroll, _pin, through) {
      const k = ctx.still ? 0.62 : clamp(((through ?? scroll) - 0.15) / 0.6);
      // Card i leaves "to do" at 0.1 + 0.18 i, reaches "doing", then "done" later.
      let active = 0;
      cards.forEach((c, i) => {
        const a = smooth((k - 0.06 - i * 0.16) / 0.14);
        const b = smooth((k - 0.34 - i * 0.16) / 0.14);
        c.position.x = colX[0] + (colX[1] - colX[0]) * a + (colX[2] - colX[1]) * b;
        c.position.z = 0.03 + 0.05 * Math.sin(Math.PI * a) + 0.05 * Math.sin(Math.PI * b);
        if (a > 0 && a < 1) active = i;
        if (b > 0 && b < 1) active = i;
      });
      // The standing figure reaches for the card in motion.
      const card = cards[active];
      const reach = 0.55 + 0.35 * clamp((card.position.x - colX[0]) / (colX[2] - colX[0]));
      lead.armR.rotation.x = 1.15 + (ctx.still ? 0 : 0.06 * Math.sin(t * 1.6));
      lead.armR.rotation.z = -0.1 + (reach - 0.55) * 1.2;
      lead.foreR.rotation.x = 0.35;
      lead.armL.rotation.x = 0.12;
      lead.torso.rotation.y = -(reach - 0.55) * 0.5;
      // Typing: forearms tick; heads turn to each other now and then.
      sitters.forEach((f, i) => {
        const tt = ctx.still ? 0 : t * 7 + i * 2.1;
        f.foreL.rotation.x = 0.5 + 0.05 * Math.sin(tt);
        f.foreR.rotation.x = 0.5 + 0.05 * Math.sin(tt + 1.7);
        f.head.rotation.y = ctx.still ? 0 : (i ? -1 : 1) * 0.35 * smooth(Math.sin(t * 0.35 + i) * 2 - 1.2);
      });
      screens.forEach((m, i) => {
        const s = clamp(k * 3 + i * 0.4, 0, 2.999);
        const j = Math.floor(s);
        m.color.copy(tmp.copy(states[j % 4]).lerp(states[(j + 1) % 4], smooth(s - j)));
      });
    },
  };
}

// ------------------------------------------------------------------ owner (/smb)

export async function buildOwner(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  plinth(root, 4.4, 3.0);
  const r = rng(52);
  const grain = woodGrain(44);
  const oak = std({ color: "#b98b5a", roughness: 0.6, map: grain, bumpMap: grain, bumpScale: 0.4 });
  const paint = solid("#d9cfbf", 0.85);
  const metal = solid("#5d6062", 0.4, 0.7);
  // Shelves behind the counter, stocked.
  const shelves = new Group();
  shelves.position.set(0, 0, -1.05);
  root.add(shelves);
  box(shelves, 2.6, 1.9, 0.06, paint, 0, 0.95, -0.2);
  for (const sx of [-1.28, 1.28]) box(shelves, 0.05, 1.9, 0.42, oak, sx, 0.95, 0);
  const stock = ["#8a3b2e", "#2f4d5c", "#c9a44c", "#e7e1d4", "#46603d", "#b5704f", "#3f4a4f"];
  for (let s = 0; s < 4; s++) {
    const y = 0.12 + s * 0.48;
    box(shelves, 2.52, 0.04, 0.4, oak, 0, y, 0);
    let x = -1.2;
    while (x < 1.15) {
      const w = 0.12 + r() * 0.16;
      const h = 0.14 + r() * 0.2;
      if (x + w > 1.2) break;
      box(shelves, w * 0.9, h, 0.26, solid(stock[Math.floor(r() * stock.length)], 0.8), x + w / 2, y + 0.02 + h / 2, 0.02);
      x += w + 0.02;
    }
  }
  // The counter, its top, a till and the tablet on its stand.
  box(root, 2.4, 0.92, 0.62, solid("#5b4636", 0.7), 0, 0.46, 0);
  box(root, 2.5, 0.05, 0.72, oak, 0, 0.945, 0);
  box(root, 2.42, 0.06, 0.02, solid("#c9a44c", 0.35, 0.8), 0, 0.85, 0.315);
  box(root, 0.36, 0.14, 0.3, solid("#2a2d30", 0.5), 0.8, 1.04, -0.05);
  const stand = new Group();
  stand.position.set(0.2, 0.97, 0.05);
  root.add(stand);
  box(stand, 0.06, 0.16, 0.06, metal, 0, 0.08, 0);
  const tab = new Group();
  tab.position.set(0, 0.2, 0);
  tab.rotation.x = -0.45;
  stand.add(tab);
  box(tab, 0.42, 0.3, 0.025, solid("#1d2023", 0.5), 0, 0, 0);
  const tabScreen = screen(tab, 0.38, 0.26, 0, 0, 0.014);
  // The ledgers: a stack on the counter that closes and folds away as the tablet lights.
  const ledgers = [0, 1, 2].map((i) => {
    const l = box(root, 0.34, 0.06, 0.26, solid(["#7a2f24", "#2f4d5c", "#46603d"][i], 0.8), -0.65, 1.0 + i * 0.065, 0.02 + i * 0.01);
    l.rotation.y = (r() - 0.5) * 0.25;
    return l;
  });
  // The owner behind the counter, facing the viewer; a customer waits in front with a bag.
  const owner = figure("#2f4d5c", "#2c2f33", "stand");
  owner.g.position.set(-0.05, 0, -0.55);
  owner.g.rotation.y = Math.PI;
  root.add(owner.g);
  const customer = figure("#a9674b", "#3a3530", "stand");
  customer.g.position.set(1.5, 0, 0.62);
  customer.g.rotation.y = 0.95; // at the end of the counter, turned to the owner
  root.add(customer.g);
  const bag = box(customer.foreL, 0.18, 0.24, 0.1, solid("#c9b48e", 0.9), 0, -0.36, 0);
  bag.castShadow = true;
  plant(root, -1.75, 0.95, 0.8);

  const off = new Color("#2a3238");
  const on = new Color("#e8eef0");
  const fit = new Box3(new Vector3(-2.2, -0.12, -1.5), new Vector3(2.2, 2.0, 1.5));
  return {
    root,
    ...base(ctx, fit, new Vector3(0, 0.95, 0), 0.26),
    update(t, _dt, _p, scroll, _pin, through) {
      const k = ctx.still ? 0.7 : clamp(((through ?? scroll) - 0.15) / 0.6);
      // Top ledger first: each closes (flattens) then slides off the counter's far edge.
      ledgers.forEach((l, i) => {
        const j = 2 - i;
        const a = smooth((k - 0.08 - j * 0.12) / 0.16);
        l.scale.set(1 - a * 0.999, 1 - a * 0.999, 1 - a * 0.999);
        l.position.z = 0.02 + i * 0.01 - a * 0.25;
      });
      const lit = smooth((k - 0.35) / 0.3);
      tabScreen.color.copy(off).lerp(on, lit);
      // The owner turns to the tablet and reaches for it as it lights.
      owner.head.rotation.x = 0.35 * lit;
      owner.head.rotation.y = -0.3 * lit;
      owner.armL.rotation.x = 0.2 + 0.9 * lit;
      owner.armL.rotation.z = 0.2 * lit;
      owner.foreL.rotation.x = 0.2 + 0.5 * lit + (ctx.still ? 0 : 0.04 * Math.sin(t * 2.2) * lit);
      owner.armR.rotation.x = 0.1;
      customer.armL.rotation.x = 0.05;
      customer.armR.rotation.x = 0.25;
      customer.head.rotation.x = ctx.still ? 0.15 : 0.15 + 0.04 * Math.sin(t * 0.7);
    },
  };
}

// ------------------------------------------------------------------ planning (/what-its-like)

export async function buildPlanning(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  plinth(root, 4.6, 3.0);
  const grain = woodGrain(57);
  const oak = std({ color: "#c49a69", roughness: 0.6, map: grain, bumpMap: grain, bumpScale: 0.4 });
  const metal = solid("#5d6062", 0.4, 0.7);
  // The wall and its week board: Monday to Friday, then "done".
  const wall = new Group();
  wall.position.set(0.2, 0, -1.1);
  root.add(wall);
  box(wall, 3.8, 2.1, 0.08, solid("#e2dccf", 0.9), 0, 1.05, -0.04);
  box(wall, 3.3, 1.1, 0.03, solid("#f7f4ee", 0.6), 0, 1.35, 0.02);
  const cols = 6;
  const colX = Array.from({ length: cols }, (_, i) => -1.375 + i * 0.55);
  const ink = solid(INK, 0.6);
  for (let i = 1; i < cols; i++) box(wall, 0.006, 0.98, 0.01, i === cols - 1 ? solid("#d2552b", 0.5) : ink, -1.65 + i * 0.55, 1.35, 0.04, false);
  for (const cx of colX) box(wall, 0.4, 0.05, 0.012, solid("#cfc8bb", 0.7), cx, 1.83, 0.04, false);
  const noteCols = ["#f1d36b", "#9fd0c1", "#f3a37c", "#b9c7ef", "#f6efe2"];
  const r = rng(71);
  for (let i = 0; i < cols - 1; i++) {
    const n = 1 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) box(wall, 0.3, 0.16, 0.012, solid(noteCols[(i + j) % noteCols.length], 0.75), colX[i], 1.62 - j * 0.22, 0.042, false);
  }
  // The card being carried, in ember: from "this week" to "done".
  const held = box(root, 0.3, 0.16, 0.014, solid("#e46a3f", 0.7), 0, 0, 0, false);
  // A team member walks the board with it; a colleague follows from the table.
  const walker = figure("#46603d", "#2c2f33", "stand");
  walker.g.rotation.y = 0;
  root.add(walker.g);
  const table = new Group();
  table.position.set(-1.15, 0, 0.75);
  root.add(table);
  const top = new Mesh(new CylinderGeometry(0.42, 0.42, 0.04, 28), oak);
  top.position.y = 0.72;
  top.castShadow = top.receiveShadow = true;
  table.add(top);
  box(table, 0.05, 0.7, 0.05, metal, 0, 0.36, 0);
  box(table, 0.4, 0.03, 0.06, metal, 0, 0.02, 0);
  box(table, 0.32, 0.012, 0.22, metal, 0.05, 0.745, 0.05);
  box(table, 0.32, 0.2, 0.012, solid("#1d2023", 0.5), 0.05, 0.85, -0.06);
  const lap = screen(table, 0.29, 0.17, 0.05, 0.85, -0.052);
  lap.color.set("#2c3d35");
  chair(root, -1.15, 1.32, 0, { seat: solid("#3f4a4f", 0.95), frame: metal });
  const sitter = figure("#8c6b3e", "#3a3530", "sit");
  sitter.g.position.set(-1.15, 0, 1.32);
  sitter.armL.rotation.x = 0.9;
  sitter.armR.rotation.x = 0.9;
  sitter.foreL.rotation.x = 0.55;
  sitter.foreR.rotation.x = 0.55;
  root.add(sitter.g);
  plant(root, 1.95, 0.9, 1.0);

  const fit = new Box3(new Vector3(-2.3, -0.12, -1.5), new Vector3(2.3, 2.15, 1.5));
  return {
    root,
    ...base(ctx, fit, new Vector3(0.1, 1.0, -0.2), 0.32),
    update(t, _dt, _p, scroll, _pin, through) {
      const k = ctx.still ? 0.55 : clamp(((through ?? scroll) - 0.15) / 0.65);
      const pos = smooth(k) * (cols - 1);
      const x = wall.position.x + colX[0] + pos * 0.55;
      // The walker keeps beside the column the card is passing, facing the board,
      // with a small step bob while moving.
      const moving = !ctx.still && Math.abs(pos - Math.round(pos)) > 0.04;
      walker.g.position.set(x + 0.32, moving ? 0.012 * Math.abs(Math.sin(t * 8)) : 0, -0.55);
      walker.g.rotation.y = 0.25;
      walker.armL.rotation.x = 1.3;
      walker.armL.rotation.z = -0.2;
      walker.foreL.rotation.x = 0.25;
      walker.armR.rotation.x = 0.1;
      walker.armR.rotation.z = 0.08;
      // The card rides in the raised hand, pressed to the board at the end.
      const done = smooth((k - 0.9) / 0.1);
      held.position.set(x, 1.3, -1.05 + 0.08 * (1 - done));
      // The colleague looks up from the laptop towards the moving card.
      sitter.head.rotation.y = ctx.still ? 0.4 : 0.2 + 0.4 * clamp((x + 1.2) / 2.8);
      sitter.head.rotation.x = -0.15;
      const tt = ctx.still ? 0 : t * 7;
      sitter.foreL.rotation.x = 0.55 + 0.04 * Math.sin(tt);
      sitter.foreR.rotation.x = 0.55 + 0.04 * Math.sin(tt + 1.7);
    },
  };
}

// ------------------------------------------------------------------ process (/offerings)

/**
 * The Offerings process, beside its five steps: one figure at a workbench,
 * doing what the step being read describes. The page sends the reading
 * position as a cue ("step", 0..5), so the figure walks to the right place
 * and the objects answer:
 *   1 workflow   pins a flow of cards on the board
 *   2 UI/UX      sketches the screen on paper; the monitor shows artboards
 *   3 build      types; code fills the monitor and the phone shows the app
 *   4 QA         holds a lens to the phone; the checklist ticks
 *   5 support    the phone stands in its dock, the status light glows and
 *                the monitor shows an uptime line
 * A lamp on a rail over the bench follows the figure, so the light gathers
 * where the work is.
 */
export async function buildProcess(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  plinth(root, 4.2, 2.6);
  const grain = woodGrain(63);
  const oak = std({ color: "#c49a69", roughness: 0.6, map: grain, bumpMap: grain, bumpScale: 0.4 });
  const metal = solid("#5d6062", 0.4, 0.7);
  const ink = solid(INK, 0.6);

  // Wall, board and lamp rail.
  box(root, 3.9, 2.0, 0.08, solid("#ddd4c5", 0.9), 0, 1.0, -1.1);
  const board = new Group();
  board.position.set(-1.25, 1.38, -1.04);
  root.add(board);
  box(board, 1.05, 0.72, 0.03, solid("#b48a5e", 0.85), 0, 0, 0);
  box(board, 0.99, 0.66, 0.012, solid("#cfa878", 0.95), 0, 0, 0.016);
  const flow = [
    [-0.33, 0.18],
    [0.02, 0.18],
    [0.02, -0.12],
    [0.34, -0.12],
  ];
  const noteCols = ["#f6efe2", "#f1d36b", "#9fd0c1", "#f3a37c"];
  const cards = flow.map(([x, y], i) => box(board, 0.22, 0.13, 0.01, solid(noteCols[i], 0.75), x, y, 0.03, false));
  const links = [
    [-0.33, 0.18, 0.02, 0.18],
    [0.02, 0.18, 0.02, -0.12],
    [0.02, -0.12, 0.34, -0.12],
  ].map(([x0, y0, x1, y1]) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const m = box(board, y0 === y1 ? len : 0.008, y0 === y1 ? 0.008 : len, 0.004, ink, (x0 + x1) / 2, (y0 + y1) / 2, 0.026, false);
    return m;
  });
  box(root, 3.4, 0.03, 0.03, metal, 0, 2.08, -0.85);
  const lamp = new Group();
  root.add(lamp);
  box(lamp, 0.012, 0.32, 0.012, metal, 0, 1.92, -0.85);
  const shade = new Mesh(new CylinderGeometry(0.06, 0.16, 0.14, 20, 1, true), solid("#2a2d30", 0.5, 0.3));
  shade.position.set(0, 1.72, -0.85);
  shade.castShadow = true;
  const bulb = new Mesh(new SphereGeometry(0.05, 12, 10), new MeshBasicMaterial({ color: "#fff1d6" }));
  bulb.position.set(0, 1.67, -0.85);
  lamp.add(shade, bulb);
  const light = new PointLight(0xffe2b8, ctx.tier === 2 ? 2.2 : 1.6, 2.6, 1.6);
  light.position.set(0, 1.6, -0.75);
  lamp.add(light);

  // The bench.
  const bench = new Group();
  bench.position.set(0.25, 0, -0.62);
  root.add(bench);
  box(bench, 2.9, 0.05, 0.72, oak, 0, 0.78, 0);
  for (const sx of [-1.35, 1.35]) {
    box(bench, 0.05, 0.76, 0.05, metal, sx, 0.38, -0.3);
    box(bench, 0.05, 0.76, 0.05, metal, sx, 0.38, 0.3);
    box(bench, 0.05, 0.05, 0.6, metal, sx, 0.1, 0);
  }
  box(bench, 2.7, 0.03, 0.5, oak, 0, 0.24, 0);

  // Paper for the sketch.
  const paperC = document.createElement("canvas");
  paperC.width = 360;
  paperC.height = 260;
  const pgx = paperC.getContext("2d")!;
  const paperT = new CanvasTexture(paperC);
  paperT.colorSpace = SRGBColorSpace;
  const paper = new Mesh(new BoxGeometry(0.42, 0.004, 0.3), [solid("#f4f0e8"), solid("#f4f0e8"), std({ map: paperT, roughness: 0.9 }), solid("#f4f0e8"), solid("#f4f0e8"), solid("#f4f0e8")]);
  paper.position.set(-0.85, 0.807, 0.12);
  paper.rotation.y = 0.12;
  paper.receiveShadow = true;
  bench.add(paper);
  const pencil = new Mesh(new CylinderGeometry(0.008, 0.008, 0.17, 6), solid("#e0b04a", 0.6));
  pencil.rotation.z = Math.PI / 2;
  pencil.position.set(-0.6, 0.815, 0.2);
  bench.add(pencil);

  // Monitor and keyboard.
  const monC = document.createElement("canvas");
  monC.width = 512;
  monC.height = 320;
  const mgx = monC.getContext("2d")!;
  const monT = new CanvasTexture(monC);
  monT.colorSpace = SRGBColorSpace;
  box(bench, 0.06, 0.26, 0.05, metal, -0.1, 0.92, -0.22);
  box(bench, 0.24, 0.015, 0.16, metal, -0.1, 0.808, -0.22);
  box(bench, 0.78, 0.48, 0.035, solid("#1d2023", 0.5), -0.1, 1.24, -0.25);
  const monS = new Mesh(new BoxGeometry(0.74, 0.44, 0.004), new MeshBasicMaterial({ map: monT, toneMapped: false }));
  monS.position.set(-0.1, 1.24, -0.23);
  bench.add(monS);
  box(bench, 0.46, 0.018, 0.15, solid("#d9d4ca", 0.6), -0.1, 0.81, 0.08);

  // Phone in its dock, with a status light.
  const phC = document.createElement("canvas");
  phC.width = 240;
  phC.height = 480;
  const phx = phC.getContext("2d")!;
  const phT = new CanvasTexture(phC);
  phT.colorSpace = SRGBColorSpace;
  const dock = new Group();
  dock.position.set(0.6, 0.805, -0.05);
  bench.add(dock);
  box(dock, 0.26, 0.03, 0.18, metal, 0, 0.015, 0);
  const phone = new Group();
  phone.position.set(0, 0.24, -0.02);
  phone.rotation.x = -0.18;
  dock.add(phone);
  box(phone, 0.21, 0.42, 0.02, solid("#2f3236", 0.35, 0.8), 0, 0, 0);
  const phS = new Mesh(new BoxGeometry(0.19, 0.39, 0.003), new MeshBasicMaterial({ map: phT, toneMapped: false }));
  phS.position.z = 0.0115;
  phone.add(phS);
  const beaconMat = new MeshBasicMaterial({ color: "#3a4a42" });
  const beacon = new Mesh(new SphereGeometry(0.022, 12, 10), beaconMat);
  beacon.position.set(0.1, 0.045, 0.06);
  dock.add(beacon);

  // Checklist on a clipboard.
  const clip = new Group();
  clip.position.set(0.33, 0.807, 0.14);
  clip.rotation.y = -0.15;
  bench.add(clip);
  box(clip, 0.2, 0.008, 0.28, solid("#8a6a45", 0.7), 0, 0, 0);
  box(clip, 0.17, 0.004, 0.24, solid("#f7f4ee", 0.8), 0, 0.006, 0.01);
  const ticks = [0, 1, 2, 3].map((i) => {
    box(clip, 0.09, 0.002, 0.008, ink, 0.025, 0.009, -0.07 + i * 0.05, false);
    return box(clip, 0.022, 0.003, 0.022, solid("#3f8a62", 0.6), -0.05, 0.01, -0.07 + i * 0.05, false);
  });

  // The figure, and the lens it holds for QA.
  const fig = figure("#2f4d5c", "#2c2f33", "stand", "#2a211b");
  root.add(fig.g);
  const lens = new Group();
  const ring = new Mesh(new TorusGeometry(0.06, 0.009, 8, 24), solid("#b4925a", 0.35, 0.8));
  const glass = new Mesh(new CylinderGeometry(0.055, 0.055, 0.004, 20), std({ color: "#dfeef2", roughness: 0.1, transparent: true, opacity: 0.35 }));
  glass.rotation.x = Math.PI / 2;
  const handle = new Mesh(new CylinderGeometry(0.012, 0.014, 0.12, 8), solid("#3a2b20", 0.6));
  handle.position.y = -0.12;
  lens.add(ring, glass, handle);
  lens.position.set(0, -0.36, -0.02);
  fig.foreR.add(lens);

  // Screens, drawn per step.
  const drawMonitor = (s: number) => {
    const g = mgx;
    g.fillStyle = s === 1 ? "#e9e4da" : "#1e262d";
    g.fillRect(0, 0, 512, 320);
    if (s === 0) {
      g.fillStyle = "#34414b";
      g.fillRect(24, 24, 140, 12);
    } else if (s === 1) {
      for (let i = 0; i < 3; i++) {
        g.fillStyle = "#fbf8f2";
        g.fillRect(30 + i * 160, 40, 130, 240);
        g.fillStyle = "#cfc8bb";
        g.fillRect(44 + i * 160, 60, 100, 14);
        g.fillRect(44 + i * 160, 90, 70, 70);
        g.fillRect(44 + i * 160, 176, 100, 10);
      }
    } else if (s === 2) {
      const cols = ["#d2552b", "#9fd0c1", "#f1d36b", "#b9c7ef", "#e8e1d2"];
      for (let i = 0; i < 13; i++) {
        g.fillStyle = cols[(i * 7) % cols.length];
        g.fillRect(28 + (i % 4) * 18, 26 + i * 21, 60 + ((i * 53) % 220), 9);
      }
    } else if (s === 3) {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = "#5fb38a";
        g.fillRect(30, 30 + i * 32, 16, 16);
        g.fillStyle = "#c9d2d6";
        g.fillRect(60, 34 + i * 32, 180 + ((i * 47) % 160), 9);
      }
    } else {
      g.strokeStyle = "#5fb38a";
      g.lineWidth = 4;
      g.beginPath();
      for (let x = 0; x <= 460; x += 10) g.lineTo(26 + x, 200 - 40 * Math.exp(-((x - 300) ** 2) / 900) - 6 * Math.sin(x / 23));
      g.stroke();
      g.fillStyle = "#5fb38a";
      g.fillRect(26, 36, 120, 22);
    }
    monT.needsUpdate = true;
  };
  const drawPhone = (s: number) => {
    const g = phx;
    g.fillStyle = s === 0 ? "#22282e" : "#f4f1ea";
    g.fillRect(0, 0, 240, 480);
    if (s === 0) return void (phT.needsUpdate = true);
    const built = s >= 2;
    g.fillStyle = built ? "#d2552b" : "#d6d0c4";
    g.fillRect(0, 0, 240, 70);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = built ? ["#e8e1d2", "#9fd0c1", "#f1d36b", "#e8e1d2"][i] : "#e2dccf";
      g.fillRect(18, 92 + i * 88, 204, 70);
      g.fillStyle = built ? "#2a2d30" : "#cfc8bb";
      g.fillRect(30, 104 + i * 88, 110, 10);
    }
    if (s === 3) {
      g.strokeStyle = "#3f8a62";
      g.lineWidth = 6;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(186, 130 + i * 88);
        g.lineTo(196, 140 + i * 88);
        g.lineTo(212, 118 + i * 88);
        g.stroke();
      }
    }
    if (s === 4) {
      g.fillStyle = "#3f8a62";
      g.fillRect(0, 456, 240, 24);
    }
    phT.needsUpdate = true;
  };
  const drawPaper = (q: number) => {
    const g = pgx;
    g.fillStyle = "#f6f2ea";
    g.fillRect(0, 0, 360, 260);
    g.strokeStyle = "#3a332c";
    g.lineWidth = 3;
    const rects = [
      [40, 30, 120, 200],
      [56, 48, 88, 30],
      [56, 92, 88, 60],
      [56, 166, 88, 14],
      [56, 190, 60, 14],
      [200, 30, 120, 200],
      [216, 50, 88, 88],
      [216, 152, 88, 14],
    ];
    const n = Math.floor(q * rects.length * 100);
    rects.forEach(([x, y, w, h], i) => {
      const f = Math.min(1, Math.max(0, n / 100 - i));
      if (f <= 0) return;
      g.beginPath();
      const per = 2 * (w + h);
      let left = per * f;
      g.moveTo(x, y);
      const pts: [number, number][] = [
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x, y],
      ];
      let px = x;
      let py = y;
      for (const [qx, qy] of pts) {
        const len = Math.hypot(qx - px, qy - py);
        if (left <= 0) break;
        const k = Math.min(1, left / len);
        g.lineTo(px + (qx - px) * k, py + (qy - py) * k);
        left -= len;
        px = qx;
        py = qy;
      }
      g.stroke();
    });
    paperT.needsUpdate = true;
  };

  // Where the figure stands for each step (bench space), and how it holds itself.
  const stations = [
    [-1.25, -0.42],
    [-0.6, -0.02],
    [0.15, 0.02],
    [1.5, -0.02],
    // past the dock, turned back to it, so the phone and the monitor stay in view
    [1.68, 0.06],
  ];
  let target = 0.5;
  let v = 0.5;
  let drawnStep = -1;
  let drawnSketch = -1;
  const apply = (val: number, t: number) => {
    const s = Math.min(4, Math.max(0, Math.floor(val)));
    const f = val - s;
    // Walk in the first third of each step, then work.
    const walk = smooth(f / 0.3);
    const from = stations[Math.max(0, s - 1)];
    const to = stations[s];
    const k = s === 0 ? 1 : walk;
    const x = from[0] + (to[0] - from[0]) * k;
    const z = from[1] + (to[1] - from[1]) * k;
    const moving = !ctx.still && k > 0.02 && k < 0.98;
    fig.g.position.set(x, moving ? 0.012 * Math.abs(Math.sin(t * 8)) : 0, z);
    fig.g.rotation.y = s === 0 ? 0.15 : s === 4 ? 0.5 : s === 3 ? 0.65 : 0;
    const wob = ctx.still ? 0 : 1;
    // Reset, then pose.
    fig.armL.rotation.set(0.08, 0, 0.06);
    fig.armR.rotation.set(0.08, 0, -0.06);
    fig.foreL.rotation.set(0.1, 0, 0);
    fig.foreR.rotation.set(0.1, 0, 0);
    fig.head.rotation.set(0, 0, 0);
    fig.torso.rotation.set(0, 0, 0);
    lens.scale.setScalar(s === 3 ? 1 : 0.0001);
    if (s === 0) {
      fig.armR.rotation.set(2.55 + 0.05 * Math.sin(t * 2) * wob, 0, -0.2);
      fig.foreR.rotation.set(0.25, 0, 0);
      fig.head.rotation.set(-0.3, 0, 0);
    } else if (s === 1) {
      fig.torso.rotation.set(0.22, 0, 0);
      fig.armR.rotation.set(0.95, 0, -0.1);
      fig.foreR.rotation.set(0.55 + 0.12 * Math.sin(t * 5) * wob, 0, 0);
      fig.armL.rotation.set(0.8, 0, 0.15);
      fig.foreL.rotation.set(0.5, 0, 0);
      fig.head.rotation.set(0.35, 0, 0);
    } else if (s === 2) {
      fig.torso.rotation.set(0.12, 0, 0);
      fig.armL.rotation.set(0.85, 0, 0.12);
      fig.armR.rotation.set(0.85, 0, -0.12);
      fig.foreL.rotation.set(0.6 + 0.05 * Math.sin(t * 8) * wob, 0, 0);
      fig.foreR.rotation.set(0.6 + 0.05 * Math.sin(t * 8 + 1.7) * wob, 0, 0);
    } else if (s === 3) {
      fig.torso.rotation.set(0.15, 0, 0);
      fig.armR.rotation.set(1.25, 0, -0.05);
      fig.foreR.rotation.set(0.45, 0, 0);
      fig.head.rotation.set(0.2, 0, 0);
    } else {
      // left hand on the dock, eyes on the status light
      fig.armL.rotation.set(1.0, 0, 0.12);
      fig.foreL.rotation.set(0.35, 0, 0);
      fig.head.rotation.set(0.25, 0.12 + 0.05 * Math.sin(t * 0.8) * wob, 0);
    }
    // The flow assembles on the board through step 1 and stays.
    const pinned = s > 0 ? 1 : f;
    cards.forEach((c, i) => c.scale.setScalar(Math.max(0.0001, smooth(pinned * 4.4 - i))));
    links.forEach((l, i) => l.scale.setScalar(Math.max(0.0001, smooth(pinned * 4.4 - i - 0.8))));
    // The sketch draws through step 2 and stays.
    const sketch = s > 1 ? 1 : s === 1 ? smooth(f / 0.85) : 0;
    const sk = Math.round(sketch * 60);
    if (sk !== drawnSketch) {
      drawnSketch = sk;
      drawPaper(sk / 60);
    }
    if (s !== drawnStep) {
      drawnStep = s;
      drawMonitor(s);
      drawPhone(s);
    }
    ticks.forEach((tk, i) => tk.scale.setScalar(s > 3 || (s === 3 && f > 0.25 + i * 0.17) ? 1 : 0.0001));
    beaconMat.color.copy(s === 4 ? new Color("#5fe0a0") : new Color("#3a4a42"));
    if (s === 4 && !ctx.still) beaconMat.color.multiplyScalar(0.75 + 0.25 * Math.sin(t * 3));
    // The lamp follows, a little behind.
    lamp.position.x = x;
    light.color.copy(s === 4 ? new Color(0xe9f2e4) : new Color(0xffe2b8));
  };
  apply(v, 0);
  // Framed on the bench and the wall, not the whole base, so the work reads at a column's width.
  const fit = new Box3(new Vector3(-1.9, 0, -1.15), new Vector3(1.95, 2.15, 0.45));
  return {
    root,
    ...base(ctx, fit, new Vector3(0, 1.0, -0.3), 0.55),
    cue(name, value) {
      if (name !== "step") return;
      target = Math.min(4.999, Math.max(0, value));
      if (ctx.still) {
        v = target;
        apply(v, 0);
      }
    },
    update(t, dt) {
      if (ctx.still) return;
      v += (target - v) * Math.min(1, dt * 3);
      apply(v, t);
    },
  };
}
