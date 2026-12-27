/**
 * Contact: the open door. A studio's front, cut from the street: a wall with
 * a window and a door, warm light inside, a planter (Poly Haven, CC0), a
 * doormat and a wall lamp. The door eases open as the page arrives and opens
 * wider when the pointer comes near: come in. Meghal waits on the pavement
 * beside the door, under the wall lamp; his eyes follow the visitor, and he
 * waves when the contact form reports a message actually sent
 * ("cn:contact-sent", dispatched by ContactForm on success only).
 */
import { Box3, BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, PointLight, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit, std } from "./stageRuntime";
import { concrete, weave, woodGrain } from "./materials";
import { Batch } from "./city/kit";
import { loadFounders, viewerPoint } from "./founders";

/** The founders' shared figure scale (cameos.ts) and the hip height when standing. */
const SCALE = 0.0105;
const LEG = 0.77;
const FRAME = { yaw: 0.42, pitch: 0.2, dist: 6 };

const WALL = { w: 3.4, h: 2.7, t: 0.22, z: 0 };
const DOOR = { x: 0.45, w: 0.98, h: 2.15 };
const WIN = { x0: -1.35, x1: -0.35, y0: 0.85, y1: 2.05 };
const ROOM = { d: 2.0 };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const c = clamp(x);
  return 1 - Math.pow(1 - c, 3);
};

