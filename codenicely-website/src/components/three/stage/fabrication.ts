/**
 * Metal fabrication: a corner of a fab shop. A drill press and a bench vice
 * (Poly Haven, CC0) on a steel bench, a welding cart and a tool chest
 * (Poly Haven, CC0), a weld table with a part being joined, sparks at the
 * torch, tagged piece marks and an offcut bin: the things the page is about
 * (stock, cut lists, piece-mark status). Tap or click to strike an arc.
 */
import {
  Box3,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PointLight,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import { figure } from "./figures";
import type { StageBuild, StageContext } from "./stageRuntime";
import { fit } from "./stageRuntime";
import { concrete, iBeam, millScale, painted } from "./materials";

const SLAB = { w: 5.8, d: 3.8, t: 0.2 };

/** A small paper tag with a piece mark, the way shops tag parts. */
function tag(text: string) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3e7b6";
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = "#1b1712";
  g.font = "bold 34px ui-monospace, Menlo, Consolas, monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 64, 34);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  const m = new Mesh(new BoxGeometry(0.16, 0.08, 0.004), [
    painted("#e9dca8"),
    painted("#e9dca8"),
    painted("#e9dca8"),
    painted("#e9dca8"),
    new MeshStandardMaterial({ map: t, roughness: 0.8 }),
    painted("#e9dca8"),
  ]);
  return m;
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const [drill, vice, cart, chest, lampA] = await Promise.all([
    ctx.model("drill_press_01"),
    ctx.model("bench_vice_01"),
    ctx.model("portable_welding_cart"),
    ctx.model("metal_tool_chest"),
    ctx.model("hanging_industrial_lamp"),
  ]);
  // Two shop lamps on drop cables, over the bench and the weld table.
  fit(lampA, 0.62);
  const lampB = lampA.clone();
  const cableMat = new MeshStandardMaterial({ color: "#111", roughness: 0.6 });
  for (const [lamp, x, z] of [
    [lampA, -1.45, -1.2],
    [lampB, 0.85, 0.1],
  ] as const) {
    lamp.position.add(new Vector3(x, 1.85, z));
    root.add(lamp);
    const cable = new Mesh(new CylinderGeometry(0.008, 0.008, 1.6, 6), cableMat);
    cable.position.set(x, 2.45 + 0.8, z);
    root.add(cable);
    const glow = new PointLight(0xffd7a0, 1.2, 3.2, 1.8);
    glow.position.set(x, 1.8, z);
    root.add(glow);
  }

  // ---- floor ----
  const slab = new Mesh(
    new BoxGeometry(SLAB.w, SLAB.t, SLAB.d),
    [painted("#5b5852", 0.9), painted("#5b5852", 0.9), new MeshStandardMaterial({ map: concrete({ base: "#7d7872", seed: 21, repeat: 2 }), roughness: 0.88 }), painted("#4e4b46", 0.9), painted("#66625c", 0.9), painted("#5b5852", 0.9)],
  );
  slab.position.y = -SLAB.t / 2;
  slab.receiveShadow = slab.castShadow = true;
  root.add(slab);
  const hatch = painted("#d9a21b", 0.55);
  const lane = new Mesh(new BoxGeometry(SLAB.w - 0.3, 0.004, 0.08), hatch);
  lane.position.set(0, 0.002, 0.72);
  root.add(lane);

  // ---- steel workbench with the drill press and vice ----
  const frame = new MeshStandardMaterial({ color: "#2f3236", metalness: 0.55, roughness: 0.5 });
  const top = new MeshStandardMaterial({ map: millScale(31), metalness: 0.6, roughness: 0.55, color: "#9a9a9a" });
  const bench = new Group();
  const benchTop = new Mesh(new BoxGeometry(2.0, 0.06, 0.75), top);
  benchTop.position.y = 0.9;
  bench.add(benchTop);
  const shelf = new Mesh(new BoxGeometry(1.9, 0.03, 0.65), frame);
  shelf.position.y = 0.2;
  bench.add(shelf);
  for (const x of [-0.96, 0.96])
    for (const z of [-0.33, 0.33]) {
      const leg = new Mesh(new BoxGeometry(0.06, 0.88, 0.06), frame);
      leg.position.set(x, 0.44, z);
      bench.add(leg);
    }
  bench.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  bench.position.set(-1.45, 0, -1.2);
  root.add(bench);
  fit(drill, 0.92);
  drill.position.add(new Vector3(-2.05, 0.93, -1.3));
  drill.rotation.y = 0.15;
  root.add(drill);
  fit(vice, 0.36);
  vice.position.add(new Vector3(-0.75, 0.93, -1.05));
  vice.rotation.y = -Math.PI / 2;
  root.add(vice);
  const bit = drill.getObjectByName("drill_press_01_bit");

  // Stock on the bench shelf: flat bar.
  const barMat = new MeshStandardMaterial({ map: millScale(9), metalness: 0.55, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const bar = new Mesh(new BoxGeometry(1.7, 0.012, 0.08), barMat);
    bar.position.set(-1.45, 0.225 + i * 0.013, -1.35 + i * 0.09);
    bar.castShadow = bar.receiveShadow = true;
    root.add(bar);
  }

  // ---- cantilever rack with long stock (what the BOM is checked against) ----
  const rack = new Group();
  const rackMat = new MeshStandardMaterial({ color: "#2b5d8c", metalness: 0.35, roughness: 0.5 });
  for (const x of [-1.05, 0, 1.05]) {
    const col = new Mesh(iBeam(0.12, 0.08, 0.008, 0.01, 1.7), rackMat);
    col.rotation.x = -Math.PI / 2;
    col.position.set(x, 0.85, -0.25);
    rack.add(col);
    const foot = new Mesh(new BoxGeometry(0.08, 0.06, 0.7), rackMat);
    foot.position.set(x, 0.03, 0.05);
    rack.add(foot);
    for (const y of [0.45, 0.9, 1.35]) {
      const arm = new Mesh(new BoxGeometry(0.06, 0.05, 0.55), rackMat);
      arm.position.set(x, y, 0.05);
      rack.add(arm);
    }
  }
  const stockMat = new MeshStandardMaterial({ map: millScale(71), metalness: 0.6, roughness: 0.5 });
  const levels: [number, number, "tube" | "angle" | "flat"][] = [
    [0.45, 6, "tube"],
    [0.9, 4, "angle"],
    [1.35, 7, "flat"],
  ];
  for (const [y, n, kind] of levels) {
    for (let i = 0; i < n; i++) {
      const z = -0.12 + i * (0.42 / n);
      let m: Mesh;
      if (kind === "tube") {
        m = new Mesh(new CylinderGeometry(0.024, 0.024, 2.6, 12), stockMat);
        m.rotation.z = Math.PI / 2;
        m.position.set(0, y + 0.05, z);
      } else if (kind === "angle") {
        m = new Mesh(new BoxGeometry(2.6, 0.06, 0.008), stockMat);
        m.position.set(0, y + 0.055, z);
        const leg = new Mesh(new BoxGeometry(2.6, 0.008, 0.06), stockMat);
        leg.position.set(0, -0.026, 0.03);
        m.add(leg);
      } else {
        m = new Mesh(new BoxGeometry(2.6, 0.012, 0.05), stockMat);
        m.position.set(0, y + 0.032 + (i % 2) * 0.012, z);
      }
      rack.add(m);
    }
  }
  rack.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  rack.position.set(1.0, 0, -1.45);
  root.add(rack);

  // ---- welding cart and tool chest ----
  fit(cart, 1.5);
  cart.position.add(new Vector3(2.3, 0, -0.35));
  cart.rotation.y = -0.9;
  root.add(cart);
  fit(chest, 0.68);
  chest.position.add(new Vector3(-2.3, 0, 0.25));
  chest.rotation.y = 0.9;
  root.add(chest);

  // ---- weld table with a part being joined ----
  const table = new Group();
  const plate = new Mesh(new BoxGeometry(1.8, 0.05, 1.1), new MeshStandardMaterial({ color: "#5a5c5f", metalness: 0.7, roughness: 0.45 }));
  plate.position.y = 0.82;
  table.add(plate);
  for (const x of [-0.82, 0.82])
    for (const z of [-0.48, 0.48]) {
      const leg = new Mesh(new BoxGeometry(0.07, 0.8, 0.07), frame);
      leg.position.set(x, 0.4, z);
      table.add(leg);
    }
  // The part: a short beam with an end plate and gussets.
  const partMat = new MeshStandardMaterial({ map: millScale(44), metalness: 0.6, roughness: 0.55 });
  const beam = new Mesh(iBeam(0.2, 0.12, 0.008, 0.012, 1.1), partMat);
  beam.rotation.y = Math.PI / 2;
  beam.position.set(-0.05, 0.845 + 0.1, 0);
  table.add(beam);
  const endPlate = new Mesh(new BoxGeometry(0.02, 0.3, 0.22), partMat);
  endPlate.position.set(0.51, 0.845 + 0.15, 0);
  table.add(endPlate);
  table.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  table.position.set(0.85, 0, 0.1);
  table.rotation.y = -0.2;
  root.add(table);
  const pm = tag("B-14");
  pm.position.set(-0.3, 0.845 + 0.205, 0.0);
  pm.rotation.x = -Math.PI / 2;
  table.add(pm);
  // Weld point, in table space: the joint between the beam and its end plate.
  const weldAt = new Object3D();
  weldAt.position.set(0.48, 0.845 + 0.2, 0.07);
  table.add(weldAt);
  // The welder: an illustrative figure across the table, facing the room,
  // torch at the joint. The hood drops for each run and tips up between
  // runs, so the face is never shown. Not a real person.
  const welder = figure("#3d4a3a", "#2a2c30", "stand", "#2a211b");
  welder.g.rotation.y = Math.PI;
  welder.g.position.set(0.5, 0, -0.68);
  welder.torso.rotation.x = 0.22;
  welder.armR.rotation.set(1.25, 0, -0.18);
  welder.foreR.rotation.set(0.25, 0, 0);
  welder.armL.rotation.set(0.95, 0, 0.12);
  welder.foreL.rotation.set(0.55, 0, 0);
  const torchMat = new MeshStandardMaterial({ color: "#2b2d30", metalness: 0.5, roughness: 0.4 });
  const torch = new Mesh(new CylinderGeometry(0.016, 0.022, 0.22, 10), torchMat);
  torch.rotation.x = Math.PI / 2 + 0.5;
  torch.position.set(0, -0.3, -0.08);
  welder.foreR.add(torch);
  const hoodMat = new MeshStandardMaterial({ color: "#33373b", metalness: 0.2, roughness: 0.55 });
  const lensMat = new MeshStandardMaterial({ color: "#0d1a14", metalness: 0.6, roughness: 0.15 });
  const hood = new Group(); // pivots at the crown, towards the back
  hood.position.set(0, 0.1, 0.04);
  const shell = new Mesh(new BoxGeometry(0.25, 0.28, 0.2), hoodMat);
  shell.position.set(0, -0.11, -0.1);
  const lens = new Mesh(new BoxGeometry(0.12, 0.05, 0.01), lensMat);
  lens.position.set(0, -0.08, -0.205);
  hood.add(shell, lens);
  hood.traverse((o) => (o.castShadow = true));
  welder.head.add(hood);
  table.add(welder.g);

  // ---- finished parts, tagged by piece mark ----
  const finished = new Group();
  const marks = ["B-11", "B-12", "B-13"];
  marks.forEach((m, i) => {
    const b = new Mesh(iBeam(0.2, 0.12, 0.008, 0.012, 1.4), partMat);
    b.rotation.y = Math.PI / 2;
    b.position.set(0, 0.1 + 0.18, i * 0.26);
    b.castShadow = b.receiveShadow = true;
    finished.add(b);
    const t = tag(m);
    t.position.set(-0.3, 0.385, i * 0.26);
    t.rotation.x = -Math.PI / 2;
    finished.add(t);
  });
  for (const x of [-0.5, 0.5]) {
    const d = new Mesh(new BoxGeometry(0.1, 0.18, 0.85), new MeshStandardMaterial({ color: "#6e5136", roughness: 0.95 }));
    d.position.set(x, 0.09, 0.26);
    d.castShadow = d.receiveShadow = true;
    finished.add(d);
  }
  finished.position.set(-1.0, 0, 0.95);
  root.add(finished);

  // ---- offcut bin ----
  const bin = new Group();
  const binMat = new MeshStandardMaterial({ color: "#2f5a8a", metalness: 0.3, roughness: 0.5 });
  const sides = [
    [0.9, 0.5, 0.03, 0, 0.25, 0.3],
    [0.9, 0.5, 0.03, 0, 0.25, -0.3],
    [0.03, 0.5, 0.6, 0.45, 0.25, 0],
    [0.03, 0.5, 0.6, -0.45, 0.25, 0],
    [0.9, 0.03, 0.6, 0, 0.015, 0],
  ];
  for (const [w, h, d, x, y, z] of sides) {
    const s = new Mesh(new BoxGeometry(w, h, d), binMat);
    s.position.set(x, y, z);
    s.castShadow = s.receiveShadow = true;
    bin.add(s);
  }
  const offMat = new MeshStandardMaterial({ map: millScale(5), metalness: 0.55, roughness: 0.6 });
  for (let i = 0; i < 9; i++) {
    const len = 0.3 + ((i * 37) % 5) * 0.08;
    const o = new Mesh(i % 3 === 0 ? new CylinderGeometry(0.025, 0.025, len, 10) : new BoxGeometry(0.05, len, 0.05), offMat);
    o.position.set(-0.3 + (i % 3) * 0.3, 0.3 + len * 0.15, -0.15 + Math.floor(i / 3) * 0.15);
    o.rotation.set(0.35 * ((i % 2) * 2 - 1), 0, 0.3 * ((i % 3) - 1));
    o.castShadow = true;
    bin.add(o);
  }
  const binTag = tag("OFFCUTS");
  binTag.scale.set(1.6, 1.3, 1);
  binTag.position.set(0, 0.3, 0.32);
  bin.add(binTag);
  bin.position.set(2.05, 0, 1.2);
  bin.rotation.y = -0.25;
  root.add(bin);

  // ---- sparks ----
  const N = ctx.tier === 2 ? 220 : 110;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const sparkGeo = new BufferGeometry();
  sparkGeo.setAttribute("position", new BufferAttribute(pos, 3));
  const sparks = new Points(
    sparkGeo,
    new PointsMaterial({ color: 0xffc27a, size: 0.035, transparent: true, opacity: 1, blending: AdditiveBlending, depthWrite: false }),
  );
  sparks.frustumCulled = false;
  root.add(sparks);
  const arc = new PointLight(0x9fc4ff, 0, 4, 1.6);
  root.add(arc);
  const origin = new Vector3();
  let next = 0;
  let burst = 0;
  function emit(n: number) {
    weldAt.getWorldPosition(origin);
    for (let i = 0; i < N && n > 0; i++) {
      if (life[i] > 0) continue;
      life[i] = 0.4 + Math.random() * 0.7;
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;
      const a = Math.random() * Math.PI * 2;
      const s = 0.8 + Math.random() * 2.2;
      vel[i * 3] = Math.cos(a) * s;
      vel[i * 3 + 1] = 1 + Math.random() * 2.2;
      vel[i * 3 + 2] = Math.sin(a) * s;
      n--;
    }
  }
  for (let i = 0; i < N; i++) pos[i * 3 + 1] = -99;

  return {
    root,
    env: "machine_shop_02",
    envIntensity: 0.85,
    exposure: 1.05,
    // Sparks wait far below the slab, so name the box to frame: the slab, up to the lamps.
    frame: { target: new Vector3(0.05, 0.8, 0), radius: 3.25, yaw: 0.55, pitch: 0.42, fov: 30, orbit: 0.3, fit: new Box3(new Vector3(-SLAB.w / 2, -SLAB.t, -SLAB.d / 2), new Vector3(SLAB.w / 2, 2.3, SLAB.d / 2)) },
    key: { dir: new Vector3(-0.5, 1, 0.6), intensity: 2.3, color: 0xfff0dc, box: 4 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.5 },
    ground: { y: -SLAB.t, size: 30, opacity: ctx.dark ? 0.5 : 0.2 },
    tap() {
      burst = 1.4;
    },
    update(t, dt) {
      if (bit) bit.rotation.y += dt * 9;
      // The welder works in short runs: about a second and a half on, a few seconds off.
      if (t > next) {
        burst = 1.2 + Math.random() * 0.8;
        next = t + 4 + Math.random() * 3;
      }
      // hood down a beat before the arc, up again after it
      const hoodDown = burst > -0.4 || next - t < 0.5;
      hood.rotation.x += ((hoodDown ? 0 : 1.35) - hood.rotation.x) * Math.min(1, dt * 8);
      welder.head.rotation.x = hoodDown ? 0.35 : 0.1;
      if (burst > 0) {
        burst -= dt;
        emit(ctx.tier === 2 ? 6 : 3);
        arc.intensity = 2.5 + Math.random() * 4;
        arc.position.copy(origin).add(new Vector3(0, 0.08, 0));
      } else {
        arc.intensity *= 0.6;
        burst = Math.max(-1, burst - dt);
      }
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        life[i] -= dt;
        vel[i * 3 + 1] -= 9.8 * dt;
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (pos[i * 3 + 1] < 0.01) {
          pos[i * 3 + 1] = 0.01;
          vel[i * 3 + 1] *= -0.3;
          vel[i * 3] *= 0.5;
          vel[i * 3 + 2] *= 0.5;
        }
        if (life[i] <= 0) pos[i * 3 + 1] = -99;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    },
  };
}
