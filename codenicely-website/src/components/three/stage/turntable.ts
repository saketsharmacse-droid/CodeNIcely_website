/**
 * Clients: the turntable. One round diorama divided into the real contexts
 * of the businesses on the clients page: steel (Tirupati Structures,
 * BigMint), freight (Vahak), medicine delivery (MedX, HealthPotli), laundry
 * (The Dhobi App), lending (KarroFin), bookkeeping for shops (GimBooks) and
 * community homes (Community Management Associates). No logos: each wedge
 * shows the work's setting. Six wedges carry, in miniature, the scene that
 * opens that client's page on this site (steel bay, loading dock, pharmacy,
 * lending desk, shop counter, apartment block), each still running; laundry,
 * which has no page of its own, is a vignette of machines and a washing line.
 * The wedges rise in turn, and the table turns slowly, and with the scroll.
 */
import { Box3, CatmullRomCurve3, Color, CylinderGeometry, Group, Mesh, TubeGeometry, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { Batch, rising, risingDepth, type CityUniforms } from "./city/kit";
import { miniature, relight, type Builder, type Mini } from "./miniature";

const R = 2.0;
/** Vignettes sit this far further out than drawn, where the wedges are wide. */
const OFF = 0.32;
const N = 7;
const TOP = 0.16;

const hex = (h: string) => new Color(h);
const C = {
  ground: [hex("#cfc6b6"), hex("#c3c9c2"), hex("#d6cdbd"), hex("#c9cdd2"), hex("#d3c8b8"), hex("#cdd0c4"), hex("#c7cfb8")],
  wall: hex("#efe8da"),
  roof: hex("#b9b1a4"),
  steel: hex("#8e939a"),
  yellow: hex("#e2b21d"),
  ink: hex("#26221e"),
  green: hex("#22b358"),
  red: hex("#c9442c"),
  blue: hex("#2f6aa8"),
  white: hex("#f5f3ee"),
  road: hex("#3a3632"),
  oak: hex("#b98b5a"),
  grass: hex("#86995a"),
  water: hex("#5fb4c4"),
};

type V = { b: Batch; m: Batch; d: number };

/** The laundry wedge, drawn in its wedge's frame: +z points out from the centre, x runs round the rim. */
const LAUNDRY = 3;
function laundry({ b, d }: V) {
  b.box(-0.45, TOP, 0.55, 0.45, TOP + 0.03, 0.8, { color: hex("#d9d5cd"), delay: d });
  for (let i = 0; i < 4; i++) {
    const x = -0.4 + i * 0.21;
    b.box(x, TOP + 0.03, 0.6, x + 0.17, TOP + 0.21, 0.76, { color: C.white, delay: d + i * 0.02 });
    b.box(x + 0.045, TOP + 0.07, 0.76, x + 0.125, TOP + 0.15, 0.765, { color: hex("#4a5560"), delay: d + i * 0.02 });
  }
  for (const x of [-0.45, 0.45]) b.box(x - 0.012, TOP, 1.06, x + 0.012, TOP + 0.42, 1.08, { color: C.ink, delay: d });
}

/** The other wedges: the client's page scene, by wedge (index = wedge; laundry is drawn). */
const PAGES: (null | (() => Promise<Builder>))[] = [
  () => import("./steel").then((m) => m.build),
  () => import("./logistics").then((m) => m.build),
  () => import("./counter").then((m) => m.buildPharmacy),
  null,
  () => import("./paperless").then((m) => m.build),
  () => import("./counter").then((m) => m.buildShop),
  () => import("./property").then((m) => m.build),
];

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const table = new Group();
  root.add(table);
  const u: CityUniforms = { uBuild: { value: ctx.still ? 1.4 : 0 } };

  // The turntable itself: a dark drum with a pale top.
  const drum = new Mesh(new CylinderGeometry(R + 0.05, R + 0.08, 0.12, 96), std({ color: 0x2b2520, roughness: 0.7 }));
  drum.position.y = 0.06;
  drum.castShadow = drum.receiveShadow = true;
  table.add(drum);

  const wedge = (2 * Math.PI) / N;
  {
    const i = LAUNDRY;
    const d = 0.1 + i * 0.12;
    const b = new Batch();
    const m = new Batch();
    laundry({ b, m, d });
    // Group the vignette and turn it to its wedge.
    for (const [bt, mat] of [
      [b, std({ vertexColors: true, roughness: 0.85 })],
      [m, std({ vertexColors: true, roughness: 0.35, metalness: 0.8 })],
    ] as const) {
      if (bt.empty) continue;
      const mesh = new Mesh(bt.geometry(), rising(mat, u));
      mesh.customDepthMaterial = risingDepth(u);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.rotation.y = i * wedge;
      mesh.position.set(Math.sin(i * wedge) * OFF, 0, Math.cos(i * wedge) * OFF);
      table.add(mesh);
    }
  }
  // Wedge grounds: one disc of sectors, a hairline apart.
  for (let i = 0; i < N; i++) {
    const g = new CylinderGeometry(R, R, 0.04, 24, 1, false, i * wedge - wedge / 2 + 0.004, wedge - 0.008);
    const disc = new Mesh(g, std({ color: C.ground[i], roughness: 0.9 }));
    disc.position.y = TOP - 0.02;
    disc.receiveShadow = true;
    table.add(disc);
  }

  // The hub: a brass spindle in an ink collar, where the wedges meet.
  const collar = new Mesh(new CylinderGeometry(0.42, 0.42, 0.05, 64), std({ color: 0x2b2520, roughness: 0.6 }));
  collar.position.y = TOP + 0.005;
  collar.receiveShadow = true;
  table.add(collar);
  const spindle = new Mesh(new CylinderGeometry(0.07, 0.09, 0.22, 32), std({ color: 0xb4925a, roughness: 0.3, metalness: 0.9 }));
  spindle.position.y = TOP + 0.11;
  spindle.castShadow = true;
  table.add(spindle);

  // The client scenes, one per wedge, facing out from the centre.
  const minis: { mini: Mini; d: number }[] = [];
  await Promise.all(
    PAGES.map(async (make, i) => {
      if (!make) return;
      const mini = await miniature(ctx, await make(), 1.06, 0.7, 0);
      const slot = new Group();
      slot.rotation.y = i * wedge;
      mini.holder.position.set(0, TOP, 1.2);
      slot.add(mini.holder);
      table.add(slot);
      minis.push({ mini, d: 0.1 + i * 0.12 });
    }),
  );
  // A line of washing for the laundry wedge: a sagging wire with shirts.
  const la = 3 * wedge;
  const toW = (x: number, y: number, z: number) => new Vector3(x, y, z + OFF).applyAxisAngle(new Vector3(0, 1, 0), la);
  const curve = new CatmullRomCurve3([toW(-0.45, TOP + 0.41, 1.07), toW(0, TOP + 0.36, 1.07), toW(0.45, TOP + 0.41, 1.07)]);
  const wire = new Mesh(new TubeGeometry(curve, 24, 0.004, 5), std({ color: ctx.palette.ember, roughness: 0.6 }));
  table.add(wire);
  const shirtCols = [0xe0a12a, 0x2f6aa8, 0xc9442c, 0xf2f0ea, 0x3d7f4e, 0xb8456e];
  for (let k = 0; k < 6; k++) {
    const p = curve.getPoint(0.1 + k * 0.16);
    const shirt = new Mesh(new CylinderGeometry(0.035, 0.05, 0.11, 4), std({ color: shirtCols[k], roughness: 0.9 }));
    shirt.position.set(p.x, p.y - 0.06, p.z);
    shirt.rotation.y = la + Math.PI / 4;
    shirt.castShadow = true;
    table.add(shirt);
  }

  let spin = 0;
  let turn = 0;
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.65,
    exposure: 1.05,
    frame: {
      target: new Vector3(0, 0.3, 0),
      radius: R,
      yaw: 0,
      pitch: 0.55,
      fov: 30,
      orbit: 0.3,
      margin: 0.94,
      fit: new Box3(new Vector3(-R - 0.1, 0, -R - 0.1), new Vector3(R + 0.1, 0.85, R + 0.1)),
    },
    key: { dir: new Vector3(-0.5, 1, 0.7), intensity: 2.5, color: 0xfff0dc, box: 2.6 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: 0, size: 14, opacity: ctx.dark ? 0.5 : 0.2 },
    dispose() {
      for (const { mini } of minis) mini.build.dispose?.();
    },
    update(t, dt, p, scroll, pin) {
      const want = ctx.still ? 1.4 : Math.min(1.4, Math.max(0, (t - 0.3) / 3) * 1.4);
      u.uBuild.value += (want - u.uBuild.value) * Math.min(1, dt * 2.5);
      // each client scene rises with its wedge, and keeps its own motion
      for (const { mini, d } of minis) {
        const k = Math.min(1, Math.max(0, (u.uBuild.value - d) / 0.45));
        mini.holder.scale.setScalar(Math.max(0.001, k * k * (3 - 2 * k)));
        mini.holder.visible = k > 0;
        mini.build.update(t, dt, p, scroll, pin);
        relight(mini);
      }
      if (!ctx.still) spin += dt * 0.07;
      turn += (scroll * Math.PI * 0.9 - turn) * Math.min(1, dt * 3);
      table.rotation.y = spin + turn;
    },
  };
}
