/**
 * Two index scenes made of the pages' own scenes, in miniature:
 *
 *   shelf    Case studies: an oak display shelf, four bays, each holding the
 *            diorama that opens that case study's page (Vahak's load board,
 *            KarroFin's paperless desk, GimBooks' shop counter, HealthPotli's
 *            pharmacy counter), with a name plate on the shelf's lip.
 *   plinths  Industries: four gallery plinths, each carrying the diorama that
 *            opens that industry's page (steel bay, fabrication floor, loading
 *            dock, apartment block), the market named on its face.
 *
 * Every miniature is built by its page's own builder and keeps its own
 * motion (the trucks still run, the coils still lift), so the index shows
 * exactly what each page opens on. Nothing here is invented for the index.
 */
import { Box3, BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, PointLight, SRGBColorSpace, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { miniature, relight, type Builder, type Mini } from "./miniature";
import { caseStudies } from "@/content/caseStudies";
import { industries } from "@/content/industries";

/** A name plate: dark text cut into a brass (or plaster) face. */
function plate(text: string, w: number, h: number, face: string, ink: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.round((512 * h) / w);
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = face;
    g.fillRect(0, 0, c.width, c.height);
    const fam = getComputedStyle(document.body).getPropertyValue("--font-fraunces").trim();
    g.font = `600 ${Math.round(c.height * 0.5)}px ${fam ? fam + "," : ""} "Iowan Old Style", Georgia, serif`;
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, c.width / 2, c.height * 0.54, c.width * 0.9);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return new Mesh(new PlaneGeometry(w, h), std({ map: t, roughness: 0.38, metalness: 0.55 }));
}

