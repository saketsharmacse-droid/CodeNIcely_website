/**
 * Founder Experience: the first desk. A corner of a small rented room: two
 * plastic chairs side by side at one small table, a laptop, a desk lamp and a
 * binder (all Poly Haven, CC0), and the two founders at it, Meghal at the
 * laptop and Ujjwal beside him (stylised figures, see founders.ts).
 *
 * A short story, told by time on arrival and then by scroll:
 *  1. night: the room is dark; Meghal reaches over and switches the arm lamp
 *     on, then taps the keys and the laptop's screen wakes; he works;
 *  2. Ujjwal slides a sketch across the table to him and explains it; Meghal
 *     reads it and nods (scroll 0.1-0.45, reversible);
 *  3. dawn comes through the window as the visitor scrolls on; Meghal reaches
 *     over and switches the lamp off (and on again if they scroll back).
 * They look up when the visitor arrives and follow the pointer (or a tap).
 * Reduced motion shows one composed moment: lamp on, screen lit, the sketch
 * between them, Ujjwal pointing at it.
 */
import { Box3, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, PointLight, SRGBColorSpace, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit, ground, std } from "./stageRuntime";
import { concrete } from "./materials";
import { Batch } from "./city/kit";
import { loadFounders, seatOnChair, viewerPoint } from "./founders";

const ROOM = { w: 3.2, d: 3.0, h: 2.5, t: 0.12 };
const WIN = { z0: -0.55, z1: 0.55, y0: 0.9, y1: 2.0 };
const TABLE_Z = -0.3;
/** How far the knees reach under the table from its edge, and the hip-to-knee reach of a seated figure (m). */
const KNEES_IN = 0.12;
const HIP_TO_KNEE = 0.45;
const MEGHAL_X = -0.13;
const UJJWAL_X = 0.47;
// Close on the two of them at the table: the room is the setting, their faces the subject.
const FRAME = { yaw: 0.52, pitch: 0.24, dist: 2.6 };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
/** A reach's arm weight over its life r (0..1): out, a short hold at the object, back. */
const reachW = (r: number) => (r <= 0 || r >= 1 ? 0 : r < 0.42 ? smooth(r / 0.42) : r < 0.6 ? 1 : 1 - smooth((r - 0.6) / 0.4));

