/**
 * Our products: a working desk. A laptop opens and an external display stands
 * behind it, each showing the public product pages (the captures in
 * /public/products, the same images the product plates use), switching from
 * one product to the next. The hardware is modelled here, unbranded, because
 * no CC0 model of a current laptop or display exists that would not carry
 * someone else's design; the desk dressing (a succulent, notepads, stationery)
 * is from Poly Haven (CC0) and the oak veneer is a Poly Haven texture (CC0).
 * Tap or click to move to the next product.
 */
import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit } from "./stageRuntime";

const PRODUCTS = ["steelos", "outpilot", "performnicely", "recruitnicely"];
const DESK = { w: 1.5, d: 0.85, t: 0.036 };

/** Anodised aluminium, a little darker than silver so the screens lead. */
function aluminium() {
  return new MeshStandardMaterial({ color: 0x8d9095, metalness: 1, roughness: 0.34 });
}

function keyboard() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 400;
  const g = c.getContext("2d")!;
  g.fillStyle = "#26282b";
  g.fillRect(0, 0, 1024, 400);
  const rows = [14, 14, 13, 12, 11];
  const pad = 10;
  const kh = (400 - pad * 7) / 6;
  g.fillStyle = "#121315";
  // Function row: short keys.
  for (let i = 0; i < 14; i++) g.fillRect(pad + i * (1004 / 14), pad, 1004 / 14 - pad, kh * 0.55);
  rows.forEach((n, r) => {
    const y = pad * 2 + kh * 0.55 + r * (kh + pad);
    const w = (1024 - pad * (n + 1)) / n;
    for (let i = 0; i < n; i++) {
      if (r === 4 && i > 2 && i < 8) continue; // space bar below
      g.fillRect(pad + i * (w + pad), y, w, kh);
    }
    if (r === 4) g.fillRect(pad + 3 * (w + pad), y, w * 5 + pad * 4, kh);
  });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A screen: the product page, shown unlit and untouched, under a sheet of glass. */
