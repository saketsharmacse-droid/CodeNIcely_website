/**
 * The founders' recurring appearances: small purpose-built scenes, one per
 * page, that each give Meghal or Ujjwal (or both) a role tied to the section
 * they sit in. Every scene reuses the same two figures (founders.ts, one GLB
 * each, cached by the loader) and the same behaviour: their eyes and head
 * follow the visitor's pointer, a single gesture plays when the scene is first
 * seen, then a quiet working idle. Under reduced motion each holds its settled
 * pose. Props are Poly Haven models (CC0, see /CREDITS.md) or modelled here.
 *
 *   space       Our Space, "Come and meet us": both on the office's wooden
 *               amphitheatre steps, in front of its striped wall; a wave.
 *   careers     Careers, open roles: a team workbench, Ujjwal standing at it,
 *               waving the visitor in.
 *   stack       Services, stack and tools: a rack whose five modules are the
 *               stack's five layers; Ujjwal slides one home.
 *   manifesto   Manifesto, the close: Meghal at a small table, signing the page.
 *   leaders     About, leadership: both standing on a low oak plinth; Meghal
 *               explains, Ujjwal nods.
 *   whiteboard  Non-tech founders: Meghal turning a sketch into screens on a
 *               whiteboard, glancing back at the visitor.
 */
import {
  Box3,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  SRGBColorSpace,
  SphereGeometry,
  Vector3,
} from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit, ground, std } from "./stageRuntime";
import { weave, woodGrain } from "./materials";
import { loadFounders, placeChair, seat, seatOnChair, viewerPoint, type Founder } from "./founders";

/** Figure scale (cm in the GLB to metres here), and the hip-to-sole drop when standing. */
const SCALE = 0.0105;
const LEG = 0.77;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

function solid(w: number, h: number, d: number, mat: MeshStandardMaterial, x: number, y: number, z: number, parent: Object3D) {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) draw(g);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Straightens the legs and lets the arms hang, then puts the soles on the floor at (x, floor, z). */
function stand(f: Founder, x: number, floor: number, z: number, yaw: number) {
  for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) f.pose(j, 0, 0, 0);
  f.pose("shoulderL", 0.05, 0, 0.1);
  f.pose("shoulderR", 0.05, 0, -0.1);
  f.pose("elbowL", -0.18);
  f.pose("elbowR", -0.18);
  f.root.position.set(x, floor + LEG, z);
  f.root.rotation.y = yaw;
}

/** Seated on a step or bench at `top`, the soles on the surface at `floor` below, hands on the knees. */
function sit(f: Founder, x: number, top: number, z: number, yaw: number, floor: number) {
  f.pose("shoulderL", -0.55, 0, -0.12);
  f.pose("shoulderR", -0.55, 0, 0.12);
  f.pose("elbowL", -0.75);
  f.pose("elbowR", -0.75);
  seat(f, x, top, z, yaw, floor);
}

/** A small object held in a figure's right hand (a pen, a marker). */
function inHand(f: Founder, obj: Object3D) {
  const wr = f.root.getObjectByName("wristR");
  if (!wr) return;
  obj.scale.setScalar(1 / SCALE);
  obj.position.set(0, -7.5, 2.2);
  wr.add(obj);
}

/** An arm pose: shoulder x (raise forward), shoulder z (out/in), elbow x (bend), wrist x. */
type Arm = [number, number, number, number];
const STAND_L: Arm = [0.05, 0.1, -0.18, 0];
const STAND_R: Arm = [0.05, -0.1, -0.18, 0];
const mixArm = (a: Arm, b: Arm, k: number): Arm => a.map((v, i) => v + (b[i] - v) * clamp(k)) as Arm;
/** Sets both arms' resting pose (call before update(), which adds gestures and typing on top). */
function arms(f: Founder, L: Arm, R: Arm) {
  f.pose("shoulderL", L[0], 0, L[1]);
  f.pose("elbowL", L[2]);
  f.pose("wristL", L[3]);
  f.pose("shoulderR", R[0], 0, R[1]);
  f.pose("elbowR", R[2]);
  f.pose("wristR", R[3]);
}
/** Eases an angle towards another the short way round. */
const turnTo = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * clamp(k);

/**
 * A laptop modelled here so its lid really opens: an aluminium base with a
 * keyboard and trackpad, a lid on a hinge at the back edge. lid.rotation.x:
 * 1.57 closed, about -0.28 open. The screen is an emissive canvas, off until lit.
 */
