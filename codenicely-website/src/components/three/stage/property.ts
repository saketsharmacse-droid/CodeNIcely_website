/**
 * Property and community management: a mid-rise residential block at dusk.
 * Homes light up through the evening; now and then a unit raises a request
 * and a wire draws from its window down to the management office on the
 * ground floor, which answers. One place for every request is what the page
 * offers. Modelled here (the facade is built from real proportions: 3 m
 * floors, 3.6 m bays, balconies with glass rails).
 */
import {
  AdditiveBlending,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  TubeGeometry,
  Vector3,
} from "three";
import type { StageBuild, StageContext } from "./stageRuntime";
import { brick, concrete, painted, roomGlow } from "./materials";

const BAYS = 6;
const FLOORS = 5;
const BAY = 3.6;
const FH = 3;
const DEPTH = 11;

export async function build(ctx: StageContext): Promise<StageBuild> {
  const root = new Group();
  const W = BAYS * BAY;
  const H = FLOORS * FH;

  // ---- site ----
  const site = new Mesh(new BoxGeometry(W + 9, 0.4, DEPTH + 10), [
    painted("#6d6a64", 0.9),
    painted("#6d6a64", 0.9),
    new MeshStandardMaterial({ map: concrete({ base: "#8e8a82", seed: 61, repeat: 3, blotch: 0.4 }), roughness: 0.9 }),
    painted("#5c5953", 0.9),
    painted("#7a766f", 0.9),
    painted("#6d6a64", 0.9),
  ]);
  site.position.set(0, -0.2, 1.2);
  site.receiveShadow = site.castShadow = true;
  root.add(site);
  // Lawn strip and hedges along the front.
  const lawn = new Mesh(new BoxGeometry(W + 6, 0.06, 3.2), new MeshStandardMaterial({ color: "#56643c", roughness: 1 }));
  lawn.position.set(0, 0.03, DEPTH / 2 + 3.6);
  lawn.receiveShadow = true;
  root.add(lawn);
  const hedgeMat = new MeshStandardMaterial({ color: "#3e4c2b", roughness: 1 });
  for (const x of [-W / 2 + 2.5, -W / 2 + 7, W / 2 - 7, W / 2 - 2.5]) {
    const h = new Mesh(new BoxGeometry(3.2, 0.9, 0.9), hedgeMat);
    h.position.set(x, 0.45, DEPTH / 2 + 2.4);
    h.castShadow = h.receiveShadow = true;
    root.add(h);
  }
  const path = new Mesh(new BoxGeometry(2.4, 0.07, 5.2), painted("#b3ab9e", 0.9));
  path.position.set(0, 0.035, DEPTH / 2 + 2.6);
  root.add(path);

  // ---- the block ----
  const bricks = brick(9);
  bricks.repeat.set(W / 3.2, H / 3.2);
  const facade = new MeshStandardMaterial({ map: bricks, roughness: 0.9 });
  const block = new Mesh(new BoxGeometry(W, H, DEPTH), facade);
  block.position.set(0, H / 2, 0);
  block.castShadow = block.receiveShadow = true;
  root.add(block);
  const parapet = new Mesh(new BoxGeometry(W + 0.3, 0.9, DEPTH + 0.3), painted("#cfc6b7", 0.8));
  parapet.position.set(0, H + 0.45, 0);
  parapet.castShadow = true;
  root.add(parapet);
  const roofIn = new Mesh(new BoxGeometry(W - 0.3, 0.92, DEPTH - 0.3), painted("#6f6c67", 0.9));
  roofIn.position.set(0, H + 0.47, 0);
  root.add(roofIn);
  // Roof plant.
  for (const [x, z] of [
    [-5, -2],
    [-2.6, -2],
    [4.5, 1.5],
  ]) {
    const u = new Mesh(new BoxGeometry(1.6, 1.1, 1.2), new MeshStandardMaterial({ color: "#a6aaac", metalness: 0.5, roughness: 0.45 }));
    u.position.set(x, H + 0.95 + 0.55, z);
    u.castShadow = true;
    root.add(u);
  }
  // Floor bands.
  const band = painted("#cfc6b5", 0.8);
  for (let f = 1; f < FLOORS; f++) {
    const b = new Mesh(new BoxGeometry(W + 0.12, 0.22, DEPTH + 0.12), band);
    b.position.set(0, f * FH, 0);
    root.add(b);
  }

  // ---- windows: front face bays × upper floors, plus the side face ----
  type Win = { pos: Vector3; normal: Vector3; floor: number; bay: number; side: boolean };
  const wins: Win[] = [];
  for (let f = 1; f < FLOORS; f++) {
    for (let b = 0; b < BAYS; b++) {
      wins.push({ pos: new Vector3(-W / 2 + BAY * (b + 0.5), f * FH + 1.45, DEPTH / 2 + 0.01), normal: new Vector3(0, 0, 1), floor: f, bay: b, side: false });
    }
    for (let b = 0; b < 3; b++) {
      wins.push({ pos: new Vector3(W / 2 + 0.01, f * FH + 1.45, -DEPTH / 2 + (DEPTH / 3) * (b + 0.5)), normal: new Vector3(1, 0, 0), floor: f, bay: b, side: true });
    }
  }
  const glassGeo = new PlaneGeometry(2.1, 1.8);
  const glass = new InstancedMesh(glassGeo, new MeshStandardMaterial({ color: "#1d2328", metalness: 0.9, roughness: 0.08, envMapIntensity: 1.2 }), wins.length);
  const litGeo = new PlaneGeometry(2.0, 1.7);
  const lit = new InstancedMesh(litGeo, new MeshBasicMaterial({ map: roomGlow(), color: 0xffffff, transparent: true, blending: AdditiveBlending, depthWrite: false }), wins.length);
  const frameMat = painted("#3b3a37", 0.6);
  const frames = new InstancedMesh(new BoxGeometry(2.3, 2.0, 0.08), frameMat, wins.length);
  const d = new Object3D();
  wins.forEach((w, i) => {
    d.position.copy(w.pos);
    d.rotation.set(0, w.side ? Math.PI / 2 : 0, 0);
    d.updateMatrix();
    glass.setMatrixAt(i, d.matrix);
    d.position.addScaledVector(w.normal, -0.035);
    d.updateMatrix();
    frames.setMatrixAt(i, d.matrix);
    d.position.addScaledVector(w.normal, 0.035 + 0.012);
    d.updateMatrix();
    lit.setMatrixAt(i, d.matrix);
    lit.setColorAt(i, new Color(0, 0, 0));
  });
  glass.position.set(0, 0, 0);
  frames.position.set(0, 0, 0);
  root.add(frames, glass, lit);

  // Balconies on the front, glass rails.
  const slabMat = painted("#cdc4b5", 0.8);
  const railMat = new MeshStandardMaterial({ color: "#a9c2c8", metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.35 });
  for (let f = 1; f < FLOORS; f++) {
    for (let b = 0; b < BAYS; b += 2) {
      const x = -W / 2 + BAY * (b + 1);
      const s = new Mesh(new BoxGeometry(BAY * 2 - 0.4, 0.18, 1.3), slabMat);
      s.position.set(x, f * FH + 0.09, DEPTH / 2 + 0.65);
      s.castShadow = s.receiveShadow = true;
      root.add(s);
      const r = new Mesh(new BoxGeometry(BAY * 2 - 0.4, 1.0, 0.03), railMat);
      r.position.set(x, f * FH + 0.68, DEPTH / 2 + 1.29);
      root.add(r);
    }
  }

  // ---- ground floor: lobby and the management office ----
  const lobbyGlass = new Mesh(new PlaneGeometry(BAY * 2 - 0.6, 2.5), new MeshStandardMaterial({ color: "#20282c", metalness: 0.8, roughness: 0.1 }));
  lobbyGlass.position.set(0, 1.4, DEPTH / 2 + 0.01);
  root.add(lobbyGlass);
  const officeLit = new Mesh(new PlaneGeometry(BAY * 2 - 0.8, 2.3), new MeshBasicMaterial({ map: roomGlow(), color: 0xffffff, transparent: true, blending: AdditiveBlending, depthWrite: false }));
  officeLit.position.set(0, 1.4, DEPTH / 2 + 0.02);
  root.add(officeLit);
  const canopy = new Mesh(new BoxGeometry(BAY * 2 + 0.6, 0.16, 1.8), painted("#2e2c29", 0.6));
  canopy.position.set(0, 2.95, DEPTH / 2 + 0.9);
  canopy.castShadow = true;
  root.add(canopy);
  for (let b = 0; b < BAYS; b++) {
    if (b === 2 || b === 3) continue;
    const g = new Mesh(new PlaneGeometry(2.4, 1.9), new MeshStandardMaterial({ color: "#272e33", metalness: 0.85, roughness: 0.1 }));
    g.position.set(-W / 2 + BAY * (b + 0.5), 1.35, DEPTH / 2 + 0.01);
    root.add(g);
  }
  const officeGlow = new PointLight(0xffc98a, 6, 9, 1.6);
  officeGlow.position.set(0, 2, DEPTH / 2 + 1.8);
  root.add(officeGlow);

  // ---- requests: a wire from a window down to the office ----
  const wires: { line: Mesh; geo: TubeGeometry; t: number; win: number }[] = [];
  const wireMat = () => new MeshBasicMaterial({ color: ctx.palette.ember.clone().multiplyScalar(1.6), transparent: true, opacity: 1, blending: AdditiveBlending, toneMapped: false, depthWrite: false });
  const office = new Vector3(0, 2.0, DEPTH / 2 + 0.6);
  function raise(i: number) {
    const w = wins[i];
    const a = w.pos.clone().addScaledVector(w.normal, 0.3);
    const mid = a.clone().lerp(office, 0.5).addScaledVector(w.normal, 2.2);
    mid.y += 0.6;
    const curve = new CatmullRomCurve3([a, mid, office]);
    const geo = new TubeGeometry(curve, 80, 0.06, 6, false);
    geo.setDrawRange(0, 0);
    const line = new Mesh(geo, wireMat());
    root.add(line);
    wires.push({ line, geo, t: 0, win: i });
  }

  // Evening: homes switch on through the first seconds, at random.
  const on = wins.map(() => ({ at: Math.random() < 0.3 ? 1e9 : 0.4 + Math.random() * 5, warm: 0.7 + Math.random() * 0.3, flag: 0 }));
  const warm = new Color(1.0, 0.92, 0.8);
  const tmp = new Color();
  let nextReq = 3.5;
  let answer = 0;
  return {
    root,
    env: "factory_yard",
    envIntensity: 0.55,
    exposure: 0.95,
    frame: { target: new Vector3(0.6, 6.4, 2.5), radius: 14.2, yaw: 0.55, pitch: 0.22, fov: 30, orbit: 0.2 },
    key: { dir: new Vector3(-1, 0.55, 0.7), intensity: 2.2, color: 0xffc89a, box: 18 },
    hemi: { sky: 0x9fb1c8, ground: 0x3b3128, intensity: 0.55 },
    ground: { y: -0.4, size: 80, opacity: ctx.dark ? 0.5 : 0.2 },
    tap() {
      nextReq = 0;
    },
    update(t, dt) {
      // Window light.
      for (let i = 0; i < wins.length; i++) {
        const s = on[i];
        const k = Math.min(1, Math.max(0, (t - s.at) / 0.4));
        s.flag = Math.max(0, s.flag - dt * 0.6);
        tmp.copy(warm).multiplyScalar(k * s.warm);
        if (s.flag > 0) tmp.lerp(ctx.palette.ember.clone().multiplyScalar(2.2), Math.min(1, s.flag));
        lit.setColorAt(i, tmp);
      }
      if (lit.instanceColor) lit.instanceColor.needsUpdate = true;
      // A request every few seconds.
      if (t > nextReq) {
        const candidates = wins.map((_, i) => i).filter((i) => !wins[i].side || Math.random() < 0.4);
        const i = candidates[Math.floor(Math.random() * candidates.length)];
        on[i].flag = 1.6;
        raise(i);
        nextReq = t + 2.4 + Math.random() * 2;
      }
      for (let k = wires.length - 1; k >= 0; k--) {
        const w = wires[k];
        w.t += dt;
        const draw = Math.min(1, w.t / 1.1);
        w.geo.setDrawRange(0, Math.floor(80 * draw) * 6 * 6);
        if (w.t > 1.1 && w.t - dt <= 1.1) answer = 1;
        const m = w.line.material as MeshBasicMaterial;
        m.opacity = w.t < 1.6 ? 1 : Math.max(0, 1 - (w.t - 1.6) / 0.9);
        if (w.t > 2.6) {
          root.remove(w.line);
          w.geo.dispose();
          m.dispose();
          wires.splice(k, 1);
        }
      }
      answer = Math.max(0, answer - dt * 1.5);
      (officeLit.material as MeshBasicMaterial).color.setRGB(0.95 + answer * 0.3, 0.9 + answer * 0.3, 0.85 + answer * 0.3);
      officeGlow.intensity = 6 + answer * 10;
    },
    dispose() {
      for (const w of wires) {
        w.geo.dispose();
        (w.line.material as MeshBasicMaterial).dispose();
      }
    },
  };
}
