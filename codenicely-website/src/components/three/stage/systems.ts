/**
 * Three scenes about how software gets built and run, for the service pages.
 *
 * assembly (Services & Offerings): every system starts as a sketch. A pencil
 *   draws a screen's wireframe on paper; the phone beside it then shows the
 *   same screen built. Two layouts alternate: a list and a dashboard. They are
 *   generic wireframes, not a client's product.
 * migration (Digital Transformation): records leave a vintage filing cabinet
 *   and its CRT terminal (Poly Haven, CC0) along a wire to a modern rack,
 *   which lights up unit by unit as they arrive.
 * enterprise (For Enterprises): a secured row of racks on a raised floor,
 *   fed from an overhead cable tray, every unit reporting its status.
 *
 * Hardware is modelled here; lit by a Poly Haven studio HDRI (CC0).
 */
import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit } from "./stageRuntime";
import { concrete } from "./materials";
import { loadFounders, viewerPoint } from "./founders";
import { coolingUnit, linearLight, raisedFloor, serverRow, tileTexture, type RackSpec } from "./hardware";

const shadows = (o: Object3D) =>
  o.traverse((c) => {
    if ((c as Mesh).isMesh) (c as Mesh).castShadow = (c as Mesh).receiveShadow = true;
  });

// ============================================================ Racks

const LED_OFF = new Color(0x1a1c1e);
const LED_GREEN = new Color(0x4fd67a);
const LED_AMBER = new Color(0xf2a33a);

type Rack = { group: Group; leds: InstancedMesh; count: number };

