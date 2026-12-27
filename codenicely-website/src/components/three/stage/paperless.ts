/**
 * KarroFin: the paperless loan. A phone on a stand on a desk. Three
 * documents (an ID card, a bank statement and a selfie) fly into the screen
 * one by one; the screen checks eligibility, approves, and the money arrives
 * as a stack of coins beside the stand. Then it starts again, for the next
 * borrower. The screen is a schematic, not KarroFin's product UI.
 */
import { Box3, BoxGeometry, CanvasTexture, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit, std } from "./stageRuntime";

const PHONE = { w: 0.72, h: 1.48, t: 0.07 };
const DESK = { w: 2.6, h: 0.14, d: 1.5 };
const TILT = 0.24;
const CYCLE = 15;
/** When in the cycle each card lands. */
const LAND = [1.6, 2.9, 4.2];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const SANS = "Switzer, ui-sans-serif, system-ui, sans-serif";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}
function texture(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function rounded(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** The three documents, drawn as plain schematic cards. */
function cardFace(kind: 0 | 1 | 2) {
  const [c, g] = canvas(320, 210);
  g.fillStyle = kind === 1 ? "#fbfaf6" : "#eef1f4";
  g.fillRect(0, 0, 320, 210);
  g.strokeStyle = "#c9c4b8";
  g.lineWidth = 4;
  g.strokeRect(2, 2, 316, 206);
  g.fillStyle = "#9aa1a8";
  if (kind === 0) {
    // ID card: a photo box and lines.
    g.fillStyle = "#2f6aa8";
    g.fillRect(0, 0, 320, 34);
    g.fillStyle = "#c3cad1";
    g.fillRect(22, 56, 82, 104);
    g.fillStyle = "#9aa1a8";
    for (let i = 0; i < 4; i++) g.fillRect(124, 62 + i * 26, 170 - i * 24, 10);
  } else if (kind === 1) {
    // Bank statement: rows of figures.
    g.fillStyle = "#26221e";
    g.fillRect(22, 22, 120, 14);
    g.fillStyle = "#b9b3a7";
    for (let i = 0; i < 7; i++) {
      g.fillRect(22, 58 + i * 20, 150, 7);
      g.fillRect(232, 58 + i * 20, 66, 7);
    }
  } else {
    // Selfie: a head and shoulders.
    g.fillStyle = "#d8d3c8";
    g.fillRect(0, 0, 320, 210);
    g.fillStyle = "#8c8478";
    g.beginPath();
    g.arc(160, 86, 40, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(160, 212, 86, 64, 0, Math.PI, 0);
    g.fill();
  }
  return texture(c);
}

type ScreenState = { docs: number; check: number; ok: number; paid: number };

function drawScreen(g: CanvasRenderingContext2D, s: ScreenState, ember: string) {
  const W = 512;
  const H = 1052;
  g.fillStyle = "#f6f3ec";
  g.fillRect(0, 0, W, H);
  // Status bar and title.
  g.fillStyle = "#26221e";
  g.fillRect(200, 26, 112, 22);
  g.font = `600 44px ${SANS}`;
  g.fillText("Personal loan", 40, 130);
  g.fillStyle = "#8b857a";
  g.font = `400 26px ${SANS}`;
  g.fillText("Apply in minutes, no paperwork", 40, 172);
  // Three document rows.
  const rows = ["PAN card", "Bank statement", "Selfie"];
  rows.forEach((label, i) => {
    const y = 226 + i * 112;
    const done = clamp(s.docs - i);
    rounded(g, 40, y, W - 80, 88, 18);
    g.fillStyle = done > 0.5 ? "#e3efe6" : "#ece7dd";
    g.fill();
    g.fillStyle = "#26221e";
    g.font = `500 30px ${SANS}`;
    g.fillText(label, 72, y + 55);
    g.beginPath();
    g.arc(W - 88, y + 44, 20, 0, Math.PI * 2);
    g.fillStyle = done > 0.5 ? "#1f9d55" : "#d4cec3";
    g.fill();
    if (done > 0.5) {
      g.strokeStyle = "#fff";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(W - 98, y + 44);
      g.lineTo(W - 90, y + 52);
      g.lineTo(W - 76, y + 36);
      g.stroke();
    }
  });
  // Eligibility bar.
  const by = 586;
  g.fillStyle = "#26221e";
  g.font = `500 30px ${SANS}`;
  g.fillText("Eligibility", 40, by);
  rounded(g, 40, by + 22, W - 80, 18, 9);
  g.fillStyle = "#e1dbd0";
  g.fill();
  if (s.check > 0) {
    rounded(g, 40, by + 22, (W - 80) * s.check, 18, 9);
    g.fillStyle = ember;
    g.fill();
  }
  // Approval, then disbursal.
  if (s.ok > 0) {
    g.globalAlpha = s.ok;
    const cy = 790;
    g.beginPath();
    g.arc(W / 2, cy, 78, 0, Math.PI * 2);
    g.fillStyle = "#1f9d55";
    g.fill();
    g.strokeStyle = "#fff";
    g.lineWidth = 14;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(W / 2 - 34, cy + 2);
    g.lineTo(W / 2 - 8, cy + 28);
    g.lineTo(W / 2 + 38, cy - 24);
    g.stroke();
    g.fillStyle = "#26221e";
    g.font = `600 38px ${SANS}`;
    g.textAlign = "center";
    g.fillText(s.paid > 0.5 ? "Sent to your bank" : "Approved", W / 2, cy + 140);
    g.textAlign = "left";
    g.globalAlpha = 1;
  }
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const ember = `#${ctx.palette.ember.getHexString()}`;

  const [oak, oakRough, plant] = await Promise.all([
    ctx.texture("/3d/tex/oak-veneer.webp", true),
    ctx.texture("/3d/tex/oak-veneer-rough.webp", false),
    ctx.model("potted_plant_04"),
  ]);
  for (const t of [oak, oakRough]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(1.3, 0.75);
  }

  // ---- desk and stand
  const desk = new Mesh(new RoundedBoxGeometry(DESK.w, DESK.h, DESK.d, 3, 0.025), std({ color: 0xcdb69c, map: oak, roughnessMap: oakRough, roughness: 0.85 }));
  desk.position.y = -DESK.h / 2;
  desk.castShadow = desk.receiveShadow = true;
  root.add(desk);
  // A plant at the back corner gives the desk its scale.
  fit(plant, 0.8);
  plant.position.add(new Vector3(-1.02, 0, -0.42));
  root.add(plant);
  // The stand: anodised aluminium with a rubber pad where the phone rests.
  const dark = std({ color: 0x3a3b3d, roughness: 0.38, metalness: 0.85 });
  const rubber = std({ color: 0x1b1b1c, roughness: 0.9 });
  const base = new Mesh(new RoundedBoxGeometry(0.62, 0.04, 0.5, 2, 0.015), dark);
  base.position.set(0, 0.02, 0.02);
  const back = new Mesh(new RoundedBoxGeometry(0.42, 0.9, 0.04, 2, 0.015), dark);
  back.position.set(0, 0.45, -0.18);
  back.rotation.x = -TILT - 0.1;
  const pad = new Mesh(new BoxGeometry(0.5, 0.012, 0.07), rubber);
  pad.position.set(0, 0.106, 0.17);
  pad.castShadow = true;
  root.add(pad);
  const lip = new Mesh(new RoundedBoxGeometry(0.62, 0.06, 0.06, 2, 0.015), dark);
  lip.position.set(0, 0.07, 0.17);
  for (const m of [base, back, lip]) {
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }

  // ---- the phone, leaning back on the stand
  const phone = new Group();
  phone.position.set(0, 0.06, 0.12);
  phone.rotation.x = -TILT;
  root.add(phone);
  // Graphite frame, black glass front and side keys.
  const body = new Mesh(new RoundedBoxGeometry(PHONE.w, PHONE.h, PHONE.t, 4, 0.03), std({ color: 0x2c2d30, roughness: 0.3, metalness: 0.8 }));
  body.position.y = PHONE.h / 2;
  body.castShadow = true;
  phone.add(body);
  const front = new Mesh(new PlaneGeometry(PHONE.w - 0.02, PHONE.h - 0.02), new MeshPhysicalMaterial({ color: 0x050506, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }));
  front.position.set(0, PHONE.h / 2, PHONE.t / 2 + 0.0005);
  phone.add(front);
  for (const [y, h] of [
    [PHONE.h * 0.78, 0.16],
    [PHONE.h * 0.64, 0.09],
  ]) {
    const key = new Mesh(new RoundedBoxGeometry(0.012, h, 0.03, 2, 0.005), body.material);
    key.position.set(PHONE.w / 2 + 0.004, y, 0);
    phone.add(key);
  }
  const [sc, sg] = canvas(512, 1052);
  const screenTex = texture(sc);
  const screen = new Mesh(new PlaneGeometry(PHONE.w - 0.05, PHONE.h - 0.06), new MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, PHONE.h / 2, PHONE.t / 2 + 0.001);
  phone.add(screen);
  const glow = new Mesh(new PlaneGeometry(PHONE.w + 0.3, PHONE.h + 0.3), new MeshBasicMaterial({ color: 0x7fd39a, transparent: true, opacity: 0, depthWrite: false }));
  glow.position.copy(screen.position).add(new Vector3(0, 0, -0.004));
  phone.add(glow);
  const screenWorld = (local: Vector3) => phone.localToWorld(local.clone());

  // ---- the documents
  const cards = ([0, 1, 2] as const).map((k) => {
    const m = new Mesh(new BoxGeometry(0.5, 0.33, 0.008), [
      new MeshStandardMaterial({ color: 0xe9e5dc }),
      new MeshStandardMaterial({ color: 0xe9e5dc }),
      new MeshStandardMaterial({ color: 0xe9e5dc }),
      new MeshStandardMaterial({ color: 0xe9e5dc }),
      new MeshStandardMaterial({ map: cardFace(k), roughness: 0.7 }),
      new MeshStandardMaterial({ color: 0xd6d1c6, roughness: 0.8 }),
    ]);
    m.castShadow = true;
    root.add(m);
    return m;
  });
  // Where each card waits: fanned in the air round the phone.
  const rest = [new Vector3(-0.95, 0.95, 0.25), new Vector3(0.95, 1.15, 0.1), new Vector3(-0.85, 0.35, 0.45)];
  const restRot = [0.25, -0.3, 0.18];

  // ---- the money: coins stacking beside the stand
  const nCoins = 9;
  const coinMat = std({ color: 0xc9a25a, roughness: 0.3, metalness: 0.9 });
  // A minted profile: raised rim, recessed field, so the stack catches light at every edge.
  const coinGeo = new LatheGeometry(
    [[0, 0.004], [0.072, 0.004], [0.08, 0.001], [0.09, 0.0], [0.09, 0.022], [0.08, 0.021], [0.072, 0.018], [0, 0.018]].map(([x, y]) => new Vector2(x, y - 0.011)),
    40,
  );
  const coins = Array.from({ length: nCoins }, (_, i) => {
    const m = new Mesh(coinGeo, coinMat);
    m.position.set(0.62 + (i % 3 === 2 ? 0.03 : 0), 0.011 + i * 0.024, 0.2 + (i % 2 ? 0.01 : -0.01));
    m.castShadow = true;
    root.add(m);
    return m;
  });

  let last = "";
  const paint = (s: ScreenState) => {
    const key = `${s.docs.toFixed(2)}|${s.check.toFixed(2)}|${s.ok.toFixed(2)}|${s.paid > 0.5}`;
    if (key === last) return;
    last = key;
    drawScreen(sg, s, ember);
    screenTex.needsUpdate = true;
  };

  const target = new Vector3();
  const from = new Vector3();
  let clock = ctx.still ? 9.5 : 0;
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.7,
    exposure: 1.0,
    frame: {
      target: new Vector3(0, 0.75, 0),
      radius: 1.5,
      yaw: 0.32,
      pitch: 0.2,
      fov: 30,
      orbit: 0.3,
      margin: 0.94,
      fit: new Box3(new Vector3(-1.25, -DESK.h, -0.5), new Vector3(1.25, 1.55, 0.6)),
    },
    key: { dir: new Vector3(-0.5, 1, 0.7), intensity: 2.3, color: 0xfff0dc, box: 2 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: -DESK.h, size: 10, opacity: ctx.dark ? 0.45 : 0.16 },
    update(t, dt, _p, scroll) {
      if (!ctx.still && t > 2.2) clock = (clock + dt * (1 + scroll * 1.2)) % CYCLE;
      const c = clock;
      // Cards: wait, then fly into the screen in turn; return at the cycle's end.
      let docs = 0;
      cards.forEach((card, i) => {
        const go = ease((c - (LAND[i] - 0.9)) / 0.9);
        const back = ease((c - (CYCLE - 2.2 + i * 0.25)) / 1.2);
        const k = go * (1 - back);
        if (c >= LAND[i] && back < 0.5) docs = i + 1;
        target.copy(screenWorld(new Vector3(0, PHONE.h * (0.68 - i * 0.1), PHONE.t / 2 + 0.01)));
        from.copy(rest[i]);
        from.y += Math.sin(t * 0.8 + i * 2) * 0.03;
        card.position.lerpVectors(from, target, k);
        card.position.z += Math.sin(Math.PI * k) * 0.35;
        card.rotation.set(-TILT * k, restRot[i] * (1 - k) + Math.sin(t * 0.6 + i) * 0.04 * (1 - k), restRot[i] * 0.3 * (1 - k));
        const s = 1 - k * 0.75;
        card.scale.setScalar(s);
        card.visible = k < 0.985;
      });
      const check = ease((c - 4.8) / 1.6);
      const ok = ease((c - 6.6) / 0.5);
      const paid = ease((c - 7.6) / 2);
      const reset = ease((c - (CYCLE - 1.6)) / 1.2);
      paint({ docs: reset > 0.5 ? 0 : docs, check: check * (1 - reset), ok: ok * (1 - reset), paid: paid * (1 - reset) });
      // Each coin drops onto the stack in turn.
      coins.forEach((m, i) => {
        const k = ease(paid * nCoins - i) * (1 - reset);
        m.visible = k > 0.01;
        m.position.y = 0.011 + i * 0.024 + (1 - k) * 0.4;
        m.scale.setScalar(0.6 + k * 0.4);
      });
      // A soft glow round the phone at approval.
      (glow.material as MeshBasicMaterial).opacity = ok * (1 - paid) * 0.18 * (1 - reset);
    },
  };
}