function hingedLaptop(drawScreen: (g: CanvasRenderingContext2D) => void) {
  const g = new Group();
  const alu = std({ color: 0xb9bcc1, roughness: 0.35, metalness: 0.85 });
  const W = 0.32;
  const D = 0.22;
  const base = new Mesh(new BoxGeometry(W, 0.016, D), alu);
  base.position.y = 0.008;
  const keys = new Mesh(new PlaneGeometry(W - 0.04, D * 0.42), std({ color: 0x23262b, roughness: 0.7 }));
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.0165, -0.025);
  const pad = new Mesh(new PlaneGeometry(0.1, 0.06), std({ color: 0xa9adb3, roughness: 0.3, metalness: 0.6 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.0166, 0.068);
  const lid = new Group();
  lid.position.set(0, 0.016, -D / 2);
  const panel = new Mesh(new BoxGeometry(W, D - 0.01, 0.007), alu);
  panel.position.set(0, (D - 0.01) / 2, -0.0035);
  const tex = canvasTex(512, 320, drawScreen);
  const screenMat = new MeshStandardMaterial({ color: 0x050607, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0, roughness: 0.25 });
  const screen = new Mesh(new PlaneGeometry(W - 0.03, D - 0.04), screenMat);
  screen.position.set(0, (D - 0.01) / 2, 0.0005);
  lid.add(panel, screen);
  lid.rotation.x = Math.PI / 2;
  g.add(base, keys, pad, lid);
  g.traverse((o) => {
    if ((o as Mesh).isMesh) (o as Mesh).castShadow = (o as Mesh).receiveShadow = true;
  });
  return { root: g, lid, screenMat };
}

type Frame = { yaw: number; pitch: number; dist: number; target: Vector3 };

/**
 * The shared behaviour: gaze on the visitor's pointer (or a point of work when
 * the pointer is idle), one greeting when the scene is first seen, a working
 * rhythm in between. `work(t)` returns where each figure looks while idle.
 */
function cast(
  ctx: StageContext,
  F: Frame,
  who: Founder[],
  o: {
    greet?: (t: number) => void;
    work?: (t: number, f: Founder, i: number) => Vector3 | null;
    /** A point of work that holds the gaze whatever the pointer does (while drawing, signing). */
    focus?: (t: number) => Vector3 | null;
    typing?: (t: number, i: number) => number;
  },
) {
  const eye = new Vector3();
  let greeted = false;
  return (t: number, dt: number, p: { nx: number; ny: number; active: number }) => {
    viewerPoint(F.target, F.yaw, F.pitch, F.dist, ctx.still ? 0 : p.nx * p.active, ctx.still ? 0 : p.ny * p.active, eye);
    if (!ctx.still && !greeted && t > 0.9) {
      greeted = true;
      o.greet?.(t);
    }
    const held = ctx.still ? null : (o.focus?.(t) ?? null);
    who.forEach((f, i) => {
      const idle = !ctx.still && p.active < 0.3 && t > 4;
      const w = held ?? (idle ? o.work?.(t, f, i) : null);
      f.update(t, dt, w ?? eye, o.typing ? o.typing(t, i) : 0);
    });
  };
}

function frameFrom(F: Frame, box: Box3, margin = 0.92) {
  return { target: F.target.clone(), radius: 2, yaw: F.yaw, pitch: F.pitch, fov: 28, orbit: 0.18, margin, fit: box };
}

// ------------------------------------------------------------------ Our Space

export async function buildSpace(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { meghal, ujjwal } = await loadFounders(ctx, SCALE);
  const TIER = { h: 0.42, d: 0.55, w: 2.2, n: 3 };
  // Birch-faced plywood with the grain running along each riser, the laminations
  // showing on the cut nosing, and a looped office carpet on the treads.
  const grain = woodGrain(8);
  grain.center.set(0.5, 0.5);
  grain.rotation = Math.PI / 2;
  grain.repeat.set(1.2, 3.5);
  const plywood = std({ color: 0xd9b88a, map: grain, bumpMap: grain, bumpScale: 0.35, roughness: 0.66 });
  const plies = canvasTex(8, 64, (g) => {
    for (let y = 0; y < 64; y += 4) {
      g.fillStyle = (y / 4) % 2 ? "#c49b68" : "#e2c495";
      g.fillRect(0, y, 8, 4);
    }
  });
  const plyEdge = std({ color: 0xffffff, map: plies, roughness: 0.75 });
  const pile = weave(12);
  pile.repeat.set(22, 6);
  const carpet = std({ color: 0x7d8189, map: pile, bumpMap: pile, bumpScale: 1.2, roughness: 1 });
  // The steps: plywood risers, carpeted treads, as in the office photographs.
  for (let i = 0; i < TIER.n; i++) {
    const top = (i + 1) * TIER.h;
    const z1 = -i * TIER.d;
    solid(TIER.w, top - 0.025, TIER.d, plywood, 0, 0, z1 - TIER.d / 2, root);
    solid(TIER.w, 0.025, TIER.d, carpet, 0, top - 0.025, z1 - TIER.d / 2, root);
    solid(TIER.w + 0.01, 0.03, 0.02, plyEdge, 0, top - 0.04, z1 - 0.01, root);
  }
  // The striped wall behind, blue and white as in the photographs.
  const stripes = canvasTex(64, 512, (g) => {
    const bands = ["#e7eaee", "#2e3f8f", "#e7eaee", "#2e3f8f", "#e7eaee", "#2e3f8f", "#e7eaee"];
    const hs = [70, 64, 70, 64, 70, 64, 110];
    let y = 0;
    bands.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, y, 64, hs[i]);
      y += hs[i];
    });
  });
  const wallZ = -TIER.n * TIER.d - 0.06;
  const wall = new Mesh(new BoxGeometry(TIER.w + 0.5, 2.6, 0.1), std({ map: stripes, roughness: 0.9 }));
  wall.position.set(0, 1.3, wallZ - 0.05);
  wall.receiveShadow = true;
  root.add(wall);
  // The pendant lamp, teal, with its warm light.
  const shade = new Mesh(new CylinderGeometry(0.06, 0.24, 0.2, 32, 1, true), std({ color: 0x2f8a86, roughness: 0.45, metalness: 0.2, side: 2 }));
  shade.position.set(0.72, 2.35, -0.55);
  const cord = new Mesh(new CylinderGeometry(0.006, 0.006, 0.6, 6), std({ color: 0x222222 }));
  cord.position.set(0.72, 2.75, -0.55);
  const bulb = new Mesh(new SphereGeometry(0.05, 16, 10), new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a8, emissiveIntensity: 2 }));
  bulb.position.set(0.72, 2.26, -0.55);
  const lamp = new PointLight(0xffd2a0, 3.2, 5, 1.6);
  lamp.position.set(0.72, 2.18, -0.55);
  lamp.castShadow = ctx.tier === 2;
  lamp.shadow.mapSize.set(512, 512);
  lamp.shadow.bias = -0.003;
  root.add(shade, cord, bulb, lamp);

  // Meghal on the second tier, Ujjwal on the first, turned a little towards each other.
  sit(meghal, -0.22, 2 * TIER.h, -TIER.d - 0.3, 0.2, TIER.h);
  sit(ujjwal, 0.5, TIER.h, -0.3, -0.24, 0);
  root.add(meghal.root, ujjwal.root);

  // Ujjwal's phone, face down in his hand at first.
  const phone = new Group();
  const body = new Mesh(new BoxGeometry(0.075, 0.15, 0.009), std({ color: 0x1b1d22, roughness: 0.35, metalness: 0.6 }));
  const screenMat = new MeshStandardMaterial({ color: 0x050607, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.2 });
  screenMat.emissiveMap = canvasTex(128, 256, (g) => {
    g.fillStyle = "#f6f3ee";
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = "#d5492b";
    g.fillRect(10, 18, 108, 22);
    g.fillStyle = "#2e3f8f";
    g.fillRect(10, 52, 108, 70);
    g.fillStyle = "#c9c2b4";
    for (let r = 0; r < 5; r++) g.fillRect(10, 134 + r * 22, 108 - (r % 2) * 30, 10);
  });
  const screen = new Mesh(new PlaneGeometry(0.067, 0.14), screenMat);
  screen.position.z = 0.0047;
  phone.add(body, screen);
  phone.rotation.set(-1.1, Math.PI, 0.5);
  inHand(ujjwal, phone);
  phone.position.set(0, -9, 3);

  // The story, with the scroll: a conversation on the steps; Ujjwal brings
  // out his phone and turns it to Meghal, who leans down to look; they
  // agree on what they see, and as the page moves on they look up together.
  const F: Frame = { yaw: 0.3, pitch: 0.18, dist: 4.6, target: new Vector3(0, 1.05, -0.7) };
  const mChest = meghal.root.getObjectByName("chest");
  const uChest = ujjwal.root.getObjectByName("chest");
  const phoneAt = new Vector3();
  let show = ctx.still ? 0.8 : 0;
  let agreed = ctx.still;
  let up = ctx.still;
  let sharing = false;
  const step = cast(ctx, F, [meghal, ujjwal], {
    greet: () => {
      meghal.play("wave");
      window.setTimeout(() => ujjwal.play("nod"), 600);
    },
    focus: () => (sharing ? phoneAt : null),
    // between the visitor's moves they talk to each other
    work: (t, _f, i) => ((t % 12) > 6 ? (i === 0 ? ujjwal.root.getWorldPosition(new Vector3()).setY(1.05) : meghal.root.getWorldPosition(new Vector3()).setY(1.45)) : null),
  });
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.4,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-1.15, 0.1, -1.7), new Vector3(1.15, 2.15, 0.1)), 0.96),
    key: { dir: new Vector3(0.45, 0.8, 0.7), intensity: 1.5, color: 0xfff0dc, box: 4 },
    hemi: { sky: 0xdfe6f0, ground: 0x3a332c, intensity: 0.45 },
    ground: { y: 0, size: 8, opacity: 0.45 },
    tap: (nx) => (nx < 0 ? meghal : ujjwal).play("nod"),
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      // up into view, out comes the phone; past the middle, it goes down again
      const want = ctx.still ? 0.8 : smooth((through - 0.28) / 0.14) * (1 - smooth((through - 0.62) / 0.12));
      if (!ctx.still) show += (want - show) * Math.min(1, dt * 2);
      sharing = show > 0.6;
      if (!agreed && show > 0.95) {
        agreed = true;
        meghal.play("nod");
        window.setTimeout(() => ujjwal.play("nod"), 900);
      }
      if (!ctx.still && show < 0.1) agreed = false;
      if (!up && through > 0.7) {
        up = true;
        meghal.play("wave");
      }
      if (!ctx.still && through < 0.5) up = false;
      // his right hand comes up and out, the screen turned to Meghal
      const k = smooth(show);
      // (turned back over his right shoulder, the phone up at the height of Meghal's knees)
      ujjwal.pose("shoulderR", -0.55 - 0.25 * k, 0, 0.12 - 1.0 * k);
      ujjwal.pose("elbowR", -0.75 - 0.6 * k);
      ujjwal.pose("wristR", -0.3 * k);
      screenMat.emissiveIntensity = 0.9 * clamp((show - 0.3) / 0.3);
      phone.getWorldPosition(phoneAt);
      step(t, dt, p);
      // Meghal leans down to the screen
      if (mChest) mChest.rotation.x = meghal.restOf("chest").x + 0.3 * k;
      if (uChest) uChest.rotation.y += -0.55 * k;
    },
  };
}

