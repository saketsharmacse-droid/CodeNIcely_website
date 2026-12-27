/**
 * Vahak: the load board. A slab of country with highways between depots.
 * A load appears at one depot (a crate pops up), the route from a waiting
 * truck lights in ember, the truck drives it, picks the crate up and the
 * route fades. Trucks take turns: one or two are moving at a time, never all.
 */
import { Box3, BoxGeometry, Color, Group, Mesh, MeshBasicMaterial, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { std } from "./stageRuntime";
import { Batch, liveMesh, place, rng } from "./city/kit";
import { VEH } from "./city/shapes";

const SLAB = { w: 4.6, d: 3.1, h: 0.16 };
const NODES: [number, number][] = [
  [-1.75, -0.95],
  [-0.45, -1.1],
  [0.85, -0.85],
  [1.85, -0.55],
  [-1.45, 0.75],
  [0.05, 0.2],
  [1.35, 0.95],
  [-0.25, 1.15],
];
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [1, 5],
  [2, 5],
  [3, 6],
  [4, 5],
  [5, 6],
  [4, 7],
  [7, 6],
  [5, 7],
];
const ROAD_W = 0.11;
const SPEED = 0.42;
const TRUCK_S = 0.12;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

/** Breadth-first path between two depots, as a list of node indices. */
function route(a: number, b: number): number[] {
  const prev = new Map<number, number>([[a, -1]]);
  const q = [a];
  while (q.length) {
    const n = q.shift()!;
    if (n === b) break;
    for (const [u, v] of EDGES) {
      const m = u === n ? v : v === n ? u : -1;
      if (m >= 0 && !prev.has(m)) {
        prev.set(m, n);
        q.push(m);
      }
    }
  }
  const out: number[] = [];
  for (let n = b; n !== -1; n = prev.get(n)!) out.unshift(n);
  return out;
}
const edgeOf = (a: number, b: number) => EDGES.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a));

