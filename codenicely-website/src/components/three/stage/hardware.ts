/**
 * Data-centre hardware for the enterprise server room, modelled to the real
 * standards it imitates: 19-inch racks in 44.45 mm units, 600 mm raised-floor
 * tiles on pedestals, ladder trays overhead.
 *
 * Unit fronts are drawn once into one canvas atlas (no downloads) and laid on
 * instanced planes, one draw per kind of unit: compute nodes with their drive
 * bays, storage shelves with twelve caddies, 48-port switches, patch panels,
 * a UPS with its display, blanking panels and brush cable managers. The same
 * canvas doubles as a bump map, so ports read as holes and handles stand
 * proud. Every status light is one instance of a single mesh and has a role
 * (power, health, drive activity, port link, UPS load), so the room can be
 * driven as a whole.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries as mergeRaw } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Merges parts whether or not they are indexed (rounded boxes are not; boxes are). */
function mergeGeometries(list: BufferGeometry[]) {
  const mixed = list.some((g) => g.index) && list.some((g) => !g.index);
  return mergeRaw(mixed ? list.map((g) => (g.index ? g.toNonIndexed() : g)) : list);
}

export const U = 0.0445;
export const RACK = { W: 0.6, H: 1.42, D: 0.78, base: 0.08 };
const FACE_W = 0.47;

export type UnitKind = "compute" | "storage" | "switch" | "patch" | "blank" | "manager" | "ups";
const HEIGHT: Record<UnitKind, number> = { compute: 1, storage: 2, switch: 1, patch: 1, blank: 1, manager: 1, ups: 2 };
export type LedRole = "power" | "health" | "drive" | "port" | "load";
export type Led = { role: LedRole; rack: number; y: number; seed: number };

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------- the atlas

const PX = 1024 / FACE_W; // pixels per metre across a front
const ROW = 96; // one rack unit, in atlas pixels
const ROWS: Record<UnitKind, number> = { compute: 0, switch: 1, patch: 2, blank: 3, manager: 4, storage: 5, ups: 7 };
type Atlas = { map: CanvasTexture; glow: CanvasTexture; size: number };
let atlas: Atlas | null = null;

