/**
 * "The vault" (/privacy). One picture at the start and one at the end of a page that is
 * otherwise plain reading. It opens on a round steel door standing wide and rows of small
 * locked boxes under a warm lamp; at the section on how to reach us the door swings to,
 * the bolts go out and the wheel comes to rest. A figure of speech for keeping things
 * safe: the text itself says exactly what is promised and what is not.
 *
 * Metres; the wall's face is z = 0. Parts: tools/worlds/vault.py.
 */
import { BoxGeometry, Matrix4, Object3D, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, mix, smooth, type StopAt, view } from "../set";

const MID = 1.6, HINGE = 1.62, DEEP = -4.3;
const S: StopAt[] = [
  view([-1.5, 1.7, 7.0], [0.75, 1.62, 0], 0.42, { fov: 42, tall: { eye: [0.3, 1.8, 9.2], at: [0.6, 1.6, 0], fov: 46 } }),
  view([-1.5, 1.72, 4.9], [0, 1.6, 0], 0.4, { fov: 42, tall: { eye: [0, 1.7, 6.2], at: [0, 1.45, 0], fov: 46 } }),
];

export async function vault(kit: WorldKit): Promise<World> {
  const T = await createSet(kit, "vault", {
    stops: S,
    far: 60,
    sway: 0.12,
    decl: "",
    sky: "vec3 skyIn(vec3 d) { float w = smoothstep(0.25, 0.32, d.y) * smoothstep(0.75, 0.68, d.y) * smoothstep(0.25, 0.2, abs(fract(atan(d.x, d.z) * 1.6) - 0.5)); return mix(vec3(0.030, 0.036, 0.046), vec3(0.075, 0.090, 0.115), smoothstep(-0.3, 0.8, d.y)) + vec3(0.55, 0.72, 1.0) * w * 1.3 + vec3(1.0, 0.48, 0.16) * 0.5 * smoothstep(0.75, 1.0, dot(d, normalize(vec3(0.0, 0.1, -1.0)))); }",
    ground: [0.045, 0.045, 0.05],
    dresses: {
      steel: { colour: 0xffffff, sides: true, rough: 0.34, metal: 0.85, shine: 1.1, grain: "{ float r = length(vMetre); diffuseColor.rgb = vec3(0.37, 0.385, 0.40) * (0.86 + 0.16 * n2(vec2(vMetre.y * 160.0, vMetre.x * 3.0)) + 0.10 * n2(vMetre * 5.0)); }" }, bright: { colour: 0xc9cbc9, rough: 0.18, metal: 0.95, shine: 1.3 }, brass: { colour: 0xc0954f, rough: 0.26, metal: 0.85, shine: 1.1 }, iron: { colour: 0x25272a, rough: 0.5, metal: 0.4 }, dark: { colour: 0x0c0c0c, rough: 0.8 },
      stone: { colour: 0xffffff, sides: true, rough: 0.85, grain: "{ vec2 q = vWorld.xy / vec2(1.4, 0.74); q.x += 0.5 * mod(floor(q.y), 2.0); float r = h2(floor(q)); diffuseColor.rgb = vec3(0.175, 0.185, 0.195) * (0.78 + 0.22 * r + 0.30 * (fbm(vWorld.xy * 2.6 + r * 5.0) - 0.4)) * (1.0 - 0.55 * joint(q, 0.008)); }" }, floor: { colour: 0xffffff, rough: 0.26, shine: 0.7, flat: true, grain: "{ vec2 q = vWorld.xz / 0.9; float r = h2(floor(q)); diffuseColor.rgb = mix(vec3(0.085, 0.092, 0.10), vec3(0.125, 0.132, 0.14), r) * (0.8 + 0.4 * fbm(vWorld.xz * 3.0 + r * 9.0)) * (1.0 - 0.5 * joint(q, 0.006)); }" },
      box: { colour: 0xffffff, rough: 0.38, metal: 0.7, shine: 0.9, grain: "diffuseColor.rgb = vec3(0.36, 0.345, 0.32) * (0.78 + 0.35 * h2(floor(vOwn.xy * 9.0 + vOwn.z * 5.0)) + 0.12 * n2(vMetre * vec2(4.0, 90.0)));" }, plate: { colour: 0xb58d4c, rough: 0.35, metal: 0.8, shine: 0.9 }, lining: { colour: 0x1b1c1e, rough: 0.8, metal: 0.3 }, oak: { colour: 0xffffff, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb = vec3(0.30, 0.18, 0.095) * (0.66 + 0.42 * n2(vMetre * vec2(5.0, 50.0)));" }, leather: { colour: 0x6d2413, rough: 0.5 }, lamp: { colour: 0xffd9a0, glow: "own = vec3(6.5, 3.4, 1.25);" },
    },
    sun: { dir: [-0.55, 0.75, 0.62], colour: 0xa9c4f0, power: 2.2, reach: 6 },
    fill: { sky: 0x6f86a8, ground: 0x35302c, power: 0.7 },
    lamps: 3,
    finish: { shafts: 0, bloom: 0.32, knee: 1.15, reach: 6 },
  });
  const { air, look, sun, fill, place } = T, M = new Matrix4(), P = new Vector3(), Q = new Quaternion(), K = new Vector3(1, 1, 1), Z = new Vector3(0, 0, 1);

  T.land("floor", -7, 7, -0.05, 12); place("wall", [[0, 0, 0]]);
  // The round opening is cut from a square of stone; its four corners are closed from behind.
  for (const x of [-1.95, 1.95]) for (const y of [0.2, 3.55]) T.own(new BoxGeometry(0.5, 0.5, 0.04), "stone").position.set(x, y, -0.03);
  // ---- inside ----
  const lockers: number[][] = []; for (let j = 0; j < 15; j++) { const y = 0.26 + 0.19 * j; for (let i = 0; i < 9; i++) lockers.push([-1.2 + 0.3 * i, y, DEEP, 0]); for (let i = 0; i < 12; i++) lockers.push([-1.36, y, DEEP + 0.16 + 0.3 * i, Math.PI / 2], [1.36, y, DEEP + 0.16 + 0.3 * i, -Math.PI / 2]); }
  place("locker", lockers, false); T.land("floor", -1.4, 1.4, DEEP, -0.05); const lid = T.land("lining", -1.4, 1.4, DEEP, -0.4, () => 3.12); lid.scale.y = -1; lid.position.y = 6.24; place("table", [[0, 0, -2.7]]); place("hang", [[0, 3.1, -2.6]]);

  // ---- the door: hung on the right, driven by the wheel ----
  const hinge = new Object3D(); hinge.position.set(HINGE, MID, 0); T.scene.add(hinge); const door = T.one("vdoor", hinge); door.position.x = -HINGE; const wheel = T.one("wheel", door); wheel.position.z = 0.22; const bolts = T.many("bolt", 16, true, door);

  let now = 0, shut = 0, spin = 0, beat = 0;
  const things: Thing[] = [{ at: new Vector3(0, MID, 0.2), r: 1.4, hover: 0, on: () => now > 0.7 || now < 0.4, act: () => { spin += Math.PI * 0.8; } }];
  let turned = 0; sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, close: 1 },
    frame(f) {
      now = clamp(f.at, 0, 1);
      const s = now, dt = f.probe ? 0 : Math.min(f.dt, 0.05); if (f.probe) shut = s > 0.5 ? 1 : 0; else shut = clamp(shut + (s > 0.72 ? dt / 3.6 : s < 0.45 ? -dt / 1.4 : 0)); turned += (spin - turned) * Math.min(1, dt * 1.6);
      // It swings to, waits a moment, and only then do the bolts go out.
      const swing = 1 - smooth(0, 0.62, shut), lock = smooth(0.66, 1, shut); hinge.rotation.y = 1.92 * swing + 0.03 * Math.sin(f.time * 0.5) * swing; wheel.rotation.z = -turned - 4.2 * lock;
      const out = clamp(mix(0.55, 1, lock) * mix(1, lock, 1 - swing) + 0.12 * Math.sin(Math.min(Math.PI, Math.abs(spin - turned)))); for (let i = 0; i < 16; i++) { const a = (Math.PI * 2 * (i + 0.5)) / 16; Q.setFromAxisAngle(Z, a); P.set(Math.cos(a) * (0.90 + 0.13 * out), Math.sin(a) * (0.90 + 0.13 * out), -0.32); bolts.set(i, M.compose(P, Q, K)); }

      T.ride(f);
      sun.target.position.set(0, 1, 0); sun.position.set(-5.5, 8, 6.2); fill.intensity = 0.7;
      T.lamp(0, 0, 2.2, -2.6, 1.9, 1.05, 0.44, 0.26); const spill = swing; T.lamp(1, 0, 1.5, 0.5, 1.3 * spill, 0.62 * spill, 0.22 * spill, 0.35); T.lamp(2, 2.6, 3.0, 3.2, 0.55, 0.36, 0.2, 0.2);
      air.body.value.set(0.004, 0, 0, 4); air.colour.value.setRGB(0.035, 0.040, 0.050); air.glow.value.setRGB(0.06, 0.07, 0.09);
      look.exposure = 1.35; look.contrast = 0.34; look.saturation = 1.04; look.vignette = 0.22; sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
    },
    dispose: T.dispose,
  };
}