/** A 19-inch rack: frame, side panels, a smoked glass door and its servers, each with two status lights. */
function rack(units: number[], opts: { door?: boolean } = {}): Rack {
  const group = new Group();
  const W = 0.6;
  const H = 1.42;
  const D = 0.78;
  const frameMat = new MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.6, roughness: 0.5 });
  const side = new Mesh(new BoxGeometry(0.012, H, D), frameMat);
  side.position.set(-W / 2 + 0.006, H / 2, 0);
  const side2 = side.clone();
  side2.position.x = W / 2 - 0.006;
  const top = new Mesh(new BoxGeometry(W, 0.03, D), frameMat);
  top.position.y = H - 0.015;
  const plinth = new Mesh(new BoxGeometry(W, 0.06, D), frameMat);
  plinth.position.y = 0.03;
  const back = new Mesh(new BoxGeometry(W, H, 0.01), frameMat);
  back.position.set(0, H / 2, -D / 2 + 0.005);
  group.add(side, side2, top, plinth, back);
  for (const x of [-1, 1]) {
    const rail = new Mesh(new BoxGeometry(0.02, H - 0.1, 0.02), new MeshStandardMaterial({ color: 0x55585d, metalness: 0.9, roughness: 0.4 }));
    rail.position.set(x * 0.235, H / 2, D / 2 - 0.06);
    group.add(rail);
  }
  // Servers, from the bottom, in rack units (1U = 44.45 mm).
  const U = 0.0445;
  const bodyMat = new MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.7, roughness: 0.42 });
  const faceMat = new MeshStandardMaterial({ color: 0x3a3e44, metalness: 0.75, roughness: 0.35 });
  const ledPos: Vector3[] = [];
  let y = 0.08;
  for (const u of units) {
    if (u <= 0) {
      y += -u * U;
      continue;
    }
    const h = u * U - 0.003;
    const body = new Mesh(new BoxGeometry(0.44, h, D - 0.14), bodyMat);
    body.position.set(0, y + h / 2, -0.03);
    const face = new Mesh(new BoxGeometry(0.47, h, 0.012), faceMat);
    face.position.set(0, y + h / 2, D / 2 - 0.08);
    group.add(body, face);
    ledPos.push(new Vector3(0.19, y + h / 2, D / 2 - 0.073), new Vector3(0.205, y + h / 2, D / 2 - 0.073));
    y += u * U;
  }
  const leds = new InstancedMesh(new BoxGeometry(0.012, 0.01, 0.004), new MeshBasicMaterial({ toneMapped: false }), ledPos.length);
  const m = new Matrix4();
  ledPos.forEach((p, i) => {
    leds.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z));
    leds.setColorAt(i, LED_OFF);
  });
  group.add(leds);
  if (opts.door !== false) {
    const door = new Mesh(
      new BoxGeometry(W - 0.01, H - 0.06, 0.008),
      new MeshStandardMaterial({ color: 0x0c0d0f, metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    door.position.set(0, H / 2, D / 2 + 0.004);
    const handle = new Mesh(new BoxGeometry(0.012, 0.18, 0.02), new MeshStandardMaterial({ color: 0x8d9095, metalness: 1, roughness: 0.3 }));
    handle.position.set(W / 2 - 0.05, H * 0.55, D / 2 + 0.018);
    group.add(door, handle);
  }
  shadows(group);
  leds.castShadow = false;
  return { group, leds, count: ledPos.length };
}

function setLed(r: Rack, i: number, c: Color) {
  r.leds.setColorAt(i, c);
  r.leds.instanceColor!.needsUpdate = true;
}

// ============================================================ Assembly

type Stroke = number[][];

/** Wireframes, in a 300 x 618 phone box (screen pixels). */
function layout(kind: number): { sketch: Stroke[]; draw: (g: CanvasRenderingContext2D, s: number) => void } {
  const rect = (x: number, y: number, w: number, h: number): Stroke => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
    [x, y],
  ];
  const circle = (cx: number, cy: number, r: number): Stroke =>
    Array.from({ length: 17 }, (_, i) => [cx + Math.cos((i / 16) * Math.PI * 2) * r, cy + Math.sin((i / 16) * Math.PI * 2) * r]);
  const line = (x: number, y: number, w: number): Stroke => [
    [x, y],
    [x + w, y],
  ];
  const sk: Stroke[] = [rect(20, 40, 260, 40)];
  const fills: ((g: CanvasRenderingContext2D) => void)[] = [];
  const ember = "#d9592c";
  const ink = "#1d1b18";
  const mute = "#b9b2a6";
  fills.push((g) => {
    g.fillStyle = ink;
    g.fillRect(20, 40, 260, 40);
    g.fillStyle = "#f4f1ea";
    g.fillRect(36, 56, 70, 8);
  });
  if (kind === 0) {
    sk.push(rect(20, 100, 260, 150), [[20, 100], [280, 250]], [[280, 100], [20, 250]]);
    fills.push((g) => {
      const gr = g.createLinearGradient(20, 100, 280, 250);
      gr.addColorStop(0, "#e9b48f");
      gr.addColorStop(1, ember);
      g.fillStyle = gr;
      g.fillRect(20, 100, 260, 150);
    });
    for (let i = 0; i < 4; i++) {
      const y = 280 + i * 60;
      sk.push(circle(42, y + 18, 16), line(72, y + 10, 150 - i * 12), line(72, y + 28, 100));
      fills.push((g) => {
        g.fillStyle = "#b08a4a";
        g.beginPath();
        g.arc(42, y + 18, 16, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = ink;
        g.fillRect(72, y + 7, 150 - i * 12, 7);
        g.fillStyle = mute;
        g.fillRect(72, y + 25, 100, 6);
      });
    }
  } else {
    sk.push(rect(20, 100, 125, 80), rect(155, 100, 125, 80), line(36, 130, 60), line(171, 130, 60));
    fills.push((g) => {
      g.fillStyle = "#e7e1d6";
      g.fillRect(20, 100, 125, 80);
      g.fillRect(155, 100, 125, 80);
      g.fillStyle = ink;
      g.fillRect(36, 126, 60, 10);
      g.fillRect(171, 126, 60, 10);
      g.fillStyle = ember;
      g.fillRect(36, 150, 40, 6);
      g.fillRect(171, 150, 30, 6);
    });
    const pts: number[][] = [[30, 360], [80, 330], [120, 345], [170, 290], [220, 305], [270, 250]];
    sk.push([[24, 220], [24, 380], [280, 380]], pts);
    fills.push((g) => {
      g.strokeStyle = mute;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(24, 220);
      g.lineTo(24, 380);
      g.lineTo(280, 380);
      g.stroke();
      g.strokeStyle = ember;
      g.lineWidth = 5;
      g.beginPath();
      pts.forEach(([x, yy], i) => (i ? g.lineTo(x, yy) : g.moveTo(x, yy)));
      g.stroke();
    });
    for (let i = 0; i < 2; i++) {
      const y = 410 + i * 50;
      sk.push(line(20, y + 10, 200), line(20, y + 28, 130));
      fills.push((g) => {
        g.fillStyle = ink;
        g.fillRect(20, y + 7, 200, 7);
        g.fillStyle = mute;
        g.fillRect(20, y + 25, 130, 6);
      });
    }
  }
  sk.push(rect(20, 530, 260, 50));
  fills.push((g) => {
    g.fillStyle = ember;
    g.fillRect(20, 530, 260, 50);
    g.fillStyle = "#fbefe6";
    g.fillRect(110, 551, 80, 8);
  });
  return {
    sketch: sk,
    draw: (g, s) => {
      g.save();
      g.scale(s, s);
      g.fillStyle = "#f4f1ea";
      g.fillRect(0, 0, 300, 618);
      fills.forEach((f) => f(g));
      g.restore();
    },
  };
}

export async function buildAssembly(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [pens, lamp, oak, oakRough] = await Promise.all([
    ctx.model("stationery_supplies"),
    ctx.model("desk_lamp_arm_01"),
    ctx.texture("/3d/tex/oak-veneer.webp", true),
    ctx.texture("/3d/tex/oak-veneer-rough.webp", false),
  ]);
  for (const t of [oak, oakRough]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(0.92, 0.54);
  }
  const desk = new Mesh(
    new RoundedBoxGeometry(0.92, 0.036, 0.54, 3, 0.008),
    new MeshStandardMaterial({ color: 0xcdb69c, map: oak, roughnessMap: oakRough, roughness: 0.9 }),
  );
  desk.position.y = -0.018;
  desk.receiveShadow = desk.castShadow = true;
  root.add(desk);

  // The paper, drawn on as the pencil moves.
  const PW = 0.42;
  const PD = 0.297;
  const CW = ctx.tier === 2 ? 1024 : 768;
  const CH = Math.round((CW * PD) / PW);
  const paperCanvas = document.createElement("canvas");
  paperCanvas.width = CW;
  paperCanvas.height = CH;
  const pg = paperCanvas.getContext("2d")!;
  const paperTex = new CanvasTexture(paperCanvas);
  paperTex.colorSpace = SRGBColorSpace;
  paperTex.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  const paper = new Mesh(new BoxGeometry(PW, 0.0015, PD), [
    new MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }),
    new MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }),
    new MeshStandardMaterial({ map: paperTex, roughness: 0.92 }),
    new MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }),
    new MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }),
    new MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 }),
  ]);
  paper.position.set(-0.12, 0.00075, 0.01);
  paper.rotation.y = 0.06;
  paper.receiveShadow = true;
  root.add(paper);

  // The phone, on a small stand.
  const phone = new Group();
  const alu = new MeshStandardMaterial({ color: 0x2f3236, metalness: 0.9, roughness: 0.35 });
  const body = new Mesh(new RoundedBoxGeometry(0.076, 0.158, 0.008, 4, 0.006), alu);
  const SW = 0.07;
  const SH = 0.1442;
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 300 * 2;
  screenCanvas.height = 618 * 2;
  const sg = screenCanvas.getContext("2d")!;
  const screenTex = new CanvasTexture(screenCanvas);
  screenTex.colorSpace = SRGBColorSpace;
  const screenMat = new MeshBasicMaterial({ map: screenTex, toneMapped: false });
  const screen = new Mesh(new PlaneGeometry(SW, SH), screenMat);
  screen.position.z = 0.0041;
  const glass = new Mesh(
    new PlaneGeometry(0.074, 0.156),
    new MeshStandardMaterial({ color: 0x000000, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  glass.position.z = 0.0045;
  phone.add(body, screen, glass);
  const stand = new Group();
  const standMat = new MeshStandardMaterial({ color: 0x9a9da2, metalness: 1, roughness: 0.3 });
  const plate = new Mesh(new RoundedBoxGeometry(0.09, 0.006, 0.08, 2, 0.002), standMat);
  plate.position.set(0, 0.003, 0);
  const back = new Mesh(new BoxGeometry(0.08, 0.1, 0.005), standMat);
  back.position.set(0, 0.045, -0.03);
  back.rotation.x = -0.28;
  stand.add(plate, back);
  phone.position.set(0, 0.086, -0.012);
  phone.rotation.x = -0.28;
  stand.add(phone);
  stand.position.set(0.24, 0, -0.04);
  stand.rotation.y = -0.35;
  shadows(stand);
  screen.castShadow = glass.castShadow = false;
  root.add(stand);

  fit(pens, 0.14);
  pens.rotation.y = 0.9;
  pens.position.add(new Vector3(0.3, 0, 0.15));
  root.add(pens);

  // ---- the rest of a designer's desk
  // An arm lamp at the back left, throwing a warm pool across the sheet.
  fit(lamp, 0.36);
  lamp.rotation.y = 0.75 + Math.PI;
  lamp.position.add(new Vector3(-0.36, 0, -0.18));
  root.add(lamp);
  const pool = new PointLight(0xffd7a8, 0.5, 0.9, 2);
  pool.position.set(-0.2, 0.26, -0.06);
  root.add(pool);

  // Sticky notes with a few lines of handwriting, on the desk and on the sheet's corner.
  const noteCanvas = document.createElement("canvas");
  noteCanvas.width = noteCanvas.height = 128;
  const ng = noteCanvas.getContext("2d")!;
  ng.fillStyle = "#ffffff";
  ng.fillRect(0, 0, 128, 128);
  ng.strokeStyle = "rgba(30,28,26,0.75)";
  ng.lineWidth = 3;
  ng.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    ng.beginPath();
    for (let x = 18; x <= 110 - (i % 2) * 30; x += 6) ng.lineTo(x, 30 + i * 22 + Math.sin(x * 0.5 + i) * 2.5);
    ng.stroke();
  }
  const noteTex = new CanvasTexture(noteCanvas);
  noteTex.colorSpace = SRGBColorSpace;
  const noteGeo = new BoxGeometry(0.062, 0.0012, 0.062);
  for (const [x, z, yaw, c, y] of [
    [0.135, -0.165, 0.25, 0xf3d26a, 0],
    [0.17, -0.2, -0.18, 0xf2a99e, 0.0012],
    [0.05, 0.12, -0.12, 0x9fd0e4, 0.0016],
  ]) {
    const side = new MeshStandardMaterial({ color: c, roughness: 0.85 });
    const note = new Mesh(noteGeo, [side, side, new MeshStandardMaterial({ color: c, map: noteTex, roughness: 0.85 }), side, side, side]);
    note.position.set(x, 0.0006 + y, z);
    note.rotation.y = yaw;
    note.receiveShadow = true;
    root.add(note);
  }

  // A steel rule along the front of the sheet, ticked in centimetres.
  const ruleCanvas = document.createElement("canvas");
  ruleCanvas.width = 1024;
  ruleCanvas.height = 96;
  const rg = ruleCanvas.getContext("2d")!;
  rg.fillStyle = "#c9ccd0";
  rg.fillRect(0, 0, 1024, 96);
  rg.fillStyle = "#26282b";
  for (let mm = 0; mm <= 300; mm += 2) {
    const x = 12 + (mm / 300) * 1000;
    const h = mm % 10 === 0 ? 34 : 16;
    rg.fillRect(x - 1, 0, 2, h);
  }
  const ruleTex = new CanvasTexture(ruleCanvas);
  ruleTex.colorSpace = SRGBColorSpace;
  ruleTex.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  const steel = new MeshStandardMaterial({ color: 0xb4b8bd, metalness: 0.9, roughness: 0.32 });
  const rule = new Mesh(new BoxGeometry(0.31, 0.0012, 0.026), [steel, steel, new MeshStandardMaterial({ map: ruleTex, metalness: 0.75, roughness: 0.3 }), steel, steel, steel]);
  rule.position.set(-0.13, 0.0021, 0.185);
  rule.rotation.y = 0.04;
  rule.castShadow = rule.receiveShadow = true;
  root.add(rule);

  // A cup of coffee on a saucer, back right.
  const cupProfile = [
    [0, 0], [0.019, 0], [0.021, 0.003], [0.026, 0.045], [0.0245, 0.046], [0.02, 0.006], [0, 0.006],
  ].map(([x, y]) => new Vector2(x, y));
  const ceramic = new MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.25 });
  const cup = new Mesh(new LatheGeometry(cupProfile, 28), ceramic);
  const saucer = new Mesh(new LatheGeometry([[0, 0], [0.05, 0], [0.052, 0.004], [0.048, 0.006], [0.025, 0.004], [0, 0.004]].map(([x, y]) => new Vector2(x, y)), 32), ceramic);
  const coffee = new Mesh(new CylinderGeometry(0.0235, 0.0235, 0.001, 24), new MeshStandardMaterial({ color: 0x3a2417, roughness: 0.12 }));
  cup.position.y = 0.004;
  coffee.position.y = 0.04;
  const handle = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0.024, 0.036, 0), new Vector3(0.04, 0.032, 0), new Vector3(0.04, 0.016, 0), new Vector3(0.023, 0.012, 0)]), 12, 0.0035, 6), ceramic);
  const mug = new Group();
  mug.add(saucer, cup, coffee, handle);
  mug.position.set(0.34, 0, -0.19);
  mug.rotation.y = -0.6;
  shadows(mug);
  root.add(mug);

  // A swatch fan in the studio's palette, spread at the front left.
  const fan = new Group();
  const chips = [0x101820, 0x1125a1, 0x3d59d9, 0x5efa54, 0xf4f3ef, 0xd9cbb3];
  chips.forEach((c, i) => {
    const chip = new Mesh(new RoundedBoxGeometry(0.13, 0.0012, 0.03, 1, 0.0006), new MeshStandardMaterial({ color: c, roughness: 0.6 }));
    chip.position.set(0.055, i * 0.0013, 0);
    const arm = new Group();
    arm.rotation.y = 0.42 - i * 0.17;
    arm.add(chip);
    fan.add(arm);
  });
  const rivet = new Mesh(new CylinderGeometry(0.004, 0.004, 0.01, 12), steel);
  rivet.position.y = 0.004;
  fan.add(rivet);
  fan.position.set(-0.07, 0.0017, -0.2);
  fan.rotation.y = 0.05;
  shadows(fan);
  root.add(fan);

  // The pencil that draws.
  const pencil = new Group();
  const shaft = new Mesh(new CylinderGeometry(0.0042, 0.0042, 0.15, 6), new MeshStandardMaterial({ color: 0x1d1b18, roughness: 0.5 }));
  shaft.position.y = 0.075 + 0.016;
  const wood = new Mesh(new ConeGeometry(0.0042, 0.016, 6), new MeshStandardMaterial({ color: 0xd9b98e, roughness: 0.8 }));
  wood.rotation.x = Math.PI;
  wood.position.y = 0.008;
  const lead = new Mesh(new ConeGeometry(0.0014, 0.005, 6), new MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.4 }));
  lead.rotation.x = Math.PI;
  lead.position.y = 0.0025;
  const cap = new Mesh(new CylinderGeometry(0.0044, 0.0044, 0.012, 12), new MeshStandardMaterial({ color: 0xd9592c, roughness: 0.5 }));
  cap.position.y = 0.16 + 0.016;
  pencil.add(shaft, wood, lead, cap);
  const tilt = new Group();
  tilt.add(pencil);
  pencil.rotation.set(0.55, 0, -0.35);
  shadows(tilt);
  root.add(tilt);

  // Paper coordinates: the phone outline sits at the left of the sheet.
  const BOX = { x: CW * 0.08, y: CH * 0.07, s: (CH * 0.86) / 618 };
  const toCanvas = (p: number[]) => [BOX.x + p[0] * BOX.s, BOX.y + p[1] * BOX.s];
  const notes: Stroke[] = [
    // Arrows and notes beside the drawing, the way a sketch gets annotated.
    [[330, 60], [420, 60], [410, 52]],
    [[330, 175], [420, 175], [410, 167]],
    [[330, 555], [420, 555], [410, 547]],
  ];
  const layouts = [layout(0), layout(1)];
  type Plan = { strokes: number[][][]; lengths: number[]; total: number };
  const plans: Plan[] = layouts.map((l) => {
    const outline: Stroke = [[0, 0], [300, 0], [300, 618], [0, 618], [0, 0]];
    const strokes = [outline, ...l.sketch, ...notes].map((s) => s.map(toCanvas));
    // Scribbled note lines to the right of the arrows.
    for (const y of [60, 175, 555])
      for (let k = 0; k < 2; k++) {
        const pts: number[][] = [];
        for (let x = 440; x <= 440 + 260 - k * 90; x += 12) pts.push([x, y - 6 + k * 18 + Math.sin(x * 0.4) * 3]);
        strokes.push(pts.map(toCanvas));
      }
    const lengths = strokes.map((s) => s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0));
    return { strokes, lengths, total: lengths.reduce((a, b) => a + b, 0) };
  });

  const paperToWorld = (cx: number, cy: number) => {
    const local = new Vector3((cx / CW - 0.5) * PW, 0.0016, (cy / CH - 0.5) * PD);
    return local.applyMatrix4(paper.matrixWorld);
  };

  let shown = -1;
  let drawnTo = -1;
  /** Draws the plan up to a share of its length; returns the pencil's point. */
  const drawSketch = (plan: Plan, q: number): number[] | null => {
    pg.fillStyle = "#efebe2";
    pg.fillRect(0, 0, CW, CH);
    // Faint grid, as on drafting paper.
    pg.strokeStyle = "rgba(60,120,140,0.10)";
    pg.lineWidth = 1;
    for (let x = 0; x < CW; x += CW / 28) {
      pg.beginPath();
      pg.moveTo(x, 0);
      pg.lineTo(x, CH);
      pg.stroke();
    }
    for (let y = 0; y < CH; y += CW / 28) {
      pg.beginPath();
      pg.moveTo(0, y);
      pg.lineTo(CW, y);
      pg.stroke();
    }
    pg.strokeStyle = "#2a2724";
    pg.lineWidth = CW / 300;
    pg.lineCap = "round";
    pg.lineJoin = "round";
    let left = q * plan.total;
    let tip: number[] | null = null;
    plan.strokes.forEach((s) => {
      if (left <= 0) return;
      pg.beginPath();
      pg.moveTo(s[0][0], s[0][1]);
      for (let i = 1; i < s.length; i++) {
        const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
        if (left >= d) {
          pg.lineTo(s[i][0], s[i][1]);
          left -= d;
          tip = s[i];
        } else {
          const k = left / d;
          tip = [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * k, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * k];
          pg.lineTo(tip[0], tip[1]);
          left = 0;
          break;
        }
      }
      pg.stroke();
    });
    paperTex.needsUpdate = true;
    return tip;
  };
  /** The phone shows the last screen built until the new one is wiped over it. */
  const drawScreen = (which: number, reveal: number) => {
    layouts[1 - which].draw(sg, 2);
    if (reveal <= 0) {
      screenTex.needsUpdate = true;
      return;
    }
    sg.save();
    sg.beginPath();
    sg.rect(0, 0, screenCanvas.width, screenCanvas.height * reveal);
    sg.clip();
    layouts[which].draw(sg, 2);
    sg.restore();
    screenTex.needsUpdate = true;
  };

  const CYCLE = 12;
  root.updateMatrixWorld(true);
  const rest = new Vector3(0.12, 0, 0.16);
  const tipAt = new Vector3();
  const setPencil = (p: Vector3, lift: number) => {
    tilt.position.set(p.x, p.y + lift, p.z);
  };
  if (ctx.still) {
    drawSketch(plans[0], 1);
    drawScreen(0, 1);
    setPencil(rest, 0);
  }

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.95,
    exposure: 1.02,
    frame: { target: new Vector3(0.05, 0.05, 0.03), radius: 0.44, yaw: 0.2, pitch: 0.7, fov: 30, orbit: 0.2 },
    key: { dir: new Vector3(-0.55, 1, 0.5), intensity: 2.2, color: 0xfff1e0, box: 0.9 },
    hemi: { sky: 0xfff6ec, ground: 0x4a3a2c, intensity: 0.45 },
    ground: { y: -0.036 - 0.04, size: 5, opacity: ctx.dark ? 0.45 : 0.18 },
    update(t) {
      if (ctx.still) return;
      const cycle = Math.floor(t / CYCLE);
      const which = cycle % 2;
      const c = t - cycle * CYCLE;
      const plan = plans[which];
      // 0-0.6s pencil travels in, 0.6-5.6s draws, 5.6-7.2s screen builds, 11-12s sheet clears.
      const q = Math.min(1, Math.max(0, (c - 0.6) / 5));
      const reveal = Math.min(1, Math.max(0, (c - 5.6) / 1.6));
      const clearing = c > 11;
      const key = Math.round(q * 400) + (clearing ? 1000 : 0) + which * 10000;
      if (key !== drawnTo) {
        drawnTo = key;
        const tip = clearing ? null : drawSketch(plan, q);
        if (clearing) drawSketch(plan, 0);
        if (tip) tipAt.copy(paperToWorld(tip[0], tip[1]));
      }
      if (shown !== Math.round(reveal * 60) + which * 100) {
        shown = Math.round(reveal * 60) + which * 100;
        drawScreen(which, reveal);
      }
      if (c < 0.6) {
        const start = paperToWorld(BOX.x, BOX.y);
        const k = c / 0.6;
        setPencil(rest.clone().lerp(start, k * k * (3 - 2 * k)), Math.sin(k * Math.PI) * 0.03);
      } else if (q < 1) {
        setPencil(tipAt, 0);
      } else {
        const k = Math.min(1, (c - 5.6) / 0.8);
        setPencil(tipAt.clone().lerp(rest, k * k * (3 - 2 * k)), Math.sin(k * Math.PI) * 0.03);
      }
    },
  };
}