/** Draws every kind of unit front into one 1024 px atlas, with a separate glow layer for the UPS display. */
function faceAtlas(): Atlas {
  if (atlas) return atlas;
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const gc = document.createElement("canvas");
  gc.width = gc.height = size;
  const glow = gc.getContext("2d")!;
  glow.fillStyle = "#000";
  glow.fillRect(0, 0, size, size);
  const r = rng(21);
  const m = (metres: number) => metres * PX;

  const plate = (y0: number, h: number, tone = 44) => {
    g.fillStyle = `rgb(${tone},${tone + 2},${tone + 6})`;
    g.fillRect(0, y0, size, h);
    // A brushed finish: fine horizontal streaks.
    for (let i = 0; i < h * 6; i++) {
      const v = tone + (r() - 0.5) * 14;
      g.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
      g.fillRect(r() * size, y0 + r() * h, 30 + r() * 120, 1);
    }
    // Rack ears with their two thumbscrews, and a shadow line where the front meets them.
    for (const x of [0, size - m(0.022)]) {
      g.fillStyle = `rgb(${tone + 14},${tone + 16},${tone + 20})`;
      g.fillRect(x, y0, m(0.022), h);
      for (const fy of h > ROW ? [0.25, 0.75] : [0.5]) {
        const cx = x + m(0.011);
        const cy = y0 + h * fy;
        g.fillStyle = "#8d9298";
        g.beginPath();
        g.arc(cx, cy, 7, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#3a3d42";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx - 4, cy);
        g.lineTo(cx + 4, cy);
        g.stroke();
      }
    }
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fillRect(m(0.022), y0, 2, h);
    g.fillRect(size - m(0.022) - 2, y0, 2, h);
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fillRect(0, y0, size, 1);
    g.fillStyle = "rgba(0,0,0,0.6)";
    g.fillRect(0, y0 + h - 2, size, 2);
  };
  const hexVent = (x0: number, y0: number, w: number, h: number, cell = 9) => {
    g.fillStyle = "#16181b";
    for (let y = y0 + cell, row = 0; y < y0 + h - cell * 0.5; y += cell * 0.87, row++)
      for (let x = x0 + cell + (row % 2) * cell * 0.5; x < x0 + w - cell * 0.5; x += cell) {
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = x + Math.cos(a) * cell * 0.36;
          const py = y + Math.sin(a) * cell * 0.36;
          if (k) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
        g.fill();
      }
  };
  const label = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = "#e9e6dd";
    g.fillRect(x, y, w, h);
    g.fillStyle = "#26282b";
    for (let k = 0, bx = x + 4; bx < x + w - 4; k++) {
      const bw = 1 + Math.floor(r() * 3);
      if (k % 2 === 0) g.fillRect(bx, y + 3, bw, h - 6);
      bx += bw + 1;
    }
  };

  // compute, 1U: ten 2.5-inch bays, a honeycomb vent, a control strip.
  {
    const y0 = ROWS.compute * ROW;
    plate(y0, ROW);
    const bw = 36;
    for (let i = 0; i < 10; i++) {
      const x = m(0.03) + i * (bw + 3);
      g.fillStyle = "#1d1f22";
      g.fillRect(x, y0 + 8, bw, ROW - 16);
      g.fillStyle = "#4b4f55";
      g.fillRect(x + 3, y0 + ROW - 26, bw - 6, 12); // the latch
      g.fillStyle = "#2a2d31";
      for (let k = 0; k < 4; k++) g.fillRect(x + 6, y0 + 24 + k * 8, bw - 12, 3); // carrier slots
      g.fillStyle = "#0c0d0e";
      g.fillRect(x + bw / 2 - 5, y0 + 11, 10, 5); // light pipe
    }
    hexVent(m(0.21), y0 + 6, m(0.16), ROW - 12);
    g.fillStyle = "#1a1c1f";
    g.beginPath();
    g.arc(m(0.4), y0 + ROW / 2, 11, 0, Math.PI * 2);
    g.fill(); // power button
    g.strokeStyle = "#6c7177";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#101113";
    g.fillRect(m(0.415), y0 + ROW / 2 - 7, 18, 14); // USB
    label(m(0.372), y0 + 10, 70, 18);
  }
  // switch, 1U: 48 RJ45 ports in blocks of twelve, four SFP cages, a console port.
  {
    const y0 = ROWS.switch * ROW;
    plate(y0, ROW, 36);
    for (let i = 0; i < 24; i++)
      for (let k = 0; k < 2; k++) {
        const x = m(0.05) + i * 26 + Math.floor(i / 6) * 10;
        const y = y0 + 22 + k * 34;
        g.fillStyle = "#08090a";
        g.fillRect(x, y, 22, 20);
        g.fillRect(x + 7, y + (k ? 20 : -4), 8, 4); // the clip notch, toward the outside of each pair
        g.fillStyle = "#5a5e64";
        g.fillRect(x - 1, y - 1, 24, 1);
      }
    for (let i = 0; i < 4; i++) {
      const x = m(0.385) + i * 30;
      g.fillStyle = "#a8adb2";
      g.fillRect(x, y0 + 30, 26, 38);
      g.fillStyle = "#121315";
      g.fillRect(x + 4, y0 + 35, 18, 28);
    }
    g.fillStyle = "#0e0f10";
    g.fillRect(m(0.028), y0 + 36, 20, 18);
  }
  // patch panel, 1U: 24 keystones under a numbered strip.
  {
    const y0 = ROWS.patch * ROW;
    plate(y0, ROW, 28);
    g.fillStyle = "#e6e2d8";
    g.fillRect(m(0.05), y0 + 10, m(0.37), 14);
    g.fillStyle = "#2b2d30";
    g.font = "bold 10px sans-serif";
    g.textAlign = "center";
    for (let i = 0; i < 24; i++) {
      const x = m(0.06) + i * 32 + Math.floor(i / 6) * 8;
      g.fillText(String(i + 1), x + 11, y0 + 21);
      g.fillStyle = "#07080a";
      g.fillRect(x, y0 + 34, 22, 22);
      g.fillStyle = "#3d4045";
      g.fillRect(x - 2, y0 + 32, 26, 2);
      g.fillStyle = "#2b2d30";
    }
  }
  // blanking panel, 1U: plain, two pressed ribs.
  {
    const y0 = ROWS.blank * ROW;
    plate(y0, ROW, 30);
    g.fillStyle = "rgba(0,0,0,0.45)";
    g.fillRect(m(0.03), y0 + 30, m(0.41), 3);
    g.fillRect(m(0.03), y0 + 62, m(0.41), 3);
    g.fillStyle = "rgba(255,255,255,0.08)";
    g.fillRect(m(0.03), y0 + 33, m(0.41), 2);
    g.fillRect(m(0.03), y0 + 65, m(0.41), 2);
  }
  // cable manager, 1U: a brush strip through a slot.
  {
    const y0 = ROWS.manager * ROW;
    plate(y0, ROW, 32);
    g.fillStyle = "#050506";
    g.fillRect(m(0.04), y0 + 34, m(0.39), 28);
    for (let i = 0; i < 1600; i++) {
      const x = m(0.04) + r() * m(0.39);
      g.strokeStyle = `rgba(${30 + r() * 30},${30 + r() * 30},${34 + r() * 30},0.9)`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y0 + (r() < 0.5 ? 34 : 62));
      g.lineTo(x + (r() - 0.5) * 3, y0 + 48 + (r() - 0.5) * 6);
      g.stroke();
    }
  }
  // storage, 2U: twelve 3.5-inch caddies, four across and three down.
  {
    const y0 = ROWS.storage * ROW;
    const h = ROW * 2;
    plate(y0, h, 40);
    const cw = (m(0.42) - 3 * 6) / 4;
    const ch = (h - 20 - 2 * 5) / 3;
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 3; row++) {
        const x = m(0.027) + col * (cw + 6);
        const y = y0 + 10 + row * (ch + 5);
        g.fillStyle = "#1c1e21";
        g.fillRect(x, y, cw, ch);
        g.fillStyle = "#5b6067";
        g.fillRect(x + 6, y + ch / 2 - 6, cw * 0.62, 12); // handle
        g.fillStyle = "#2c2f33";
        for (let k = 0; k < 9; k++) g.fillRect(x + cw * 0.7 + k * 6, y + 8, 3, ch - 16); // caddy vents
        g.fillStyle = "#0b0c0d";
        g.fillRect(x + 6, y + 5, 8, 5);
      }
  }
  // UPS, 2U: an LCD, its keys, a load bar and wide vents.
  {
    const y0 = ROWS.ups * ROW;
    const h = ROW * 2;
    plate(y0, h, 34);
    hexVent(m(0.03), y0 + 12, m(0.2), h - 24, 11);
    hexVent(m(0.33), y0 + 12, m(0.115), h - 24, 11);
    const lx = m(0.245);
    g.fillStyle = "#0d1a1f";
    g.fillRect(lx, y0 + 28, 110, 52);
    glow.fillStyle = "#3a8fb0";
    glow.fillRect(lx + 4, y0 + 32, 102, 44);
    glow.fillStyle = "#c9f2ff";
    for (let k = 0; k < 3; k++) glow.fillRect(lx + 10, y0 + 40 + k * 12, 40 + r() * 46, 5); // readings, as bars
    for (let k = 0; k < 4; k++) {
      g.fillStyle = "#24272b";
      g.beginPath();
      g.arc(lx + 16 + k * 26, y0 + 112, 9, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#62676d";
      g.stroke();
    }
  }

  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const gl = new CanvasTexture(gc);
  gl.colorSpace = SRGBColorSpace;
  atlas = { map, glow: gl, size };
  return atlas;
}