/** The laptop's screen: an editor at night, the first product being written. */
function editorCanvas() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const g = c.getContext("2d")!;
  g.fillStyle = "#14171c";
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#1d2129";
  g.fillRect(0, 0, 112, 320);
  g.fillRect(0, 0, 512, 22);
  const cols = ["#7fb4ff", "#e3a76f", "#9fd99a", "#c9a0f2", "#d9dde4"];
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) {
    g.fillStyle = "#3b4250";
    g.fillRect(14, 36 + i * 26, 60 + rnd() * 26, 8);
  }
  for (let i = 0; i < 16; i++) {
    let x = 132 + (i % 5 === 0 ? 0 : 18 + (i % 3) * 18);
    for (let k = 0; k < 1 + Math.floor(rnd() * 4); k++) {
      const w = 18 + rnd() * 70;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      g.fillRect(x, 34 + i * 17, w, 7);
      x += w + 8;
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** The sketch Ujjwal brings over: a phone screen drawn in pencil, with notes. */
function sketchCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 362;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3efe6";
  g.fillRect(0, 0, 256, 362);
  g.strokeStyle = "#3a3632";
  g.lineWidth = 3;
  g.lineJoin = g.lineCap = "round";
  g.strokeRect(40, 40, 96, 190);
  g.strokeRect(52, 62, 72, 40);
  for (let i = 0; i < 4; i++) g.strokeRect(52, 116 + i * 24, 72, 14);
  g.beginPath();
  for (const y of [70, 140, 200]) {
    g.moveTo(150, y);
    g.lineTo(176, y);
    g.moveTo(186, y - 4);
    g.lineTo(226, y - 4);
    g.moveTo(186, y + 8);
    g.lineTo(212, y + 8);
  }
  g.moveTo(40, 270);
  g.lineTo(210, 270);
  g.moveTo(40, 294);
  g.lineTo(170, 294);
  g.stroke();
  g.strokeStyle = "#c2522c";
  g.beginPath();
  g.ellipse(88, 82, 46, 30, 0, 0, Math.PI * 2);
  g.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [table, chairA, laptop, lamp, binder, founders] = await Promise.all([
    ctx.model("small_wooden_table_01"),
    ctx.model("plastic_monobloc_chair_01"),
    ctx.model("classic_laptop"),
    ctx.model("desk_lamp_arm_01"),
    ctx.model("binder_notebook"),
    loadFounders(ctx, 0.0105),
  ]);

  // ---- the room: floor, a back wall, and a side wall with a window opening
  const floor = new Mesh(new PlaneGeometry(ROOM.w, ROOM.d), std({ map: concrete({ base: "#a9a29a", seed: 11, repeat: 2 }), roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);
  const wall = new Batch();
  const plaster = new Color("#e8e0d2");
  const x0 = -ROOM.w / 2;
  const z0 = -ROOM.d / 2;
  wall.box(x0 - ROOM.t, 0, z0 - ROOM.t, ROOM.w / 2, ROOM.h, z0, { color: plaster });
  // Side wall in four pieces round the window.
  const wx0 = x0 - ROOM.t;
  wall.box(wx0, 0, z0, x0, ROOM.h, WIN.z0, { color: plaster });
  wall.box(wx0, 0, WIN.z1, x0, ROOM.h, ROOM.d / 2, { color: plaster });
  wall.box(wx0, 0, WIN.z0, x0, WIN.y0, WIN.z1, { color: plaster });
  wall.box(wx0, WIN.y1, WIN.z0, x0, ROOM.h, WIN.z1, { color: plaster });
  // Sill, frame and a skirting line.
  const wood = new Color("#7a5a40");
  wall.box(x0, WIN.y0 - 0.03, WIN.z0 - 0.04, x0 + 0.08, WIN.y0, WIN.z1 + 0.04, { color: wood });
  wall.box(wx0 - 0.01, WIN.y0, -0.02, x0 + 0.01, WIN.y1, 0.02, { color: wood });
  wall.box(x0, 0, z0, ROOM.w / 2, 0.08, z0 + 0.015, { color: new Color("#cfc6b8") });
  wall.box(x0, 0, z0, x0 + 0.015, 0.08, ROOM.d / 2, { color: new Color("#cfc6b8") });
  const g = wall.geometry();
  g.deleteAttribute("aDelay");
  g.deleteAttribute("aBase");
  const walls = new Mesh(g, std({ vertexColors: true, roughness: 0.92 }));
  // A plinth under the room, so it reads as a model on the page.
  const plinth = new Mesh(new BoxGeometry(ROOM.w + ROOM.t + 0.08, 0.16, ROOM.d + ROOM.t + 0.08), std({ color: 0x2b2520, roughness: 0.8 }));
  plinth.position.set(-ROOM.t / 2, -0.081, -ROOM.t / 2);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);
  walls.castShadow = true;
  walls.receiveShadow = true;
  root.add(walls);
  // The sky in the window: night blue turning to dawn.
  const skyMat = new MeshStandardMaterial({ color: 0x000000, emissive: new Color("#1b2a4a"), roughness: 1 });
  const sky = new Mesh(new PlaneGeometry(WIN.z1 - WIN.z0, WIN.y1 - WIN.y0), skyMat);
  sky.rotation.y = Math.PI / 2;
  sky.position.set(wx0 - 0.02, (WIN.y0 + WIN.y1) / 2, 0);
  root.add(sky);

  // ---- the furniture, at its real size
  // The table is a low one; raise it to desk height.
  table.scale.multiply(new Vector3(1.3, 1.4, 1.25));
  ground(table);
  const tb = new Box3().setFromObject(table);
  const top = tb.max.y;
  // The founders sit on the far side, facing the room (and the visitor).
  table.position.set(0.15, 0, TABLE_Z);
  root.add(table);
  // Each in a chair pulled up to their edge of the table, chair and figure
  // facing the same way, knees under the top (seatOnChair sets the chair
  // under the figure, its backrest at the figure's back, the soles on the floor).
  const edge = TABLE_Z - (tb.max.z - tb.min.z) / 2;
  const hipZ = edge + KNEES_IN - HIP_TO_KNEE;
  const chairB = chairA.clone(true);
  const { meghal, ujjwal } = founders;
  seatOnChair(meghal, chairA, MEGHAL_X, 0, hipZ, 0.1);
  seatOnChair(ujjwal, chairB, UJJWAL_X, 0, hipZ + 0.03, -0.22);
  root.add(chairA, chairB);
  for (const f of [meghal, ujjwal]) {
    // forearms on the desk
    f.pose("shoulderL", -1.0, 0, -0.32);
    f.pose("shoulderR", -1.0, 0, 0.32);
    f.pose("elbowL", -0.55);
    f.pose("elbowR", -0.55);
    root.add(f.root);
  }
  fit(laptop, 0.34);
  laptop.position.set(MEGHAL_X + 0.03, top, TABLE_Z - 0.06);
  laptop.rotation.y = Math.PI + 0.1;
  root.add(laptop);
  fit(lamp, 0.62);
  lamp.position.set(-0.42, top, TABLE_Z + 0.24);
  lamp.rotation.y = -2.4;
  root.add(lamp);
  fit(binder, 0.3);
  binder.position.set(0.5, top, TABLE_Z - 0.02);
  binder.rotation.y = Math.PI - 0.35;
  root.add(binder);
  const laptopAt = new Box3().setFromObject(laptop).getCenter(new Vector3());
  const binderAt = new Box3().setFromObject(binder).getCenter(new Vector3());
  // The laptop's display surface wakes with an editor; the lamp's bulb material is switched with its light.
  const screenTex = editorCanvas();
  const screenMat = new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0, roughness: 0.3 });
  laptop.traverse((o) => {
    const m = o as Mesh;
    if (m.isMesh && m.name === "classic_laptop_screen") m.material = screenMat;
  });
  const bulbMats: MeshStandardMaterial[] = [];
  lamp.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const list = Array.isArray(m.material) ? m.material : [m.material];
    list.forEach((mt, i) => {
      if (mt.name !== "desk_lamp_arm_01_light") return;
      const own = (mt as MeshStandardMaterial).clone();
      bulbMats.push(own);
      if (Array.isArray(m.material)) m.material[i] = own;
      else m.material = own;
    });
  });
  const lampHead = new Box3().setFromObject(lamp);
  const lampAt = new Vector3(lampHead.min.x + 0.12, lampHead.max.y - 0.1, (lampHead.min.z + lampHead.max.z) / 2 + 0.05);
  // The sketch: on the table in front of Ujjwal, slid across to Meghal.
  const SHEET = { w: 0.21, d: 0.297 };
  const sheetEdge = new MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.9 });
  const sheet = new Mesh(new BoxGeometry(SHEET.w, 0.002, SHEET.d), [sheetEdge, sheetEdge, new MeshStandardMaterial({ map: sketchCanvas(), roughness: 0.9 }), sheetEdge, sheetEdge, sheetEdge]);
  sheet.castShadow = sheet.receiveShadow = true;
  const sheetFrom = new Vector3(UJJWAL_X + 0.02, top + 0.0012, edge + 0.17);
  const sheetTo = new Vector3(0.18, top + 0.0012, edge + 0.15);
  sheet.position.copy(sheetFrom);
  sheet.rotation.y = 0.25;
  root.add(sheet);

  // The lamp's light and the laptop's glow.
  const lb = new Box3().setFromObject(lamp);
  const bulb = new PointLight(0xffb36b, 0, 3.2, 1.6);
  bulb.position.set((lb.min.x + lb.max.x) / 2 + 0.05, lb.max.y - 0.06, (lb.min.z + lb.max.z) / 2 + 0.06);
  bulb.castShadow = ctx.tier === 2;
  bulb.shadow.mapSize.set(512, 512);
  bulb.shadow.bias = -0.002;
  root.add(bulb);
  const screen = new PointLight(0x9ec4ff, 0, 1.4, 1.6);
  screen.position.set(0.05, top + 0.22, -0.32);
  root.add(screen);

  let dawn = ctx.still ? 0.35 : 0;
  let st = ctx.still ? 2 - 1 / 60 : 0; // the story clock (the still frame is drawn at 2 s, as before)
  // The story's state: the lamp (light 0..1 and whether it is switched on), the screen, the sketch.
  let lampLit = ctx.still ? 1 : 0;
  let lampSwitched = ctx.still;
  let lampReach = -1; // life of Meghal's reach for the lamp (0..1), -1 when idle
  let tapReach = -1;
  let woke = ctx.still;
  let screenLit = ctx.still ? 1 : 0;
  let slide = ctx.still ? 0.62 : 0; // the sketch's way across the table
  let talked = false;
  const sheetAt = new Vector3();
  let keyRef: { intensity: number; color: Color } | null = null;
  // Where the founders look: the laptop at night, the visitor once they arrive.
  const frameTarget = new Vector3(0, 0.9, 0);
  const eye = new Vector3();
  const windowAt = new Vector3(x0 - 0.2, 1.45, 0);
  let tapAt: { nx: number; ny: number; until: number } | null = null;
  let greeted = false;
  let glanced = false;
  let clock = 0;

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.35,
    exposure: 1.0,
    frame: {
      target: new Vector3(0, 0.9, 0),
      radius: 2,
      yaw: FRAME.yaw,
      pitch: FRAME.pitch,
      fov: 30,
      orbit: 0.25,
      margin: 0.94,
      // the table and the two figures (heads included), with a little of the room round them
      fit: (w: number, h: number) => (w / h < 0.9 ? new Box3(new Vector3(-0.8, 0.0, -1.25), new Vector3(1.0, 1.55, 0.3)) : new Box3(new Vector3(-0.72, 0.5, -1.2), new Vector3(0.95, 1.42, 0.15))),
    },
    // The sun comes through the window, low, from the left.
    key: { dir: new Vector3(-1, 0.55, 0.15), intensity: 0.2, color: 0xffc28a, box: 2.6 },
    hemi: { sky: 0x9fb2d6, ground: 0x2a2218, intensity: 0.15 },
    ground: { y: -0.16, size: 9, opacity: ctx.dark ? 0.4 : 0.14 },
    tap(nx, ny) {
      tapAt = { nx, ny, until: clock + 2.6 };
      // the one nearer the tap answers it
      (nx < 0 ? meghal : ujjwal).play("nod");
    },
    update(t, dt, p, scroll, _pin, through = 0.5) {
      // the story's own clock: it runs once the page is uncovered and the scene in view
      if (ctx.still || through > 0) st += dt;
      clock = t;
      // ---- the story: lamp, screen, sketch ----
      // The lamp is wanted on once Meghal has settled at night, off once the morning is well in.
      const wantLamp = ctx.still ? true : lampSwitched ? dawn < 0.62 : st > 0.8 && dawn < 0.72;
      if (!ctx.still && lampReach < 0 && wantLamp !== lampSwitched && !(tapReach >= 0)) lampReach = 0;
      if (lampReach >= 0) {
        const before = lampReach;
        lampReach += dt / 1.5;
        if (before < 0.5 && lampReach >= 0.5) lampSwitched = !lampSwitched; // the click, with the hand at the lamp
        if (lampReach >= 1) lampReach = -1;
      }
      lampLit += ((lampSwitched ? 1 : 0) - lampLit) * Math.min(1, dt * 7);
      // Then a tap on the keys wakes the screen.
      if (!ctx.still && !woke && lampSwitched && lampReach < 0 && st > 1.9 && tapReach < 0) tapReach = 0;
      if (tapReach >= 0) {
        const before = tapReach;
        tapReach += dt / 1.1;
        if (before < 0.5 && tapReach >= 0.5) woke = true;
        if (tapReach >= 1) tapReach = -1;
      }
      screenLit += ((woke ? 1 : 0) - screenLit) * Math.min(1, dt * 3);
      // The sketch crosses the table as the visitor scrolls into the page.
      const slideWant = ctx.still ? 0.62 : smooth((scroll - 0.08) / 0.24);
      const slideBefore = slide;
      slide += (slideWant - slide) * Math.min(1, dt * 3);
      const sliding = Math.abs(slide - slideBefore) / Math.max(dt, 1e-3) > 0.05 || (slide > 0.02 && slide < 0.98 && Math.abs(slideWant - slide) > 0.02);
      sheetAt.lerpVectors(sheetFrom, sheetTo, slide);
      sheet.position.copy(sheetAt);
      sheet.rotation.y = 0.25 - slide * 0.55;
      const discussing = ctx.still || (slide > 0.9 && scroll < 0.5);

      // ---- the founders ----
      if (ctx.still) {
        viewerPoint(frameTarget, FRAME.yaw, FRAME.pitch, FRAME.dist, 0, 0, eye);
        meghal.update(t, dt, sheetAt, 0);
        ujjwal.update(t, dt, meghal.root.getWorldPosition(new Vector3()).setY(1.2));
        // Ujjwal's right hand points at the sketch.
        ujjwal.blend("shoulderR", -1.25, 0, -0.32, 1);
        ujjwal.blend("elbowR", -0.25, 0, 0, 1);
      } else {
        const arrived = st > 4.2;
        if (arrived && !greeted) {
          greeted = true;
          ujjwal.play("wave");
          window.setTimeout(() => meghal.play("nod"), 350);
        }
        const tapping = tapAt && t < tapAt.until;
        let mLook: Vector3, uLook: Vector3;
        let typing = 0;
        if (tapping && tapAt) {
          mLook = uLook = viewerPoint(frameTarget, FRAME.yaw, FRAME.pitch, FRAME.dist, tapAt.nx, tapAt.ny, eye);
        } else if (lampReach >= 0) {
          mLook = lampAt;
          uLook = lampAt;
        } else if (!arrived) {
          mLook = laptopAt;
          uLook = laptopAt;
          typing = woke && tapReach < 0 ? 1 : 0;
        } else if (sliding || discussing) {
          // Ujjwal walks him through the sketch: both on the sheet, then on each other.
          const c = t % 6;
          mLook = c < 3.6 ? sheetAt : ujjwal.root.getWorldPosition(new Vector3()).setY(1.2);
          uLook = sliding || c > 1.2 ? (c < 4.4 ? sheetAt : meghal.root.getWorldPosition(new Vector3()).setY(1.2)) : sheetAt;
          if (!sliding && !talked) {
            talked = true;
            ujjwal.play("explain");
            window.setTimeout(() => meghal.play("nod"), 1800);
          }
        } else if (dawn > 0.85 && !glanced && t % 30 < 2.4) {
          mLook = uLook = windowAt;
          if (t % 30 > 2.3) glanced = true;
        } else {
          viewerPoint(frameTarget, FRAME.yaw, FRAME.pitch, FRAME.dist, p.nx * p.active, p.ny * p.active, eye);
          // between the visitor's moves, a quiet working rhythm: Meghal back to the laptop, Ujjwal talking it through
          const cycle = (st - 2.4) % 14;
          const idle = p.active < 0.3;
          mLook = idle && cycle > 6 && cycle < 11 ? laptopAt : eye;
          uLook = idle && cycle > 7.5 && cycle < 10.5 ? meghal.root.getWorldPosition(new Vector3()).setY(1.2) : idle && cycle > 11 && cycle < 12.5 ? binderAt : eye;
          typing = mLook === laptopAt ? 1 : 0;
          if (idle && cycle > 8 && cycle < 8.1 && !ujjwal.busy) ujjwal.play("explain");
        }
        meghal.update(t, dt, mLook, typing);
        ujjwal.update(t, dt, uLook, 0);
        if (scroll < 0.05) talked = false;
        // Meghal's right hand: out to the lamp's head, or forward onto the keys.
        const lw = reachW(lampReach);
        meghal.blend("shoulderR", -1.62, 0.1, -0.55, lw);
        meghal.blend("elbowR", -0.12, 0, 0, lw);
        meghal.blend("wristR", -0.3, 0, 0, lw);
        const tw = reachW(tapReach);
        meghal.blend("shoulderR", -1.18, 0, 0.12, tw);
        meghal.blend("elbowR", -0.4, 0, 0, tw);
        // Ujjwal's right hand rides on the sheet while it crosses, and comes home as it arrives.
        const sw = smooth(slide / 0.12) * (1 - smooth((slide - 0.82) / 0.16));
        ujjwal.blend("shoulderR", -1.18 - slide * 0.12, 0, 0.05 - slide * 0.5, sw);
        ujjwal.blend("elbowR", -0.3, 0, 0, sw);
      }
      // the lamp and the screen, as switched
      bulbMats.forEach((m) => (m.emissiveIntensity = 0.05 + lampLit * 2.4));
      screenMat.emissiveIntensity = screenLit * 0.95;
      // Find the stage's key light once (the root's parent scene holds it).
      if (!keyRef && root.parent) {
        root.parent.traverse((o) => {
          const l = o as unknown as { isDirectionalLight?: boolean; intensity: number; color: Color };
          if (l.isDirectionalLight) keyRef = l;
        });
      }
      // Morning is brought by the visitor's scroll; time alone only greys the sky a little.
      const want = ctx.still ? 0.35 : Math.max(smooth((scroll - 0.3) / 0.55), Math.min(0.3, (st - 6) / 20));
      dawn += (clamp(want) - dawn) * Math.min(1, dt * 1.5);
      const d = smooth(dawn);
      bulb.intensity = 2.2 * lampLit;
      screen.intensity = 1.3 * screenLit * (1 - d * 0.6);
      // At night the room has only the lamp and the screen; the morning brings the daylight back.
      const sc = root.parent as unknown as { environmentIntensity?: number } | null;
      if (sc && "environmentIntensity" in sc) sc.environmentIntensity = 0.06 + d * 0.3 + (1 - lampLit) * 0.04;
      skyMat.emissive.set("#1b2a4a").lerp(new Color("#ffd2a0"), d);
      skyMat.emissiveIntensity = 0.6 + d * 1.2;
      if (keyRef) {
        keyRef.intensity = 0.15 + d * 2.6;
      }
      const hemi = root.parent?.children.find((o) => (o as unknown as { isHemisphereLight?: boolean }).isHemisphereLight) as unknown as { intensity: number } | undefined;
      if (hemi) hemi.intensity = 0.15 + d * 0.45;
    },
  };
}
