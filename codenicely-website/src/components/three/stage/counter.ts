/**
 * Two counters, for the case studies of products built for them.
 *
 * shop (GimBooks, bookkeeping for small businesses): a shop counter in front
 *   of stocked shelves, glass jars of grains, the red cloth bahi-khata ledger
 *   that bookkeeping apps replace, and a receipt printer printing a bill.
 * pharmacy (HealthPotli, an e-pharmacy): a dispensary counter in front of
 *   shelves of medicine; each order is picked from the shelves into a carton
 *   that is sealed and set in the delivery crate.
 *
 * No product screens and no brand names: packaging is plain and generic.
 * Modelled here, with Poly Haven props (CC0): cardboard boxes and a plastic
 * crate; lit by a Poly Haven studio HDRI (CC0).
 */
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit } from "./stageRuntime";

const shadows = (o: Object3D) =>
  o.traverse((c) => {
    if ((c as Mesh).isMesh) (c as Mesh).castShadow = (c as Mesh).receiveShadow = true;
  });

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/** Floor tiles: plain vitrified tiles with thin grout. */
function tiles(base: string, grout: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = grout;
  g.lineWidth = 3;
  g.strokeRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** Shelving: uprights, a back and shelves, in wood or white enamel. */
function shelving(w: number, h: number, d: number, levels: number[], mat: MeshStandardMaterial) {
  const g = new Group();
  const back = new Mesh(new BoxGeometry(w, h, 0.02), mat);
  back.position.set(0, h / 2, -d / 2 + 0.01);
  g.add(back);
  for (const x of [-1, 1]) {
    const side = new Mesh(new BoxGeometry(0.03, h, d), mat);
    side.position.set(x * (w / 2 - 0.015), h / 2, 0);
    g.add(side);
  }
  for (const y of levels) {
    const shelf = new Mesh(new BoxGeometry(w - 0.06, 0.025, d - 0.02), mat);
    shelf.position.set(0, y, 0.01);
    g.add(shelf);
  }
  shadows(g);
  return g;
}

/** Fills shelves with boxes from a palette; returns the slots so items can be picked. */
function stock(
  parent: Group,
  w: number,
  d: number,
  levels: number[],
  colors: string[],
  seed: number,
  size: [number, number, number],
) {
  const r = rng(seed);
  const slots: { pos: Vector3; size: Vector3; color: Color }[] = [];
  for (const y of levels) {
    let x = -w / 2 + 0.06;
    while (x < w / 2 - 0.08) {
      const sw = size[0] * (0.7 + r() * 0.6);
      const sh = size[1] * (0.7 + r() * 0.6);
      const sd = size[2] * (0.8 + r() * 0.4);
      if (x + sw > w / 2 - 0.05) break;
      slots.push({
        pos: new Vector3(x + sw / 2, y + 0.0125 + sh / 2, -d / 2 + 0.04 + sd / 2),
        size: new Vector3(sw, sh, sd),
        color: new Color(colors[Math.floor(r() * colors.length)]),
      });
      x += sw + 0.008 + r() * 0.012;
    }
  }
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.7 }), slots.length);
  const m = new Matrix4();
  slots.forEach((s, i) => {
    m.makeScale(s.size.x, s.size.y, s.size.z).setPosition(s.pos);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, s.color);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return { mesh, slots };
}

/** The counter: a cabinet with a laminate top. */
function counter(w: number, h: number, d: number, body: MeshStandardMaterial, top: MeshStandardMaterial) {
  const g = new Group();
  const cab = new Mesh(new BoxGeometry(w, h - 0.04, d - 0.04), body);
  cab.position.y = (h - 0.04) / 2;
  const slab = new Mesh(new RoundedBoxGeometry(w + 0.04, 0.04, d, 2, 0.008), top);
  slab.position.y = h - 0.02;
  const kick = new Mesh(new BoxGeometry(w - 0.02, 0.08, 0.02), new MeshStandardMaterial({ color: 0x2a2724, roughness: 0.6 }));
  kick.position.set(0, 0.04, (d - 0.04) / 2 + 0.005);
  g.add(cab, slab, kick);
  shadows(g);
  return g;
}