// ------------------------------------------------------------------ Careers

export async function buildCareers(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [founders, tableA, laptop, chair, plant, notepads] = await Promise.all([
    loadFounders(ctx, SCALE),
    ctx.model("small_wooden_table_01"),
    ctx.model("classic_laptop"),
    ctx.model("plastic_monobloc_chair_01"),
    ctx.model("potted_plant_04"),
    ctx.model("office_notepads"),
  ]);
  const { ujjwal } = founders;
  // Two tables pushed together into one bench.
  tableA.scale.multiply(new Vector3(1.2, 1.4, 1.25));
  ground(tableA);
  const tableB = tableA.clone(true);
  const tb = new Box3().setFromObject(tableA);
  const tw = tb.max.x - tb.min.x;
  const top = tb.max.y;
  tableA.position.set(-tw / 2 - 0.12, 0, -0.35);
  tableB.position.set(tw / 2 - 0.12, 0, -0.35);
  root.add(tableA, tableB);
  // Laptops open at three places, chairs pulled up on the far side, facing
  // the bench, their seats' front edges just under its top.
  const benchEdge = -0.35 - (tb.max.z - tb.min.z) / 2;
  fit(laptop, 0.34);
  // Two places are set; the third (his) is a chair pulled out and a closed laptop.
  const spots = [-0.75, 0.0];
  spots.forEach((x, i) => {
    const l = i === 0 ? laptop : laptop.clone(true);
    l.position.set(x, top, -0.45);
    l.rotation.y = Math.PI + (i - 1) * 0.12;
    root.add(l);
    const c = i === 0 ? chair : chair.clone(true);
    placeChair(c, x, 0, benchEdge - 0.17, (i - 1) * -0.1);
    root.add(c);
  });
  const myChair = chair.clone(true);
  root.add(myChair);
  fit(notepads, 0.28);
  notepads.position.set(0.35, top, -0.15);
  root.add(notepads);
  fit(plant, 0.9);
  plant.position.set(-1.45, 0, -1.2);
  root.add(plant);
  // The task board on the back wall: columns of cards.
  const board = canvasTex(512, 320, (g) => {
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#cfc8bb";
    g.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(i * 128, 16);
      g.lineTo(i * 128, 304);
      g.stroke();
    }
    const cols = ["#f2c14e", "#8fc1e3", "#f29e7d", "#a6d49f"];
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let c = 0; c < 4; c++) {
      const n = [5, 3, 2, 4][c];
      for (let k = 0; k < n; k++) {
        g.fillStyle = cols[(c + k) % 4];
        g.fillRect(c * 128 + 16 + rnd() * 6, 28 + k * 54, 92, 42);
        g.fillStyle = "rgba(40,36,30,0.55)";
        g.fillRect(c * 128 + 24 + rnd() * 6, 40 + k * 54, 60, 4);
        g.fillRect(c * 128 + 24 + rnd() * 6, 50 + k * 54, 40, 4);
      }
    }
  });
  const wall = std({ color: 0xece5d8, roughness: 0.95 });
  solid(3.0, 2.4, 0.1, wall, 0, 0, -1.65, root);
  const boardMesh = new Mesh(new PlaneGeometry(1.6, 1.0), std({ map: board, roughness: 0.9 }));
  boardMesh.position.set(0.2, 1.45, -1.59);
  root.add(boardMesh);
  solid(1.66, 0.04, 0.04, std({ color: 0x8a8f96, roughness: 0.5, metalness: 0.6 }), 0.2, 0.93, -1.58, root);

  // His place: a laptop that really opens, its screen towards his chair.
  const mine = hingedLaptop((g) => {
    g.fillStyle = "#f5f3ee";
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#1d2a5a";
    g.fillRect(0, 0, 512, 34);
    const cols = ["#f2c14e", "#8fc1e3", "#f29e7d", "#a6d49f"];
    for (let c = 0; c < 4; c++) {
      g.fillStyle = "#e4dfd4";
      g.fillRect(16 + c * 124, 50, 112, 254);
      for (let k = 0; k < [4, 3, 2, 3][c]; k++) {
        g.fillStyle = cols[(c + k) % 4];
        g.fillRect(24 + c * 124, 60 + k * 58, 96, 46);
      }
    }
  });
  const MY_X = 0.62;
  mine.root.position.set(MY_X, top, -0.47);
  mine.root.rotation.y = Math.PI;
  root.add(mine.root);
  const screenAt = new Vector3(MY_X, top + 0.12, -0.36);

  // Where he ends up: seated at his place, the chair pushed in like the others.
  seatOnChair(ujjwal, myChair, MY_X, 0, benchEdge - 0.17 - 0.121, 0);
  const SEAT = ujjwal.root.position.clone();
  const CHAIR = myChair.position.clone();
  const HIP = ujjwal.restOf("hipL").x;
  const KNEE = ujjwal.restOf("kneeL").x;
  // The story: he walks in from the right behind the bench, turns to his
  // chair (pulled out), sits, draws it in, opens the laptop and works; when
  // the roles come up he looks up and waves the visitor over.
  const PULL = 0.3;
  const STAND_AT = new Vector3(MY_X, LEG, SEAT.z - PULL + 0.16);
  const ENTER = new Vector3(2.1, LEG, STAND_AT.z);
  const SIT_L: Arm = [-0.55, -0.12, -0.75, 0];
  const SIT_R: Arm = [-0.55, 0.12, -0.75, 0];
  const LID_L: Arm = [-1.35, -0.18, -0.25, 0.25];
  const LID_R: Arm = [-1.35, 0.18, -0.25, 0.25];
  const TYPE_L: Arm = [-1.0, -0.32, -0.55, 0];
  const TYPE_R: Arm = [-1.0, 0.32, -0.55, 0];
  let w = ctx.still ? 99 : -1; // seconds since he set off; -1 until the visitor scrolls to him
  let waved = false;
  let phase = 0;
  let lastX = ENTER.x;
  ujjwal.root.rotation.y = ctx.still ? 0 : -Math.PI / 2;
  root.add(ujjwal.root);
  const F: Frame = { yaw: -0.3, pitch: 0.2, dist: 4.4, target: new Vector3(0.1, 0.95, -0.5) };
  const eye = new Vector3();
  const look = new Vector3();
  const chest = ujjwal.root.getObjectByName("chest");
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.4,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-1.5, 0, -1.7), new Vector3(1.2, 2.3, 0.55)), 0.95),
    key: { dir: new Vector3(-0.5, 0.8, 0.6), intensity: 2.0, color: 0xfff1de, box: 4 },
    hemi: { sky: 0xeef1f4, ground: 0x6a5e50, intensity: 0.55 },
    ground: { y: 0, size: 8, opacity: 0.22 },
    tap: () => ujjwal.play("nod"),
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      if (w < 0 && through > 0.08) w = 0;
      if (w >= 0 && w < 99) w += dt;
      // beats: walk 0-2.2 s, turn 2.2-2.7, sit 2.7-3.5, draw the chair in 3.5-4.1, lid 4.2-5.0, then work
      const walkK = w < 0 ? 0 : smooth(w / 2.2);
      const turnK = smooth((w - 2.1) / 0.6);
      const sitK = smooth((w - 2.7) / 0.8);
      const pushK = smooth((w - 3.5) / 0.6);
      const lidK = smooth((w - 4.2) / 0.8);
      const typeK = smooth((w - 4.9) / 0.5);
      // waves once, as the roles come into view, then goes back to work
      if (!waved && w > 5.2 && through > 0.42) {
        waved = true;
        ujjwal.play("wave");
      }
      // root: along the bench, then down into the chair, then in with it
      const x = ENTER.x + (STAND_AT.x - ENTER.x) * walkK;
      phase += (Math.abs(x - lastX) / 0.3) * Math.PI;
      lastX = x;
      const chairZ = CHAIR.z - PULL * (1 - pushK);
      myChair.position.set(CHAIR.x, CHAIR.y, chairZ);
      const z = STAND_AT.z + (SEAT.z - PULL - STAND_AT.z) * sitK + PULL * pushK;
      const y = LEG + (SEAT.y - LEG) * sitK;
      ujjwal.root.rotation.y = -Math.PI / 2 + (Math.PI / 2) * turnK;
      for (const side of ["L", "R"]) {
        ujjwal.pose("hip" + side, HIP * sitK);
        ujjwal.pose("knee" + side, KNEE * sitK);
      }
      // arms: hanging while he walks, on his knees as he sits, at the lid, then the keys
      let L = mixArm(STAND_L, SIT_L, sitK);
      let R = mixArm(STAND_R, SIT_R, sitK);
      const atLid = lidK > 0 ? smooth((w - 4.0) / 0.3) * (1 - typeK) : 0;
      L = mixArm(mixArm(L, LID_L, atLid), TYPE_L, typeK);
      R = mixArm(mixArm(R, LID_R, atLid), TYPE_R, typeK);
      arms(ujjwal, L, R);
      mine.lid.rotation.x = Math.PI / 2 - lidK * (Math.PI / 2 + 0.3);
      mine.screenMat.emissiveIntensity = 0.85 * smooth((w - 4.7) / 0.5);
      // gaze: ahead while walking, down at the chair, at the screen, at the visitor while waving
      viewerPoint(F.target, F.yaw, F.pitch, F.dist, ctx.still ? 0 : p.nx * p.active, ctx.still ? 0 : p.ny * p.active, eye);
      const waving = waved && ujjwal.busy;
      if (ctx.still) look.copy(eye);
      else if (w < 0) look.copy(eye);
      else if (w < 2.2) look.set(x - 1.5, 1.35, z + 0.3);
      else if (w < 3.6) look.set(MY_X, 0.5, SEAT.z);
      else if (waving) look.copy(eye);
      else look.copy(screenAt);
      ujjwal.update(t, dt, look, typeK > 0.9 && !waving ? 1 : 0);
      // he bends forward to sit, and leans in a little to type
      if (chest) chest.rotation.x = ujjwal.restOf("chest").x + Math.sin(sitK * Math.PI) * 0.32 + typeK * 0.08;
      const striding = !ctx.still && w > 0 && w < 2.3 ? Math.min(1, w * 3, (2.3 - w) * 3) : 0;
      const rise = ujjwal.walk(phase, striding * (1 - sitK));
      ujjwal.root.position.set(x, y + rise, z);
    },
  };
}

