/**
 * Manifesto: the block and the plumb line. A rough stone (Poly Haven, CC0)
 * stands on a plinth; planes carve it away, face by face, to the precise
 * block inside: speed doing the rough work, care deciding where it stops.
 * Chips fall as it goes. Beside it a brass plumb bob hangs on a fine line,
 * marking true vertical; it swings when the pointer passes and settles back.
 */
import {
  Box3,
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Plane,
  TetrahedronGeometry,
  Vector2,
  Vector3,
} from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { liveMesh, place, rng } from "./city/kit";

const PLINTH = { w: 1.5, h: 0.34, d: 1.2 };
const ROCK = 0.92;
const CORE = 0.5;
const POST = { x: -0.98, z: 0.05, h: 1.75, arm: 0.47 };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

export async function build(ctx: StageContext): Promise<StageBuild> {
  ctx.renderer.localClippingEnabled = true;
  const root = new Group();
  const r = rng(11);
  const y0 = PLINTH.h;

  // Plinth.
  const plinth = new Mesh(new BoxGeometry(PLINTH.w, PLINTH.h, PLINTH.d), std({ color: 0x2a2520, roughness: 0.75 }));
  plinth.position.y = PLINTH.h / 2;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);

  // The precise block inside: dressed stone, slightly lighter, crisp edges.
  const core = new Mesh(new BoxGeometry(CORE, CORE, CORE), std({ color: 0xd9d2c5, roughness: 0.55 }));
  core.position.set(0, y0 + CORE / 2, 0);
  core.castShadow = core.receiveShadow = true;
  root.add(core);

  // The rough stone round it, stretched to a blocky mass a little larger than the core.
  const rock = await ctx.model("rock_07");
  const rb = new Box3().setFromObject(rock);
  const size = rb.getSize(new Vector3());
  rock.scale.multiply(new Vector3(ROCK / size.x, (ROCK * 0.95) / size.y, ROCK / size.z));
  const rb2 = new Box3().setFromObject(rock);
  const c2 = rb2.getCenter(new Vector3());
  rock.position.set(-c2.x, y0 - rb2.min.y - 0.02, -c2.z);
  // Three carving planes: the right face, the front face and the top.
  const planes = [new Plane(new Vector3(-1, 0, 0), 1), new Plane(new Vector3(0, 0, -1), 1), new Plane(new Vector3(0, -1, 0), 3)];
  rock.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const mat = (m.material as MeshStandardMaterial).clone();
    // The scan's colour map is red sandstone; drop it and keep the relief
    // (normal and roughness maps) on a quarry-grey stone.
    mat.map = null;
    mat.vertexColors = false; // the scan also carries a red-blue COLOR_0
    mat.color.set(0x9d978d);
    mat.roughness = 0.95;
    mat.clippingPlanes = planes;
    mat.clipShadows = true;
    mat.side = DoubleSide;
    m.material = mat;
  });
  root.add(rock);
  const rockTop = y0 + ROCK * 0.95;

  // Chips.
  const nChips = ctx.tier === 2 ? 90 : 40;
  const chips = liveMesh(new TetrahedronGeometry(0.03), std({ color: 0x8f877b, roughness: 0.9 }), nChips);
  root.add(chips);
  const chip = Array.from({ length: nChips }, () => ({ p: new Vector3(0, -9, 0), v: new Vector3(), life: 0, rest: false, s: 0.6 + r() * 0.9, yaw: r() * 6 }));
  let chipNext = 0;

  // The stand, the line and the bob.
  const brass = std({ color: 0xb4925a, roughness: 0.3, metalness: 0.9 });
  const postMat = std({ color: 0x3a332c, roughness: 0.6, metalness: 0.4 });
  const post = new Mesh(new BoxGeometry(0.05, POST.h, 0.05), postMat);
  post.position.set(POST.x, POST.h / 2, POST.z);
  const foot = new Mesh(new BoxGeometry(0.32, 0.04, 0.32), postMat);
  foot.position.set(POST.x, 0.02, POST.z);
  const arm = new Mesh(new BoxGeometry(POST.arm, 0.04, 0.04), postMat);
  arm.position.set(POST.x + POST.arm / 2, POST.h - 0.02, POST.z);
  for (const m of [post, foot, arm]) m.castShadow = true;
  root.add(post, foot, arm);
  const pivot = new Vector3(POST.x + POST.arm - 0.04, POST.h - 0.04, POST.z);
  // The bob's tip stops just above the plinth, beside the stone: true vertical at its edge.
  const len = pivot.y - y0 - 0.06 - 0.165;
  const bobGroup = new Group();
  bobGroup.position.copy(pivot);
  const line = new Mesh(new CylinderGeometry(0.0035, 0.0035, len, 6).translate(0, -len / 2, 0), new MeshStandardMaterial({ color: ctx.palette.ember, roughness: 0.6 }));
  const prof = [new Vector2(0, 0), new Vector2(0.028, 0.06), new Vector2(0.036, 0.11), new Vector2(0.03, 0.15), new Vector2(0.012, 0.165), new Vector2(0, 0.165)];
  const bob = new Mesh(new LatheGeometry(prof, 24), brass);
  bob.position.y = -len - 0.165;
  line.castShadow = bob.castShadow = true;
  bobGroup.add(line, bob);
  root.add(bobGroup);
  // A pendulum in two axes, nudged by the pointer.
  const swing = { ax: 0.06, az: -0.03, vx: 0, vz: 0 };
  let lastNx = 0;
  let lastNy = 0;

  let carve = ctx.still ? 1 : 0;
  const prev = { x: 1, z: 1, y: 3 };

  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.7,
    exposure: 1.05,
    frame: {
      target: new Vector3(0, 0.9, 0),
      radius: 1.4,
      yaw: 0.55,
      pitch: 0.28,
      fov: 30,
      orbit: 0.35,
      margin: 0.9,
      fit: new Box3(new Vector3(POST.x - 0.16, 0, -PLINTH.d / 2), new Vector3(PLINTH.w / 2, POST.h, PLINTH.d / 2)),
    },
    key: { dir: new Vector3(0.6, 1, 0.75), intensity: 2.6, color: 0xfff0dc, box: 2.2 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.5 },
    ground: { y: 0, size: 12, opacity: ctx.dark ? 0.5 : 0.2 },
    update(t, dt, p, scroll) {
      const want = ctx.still ? 1 : clamp(Math.max(0, t - 1.2) / 9 + scroll * 1.5);
      carve += (want - carve) * Math.min(1, dt * 1.2);
      // Faces in turn: right, front, then the top.
      const half = CORE / 2 + 0.002;
      const ex = 0.62;
      const px = ex + (half - ex) * ease(carve / 0.4);
      const pz = ex + (half - ex) * ease((carve - 0.3) / 0.4);
      const py = rockTop + 0.05 + (y0 + CORE + 0.002 - rockTop - 0.05) * ease((carve - 0.6) / 0.4);
      planes[0].constant = px;
      planes[1].constant = pz;
      planes[2].constant = py;
      // Chips spall from whichever face is moving.
      const moving = (prev.x - px) + (prev.z - pz) + (prev.y - py);
      prev.x = px;
      prev.z = pz;
      prev.y = py;
      if (!ctx.still && moving > 0.0004 && t > chipNext) {
        chipNext = t + 0.05;
        const c = chip.find((k) => k.life <= 0);
        if (c) {
          const fx = prev.x - 0.0 < ex - 0.01 && carve < 0.45;
          c.p.set(fx ? px : (r() - 0.5) * CORE, y0 + 0.1 + r() * (py - y0 - 0.1), fx ? (r() - 0.5) * CORE : pz);
          c.v.set((fx ? 0.6 : 0.1) * r(), 0.4 + r() * 0.5, (fx ? 0.1 : 0.6) * r());
          c.life = 6;
          c.rest = false;
        }
      }
      chip.forEach((c, i) => {
        if (c.life > 0) {
          c.life -= dt;
          if (!c.rest) {
            c.v.y -= 9.8 * dt;
            c.p.addScaledVector(c.v, dt);
            const floor = Math.abs(c.p.x) < PLINTH.w / 2 && Math.abs(c.p.z) < PLINTH.d / 2 ? y0 : 0;
            if (c.p.y < floor + 0.01) {
              c.p.y = floor + 0.01;
              c.rest = true;
            }
          }
        }
        const s = c.life > 0 ? Math.min(1, c.life) * c.s : 0;
        place(chips, i, c.p.x, c.p.y, c.p.z, c.yaw, s);
      });
      chips.instanceMatrix.needsUpdate = true;
      // The plumb bob: gravity back to vertical, a push from the pointer's motion.
      const k = 9.8 / (len + 0.12);
      const push = p.active * 0.9;
      swing.vx += (-k * swing.ax + (p.nx - lastNx) * push * 40) * dt;
      swing.vz += (-k * swing.az + (p.ny - lastNy) * push * 40) * dt;
      lastNx = p.nx;
      lastNy = p.ny;
      const damp = Math.exp(-dt * 0.35);
      swing.vx *= damp;
      swing.vz *= damp;
      if (ctx.still) {
        swing.ax = swing.az = 0;
      } else {
        swing.ax += swing.vx * dt;
        swing.az += swing.vz * dt;
      }
      bobGroup.rotation.set(swing.az, 0, swing.ax);
    },
  };
}