/** A front for one kind of unit: the atlas, cropped to its row. */
function faceMaterial(kind: UnitKind, a: Atlas) {
  const crop = (t: Texture) => {
    const c = t.clone();
    c.needsUpdate = true;
    c.repeat.set(1, (HEIGHT[kind] * ROW) / a.size);
    c.offset.set(0, 1 - ((ROWS[kind] + HEIGHT[kind]) * ROW) / a.size);
    return c;
  };
  const map = crop(a.map);
  return new MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 1.6,
    metalness: 0.55,
    roughness: 0.48,
    emissiveMap: kind === "ups" ? crop(a.glow) : null,
    emissive: kind === "ups" ? new Color(0xffffff) : new Color(0x000000),
    emissiveIntensity: kind === "ups" ? 1.3 : 0,
  });
}

/** Where the lights sit on each kind of front, in metres from its centre, and what they report. */
function ledsOf(kind: UnitKind): { x: number; y: number; role: LedRole }[] {
  const h = HEIGHT[kind] * U;
  const out: { x: number; y: number; role: LedRole }[] = [];
  const px = (p: number) => p / PX - FACE_W / 2;
  const py = (p: number) => h / 2 - p / PX;
  if (kind === "compute") {
    for (let i = 0; i < 10; i++) out.push({ x: px(0.03 * PX + i * 39 + 18), y: py(13.5), role: "drive" });
    out.push({ x: px(0.4 * PX) + 0.012, y: py(30), role: "power" }, { x: px(0.4 * PX) + 0.012, y: py(66), role: "health" });
  } else if (kind === "storage") {
    const cw = (0.42 * PX - 18) / 4;
    const ch = (ROW * 2 - 30) / 3;
    for (let col = 0; col < 4; col++) for (let row = 0; row < 3; row++) out.push({ x: px(0.027 * PX + col * (cw + 6) + 10), y: py(10 + row * (ch + 5) + 7.5), role: "drive" });
    out.push({ x: px(0.452 * PX), y: py(70), role: "power" }, { x: px(0.452 * PX), y: py(120), role: "health" });
  } else if (kind === "switch") {
    for (let i = 0; i < 24; i++) for (let k = 0; k < 2; k++) out.push({ x: px(0.05 * PX + i * 26 + Math.floor(i / 6) * 10 + 11), y: py(k ? 82 : 14), role: "port" });
    out.push({ x: px(0.028 * PX + 10), y: py(24), role: "power" }, { x: px(0.028 * PX + 10), y: py(68), role: "health" });
  } else if (kind === "ups") {
    for (let k = 0; k < 5; k++) out.push({ x: px(0.245 * PX + 120 + k * 9), y: py(54), role: "load" });
    out.push({ x: px(0.245 * PX + 120), y: py(40), role: "power" });
  }
  return out;
}