// ------------------------------------------------------------------ Services: the stack rack

export const STACK_LAYERS = ["Frontend", "Backend", "AI / ML", "Infrastructure", "Integrations"];

export async function buildStack(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { ujjwal } = await loadFounders(ctx, SCALE);
  const steel = std({ color: 0x2c2f35, roughness: 0.45, metalness: 0.7 });
  // The rack: four posts and a top; five module bays.
  const R = { w: 0.7, d: 0.62, h: 1.75, x: -0.35, z: -0.55 };
  for (const [dx, dz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    solid(0.045, R.h, 0.045, steel, R.x + (dx * R.w) / 2, 0, R.z + (dz * R.d) / 2, root);
  solid(R.w + 0.06, 0.05, R.d + 0.06, steel, R.x, R.h, R.z, root);
  solid(R.w + 0.06, 0.08, R.d + 0.06, steel, R.x, 0, R.z, root);
  // One module per layer of the stack, each in the colour the page uses for it.
  const tints = [0xe8e2d6, 0xd9d2c4, 0xd5492b, 0xc9c2b4, 0xe2dccf];
  const modules: Group[] = [];
  const ledMats: MeshStandardMaterial[] = [];
  const faceMats: MeshStandardMaterial[] = [];
  STACK_LAYERS.forEach((_, i) => {
    const g = new Group();
    const body = new Mesh(new BoxGeometry(R.w - 0.04, 0.22, R.d - 0.02), std({ color: tints[i], roughness: 0.55, metalness: 0.15 }));
    body.castShadow = body.receiveShadow = true;
    const faceMat = std({ color: 0x1f2226, roughness: 0.4, metalness: 0.5 });
    faceMat.emissive.set(i === 2 ? 0xff6a3d : 0x5be38b);
    faceMat.emissiveIntensity = 0;
    faceMats.push(faceMat);
    const face = new Mesh(new BoxGeometry(R.w - 0.02, 0.24, 0.02), faceMat);
    face.position.z = (R.d - 0.02) / 2;
    const led = new MeshStandardMaterial({ color: 0x0b0c0d, emissive: i === 2 ? 0xff6a3d : 0x5be38b, emissiveIntensity: 0 });
    ledMats.push(led);
    for (let k = 0; k < 4; k++) {
      const l = new Mesh(new BoxGeometry(0.035, 0.02, 0.01), led);
      l.position.set(-0.24 + k * 0.05, 0.05, (R.d - 0.02) / 2 + 0.012);
      g.add(l);
    }
    const handle = new Mesh(new BoxGeometry(0.16, 0.03, 0.03), std({ color: 0x9aa0a6, roughness: 0.3, metalness: 0.9 }));
    handle.position.set(0.18, -0.03, (R.d - 0.02) / 2 + 0.025);
    g.add(body, face, handle);
    g.position.set(R.x, 0.2 + i * 0.3 + 0.11, R.z);
    root.add(g);
    modules.push(g);
  });
  // The layer he is sliding home starts out of the rack.
  const SLIDE = 2;
  const out = 0.34;
  modules[SLIDE].position.z += ctx.still ? 0 : out;

  stand(ujjwal, 0.42, 0, -0.05, -0.75);
  // right hand at the module's handle
  ujjwal.pose("shoulderR", -1.15, 0, 0.25);
  ujjwal.pose("elbowR", -0.35);
  root.add(ujjwal.root);

  const F: Frame = { yaw: 0.42, pitch: 0.16, dist: 4.0, target: new Vector3(0, 0.95, -0.4) };
  const moduleAt = new Vector3(R.x, 0.2 + SLIDE * 0.3 + 0.11, R.z + 0.3);
  // After the push, the visitor's scroll brings the stack up layer by layer,
  // bottom to top: he checks each one as its lights come on, and when the
  // last is up he turns to the visitor and nods.
  // (his eyes go partway to the layer, so his face stays to the room)
  const ahead = viewerPoint(F.target, F.yaw, F.pitch, F.dist, 0, 0);
  const layerAt = (i: number) => new Vector3(R.x, 0.2 + i * 0.3 + 0.11, R.z + R.d / 2).lerp(ahead, 0.4);
  let pointK = 0;
  let pushT = -1;
  let up = ctx.still ? STACK_LAYERS.length : 0; // layers up, eased
  let done = ctx.still;
  let checking: Vector3 | null = null;
  // The page can point at a layer (its row in the stack list, on hover or
  // focus): that module eases a little out of the rack with its lights up,
  // and he looks across to it. One layer at a time; -1 lets go.
  let pick = -1;
  const pickK = STACK_LAYERS.map(() => 0);
  const step = cast(ctx, F, [ujjwal], {
    greet: (t) => (pushT = t + 0.6),
    focus: () => checking,
    work: (t) => ((t % 12) > 7 ? moduleAt.clone().lerp(ahead, 0.4) : null),
  });
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.45,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-0.9, 0, -1.0), new Vector3(1.0, 1.95, 0.4))),
    key: { dir: new Vector3(0.6, 0.8, 0.55), intensity: 2.0, color: 0xfff1de, box: 3 },
    hemi: { sky: 0xeef1f4, ground: 0x6a5e50, intensity: 0.55 },
    ground: { y: 0, size: 6, opacity: 0.22 },
    tap: () => ujjwal.play("nod"),
    cue: (name, value) => {
      if (name !== "layer") return;
      pick = value >= 0 && value < STACK_LAYERS.length ? Math.floor(value) : -1;
      if (ctx.still) pickK.forEach((_, i) => (pickK[i] = i === pick ? 1 : 0));
    },
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      // the module slides home and its own lights come on
      const k = ctx.still ? 1 : pushT < 0 ? 0 : smooth((t - pushT) / 1.4);
      if (!ctx.still) pickK.forEach((v, i) => (pickK[i] = v + ((i === pick ? 1 : 0) - v) * Math.min(1, dt * 6)));
      modules.forEach((m, i) => (m.position.z = R.z + (i === SLIDE ? out * (1 - k) : 0) + 0.15 * pickK[i] * (i === SLIDE ? k : 1)));
      // the rest follow the scroll, bottom to top, once the push is done
      const want = k < 1 ? 0 : clamp((through - 0.26) / 0.34) * STACK_LAYERS.length;
      if (!ctx.still) up += (want - up) * Math.min(1, dt * 2.5);
      const lit = (i: number) => (i === SLIDE ? clamp((k - 0.9) * 10) : clamp(up - i));
      // the one pointed at lights fully; the others dim so it reads at a glance
      const anyK = Math.max(...pickK);
      ledMats.forEach((m, i) => (m.emissiveIntensity = (1.6 * Math.max(lit(i), pickK[i]) + 1.6 * pickK[i]) * (1 - 0.65 * anyK * (1 - pickK[i]))));
      faceMats.forEach((m, i) => (m.emissiveIntensity = 0.07 * pickK[i]));
      const next = Math.min(STACK_LAYERS.length - 1, Math.floor(up));
      const picked = !ctx.still && k >= 1 && pick >= 0;
      checking = picked ? layerAt(pick) : !ctx.still && k >= 1 && want > 0.05 && up < STACK_LAYERS.length - 0.05 ? layerAt(next) : null;
      if (!done && up > STACK_LAYERS.length - 0.05) {
        done = true;
        ujjwal.play("nod");
      }
      // his hand follows the handle in; then rests, or points out each layer as it comes up
      pointK += ((checking ? 1 : 0) - pointK) * Math.min(1, dt * 3);
      const aim = picked ? -0.9 - (pick - 2) * 0.3 : -0.9 - (Math.min(4, Math.max(0, up - 0.5)) - 2) * 0.18;
      const handle = k < 1 ? 1 : 0;
      const rest = smooth(ctx.still ? 1 : (t - pushT - 1.4) / 0.8);
      const base = -0.9 + 0.95 * rest;
      const sx = handle ? -1.15 + 0.25 * k : base + (aim - base) * pointK;
      const sz = handle ? 0.25 * (1 - k) - 0.1 * k : -0.1;
      ujjwal.pose("shoulderR", pushT < 0 && !ctx.still ? -1.15 : sx, 0, pushT < 0 && !ctx.still ? 0.25 : sz);
      ujjwal.pose("elbowR", -0.35 + (-0.18 + 0.35) * rest * (1 - pointK) - 0.1 * pointK);
      step(t, dt, p);
    },
  };
}

