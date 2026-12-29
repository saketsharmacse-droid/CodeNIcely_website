/**
 * "The question gallery" (/faq).
 *
 * A small picture gallery at night, cut open along its length like a model of itself. Each
 * topic has a room and each question a picture there. The lamp over a picture comes on when
 * its question is pointed at, reached with the keyboard or opened; pressing a picture opens
 * its question. The reader walks along the front and the walls go by in section. The last
 * room has an easel with an empty canvas: the question that is not on the list yet.
 *
 * Metres; the pictures hang on z = 0 and the front is open at z = 5.6. Parts:
 * tools/worlds/gallery.py; the pictures: ../paintings.ts.
 */
import { Vector3 } from "three";
import { paintings } from "../paintings";
import type { Thing, World, WorldKit } from "../runtime";
import { clamp, createSet, mix, smooth, type StopAt, type V3, view } from "../set";

const STEP = 10.2, X = (i: number) => i * STEP, ROOMS = 6;
/** Where the three pictures of a room hang: one upright, two lying, changing sides from room to room. */
const HANG = Array.from({ length: 15 }, (_, i): V3 => { const r = Math.floor(i / 3), k = i % 3, flip = r % 2 === 1; return [X(r) + (k === 0 ? (flip ? 2.55 : 0.6) : flip ? 0.75 : 2.4), k === 0 ? 2.12 : k === 1 ? 2.74 : 1.5, 0]; });
const S: StopAt[] = [
  view([-9.5, 3.3, 18.5], [-5.1, 2.2, 5.6], -0.02, { fov: 40, tall: { eye: [1, 3.2, 17], at: [1, 1.8, 0], fov: 50 } }),
  ...[0, 1, 2, 3, 4].map((i) => view([X(i) + (i % 2 ? 0.5 : -0.3), 1.9, 7.6], [X(i) + 1.6, 2.1, 0], 0.4, { fov: 40, tall: { eye: [X(i) + 1.58, 2.0, 8.4], at: [X(i) + 1.58, 2.3, 0], fov: 50 } })),
  view([X(5) - 0.5, 1.75, 7.2], [X(5) + 1.5, 1.35, 1.6], 0.36, { fov: 42, tall: { eye: [X(5) + 1.0, 1.8, 7.0], at: [X(5) + 1.35, 1.35, 1.6], fov: 48 } }),
];
const LAST = S.length - 1;