// ---------------------------------------------------------------- racks

export type RackSpec = UnitKind[]; // from the bottom up
export type Room = {
  group: Group;
  leds: InstancedMesh;
  ledInfo: Led[];
  /** The panel-to-switch cords, per rack, for the room to tint on a check. */
  dispose: () => void;
};

const CORD = [0x2f6fb5, 0xd9a321, 0x9aa0a6, 0x3f9a5b];

/** A row of racks at the given x positions, their fronts at z = zFront. */
export function serverRow(specs: RackSpec[], xs: number[], z: number): Room {
  const group = new Group();
  const a = faceAtlas();
  const { W, H, D, base } = RACK;
  const frame = new MeshStandardMaterial({ color: 0x1a1c1f, metalness: 0.65, roughness: 0.45 });
  const panelMat = new MeshStandardMaterial({ color: 0x23262a, metalness: 0.5, roughness: 0.55 });
  const bodyMat = new MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.7, roughness: 0.42 });
  const doorGlass = new MeshStandardMaterial({ color: 0x0b0c0e, metalness: 0.3, roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false });
  const chrome = new MeshStandardMaterial({ color: 0xb6babf, metalness: 1, roughness: 0.22 });
  const owned: BufferGeometry[] = [];
  const own = <G extends BufferGeometry>(g: G) => (owned.push(g), g);

  // Frame members, merged per rack: four square corner posts, a capped top, a plinth on levelling feet, side panels with a seam.
  const parts: BufferGeometry[] = [];
  const panels: BufferGeometry[] = [];
  const chromeParts: BufferGeometry[] = [];
  const at = (gm: BufferGeometry, x: number, y: number, zz: number) => gm.translate(x, y, zz);
  xs.forEach((x0) => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) parts.push(at(new BoxGeometry(0.028, H - 0.07, 0.028), x0 + sx * (W / 2 - 0.014), (H - 0.07) / 2 + 0.05, z - D / 2 + sz * (D / 2 - 0.014)));
    parts.push(at(new RoundedBoxGeometry(W, 0.035, D, 2, 0.008), x0, H - 0.0175, z - D / 2));
    parts.push(at(new BoxGeometry(W - 0.01, 0.05, D - 0.02), x0, 0.045, z - D / 2));
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        chromeParts.push(at(new CylinderGeometry(0.012, 0.016, 0.018, 12), x0 + sx * (W / 2 - 0.04), 0.009, z - D / 2 + sz * (D / 2 - 0.05)));
      }
    for (const sx of [-1, 1]) {
      panels.push(at(new BoxGeometry(0.008, H - 0.09, D / 2 - 0.035), x0 + sx * (W / 2 - 0.004), H / 2, z - D / 2 - D / 4 + 0.006));
      panels.push(at(new BoxGeometry(0.008, H - 0.09, D / 2 - 0.035), x0 + sx * (W / 2 - 0.004), H / 2, z - D / 2 + D / 4 - 0.006));
    }
    // The mounting rails, punched every unit (the square holes are the cage-nut pattern, as small dark blocks).
    for (const sx of [-1, 1]) parts.push(at(new BoxGeometry(0.018, H - 0.12, 0.012), x0 + sx * 0.244, H / 2, z - 0.062));
  });
  const frameMesh = new Mesh(own(mergeGeometries(parts)), frame);
  const panelMesh = new Mesh(own(mergeGeometries(panels)), panelMat);
  const feet = new Mesh(own(mergeGeometries(chromeParts)), chrome);
  group.add(frameMesh, panelMesh, feet);

  // Units: an instanced body for every unit, and an instanced front per kind.
  type Placed = { kind: UnitKind; x: number; y: number; rack: number };
  const placed: Placed[] = [];
  specs.forEach((spec, ri) => {
    let y = base;
    for (const kind of spec) {
      placed.push({ kind, x: xs[ri], y: y + (HEIGHT[kind] * U) / 2, rack: ri });
      y += HEIGHT[kind] * U;
    }
  });
  const m4 = new Matrix4();
  const q = new Quaternion();
  const one = new Vector3(1, 1, 1);
  const pos = new Vector3();
  const scl = new Vector3();
  const bodies = new InstancedMesh(own(new BoxGeometry(1, 1, 1)), bodyMat, placed.length);
  placed.forEach((p, i) => {
    const h = HEIGHT[p.kind] * U - 0.002;
    const deep = p.kind === "patch" || p.kind === "blank" || p.kind === "manager" ? 0.06 : D - 0.16;
    bodies.setMatrixAt(i, m4.compose(pos.set(p.x, p.y, z - 0.07 - deep / 2), q, scl.set(0.44, h, deep)));
  });
  group.add(bodies);
  const kinds = [...new Set(placed.map((p) => p.kind))];
  const fronts: InstancedMesh[] = [];
  for (const kind of kinds) {
    const list = placed.filter((p) => p.kind === kind);
    const geo = own(new PlaneGeometry(FACE_W, HEIGHT[kind] * U - 0.0015));
    const mesh = new InstancedMesh(geo, faceMaterial(kind, a), list.length);
    list.forEach((p, i) => mesh.setMatrixAt(i, m4.compose(pos.set(p.x, p.y, z - 0.062 + 0.007), q, one)));
    fronts.push(mesh);
    group.add(mesh);
  }

  // Lights.
  const ledInfo: Led[] = [];
  const ledPos: Vector3[] = [];
  const r = rng(5);
  placed.forEach((p) => {
    for (const l of ledsOf(p.kind)) {
      ledPos.push(new Vector3(p.x + l.x, p.y + l.y, z - 0.062 + 0.009));
      ledInfo.push({ role: l.role, rack: p.rack, y: p.y + l.y, seed: r() });
    }
  });
  const leds = new InstancedMesh(own(new BoxGeometry(0.007, 0.005, 0.002)), new MeshBasicMaterial({ toneMapped: false }), ledPos.length);
  ledPos.forEach((p, i) => {
    leds.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z));
    leds.setColorAt(i, new Color(0x1a1c1e));
  });
  group.add(leds);

  // Patch cords: each patch panel port drops in a short loop to the switch port below it.
  const cords: BufferGeometry[][] = CORD.map(() => []);
  placed.forEach((p) => {
    if (p.kind !== "patch") return;
    const sw = placed.find((s) => s.rack === p.rack && s.kind === "switch" && s.y < p.y && p.y - s.y < U * 3);
    if (!sw) return;
    for (let i = 0; i < 24; i++) {
      if (r() < 0.22) continue;
      const fx = p.x - FACE_W / 2 + (0.06 * PX + i * 32 + Math.floor(i / 6) * 8 + 11) / PX;
      const tx = sw.x - FACE_W / 2 + (0.05 * PX + i * 26 + Math.floor(i / 6) * 10 + 11) / PX;
      const ty = sw.y + (r() < 0.5 ? 0.008 : -0.008);
      const fz = z - 0.05;
      const sag = 0.018 + r() * 0.02;
      const curve = new CatmullRomCurve3([
        new Vector3(fx, p.y - 0.004, fz),
        new Vector3(fx, p.y - 0.006, fz + 0.022),
        new Vector3((fx + tx) / 2 + (r() - 0.5) * 0.02, Math.min(p.y, ty) - sag, fz + 0.04 + r() * 0.01),
        new Vector3(tx, ty, fz + 0.022),
        new Vector3(tx, ty, fz),
      ]);
      cords[i % 3 === 0 ? 0 : i % 5 === 0 ? 1 : i % 7 === 0 ? 3 : 2].push(new TubeGeometry(curve, 14, 0.0022, 5, false));
    }
  });
  const cordMeshes: Mesh[] = [];
  cords.forEach((list, k) => {
    if (!list.length) return;
    const cm = new Mesh(own(mergeGeometries(list)), new MeshStandardMaterial({ color: CORD[k], roughness: 0.55 }));
    list.forEach((g) => g.dispose());
    cordMeshes.push(cm);
    group.add(cm);
  });

  // Doors: smoked glass in a steel frame, a swing handle with its lock barrel.
  const doorParts: BufferGeometry[] = [];
  const handles: BufferGeometry[] = [];
  const glassParts: BufferGeometry[] = [];
  xs.forEach((x0) => {
    const dz = z + 0.006;
    const fw = 0.022;
    doorParts.push(at(new BoxGeometry(W - 0.012, fw, 0.018), x0, H - 0.04, dz));
    doorParts.push(at(new BoxGeometry(W - 0.012, fw, 0.018), x0, 0.085, dz));
    for (const sx of [-1, 1]) doorParts.push(at(new BoxGeometry(fw, H - 0.13, 0.018), x0 + sx * (W / 2 - 0.006 - fw / 2), H / 2 + 0.02, dz));
    glassParts.push(at(new BoxGeometry(W - 0.05, H - 0.16, 0.004), x0, H / 2 + 0.02, dz));
    handles.push(at(new RoundedBoxGeometry(0.022, 0.16, 0.014, 2, 0.005), x0 + W / 2 - 0.04, H * 0.55, dz + 0.016));
    handles.push(at(new CylinderGeometry(0.007, 0.007, 0.01, 14).rotateX(Math.PI / 2), x0 + W / 2 - 0.04, H * 0.55 + 0.1, dz + 0.012));
  });
  const doorFrames = new Mesh(own(mergeGeometries(doorParts)), frame);
  const glass = new Mesh(own(mergeGeometries(glassParts)), doorGlass);
  glass.renderOrder = 2;
  const handleMesh = new Mesh(own(mergeGeometries(handles)), chrome);
  group.add(doorFrames, glass, handleMesh);
  [...parts, ...panels, ...chromeParts, ...doorParts, ...handles, ...glassParts].forEach((g) => g.dispose());

  group.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = mesh !== glass && mesh !== leds && !fronts.includes(mesh as InstancedMesh) && !cordMeshes.includes(mesh);
    mesh.receiveShadow = mesh !== leds;
  });
  return {
    group,
    leds,
    ledInfo,
    dispose() {
      owned.forEach((g) => g.dispose());
      fronts.forEach((f) => (f.material as MeshStandardMaterial).dispose());
    },
  };
}