// ============================================================ Migration

export async function buildMigration(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { palette } = ctx;
  const [cabinet, crt] = await Promise.all([ctx.model("vintage_wooden_drawer_01"), ctx.model("television_02")]);

  const slab = new Mesh(
    new BoxGeometry(2.7, 0.12, 1.5),
    new MeshStandardMaterial({ map: concrete({ base: ctx.dark ? "#4a4743" : "#b9b4ab", size: 512, seed: 7, repeat: 2 }), roughness: 0.92 }),
  );
  slab.position.y = -0.06;
  slab.receiveShadow = slab.castShadow = true;
  root.add(slab);

  // The old way: a filing cabinet, with a terminal on it.
  fit(cabinet, 1.05);
  cabinet.position.add(new Vector3(-0.68, 0, 0));
  cabinet.rotation.y = 0.12;
  root.add(cabinet);
  fit(crt, 0.36);
  crt.position.add(new Vector3(-0.8, 0, 0.02));
  crt.rotation.y = 0.32;
  root.add(crt);
  root.updateMatrixWorld(true);
  const cabTop = (() => {
    let maxY = 0;
    cabinet.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);
      maxY = Math.max(maxY, b.max.y);
    });
    return maxY;
  })();
  crt.position.y += cabTop;
  // The drawer that is being emptied.
  let drawer: Object3D | null = null;
  cabinet.traverse((o) => {
    if (/drawer03$/.test(o.name)) drawer = o;
  });
  const drawerZ = drawer ? (drawer as Object3D).position.z : 0;

  // The new way: a rack.
  const units = [2, 1, 1, 2, 1, 1, -1, 2, 1, 1, 2, 1, 1, -1, 2, 2, 1, 1];
  const r = rack(units);
  r.group.position.set(0.82, 0, -0.08);
  r.group.rotation.y = -0.38;
  root.add(r.group);

  // The wire between them, and the records travelling along it.
  root.updateMatrixWorld(true);
  const from = new Vector3(-0.68, cabTop * 0.62, 0.45);
  const to = new Vector3(0.5, 1.25, 0.22);
  const curve = new CatmullRomCurve3([from, new Vector3(-0.3, 1.3, 0.55), new Vector3(0.12, 1.52, 0.45), to]);
  const brass = new MeshStandardMaterial({ color: palette.brass, metalness: 1, roughness: 0.35 });
  const wire = new Mesh(new TubeGeometry(curve, 80, 0.006, 8, false), brass);
  wire.castShadow = true;
  root.add(wire);
  const cardMat = new MeshStandardMaterial({ color: 0xefe6cf, roughness: 0.85 });
  const cards: Mesh[] = [];
  const N = 7;
  for (let i = 0; i < N; i++) {
    const c = new Mesh(new BoxGeometry(0.11, 0.07, 0.002), cardMat);
    c.castShadow = true;
    root.add(c);
    cards.push(c);
  }
  const glow = new PointLight(palette.ember, 0, 1.2, 2);
  glow.position.copy(to);
  root.add(glow);

  let lit = 0;
  let lastArrivals = 0;
  const tmp = new Vector3();
  const look = new Vector3();
  const place = (t: number) => {
    // Cards are spaced along the wire and arrive one by one.
    for (let i = 0; i < N; i++) {
      const u = ((t * 0.09 + i / N) % 1 + 1) % 1;
      curve.getPointAt(u, tmp);
      curve.getTangentAt(u, look);
      cards[i].position.copy(tmp).add(new Vector3(0, -0.045, 0));
      cards[i].lookAt(tmp.clone().add(new Vector3(look.z, 0, -look.x)));
      const s = Math.min(1, u * 12, (1 - u) * 12);
      cards[i].scale.setScalar(Math.max(0.001, s));
    }
  };
  if (ctx.still) {
    place(0.3);
    for (let i = 0; i < r.count * 0.7; i++) setLed(r, i, i % 2 ? LED_AMBER : LED_GREEN);
  }

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.9,
    exposure: 1.05,
    frame: { target: new Vector3(0.05, 0.62, 0.05), radius: 1.68, yaw: 0.18, pitch: 0.2, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.5, 1, 0.6), intensity: 2.2, color: 0xfff0dc, box: 2.2 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.5 },
    ground: { y: -0.12, size: 12, opacity: ctx.dark ? 0.5 : 0.2 },
    update(t, dt, _p, scroll) {
      if (ctx.still) return;
      const tt = t * (1 + Math.min(1, Math.max(0, scroll)) * 0.8);
      place(tt);
      if (drawer) (drawer as Object3D).position.z = drawerZ + 0.12 * Math.min(1, t / 1.5);
      // One unit lights for every record that arrives; a full rack starts again.
      const arrivals = Math.floor(tt * 0.09 * N);
      if (arrivals !== lastArrivals) {
        lastArrivals = arrivals;
        if (lit >= r.count) {
          lit = 0;
          for (let i = 0; i < r.count; i++) setLed(r, i, LED_OFF);
        }
        setLed(r, lit, lit % 2 ? LED_AMBER : LED_GREEN);
        lit++;
        glow.intensity = 1.2;
      }
      glow.intensity = Math.max(0, glow.intensity - dt * 2.4);
    },
  };
}

