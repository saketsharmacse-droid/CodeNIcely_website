/**
 * The founders, Meghal Agrawal (Founder & CEO) and Ujjwal Agrawal (Co-founder
 * & CTO), as stylised caricature figures. Built locally from captioned
 * photographs and interview frames (see references/founders/README.md and
 * PROJECT_NOTES.md): the face is the averaged MediaPipe landmark shape of each
 * founder, its deviation from the mean face gently exaggerated, carrying a
 * texture baked from the same photographs; hair, eyes, clothing and body are
 * modelled. A stylised likeness, not a portrait.
 *
 * Each figure is a GLB of named joints (headPivot, chest, shoulderL/R,
 * elbowL/R, wristL/R, eyeL/R and their lids), posed and animated here with
 * no skinning: the head and eyes follow a target, the eyes blink, the chest
 * breathes, and a few gestures (a wave, a nod, an explaining hand) play when
 * asked. Everything is still under reduced motion.
 */
import { CanvasTexture, MathUtils, Mesh, MeshStandardMaterial, Object3D, RepeatWrapping, Vector3 } from "three";
import type { StageContext } from "./stageRuntime";

export type FounderId = "meghal" | "ujjwal";
export type Gesture = "wave" | "nod" | "explain";

/** Combed strands for the hair's bump map, drawn once. */
let strandTex: CanvasTexture | null = null;
function strands() {
  if (strandTex) return strandTex;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#808080";
    g.fillRect(0, 0, c.width, c.height);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.globalAlpha = 0.5;
    for (let i = 0; i < 1300; i++) {
      const x = rnd() * c.width,
        y = rnd() * c.height,
        l = 30 + rnd() * 100,
        v = Math.round(90 + rnd() * 90);
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = 0.6 + rnd() * 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 3, y + l * 0.3, x - 3, y + l * 0.6, x + (rnd() - 0.5) * 7, y + l);
      g.stroke();
    }
  }
  strandTex = new CanvasTexture(c);
  strandTex.wrapS = strandTex.wrapT = RepeatWrapping;
  strandTex.repeat.set(3, 1);
  return strandTex;
}

const ease = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
/** 0 → 1 → 0 over a gesture's life. */
const bell = (x: number) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x) ** 2);