// ---------------------------------------------------------------- the floor

/** A raised floor cut open along its front edge: tiles on pedestals, cable trays in the void. */
export function raisedFloor(w: number, d: number, depth: number, tile: CanvasTexture, coldAisle: { z0: number; z1: number }) {
  const group = new Group();
  const plate = 0.028;
  const tileMat = new MeshStandardMaterial({ map: tile, roughness: 0.62, metalness: 0.15 });
  tile.wrapS = tile.wrapT = RepeatWrapping;
  tile.repeat.set(w / 2.4, d / 2.4);
  const top = new Mesh(new BoxGeometry(w, plate, d), tileMat);
  top.position.set(0, -plate / 2, 0);
  top.receiveShadow = top.castShadow = true;
  group.add(top);
  // The tiles' edge banding, a dark line where the floor is cut.
  const band = new Mesh(new BoxGeometry(w, plate, 0.004), new MeshStandardMaterial({ color: 0x202224, roughness: 0.7 }));
  band.position.set(0, -plate / 2, d / 2 + 0.002);
  group.add(band);
  // Pedestals on a 600 mm grid (with heads and base plates), and a slab beneath.
  const pedGeo = mergeGeometries([
    new CylinderGeometry(0.007, 0.007, depth - plate - 0.012, 8).translate(0, (depth - plate) / 2, 0),
    new BoxGeometry(0.05, 0.006, 0.05).translate(0, depth - plate - 0.003, 0),
    new BoxGeometry(0.06, 0.006, 0.06).translate(0, 0.003, 0),
  ]);
  const steel = new MeshStandardMaterial({ color: 0x9ea3a8, metalness: 0.9, roughness: 0.38 });
  const xsP: number[] = [];
  for (let x = -w / 2 + 0.05; x <= w / 2; x += 0.6) xsP.push(x);
  const zsP: number[] = [];
  for (let zz = d / 2 - 0.05; zz >= -d / 2; zz -= 0.6) zsP.push(zz);
  const peds = new InstancedMesh(pedGeo, steel, xsP.length * zsP.length);
  const m4 = new Matrix4();
  let i = 0;
  for (const x of xsP) for (const zz of zsP) peds.setMatrixAt(i++, m4.makeTranslation(x, -depth, zz));
  peds.castShadow = peds.receiveShadow = true;
  group.add(peds);
  // Stringers along the front pedestal line.
  const stringer = new Mesh(new BoxGeometry(w - 0.04, 0.012, 0.012), steel);
  stringer.position.set(0, -plate - 0.012, d / 2 - 0.05);
  group.add(stringer);
  const slab = new Mesh(new BoxGeometry(w, 0.02, d), new MeshStandardMaterial({ color: 0x6d6f71, roughness: 0.95 }));
  slab.position.set(0, -depth - 0.01, 0);
  slab.receiveShadow = true;
  group.add(slab);
  // A wire-basket tray under the racks, carrying a bundle of power and data cable.
  const trayMat = new MeshStandardMaterial({ color: 0xb7bbc0, metalness: 0.85, roughness: 0.4 });
  const tz = coldAisle.z0 - 0.35;
  const trayY = -depth + 0.025;
  for (const sz of [-1, 1]) {
    const rail = new Mesh(new BoxGeometry(w - 0.1, 0.022, 0.004), trayMat);
    rail.position.set(0, trayY + 0.011, tz + sz * 0.07);
    group.add(rail);
  }
  const bundle: BufferGeometry[] = [];
  const br = rng(9);
  for (let k = 0; k < 9; k++) {
    const oy = trayY + 0.008 + (k % 3) * 0.009;
    const oz = tz - 0.05 + Math.floor(k / 3) * 0.033 + (br() - 0.5) * 0.008;
    const c = new CatmullRomCurve3([
      new Vector3(-w / 2 + 0.06, oy, oz),
      new Vector3(-w / 6, oy + (br() - 0.5) * 0.004, oz + (br() - 0.5) * 0.01),
      new Vector3(w / 6, oy + (br() - 0.5) * 0.004, oz + (br() - 0.5) * 0.01),
      new Vector3(w / 2 - 0.06, oy, oz),
    ]);
    bundle.push(new TubeGeometry(c, 24, 0.0055, 6, false));
  }
  const cable = new Mesh(mergeGeometries(bundle), new MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.7 }));
  bundle.forEach((b) => b.dispose());
  group.add(cable);
  group.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh) mesh.receiveShadow = true;
  });
  return group;
}