// ============================================================ Enterprise

export async function buildEnterprise(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const { palette } = ctx;
  // A raised floor of 600 mm tiles, cut open along its front so the
  // pedestals and the cable tray in the void show, as on a section drawing.
  // The tile grid is set out from the rack fronts; the row in front of them
  // (the cold aisle) is perforated.
  const tiles = tileTexture(ctx.dark, [3]);
  tiles.offset.set(0.092, -0.0458);
  root.add(raisedFloor(2.6, 1.8, 0.12, tiles, { z0: 0.19, z1: 0.62 }));

  // Three racks, each fed from a patch panel and a switch at the top, with a
  // UPS at the bottom and every empty unit closed by a blanking panel:
  // compute, storage, and a mixed rack.
  const rackXs = [-0.62, 0, 0.62];
  const C = "compute" as const;
  const S = "storage" as const;
  const B = "blank" as const;
  const specs: RackSpec[] = [
    ["ups", S, S, B, C, C, C, C, C, C, B, C, C, C, C, B, B, "manager", "switch", "patch"],
    ["ups", S, S, S, S, S, B, B, C, C, C, B, B, "manager", "switch", "patch"],
    ["ups", C, C, C, C, C, C, C, C, B, B, S, S, B, "manager", "switch", "patch", "switch", "patch"],
  ];
  const row = serverRow(specs, rackXs, 0.19);
  root.add(row.group);
  const racks = rackXs.map((x) => ({ x }));
  racks.forEach(({ x }) => {
    // A badge reader on each door.
    const reader = new Mesh(new BoxGeometry(0.05, 0.08, 0.012), new MeshStandardMaterial({ color: 0x15171a, roughness: 0.4 }));
    reader.position.set(x + 0.2, 0.98, 0.19 + 0.024);
    const ok = new Mesh(new BoxGeometry(0.01, 0.01, 0.004), new MeshBasicMaterial({ color: LED_GREEN, toneMapped: false }));
    ok.position.set(reader.position.x, reader.position.y + 0.025, reader.position.z + 0.008);
    root.add(reader, ok);
  });

  // Overhead ladder tray, with fibre dropping into each rack.
  const trayMat = new MeshStandardMaterial({ color: 0x8d9095, metalness: 1, roughness: 0.4 });
  const tray = new Group();
  for (const z of [-0.12, 0.12]) {
    const rail = new Mesh(new BoxGeometry(2.1, 0.03, 0.012), trayMat);
    rail.position.set(0, 1.72, z - 0.2);
    tray.add(rail);
  }
  for (let x = -1.0; x <= 1.0; x += 0.12) {
    const rung = new Mesh(new BoxGeometry(0.012, 0.008, 0.24), trayMat);
    rung.position.set(x, 1.71, -0.2);
    tray.add(rung);
  }
  for (const x of [-1, 1]) {
    const rod = new Mesh(new CylinderGeometry(0.006, 0.006, 0.2, 8), trayMat);
    rod.position.set(x * 0.95, 1.83, -0.2);
    tray.add(rod);
  }
  shadows(tray);
  root.add(tray);
  const fibreMat = new MeshStandardMaterial({ color: palette.ember, roughness: 0.5 });
  racks.forEach((_, i) => {
    const x = (i - 1) * 0.62;
    const c = new CatmullRomCurve3([
      new Vector3(x - 0.5, 1.735, -0.22),
      new Vector3(x - 0.1, 1.735, -0.22),
      new Vector3(x + 0.08, 1.66, -0.24),
      new Vector3(x + 0.12, 1.43, -0.3),
    ]);
    const f = new Mesh(new TubeGeometry(c, 40, 0.008, 6, false), fibreMat);
    f.castShadow = true;
    root.add(f);
  });
  // The tray carries a dressed bundle of copper along its length.
  {
    const bundle = [];
    for (let k = 0; k < 7; k++) {
      const oz = -0.2 - 0.07 + (k % 4) * 0.045;
      const oy = 1.733 + Math.floor(k / 4) * 0.011;
      bundle.push(new TubeGeometry(new CatmullRomCurve3([new Vector3(-1.05, oy, oz), new Vector3(0, oy + 0.002, oz + 0.004), new Vector3(1.05, oy, oz)]), 24, 0.0065, 6, false));
    }
    const b = new Mesh(mergeGeometries(bundle), new MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.6 }));
    bundle.forEach((g) => g.dispose());
    b.castShadow = true;
    root.add(b);
  }
  // Cool, even light from linear fittings over the aisle.
  for (const x of [-0.5, 0.5]) {
    const l = linearLight(0.95, 0.09);
    l.position.set(x, 1.95, 0.42);
    root.add(l);
  }
  // A downflow cooling unit against the back wall, beside the row.
  const crac = coolingUnit(0.3, 1.72, 0.48);
  crac.position.set(1.12, 0, -0.62);
  root.add(crac);

  // The room around them: an access-controlled server room. A back wall and a
  // side wall in acoustic grey, a camera in the corner, a gas-suppression
  // cylinder, a hazard line on the floor, and at the front a glass partition
  // whose door slides open only after the badge reader shows green.
  const acoustic = new MeshStandardMaterial({ color: ctx.dark ? 0x2b2d30 : 0x8d9196, roughness: 0.95 });
  const wallB = new Mesh(new BoxGeometry(2.6, 2.05, 0.06), acoustic);
  wallB.position.set(0, 1.025, -0.93);
  const wallS = new Mesh(new BoxGeometry(0.06, 2.05, 1.8), acoustic);
  wallS.position.set(-1.33, 1.025, -0.0);
  for (const w of [wallB, wallS]) {
    w.castShadow = w.receiveShadow = true;
    root.add(w);
  }
  const cam = new Group();
  const camBody = new Mesh(new BoxGeometry(0.11, 0.05, 0.05), new MeshStandardMaterial({ color: 0xe9eaec, roughness: 0.4 }));
  camBody.position.set(0.05, 0, 0.05);
  const lens = new Mesh(new CylinderGeometry(0.016, 0.016, 0.012, 16), new MeshStandardMaterial({ color: 0x111316, roughness: 0.1, metalness: 0.6 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.11, 0, 0.05);
  lens.rotation.z = Math.PI / 2;
  const recLed = new Mesh(new BoxGeometry(0.008, 0.008, 0.004), new MeshBasicMaterial({ color: 0xff3b2f, toneMapped: false }));
  recLed.position.set(0.06, 0.03, 0.076);
  cam.add(camBody, lens, recLed);
  cam.position.set(-1.28, 1.86, -0.86);
  cam.rotation.y = -0.75;
  cam.rotation.z = -0.35;
  shadows(cam);
  root.add(cam);
  const cyl = new Mesh(new CylinderGeometry(0.075, 0.075, 0.62, 24), new MeshStandardMaterial({ color: 0xb8342a, roughness: 0.35, metalness: 0.2 }));
  cyl.position.set(-1.16, 0.31, -0.78);
  const valve = new Mesh(new CylinderGeometry(0.03, 0.04, 0.08, 16), new MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.3, metalness: 0.9 }));
  valve.position.set(-1.16, 0.66, -0.78);
  shadows(cyl);
  shadows(valve);
  root.add(cyl, valve);
  // The cylinder feeds a pipe that runs up the corner and along the back wall to its nozzles.
  {
    const red = new MeshStandardMaterial({ color: 0xb8342a, roughness: 0.4, metalness: 0.25 });
    const path = new CatmullRomCurve3(
      [new Vector3(-1.16, 0.7, -0.78), new Vector3(-1.16, 1.9, -0.78), new Vector3(-1.16, 1.96, -0.84), new Vector3(-1.1, 1.96, -0.86), new Vector3(0.9, 1.96, -0.86)],
      false,
      "catmullrom",
      0.05,
    );
    const pipe = new Mesh(new TubeGeometry(path, 80, 0.012, 8, false), red);
    pipe.castShadow = true;
    root.add(pipe);
    for (const x of [-0.45, 0.45]) {
      const nozzle = new Mesh(new CylinderGeometry(0.012, 0.02, 0.05, 12), new MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.95, roughness: 0.25 }));
      nozzle.position.set(x, 1.925, -0.86);
      root.add(nozzle);
    }
  }
  const hazard = new Mesh(new BoxGeometry(2.4, 0.004, 0.04), new MeshStandardMaterial({ color: 0xe2b21d, roughness: 0.6 }));
  hazard.position.set(0.05, 0.002, 0.28);
  hazard.receiveShadow = true;
  root.add(hazard);
  // The glass front: fixed panes on the left, a sliding door on the right.
  const glassMat = new MeshStandardMaterial({ color: 0xdfe8ec, roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.16, depthWrite: false });
  const alu = new MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.3, metalness: 0.9 });
  const FZ = 0.62;
  const GH = 2.0;
  const DOOR = { x0: 0.5, x1: 1.12 };
  const pane = (x0: number, x1: number) => {
    const p = new Mesh(new BoxGeometry(x1 - x0, GH, 0.012), glassMat);
    p.position.set((x0 + x1) / 2, GH / 2, FZ);
    p.renderOrder = 2;
    return p;
  };
  root.add(pane(-1.3, -0.4), pane(-0.4, DOOR.x0));
  for (const x of [-1.3, -0.4, DOOR.x0, DOOR.x1 + 0.02]) {
    const m = new Mesh(new BoxGeometry(0.035, GH, 0.05), alu);
    m.position.set(x, GH / 2, FZ);
    m.castShadow = true;
    root.add(m);
  }
  const head = new Mesh(new BoxGeometry(2.46, 0.06, 0.06), alu);
  head.position.set(-0.09, GH + 0.03, FZ);
  const sill = new Mesh(new BoxGeometry(2.46, 0.02, 0.05), alu);
  sill.position.set(-0.09, 0.01, FZ);
  root.add(head, sill);
  const door = new Group();
  const leaf = new Mesh(new BoxGeometry(DOOR.x1 - DOOR.x0, GH - 0.04, 0.014), glassMat);
  leaf.renderOrder = 2;
  const stile = new Mesh(new BoxGeometry(0.03, GH - 0.04, 0.03), alu);
  stile.position.x = -(DOOR.x1 - DOOR.x0) / 2 + 0.015;
  const pull = new Mesh(new BoxGeometry(0.02, 0.4, 0.03), alu);
  pull.position.set(-(DOOR.x1 - DOOR.x0) / 2 + 0.06, 0, 0.03);
  door.add(leaf, stile, pull);
  door.position.set((DOOR.x0 + DOOR.x1) / 2, GH / 2, FZ + 0.035);
  root.add(door);
  const doorX = door.position.x;
  // The badge reader beside the door, and its state light: red, locked; green, access granted.
  const badge = new Mesh(new RoundedBoxGeometry(0.07, 0.11, 0.02, 2, 0.006), new MeshStandardMaterial({ color: 0x15171a, roughness: 0.35 }));
  badge.position.set(DOOR.x0 - 0.09, 1.1, FZ + 0.04);
  const access = new MeshBasicMaterial({ color: 0xe0442f, toneMapped: false });
  const accessLed = new Mesh(new BoxGeometry(0.03, 0.008, 0.004), access);
  accessLed.position.set(badge.position.x, 1.14, FZ + 0.052);
  root.add(badge, accessLed);
  const RED = new Color(0xe0442f);
  const GREEN = new Color(0x4fd67a);
  let accessAt = -10;

  // Status: power and health steady, drives flickering with work at their
  // own rates, switch ports linked and busy, the UPS load bar part-lit. A
  // check (his, or a tap) runs amber along the row, rack by rack, bottom to top.
  const AMBER = LED_AMBER;
  const OFF = new Color(0x1a1c1e);
  const paint = (t: number, wave: number) => {
    row.ledInfo.forEach((l, i) => {
      let c = OFF;
      if (l.role === "power") c = LED_GREEN;
      else if (l.role === "health") c = l.seed < 0.06 ? AMBER : LED_GREEN;
      else if (l.role === "drive") c = Math.sin(t * (4 + l.seed * 9) + l.seed * 40) > 0.35 - l.seed * 0.5 ? LED_GREEN : OFF;
      else if (l.role === "port") c = l.seed < 0.12 ? OFF : Math.sin(t * (7 + l.seed * 11) + l.seed * 60) > 0.6 ? OFF : LED_GREEN;
      else if (l.role === "load") c = l.seed < 0.7 ? LED_GREEN : OFF;
      if (wave >= 0) {
        const pos = l.rack + l.y / 1.42;
        if (Math.abs(pos - wave) < 0.12) c = AMBER;
      }
      row.leds.setColorAt(i, c);
    });
    row.leds.instanceColor!.needsUpdate = true;
  };
  paint(0, -1);
  let wave = -1;
  let acc = 0;

  // Ujjwal (the CTO) on his rounds: he walks up outside the glass, badges in,
  // the reader turns green and the door slides; he walks through to the third
  // rack, runs a check along the row, and, all green, turns to the visitor.
  // The story starts as the scene comes into view; under reduced motion he is
  // inside, by the rack, turned to the visitor, the door shut.
  // (a little under the cameos' scale, so the room and its racks keep the frame)
  const FS = 0.0092;
  const { ujjwal } = await loadFounders(ctx, FS);
  const LEG = 0.77 * (FS / 0.0105);
  for (const j of ["hipL", "hipR", "kneeL", "kneeR"]) ujjwal.pose(j, 0, 0, 0);
  ujjwal.pose("shoulderL", 0.05, 0, 0.1);
  ujjwal.pose("shoulderR", 0.05, 0, -0.1);
  ujjwal.pose("elbowL", -0.18);
  ujjwal.pose("elbowR", -0.18);
  root.add(ujjwal.root);
  const P = [
    new Vector3(1.75, 0, FZ + 0.36),
    new Vector3(0.24, 0, FZ + 0.36), // at the reader
    new Vector3(0.81, 0, FZ + 0.36), // at the door
    new Vector3(0.81, 0, 0.42), // through it, by the third rack
  ];
  // [start, end] in seconds after he sets off, for each leg of the walk
  const LEGS: [number, number, number][] = [
    [0, 2.6, 0],
    [3.7, 4.7, 1],
    [4.75, 5.8, 2],
  ];
  const BADGE = 3.0; // when the badge meets the reader
  const CHECK = 6.2; // the check runs along the row
  const TURN = 8.8; // he turns to the visitor
  let w = ctx.still ? 99 : -1;
  let phase = 0;
  let nodded = ctx.still;
  const where = new Vector3();
  const prev = new Vector3().copy(ctx.still ? P[3] : P[0]);
  const readerAt = new Vector3(DOOR.x0 - 0.09, 1.12, FZ + 0.04);
  const rackAt = new Vector3(0.62, 1.0, 0.15);
  const eye = new Vector3();
  const look = new Vector3();
  const place = (dt: number) => {
    where.copy(P[0]);
    let striding = 0;
    for (const [a, b, i] of LEGS) {
      if (w >= b) where.copy(P[i + 1]);
      else if (w > a) {
        const k = (w - a) / (b - a);
        const e = k * k * (3 - 2 * k);
        where.lerpVectors(P[i], P[i + 1], e);
        striding = Math.min(1, (w - a) * 4, (b - w) * 4);
        break;
      }
    }
    if (w >= 99) where.copy(P[3]);
    const d = where.distanceTo(prev);
    phase += (d / 0.26) * Math.PI;
    // facing: along the path while walking; the glass at the reader; the rack; then the visitor
    let yaw = Math.PI;
    if (d > 1e-4) yaw = Math.atan2(where.x - prev.x, where.z - prev.z);
    else if (w > TURN || w >= 99) yaw = 0.55;
    const r = ujjwal.root.rotation.y;
    const diff = Math.atan2(Math.sin(yaw - r), Math.cos(yaw - r));
    ujjwal.root.rotation.y = r + diff * (ctx.still ? 1 : Math.min(1, dt * 5));
    prev.copy(where);
    return striding;
  };

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.9,
    exposure: 1.05,
    frame: { target: new Vector3(0, 0.86, -0.05), radius: 1.62, yaw: 0.42, pitch: 0.16, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.45, 1, 0.65), intensity: 2.1, color: 0xfff0dc, box: 2.4 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.5 },
    ground: { y: -0.12, size: 12, opacity: ctx.dark ? 0.5 : 0.2 },
    tap() {
      wave = -0.3;
      if (w < 0 || w > TURN) accessAt = -1;
    },
    update(t, dt, p, _scroll, _pin, through = 0.5) {
      if (ctx.still) {
        place(dt);
        ujjwal.root.position.set(P[3].x, LEG, P[3].z);
        viewerPoint(new Vector3(0, 0.86, -0.05), 0.42, 0.16, 4.2, 0, 0, eye);
        ujjwal.update(t, dt, eye, 0);
        return;
      }
      // his walk, once the scene is in view
      if (w < 0 && through > 0.12) w = 0;
      if (w >= 0 && w < 99) w += dt;
      const striding = place(dt);
      const raise = w > 2.5 && w < 3.7 ? Math.sin(((w - 2.5) / 1.2) * Math.PI) : 0;
      ujjwal.pose("shoulderR", 0.05 - 1.3 * raise, 0, -0.1 - 0.12 * raise);
      ujjwal.pose("elbowR", -0.18 - 0.2 * raise);
      if (w >= BADGE && w - dt < BADGE) accessAt = t;
      if (w >= CHECK && w - dt < CHECK) wave = -0.3;
      if (!nodded && w > TURN + 0.5) {
        nodded = true;
        ujjwal.play("nod");
      }
      viewerPoint(new Vector3(0, 0.86, -0.05), 0.42, 0.16, 4.2, p.nx * p.active, p.ny * p.active, eye);
      if (w < 0) look.copy(eye);
      else if (w < 2.4) look.set(where.x - 1.2, 1.4, where.z);
      else if (w < 3.7) look.copy(readerAt);
      else if (w < 5.9) look.set(0.81, 1.35, -0.6);
      else if (w < TURN) look.copy(rackAt).setX(0.62 - (Math.min(1, (w - CHECK) / 2.2) - 0.5) * 1.2);
      else look.copy(eye);
      ujjwal.update(t, dt, look, 0);
      const rise = ujjwal.walk(phase, striding);
      ujjwal.root.position.set(where.x, LEG + rise, where.z);
      // Access: on his badge (or a tap, when he is not on his way in): the
      // light turns green, the door slides open, holds, closes, and the light
      // returns to red.
      const a = accessAt < 0 ? (accessAt === -1 ? 0 : 99) : t - accessAt;
      if (accessAt === -1) accessAt = t;
      const open = a < 0.35 ? 0 : a < 1.3 ? (a - 0.35) / 0.95 : a < 3.6 ? 1 : a < 4.6 ? 1 - (a - 3.6) : 0;
      const e = open * open * (3 - 2 * open);
      door.position.x = doorX + e * (DOOR.x1 - DOOR.x0 - 0.06);
      access.color.copy(a < 4.8 ? GREEN : RED);
      if (wave >= 0 || wave > -0.31) {
        wave += dt * 1.6;
        if (wave > 3.4) wave = -1;
      }
      acc += dt;
      // Status lights change about eight times a second, not every frame.
      if (acc > 0.12 || wave > -1) {
        acc = 0;
        paint(t, wave);
      }
    },
  };
}