// ============================================================ Shop

function ledgerPages() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 340;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f1e9d6";
  g.fillRect(0, 0, 512, 340);
  g.strokeStyle = "rgba(180,60,50,0.55)";
  g.lineWidth = 2;
  for (const x of [40, 210, 296, 472]) {
    g.beginPath();
    g.moveTo(x, 10);
    g.lineTo(x, 330);
    g.stroke();
  }
  g.strokeStyle = "rgba(60,90,140,0.25)";
  g.lineWidth = 1;
  for (let y = 30; y < 330; y += 18) {
    g.beginPath();
    g.moveTo(8, y);
    g.lineTo(504, y);
    g.stroke();
  }
  // Handwritten entries, as ink strokes (no legible text).
  const r = rng(5);
  g.strokeStyle = "#23304f";
  g.lineWidth = 1.6;
  for (let row = 0; row < 12; row++) {
    for (const [x0, w] of [
      [48, 120 + r() * 30],
      [304, 110 + r() * 30],
    ]) {
      const y = 44 + row * 18;
      g.beginPath();
      for (let x = x0; x < x0 + w; x += 4) g.lineTo(x, y - 3 + Math.sin(x * 0.7 + row) * 2.5 + r() * 1.5);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(222, 40 + row * 18);
    g.lineTo(282 - r() * 20, 40 + row * 18);
    g.stroke();
  }
  // The centre gutter.
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fillRect(250, 0, 12, 340);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function receiptTexture() {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7f6f1";
  g.fillRect(0, 0, 160, 512);
  g.fillStyle = "#3c3c3c";
  const r = rng(9);
  g.fillRect(40, 20, 80, 8);
  g.fillRect(28, 36, 104, 4);
  g.fillRect(14, 60, 132, 1);
  for (let i = 0; i < 12; i++) {
    const y = 74 + i * 22;
    g.fillRect(14, y, 60 + r() * 30, 5);
    g.fillRect(118, y, 28, 5);
  }
  g.fillRect(14, 350, 132, 1);
  g.fillRect(14, 362, 50, 7);
  g.fillRect(104, 362, 42, 7);
  for (let i = 0; i < 26; i++) g.fillRect(24 + i * 4.4, 400, r() > 0.4 ? 2 : 1, 40);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export async function buildShop(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [box] = await Promise.all([ctx.model("cardboard_box_01")]);

  const floorTex = tiles("#d9d2c4", "#b9b0a0");
  floorTex.repeat.set(5, 3);
  const floor = new Mesh(new BoxGeometry(2.6, 0.1, 1.7), new MeshStandardMaterial({ map: floorTex, roughness: 0.45 }));
  floor.position.y = -0.05;
  floor.receiveShadow = floor.castShadow = true;
  root.add(floor);

  // Shelves behind the counter.
  const wood = new MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.7 });
  const levels = [0.36, 0.68, 1.0, 1.32];
  const shelves = shelving(2.1, 1.5, 0.38, levels, wood);
  shelves.position.set(0, 0, -0.62);
  root.add(shelves);
  stock(shelves, 2.1, 0.38, levels.slice(1), ["#d9a441", "#c24a32", "#3f7d5a", "#e8dcc2", "#2f5d8a", "#e07a2e", "#f0e6d0"], 3, [0.09, 0.14, 0.12]);
  // Sacks of grain on the bottom shelf, as cardboard cartons (Poly Haven).
  for (let i = 0; i < 4; i++) {
    const b = box.clone();
    fit(b, 0.28);
    b.position.add(new Vector3(-0.78 + i * 0.5, 0.36 - 0.35 + 0.0125, -0.62));
    b.rotation.y = (i % 2 ? 0.1 : -0.08);
    root.add(b);
  }

  // The counter.
  const body = new MeshStandardMaterial({ color: 0x6b4428, roughness: 0.65 });
  const top = new MeshStandardMaterial({ color: 0x2f2b27, roughness: 0.35, metalness: 0.05 });
  const H = 0.92;
  const desk = counter(1.7, H, 0.6, body, top);
  desk.position.set(0, 0, 0.22);
  root.add(desk);

  // Glass jars of grains and pulses at the left of the counter.
  const grains = ["#e7c98f", "#c99a3c", "#9b3f2a", "#d9b65a"];
  const glass = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false });
  const lid = new MeshStandardMaterial({ color: 0xb23a2a, roughness: 0.5 });
  grains.forEach((col, i) => {
    const x = -0.72 + i * 0.13;
    const fill = new Mesh(new CylinderGeometry(0.048, 0.048, 0.14, 24), new MeshStandardMaterial({ color: col, roughness: 0.95 }));
    fill.position.set(x, H + 0.07, 0.08);
    const jar = new Mesh(new CylinderGeometry(0.055, 0.055, 0.2, 24, 1, true), glass);
    jar.position.set(x, H + 0.1, 0.08);
    const cap = new Mesh(new CylinderGeometry(0.057, 0.057, 0.03, 24), lid);
    cap.position.set(x, H + 0.215, 0.08);
    for (const m of [fill, cap]) m.castShadow = m.receiveShadow = true;
    root.add(fill, jar, cap);
  });

  // The bahi-khata: red cloth covers, open, the pages ruled and written in.
  const ledger = new Group();
  const cloth = new MeshStandardMaterial({ color: 0xa3231f, roughness: 0.9 });
  const coverL = new Mesh(new BoxGeometry(0.2, 0.012, 0.3), cloth);
  coverL.position.set(-0.1, 0.006, 0);
  coverL.rotation.z = 0.04;
  const coverR = coverL.clone();
  coverR.position.x = 0.1;
  coverR.rotation.z = -0.04;
  const pages = new Mesh(new PlaneGeometry(0.39, 0.285), new MeshStandardMaterial({ map: ledgerPages(), roughness: 0.9 }));
  pages.rotation.x = -Math.PI / 2;
  pages.position.y = 0.0135;
  const tie = new Mesh(new BoxGeometry(0.008, 0.002, 0.34), new MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.6 }));
  tie.position.set(0, 0.0145, 0);
  ledger.add(coverL, coverR, pages, tie);
  shadows(ledger);
  ledger.position.set(-0.05, H, 0.24);
  ledger.rotation.y = -0.12;
  root.add(ledger);
  // A pen on the ledger.
  const pen = new Mesh(new CylinderGeometry(0.004, 0.004, 0.14, 10), new MeshStandardMaterial({ color: 0x1f2a44, roughness: 0.4 }));
  pen.rotation.set(Math.PI / 2, 0, 0.9);
  pen.position.set(0.1, H + 0.019, 0.27);
  pen.castShadow = true;
  root.add(pen);
  // A phone beside the ledger, face down: the book is moving onto it.
  const phone = new Mesh(new RoundedBoxGeometry(0.075, 0.008, 0.155, 3, 0.006), new MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.8, roughness: 0.35 }));
  phone.position.set(0.28, H + 0.004, 0.28);
  phone.rotation.y = 0.3;
  phone.castShadow = true;
  root.add(phone);

  // A receipt printer printing a bill.
  const printer = new Group();
  const pbody = new Mesh(new RoundedBoxGeometry(0.15, 0.11, 0.19, 3, 0.012), new MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.5 }));
  pbody.position.y = 0.055;
  const slot = new Mesh(new BoxGeometry(0.09, 0.004, 0.01), new MeshStandardMaterial({ color: 0x050505 }));
  slot.position.set(0, 0.105, 0.04);
  printer.add(pbody, slot);
  shadows(printer);
  printer.position.set(0.58, H, 0.12);
  printer.rotation.y = -0.4;
  root.add(printer);
  const RW = 0.08;
  const RL = 0.26;
  const rtex = receiptTexture();
  const receipt = new Mesh(new PlaneGeometry(RW, RL), new MeshStandardMaterial({ map: rtex, roughness: 0.8, side: 2 }));
  receipt.castShadow = true;
  const rpivot = new Group();
  rpivot.position.set(0, 0.107, 0.045);
  rpivot.add(receipt);
  printer.add(rpivot);

  const setReceipt = (k: number) => {
    // The paper feeds up out of the slot, curling forward as it lengthens.
    const len = Math.max(0.001, k) * RL;
    receipt.scale.y = Math.max(0.001, k);
    receipt.position.set(0, len / 2, 0);
    rtex.offset.y = 1 - k;
    rtex.repeat.y = k;
    rpivot.rotation.x = -0.2 - k * 0.5;
  };
  setReceipt(ctx.still ? 1 : 0);

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.9,
    exposure: 1.05,
    frame: { target: new Vector3(0, 0.74, 0), radius: 1.3, yaw: 0.46, pitch: 0.42, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.4, 1, 0.7), intensity: 2.2, color: 0xfff0dc, box: 1.8 },
    hemi: { sky: 0xfff3e2, ground: 0x4a3a2c, intensity: 0.5 },
    ground: { y: -0.1, size: 8, opacity: ctx.dark ? 0.5 : 0.18 },
    update(t) {
      if (ctx.still) return;
      // A bill every eight seconds: two seconds printing, then it is torn off.
      const c = t % 8;
      const k = c < 2 ? c / 2 : c < 6.5 ? 1 : 0;
      setReceipt(k);
    },
  };
}