/** The floor's surface: 600 mm tiles with bevelled joints; perforated tiles over the cold aisle. */
export function tileTexture(dark: boolean, perforatedRows: number[]) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const r = rng(13);
  const base = dark ? 78 : 200;
  const T = 256; // one tile
  for (let ty = 0; ty < 4; ty++)
    for (let tx = 0; tx < 4; tx++) {
      // Each tile a slightly different tone, with a fine speckle (high-pressure laminate).
      const k = base + (r() - 0.5) * 8;
      g.fillStyle = `rgb(${k},${k + 1},${k + 2})`;
      g.fillRect(tx * T, ty * T, T, T);
      for (let i = 0; i < 900; i++) {
        const v = k + (r() - 0.5) * 22;
        g.fillStyle = `rgba(${v},${v},${v + 2},0.5)`;
        g.fillRect(tx * T + r() * T, ty * T + r() * T, 1.5, 1.5);
      }
      if (perforatedRows.includes(ty)) {
        g.fillStyle = dark ? "#2c2e31" : "#8f9396";
        for (let y = ty * T + 22; y < ty * T + T - 16; y += 11)
          for (let x = tx * T + 22; x < tx * T + T - 16; x += 11) {
            g.beginPath();
            g.arc(x, y, 3.2, 0, Math.PI * 2);
            g.fill();
          }
      }
      // The joint: a dark groove with a light chamfer on the near edge.
      g.fillStyle = dark ? "#26282a" : "#8b8e91";
      g.fillRect(tx * T, ty * T, T, 3);
      g.fillRect(tx * T, ty * T, 3, T);
      g.fillStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.5)";
      g.fillRect(tx * T + 3, ty * T + 3, T - 3, 1);
    }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A downflow cooling unit: louvred front, a small status display, a plinth. */