// ------------------------------------------------------------------ Manifesto: signing

export async function buildManifesto(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [founders, table, chair] = await Promise.all([loadFounders(ctx, SCALE), ctx.model("small_wooden_table_01"), ctx.model("plastic_monobloc_chair_01")]);
  const { meghal } = founders;
  table.scale.multiply(new Vector3(0.9, 1.4, 1.0));
  ground(table);
  table.position.set(0, 0, -0.2);
  root.add(table);
  const tbox = new Box3().setFromObject(table);
  const top = tbox.max.y;
  // The page: ruled lines and the closing line's place for a signature.
  let signed = 0;
  const pageCanvas = document.createElement("canvas");
  pageCanvas.width = 360;
  pageCanvas.height = 480;
  const pg = pageCanvas.getContext("2d");
  const pageTex = new CanvasTexture(pageCanvas);
  pageTex.colorSpace = SRGBColorSpace;
  const drawPage = (k: number) => {
    if (!pg) return;
    pg.fillStyle = "#f6f2e9";
    pg.fillRect(0, 0, 360, 480);
    pg.fillStyle = "rgba(40,34,28,0.5)";
    for (let i = 0; i < 12; i++) pg.fillRect(36, 50 + i * 26, 288 - (i % 3) * 30 - (i === 11 ? 120 : 0), 5);
    pg.strokeStyle = "rgba(40,34,28,0.35)";
    pg.lineWidth = 2;
    pg.beginPath();
    pg.moveTo(36, 420);
    pg.lineTo(220, 420);
    pg.stroke();
    // the signature: a looping stroke written left to right as k runs 0..1
    pg.strokeStyle = "#1d2a5a";
    pg.lineWidth = 3;
    pg.beginPath();
    const n = Math.floor(k * 80);
    for (let i = 0; i <= n; i++) {
      const u = i / 80;
      const x = 44 + u * 170;
      const y = 405 - Math.sin(u * 22) * 12 * (1 - u * 0.4) - Math.sin(u * 7) * 5;
      if (i === 0) pg.moveTo(x, y);
      else pg.lineTo(x, y);
    }
    pg.stroke();
    pageTex.needsUpdate = true;
  };
  drawPage(ctx.still ? 1 : 0);
  const page = new Mesh(new PlaneGeometry(0.21, 0.28), std({ map: pageTex, roughness: 0.9 }));
  page.rotation.x = -Math.PI / 2;
  page.rotation.z = 0.12;
  page.position.set(0.06, top + 0.004, -0.12);
  page.receiveShadow = true;
  root.add(page);
  // A cup of tea by the page.
  const cup = new Mesh(new CylinderGeometry(0.04, 0.032, 0.08, 20), std({ color: 0xf1ede6, roughness: 0.4 }));
  cup.position.set(-0.24, top + 0.04, -0.06);
  cup.castShadow = true;
  root.add(cup);
  // The pen in his hand.
  const pen = new Mesh(new CylinderGeometry(0.0045, 0.003, 0.14, 10), std({ color: 0x15171c, roughness: 0.3, metalness: 0.6 }));
  pen.rotation.x = 1.1;
  inHand(meghal, pen);

  // In the chair at the table's far edge, facing it and the visitor: knees
  // under the top, the backrest at his back, soles on the floor.
  seatOnChair(meghal, chair, 0, 0, tbox.min.z + 0.12 - 0.45, 0);
  root.add(chair);
  // forearms on the table, the right hand at the page
  meghal.pose("shoulderL", -0.95, 0, -0.04);
  meghal.pose("shoulderR", -1.0, 0, 0.12);
  meghal.pose("elbowL", -0.55);
  meghal.pose("elbowR", -0.7);
  root.add(meghal.root);
  // A warm lamp over the table, the rest of the room dark (the page's close is on carbon).
  const light = new PointLight(0xffd2a0, 2.6, 3.5, 1.5);
  light.position.set(-0.5, 1.7, 0.2);
  light.castShadow = ctx.tier === 2;
  light.shadow.mapSize.set(512, 512);
  root.add(light);

  const F: Frame = { yaw: 0.16, pitch: 0.32, dist: 2.6, target: new Vector3(0, 0.95, -0.45) };
  const pageAt = page.getWorldPosition(new Vector3());
  // The story, paced by the visitor's scroll: he reads the page down, line by
  // line; signs it (never faster than a hand writes, and once signed it stays
  // signed); then lifts his hand from the page, sits back and looks up.
  const wristR = meghal.root.getObjectByName("wristR");
  const chest = meghal.root.getObjectByName("chest");
  const lineAt = new Vector3();
  const sigAt = new Vector3(pageAt.x - 0.02, pageAt.y, pageAt.z + 0.1);
  let read = 0;
  let wrote = ctx.still ? 1 : 0;
  let lifted = ctx.still ? 1 : 0;
  let looked = ctx.still;
  let focusAt: Vector3 | null = null;
  const step = cast(ctx, F, [meghal], {
    focus: () => focusAt,
    work: (t) => (wrote < 1 && (t % 13) > 8 ? pageAt : null),
  });
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.25,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-0.5, 0.25, -1.05), new Vector3(0.5, 1.42, 0.1)), 0.96),
    key: { dir: new Vector3(-0.5, 0.9, 0.5), intensity: 0.9, color: 0xffe2c0, box: 3 },
    hemi: { sky: 0xd6dbe4, ground: 0x2a241f, intensity: 0.35 },
    ground: { y: 0, size: 6, opacity: 0.5 },
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      let writing = false;
      if (!ctx.still) {
        read += (smooth((through - 0.18) / 0.24) - read) * Math.min(1, dt * 1.5);
        // the signature: follows the scroll, at a hand's pace, and only forwards
        const want = smooth((through - 0.42) / 0.12);
        if (want > wrote) {
          wrote = Math.min(want, wrote + dt / 2.4);
          writing = true;
        }
        if (wrote > signed + 0.004) {
          signed = wrote;
          drawPage(wrote);
        }
        if (wrote >= 1) lifted = Math.min(1, lifted + dt / 0.9);
      }
      // where he looks: down the lines while reading, at the pen while signing, then up
      if (ctx.still || lifted > 0.3) focusAt = null;
      else if (wrote > 0) focusAt = sigAt;
      else if (read > 0.02 && read < 0.98) focusAt = lineAt.set(pageAt.x + 0.02, pageAt.y, pageAt.z - 0.12 + read * 0.2);
      else focusAt = null;
      if (!looked && lifted >= 1) {
        looked = true;
        window.setTimeout(() => meghal.play("nod"), 350);
      }
      // the hand comes off the page as he sits back
      const l = smooth(lifted);
      meghal.pose("shoulderR", -1.0 + 0.3 * l, 0, 0.12 - 0.1 * l);
      meghal.pose("elbowR", -0.7 - 0.25 * l);
      step(t, dt, p);
      // the pen writes: small loops at the wrist
      if (wristR && writing) {
        wristR.rotation.z = Math.sin(t * 22) * 0.12;
        wristR.rotation.x = Math.cos(t * 22) * 0.08;
      }
      // leaning in to read and sign, back once it is done
      if (chest) chest.rotation.x = meghal.restOf("chest").x + 0.1 * Math.max(read, wrote > 0 ? 1 : 0) * (1 - l) - 0.05 * l;
    },
  };
}

