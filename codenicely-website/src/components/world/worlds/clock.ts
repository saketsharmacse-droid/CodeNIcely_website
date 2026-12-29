/**
 * "The tower clock" (/terms). One picture at the start and one at the end of a page that is
 * otherwise plain reading: the movement of a tower clock seen from inside, against its own
 * lit dial. Every wheel is cut to a real count of teeth (96, 72, 30, on pinions of 16) and
 * turns at the rate those counts give; the pendulum beats seconds and lets one tooth go
 * every other beat. The hands show the reader's own time, back to front as they are from
 * in here.
 *
 * Metres; the dial is z = -2. Parts: tools/worlds/clock.py.
 */
import { Object3D, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, mix, smooth, type StopAt, view } from "../set";

const DIAL = [0.35, 3.2, -2], AT = [1.0, 0.95, 0.1];
const S: StopAt[] = [
  view([-1.5, 1.75, 5.6], [0.7, 2.62, -0.6], 0.34, { fov: 46, tall: { eye: [0.6, 1.9, 6.6], at: [0.6, 2.2, -0.6], fov: 52 } }),
  view([0.1, 2.75, 3.1], [0.95, 2.62, 0.1], 0.4, { fov: 42, tall: { eye: [0.7, 2.8, 3.6], at: [0.92, 2.45, 0], fov: 46 } }),
];