export function coolingUnit(w: number, h: number, d: number) {
  const group = new Group();
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d9dbdc";
  g.fillRect(0, 0, 256, 1024);
  g.fillStyle = "#b9bcbf";
  g.fillRect(8, 8, 240, 1008);
  // Louvres over the lower two thirds, the panel seams, a display near the top.
  for (let y = 360; y < 990; y += 14) {
    g.fillStyle = "#7f8387";
    g.fillRect(22, y, 212, 6);
    g.fillStyle = "#eceeef";
    g.fillRect(22, y + 6, 212, 2);
  }
  g.fillStyle = "#9ea2a6";
  g.fillRect(0, 340, 256, 4);
  g.fillStyle = "#1d2226";
  g.fillRect(70, 120, 116, 70);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  const gc = document.createElement("canvas");
  gc.width = 256;
  gc.height = 1024;
  const glow = gc.getContext("2d")!;
  glow.fillStyle = "#000";
  glow.fillRect(0, 0, 256, 1024);
  glow.fillStyle = "#2f7f62";
  glow.fillRect(76, 126, 104, 58);
  glow.fillStyle = "#b8ffd9";
  glow.fillRect(84, 136, 46, 14);
  glow.fillRect(84, 160, 70, 6);
  glow.fillRect(84, 172, 58, 6);
  const em = new CanvasTexture(gc);
  em.colorSpace = SRGBColorSpace;
  const front = new MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.2, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.5, metalness: 0.2 });
  const side = new MeshStandardMaterial({ color: 0xc9cbcd, roughness: 0.55, metalness: 0.2 });
  // The box takes the front map on its +z face only.
  const body = new Mesh(new BoxGeometry(w, h, d), [side, side, side, side, front, side]);
  body.position.y = h / 2 + 0.05;
  const plinth = new Mesh(new BoxGeometry(w - 0.02, 0.05, d - 0.02), new MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.7 }));
  plinth.position.y = 0.025;
  group.add(body, plinth);
  group.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh) mesh.castShadow = mesh.receiveShadow = true;
  });
  return group;
}

/** Linear LED fittings on drop rods: the cool, even light of a controlled room. */
export function linearLight(length: number, drop: number) {
  const group = new Group();
  const housing = new Mesh(new BoxGeometry(length, 0.03, 0.07), new MeshStandardMaterial({ color: 0xe8e9ea, roughness: 0.4, metalness: 0.3 }));
  const diffuser = new Mesh(
    new BoxGeometry(length - 0.02, 0.004, 0.05),
    new MeshStandardMaterial({ color: 0xffffff, emissive: 0xe9f3ff, emissiveIntensity: 2.2, roughness: 0.3 }),
  );
  diffuser.position.y = -0.017;
  group.add(housing, diffuser);
  for (const sx of [-1, 1]) {
    const rod = new Mesh(new CylinderGeometry(0.003, 0.003, drop, 6), new MeshStandardMaterial({ color: 0x8d9095, metalness: 0.9, roughness: 0.4 }));
    rod.position.set(sx * (length / 2 - 0.08), drop / 2 + 0.015, 0);
    group.add(rod);
  }
  housing.castShadow = true;
  return group;
}