export class Founder {
  readonly root: Object3D;
  private j: Record<string, Object3D> = {};
  private rest: Record<string, Vector3> = {};
  private head = { yaw: 0, pitch: 0 };
  private eye = { yaw: 0, pitch: 0 };
  private blinkAt = 2 + Math.random() * 3;
  private blinkT = -1;
  private gesture: { kind: Gesture; t: number; dur: number } | null = null;
  private tmp = new Vector3();
  /** Seated with forearms on the desk, or standing with arms down. */
  constructor(
    root: Object3D,
    readonly id: FounderId,
    private still: boolean,
  ) {
    this.root = root;
    for (const n of ["headPivot", "chest", "hips", "shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR", "eyeL", "eyeR", "eyeLLid", "eyeRLid", "hipL", "hipR", "kneeL", "kneeR"]) {
      const o = root.getObjectByName(n);
      if (o) {
        this.j[n] = o;
        this.rest[n] = new Vector3(o.rotation.x, o.rotation.y, o.rotation.z);
      }
    }
    // the hair's strands, generated here rather than shipped
    root.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh && (m.name === "hairBase" || m.parent?.name === "hairBase")) {
        const mat = m.material as MeshStandardMaterial;
        mat.bumpMap = strands();
        mat.bumpScale = 1.4;
        mat.needsUpdate = true;
      }
    });
  }

  /** Sets a joint's resting rotation (radians), the pose gestures return to. */
  pose(joint: string, x = 0, y = 0, z = 0) {
    const o = this.j[joint];
    if (!o) return;
    o.rotation.set(x, y, z);
    this.rest[joint] = new Vector3(x, y, z);
  }

  play(kind: Gesture) {
    if (this.still || this.gesture) return;
    this.gesture = { kind, t: 0, dur: kind === "wave" ? 2.2 : kind === "nod" ? 1.1 : 2.6 };
  }

  get busy() {
    return this.gesture !== null;
  }

  /**
   * Moves a joint part of the way (w 0..1) from where update() left it towards
   * a pose: reaching for a lamp, lifting a laptop lid, pointing at a board.
   * Call after update(); w eased by the scene, so every reach starts and ends
   * at rest without a jump.
   */
  blend(joint: string, x: number, y: number, z: number, w: number) {
    const o = this.j[joint];
    if (!o || w <= 0) return;
    const k = Math.min(1, w);
    o.rotation.x += (x - o.rotation.x) * k;
    o.rotation.y += (y - o.rotation.y) * k;
    o.rotation.z += (z - o.rotation.z) * k;
  }

  /** The joint's resting rotation, for poses expressed relative to it. */
  restOf(joint: string) {
    return this.rest[joint] ?? new Vector3();
  }

  /**
   * A walking stride (standing figures). `phase` advances with the distance
   * covered (radians), `amount` 0..1 fades the stride in and out, so a figure
   * that stops settles back to its standing pose. Legs swing from the hips, the
   * knee bends as the leg passes under the body, the arms counter-swing.
   * Call after update(); returns the hips' rise for the scene to add to y.
   */
  walk(phase: number, amount: number) {
    const a = this.still ? 0 : Math.min(1, Math.max(0, amount));
    for (const side of ["L", "R"] as const) {
      const s = side === "L" ? 1 : -1;
      const hip = this.j["hip" + side],
        knee = this.j["knee" + side],
        sh = this.j["shoulder" + side];
      const swing = Math.sin(phase) * s;
      if (hip) hip.rotation.x = this.rest["hip" + side].x - swing * 0.36 * a;
      if (knee) knee.rotation.x = this.rest["knee" + side].x + Math.max(0, Math.sin(phase + 1.2) * s) * 0.6 * a;
      if (sh) sh.rotation.x += swing * 0.28 * a;
    }
    return Math.abs(Math.cos(phase)) * 0.012 * a;
  }

  /** target: a world point to look at (null: rest). typing: 0..1 hands at work. */
  update(t: number, dt: number, target: Vector3 | null, typing = 0) {
    const J = this.j;
    const k = this.still ? 1 : Math.min(1, dt * 4);
    // ---- gaze: head first (with a little of it in the chest), eyes lead ----
    let yaw = 0,
      pitch = 0.08;
    if (target && J.headPivot && J.headPivot.parent) {
      const local = J.headPivot.parent.worldToLocal(this.tmp.copy(target)).sub(J.headPivot.position);
      yaw = Math.atan2(local.x, local.z);
      pitch = -Math.atan2(local.y, Math.hypot(local.x, local.z));
    }
    const wantYaw = MathUtils.clamp(yaw, -1.1, 1.1);
    const wantPitch = MathUtils.clamp(pitch, -0.35, 0.4);
    this.head.yaw += (MathUtils.clamp(wantYaw * 0.85, -0.85, 0.85) - this.head.yaw) * k * 0.7;
    this.head.pitch += (wantPitch * 0.8 - this.head.pitch) * k * 0.7;
    this.eye.yaw += (MathUtils.clamp((wantYaw - this.head.yaw) * 1.4, -0.4, 0.4) - this.eye.yaw) * Math.min(1, k * 2.5);
    this.eye.pitch += (MathUtils.clamp((wantPitch - this.head.pitch) * 1.4, -0.25, 0.25) - this.eye.pitch) * Math.min(1, k * 2.5);

    // ---- gesture offsets ----
    let nod = 0,
      wave = 0,
      explain = 0,
      gt = 0;
    if (this.gesture) {
      const g = this.gesture;
      g.t += dt;
      gt = g.t / g.dur;
      if (gt >= 1) this.gesture = null;
      else if (g.kind === "nod") nod = Math.sin(gt * Math.PI * 2) * bell(gt) * 0.22;
      else if (g.kind === "wave") wave = bell(gt);
      else explain = bell(gt);
    }

    if (J.headPivot) {
      J.headPivot.rotation.y = this.head.yaw * 0.78;
      J.headPivot.rotation.x = this.head.pitch + nod;
      J.headPivot.rotation.z = this.still ? 0 : Math.sin(t * 0.37 + (this.id === "meghal" ? 0 : 2)) * 0.03;
    }
    if (J.chest) {
      const r = this.rest.chest;
      J.chest.rotation.y = r.y + this.head.yaw * 0.22;
      const br = this.still ? 0 : Math.sin(t * 1.55 + (this.id === "meghal" ? 0 : 1.3));
      J.chest.scale.set(1 + br * 0.006, 1 + br * 0.009, 1 + br * 0.012);
    }
    for (const s of ["eyeL", "eyeR"] as const) {
      const e = J[s];
      if (e) {
        e.rotation.y = this.eye.yaw;
        e.rotation.x = this.eye.pitch;
      }
    }
    // ---- blink: a quick close and open every few seconds ----
    let lid = 0;
    if (!this.still) {
      if (this.blinkT < 0 && t > this.blinkAt) this.blinkT = 0;
      if (this.blinkT >= 0) {
        this.blinkT += dt;
        lid = bell(this.blinkT / 0.18);
        if (this.blinkT > 0.18) {
          this.blinkT = -1;
          this.blinkAt = t + 2.2 + Math.random() * 3.8;
        }
      }
    }
    for (const s of ["eyeLLid", "eyeRLid"] as const) {
      const l = J[s];
      if (l) l.rotation.x = this.rest[s].x + lid * 1.45;
    }

    // ---- hands: at the keys, a wave, or explaining something ----
    const rs = this.rest;
    const type = this.still ? 0 : typing;
    for (const side of ["L", "R"] as const) {
      const sh = J["shoulder" + side],
        el = J["elbow" + side],
        wr = J["wrist" + side];
      if (!sh || !el || !wr) continue;
      const ph = side === "L" ? 0 : 1.7;
      const tap = type * Math.max(0, Math.sin(t * 9 + ph * 3)) * 0.06;
      const right = side === "R";
      // the figure's right hand waves or explains
      const w = right ? wave : 0;
      const ex = right ? explain : 0;
      sh.rotation.x = rs["shoulder" + side].x + tap * 0.4 + ex * -0.35 + w * -0.6;
      sh.rotation.z = rs["shoulder" + side].z + w * -0.9;
      el.rotation.x = rs["elbow" + side].x - tap + ex * -0.7 + w * -1.1;
      wr.rotation.z = rs["wrist" + side].z + (w ? Math.sin(t * 9) * 0.45 * w : 0) + ex * Math.sin(gt * 10) * 0.25;
      wr.rotation.x = rs["wrist" + side].x + ex * -0.3;
    }
  }
}