export async function clock(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2;
  const T = await createSet(kit, "clock", {
    stops: S,
    far: 60,
    sway: 0.12,
    decl: "",
    sky: "vec3 skyIn(vec3 d) { float g = smoothstep(0.62, 1.0, dot(d, normalize(vec3(0.1, 0.25, -1.0)))); return mix(vec3(0.26, 0.21, 0.155), vec3(0.44, 0.37, 0.28), smoothstep(-0.3, 0.7, d.y)) + vec3(1.35, 1.12, 0.78) * g; }",
    ground: [0.25, 0.19, 0.13],
    dresses: {
      brass: { colour: 0xffffff, rough: 0.27, metal: 0.8, shine: 1.05, grain: "diffuseColor.rgb = vec3(0.74, 0.545, 0.265) * (0.82 + 0.2 * n2(vMetre * 7.0) + 0.10 * n2(vMetre * 90.0));" }, steel: { colour: 0xb4b3ae, rough: 0.25, metal: 0.85, shine: 1.1 }, iron: { colour: 0xffffff, rough: 0.5, metal: 0.25, shine: 0.45, grain: "diffuseColor.rgb = vec3(0.060, 0.105, 0.090) * (0.8 + 0.35 * n2(vMetre * 14.0));" }, lead: { colour: 0x3a3a38, rough: 0.6 },
      opal: { colour: 0x000000, rough: 1, sides: true, flat: true, glow: "{ vec2 q = vWorld.xy - vec2(0.35, 3.2); float r = length(q); float c = 0.9 + 0.16 * (fbm(q * 0.8 + uTime * 0.008) - 0.45); own = mix(vec3(1.22, 1.10, 0.86), vec3(1.00, 0.80, 0.50), smoothstep(0.4, 2.0, r + q.y * -0.25)) * c * 0.98; }" }, mark: { colour: 0x241c14, rough: 0.9 },
      oak: { colour: 0xffffff, rough: 0.7, shine: 0.12, grain: "diffuseColor.rgb = vec3(0.40, 0.265, 0.155) * (0.6 + 0.5 * n2(vMetre * vec2(4.0, 34.0)) + 0.1 * n2(vMetre * 60.0));" }, planks: { colour: 0xffffff, rough: 0.6, shine: 0.2, flat: true, grain: "{ vec2 q = vec2(vWorld.x / 0.24, vWorld.z / 2.6); q.y += 0.37 * floor(q.x); float r = h2(floor(q)); diffuseColor.rgb = mix(vec3(0.35, 0.235, 0.14), vec3(0.47, 0.33, 0.205), r) * (0.66 + 0.45 * n2(vWorld.xz * vec2(46.0, 2.4) + r * 9.0)) * (1.0 - 0.62 * joint(q, 0.012)); }" },
      stone: { colour: 0xffffff, sides: true, rough: 0.92, grain: "{ vec2 q = vWorld.xy / vec2(0.92, 0.42); q.x += 0.5 * mod(floor(q.y), 2.0); float r = h2(floor(q)); diffuseColor.rgb = vec3(0.56, 0.475, 0.36) * (0.74 + 0.26 * r + 0.35 * (fbm(vWorld.xy * 3.4 + r * 6.0) - 0.4)) * (1.0 - 0.42 * joint(q, 0.022)); }" }, cord: { colour: 0xa98a5c, rough: 0.9 },
    },
    sun: { dir: [0.05, 0.5, -1], colour: 0xffe2b0, power: 3.6, reach: 7 },
    fill: { sky: 0xd9cdb8, ground: 0xa07f58, power: 1.0 },
    lamps: 2,
    finish: { shafts: big ? 0.04 : 0, density: "float density(vec3 p) { return smoothstep(2.3, 0.6, length(p.xy - vec2(0.35, 3.2 + 0.42 * (p.z + 2.0) * -1.0))) * smoothstep(-2.0, -1.4, p.z) * smoothstep(5.0, 1.0, p.z); }", bloom: 0.25, knee: 1.25, reach: 6 },
  });
  const { air, look, sun, fill, place } = T;

  T.land("planks", -8, 8, -2, 11); place("tower", [[DIAL[0], DIAL[1], DIAL[2]]]); place("dial", [[DIAL[0], DIAL[1], DIAL[2] + 0.02]]); place("drive", [[DIAL[0], DIAL[1], DIAL[2]]], false); place("joist", [[-2.4, 5.0, 1], [0.35, 5.0, 1], [3.1, 5.0, 1]]);
  const hour = T.one("hour"), minute = T.one("minute"); hour.position.set(DIAL[0], DIAL[1], DIAL[2] + 0.09); minute.position.set(DIAL[0], DIAL[1], DIAL[2] + 0.13);

  // ---- the movement: where the arbors stand follows from the wheels that have to meet ----
  const body = new Object3D(); body.position.set(AT[0], AT[1], AT[2]); T.scene.add(body); T.one("frame", body); T.one("beams", body);
  const arbor = (x: number, y: number) => { const g = new Object3D(); g.position.set(x, y, 0); body.add(g); return g; }, on = (g: Object3D, part: string, z: number) => { const m = T.one(part, g); m.position.z = z; return m; };
  const a1 = arbor(-0.22, 0.66), a2 = arbor(0.142, 1.286), a3 = arbor(-0.098, 1.80), a4 = arbor(-0.098, 2.17); on(a1, "great", 0.18); on(a2, "pinion", 0.18); on(a2, "second", 0); on(a3, "pinion", 0); on(a3, "escape", -0.2); on(a4, "anchor", -0.2); const bob = on(a4, "pendulum", -0.52);
  // Turned so that a tooth of one stands in a gap of the other where they meet.
  const mesh2 = Math.atan2(1.286 - 0.66, 0.142 + 0.22), mesh3 = Math.atan2(1.80 - 1.286, -0.098 - 0.142), pitch = (n: number) => (Math.PI * 2) / n; const fit = (a: number, n: number) => a - Math.round(a / pitch(n)) * pitch(n);
  const start2 = fit(mesh2 + Math.PI, 16) + pitch(16) * 0.5, start3 = fit(mesh3 + Math.PI, 16) + pitch(16) * 0.5;
  T.motes({ count: big ? 150 : 70, box: [5, 4, 5], size: 0.006, colour: [1, 0.88, 0.62], drift: [0.012, 0.01, 0.008], wander: 0.15, gain: 0.4 });

  let now = 0, push = 0, beat = 0;
  const things: Thing[] = [{ at: new Vector3(AT[0] - 0.1, 1.3, AT[2]), r: 1.3, hover: 0, act: () => { push = 1; } }];
  sun.shadow.autoUpdate = false;

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, close: 1 },
    frame(f) {
      now = clamp(f.at, 0, 1);
      const s = now, t = f.time; push = Math.max(0, push - (f.probe ? 0 : f.dt) * 0.18);
      const step = Math.floor(t) + smooth(0, 0.14, t % 1), e = -(step * Math.PI) / 30, m2 = -(e * 16) / 72, m1 = -(m2 * 16) / 96; a3.rotation.z = e + start3; a2.rotation.z = m2 + start2; a1.rotation.z = m1; const w = Math.sin(Math.PI * (t + 0.43)) * (0.058 + 0.05 * push); a4.rotation.z = w; bob.rotation.z = 0;
      const d = new Date(), mm = d.getMinutes() + d.getSeconds() / 60, hh = (d.getHours() % 12) + mm / 60; minute.rotation.z = (mm / 60) * Math.PI * 2; hour.rotation.z = (hh / 12) * Math.PI * 2;

      T.ride(f, { side: 0.95, foot: 0.95, near: mix(2.2, 1.2, s), far: mix(6.4, 4.2, s), colour: [0.92, 0.82, 0.655], left: [0.38, 0.60] });
      sun.target.position.set(0.35, 1.2, 1.2); sun.position.set(0.95, 7.4, -10.6); fill.intensity = 0.85;
      T.lamp(0, 0.35, 3.2, -1.2, 1.3, 1.02, 0.62, 0.10); T.lamp(1, -0.6, 3.2, 3.4, 0.75, 0.62, 0.44, 0.14);
      air.body.value.set(0.006, 0, 0, 4); air.colour.value.setRGB(0.62, 0.51, 0.37); air.glow.value.setRGB(0.9, 0.7, 0.42);
      look.exposure = 0.98; look.contrast = 0.34; look.saturation = 1.05; look.vignette = 0.12; look.shafts = big ? 0.03 : 0; look.veilColour.setRGB(0.83, 0.765, 0.65); sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
    },
    dispose: T.dispose,
  };
}