export async function gallery(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, on = { value: Array(16).fill(0) as number[] }, spots = { value: HANG.map((p) => new Vector3(...p)) }, open = { value: 0 }, art = { value: paintings() };
  const T = await createSet(kit, "gallery", {
    stops: S,
    far: 160,
    sway: 0.1,
    decl: "uniform float uOn[16], uOpen; uniform vec3 uSpots[15]; uniform sampler2D uArt; varying float vId; float room(float x) { return floor(x / 10.2 + 0.5); }",
    uniforms: { uOn: on, uSpots: spots, uArt: art, uOpen: open },
    sky: "vec3 skyIn(vec3 d) { float y = max(d.y, 0.0); vec3 c = mix(vec3(0.070, 0.062, 0.070), vec3(0.010, 0.014, 0.026), smoothstep(0.0, 0.5, y)); return c + stars(d) * vec3(0.9, 0.9, 1.0) * smoothstep(0.05, 0.25, y); }",
    ground: [0.03, 0.028, 0.026],
    dresses: {
      wall: { colour: 0xffffff, rough: 0.92, grain: "{ float r = room(vWorld.x); vec3 a = r < 0.5 ? vec3(0.095, 0.165, 0.135) : r < 1.5 ? vec3(0.30, 0.080, 0.042) : r < 2.5 ? vec3(0.135, 0.120, 0.105) : r < 3.5 ? vec3(0.40, 0.265, 0.110) : r < 4.5 ? vec3(0.085, 0.130, 0.155) : vec3(0.52, 0.44, 0.335); float d = n2(vWorld.xy * vec2(2.0, 1.4)) * 0.5 + n2(vWorld.xy * 40.0) * 0.12; diffuseColor.rgb = a * (0.78 + 0.35 * d); }" },
      side: { colour: 0xffffff, rough: 0.92, grain: "{ float r = room(vWorld.x + 0.3 * inverseTransformDirection(normalize(vNormal), viewMatrix).x); vec3 a = r < 0.5 ? vec3(0.095, 0.165, 0.135) : r < 1.5 ? vec3(0.30, 0.080, 0.042) : r < 2.5 ? vec3(0.135, 0.120, 0.105) : r < 3.5 ? vec3(0.40, 0.265, 0.110) : r < 4.5 ? vec3(0.085, 0.130, 0.155) : vec3(0.52, 0.44, 0.335); diffuseColor.rgb = a * (0.8 + 0.3 * n2(vMetre * 2.0)); }" },
      trim: { colour: 0xcdbfa5, rough: 0.55, shine: 0.15 }, ceil: { colour: 0xb9ab92, rough: 0.95 }, cut: { colour: 0xffffff, rough: 0.95, flat: true, grain: "diffuseColor.rgb = vec3(0.52, 0.145, 0.052) * (0.82 + 0.25 * n2(vWorld.xy * 14.0)) * (1.0 - 0.28 * smoothstep(0.42, 0.5, abs(fract((vWorld.x + vWorld.y) * 5.0) - 0.5)) * clamp(1.4 - fwidth(vWorld.y) * 10.0, 0.0, 1.0));", glow: "own = vec3(0.085, 0.022, 0.008);" },
      floor: { colour: 0xffffff, rough: 0.34, shine: 0.5, flat: true, grain: "{ vec2 q = vWorld.xz / 0.62; vec2 i = floor(q), f = fract(q); float way = mod(i.x + i.y, 2.0); vec2 p = way > 0.5 ? f : f.yx; float b = floor(p.y * 5.0), r = h2(i * 5.0 + b + way * 3.0); diffuseColor.rgb = mix(vec3(0.235, 0.135, 0.070), vec3(0.340, 0.205, 0.110), r) * (0.68 + 0.4 * n2(vec2(p.x * 3.0, p.y * 60.0) + r * 9.0)) * (1.0 - 0.55 * joint(vec2(0.5, p.y * 5.0), 0.02) - 0.4 * joint(q, 0.008)); }" },
      lay: { colour: 0xffffff, sides: true, glow: "own = mix(vec3(0.16, 0.18, 0.22), vec3(0.95, 0.80, 0.60), uOpen * exp(-abs(room(vWorld.x) - room(cameraPosition.x)) * 1.2) * 0.45);" }, slate: { colour: 0x34373a, rough: 0.8 }, glass: { colour: 0x9fb0b8, glass: 0.35, rough: 0.1, shine: 1.2, sides: true, glow: "own = vec3(0.26, 0.19, 0.11);" },
      gilt: { colour: 0xffffff, rough: 0.34, metal: 0.65, shine: 0.9, sides: true, grain: "diffuseColor.rgb = vec3(0.70, 0.48, 0.20) * (0.7 + 0.45 * n2(vMetre * vec2(22.0, 90.0)));" }, oak: { colour: 0xffffff, rough: 0.55, shine: 0.25, sides: true, grain: "diffuseColor.rgb = vec3(0.45, 0.285, 0.155) * (0.68 + 0.42 * n2(vMetre * vec2(6.0, 60.0)));" }, black: { colour: 0x1b1916, rough: 0.35, shine: 0.6, sides: true }, iron: { colour: 0x2a2825, rough: 0.5, metal: 0.4 }, brass: { colour: 0xbf9552, rough: 0.28, metal: 0.8, shine: 1 },
      art: { colour: 0xffffff, rough: 0.62, shine: 0.12, vert: "uniform vec3 uSpots[15]; varying float vId;", move: "{ float best = 99.0; vId = 0.0; for (int i = 0; i < 15; i++) { float d = distance(toWorld[3].xyz, uSpots[i]); if (d < best) { best = d; vId = float(i); } } }", grain: "{ float i = floor(vId + 0.5); vec2 q = clamp(vMetre, 0.004, 0.996); diffuseColor.rgb = texture2D(uArt, vec2((mod(i, 5.0) + q.x) / 5.0, 1.0 - (floor(i / 5.0) + 1.0 - q.y) / 3.0)).rgb * (0.94 + 0.12 * n2(vMetre * 220.0)); }", glow: "own = diffuseColor.rgb * uOn[int(vId + 0.5)] * (0.30 + 0.55 * vMetre.y);" },
      lamp: { colour: 0xffe3b0, vert: "uniform vec3 uSpots[15]; varying float vId;", move: "{ float best = 99.0; vId = 0.0; for (int i = 0; i < 15; i++) { float d = distance(toWorld[3].xyz, uSpots[i]); if (d < best) { best = d; vId = float(i); } } }", glow: "own = vec3(5.0, 3.2, 1.6) * (0.03 + uOn[int(vId + 0.5)]);" },
      leather: { colour: 0xffffff, rough: 0.42, shine: 0.35, grain: "diffuseColor.rgb = vec3(0.36, 0.125, 0.055) * (0.75 + 0.3 * n2(vMetre * 9.0) + 0.14 * n2(vMetre * 90.0));" }, stone: { colour: 0xc9bda6, rough: 0.7 }, bronze: { colour: 0x6d4a2a, rough: 0.34, metal: 0.7, shine: 1.1 }, cord: { colour: 0x8f2f14, rough: 0.8 }, pot: { colour: 0x9a4a2a, rough: 0.8 }, leaf: { colour: 0xffffff, rough: 0.6, sides: true, thin: 0.2, grain: "diffuseColor.rgb = vec3(0.085, 0.165, 0.085) * (0.6 + 0.8 * n2(vOwn.xz + vMetre * 3.0));" },
      linen: { colour: 0xffffff, rough: 0.95, grain: "diffuseColor.rgb = vec3(0.86, 0.80, 0.68) * (0.92 + 0.10 * n2(vMetre * 260.0));" }, earth: { colour: 0xffffff, rough: 1, flat: true, grain: "diffuseColor.rgb = vec3(0.045, 0.050, 0.036) * (0.6 + 0.8 * fbm(vWorld.xz * 1.2));" },
    },
    sun: { dir: [0.05, 1, 0.42], colour: 0xa9bde0, power: 0.8, reach: 9 },
    fill: { sky: 0x8390a8, ground: 0x4a3a2a, power: 0.6 },
    lamps: 4,
    finish: { shafts: 0, bloom: 0.3, knee: 1.1, reach: 6 },
  });
  const { air, look, sun, fill, place } = T;

  // ---- the building ----
  place("room", Array.from({ length: ROOMS }, (_, i) => [X(i), 0, 0])); place("between", Array.from({ length: ROOMS + 1 }, (_, i) => [X(i) - STEP / 2, 0, 0])); T.land("earth", -70, 130, -40, 60, () => -0.42);
  for (const [kind, k] of [["tall", 0], ["wide", 1]] as const) for (let s = 0; s < 3; s++) { const own = HANG.filter((_, i) => (i % 3 === 0 ? 0 : 1) === k && (Math.floor(i / 3) + (i % 3)) % 3 === s); if (own.length) place(`${kind}${s}`, own.map((p) => [...p]), true); }
  place("plamp", HANG.map((p, i) => [p[0], p[1] + (i % 3 ? 0.60 : 0.86), 0.03]));
  place("bench", [[X(0) + 1.5, 0, 2.6], [X(2) + 1.5, 0, 2.5], [X(4) + 1.6, 0, 2.6, 0.02]]); place("post", [0, 1, 2, 3].map((i) => [X(1) - 0.2 + i * 1.24, 0, 1.25])); place("rope", [0, 1, 2].map((i) => [X(1) + 0.42 + i * 1.24, 0, 1.25])); place("plinth", [[X(1) + 4.0, 0, 1.6], [X(2) - 1.5, 0, 1.1], [X(3) + 4.0, 0, 1.4]]); place("bronze0", [[X(1) + 4.0, 1.1, 1.6, 0.4]]); place("bronze1", [[X(3) + 4.0, 1.1, 1.4, -0.3]]); place("bronze2", [[X(2) - 1.5, 1.1, 1.1, 0.8]]);
  place("plant", [[X(0) + 4.1, 0, 0.9, 0.3], [X(2) + 4.15, 0, 0.9, 2], [X(4) - 1.2, 0, 0.8, 4], [X(5) + 4.1, 0, 0.9, 1.1]]); place("chair", [[X(3) - 1.0, 0, 0.9, Math.PI + 0.3], [X(5) + 0.45, 0, 2.7, Math.PI * 0.86]]); place("leaning", [[X(5) + 3.0, 0, 0.35, 0.05]]); place("easel", [[X(5) + 1.55, 0, 1.45, -0.18]]);

  // ---- questions and pictures ----
  let asks: HTMLDetailsElement[] = [], look0 = 0, now = 0, beat = 0; const hot = Array(15).fill(0) as number[];
  const things: Thing[] = HANG.map((p, i) => ({ at: new Vector3(...p), r: i % 3 ? 0.62 : 0.72, hover: 0, on: () => Math.abs(now - 1 - Math.floor(i / 3)) < 0.4, act: () => { const d = asks[i]; if (d) d.open = !d.open; } }));

  return {
    scene: T.scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, "topic-1": 1, "topic-2": 2, "topic-3": 3, "topic-4": 4, "topic-5": 5, close: 6 },
    drift: { "topic-1": 0.012, "topic-2": 0.012, "topic-3": 0.012, "topic-4": 0.012, "topic-5": 0.012, close: 0.02 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0.05 : Math.min(f.dt, 0.05);
      if (look0++ % 5 === 0 || !asks.length) { const root = f.beats[0]?.el.closest("[data-world]"); if (root && !asks.length) asks = Array.from(root.querySelectorAll<HTMLDetailsElement>("details[data-ask]")); asks.forEach((d, i) => { hot[i] = d.open || d.matches(":hover") || d.contains(document.activeElement) ? 1 : 0; }); }
      for (let i = 0; i < 15; i++) { const here = clamp(1.25 - Math.abs(s - 1 - Math.floor(i / 3)) * 1.3), idle = (0.26 + 0.03 * Math.sin(t * 0.7 + i)) * here + 0.75 * smooth(0.8, 0.2, s) * clamp(1.4 - i / 9), to = Math.max(idle, hot[i] || things[i].hover > 0.5 ? 1 : 0); on.value[i] = f.probe ? idle : on.value[i] + (to - on.value[i]) * Math.min(1, dt * 7); }
      open.value = 1;

      const topic = smooth(0.5, 1, s), first = smooth(0.75, 0.2, s);
      T.ride(f, { side: 0.95, foot: 0.95, near: mix(8, 2.6, topic), far: mix(19, 6.6, topic), colour: [0.0105, 0.0085, 0.0075], left: [mix(0.30, 0.39, topic), mix(0.52, 0.56, topic)] });
      const r = clamp(Math.round(s - 1), 0, 4), cx = T.camera.position.x; sun.target.position.set(cx, 0, 2); sun.position.set(cx + 0.4, 14, 7); sun.intensity = 0.8; fill.intensity = mix(1.5, 0.75, topic);
      // The three pictures of the room one is standing before throw their light on the wall.
      for (let k = 0; k < 3; k++) { const i = r * 3 + k, p = HANG[i], w = on.value[i] * clamp(1.6 - Math.abs(s - 1 - r) * 3) * (s > 5.5 ? 0 : 1); T.lamp(k, p[0], p[1] + 0.5, 0.42, 1.5 * w, 1.0 * w, 0.55 * w, 1.6); }
      const e = smooth(5.3, 5.9, s); if (e > 0) T.lamp(3, X(5) + 1.3, 3.4, 2.9, 3.0 * e, 2.2 * e, 1.35 * e, 0.25); else T.lamp(3, mix(cx + 1.4, X(0) + 2.4, first), 3.6, 3.0, mix(0.75, 3.4, first), mix(0.55, 2.5, first), mix(0.36, 1.5, first), mix(0.16, 0.07, first));
      air.body.value.set(0.003, 0, 0, 6); air.colour.value.setRGB(0.035, 0.032, 0.032); air.glow.value.setRGB(0.08, 0.06, 0.05);
      look.exposure = 1.35; look.contrast = 0.32; look.saturation = 1.06; look.vignette = 0.2; look.veilColour.setRGB(0.0105, 0.0085, 0.0075); sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
    },
    dispose: () => { art.value.dispose(); T.dispose(); },
  };
}