export async function loadFounders(ctx: StageContext, scale = 0.0095) {
  const [m, u] = await Promise.all([ctx.model("founder-meghal"), ctx.model("founder-ujjwal")]);
  for (const r of [m, u]) {
    // The GLBs were exported side by side, each figure's node carrying its
    // place in that line-up (x = ±38 cm). Clear it, so a figure's root is its
    // hips and a scene puts the figure exactly where it says.
    for (const c of r.children) c.position.set(0, 0, 0);
    r.scale.setScalar(scale);
  }
  return { meghal: new Founder(m, "meghal", ctx.still), ujjwal: new Founder(u, "ujjwal", ctx.still) };
}

/**
 * The figures as modelled, in GLB units (cm), measured from the shipped GLBs:
 * seated, hips at the origin, facing +z. The soles are `sole` below the hips,
 * the underside of the seat `under` below, the back of the torso `back`
 * behind; the thigh runs `thigh` forward from the hip joint to the knee.
 */
const SEATED = { sole: 37.7, under: 1.2, back: 9.2, thigh: 36 };
/**
 * plastic_monobloc_chair_01 as shipped (metres): it faces +z, its seat top is
 * at `seat`, the backrest's front face at shoulder-blade height is at z =
 * `back`. Shown at `scale` of its real size, to suit the figures' proportions.
 */
export const MONOBLOC = { seat: 0.444, back: -0.259, scale: 0.92 };

/**
 * Seats a figure with its hips at (x, z) on a surface at `seatTop`, facing
 * `yaw` (0: +z), the soles flat on `floor`: the thighs slope just enough for
 * the feet to reach it (the shins stay upright).
 */
export function seat(f: Founder, x: number, seatTop: number, z: number, yaw: number, floor: number) {
  const s = f.root.scale.x;
  const hipY = seatTop + SEATED.under * s;
  const drop = (hipY - floor) / s - SEATED.sole;
  const tilt = Math.asin(MathUtils.clamp(drop / SEATED.thigh, -0.5, 0.5));
  // The legs are modelled straight and seated by the joints (hip -90°, knee +90°).
  for (const side of ["L", "R"]) {
    f.pose("hip" + side, -Math.PI / 2 + tilt, 0, 0);
    f.pose("knee" + side, Math.PI / 2 - tilt, 0, 0);
  }
  f.root.position.set(x, hipY, z);
  f.root.rotation.y = yaw;
}

/** Sets a monobloc chair at (x, floor, z), facing `yaw`, at the scale the figures use. */
export function placeChair(chair: Object3D, x: number, floor: number, z: number, yaw: number) {
  chair.scale.setScalar(MONOBLOC.scale);
  chair.rotation.set(0, yaw, 0);
  chair.position.set(x, floor, z);
}

/**
 * A figure in a monobloc chair, as one composition: the chair faces the way
 * the figure does, its seat under the figure's hips, its backrest just behind
 * the figure's back, and the figure's soles on the floor. (x, z) is where the
 * hips are; the chair goes where that puts it.
 */
export function seatOnChair(f: Founder, chair: Object3D, x: number, floor: number, z: number, yaw: number) {
  const k = MONOBLOC.scale;
  // the hips, in the chair's own frame: forward of the backrest by the depth of the back, with a finger's gap
  const hz = MONOBLOC.back * k + SEATED.back * f.root.scale.x + 0.02;
  placeChair(chair, x - Math.sin(yaw) * hz, floor, z - Math.cos(yaw) * hz, yaw);
  seat(f, x, floor + MONOBLOC.seat * k, z, yaw, floor);
}

/** The point a figure should look at to meet the visitor's eye, given the stage's frame. */
export function viewerPoint(target: Vector3, yaw: number, pitch: number, dist: number, nx: number, ny: number, out = new Vector3()) {
  const cy = Math.cos(pitch);
  out.set(Math.sin(yaw) * cy * dist, Math.sin(pitch) * dist, Math.cos(yaw) * cy * dist).add(target);
  // the pointer moves the gaze across the screen: right along the camera's right, up along world up
  out.x += Math.cos(yaw) * nx * dist * 0.35;
  out.z += -Math.sin(yaw) * nx * dist * 0.35;
  out.y += -ny * dist * 0.22;
  return out;
}

export { ease as founderEase };