// ============================================================ Pharmacy

export async function buildPharmacy(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [crate] = await Promise.all([ctx.model("plastic_crate_01")]);
  const { palette } = ctx;

  const floorTex = tiles("#e4e6e5", "#c3c7c6");
  floorTex.repeat.set(5, 3);
  const floor = new Mesh(new BoxGeometry(2.6, 0.1, 1.7), new MeshStandardMaterial({ map: floorTex, roughness: 0.4 }));
  floor.position.y = -0.05;
  floor.receiveShadow = floor.castShadow = true;
  root.add(floor);

  const enamel = new MeshStandardMaterial({ color: 0xb9c9c1, roughness: 0.5 });
  const levels = [0.36, 0.6, 0.84, 1.08, 1.32];
  const shelves = shelving(2.1, 1.5, 0.32, levels, enamel);
  shelves.position.set(0, 0, -0.62);
  root.add(shelves);
  // Medicine cartons: white with a coloured band, the way generic packs look.
  const packs = stock(shelves, 2.1, 0.32, levels, ["#f4f4f2", "#f4f4f2", "#e9f1f4", "#f6efe6"], 7, [0.07, 0.1, 0.1]);
  const bands = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.6 }), packs.slots.length);
  const bandColors = ["#2f7d6b", "#c94a3c", "#2f5d8a", "#d99a2b", "#6b4c9a"].map((c) => new Color(c));
  const m4 = new Matrix4();
  const r = rng(13);
  packs.slots.forEach((s, i) => {
    m4.makeScale(s.size.x + 0.002, s.size.y * 0.22, s.size.z + 0.002).setPosition(s.pos.x, s.pos.y + s.size.y * 0.18, s.pos.z);
    bands.setMatrixAt(i, m4);
    bands.setColorAt(i, bandColors[Math.floor(r() * bandColors.length)]);
  });
  bands.castShadow = true;
  shelves.add(bands);

  // The dispensary counter, white with a green-grey top.
  const H = 0.95;
  const desk = counter(1.7, H, 0.6, new MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.5 }), new MeshStandardMaterial({ color: 0x5f6f69, roughness: 0.35 }));
  desk.position.set(0, 0, 0.22);
  root.add(desk);
  // The shop around them: a painted back wall with a lit cross sign above the
  // shelves, a side wall, shelf-edge strips, and amber bottles on the top.
  const paint = new MeshStandardMaterial({ color: 0xd2e0d8, roughness: 0.92 });
  const wallB = new Mesh(new BoxGeometry(2.6, 2.05, 0.06), paint);
  wallB.position.set(0, 1.025, -0.83);
  const wallS = new Mesh(new BoxGeometry(0.06, 2.05, 1.7), paint);
  wallS.position.set(-1.33, 1.025, 0);
  for (const w of [wallB, wallS]) {
    w.receiveShadow = true;
    w.castShadow = true;
    root.add(w);
  }
  const skirt = new MeshStandardMaterial({ color: 0x3f4a46, roughness: 0.6 });
  const skB = new Mesh(new BoxGeometry(2.6, 0.08, 0.012), skirt);
  skB.position.set(0, 0.04, -0.797);
  const skS = new Mesh(new BoxGeometry(0.012, 0.08, 1.7), skirt);
  skS.position.set(-1.297, 0.04, 0);
  root.add(skB, skS);
  const sign = new Group();
  const box = new Mesh(new RoundedBoxGeometry(1.3, 0.26, 0.07, 2, 0.02), new MeshStandardMaterial({ color: 0xf7f8f6, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.18 }));
  const lit = new MeshStandardMaterial({ color: 0x2e9a5b, emissive: 0x2e9a5b, emissiveIntensity: 0.9, roughness: 0.4 });
  const ca = new Mesh(new BoxGeometry(0.15, 0.045, 0.012), lit);
  const cb = new Mesh(new BoxGeometry(0.045, 0.15, 0.012), lit);
  ca.position.set(-0.48, 0, 0.04);
  cb.position.set(-0.48, 0, 0.04);
  // three plain bars where a name would be (no brand)
  for (let i = 0; i < 3; i++) {
    const bar = new Mesh(new BoxGeometry([0.62, 0.48, 0.3][i], 0.026, 0.008), new MeshStandardMaterial({ color: 0x3f4a46, roughness: 0.5 }));
    bar.position.set(-0.3 + [0.62, 0.48, 0.3][i] / 2, 0.06 - i * 0.055, 0.038);
    sign.add(bar);
  }
  sign.add(box, ca, cb);
  sign.position.set(0, 1.73, -0.78);
  root.add(sign);
  const strip = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const stripG = new MeshStandardMaterial({ color: 0x2e9a5b, roughness: 0.5 });
  for (const y of levels) {
    const st = new Mesh(new BoxGeometry(2.02, 0.03, 0.006), strip);
    st.position.set(0, y - 0.004, -0.62 + 0.16 + 0.003);
    const sg = new Mesh(new BoxGeometry(2.02, 0.006, 0.007), stripG);
    sg.position.set(0, y + 0.008, -0.62 + 0.16 + 0.004);
    root.add(st, sg);
  }
  const amber = new MeshPhysicalMaterial({ color: 0x8a4a12, roughness: 0.18, transparent: true, opacity: 0.85, clearcoat: 1 });
  const capMat = new MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.4 });
  const bottles = new InstancedMesh(new CylinderGeometry(0.028, 0.028, 0.1, 14), amber, 18);
  const caps = new InstancedMesh(new CylinderGeometry(0.022, 0.022, 0.022, 12), capMat, 18);
  for (let i = 0; i < 18; i++) {
    const x = -0.94 + i * 0.11 + (r() - 0.5) * 0.02;
    const sc = 0.8 + r() * 0.5;
    m4.makeScale(sc, sc, sc).setPosition(x, 1.5 + 0.05 * sc, -0.62 + (r() - 0.5) * 0.06);
    bottles.setMatrixAt(i, m4);
    m4.makeScale(sc, sc, sc).setPosition(x, 1.5 + 0.111 * sc, -0.62 + 0);
    caps.setMatrixAt(i, m4);
  }
  bottles.castShadow = caps.castShadow = true;
  root.add(bottles, caps);

  // The counter front: three panels, a dark kick, and on the top a glass case
  // of packs and a card terminal.
  const panelMat = new MeshStandardMaterial({ color: 0xe6e8e5, roughness: 0.55 });
  for (let i = 0; i < 3; i++) {
    const p = new Mesh(new RoundedBoxGeometry(0.5, H - 0.24, 0.014, 2, 0.006), panelMat);
    p.position.set(-0.55 + i * 0.55, 0.12 + (H - 0.24) / 2 + 0.02, 0.22 + 0.29);
    p.castShadow = true;
    root.add(p);
  }
  const glass = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 0, transparent: true, opacity: 0.22, clearcoat: 1 });
  const caseG = new Mesh(new BoxGeometry(0.46, 0.2, 0.26), glass);
  caseG.position.set(0.5, H + 0.1, 0.18);
  root.add(caseG);
  const caseFrame = new MeshStandardMaterial({ color: 0x9aa3a0, roughness: 0.3, metalness: 0.7 });
  for (const [x, z] of [[-0.23, -0.13], [0.23, -0.13], [-0.23, 0.13], [0.23, 0.13]]) {
    const post = new Mesh(new BoxGeometry(0.012, 0.2, 0.012), caseFrame);
    post.position.set(0.5 + x, H + 0.1, 0.18 + z);
    root.add(post);
  }
  const shown = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.6 }), 8);
  for (let i = 0; i < 8; i++) {
    m4.makeScale(0.07, 0.04 + r() * 0.06, 0.05).setPosition(0.32 + (i % 4) * 0.11, H + 0.035, 0.11 + Math.floor(i / 4) * 0.12);
    shown.setMatrixAt(i, m4);
    shown.setColorAt(i, i % 3 === 0 ? bandColors[i % bandColors.length] : new Color("#f4f4f2"));
  }
  shown.castShadow = true;
  root.add(shown);
  const term = new Mesh(new RoundedBoxGeometry(0.08, 0.025, 0.14, 2, 0.008), new MeshStandardMaterial({ color: 0x1e2224, roughness: 0.4 }));
  term.position.set(-0.12, H + 0.013, 0.3);
  term.rotation.y = 0.3;
  const keys = new Mesh(new PlaneGeometry(0.06, 0.07), new MeshStandardMaterial({ color: 0x3a4246, roughness: 0.3, emissive: 0x7fc9ff, emissiveIntensity: 0.12 }));
  keys.rotation.set(-Math.PI / 2, 0, 0.3);
  keys.position.set(-0.12, H + 0.0265, 0.3);
  term.castShadow = true;
  root.add(term, keys);

  // A green cross on the counter front.
  const cross = new Group();
  const crossMat = new MeshStandardMaterial({ color: 0x2e9a5b, roughness: 0.5, emissive: 0x0c3a1f });
  const a = new Mesh(new BoxGeometry(0.16, 0.05, 0.01), crossMat);
  const b = new Mesh(new BoxGeometry(0.05, 0.16, 0.01), crossMat);
  cross.add(a, b);
  cross.position.set(-0.55, 0.62, 0.525);
  root.add(cross);

  // A prescription on the counter.
  const rx = document.createElement("canvas");
  rx.width = 256;
  rx.height = 360;
  const g = rx.getContext("2d")!;
  g.fillStyle = "#fbfaf6";
  g.fillRect(0, 0, 256, 360);
  g.fillStyle = "#2f5d8a";
  g.fillRect(0, 0, 256, 34);
  g.fillStyle = "#23304f";
  g.font = "italic 700 46px Georgia, serif";
  g.fillText("Rx", 18, 92);
  g.strokeStyle = "#23304f";
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    for (let x = 30; x < 200 - i * 12; x += 4) g.lineTo(x, 130 + i * 34 + Math.sin(x * 0.5 + i) * 3);
    g.stroke();
  }
  const rxTex = new CanvasTexture(rx);
  rxTex.colorSpace = SRGBColorSpace;
  const paper = new Mesh(new PlaneGeometry(0.15, 0.21), new MeshStandardMaterial({ map: rxTex, roughness: 0.9 }));
  paper.rotation.set(-Math.PI / 2, 0, 0.2);
  paper.position.set(-0.4, H + 0.001, 0.26);
  paper.receiveShadow = true;
  root.add(paper);

  // The order carton, its flaps, and the delivery crate (Poly Haven).
  const cardboard = new MeshStandardMaterial({ color: 0xc49a66, roughness: 0.85 });
  const carton = new Group();
  const CW = 0.24;
  const CD = 0.18;
  const CH = 0.12;
  const cbase = new Mesh(new BoxGeometry(CW, 0.004, CD), cardboard);
  cbase.position.y = 0.002;
  carton.add(cbase);
  for (const [w, d, x, z] of [
    [CW, 0.004, 0, -CD / 2],
    [CW, 0.004, 0, CD / 2],
    [0.004, CD, -CW / 2, 0],
    [0.004, CD, CW / 2, 0],
  ] as const) {
    const wall = new Mesh(new BoxGeometry(w, CH, d), cardboard);
    wall.position.set(x, CH / 2, z);
    carton.add(wall);
  }
  const flaps: Group[] = [];
  for (const side of [-1, 1]) {
    const hinge = new Group();
    hinge.position.set(0, CH, side * (CD / 2));
    const flap = new Mesh(new BoxGeometry(CW, 0.004, CD / 2), cardboard);
    flap.position.z = -side * (CD / 4);
    hinge.add(flap);
    carton.add(hinge);
    flaps.push(hinge);
  }
  const tape = new Mesh(new BoxGeometry(0.05, 0.002, CD + 0.01), new MeshStandardMaterial({ color: palette.ember, roughness: 0.4 }));
  tape.position.set(0, CH + 0.004, 0);
  carton.add(tape);
  shadows(carton);
  root.add(carton);
  fit(crate, 0.42);
  crate.position.add(new Vector3(0.74, 0, 0.62));
  crate.rotation.y = -0.2;
  root.add(crate);

  // Items for the order: three packs that travel from the shelves to the carton.
  const items: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const it = new Mesh(new BoxGeometry(0.07, 0.1, 0.045), new MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.6 }));
    const band = new Mesh(new BoxGeometry(0.072, 0.024, 0.047), new MeshStandardMaterial({ color: bandColors[i * 2 % bandColors.length], roughness: 0.6 }));
    band.position.y = 0.018;
    it.add(band);
    shadows(it);
    root.add(it);
    items.push(it);
  }
  root.updateMatrixWorld(true);
  const picks = [5, 17, 29].map((n) => packs.slots[n % packs.slots.length].pos.clone().add(shelves.position));
  const CARTON = new Vector3(0.18, H, 0.26);
  const CRATE = new Vector3(0.74, 0.24, 0.62);
  const slotIn = (i: number) => CARTON.clone().add(new Vector3(-0.07 + i * 0.07, 0.052, 0));

  const tmp = new Vector3();
  const arc = (from: Vector3, to: Vector3, k: number, h: number) => {
    const e = k * k * (3 - 2 * k);
    tmp.copy(from).lerp(to, e);
    tmp.y += Math.sin(k * Math.PI) * h;
    return tmp;
  };
  /** One order in 9 s: three picks, flaps fold, tape, carton to the crate. */
  const pose = (c: number) => {
    items.forEach((it, i) => {
      const t0 = 0.4 + i * 1.3;
      const k = Math.min(1, Math.max(0, (c - t0) / 1.1));
      if (c < 7.2) {
        it.visible = c >= t0 - 0.01 || k > 0;
        it.position.copy(k > 0 ? arc(picks[i], slotIn(i), k, 0.25) : picks[i]);
        it.rotation.set(0, k * 0.3, 0);
      } else it.visible = false;
    });
    const fold = Math.min(1, Math.max(0, (c - 4.6) / 0.8));
    flaps[0].rotation.x = (1 - fold) * -2.2;
    flaps[1].rotation.x = (1 - fold) * 2.2;
    tape.visible = c > 5.6;
    tape.scale.z = Math.min(1, Math.max(0.01, (c - 5.6) / 0.5));
    const go = Math.min(1, Math.max(0, (c - 6.4) / 1.2));
    carton.position.copy(go > 0 ? arc(CARTON, CRATE, go, 0.3) : CARTON);
    carton.visible = c < 7.7;
    // The packs ride inside the carton once it is closed.
    if (c >= 5.4 && c < 7.2) items.forEach((it, i) => it.position.copy(carton.position).add(new Vector3(-0.07 + i * 0.07, 0.052, 0)));
  };
  pose(ctx.still ? 3.9 : 0);

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.7,
    exposure: 1.0,
    frame: { target: new Vector3(0.05, 0.74, 0.05), radius: 1.3, yaw: 0.44, pitch: 0.42, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.4, 1, 0.7), intensity: 2.2, color: 0xfff6ec, box: 1.8 },
    hemi: { sky: 0xf4f8ff, ground: 0x4a4a44, intensity: 0.5 },
    ground: { y: -0.1, size: 8, opacity: ctx.dark ? 0.5 : 0.18 },
    update(t) {
      if (ctx.still) return;
      pose(t % 9);
    },
  };
}