// ------------------------------------------------------------------ About: leadership

export async function buildLeaders(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [{ meghal, ujjwal }, oak] = await Promise.all([loadFounders(ctx, SCALE), ctx.texture("/3d/tex/oak-veneer.webp", true).catch(() => null)]);
  if (oak) oak.repeat.set(2, 2);
  const plinth = new Mesh(new CylinderGeometry(0.85, 0.9, 0.12, 64), std({ map: oak ?? undefined, color: oak ? 0xffffff : 0xb98b5a, roughness: 0.6 }));
  plinth.position.y = 0.06;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);
  // close together, each turned half towards the other, as in their photographs
  stand(meghal, -0.36, 0.12, 0.05, 0.42);
  stand(ujjwal, 0.38, 0.12, -0.05, -0.42);
  root.add(meghal.root, ujjwal.root);
  const F: Frame = { yaw: 0.1, pitch: 0.14, dist: 4.0, target: new Vector3(0, 1.05, 0) };
  // The story: the visitor arrives on a conversation (turned to each other,
  // Meghal explaining, Ujjwal agreeing); as the page moves on they turn,
  // open to the visitor and acknowledge them, each in his own way.
  const OPEN = { m: 0.42, u: -0.42 };
  const CLOSED = { m: 1.05, u: -1.0 };
  let turn = ctx.still ? 1 : 0;
  let acknowledged = ctx.still;
  let nextLine = 1.2;
  const eye = new Vector3();
  const mHead = new Vector3(-0.36, 1.47, 0.05);
  const uHead = new Vector3(0.38, 1.5, -0.05);
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.45,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-0.9, 0, -0.9), new Vector3(0.9, 1.95, 0.9)), 0.94),
    key: { dir: new Vector3(-0.5, 0.75, 0.7), intensity: 2.1, color: 0xfff1de, box: 3 },
    hemi: { sky: 0xeef1f4, ground: 0x6a5e50, intensity: 0.55 },
    ground: { y: 0, size: 6, opacity: 0.2 },
    tap: (nx) => (nx < 0 ? meghal : ujjwal).play(nx < 0 ? "explain" : "nod"),
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      if (!ctx.still) turn += (smooth((through - 0.3) / 0.22) - turn) * Math.min(1, dt * 2.2);
      meghal.root.rotation.y = CLOSED.m + (OPEN.m - CLOSED.m) * turn;
      ujjwal.root.rotation.y = CLOSED.u + (OPEN.u - CLOSED.u) * turn;
      // in conversation: a line from Meghal, Ujjwal's agreement a beat later
      if (!ctx.still && turn < 0.3 && t > nextLine) {
        nextLine = t + 6.5;
        meghal.play("explain");
        window.setTimeout(() => ujjwal.play("nod"), 1500);
      }
      // turned out: one acknowledgement each, not the same one
      if (!acknowledged && turn > 0.8) {
        acknowledged = true;
        meghal.play("nod");
        window.setTimeout(() => ujjwal.play("explain"), 500);
      }
      if (acknowledged && turn < 0.2) acknowledged = false;
      viewerPoint(F.target, F.yaw, F.pitch, F.dist, ctx.still ? 0 : p.nx * p.active, ctx.still ? 0 : p.ny * p.active, eye);
      const toEach = turn < 0.55 && !(p.active > 0.3 && turn > 0.3);
      meghal.update(t, dt, toEach ? uHead : eye, 0);
      ujjwal.update(t, dt, toEach ? mHead : eye, 0);
    },
  };
}

