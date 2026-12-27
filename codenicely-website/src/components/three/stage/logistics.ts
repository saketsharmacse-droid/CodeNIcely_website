/**
 * Logistics and trucking: a loading dock, cut away. A roller-shutter door
 * (Poly Haven, CC0) rolls up when the scene arrives; a dry-van trailer is
 * backed onto the dock; a hand truck (Poly Haven, CC0) runs cartons
 * (Poly Haven, CC0) from the staging lane into the trailer, and the scroll
 * fills it. The trailer is modelled here, not a licensed truck model.
 */
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Plane,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit } from "./stageRuntime";
import { concrete, painted, wallPanels } from "./materials";
import { figure } from "./figures";

const DOCK = { w: 7, d: 5.2, h: 1.2 };
const WALL_Z = -2.6;
const DOOR_W = 3.0;
const DOOR_H = 2.7;

function ease(x: number) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/** Ribbed trailer skin: vertical posts every ~0.3 m over white sheet. */
function trailerSkin() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9e7e1";
  g.fillRect(0, 0, 512, 64);
  for (let x = 0; x < 512; x += 32) {
    const grd = g.createLinearGradient(x, 0, x + 8, 0);
    grd.addColorStop(0, "#c9c6bf");
    grd.addColorStop(0.5, "#f7f6f2");
    grd.addColorStop(1, "#bdb9b2");
    g.fillStyle = grd;
    g.fillRect(x, 0, 8, 64);
    g.fillStyle = "rgba(0,0,0,0.25)";
    for (let y = 6; y < 64; y += 14) g.fillRect(x + 3, y, 2, 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function stripes() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = "#151515";
  g.fillRect(0, 0, 128, 16);
  g.fillStyle = "#e0a91c";
  for (let x = -16; x < 144; x += 32) {
    g.beginPath();
    g.moveTo(x, 16);
    g.lineTo(x + 16, 0);
    g.lineTo(x + 32, 0);
    g.lineTo(x + 16, 16);
    g.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  return t;
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  ctx.renderer.localClippingEnabled = true;
  const root = new Group();
  const [door, dolly, box, crate, plasticCrate] = await Promise.all([
    ctx.model("rollershutter_door"),
    ctx.model("hand_truck"),
    ctx.model("cardboard_box_01"),
    ctx.model("wooden_crate_01"),
    ctx.model("plastic_crate_01"),
  ]);

  // ---- dock platform (warehouse floor at trailer-bed height) ----
  const floorTex = concrete({ base: "#9a948b", seed: 33, repeat: 2, blotch: 0.5 });
  const dock = new Mesh(new BoxGeometry(DOCK.w, DOCK.h, DOCK.d), [
    painted("#7d786f", 0.9),
    painted("#7d786f", 0.9),
    new MeshStandardMaterial({ map: floorTex, roughness: 0.85 }),
    painted("#66625b", 0.9),
    painted("#8a857c", 0.9),
    painted("#7d786f", 0.9),
  ]);
  dock.position.set(0, -DOCK.h / 2, WALL_Z + DOCK.d / 2);
  dock.receiveShadow = dock.castShadow = true;
  root.add(dock);
  // Yard apron outside, at ground level.
  const yard = new Mesh(new BoxGeometry(DOCK.w, 0.18, 8.6), [
    painted("#3d3b39", 0.95),
    painted("#3d3b39", 0.95),
    new MeshStandardMaterial({ map: concrete({ base: "#57544f", seed: 8, repeat: 3, blotch: 0.35 }), roughness: 0.95 }),
    painted("#2f2d2b", 0.95),
    painted("#45423f", 0.95),
    painted("#3d3b39", 0.95),
  ]);
  yard.position.set(0, -DOCK.h - 0.09, WALL_Z - 4.3);
  yard.receiveShadow = yard.castShadow = true;
  root.add(yard);
  // Hazard stripe on the dock edge and the staging lane.
  const haz = stripes();
  haz.repeat.set(10, 1);
  const edge = new Mesh(new BoxGeometry(DOCK.w, 0.005, 0.22), new MeshStandardMaterial({ map: haz, roughness: 0.6 }));
  edge.position.set(0, 0.003, WALL_Z + 0.32);
  root.add(edge);
  const laneMat = painted("#d9a21b", 0.55);
  for (const x of [-DOOR_W / 2 + 0.1, DOOR_W / 2 - 0.1]) {
    const l = new Mesh(new BoxGeometry(0.07, 0.004, DOCK.d - 0.8), laneMat);
    l.position.set(x, 0.002, WALL_Z + 0.4 + (DOCK.d - 0.8) / 2);
    root.add(l);
  }

  // ---- wall with the dock opening ----
  const panels = wallPanels("#a9aeac", 4);
  panels.repeat.set(1, 0.85);
  const wallMat = new MeshStandardMaterial({ map: panels, metalness: 0.2, roughness: 0.55 });
  const WALL_H = 3.4;
  const side = (DOCK.w - DOOR_W) / 2;
  for (const s of [-1, 1]) {
    const w = new Mesh(new BoxGeometry(side, WALL_H, 0.24), wallMat);
    w.position.set(s * (DOOR_W / 2 + side / 2), WALL_H / 2, WALL_Z);
    w.castShadow = w.receiveShadow = true;
    root.add(w);
    // Dock bumpers outside.
    const bumper = new Mesh(new BoxGeometry(0.25, 0.45, 0.14), painted("#141414", 0.8));
    bumper.position.set(s * (DOOR_W / 2 - 0.2), -0.3, WALL_Z - 0.19);
    bumper.castShadow = true;
    root.add(bumper);
  }
  const header = new Mesh(new BoxGeometry(DOOR_W, WALL_H - DOOR_H, 0.24), wallMat);
  header.position.set(0, DOOR_H + (WALL_H - DOOR_H) / 2, WALL_Z);
  header.castShadow = header.receiveShadow = true;
  root.add(header);
  // Below the dock, the outside face of the platform.
  const apron = new Mesh(new BoxGeometry(DOCK.w, DOCK.h, 0.24), painted("#8c867c", 0.9));
  apron.position.set(0, -DOCK.h / 2, WALL_Z);
  apron.receiveShadow = true;
  root.add(apron);
  // Shutter coil housing inside, over the opening.
  const housing = new Mesh(new CylinderGeometry(0.28, 0.28, DOOR_W + 0.2, 24), painted("#9aa0a4", 0.45));
  housing.rotation.z = Math.PI / 2;
  housing.position.set(0, DOOR_H + 0.28, WALL_Z + 0.32);
  housing.castShadow = true;
  root.add(housing);

  // The door, fitted to the opening and clipped at the housing so it rolls away.
  fit(door, DOOR_W + 0.08);
  const doorRig = new Group();
  doorRig.add(door);
  doorRig.position.set(0, 0, WALL_Z + 0.16);
  root.add(doorRig);
  const clip = new Plane(new Vector3(0, -1, 0), DOOR_H + 0.05);
  door.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach((mat) => {
      mat.clippingPlanes = [clip];
      mat.side = DoubleSide;
    });
  });
  // Hide the graffiti variant if the file carries one.
  const graffiti = door.getObjectByName("rollershutter_door_graffiti");
  if (graffiti) graffiti.visible = false;

  // Dock leveller bridging into the trailer.
  const leveller = new Mesh(new BoxGeometry(DOOR_W - 0.6, 0.05, 1.1), new MeshStandardMaterial({ color: "#5d6266", metalness: 0.7, roughness: 0.5 }));
  leveller.position.set(0, 0.0, WALL_Z - 0.35);
  leveller.rotation.x = -0.02;
  leveller.receiveShadow = leveller.castShadow = true;
  root.add(leveller);

  // ---- the trailer, backed in ----
  const TL = 6.0;
  const TW = 2.6;
  const TH = 2.75;
  const trailer = new Group();
  const skin = trailerSkin();
  skin.repeat.set(TL / 2.5, 1);
  const skinMat = new MeshStandardMaterial({ map: skin, metalness: 0.35, roughness: 0.45 });
  const roofMat = new MeshStandardMaterial({ color: "#d9d6cf", metalness: 0.3, roughness: 0.5 });
  const inside = new MeshStandardMaterial({ color: "#c7bba5", roughness: 0.8, side: DoubleSide });
  const ply = new MeshStandardMaterial({ map: concrete({ base: "#8b6c48", seed: 4, repeat: 4 }), roughness: 0.85 });
  const body = new Group();
  for (const s of [-1, 1]) {
    const wall = new Mesh(new BoxGeometry(0.05, TH, TL), [skinMat, skinMat, roofMat, roofMat, inside, inside]);
    wall.position.set(s * (TW / 2), TH / 2, -TL / 2);
    body.add(wall);
  }
  const roof = new Mesh(new BoxGeometry(TW + 0.04, 0.06, TL), roofMat);
  roof.position.set(0, TH, -TL / 2);
  body.add(roof);
  const floor = new Mesh(new BoxGeometry(TW, 0.08, TL), [inside, inside, ply, inside, inside, inside]);
  floor.position.set(0, -0.04, -TL / 2);
  body.add(floor);
  const nose = new Mesh(new BoxGeometry(TW, TH, 0.06), skinMat);
  nose.position.set(0, TH / 2, -TL);
  body.add(nose);
  // Rear frame and the two doors swung back against the sides.
  const steel = new MeshStandardMaterial({ color: "#3a3d40", metalness: 0.6, roughness: 0.45 });
  for (const s of [-1, 1]) {
    const post = new Mesh(new BoxGeometry(0.12, TH + 0.1, 0.12), steel);
    post.position.set(s * (TW / 2 + 0.02), TH / 2, -0.02);
    body.add(post);
    const leaf = new Mesh(new BoxGeometry(0.04, TH - 0.1, TW / 2), skinMat);
    leaf.position.set(s * (TW / 2 + 0.1), TH / 2, -TW / 4 - 0.05);
    body.add(leaf);
  }
  const sill = new Mesh(new BoxGeometry(TW + 0.2, 0.14, 0.14), steel);
  sill.position.set(0, -0.09, -0.02);
  body.add(sill);
  // Chassis, tandem axles, landing gear, rear guard, marker lamps.
  const tyre = new MeshStandardMaterial({ color: "#161616", roughness: 0.9 });
  const hub = new MeshStandardMaterial({ color: "#8d9296", metalness: 0.8, roughness: 0.35 });
  const chassis = new Mesh(new BoxGeometry(1.0, 0.2, TL - 0.4), steel);
  chassis.position.set(0, -0.22, -TL / 2);
  body.add(chassis);
  for (const z of [-1.35, -2.6]) {
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) {
        const tGeo = new CylinderGeometry(0.5, 0.5, 0.26, 28);
        const t = new Mesh(tGeo, tyre);
        t.rotation.z = Math.PI / 2;
        t.position.set(s * (TW / 2 - 0.18 - k * 0.3), -DOCK.h + 0.5, z);
        body.add(t);
        if (k === 0) {
          const h = new Mesh(new CylinderGeometry(0.24, 0.24, 0.27, 20), hub);
          h.rotation.z = Math.PI / 2;
          h.position.copy(t.position).add(new Vector3(s * 0.005, 0, 0));
          body.add(h);
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const leg = new Mesh(new BoxGeometry(0.1, DOCK.h - 0.1, 0.1), steel);
    leg.position.set(s * 0.45, -DOCK.h / 2 - 0.05, -TL + 1.6);
    body.add(leg);
    const flap = new Mesh(new BoxGeometry(0.5, 0.5, 0.02), tyre);
    flap.position.set(s * (TW / 2 - 0.3), -DOCK.h + 0.55, -0.55);
    body.add(flap);
  }
  const guard = new Mesh(new BoxGeometry(TW - 0.2, 0.12, 0.12), painted("#b03a1c", 0.5));
  guard.position.set(0, -0.75, -0.2);
  body.add(guard);
  const lampMat = new MeshStandardMaterial({ color: "#ff5a2a", emissive: "#ff3a10", emissiveIntensity: 1.6 });
  for (let i = 0; i < 4; i++) {
    const l = new Mesh(new BoxGeometry(0.06, 0.04, 0.02), lampMat);
    l.position.set(-0.45 + i * 0.3, TH + 0.06, 0.02);
    body.add(l);
  }
  body.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  trailer.add(body);
  trailer.position.set(0, 0.04, WALL_Z - 0.62);
  root.add(trailer);

  // ---- freight ----
  const palletMat = new MeshStandardMaterial({ color: "#9b7a52", roughness: 0.9 });
  function pallet() {
    const p = new Group();
    for (let i = 0; i < 5; i++) {
      const slat = new Mesh(new BoxGeometry(1.2, 0.025, 0.14), palletMat);
      slat.position.set(0, 0.13, -0.42 + i * 0.21);
      p.add(slat);
    }
    for (const z of [-0.42, 0, 0.42]) {
      const block = new Mesh(new BoxGeometry(1.2, 0.1, 0.12), palletMat);
      block.position.set(0, 0.06, z);
      p.add(block);
    }
    p.traverse((o) => {
      o.castShadow = true;
      o.receiveShadow = true;
    });
    return p;
  }
  fit(box, 0.5);
  const unit = (seed: number) => {
    const g = new Group();
    g.add(pallet());
    let k = 0;
    for (let ly = 0; ly < 2; ly++)
      for (let ix = 0; ix < 2; ix++)
        for (let iz = 0; iz < 2; iz++) {
          const b = box.clone();
          b.position.add(new Vector3(-0.28 + ix * 0.56, 0.145 + ly * 0.39, -0.22 + iz * 0.44));
          b.rotation.y = ((seed + k++) % 3) * 0.02;
          g.add(b);
        }
    return g;
  };
  // Staged pallets inside, two already in the trailer.
  const staged: [number, number][] = [
    [-2.4, 0.9],
    [-2.4, -0.4],
    [2.4, 0.6],
  ];
  staged.forEach(([x, z], i) => {
    const u = unit(i);
    u.position.set(x, 0, z);
    root.add(u);
  });
  for (const z of [-TL + 0.8, -TL + 2.0]) {
    for (const x of [-0.62, 0.62]) {
      const u = unit(3);
      u.position.set(x, 0, z);
      u.rotation.y = Math.PI / 2;
      trailer.add(u);
    }
  }
  fit(crate, 0.8);
  for (const [x, z, y] of [
    [2.45, 1.8, 0],
    [2.5, 1.8, 0.36],
  ] as const) {
    const c = crate.clone();
    c.position.add(new Vector3(x, y, z));
    root.add(c);
  }
  fit(plasticCrate, 0.42);
  for (let i = 0; i < 3; i++) {
    const c = plasticCrate.clone();
    c.position.add(new Vector3(1.55, i * 0.27, 1.95));
    root.add(c);
  }

  // The hand truck run: three cartons from the lane into the trailer.
  fit(dolly, 1.3);
  const run = new Group();
  const tilt = new Group();
  tilt.add(dolly);
  const load = new Group();
  for (let i = 0; i < 3; i++) {
    const b = box.clone();
    b.scale.multiplyScalar(0.8);
    b.position.add(new Vector3(0, 0.08 + i * 0.32, 0.22));
    load.add(b);
  }
  tilt.add(load);
  run.add(tilt);
  // Someone walks the hand truck: an illustrative dock hand in a safety
  // top, behind the handles both ways (it leads with the load going in and
  // comes back pushed empty). Not a real person.
  const hand = figure("#e07a22", "#2b3442", "stand", "#2a211b");
  hand.g.rotation.y = Math.PI;
  hand.g.position.set(0, 0, -0.62);
  hand.armL.rotation.set(0.75, 0, 0.05);
  hand.armR.rotation.set(0.75, 0, -0.05);
  hand.foreL.rotation.set(0.35, 0, 0);
  hand.foreR.rotation.set(0.35, 0, 0);
  hand.torso.rotation.x = 0.12;
  run.add(hand.g);
  root.add(run);
  const path = (u: number, out: Object3D) => {
    // Lane (z ≈ 1.9) → doorway → into the trailer (z ≈ -4.6), then back.
    const z = 1.9 + (-4.6 - 1.9) * u;
    out.position.set(0.25, 0, z);
  };

  let doorOpen = 0;
  let filled = 0;
  return {
    root,
    env: "empty_warehouse_01",
    envIntensity: 0.9,
    exposure: 1.05,
    frame: { target: new Vector3(0, 0.3, -2.3), radius: 6.4, yaw: 1.08, pitch: 0.46, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(0.7, 1, 0.5), intensity: 2.4, color: 0xfff0dc, box: 8 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: -DOCK.h - 0.18, size: 40, opacity: ctx.dark ? 0.5 : 0.2 },
    update(t, _dt, _p, scroll) {
      // The shutter rolls up over the first two seconds.
      doorOpen = Math.min(1, Math.max(0, (t - 2.3) / 2.2));
      doorRig.position.y = ease(doorOpen) * (DOOR_H - 0.15);
      // A 9 s round trip once the door is open; the scroll fills the trailer faster.
      filled += ((0.6 + scroll * 1.6) - filled) * 0.05;
      const speed = filled;
      const c = ((t - 4.5) * speed * 0.11) % 1;
      const u = doorOpen < 1 ? 0 : c < 0.5 ? ease(c / 0.5) : 1 - ease((c - 0.5) / 0.5);
      path(u, run);
      const going = doorOpen >= 1 && c < 0.5;
      run.rotation.y = going ? Math.PI : 0;
      tilt.rotation.x = -0.22 * Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * (u > 0.02 && u < 0.98 ? 1 : 0.4);
      load.visible = going || doorOpen < 1;
      // a step bob while the truck is moving, and a lean into the push
      const moving = !ctx.still && u > 0.02 && u < 0.98;
      hand.g.position.y = moving ? 0.018 * Math.abs(Math.sin(t * 7)) : 0;
      hand.torso.rotation.x = moving ? 0.2 : 0.1;
    },
  };
}