function solid(parent: Object3D, mat: MeshStandardMaterial, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  const m = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function composite(ctx: StageContext, root: Group, minis: Mini[], o: { yaw: number; pitch: number; margin: number; env?: string }): StageBuild {
  // The furniture, and each miniature by the box its page frames (not by
  // everything in it: some scenes park particles out of their own view).
  const box = new Box3();
  for (const c of root.children) if (!minis.some((m) => m.holder === c)) box.expandByObject(c);
  root.updateMatrixWorld(true);
  for (const m of minis) {
    const at = m.holder.getWorldPosition(new Vector3());
    box.expandByPoint(at.clone().add(new Vector3(-m.size.x / 2, 0, -m.size.z / 2)));
    box.expandByPoint(at.clone().add(new Vector3(m.size.x / 2, m.size.y, m.size.z / 2)));
  }
  return {
    root,
    env: o.env ?? "brown_photostudio_02",
    envIntensity: 0.45,
    exposure: 1.0,
    frame: { target: box.getCenter(new Vector3()), radius: 2, yaw: o.yaw, pitch: o.pitch, fov: 28, orbit: 0.16, margin: o.margin, fit: box },
    key: { dir: new Vector3(0.5, 0.85, 0.65), intensity: 2.0, color: 0xfff1de, box: Math.max(...box.getSize(new Vector3()).toArray()) },
    hemi: { sky: 0xeef1f4, ground: 0x6a5e50, intensity: 0.55 },
    ground: { y: box.min.y, size: 10, opacity: ctx.dark ? 0.45 : 0.2 },
    update(t, dt, p, scroll, pin) {
      for (const m of minis) {
        m.build.update(t, dt, p, scroll, pin);
        relight(m);
      }
    },
    dispose() {
      for (const m of minis) m.build.dispose?.();
    },
  };
}

// ------------------------------------------------------------------ Case studies: the shelf

export async function buildShelf(ctx: StageContext): Promise<StageBuild> {
  const YAW = 0.32;
  const BAY = { w: 1.0, h: 0.8, d: 0.72 };
  const T = 0.045;
  const LIP = 0.085;
  const order: { slug: string; make: () => Promise<Builder> }[] = [
    { slug: "vahak", make: () => import("./loadboard").then((m) => m.build) },
    { slug: "cashpo", make: () => import("./paperless").then((m) => m.build) },
    { slug: "gimbooks", make: () => import("./counter").then((m) => m.buildShop) },
    { slug: "healthpotli", make: () => import("./counter").then((m) => m.buildPharmacy) },
  ];
  const [oak, builders] = await Promise.all([ctx.texture("/3d/tex/oak-veneer.webp", true).catch(() => null), Promise.all(order.map((o) => o.make()))]);
  const minis = await Promise.all(builders.map((b) => miniature(ctx, b, BAY.w * 0.8, BAY.h * 0.74, YAW)));

  const root = new Group();
  if (oak) oak.repeat.set(1.5, 1.5);
  const wood = std({ map: oak ?? undefined, color: oak ? 0xffffff : 0xa8794c, roughness: 0.58 });
  const back = std({ color: ctx.dark ? 0x2a2622 : 0xe2dacb, roughness: 0.92 });
  const W = 2 * BAY.w + 3 * T;
  const x0 = -W / 2;
  const base = 0.1;
  const rows = [base + T + BAY.h, base]; // shelf boards (upper row, lower row); a bay floor is a board top, y + T
  const top = rows[0] + T + BAY.h;
  // carcass: plinth, sides, middle upright, boards, top, back
  solid(root, wood, x0, 0, -BAY.d / 2 + 0.03, x0 + W, base, BAY.d / 2 - 0.03);
  for (const x of [x0, x0 + T + BAY.w, x0 + 2 * (T + BAY.w)]) solid(root, wood, x, base, -BAY.d / 2, x + T, top + T, BAY.d / 2);
  for (const y of [...rows, top]) solid(root, wood, x0, y, -BAY.d / 2, x0 + W, y + T, BAY.d / 2);
  solid(root, back, x0, base, -BAY.d / 2 - 0.02, x0 + W, top + T, -BAY.d / 2);
  // each bay: its diorama, a lip under it with the client's name, a small lamp above
  minis.forEach((m, i) => {
    const col = i % 2;
    const row = i < 2 ? 0 : 1;
    const cx = x0 + T + BAY.w / 2 + col * (BAY.w + T);
    const floor = rows[row] + T;
    m.holder.position.set(cx, floor, 0.02);
    root.add(m.holder);
    solid(root, wood, cx - BAY.w / 2, floor - T - LIP, BAY.d / 2 - 0.02, cx + BAY.w / 2, floor - T, BAY.d / 2 + 0.01);
    const name = caseStudies.find((c) => c.slug === order[i].slug)?.client ?? order[i].slug;
    const p = plate(name, 0.4, 0.06, "#b8954f", "#2a2016");
    p.position.set(cx, floor - T - LIP / 2, BAY.d / 2 + 0.012);
    root.add(p);
    const lamp = new PointLight(0xffe2bd, 0.9, 1.4, 1.6);
    lamp.position.set(cx, floor + BAY.h - 0.06, 0.15);
    root.add(lamp);
  });
  return composite(ctx, root, minis, { yaw: YAW, pitch: 0.16, margin: 0.94 });
}

// ------------------------------------------------------------------ Industries: the plinths

export async function buildPlinths(ctx: StageContext): Promise<StageBuild> {
  const YAW = 0.5;
  const P = { w: 1.0, d: 1.0 };
  const order: { slug: string; make: () => Promise<Builder>; at: [number, number]; h: number }[] = [
    { slug: "metals-distribution", make: () => import("./steel").then((m) => m.build), at: [-0.68, -0.66], h: 0.62 },
    { slug: "metal-fabrication", make: () => import("./fabrication").then((m) => m.build), at: [0.68, 0.66], h: 0.26 },
    { slug: "logistics-trucking", make: () => import("./logistics").then((m) => m.build), at: [-0.68, 0.66], h: 0.34 },
    { slug: "property-community-management", make: () => import("./property").then((m) => m.build), at: [0.68, -0.66], h: 0.5 },
  ];
  const builders = await Promise.all(order.map((o) => o.make()));
  const minis = await Promise.all(builders.map((b) => miniature(ctx, b, P.w * 0.9, 0.95, YAW)));
  const root = new Group();
  const plaster = std({ color: ctx.dark ? 0x3a3530 : 0xe9e2d5, roughness: 0.88 });
  const edge = std({ color: ctx.dark ? 0x1d1a17 : 0x2b2520, roughness: 0.6 });
  minis.forEach((m, i) => {
    const o = order[i];
    const [x, z] = o.at;
    solid(root, plaster, x - P.w / 2, 0, z - P.d / 2, x + P.w / 2, o.h, z + P.d / 2);
    solid(root, edge, x - P.w / 2 - 0.01, o.h, z - P.d / 2 - 0.01, x + P.w / 2 + 0.01, o.h + 0.025, z + P.d / 2 + 0.01);
    m.holder.position.set(x, o.h + 0.025, z);
    root.add(m.holder);
    const name = industries.find((n) => n.slug === o.slug)?.market ?? o.slug;
    const p = plate(name, 0.86, 0.1, ctx.dark ? "#3a3530" : "#e9e2d5", ctx.dark ? "#e9e2d5" : "#2b2520");
    p.material.metalness = 0;
    // On the face the camera sees (+z), in its top band. The low models stand in the front row
    // and the tall apartment block behind, so nothing in front ever covers a plate.
    p.position.set(x, o.h - 0.075, z + P.d / 2 + 0.002);
    root.add(p);
  });
  return composite(ctx, root, minis, { yaw: YAW, pitch: 0.42, margin: 0.95 });
}
