/**
 * "The growing workshop" (/smb).
 *
 * A building cut open along the street. It begins as one dark back room with a
 * desk and its paper; each lamp that comes on is the next room of the business:
 * the stores, the machines on one shaft, a packing line that runs itself, a wall
 * made to fit its tools. Then you step back into the street, a second storey is
 * set on top, and it is morning.
 *
 * Metres; six rooms of 8 along x, open towards +z, six deep. Stops: 0 arrival,
 * 1 title, 2 to 5 four rooms, 6 the whole building, 7 upstairs, 8 close.
 * Parts: tools/worlds/workshop.py.
 */
import { BoxGeometry, Group, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const UP = 3.92;
const STOPS = [
  view([2.6, 1.75, 2.3], [4.6, 1.2, -3.4], 0.44, { fov: 42, tall: { eye: [4.6, 1.7, 1.6] } }),
  view([7.4, 1.75, 3.2], [12.4, 1.5, -3.8], 0.4, { fov: 44, tall: { eye: [10.4, 1.7, 2.8] } }),
  view([14.6, 1.7, 2.2], [12.2, 1.4, -3.4], -0.44, { tall: { eye: [12.4, 1.7, 2] } }),
  view([17.7, 1.75, 2.8], [20.4, 1.75, -3.7], 0.42, { fov: 44, tall: { eye: [20.2, 1.7, 2.4] } }),
  view([30.8, 1.75, 2.6], [28.6, 1.25, -3.6], -0.42, { fov: 44, tall: { eye: [28.4, 1.7, 2.4] } }),
  view([34, 1.7, 1.8], [36.4, 1.6, -5.4], 0.42, { fov: 44, tall: { eye: [36.4, 1.7, 1.6] } }),
  view([24, 7.4, 43], [24, 3.7, -2], 0, { fov: 40, up: 0.02, tall: { eye: [24, 7, 62], fov: 50 } }),
  view([16.9, UP + 1.75, 2.6], [20.2, UP + 1.5, -4.4], 0.42, { fov: 44, tall: { eye: [20, UP + 1.7, 2.4] } }),
  view([-3, 2.1, 22], [20, 4.4, -1], 0.36, { fov: 42, tall: { eye: [10, 2.2, 27], fov: 52 } }),
];
const LIGHTS = [4.6, 12.3, 20.2, 28.4, 36.3, 43.6];

export async function workshop(kit: WorldKit): Promise<World> {
  const dawn = { value: 0 }, far = { value: 0 }, run = { value: 0 }, grow = { value: 0 }, on = { value: [1, 0, 0, 0, 0, 0] };
  const T = await createSet(kit, "workshop", {
    stops: STOPS,
    far: 500,
    sway: 0.14,
    decl: "uniform float uDawn, uRun, uGrow, uOut; uniform float uOn[6]; float lampOn(float x) { return uOn[int(clamp(floor(x / 8.0), 0.0, 5.0))]; }",
    uniforms: { uDawn: dawn, uOut: far, uRun: run, uGrow: grow, uOn: on },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), az = atan(d.x, -d.z), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.075, 0.075, 0.115), vec3(0.012, 0.018, 0.042), smoothstep(0.0, 0.5, y)) + stars(d) * 0.7 * smoothstep(0.1, 0.4, y);
      vec3 morn = mix(mix(vec3(1.12, 0.80, 0.55), vec3(0.72, 0.74, 0.72), smoothstep(0.0, 0.22, y)), vec3(0.24, 0.42, 0.60), smoothstep(0.12, 0.7, y)); morn *= mix(vec3(0.82, 0.88, 1.0), vec3(1.08), to); morn = mix(morn, vec3(1.1, 0.98, 0.86), 0.7 * clouds(d, 0.4, uTime * 0.002));
      vec3 c = mix(night, morn, uDawn);
      float i = floor(az * 26.0), f = fract(az * 26.0), h = 0.022 + 0.04 * h1(i) + 0.012 * (1.0 - abs(f - 0.5) * 2.0) * step(0.4, h1(i + 9.0)); float w = fwidth(d.y) + 0.0008, roof = 1.0 - smoothstep(h - w, h + w, d.y);
      vec2 q = vec2(az * 260.0, d.y * 200.0); float lit = step(0.93, h2(floor(q))) * step(0.3, fract(q.x)) * step(0.35, fract(q.y));
      return mix(c, mix(vec3(0.024, 0.024, 0.036) + vec3(0.9, 0.5, 0.2) * lit, vec3(0.55, 0.47, 0.42), uDawn), roof); }`,
    ground: [0.1, 0.085, 0.07],
    dresses: {
      plaster: { colour: 0xcdbd9f, grain: "{ float i = floor(vOwn.x / 8.0 + 0.01) + 7.0 * step(2.0, vOwn.y); vec3 low = i < 0.5 ? vec3(0.17, 0.24, 0.20) : i < 1.5 ? vec3(0.13, 0.23, 0.27) : i < 2.5 ? vec3(0.24, 0.14, 0.09) : i < 3.5 ? vec3(0.32, 0.25, 0.13) : i < 4.5 ? vec3(0.13, 0.20, 0.16) : vec3(0.28, 0.11, 0.07); float h = vWorld.y - vOwn.y, a = fbm(vMetre * 0.8 + i); diffuseColor.rgb = mix(low, diffuseColor.rgb, smoothstep(1.28, 1.3, h) * step(h, 3.5) + step(3.5, h) + step(6.5, i)) * (0.8 + 0.3 * a); diffuseColor.rgb *= 1.0 - 0.5 * step(abs(h - 1.29), 0.018); }", glow: "own = diffuseColor.rgb * vec3(1.0, 0.66, 0.34) * uOut * (1.0 - uDawn) * (0.35 + 1.1 * smoothstep(5.0, 0.6, length(vec2(fract(vWorld.x / 8.0) * 8.0 - 4.0, fract(vWorld.y / 3.92) * 3.92 - 2.3))));" },
      boards: { colour: 0x8f6338, flat: true, rough: 0.45, shine: 0.45, grain: "{ float p = vMetre.y / 0.14, i = floor(p); diffuseColor.rgb *= 0.68 + 0.3 * h1(i + vOwn.x) + 0.28 * n2(vec2(vMetre.x * 2.0 + h1(i) * 9.0, vMetre.y * 60.0)); diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.08, 0.0, min(fract(p), 1.0 - fract(p))) * clamp(1.5 - fwidth(p) * 3.0, 0.0, 1.0); }", glow: "own = diffuseColor.rgb * vec3(1.0, 0.66, 0.34) * uOut * (1.0 - uDawn) * 0.6;" },
      brick: { colour: 0x8f4c33, grain: "{ vec2 b = bricks(vMetre, vec2(0.225, 0.075)); diffuseColor.rgb *= (0.72 + 0.42 * b.y) * (0.74 + 0.45 * fbm(vMetre * 0.6)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.39, 0.33), 0.5 * b.x); }" },
      trim: { colour: 0xe4dac5, rough: 0.5, shine: 0.3 },
      timber: { colour: 0x83552f, rough: 0.5, shine: 0.35, grain: "diffuseColor.rgb *= 0.64 + 0.55 * n2(vMetre * vec2(38.0, 2.2)) + 0.1 * n2(vMetre * 3.0);" },
      iron: { colour: 0x2d2b29, rough: 0.45, shine: 0.6 },
      steel: { colour: 0xa9a8a3, rough: 0.3, metal: 0.85, shine: 0.9 },
      brass: { colour: 0xc2934a, rough: 0.28, metal: 0.8, shine: 1 },
      paper: { colour: 0xece3d0, grain: "diffuseColor.rgb *= 0.86 + 0.18 * h2(floor(vWorld.xz * 40.0) + floor(vWorld.y * 120.0)); diffuseColor.rgb *= 1.0 - 0.35 * step(0.62, fract(vMetre.y * 62.0)) * step(0.25, h2(floor(vMetre * vec2(9.0, 62.0)))) * clamp(1.6 - fwidth(vMetre.y) * 90.0, 0.0, 1.0);" },
      card: { colour: 0xa9804e, grain: "diffuseColor.rgb *= 0.82 + 0.2 * fbm(vMetre * 3.0) + 0.1 * h2(floor(vWorld.xz * 2.0));" },
      tape: { colour: 0xd2b072 },
      screen: { colour: 0x0c1414, rough: 0.1, shine: 0.6, glow: "{ vec2 q = vec2(vWorld.x * 22.0, vWorld.y * 30.0), i = floor(q), g = fract(q); float bar = step(0.28, h2(vec2(floor(q.x / 5.0), i.y))) * step(0.3, g.y) * step(fract(q.x / 5.0), 0.25 + 0.7 * h2(vec2(i.y, floor(q.x / 5.0) + 3.0))); vec3 c = h2(vec2(i.y, 1.0 + floor(q.x / 5.0))) < 0.25 ? vec3(1.0, 0.42, 0.16) : vec3(0.60, 0.86, 0.80); own = (vec3(0.05, 0.10, 0.10) + c * bar * 0.75) * lampOn(vWorld.x) * (1.0 - 0.25 * uDawn); }" },
      bulb: { colour: 0xfff0d0, glow: "own = vec3(6.0, 3.9, 1.9) * lampOn(vWorld.x) * (1.0 - 0.55 * uDawn);" },
      enamel: { colour: 0xdfd8c8, rough: 0.25, shine: 0.7 },
      belt: { colour: 0x4a3222, sides: true, grain: "diffuseColor.rgb *= 0.7 + 0.5 * step(0.5, fract(vMetre.y * 3.0 - uRun * 2.0)) * 0.5 + 0.2 * n2(vMetre * vec2(6.0, 40.0));" },
      cloth: { colour: 0x7d3a26, grain: "diffuseColor.rgb *= 0.8 + 0.25 * n2(vMetre * 60.0);" },
      leaf: { colour: 0x4e6b34, thin: 0.35, grain: "diffuseColor.rgb *= 0.65 + 0.55 * n2(vMetre * 5.0 + vOwn.xz);", move: "transformed += 0.025 * sin(uTime * 1.2 + position.x * 1.7 + position.z) * smoothstep(1.5, 6.0, position.y);" },
      bark: { colour: 0x5f4c38, grain: "diffuseColor.rgb *= 0.6 + 0.6 * n2(vMetre * vec2(26.0, 3.0));" },
      glazing: { colour: 0x0b0d12, rough: 0.05, glow: "own = mix(vec3(0.05, 0.055, 0.095), mix(vec3(1.5, 1.12, 0.78), vec3(0.95, 1.08, 1.2), smoothstep(0.8, 3.2, fract(vWorld.y / 3.92) * 3.92)), uDawn) * (0.85 + 0.2 * n2(vMetre * 1.2));" },
      dark: { colour: 0x1b1917, rough: 0.4, shine: 0.4 },
      red: { colour: 0xa8371f, rough: 0.35, shine: 0.5 },
      green: { colour: 0x2f5748, rough: 0.4, shine: 0.45 },
      blue: { colour: 0x2b4c66, rough: 0.35, shine: 0.5 },
      tile: { colour: 0x8a4a34, grain: "{ vec2 b = bricks(vMetre, vec2(0.3, 0.34)); diffuseColor.rgb *= (0.7 + 0.45 * b.y) * (1.0 - 0.35 * b.x); }" },
      board: { colour: 0x1a2a25, grain: "{ vec2 q = vec2((vWorld.x - 20.0) / 1.87, (vWorld.y - 5.77) / 0.77); diffuseColor.rgb *= 0.8 + 0.5 * fbm(vWorld.xy * 3.0); float w = 0.012, ink = 0.0, x = (q.x + 0.92) / 0.86; float i = floor(x * 7.0); if (x > 0.0 && x < 1.0) { float top = -0.72 + (0.28 + 0.16 * i + 0.1 * h1(i)) * uGrow; ink = step(0.22, fract(x * 7.0)) * step(-0.72, q.y) * step(q.y, top) * (0.55 + 0.45 * step(0.5, fract((q.x + q.y * 0.4) * 24.0))); } float x2 = (q.x - 0.06) / 0.86; if (x2 > 0.0 && x2 < 1.0) { float y = -0.6 + 1.15 * pow(x2, 1.6) + 0.07 * sin(x2 * 19.0); ink = max(ink, smoothstep(0.045, 0.02, abs(q.y - y)) * step(x2, uGrow)); } ink = max(ink, step(abs(q.y + 0.74), w) + step(abs(q.x - 0.04), 0.004) * step(-0.74, q.y) * step(q.y, 0.7)); diffuseColor.rgb = mix(diffuseColor.rgb, x2 > 0.0 ? vec3(0.95, 0.55, 0.34) : vec3(0.88, 0.86, 0.78), clamp(ink, 0.0, 1.0) * (0.7 + 0.3 * n2(vWorld.xy * 60.0))); }" },
      rubber: { colour: 0x1c1b1a }, tyre: { colour: 0x151413 },
      paint: { colour: 0xe9e2d2, rough: 0.25, shine: 0.7 },
      chrome: { colour: 0xbdbbb6, rough: 0.2, metal: 1, shine: 1.1 },
      tail: { colour: 0x6e130b }, head: { colour: 0xf2ece0, rough: 0.2, shine: 1 },
      glass: { colour: 0x141c20, rough: 0.06, shine: 1.4 },
      paving: { colour: 0x8f867a, flat: true, rough: 0.6, shine: 0.25, grain: "{ vec2 q = vWorld.xz / vec2(0.9, 0.6); q.x += 0.5 * mod(floor(q.y), 2.0); diffuseColor.rgb *= 0.72 + 0.26 * h2(floor(q)) + 0.14 * n2(vWorld.xz * 8.0); diffuseColor.rgb *= 1.0 - 0.4 * joint(q, 0.014); }" },
      road: { colour: 0x8b8478, flat: true, grain: "diffuseColor.rgb *= 0.76 + 0.24 * n2(vWorld.xz * 24.0) + 0.2 * n2(vWorld.xz * 0.6);" },
      grass: { colour: 0x4b5a30, flat: true, grain: "diffuseColor.rgb *= 0.6 + 0.4 * n2(vWorld.xz * 20.0) + 0.3 * n2(vWorld.xz * 0.4);" },
    },
    sun: { dir: [0.42, 0.5, -1], colour: 0xffd3a0, power: 0, reach: 26 },
    fill: { sky: 0x8ea0bd, ground: 0x4a3a2c, power: 0.3 },
    lamps: 6,
    finish: { bloom: 0.4, knee: 1.25, shafts: 0.5, reach: 40 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(3);

  // ---- the rooms ----
  ["room_a", "room_b", "room_c", "room_d", "room_b", "room_e"].forEach((r, i) => T.place(r, [[i * 8, 0, 0]]));
  T.place("office", [[0, 0, 0]]);
  T.place("stores", [[8, 0, 0]]);
  T.place("machines", [[16, 0, 0]]);
  T.place("belts", [[16, 0, 0]], false);
  T.place("packing", [[24, 0, 0]]);
  T.place("fitted", [[32, 0, 0]]);
  T.place("shopfront", [[40, 0, 0]]);
  const shaft = T.one("shaft");
  const cartons = T.many("carton", 8);
  T.place("pendant", LIGHTS.map((x, i) => [x, 3.45, i === 0 ? -2.6 : -2.4]), false);
  T.place("gable", [[-0.3, 0, 0], [48, 0, 0]]);
  T.place("roof", [[0, UP, 0], [40, UP, 0]]);

  // ---- the storey that is added ----
  const added = [0, 1, 2, 3].map((i) => {
    const g = new Group();
    scene.add(g);
    for (const p of ["room_up", i === 1 ? "meeting" : "desks", "roof"]) { const m = T.one(p, g); if (p === "roof") m.position.y = UP; }
    if (i === 0 || i === 3) { const m = T.one("gable", g); m.position.x = i ? 8 : -0.3; }
    const l = T.one("pendant", g, false);
    l.position.set(4, 3.45, -3);
    g.position.x = 8 + i * 8;
    return g;
  });

  // ---- the street ----
  T.land("paving", -60, 110, 0, 7).position.y = -0.02;
  T.land("road", -60, 110, 7, 17).position.y = -0.14;
  T.land("paving", -60, 110, 17, 60).position.y = -0.02;
  T.land("grass", -200, 250, -6.4, -140).position.y = -0.03;
  T.place("street_tree", [[-6, 0, 4.4], [53, 0, 20.5], [50, 0, 4.6], [58, 0, 20], [-14, 0, -12], [54, 0, -11], [64, 0, -16], [-24, 0, -20]].map(([x, y, z]) => [x, y, z, rnd() * 6, 0.85 + rnd() * 0.35]));
  T.place("post", [[29, 0, 5.8], [46, 0, 5.8]]);
  const van = T.one("van");
  // The kitchen clock keeps the reader's own time.
  const clock = new Group();
  clock.position.set(30.4, 2.55, -5.9);
  scene.add(clock);
  const hands = [[0.014, 0.15], [0.01, 0.22]].map(([w, l]) => { const g = new Group(), m = T.own(new BoxGeometry(w, l, 0.006), "dark", false, g); m.position.y = l * 0.42; clock.add(g); return g; });

  const dust = T.motes({ count: kit.tier === 2 ? 340 : 130, box: [9, 5, 9], size: 0.007, colour: [1, 0.86, 0.62], drift: [0.05, 0.02, 0.03], gain: 0.5 });

  let now = 0, spin = 0, line = 0;
  const off = LIGHTS.map(() => false), level = LIGHTS.map(() => 0), hurry = { v: 0 };
  const things: Thing[] = [
    ...LIGHTS.map((x, i): Thing => ({ at: new Vector3(x, 2.35, i === 0 ? -2.6 : -2.4), r: 0.5, hover: 0, on: () => now < 5.7, act: () => { off[i] = !off[i]; } })),
    { at: new Vector3(20.2, 1.5, -3.7), r: 1.6, hover: 0, on: () => now > 2.4 && now < 3.7, act: () => { hurry.v = 1; } },
    { at: new Vector3(28, 1.2, -4.4), r: 1.4, hover: 0, on: () => now > 3.4 && now < 4.7, act: () => { hurry.v = 1; } },
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, great: 1, "pair-0": [1.95, 2.05], "pair-1": [2.95, 3.05], "pair-2": [3.95, 4.05], "pair-3": [4.95, 5.05], build: [5.95, 6.05], why: [6.94, 7.06], close: 8 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const morning = smooth(6.15, 6.9, now), out = during(5.35, 5.95, 6.1, 6.7, now) + smooth(7.3, 7.9, now);
      dawn.value = morning;
      far.value = clamp(out);
      const m = T.ride(f, { side: 0.95, foot: 0.93, near: mix(1.6, now > 7 ? 2.4 : 14, clamp(out)), far: mix(4.5, now > 7 ? 13 : 34, clamp(out)), colour: [mix(0.030, 0.80, morning), mix(0.023, 0.73, morning), mix(0.019, 0.62, morning)], left: [0.36, 0.66], right: [0.36, 0.66], low: [0.3, 0.46] });
      const s = m.s, t = m.time;
      if (!f.probe) {
        hurry.v = Math.max(0, hurry.v - m.dt * 0.35);
        const pace = 1 + 3 * hurry.v;
        spin += m.dt * 2.4 * pace;
        line += m.dt * 0.32 * pace;
        LIGHTS.forEach((_, i) => { const want = off[i] ? 0 : i === 0 ? 1 : smooth(i - 0.75, i + 0.05, s); level[i] += (want - level[i]) * (1 - Math.exp(-m.dt * 9)); });
      }
      run.value = spin * 0.2;
      on.value = level;
      grow.value = smooth(6.55, 7.05, s);
      sun.intensity = 5.4 * morning;
      sun.castShadow = morning > 0.01;
      sun.color.setRGB(1, 0.80, 0.56);
      fill.intensity = mix(0.34, 1.7, morning);
      fill.color.setRGB(mix(0.5, 0.86, morning), mix(0.56, 0.86, morning), mix(0.8, 0.88, morning));
      air.body.value.set(mix(0.004, 0.0016, morning), 0.02, 0, 14);
      air.colour.value.setRGB(...(alongRGB([[0.04, 0.036, 0.045], [0.82, 0.72, 0.60]], morning)));
      air.glow.value.setRGB(...(alongRGB([[0.07, 0.05, 0.04], [1.2, 0.92, 0.64]], morning)));
      look.shafts = kit.tier === 2 ? 0.1 * morning * (1 - clamp(out)) : 0;
      look.shaftColour?.setRGB(1, 0.8, 0.55);
      look.exposure = 1;
      look.contrast = 0.36;
      look.saturation = 1.06;
      look.vignette = 0.24 * (1 - morning);
      look.veilColour.setRGB(...(alongRGB([[0.045, 0.036, 0.030], [0.86, 0.79, 0.68]], morning)));
      dust.gain.value = 0.55 * (1 - clamp(out));

      LIGHTS.forEach((x, i) => { const g = level[i] * mix(1, 0.4, morning) * (1 + 0.25 * things[i].hover); T.lamp(i, x, 2.3, i === 0 ? -2.6 : -2.4, 2.9 * g, 1.95 * g, 1.05 * g, 0.16); });
      if (s > 6.5 && s < 7.6) T.lamp(5, 20, UP + 2.3, -3, 0.8, 0.55, 0.3, 0.16);
      shaft.position.set(20, 3.08, -3.6);
      shaft.rotation.x = spin;
      for (let i = 0; i < 8; i++) { const p = (line * 0.14 + i / 8) % 1, x = 0.75 + p * 6.9; cartons.put(i, 24 + x, 0.88 - 1.2 * smooth(0.985, 1, p), -4.4, 0.04 * Math.sin(i * 9), smooth(0, 0.03, p) * 0.98 + 0.02); }
      added.forEach((g, i) => { const k = smooth(5.38 + i * 0.1, 5.72 + i * 0.1, s); g.visible = k > 0; g.position.y = UP + (1 - k) * (1 - k) * 9; });
      van.position.set(mix(66, 33, smooth(5.4, 6.05, s)), -0.14, 9.4);
      van.rotation.y = Math.PI / 2;
      van.visible = s > 5.2;
      const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
      hands[0].rotation.z = (-h / 12) * Math.PI * 2;
      hands[1].rotation.z = -h * Math.PI * 2;
      void t;
    },
    dispose: T.dispose,
  };
}
