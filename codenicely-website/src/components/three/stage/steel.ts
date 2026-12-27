/**
 * Metals distribution: one bay of a steel service centre, as a diorama.
 * An overhead crane (Poly Haven, CC0) runs on its runway above rows of
 * hot-rolled coils on saddles, cold-rolled and galvanised coils standing eye
 * to the sky, and strapped bundles of I-beams. The crane carries a coil
 * along the bay; the scroll moves the bridge down the runway.
 */
import { Box3, BoxGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { coilGeometry, coilMaterial, concrete, iBeam, millScale, painted } from "./materials";

const SLAB = { w: 16, d: 11, t: 0.4 };

/** Bounding box of an object's meshes, in the object's own space. */
function localBox(obj: Object3D) {
  obj.updateWorldMatrix(true, true);
  const inv = obj.matrixWorld.clone().invert();
  const out = new Box3();
  obj.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.geometry.computeBoundingBox();
    out.union(m.geometry.boundingBox!.clone().applyMatrix4(new Matrix4().multiplyMatrices(inv, m.matrixWorld)));
  });
  return out;
}

function ease(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();

  // ---- floor slab ----
  const floorTex = concrete({ base: "#8f8a82", seed: 4, repeat: 3 });
  const slab = new Mesh(
    new BoxGeometry(SLAB.w, SLAB.t, SLAB.d),
    [
      painted("#6f6b64", 0.9),
      painted("#6f6b64", 0.9),
      new MeshStandardMaterial({ map: floorTex, roughness: 0.86, metalness: 0 }),
      painted("#5e5a54", 0.9),
      painted("#77736c", 0.9),
      painted("#6f6b64", 0.9),
    ],
  );
  slab.position.y = -SLAB.t / 2;
  slab.receiveShadow = true;
  slab.castShadow = true;
  root.add(slab);
  // Walkway lines, as painted on a real bay floor.
  const lineMat = painted("#d9a21b", 0.55);
  for (const z of [-0.9, 0.9]) {
    const l = new Mesh(new BoxGeometry(SLAB.w - 0.6, 0.004, 0.12), lineMat);
    l.position.set(0, 0.002, z);
    l.receiveShadow = true;
    root.add(l);
  }

  // ---- runway: columns and beams carrying the crane ----
  const steelMat = new MeshStandardMaterial({ color: "#3f4347", metalness: 0.6, roughness: 0.55 });
  const yellow = new MeshStandardMaterial({ color: "#c99a1e", metalness: 0.2, roughness: 0.5 });
  const RUN_Y = 8.4;
  const RUN_X = 6.05;
  const colGeo = iBeam(0.42, 0.3, 0.03, 0.04, RUN_Y);
  for (const x of [-RUN_X, RUN_X]) {
    for (const z of [-4.6, 0, 4.6]) {
      const col = new Mesh(colGeo, steelMat);
      col.rotation.x = -Math.PI / 2;
      col.position.set(x + Math.sign(x) * 0.12, RUN_Y / 2, z);
      col.castShadow = col.receiveShadow = true;
      root.add(col);
      const base = new Mesh(new BoxGeometry(0.6, 0.05, 0.6), steelMat);
      base.position.set(x + Math.sign(x) * 0.12, 0.025, z);
      root.add(base);
    }
    const beam = new Mesh(iBeam(0.5, 0.3, 0.03, 0.04, SLAB.d - 0.4), yellow);
    beam.position.set(x, RUN_Y + 0.25, 0);
    beam.castShadow = beam.receiveShadow = true;
    root.add(beam);
  }

  // ---- the crane ----
  const crane = await ctx.model("overhead_crane");
  const craneBox = new Box3().setFromObject(crane);
  // Sit the crane's end trucks on the runway beams.
  crane.position.y = RUN_Y + 0.5 - craneBox.max.y + 0.62;
  crane.position.z = -(craneBox.min.z + craneBox.max.z) / 2;
  const rig = new Group();
  rig.add(crane);
  root.add(rig);
  const winch = crane.getObjectByName("overhead_crane_winch") ?? null;
  const rails = crane.getObjectByName("overhead_crane_rails");
  if (rails) rails.visible = false; // the runway above replaces its short stub rails

  // A coil slung from the hook.
  const hot = coilMaterial("hot", 5);
  const cold = coilMaterial("cold", 8);
  const galv = coilMaterial("galv", 13);
  const coilGeo = coilGeometry(0.8, 0.32, 1.15);
  const carried = new Group();
  const cc = new Mesh(coilGeo, cold);
  cc.rotation.z = Math.PI / 2;
  cc.castShadow = cc.receiveShadow = true;
  carried.add(cc);
  const slingMat = new MeshStandardMaterial({ color: "#1d1d1f", roughness: 0.7 });
  for (const s of [-0.35, 0.35]) {
    const sling = new Mesh(new CylinderGeometry(0.018, 0.018, 1.3, 6), slingMat);
    sling.position.set(s * 0.55, 1.1, 0);
    sling.rotation.z = s * 0.5;
    carried.add(sling);
  }
  if (winch) {
    // Hang the coil a sling's length below the bottom of the hook block,
    // measured in the winch's own space.
    const bb = localBox(winch);
    // The winch node carries its own scale; undo it so the coil is true size.
    const ws = winch.scale.x || 1;
    carried.scale.setScalar(1 / ws);
    carried.position.set((bb.min.x + bb.max.x) / 2, bb.min.y - 1.75 / ws, (bb.min.z + bb.max.z) / 2);
    winch.add(carried);
  }

  // ---- stock ----
  // Hot-rolled coils on saddles, eye horizontal.
  const saddleMat = new MeshStandardMaterial({ color: "#2b2b2c", roughness: 0.8 });
  const rowHot: Object3D[] = [];
  for (let i = 0; i < 6; i++) {
    const x = -5.2 + i * 1.95;
    if (i === 3) continue; // the gap the crane is filling
    const m = new Mesh(coilGeo, hot);
    m.rotation.z = Math.PI / 2;
    m.position.set(x, 0.86, -3.4);
    m.castShadow = m.receiveShadow = true;
    rowHot.push(m);
    root.add(m);
    const sad = new Mesh(new BoxGeometry(1.2, 0.18, 1.2), saddleMat);
    sad.position.set(x, 0.09, -3.4);
    sad.receiveShadow = sad.castShadow = true;
    root.add(sad);
  }
  // Cold-rolled and galvanised coils standing eye to the sky, on pallets.
  const palletMat = new MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.9 });
  const standing = [
    [1.2, 3.0, cold],
    [2.9, 3.0, galv],
    [4.6, 3.0, cold],
    [2.05, 4.55, galv],
    [3.75, 4.55, cold],
  ] as const;
  for (const [x, z, mat] of standing) {
    const pal = new Mesh(new BoxGeometry(1.55, 0.14, 1.55), palletMat);
    pal.position.set(x, 0.07, z);
    pal.castShadow = pal.receiveShadow = true;
    root.add(pal);
    const m = new Mesh(coilGeometry(0.72, 0.3, 0.9), mat);
    m.position.set(x, 0.14 + 0.45, z);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }
  // Strapped I-beam bundles on dunnage.
  const scale = millScale(17);
  scale.repeat.set(1, 6);
  const beamMat = new MeshStandardMaterial({ map: scale, metalness: 0.5, roughness: 0.7 });
  const BEAM_L = 6;
  const BEAM_X = -3.5;
  const beamGeo = iBeam(0.3, 0.16, 0.012, 0.018, BEAM_L);
  const perLayer = 5;
  const layers = 3;
  const bundles = [3.0, 4.5];
  const beams = new InstancedMesh(beamGeo, beamMat, perLayer * layers * bundles.length);
  beams.castShadow = beams.receiveShadow = true;
  const d = new Object3D();
  let k = 0;
  for (const bz of bundles) {
    for (let ly = 0; ly < layers; ly++) {
      for (let i = 0; i < perLayer; i++) {
        d.position.set(BEAM_X, 0.17 + 0.15 + ly * 0.31, bz + (i - (perLayer - 1) / 2) * 0.17);
        d.rotation.set(0, Math.PI / 2, 0);
        d.updateMatrix();
        beams.setMatrixAt(k++, d.matrix);
      }
    }
  }
  root.add(beams);
  const dunnage = new MeshStandardMaterial({ color: "#6e5136", roughness: 0.95 });
  const strapMat = new MeshStandardMaterial({ color: "#1f4f8f", roughness: 0.5 });
  for (const bz of bundles) {
    for (const dx of [-2.2, 0, 2.2]) {
      const b = new Mesh(new BoxGeometry(0.14, 0.17, 1.1), dunnage);
      b.position.set(BEAM_X + dx, 0.085, bz);
      b.castShadow = b.receiveShadow = true;
      root.add(b);
      const st = new Mesh(new BoxGeometry(0.03, 0.98, 0.92), strapMat);
      st.position.set(BEAM_X + dx, 0.17 + 0.47, bz);
      root.add(st);
    }
  }

  const tier2 = ctx.tier === 2;
  let travel = 0;
  return {
    root,
    env: "industrial_workshop_foundry",
    envIntensity: 0.9,
    exposure: 1.05,
    frame: { target: new Vector3(0.4, 3.4, 0.6), radius: 10.6, yaw: 0.62, pitch: 0.36, fov: 30, orbit: 0.25 },
    key: { dir: new Vector3(-0.6, 1, 0.45), intensity: tier2 ? 2.4 : 2.1, color: 0xfff0dc, box: 12 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: -SLAB.t, size: 40, opacity: ctx.dark ? 0.5 : 0.22 },
    update(t, _dt, _p, scroll) {
      // A 14 s cycle: carry the coil down the bridge, pause, bring it back.
      const c = (t % 14) / 14;
      const leg = c < 0.4 ? ease(c / 0.4) : c < 0.5 ? 1 : c < 0.9 ? 1 - ease((c - 0.5) / 0.4) : 0;
      if (winch) winch.position.x = (-3.6 + leg * 7.2) / crane.scale.x;
      travel += ((scroll * 5 - 1.2) - travel) * 0.06;
      rig.position.z = Math.max(-2.6, Math.min(2.6, travel + Math.sin(t * 0.21) * 0.5));
      carried.rotation.x = Math.sin(t * 1.3) * 0.02;
    },
  };
}