type Truck = { at: number; path: number[]; leg: number; s: number; phase: "idle" | "lit" | "drive" | "load"; timer: number; target: number; x: number; z: number; yaw: number };

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const r = rng(23);

  // ---- the land: a slab, fields, a river
  const slab = new Mesh(new BoxGeometry(SLAB.w, SLAB.h, SLAB.d), std({ color: 0x2b2520, roughness: 0.8 }));
  slab.position.y = -SLAB.h / 2;
  slab.castShadow = slab.receiveShadow = true;
  root.add(slab);
  const land = new Batch();
  const hw = SLAB.w / 2 - 0.04;
  const hd = SLAB.d / 2 - 0.04;
  land.box(-hw, 0, -hd, hw, 0.01, hd, { color: new Color("#d8ceb9") });
  const fields = ["#b9b98a", "#c9c08f", "#a9b37e", "#cdb98c", "#b3ae7c"];
  for (let i = 0; i < 26; i++) {
    const x = -hw + 0.1 + r() * (SLAB.w - 0.8);
    const z = -hd + 0.1 + r() * (SLAB.d - 0.6);
    const w = 0.25 + r() * 0.45;
    const d = 0.2 + r() * 0.35;
    // Keep fields off the depots.
    if (NODES.some(([nx, nz]) => Math.abs(nx - (x + w / 2)) < w / 2 + 0.25 && Math.abs(nz - (z + d / 2)) < d / 2 + 0.25)) continue;
    land.box(x, 0.01, z, Math.min(hw, x + w), 0.014, Math.min(hd, z + d), { color: new Color(fields[i % fields.length]) });
  }
  // A river across one corner, in steps.
  for (let i = 0; i < 9; i++) {
    const x = 0.55 + i * 0.2;
    const z = 0.15 - i * 0.03 + Math.sin(i * 0.9) * 0.08;
    land.box(x, 0.012, z - 0.06, x + 0.21, 0.016, z + 0.06, { color: new Color("#6fa9b5") });
  }
  // Depots: a shed, a yard and a little office at each node.
  NODES.forEach(([x, z], i) => {
    land.box(x - 0.2, 0.01, z - 0.16, x + 0.2, 0.02, z + 0.16, { color: new Color("#b8b0a2") });
    const sx = i % 2 ? 0.06 : -0.2;
    land.box(x + sx, 0.02, z - 0.15, x + sx + 0.14, 0.13, z - 0.04, { color: new Color("#e9e3d6") });
    land.box(x + sx - 0.005, 0.13, z - 0.155, x + sx + 0.145, 0.145, z - 0.035, { color: new Color("#8f969c") });
    land.box(x - sx * 0.5 - 0.04, 0.02, z + 0.06, x - sx * 0.5 + 0.04, 0.08, z + 0.13, { color: new Color("#d9552b") });
  });
  // A few trees along the roads.
  for (let i = 0; i < 40; i++) {
    const [a, b] = EDGES[i % EDGES.length];
    const t = 0.2 + r() * 0.6;
    const [ax, az] = NODES[a];
    const [bx, bz] = NODES[b];
    const len = Math.hypot(bx - ax, bz - az);
    const nx = -(bz - az) / len;
    const nz = (bx - ax) / len;
    const side = r() < 0.5 ? -1 : 1;
    const x = ax + (bx - ax) * t + nx * side * 0.12;
    const z = az + (bz - az) * t + nz * side * 0.12;
    const s = 0.025 + r() * 0.02;
    land.box(x - s, 0.01, z - s, x + s, 0.06 + s * 2, z + s, { color: new Color(r() < 0.5 ? "#5f7a43" : "#6f8a4b") });
  }
  const lg = land.geometry();
  lg.deleteAttribute("aDelay");
  lg.deleteAttribute("aBase");
  const landMesh = new Mesh(lg, std({ vertexColors: true, roughness: 0.92 }));
  landMesh.receiveShadow = landMesh.castShadow = true;
  root.add(landMesh);

  // ---- highways, each with an ember overlay that lights when a route uses it
  const roadMat = std({ color: 0x3a3632, roughness: 0.85 });
  const glow: MeshBasicMaterial[] = [];
  EDGES.forEach(([a, b]) => {
    const [ax, az] = NODES[a];
    const [bx, bz] = NODES[b];
    const len = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(-(bz - az), bx - ax);
    const road = new Mesh(new BoxGeometry(len, 0.012, ROAD_W), roadMat);
    road.position.set((ax + bx) / 2, 0.018, (az + bz) / 2);
    road.rotation.y = yaw;
    road.receiveShadow = true;
    root.add(road);
    const m = new MeshBasicMaterial({ color: ctx.palette.ember, transparent: true, opacity: 0, depthWrite: false });
    const line = new Mesh(new BoxGeometry(len, 0.004, 0.028), m);
    line.position.set((ax + bx) / 2, 0.027, (az + bz) / 2);
    line.rotation.y = yaw;
    root.add(line);
    glow.push(m);
  });
  const lit = new Float32Array(EDGES.length);

  // ---- loads (crates) and trucks
  const crates = liveMesh(new BoxGeometry(0.09, 0.09, 0.09).translate(0, 0.045, 0), std({ color: 0xd9a35b, roughness: 0.8 }), NODES.length);
  root.add(crates);
  const crateS = new Float32Array(NODES.length);
  const crateWant = new Float32Array(NODES.length);
  const nT = 4;
  const trucks = liveMesh(VEH.truck(), std({ vertexColors: true, roughness: 0.5 }), nT);
  const tcol = ["#f2efe8", "#2f6aa8", "#d9552b", "#e2b21d"];
  tcol.forEach((c, i) => trucks.setColorAt(i, new Color(c)));
  root.add(trucks);
  const fleet: Truck[] = [0, 3, 4, 6].map((at, i) => ({ at, path: [], leg: 0, s: 0, phase: "idle", timer: 1.2 + i * 2.6, target: -1, x: NODES[at][0], z: NODES[at][1], yaw: 0 }));
  // A parked truck faces along its first road.
  fleet.forEach((f) => {
    const e = EDGES.find(([u, v]) => u === f.at || v === f.at)!;
    const o = e[0] === f.at ? e[1] : e[0];
    f.yaw = Math.atan2(-(NODES[o][1] - NODES[f.at][1]), NODES[o][0] - NODES[f.at][0]);
  });

  const busy = () => fleet.filter((f) => f.phase !== "idle").length;
  const claimed = (n: number) => fleet.some((f) => f.target === n) || fleet.some((f) => f.at === n && f.phase === "idle");

  function dispatch(f: Truck) {
    const free = NODES.map((_, i) => i).filter((i) => i !== f.at && !claimed(i));
    if (!free.length) return false;
    const target = free[Math.floor(r() * free.length)];
    f.target = target;
    f.path = route(f.at, target);
    f.leg = 0;
    f.s = 0;
    f.phase = "lit";
    f.timer = 1.1;
    crateWant[target] = 1;
    return true;
  }

  let build = ctx.still ? 1 : 0;
  return {
    root,
    env: "brown_photostudio_02",
    envIntensity: 0.6,
    exposure: 1.05,
    frame: {
      target: new Vector3(0, 0, 0),
      radius: 2.4,
      yaw: 0.3,
      pitch: 0.62,
      fov: 30,
      orbit: 0.25,
      margin: 0.95,
      fit: new Box3(new Vector3(-SLAB.w / 2, -SLAB.h, -SLAB.d / 2), new Vector3(SLAB.w / 2, 0.15, SLAB.d / 2)),
    },
    key: { dir: new Vector3(-0.45, 1, 0.55), intensity: 2.5, color: 0xfff0dc, box: 3.2 },
    hemi: { sky: 0xfff3e2, ground: 0x3a3028, intensity: 0.55 },
    ground: { y: -SLAB.h, size: 14, opacity: ctx.dark ? 0.45 : 0.16 },
    update(t, dt, _p, scroll) {
      build += ((ctx.still ? 1 : clamp((t - 1.6) / 1.4)) - build) * Math.min(1, dt * 3);
      if (ctx.still) {
        // One matched route, frozen: truck on its way, load waiting.
        const p = route(0, 6);
        for (let i = 0; i + 1 < p.length; i++) lit[edgeOf(p[i], p[i + 1])] = 1;
        crateS[6] = 1;
        const [ax, az] = NODES[p[1]];
        const [bx, bz] = NODES[p[2]];
        fleet[0].x = ax + (bx - ax) * 0.5;
        fleet[0].z = az + (bz - az) * 0.5;
        fleet[0].yaw = Math.atan2(-(bz - az), bx - ax);
        fleet[0].phase = "drive";
      } else {
        // Scrolling on brings the next load sooner.
        const pace = 1 + scroll * 1.5;
        for (const f of fleet) {
          f.timer -= dt * pace;
          if (f.phase === "idle") {
            if (f.timer <= 0 && busy() < 2 && t > 3) {
              if (!dispatch(f)) f.timer = 1;
            }
          } else if (f.phase === "lit") {
            if (f.timer <= 0) f.phase = "drive";
          } else if (f.phase === "drive") {
            const a = f.path[f.leg];
            const b = f.path[f.leg + 1];
            const [ax, az] = NODES[a];
            const [bx, bz] = NODES[b];
            const len = Math.hypot(bx - ax, bz - az);
            f.s += (SPEED * dt * pace) / len;
            const want = Math.atan2(-(bz - az), bx - ax);
            let dy = want - f.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            f.yaw += dy * Math.min(1, dt * 8);
            const k = Math.min(1, f.s);
            // Keep to the left of the road.
            const nx = -(bz - az) / len;
            const nz = (bx - ax) / len;
            f.x = ax + (bx - ax) * k + nx * 0.025;
            f.z = az + (bz - az) * k + nz * 0.025;
            if (f.s >= 1) {
              f.leg++;
              f.s = 0;
              if (f.leg >= f.path.length - 1) {
                f.phase = "load";
                f.timer = 0.9;
                f.at = b;
              }
            }
          } else if (f.phase === "load") {
            crateWant[f.target] = 0;
            if (f.timer <= 0) {
              f.phase = "idle";
              f.target = -1;
              f.path = [];
              f.timer = 2 + r() * 3;
            }
          }
        }
        // Light the edges of every route that is lit or being driven.
        const want = new Float32Array(EDGES.length);
        for (const f of fleet) {
          if (f.phase === "lit" || f.phase === "drive") for (let i = Math.max(0, f.leg); i + 1 < f.path.length; i++) want[edgeOf(f.path[i], f.path[i + 1])] = 1;
        }
        for (let i = 0; i < EDGES.length; i++) lit[i] += (want[i] - lit[i]) * Math.min(1, dt * (want[i] > lit[i] ? 4 : 1.5));
        for (let i = 0; i < NODES.length; i++) crateS[i] += (crateWant[i] - crateS[i]) * Math.min(1, dt * 5);
      }
      glow.forEach((m, i) => (m.opacity = lit[i] * 0.95 * build));
      for (let i = 0; i < NODES.length; i++) {
        const [x, z] = NODES[i];
        const s = ease(crateS[i]) * build;
        place(crates, i, x + 0.12, 0.02, z + 0.02, 0.3, s);
      }
      crates.instanceMatrix.needsUpdate = true;
      fleet.forEach((f, i) => {
        const x = f.phase === "idle" || f.phase === "load" ? NODES[f.at][0] - 0.02 : f.x;
        const z = f.phase === "idle" || f.phase === "load" ? NODES[f.at][1] + 0.05 : f.z;
        if (f.phase === "idle" || f.phase === "load") {
          f.x = x;
          f.z = z;
        }
        place(trucks, i, x, 0.024, z, f.yaw, TRUCK_S * ease(build));
      });
      trucks.instanceMatrix.needsUpdate = true;
    },
  };
}