// ------------------------------------------------------------------ Non-tech founders: the whiteboard

export async function buildWhiteboard(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { meghal } = await loadFounders(ctx, SCALE);
  // The board on its stand.
  const B = { w: 1.5, h: 1.0, x: -0.25, y: 1.0, z: -0.75 };
  const frameMat = std({ color: 0xb9bcc0, roughness: 0.35, metalness: 0.7 });
  solid(B.w + 0.06, B.h + 0.06, 0.04, frameMat, B.x, B.y - 0.03, B.z - 0.03, root);
  for (const dx of [-1, 1]) {
    solid(0.04, B.y + 0.2, 0.04, frameMat, B.x + (dx * B.w) / 2, 0, B.z - 0.05, root);
    solid(0.04, 0.03, 0.6, frameMat, B.x + (dx * B.w) / 2, 0, B.z - 0.05, root);
  }
  solid(B.w * 0.9, 0.03, 0.08, frameMat, B.x, B.y - 0.04, B.z + 0.02, root);
  // The drawing: a rough sketch of a business on the left (boxes, arrows,
  // notes), becoming three app screens on the right as the page opens.
  const cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = 512;
  const g = cv.getContext("2d");
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  let drawn = -1;
  const draw = (k: number) => {
    if (!g) return;
    g.fillStyle = "#fbfbf8";
    g.fillRect(0, 0, 768, 512);
    g.lineCap = "round";
    g.lineJoin = "round";
    const seg = (a: number, b: number) => clamp((k - a) / (b - a));
    // left: the sketch (already on the board)
    g.strokeStyle = "#2a2a2e";
    g.lineWidth = 4;
    const box = (x: number, y: number, w: number, h: number) => g.strokeRect(x, y, w, h);
    box(40, 60, 120, 70);
    box(40, 200, 120, 70);
    box(40, 340, 120, 70);
    g.beginPath();
    g.moveTo(160, 95);
    g.lineTo(230, 235);
    g.moveTo(160, 235);
    g.lineTo(230, 235);
    g.moveTo(160, 375);
    g.lineTo(230, 235);
    g.stroke();
    g.beginPath();
    g.arc(260, 235, 30, 0, Math.PI * 2);
    g.stroke();
    // an arrow across, drawn first
    const a = seg(0, 0.2);
    if (a > 0) {
      g.strokeStyle = "#d5492b";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(310, 235);
      g.lineTo(310 + 90 * a, 235);
      if (a >= 1) {
        g.moveTo(400, 235);
        g.lineTo(385, 222);
        g.moveTo(400, 235);
        g.lineTo(385, 248);
      }
      g.stroke();
    }
    // right: three phone screens, each drawn in turn
    for (let i = 0; i < 3; i++) {
      const s = seg(0.2 + i * 0.26, 0.44 + i * 0.26);
      if (s <= 0) continue;
      const x = 430 + i * 112;
      const y = 120;
      g.strokeStyle = "#2a2a2e";
      g.lineWidth = 4;
      const per = 2 * (92 + 230);
      g.setLineDash([per * s, per]);
      g.strokeRect(x, y, 92, 230);
      g.setLineDash([]);
      if (s > 0.6) {
        g.fillStyle = "rgba(213,73,43,0.85)";
        g.fillRect(x + 12, y + 18, 68 * clamp((s - 0.6) / 0.4), 22);
        g.fillStyle = "rgba(42,42,46,0.6)";
        for (let r = 0; r < 4; r++) g.fillRect(x + 12, y + 60 + r * 34, 68 * clamp((s - 0.7) / 0.3) * (r % 2 ? 0.7 : 1), 10);
      }
    }
    tex.needsUpdate = true;
  };
  draw(ctx.still ? 1 : 0);
  const board = new Mesh(new PlaneGeometry(B.w, B.h), std({ map: tex, roughness: 0.35 }));
  board.position.set(B.x, B.y + B.h / 2 - 0.03, B.z);
  board.receiveShadow = true;
  root.add(board);
  // Meghal at the board's right end, marker in hand: side-on to the board
  // while he draws (his right hand towards it), then half turned to the visitor.
  const REST_YAW = -0.32;
  const DRAW_YAW = -1.45;
  stand(meghal, ctx.still ? 0.86 : 0.66, 0, ctx.still ? -0.12 : -0.46, REST_YAW);
  let turn = 0;
  const marker = new Mesh(new CylinderGeometry(0.009, 0.009, 0.12, 10), std({ color: 0xd5492b, roughness: 0.5 }));
  marker.rotation.x = 1.2;
  inHand(meghal, marker);
  root.add(meghal.root);
  const F: Frame = { yaw: 0.22, pitch: 0.14, dist: 4.2, target: new Vector3(0.15, 1.05, -0.5) };
  const boardAt = new Vector3(B.x + 0.45, B.y + 0.5, B.z);
  // The story, paced by the scroll: he draws the screens in (at a hand's
  // pace, never backwards); finished, he steps back to look at the whole
  // board, hand at his chin; then turns to the visitor and explains it.
  const HOME = new Vector3(0.66, LEG, -0.46);
  const BACK = new Vector3(0.86, LEG, -0.12);
  let k = ctx.still ? 1 : 0; // how much is drawn
  let doneAt = ctx.still ? -99 : -1;
  let phase = 0;
  let explained = ctx.still;
  let reviewing = false;
  const wholeAt = new Vector3(B.x, B.y + 0.5, B.z);
  const step = cast(ctx, F, [meghal], {
    focus: () => (reviewing ? wholeAt : k > 0 && k < 1 ? boardAt : null),
    work: (t) => ((t % 15) > 9 ? boardAt : null),
  });
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.45,
    exposure: 1.0,
    frame: frameFrom(F, new Box3(new Vector3(-1.15, 0, -1.0), new Vector3(1.25, 2.05, 0.3))),
    key: { dir: new Vector3(0.5, 0.8, 0.6), intensity: 2.0, color: 0xfff1de, box: 3 },
    hemi: { sky: 0xeef1f4, ground: 0x6a5e50, intensity: 0.55 },
    ground: { y: 0, size: 6, opacity: 0.22 },
    tap: () => {
      meghal.play("explain");
    },
    update: (t, dt, p, _scroll, _pin, through = 0.5) => {
      let drawing = false;
      if (!ctx.still && k < 1) {
        const want = smooth((through - 0.16) / 0.36);
        if (want > k) {
          k = Math.min(want, k + dt / 5);
          drawing = true;
        }
        if (k >= 1) doneAt = t;
      }
      if (Math.abs(k - drawn) > 0.004 || (k >= 1 && drawn < 1)) {
        drawn = k;
        draw(k);
      }
      // after the last screen: a step back (1 s), a look at the whole (2.4 s), then to the visitor
      const since = doneAt < 0 ? -1 : ctx.still ? 99 : t - doneAt;
      const backK = since < 0 ? 0 : smooth(since / 1.1);
      reviewing = since > 0.3 && since < 3.6;
      if (!explained && since > 3.6) {
        explained = true;
        meghal.play("explain");
      }
      // at the board between strokes too, so the arm does not drop each time the scroll pauses
      const atBoard = k > 0 && k < 1 && !ctx.still;
      turn += ((drawing || atBoard ? 1 : 0) - turn) * Math.min(1, dt * 3);
      const face = reviewing ? -0.95 : REST_YAW + (DRAW_YAW - REST_YAW) * smooth(turn);
      meghal.root.rotation.y = turnTo(meghal.root.rotation.y, face, ctx.still ? 1 : dt * 3);
      const up = turn * (drawing ? 1 : 0.85);
      meghal.pose("shoulderR", 0.05 - 1.75 * up, 0, -0.1 + 0.35 * up);
      meghal.pose("elbowR", -0.18 - 0.5 * up);
      // the left hand comes to his chin while he reviews
      const chin = reviewing ? 1 : 0;
      const c = smooth(clamp(Math.min(since - 0.5, 3.4 - since) / 0.5)) * chin;
      meghal.pose("shoulderL", 0.05 - 0.55 * c, 0, 0.1 - 0.25 * c);
      meghal.pose("elbowL", -0.18 - 1.95 * c);
      const before = meghal.root.position.clone();
      const pos = HOME.clone().lerp(BACK, backK);
      phase += (pos.distanceTo(before.setY(LEG)) / 0.3) * Math.PI;
      step(t, dt, p);
      const striding = !ctx.still && since > 0 && since < 1.15 ? Math.min(1, since * 4, (1.15 - since) * 4) : 0;
      const rise = meghal.walk(phase, striding);
      meghal.root.position.set(pos.x, LEG + rise, pos.z);
    },
  };
}