function solid(b: Batch) {
  const g = b.geometry();
  g.deleteAttribute("aDelay");
  g.deleteAttribute("aBase");
  return g;
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [planter, founders] = await Promise.all([ctx.model("planter_box_01").catch(() => null), loadFounders(ctx, SCALE)]);

  const hw = WALL.w / 2;
  const plaster = new Color("#ebe3d4");
  const inside = new Color("#f3d9b6");
  const dark = new Color("#2b2520");
  const frameCol = new Color("#3b3530");

  // Pavement in front, the room's floor behind.
  const pave = new Mesh(new BoxGeometry(WALL.w + 0.4, 0.12, 1.6), std({ map: concrete({ base: "#bdb6ab", seed: 5, repeat: 2 }), roughness: 0.92 }));
  pave.position.set(0, -0.06, 0.8 + WALL.t / 2);
  pave.receiveShadow = true;
  root.add(pave);
  const boards = woodGrain(17);
  boards.repeat.set(3, 1);
  const floor = new Mesh(new BoxGeometry(WALL.w, 0.12, ROOM.d), std({ color: 0x9c7a56, map: boards, bumpMap: boards, bumpScale: 0.4, roughness: 0.62 }));
  floor.position.set(0, -0.06, -ROOM.d / 2 - WALL.t / 2);
  floor.receiveShadow = true;
  root.add(floor);

  // A plinth under pavement and room, so the scene reads as a model on the page.
  const plinth = new Mesh(new BoxGeometry(WALL.w + 0.5, 0.2, ROOM.d + 1.6 + WALL.t + 0.15), std({ color: 0x2b2520, roughness: 0.8 }));
  plinth.position.set(0, -0.22, (1.6 - ROOM.d) / 2 + 0.02);
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);

  // The front wall, in pieces round the window and the door.
  const w = new Batch();
  const z0 = -WALL.t / 2;
  const z1 = WALL.t / 2;
  const dx0 = DOOR.x - DOOR.w / 2;
  const dx1 = DOOR.x + DOOR.w / 2;
  w.box(-hw, 0, z0, WIN.x0, WALL.h, z1, { color: plaster });
  w.box(WIN.x0, 0, z0, WIN.x1, WIN.y0, z1, { color: plaster });
  w.box(WIN.x0, WIN.y1, z0, WIN.x1, WALL.h, z1, { color: plaster });
  w.box(WIN.x1, 0, z0, dx0, WALL.h, z1, { color: plaster });
  w.box(dx0, DOOR.h, z0, dx1, WALL.h, z1, { color: plaster });
  w.box(dx1, 0, z0, hw, WALL.h, z1, { color: plaster });
  // Frames, sill, threshold step.
  w.box(dx0 - 0.05, 0, z1, dx0, DOOR.h + 0.05, z1 + 0.03, { color: frameCol });
  w.box(dx1, 0, z1, dx1 + 0.05, DOOR.h + 0.05, z1 + 0.03, { color: frameCol });
  w.box(dx0 - 0.05, DOOR.h, z1, dx1 + 0.05, DOOR.h + 0.05, z1 + 0.03, { color: frameCol });
  w.box(WIN.x0 - 0.04, WIN.y0 - 0.05, z0, WIN.x1 + 0.04, WIN.y0, z1 + 0.06, { color: new Color("#d8d0c2") });
  w.box((WIN.x0 + WIN.x1) / 2 - 0.02, WIN.y0, -0.01, (WIN.x0 + WIN.x1) / 2 + 0.02, WIN.y1, 0.01, { color: frameCol });
  w.box(dx0 - 0.1, 0, z1, dx1 + 0.1, 0.06, z1 + 0.32, { color: new Color("#cfc7ba") });
  // A stone base course along the street face, and a coping along the top.
  const stoneCol = new Color("#bdb3a3");
  w.box(-hw - 0.1, 0, z1, WIN.x0, 0.32, z1 + 0.025, { color: stoneCol });
  w.box(WIN.x0, 0, z1, dx0 - 0.05, 0.32, z1 + 0.025, { color: stoneCol });
  w.box(dx1 + 0.05, 0, z1, hw + 0.1, 0.32, z1 + 0.025, { color: stoneCol });
  w.box(-hw - 0.12, 0.32, z1, hw + 0.12, 0.345, z1 + 0.035, { color: new Color("#a89e8e") });
  w.box(-hw - 0.14, WALL.h, z0 - 0.04, hw + 0.14, WALL.h + 0.06, z1 + 0.05, { color: new Color("#d6cdbd") });
  // The window: a timber frame with a transom and glazing bars, an inner reveal, a blind half down.
  const wx0 = WIN.x0;
  const wx1 = WIN.x1;
  const fz = -0.02;
  w.box(wx0, WIN.y0, fz - 0.03, wx0 + 0.05, WIN.y1, fz + 0.03, { color: frameCol });
  w.box(wx1 - 0.05, WIN.y0, fz - 0.03, wx1, WIN.y1, fz + 0.03, { color: frameCol });
  w.box(wx0, WIN.y1 - 0.05, fz - 0.03, wx1, WIN.y1, fz + 0.03, { color: frameCol });
  w.box(wx0, WIN.y0, fz - 0.03, wx1, WIN.y0 + 0.06, fz + 0.03, { color: frameCol });
  w.box(wx0, WIN.y1 - 0.34, fz - 0.025, wx1, WIN.y1 - 0.3, fz + 0.025, { color: frameCol });
  for (const k of [1 / 3, 2 / 3]) w.box(wx0 + (wx1 - wx0) * k - 0.012, WIN.y1 - 0.3, fz - 0.015, wx0 + (wx1 - wx0) * k + 0.012, WIN.y1 - 0.05, fz + 0.015, { color: frameCol });
  w.box(wx0 + 0.05, WIN.y1 - 0.62, z0 - 0.01, wx1 - 0.05, WIN.y1 - 0.06, z0 - 0.004, { color: new Color("#efe6d6") });
  w.box(wx0 + 0.05, WIN.y1 - 0.64, z0 - 0.016, wx1 - 0.05, WIN.y1 - 0.62, z0 - 0.002, { color: dark });
  // Door hardware: hinges on the frame, a brass letter plate and kick plate go on the leaf below.
  for (const y of [0.25, 1.05, 1.85]) w.box(dx0 - 0.012, y, z1 - 0.01, dx0 + 0.004, y + 0.1, z1 + 0.035, { color: new Color("#8a7a5a") });
  // A coir doormat, bordered.
  w.box(DOOR.x - 0.36, 0, z1 + 0.42, DOOR.x + 0.36, 0.012, z1 + 0.86, { color: new Color("#3d3128") });
  // The room: back and side walls, warm.
  w.box(-hw, 0, -ROOM.d - WALL.t / 2 - 0.1, hw, WALL.h, -ROOM.d - WALL.t / 2, { color: inside });
  w.box(-hw - 0.1, 0, -ROOM.d - WALL.t / 2, -hw, WALL.h, z1, { color: plaster });
  w.box(hw, 0, -ROOM.d - WALL.t / 2, hw + 0.1, WALL.h, z1, { color: plaster });
  // Inside: a long table on four legs with chairs, shelves of files, a print on the back wall.
  w.box(-0.9, 0.72, -1.45, 0.9, 0.76, -0.95, { color: new Color("#b98b5a") });
  for (const x of [-0.85, 0.81]) for (const z of [-1.41, -1.03]) w.box(x, 0, z, x + 0.04, 0.72, z + 0.04, { color: dark });
  for (const x of [-0.55, 0.0, 0.55]) {
    const cz = -0.82;
    w.box(x - 0.2, 0.44, cz - 0.2, x + 0.2, 0.48, cz + 0.2, { color: new Color("#3f4a4f") });
    w.box(x - 0.2, 0.48, cz + 0.17, x + 0.2, 0.9, cz + 0.2, { color: new Color("#3f4a4f") });
    for (const lx of [x - 0.18, x + 0.16]) for (const lz of [cz - 0.18, cz + 0.16]) w.box(lx, 0, lz, lx + 0.02, 0.44, lz + 0.02, { color: dark });
  }
  const shx = -hw + 0.02;
  for (let k = 0; k < 4; k++) {
    const sy = 0.35 + k * 0.42;
    w.box(shx, sy, -1.85, shx + 0.32, sy + 0.025, -0.4, { color: new Color("#b98b5a") });
    for (let b2 = 0; b2 < 9; b2++) {
      const bz = -1.8 + b2 * 0.15;
      w.box(shx + 0.04, sy + 0.025, bz, shx + 0.28, sy + 0.3 + ((b2 * 7 + k * 3) % 4) * 0.02, bz + 0.12, { color: new Color(["#2f4d5c", "#e7e1d4", "#8a3b2e", "#c9a44c"][(b2 + k) % 4]) });
    }
  }
  w.box(-0.5, 1.2, -ROOM.d - WALL.t / 2 + 0.005, 0.5, 1.85, -ROOM.d - WALL.t / 2 + 0.02, { color: new Color("#d2552b") });
  const render = concrete({ base: "#f4f1ec", seed: 23, repeat: 1, blotch: 0.5 });
  // Bump only: the render's trowel texture without staining the colour.
  const walls = new Mesh(solid(w), std({ vertexColors: true, bumpMap: render, bumpScale: 0.25, roughness: 0.92 }));
  walls.castShadow = walls.receiveShadow = true;
  root.add(walls);

  // Window glass, catching the warm room.
  const glass = new Mesh(new PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new MeshStandardMaterial({ color: 0x9fb4bd, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.28 }));
  glass.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, 0.0);
  root.add(glass);

  // The door, hinged on its left edge, opening inwards.
  const hinge = new Group();
  hinge.position.set(dx0 + 0.01, 0, 0);
  const leafB = new Batch();
  const lw = DOOR.w - 0.02;
  leafB.box(0, 0.005, -0.03, lw, DOOR.h - 0.01, 0.03, { color: new Color("#2f4a42") });
  for (const [y0, y1] of [
    [0.2, 1.0],
    [1.15, 1.95],
  ])
    leafB.box(0.12, y0, 0.03, lw - 0.12, y1, 0.04, { color: new Color("#345249") });
  const brass = new Color("#b4925a");
  leafB.box(lw - 0.11, 0.9, 0.03, lw - 0.07, 1.16, 0.038, { color: brass });
  leafB.box(lw - 0.1, 1.04, 0.038, lw - 0.08, 1.06, 0.08, { color: brass });
  leafB.box(lw - 0.24, 1.04, 0.07, lw - 0.08, 1.06, 0.085, { color: brass });
  leafB.box(lw / 2 - 0.16, 1.05, 0.04, lw / 2 + 0.16, 1.1, 0.046, { color: brass });
  leafB.box(0.04, 0.02, 0.03, lw - 0.04, 0.17, 0.034, { color: brass });
  const leaf = new Mesh(solid(leafB), std({ vertexColors: true, roughness: 0.42, metalness: 0.15 }));
  leaf.castShadow = leaf.receiveShadow = true;
  hinge.add(leaf);
  root.add(hinge);

  const coir = weave(31);
  coir.repeat.set(10, 6);
  const mat = new Mesh(new BoxGeometry(0.64, 0.012, 0.36), std({ color: 0xa27d52, map: coir, bumpMap: coir, bumpScale: 2, roughness: 1 }));
  mat.position.set(DOOR.x, 0.012, z1 + 0.64);
  mat.receiveShadow = true;
  root.add(mat);

  // Light: warm room, a wall lamp by the door.
  const room = new PointLight(0xffb978, 3.2, 6, 1.4);
  room.position.set(0.2, 2.1, -1.0);
  // No shadow from the room light: the page's shadow catcher would take the
  // walls' shadow from inside as a grey floor all round the model.
  root.add(room);
  // The wall lantern: a backplate, a bracket, a cap and a frosted glass body that glows.
  const lb = new Batch();
  const lx = dx1 + 0.28;
  const black = new Color("#1e1e1e");
  lb.box(lx - 0.04, 1.86, z1, lx + 0.04, 2.0, z1 + 0.015, { color: black });
  lb.box(lx - 0.01, 1.96, z1 + 0.015, lx + 0.01, 1.98, z1 + 0.1, { color: black });
  lb.box(lx - 0.07, 1.98, z1 + 0.04, lx + 0.07, 2.0, z1 + 0.18, { color: black });
  lb.box(lx - 0.045, 2.0, z1 + 0.065, lx + 0.045, 2.025, z1 + 0.155, { color: black });
  for (const ox of [-0.055, 0.045]) for (const oz of [0.05, 0.15]) lb.box(lx + ox, 1.8, z1 + oz, lx + ox + 0.01, 1.98, z1 + oz + 0.01, { color: black });
  lb.box(lx - 0.065, 1.78, z1 + 0.04, lx + 0.065, 1.8, z1 + 0.17, { color: black });
  const lantern = new Mesh(solid(lb), std({ vertexColors: true, roughness: 0.5, metalness: 0.4 }));
  lantern.castShadow = true;
  const lampBox = new Mesh(new BoxGeometry(0.1, 0.18, 0.1), new MeshStandardMaterial({ color: 0x222222, emissive: new Color(0xffd29a), emissiveIntensity: 1.6 }));
  lampBox.position.set(lx, 1.89, z1 + 0.105);
  root.add(lantern, lampBox);
  const lamp = new PointLight(0xffc98a, 0.8, 2.2, 1.8);
  lamp.position.set(dx1 + 0.28, 1.75, z1 + 0.3);
  root.add(lamp);

  if (planter) {
    fit(planter, 0.85);
    planter.position.x += -0.25;
    planter.position.z += z1 + 0.42;
    root.add(planter);
  }

  // Meghal on the pavement to the right of the door, under the wall lamp, turned to the visitor
  // (inside the doorway the leaf would hide him from this side as it swings in).
  const { meghal } = founders;
  for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) meghal.pose(j, 0, 0, 0);
  meghal.pose("shoulderL", 0.05, 0, 0.1);
  meghal.pose("shoulderR", 0.05, 0, -0.1);
  meghal.pose("elbowL", -0.18);
  meghal.pose("elbowR", -0.18);
  meghal.root.position.set(dx1 + 0.4, LEG, z1 + 0.42);
  meghal.root.rotation.y = 0.1;
  root.add(meghal.root);
  const target = new Vector3(0, 1.2, 0);
  const eye = new Vector3();
  let nodded = false;
  const onSent = () => meghal.play("wave");
  window.addEventListener("cn:contact-sent", onSent);

  let open = ctx.still ? 0.7 : 0;
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.55,
    exposure: 1.0,
    frame: {
      target: new Vector3(0, 1.2, 0),
      radius: 2,
      yaw: FRAME.yaw,
      pitch: FRAME.pitch,
      fov: 30,
      orbit: 0.3,
      margin: 0.94,
      fit: new Box3(new Vector3(-hw - 0.25, -0.32, -0.4), new Vector3(hw + 0.2, WALL.h, 1.6 + WALL.t / 2)),
    },
    // Light from the street side and high, so the wall's shadow falls into the room behind it.
    key: { dir: new Vector3(-0.3, 1.6, 0.55), intensity: 1.9, color: 0xfff0dc, box: 3.6 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.5 },
    ground: { y: -0.32, size: 10, opacity: ctx.dark ? 0.35 : 0.12 },
    update(t, dt, p, scroll) {
      // Ajar on arrival, wider as the visitor comes near or scrolls on.
      const arrive = 0.55 * ease((t - 2.4) / 2.2);
      const want = ctx.still ? 0.7 : Math.min(1, arrive + p.active * 0.35 + scroll * 0.6);
      open += (want - open) * Math.min(1, dt * 2.2);
      hinge.rotation.y = open * 1.45;
      room.intensity = 2.6 + open * 1.4;
      // once the door is open he acknowledges the visitor with a nod
      if (!ctx.still && !nodded && open > 0.45) {
        nodded = true;
        meghal.play("nod");
      }
      viewerPoint(target, FRAME.yaw, FRAME.pitch, FRAME.dist, ctx.still ? 0 : p.nx * p.active, ctx.still ? 0 : p.ny * p.active, eye);
      meghal.update(t, dt, eye);
    },
    dispose: () => window.removeEventListener("cn:contact-sent", onSent),
  };
}