function screen(w: number, h: number) {
  const mat = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const face = new Mesh(new PlaneGeometry(w, h), mat);
  const glass = new Mesh(
    new PlaneGeometry(w, h),
    new MeshStandardMaterial({ color: 0x000000, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false }),
  );
  glass.position.z = 0.0004;
  const g = new Group();
  g.add(face, glass);
  return { group: g, mat };
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const size = ctx.tier === 2 ? 1600 : 900;
  const [plant, pads, stationery, oak, oakRough, ...shots] = await Promise.all([
    ctx.model("potted_plant_04"),
    ctx.model("office_notepads"),
    ctx.model("stationery_supplies"),
    ctx.texture("/3d/tex/oak-veneer.webp", true),
    ctx.texture("/3d/tex/oak-veneer-rough.webp", false),
    ...PRODUCTS.map((p) => ctx.texture(`/products/${p}-${size}.webp`, true)),
  ]);
  const aniso = ctx.renderer.capabilities.getMaxAnisotropy();
  for (const t of shots as Texture[]) t.anisotropy = Math.min(8, aniso);
  for (const t of [oak, oakRough]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(1.5, 0.85);
    t.anisotropy = Math.min(8, aniso);
  }

  // ---------- The desk ----------
  const desk = new Mesh(
    new RoundedBoxGeometry(DESK.w, DESK.t, DESK.d, 3, 0.008),
    new MeshStandardMaterial({ color: 0xcdb69c, map: oak, roughnessMap: oakRough, roughness: 0.9, metalness: 0 }),
  );
  desk.position.set(0, -DESK.t / 2, -0.12);
  desk.castShadow = true;
  desk.receiveShadow = true;
  root.add(desk);

  // ---------- The display ----------
  const display = new Group();
  const alu = aluminium();
  const dark = new MeshStandardMaterial({ color: 0x0b0c0d, metalness: 0.2, roughness: 0.4 });
  const PW = 0.62;
  const PH = 0.39;
  const panel = new Mesh(new RoundedBoxGeometry(PW, PH, 0.018, 3, 0.006), alu);
  panel.position.set(0, 0.37, 0);
  const bezel = new Mesh(new PlaneGeometry(PW - 0.008, PH - 0.008), dark);
  bezel.position.set(0, 0.37, 0.0092);
  const dScreen = screen(0.6, 0.375);
  dScreen.group.position.set(0, 0.372, 0.0096);
  const neck = new Mesh(new RoundedBoxGeometry(0.06, 0.3, 0.016, 2, 0.004), alu);
  neck.position.set(0, 0.17, -0.035);
  neck.rotation.x = -0.08;
  const foot = new Mesh(new RoundedBoxGeometry(0.24, 0.008, 0.19, 2, 0.003), alu);
  foot.position.set(0, 0.004, -0.02);
  display.add(panel, bezel, dScreen.group, neck, foot);
  display.position.set(-0.28, 0, -0.36);
  display.rotation.y = 0.2;
  root.add(display);

  // ---------- The laptop ----------
  const laptop = new Group();
  const LW = 0.357;
  const LD = 0.248;
  const base = new Mesh(new RoundedBoxGeometry(LW, 0.0155, LD, 3, 0.005), alu);
  base.position.y = 0.00775;
  const keys = new Mesh(new PlaneGeometry(0.3, 0.115), new MeshStandardMaterial({ map: keyboard(), roughness: 0.75 }));
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.0156, -0.04);
  const pad = new Mesh(new PlaneGeometry(0.13, 0.08), new MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.6, roughness: 0.28 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.0156, 0.072);
  const hinge = new Group();
  hinge.position.set(0, 0.0155, -LD / 2);
  const lid = new Mesh(new RoundedBoxGeometry(LW, 0.007, LD, 3, 0.003), alu);
  lid.position.set(0, 0.0035, LD / 2);
  // The inner face: black glass edge to edge, the picture inset with a deeper chin.
  const inner = new Mesh(new PlaneGeometry(LW - 0.006, LD - 0.006), dark);
  inner.rotation.x = Math.PI / 2;
  inner.position.set(0, -0.0002, LD / 2);
  const lScreen = screen(0.335, 0.209);
  lScreen.group.rotation.x = Math.PI / 2;
  lScreen.group.position.set(0, -0.0004, LD / 2 + 0.008);
  hinge.add(lid, inner, lScreen.group);
  laptop.add(base, keys, pad, hinge);
  laptop.position.set(0.17, 0, 0.04);
  laptop.rotation.y = -0.32;
  root.add(laptop);

  for (const m of [panel, neck, foot, base, lid]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }

  // ---------- Dressing (Poly Haven, CC0) ----------
  fit(plant, 0.19);
  plant.position.add(new Vector3(-0.6, 0, -0.38));
  fit(pads, 0.3);
  pads.rotation.y = 0.35;
  pads.position.add(new Vector3(-0.42, 0, 0.14));
  fit(stationery, 0.2);
  stationery.rotation.y = -0.5;
  stationery.position.add(new Vector3(0.5, 0, -0.32));
  root.add(plant, pads, stationery);

  // ---------- Products on the screens ----------
  let index = 0;
  const show = () => {
    dScreen.mat.map = shots[index % PRODUCTS.length] as Texture;
    lScreen.mat.map = shots[(index + 2) % PRODUCTS.length] as Texture;
    dScreen.mat.needsUpdate = true;
    lScreen.mat.needsUpdate = true;
  };
  show();
  /** Seconds left in a screen change (they dim, change and come back). */
  let switching = 0;
  let swapped = false;
  let next = 6;
  const OPEN = (108 * Math.PI) / 180;
  hinge.rotation.x = ctx.still ? -OPEN : -0.12;

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.9,
    exposure: 1.0,
    frame: { target: new Vector3(0, 0.12, -0.12), radius: 0.9, yaw: 0.3, pitch: 0.3, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.6, 1, 0.55), intensity: 2.2, color: 0xfff1e0, box: 1.4 },
    ground: { y: -DESK.t - 0.06, size: 6, opacity: ctx.dark ? 0.45 : 0.18 },
    hemi: { sky: 0xfff6ec, ground: 0x4a3a2c, intensity: 0.45 },
    tap() {
      if (switching <= 0) {
        switching = 0.5;
        swapped = false;
      }
    },
    update(t, dt) {
      // The lid opens once, as the scene arrives.
      const k = Math.min(1, Math.max(0, (t - 0.3) / 1.6));
      const e = 1 - Math.pow(1 - k, 3);
      hinge.rotation.x = ctx.still ? -OPEN : -(0.12 + (OPEN - 0.12) * e);
      if (!ctx.still && t > next && switching <= 0) {
        switching = 0.5;
        swapped = false;
      }
      if (switching > 0) {
        switching -= dt;
        const p = 1 - Math.max(0, switching) / 0.5;
        if (p >= 0.5 && !swapped) {
          index++;
          show();
          swapped = true;
          next = t + 6;
        }
        const dim = Math.abs(p - 0.5) * 2;
        dScreen.mat.color.setScalar(0.15 + 0.85 * dim);
        lScreen.mat.color.setScalar(0.15 + 0.85 * dim);
      }
    },
  };
}
