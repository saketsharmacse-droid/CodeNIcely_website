/**
 * "Coastal innovation journey" (/software-development-company-dubai).
 *
 * A trading dhow comes in at sunrise. You follow it up the creek between the old
 * houses with their wind towers, under a footbridge, and out into a marina where
 * the new city is put up floor by floor as you read. The day ends on the
 * promenade, and then out on the dunes with the whole skyline lit.
 *
 * Metres; the way in runs along -z. Sea to z = -110, creek to -330, marina to
 * -620. Stops: 0 arrival, 1 clock, 2 points, 3 to 6 the four answers, 7 work,
 * 8 to 11 four clients, 12 questions, 13 close. Parts: tools/worlds/coast.py.
 */
import { Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const STOPS = [
  view([0, 2.3, 20], [10, 6.5, -30], 0.42, { fov: 40 }),
  view([-9, 5.5, -26], [10, 8, -74], 0.42, { up: 0.24 }),
  view([-4, 2.2, -62], [16, 7, -122], 0.4),
  view([3, 2.2, -122], [-17, 6.5, -152], -0.42),
  view([-4.5, 2.1, -166], [17, 4.6, -192], 0.42),
  view([5, 2.6, -212], [-18, 8.5, -242], -0.4),
  view([-5, 2.2, -262], [12, 9, -316], 0.4),
  view([0, 7, -334], [52, 52, -478], 0.4, { fov: 48 }),
  view([-12, 16, -366], [48, 62, -480], 0.42, { fov: 46 }),
  view([22, 30, -392], [-56, 62, -500], -0.42, { fov: 46 }),
  view([-26, 66, -404], [34, 78, -560], 0.4, { fov: 46 }),
  view([14, 88, -448], [-38, 78, -580], -0.42, { fov: 46 }),
  view([-37, 4.2, -372], [34, 38, -530], 0.46, { fov: 46 }),
  view([-150, 24, -236], [24, 52, -510], 0.36, { fov: 38 }),
];
/** The towers that go up while you watch: where, which plan, how many floors, how far each turns, how it narrows, when. */
const TOWERS: { x: number; z: number; f: 0 | 1 | 2; n: number; turn: number; slim: number; k: number; from: number; to: number }[] = [
  { x: 52, z: -478, f: 0, n: 42, turn: 0.045, slim: 0.35, k: 1.15, from: 6.3, to: 8.2 },
  { x: -56, z: -500, f: 1, n: 38, turn: 0, slim: 0.55, k: 1.1, from: 7.3, to: 9.2 },
  { x: 34, z: -566, f: 2, n: 36, turn: 0.02, slim: 0.2, k: 1.1, from: 8.3, to: 10.2 },
  { x: -38, z: -580, f: 0, n: 40, turn: -0.03, slim: 0.6, k: 1.0, from: 9.2, to: 11.1 },
  { x: 100, z: -530, f: 1, n: 24, turn: 0.012, slim: 0.1, k: 1.0, from: 6.2, to: 7.6 },
  { x: -100, z: -540, f: 2, n: 22, turn: 0, slim: 0.1, k: 1.0, from: 6.6, to: 8.4 },
];
const H = 3.6;

export async function coast(kit: WorldKit): Promise<World> {
  const day = { value: 0 }, eve = { value: 0 };
  const T = await createSet(kit, "coast", {
    stops: STOPS,
    far: 1700,
    sway: 0.35,
    decl: "uniform float uDay, uEve;",
    uniforms: { uDay: day, uEve: eve },
    // uDay: 0 sunrise, 1 forenoon. uEve: 0 day, 1 just after sundown.
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), s = max(dot(d, uToSun), 0.0);
      vec3 rise = mix(mix(vec3(1.28, 0.78, 0.46), vec3(0.98, 0.72, 0.58), smoothstep(0.0, 0.14, y)), vec3(0.34, 0.50, 0.66), smoothstep(0.06, 0.55, y)); rise = mix(rise * vec3(0.72, 0.80, 0.95), rise * 1.1, to);
      vec3 noon = mix(mix(vec3(0.92, 0.80, 0.62), vec3(0.42, 0.62, 0.74), smoothstep(0.0, 0.17, y)), vec3(0.07, 0.23, 0.46), smoothstep(0.08, 0.75, y)); noon = mix(noon * vec3(0.84, 0.92, 1.02), noon * 1.12, to);
      vec3 dusk = mix(mix(vec3(0.98, 0.33, 0.12), vec3(0.42, 0.17, 0.20), smoothstep(0.0, 0.17, y)), vec3(0.035, 0.055, 0.13), smoothstep(0.08, 0.6, y)); dusk = mix(dusk * vec3(0.38, 0.45, 0.8), dusk, to);
      vec3 c = mix(mix(rise, noon, uDay), dusk, uEve);
      float k = clouds(d, 0.34, uTime * 0.0016); c = mix(c, mix(mix(vec3(1.35, 0.92, 0.66), vec3(1.05, 1.03, 0.98), uDay), vec3(0.85, 0.24, 0.13) * (0.3 + to), uEve), k * 0.55 * smoothstep(0.02, 0.14, y));
      c += stars(d) * smoothstep(0.55, 1.0, uEve) * (1.0 - k) * smoothstep(0.12, 0.4, y);
      c += mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.94, 0.8), uDay) * (pow(s, 40.0) * 0.28 + pow(s, 1500.0) * 10.0) * (1.0 - uEve * 0.75);
      return c; }`,
    ground: [0.30, 0.26, 0.2],
    dresses: {
      timber: { colour: 0x7c4c2a, rough: 0.55, shine: 0.5, sides: true, grain: "{ float p = fract(vMetre.y * 5.5); diffuseColor.rgb *= 0.72 + 0.36 * n2(vMetre * vec2(1.4, 30.0)) + 0.1 * h1(floor(vMetre.y * 5.5)); diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.06, 0.0, min(p, 1.0 - p)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.55, 0.42), smoothstep(0.34, 0.2, vWorld.y) * 0.55); }" },
      deck: { colour: 0xa37a4e, sides: true, grain: "{ float p = fract(vMetre.x * 7.0); diffuseColor.rgb *= 0.76 + 0.34 * n2(vMetre * vec2(24.0, 1.6)); diffuseColor.rgb *= 1.0 - 0.4 * smoothstep(0.07, 0.0, min(p, 1.0 - p)); }" },
      sail: { colour: 0xe6d8bd, thin: 0.55, grain: "{ float p = fract(vMetre.x * 0.9); diffuseColor.rgb *= 0.92 + 0.1 * n2(vMetre * 3.0) - 0.12 * smoothstep(0.02, 0.0, min(p, 1.0 - p)); }", move: "transformed.x += 0.16 * sin(uTime * 1.3 + position.y * 0.6 + position.z * 0.4) * smoothstep(3.0, 9.0, position.z + 4.0);" },
      rope: { colour: 0x9a8460 },
      wall: { colour: 0xcfae84, grain: "{ float a = fbm(vMetre * 0.7 + vOwn.xz), b = n2(vMetre * 9.0); diffuseColor.rgb *= 0.78 + 0.34 * a + 0.1 * b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.33, 0.25), 0.4 * smoothstep(2.2, 0.9, vWorld.y) * (0.4 + a)); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.05, 0.96, 0.88), h2(vOwn.xz)); }" },
      wood: { colour: 0x57381f, grain: "diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * vec2(40.0, 2.0));" },
      dark: { colour: 0x17120e, glow: "own = vec3(1.7, 0.85, 0.3) * uEve * step(0.45, h2(floor(vWorld.yz * 0.7) + vOwn.xz));" },
      cloth: { colour: 0xa8421f, thin: 0.4, grain: "{ float p = step(0.5, fract(vMetre.x * 2.4)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.76, 0.58), p) * (0.86 + 0.2 * n2(vMetre * 8.0)); }" },
      stone: { colour: 0xb6a58a, flat: true, grain: "{ vec2 q = abs(vWorld.y - 1.05) < 0.06 ? vWorld.xz : vec2(vWorld.z, vWorld.y); vec2 b = bricks(q + 0.03 * n2(q * 6.0), vec2(1.2, 0.6)); diffuseColor.rgb *= (0.78 + 0.26 * b.y) * (0.82 + 0.3 * n2(q * 5.0)); diffuseColor.rgb *= 1.0 - 0.34 * b.x; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.22, 0.13), smoothstep(0.5, 0.0, vWorld.y) * 0.75); }" },
      paving: { colour: 0xc9bca5, flat: true, rough: 0.6, shine: 0.35, grain: "{ vec2 q = vWorld.xz; float j = joint(q / vec2(1.8, 1.8), 0.012); diffuseColor.rgb *= 0.86 + 0.2 * h2(floor(q / 1.8)) + 0.1 * n2(q * 7.0); diffuseColor.rgb *= 1.0 - 0.3 * j; }" },
      sand: { colour: 0xd49c62, flat: true, grain: "{ vec2 q = vWorld.xz; float r = sin(q.x * 3.4 + q.y * 1.1 + 5.0 * n2(q * 0.14)) * 0.5 + 0.5; float far = clamp(1.4 - fwidth(q.x) * 4.0, 0.0, 1.0); diffuseColor.rgb *= 0.86 + 0.13 * mix(0.5, r, far) + 0.12 * n2(q * 0.35) + 0.05 * n2(q * 30.0) * far; }" },
      bark: { colour: 0x6b5238, grain: "diffuseColor.rgb *= 0.55 + 0.6 * smoothstep(0.2, 0.9, fract(vMetre.y * 4.0 + 0.2 * n2(vMetre * 9.0)));" },
      leaf: { colour: 0x55682c, thin: 0.35, grain: "diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * 6.0);", move: "transformed += 0.05 * sin(uTime * 1.4 + position.x * 1.3 + position.z) * smoothstep(4.0, 9.0, position.y);" },
      iron: { colour: 0x2b2722 },
      lamp: { colour: 0xf6e6c4, glow: "own = vec3(5.4, 3.5, 1.6) * (uEve * 1.0 + 0.06);" },
      slab: { colour: 0xe9e4da, rough: 0.5, shine: 0.3 },
      glazing: { colour: 0x24434c, rough: 0.12, shine: 1.35, grain: "vec3 wd = vec3(h2(vec2(floor(vMetre.x * 0.16), vOwn.y * 3.7) + vOwn.xz), h2(vec2(floor(vMetre.x * 0.62), vOwn.y * 7.1) + vOwn.xz), 0.0); diffuseColor.rgb *= 0.7 + 0.5 * wd.y;", glow: "{ float up = clamp(fract(vMetre.y / 3.6 + 0.001) * 3.6 - 0.5, 0.0, 3.1), on = step(0.62, wd.x) * step(0.22, wd.y) + step(0.9, wd.y); own = mix(vec3(1.35, 0.62, 0.2), vec3(1.0, 0.74, 0.44), h2(vec2(wd.y, 3.0))) * min(on, 1.0) * uEve * (0.18 + 0.82 * smoothstep(0.4, 2.9, up)) * (0.55 + 0.45 * wd.y); }" },
      facade: { colour: 0xa8a59a, rough: 0.4, shine: 0.9, flat: true, grain: "vec3 wd = windows(vMetre, vec2(3.4, 3.6), vec2(0.5, 0.9)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.115, 0.19, 0.22), wd.x);", glow: "own = vec3(1.25, 0.62, 0.23) * wd.x * step(0.78, wd.y) * uEve * 0.8;" },
      crown: { colour: 0x9c4a26, flat: true },
      yellow: { colour: 0xd9962a },
      white: { colour: 0xeeeae2, rough: 0.35, shine: 0.6, flat: true },
      glass: { colour: 0x10181b, rough: 0.1, shine: 1.4 },
      brass: { colour: 0xb58a45, rough: 0.3, metal: 0.8, shine: 1 },
    },
    sun: { dir: [0.34, 0.13, -1], colour: 0xffcf9a, power: 4, reach: 40 },
    fill: { sky: 0xb9cbd8, ground: 0xa88a62, power: 1.6 },
    lamps: 6,
    mirror: { y: 0 },
    finish: { bloom: 0.34, knee: 1.35 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(5);
  type Shown = { show: (v: boolean) => void };
  const creek: Shown[] = [];

  // ---- the creek ----
  T.water(3200, 3200, 0, -500, { deep: [0.035, 0.125, 0.13], chop: 0.9, size: 2.4, gain: 0.8 });
  const quays = [...Array.from({ length: 22 }, (_, i) => [-14, 0, -110 - i * 10, 0]), ...Array.from({ length: 22 }, (_, i) => [14, 0, -120 - i * 10, Math.PI])];
  creek.push(T.place("quay", quays));
  for (const s of [-1, 1]) creek.push({ show: ((m) => (v: boolean) => { m.visible = v; })(T.land("stone", s * 16.8, s * 60, -110, -330, () => 1.04)) });
  const homes: number[][][] = [[], []];
  for (const s of [-1, 1]) {
    let z = -124;
    for (let i = 0; z > -322; i++) {
      const k = (i + (s > 0 ? 1 : 0)) % 2, w = k ? 10 : 14;
      homes[k].push([s * (18.4 + rnd() * 1.4), 1.02, z - w / 2, s > 0 ? Math.PI : 0, 1, 0.94 + rnd() * 0.16]);
      homes[1 - k].push([s * (33 + rnd() * 3), 1.02, z - w / 2 - 4, s > 0 ? Math.PI : 0, 1.05, 1.1 + rnd() * 0.3]);
      z -= w + 1.4 + rnd() * 3.4;
    }
  }
  creek.push(T.place("house_a", homes[0]), T.place("house_b", homes[1]));
  creek.push(T.place("palm", Array.from({ length: 14 }, (_, i) => { const s = i % 2 ? 1 : -1; return [s * (16.6 + rnd() * 0.5), 1, -128 - i * 14.6, rnd() * 6, 0.85 + rnd() * 0.3]; })));
  creek.push(T.place("footbridge", [[0, -1.1, -306]]));

  // ---- boats ----
  const dhow = T.one("dhow"), others = T.many("dhow", 3), abras = T.many("abra", 9), yachts = T.many("yacht", 10);
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; yachts.put(i, s * (22 + (i % 3) * 1.2), 0.25, -366 - i * 9, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0.95); }
  yachts.show(false);

  // ---- the new city ----
  for (const s of [-1, 1]) { T.land("paving", s * 32, s * 230, -344, -900, () => 1.3); T.land("stone", s * 31.4, s * 32, -344, -900, () => 1.32); }
  T.land("paving", -32, 32, -620, -900, () => 1.3);
  const walks = Array.from({ length: 22 }, (_, i) => [(i % 2 ? 1 : -1) * (i % 4 < 2 ? 35.5 : 42), 1.3, -356 - (i >> 1) * 17, rnd() * 6, 0.9 + rnd() * 0.3]);
  T.place("palm_b", walks.filter((_, i) => i % 3 === 0));
  T.place("palm", walks.filter((_, i) => i % 3 !== 0));
  const posts = Array.from({ length: 20 }, (_, i) => [(i % 2 ? 1 : -1) * 33.4, 1.3, -352 - (i >> 1) * 18]);
  T.place("lamppost", posts, false);
  const far: number[][][] = [[], [], []];
  for (let i = 0; i < 46; i++) { const a = (i / 46 - 0.5) * 2.5, r = 250 + rnd() * 330, x = Math.sin(a) * r * 1.35, z = -480 - Math.cos(a) * r; if (Math.abs(x) < 60 && z > -660) continue; far[Math.floor(rnd() * 2.2)].push([x, 1, z, rnd() * 3, 0.8 + rnd() * 0.5, 0.28 + rnd() * 0.6]); }
  far[2].push([-16, 1, -742, 0.4, 1.5, 1.7]);
  ["slab_tower", "fin_tower", "spire"].forEach((k, i) => T.place(k, far[i].sort((a, b) => b[2] - a[2]), false));
  const storeys = ["floor_a", "floor_b", "floor_c"].map((k, f) => T.many(k, TOWERS.filter((t) => t.f === f).reduce((n, t) => n + t.n, 0)));
  const cranes = T.many("crane", 4, false), first: number[] = [];
  { const at = [0, 0, 0]; TOWERS.forEach((t) => { first.push(at[t.f]); at[t.f] += t.n; }); }
  const built = TOWERS.map(() => -1), lift = TOWERS.map(() => 0);
  /** Lays the floors of tower `i` as they stand when `g` of its height is done. */
  const raise = (i: number, g: number) => {
    if (Math.abs(g - built[i]) < 0.0004) return;
    built[i] = g;
    const t = TOWERS[i];
    for (let j = 0; j < t.n; j++) {
      const on = clamp(g * (t.n + 5) - j, 0, 5) / 5, e = 1 - Math.pow(1 - on, 3), slim = t.k * (1 - t.slim * Math.pow(j / t.n, 2.2));
      storeys[t.f].put(first[i] + j, t.x, on > 0 ? 1.3 + j * H + (1 - e) * 16 : -60, t.z, j * t.turn + (1 - e) * 0.9, on > 0 ? slim * (0.55 + 0.45 * e) : 0.001, on > 0 ? 1 : 0.001);
    }
  };

  // ---- the dunes ----
  const dune = (x: number, z: number) => { const a = Math.sin(x * 0.021 + z * 0.011) * 0.5 + 0.5, b = Math.sin(z * 0.034 - x * 0.012 + 1.3) * 0.5 + 0.5; return 0.4 + smooth(-58, -120, x) * (5 + 11 * Math.pow(a, 1.6) + 6 * b * b + 1.4 * Math.sin(x * 0.09 + z * 0.05)); };
  const dunes = T.land("sand", -620, -58, 60, -640, dune, 110, 110);

  const gulls = T.flock({ count: 26, at: [14, 9, -40], round: 17, size: 0.62 });
  const dust = T.motes({ count: kit.tier === 2 ? 420 : 160, box: [26, 10, 26], size: 0.011, colour: [1, 0.86, 0.62], drift: [0.25, 0.03, 0.1], gain: 0.35 });

  let now = 0, rock = 0, fright = 0;
  const again = TOWERS.map(() => 0);
  const things: Thing[] = [
    { at: dhow.position, r: 7, hover: 0, on: () => now < 3.2, act: () => { rock = 1; fright = 1; } },
    ...TOWERS.slice(0, 4).map((t, i): Thing => ({ at: new Vector3(t.x, 60, t.z), r: 26, hover: 0, on: () => now > t.to - 0.6 && now < 12.6, act: () => { if (!again[i]) again[i] = 1; } })),
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, clock: [0.96, 1.04], points: 2, "point-0": [2.95, 3.05], "point-1": [3.95, 4.05], "point-2": [4.95, 5.05], "point-3": [5.95, 6.05], work: [6.95, 7.05], "work-0": [7.95, 8.05], "work-1": [8.95, 9.05], "work-2": [9.95, 10.05], "work-3": [10.95, 11.05], clients: [11.72, 11.86], questions: [11.95, 12.12], close: 13 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const noon = smooth(1.6, 5.5, now), dusk = smooth(10.75, 11.75, now);
      day.value = noon;
      eve.value = dusk;
      air.sun.value.set(mix(mix(0.34, 0.9, noon), -0.75, dusk), mix(mix(0.13, 0.42, noon), 0.07, dusk), mix(mix(-1, 0.18, noon), -0.72, dusk)).normalize();
      const pale = alongRGB([[0.80, 0.62, 0.45], [0.76, 0.62, 0.48], [0.74, 0.64, 0.52]], Math.min(2, now * 0.6));
      const m = T.ride(f, { side: 0.93, foot: 0.93, near: 4, far: mix(20, 60, smooth(5.8, 7.6, now)), colour: [mix(pale[0], 0.034, dusk), mix(pale[1], 0.026, dusk), mix(pale[2], 0.036, dusk)], left: [0.36, 0.64], right: [0.36, 0.64], low: [0.42, 0.66] });
      const s = m.s, t = m.time;
      sun.color.setRGB(1, mix(mix(0.74, 0.86, noon), 0.42, dusk), mix(mix(0.5, 0.66, noon), 0.2, dusk));
      sun.intensity = mix(mix(3.6, 5.2, noon), 1.5, dusk);
      fill.intensity = mix(mix(1.7, 1.35, noon), 0.75, dusk);
      fill.color.setRGB(mix(mix(0.74, 0.72, noon), 0.36, dusk), mix(mix(0.72, 0.84, noon), 0.36, dusk), mix(mix(0.78, 0.94, noon), 0.62, dusk));
      air.body.value.set(mix(mix(0.0052, 0.00085, smooth(2, 7, s)), 0.0014, dusk), 0.012, 0, 20);
      air.colour.value.setRGB(...(alongRGB([[0.92, 0.70, 0.54], [0.66, 0.70, 0.68], [0.13, 0.10, 0.17]], noon + dusk)));
      air.glow.value.setRGB(...(alongRGB([[1.25, 0.80, 0.48], [0.95, 0.93, 0.86], [0.75, 0.24, 0.10]], noon + dusk)));
      look.exposure = 1;
      look.contrast = mix(mix(0.28, 0.42, noon), 0.4, dusk);
      look.saturation = 1.1;
      look.vignette = 0.12 * dusk;
      look.veilColour.setRGB(...(alongRGB([[0.86, 0.76, 0.63], [0.85, 0.77, 0.65], [0.04, 0.03, 0.04]], noon + dusk)));

      if (!f.probe) {
        rock = Math.max(0, rock - m.dt * 0.35);
        fright = Math.max(0, fright - m.dt * 0.22);
        TOWERS.forEach((w, i) => { if (again[i] > 0) again[i] = Math.max(0, again[i] - m.dt / 2.6); lift[i] = again[i]; });
      }
      // The dhow leads you in, then ties up along the quay.
      const go = smooth(0, 3.4, s);
      dhow.position.set(mix(10, -10.2, smooth(1.2, 3, s)), 0.1 + 0.09 * Math.sin(t * 0.8), mix(-28, -152, go) - Math.sin(t * 0.11) * 0.8 * (1 - go));
      dhow.rotation.set(0.018 * Math.sin(t * 0.7), 0.16 * Math.sin(go * Math.PI), 0.03 * Math.sin(t * 0.9) + rock * 0.12 * Math.sin(t * 3.4), "YXZ");
      for (let i = 0; i < 3; i++) others.put(i, [-64, 74, 150][i], 0.1 + 0.08 * Math.sin(t * 0.7 + i), [-90, -170, -240][i] + 20 * Math.sin(t * 0.02 + i * 2), [0.5, -0.9, 0.7][i], 0.95);
      for (let i = 0; i < 9; i++) { const z = -134 - i * 21, w = Math.sin(t * 0.09 + i * 1.7), side = Math.cos(t * 0.09 + i * 1.7) > 0 ? 1 : -1; const az = z + Math.sin(i * 7) * 4, close = Math.hypot(w * 9.4 - m.eye.x, az - m.eye.z) < 12; abras.put(i, w * 9.4, close ? -40 : 0.05 + 0.05 * Math.sin(t + i), az, -side * Math.PI / 2 + side * 0.25); }
      others.show(s < 4);
      abras.show(s > 1.2 && s < 7.4);
      creek.forEach((q) => q.show(s < 7.25 || s > 12.2));
      yachts.show(s > 5.6);
      dunes.visible = s > 11.9 || s < 3;
      gulls.mesh.visible = s < 7.4 || s > 11.6;
      gulls.at.set(s > 11 ? -20 : mix(14, 0, go), s > 11 ? 12 : 9, s > 11 ? -420 : -40 - 150 * smooth(0, 5, s));
      gulls.startle.value = Math.sin(fright * Math.PI) * 1.2;

      TOWERS.forEach((w, i) => raise(i, clamp((s - w.from) / (w.to - w.from)) * (1 - during(0, 0.18, 0.18, 1, lift[i]) * 0.72)));
      [0, 1, 2, 3].forEach((i) => { const w = TOWERS[i], g = built[i], top = 1.3 + Math.max(0, g * w.n * H - 14), busy = g > 0 && g < 0.985; cranes.put(i, w.x + (i % 2 ? -17 : 17), busy || g <= 0 ? top : top - 400, w.z + 8, i * 1.7 + Math.sin(t * 0.13 + i * 2) * 1.3, 0.9, 0.9); });
      cranes.show(s > 5 && s < 11.6);
      for (const q of storeys) q.show(s > 5.4);
      sun.castShadow = s < 11.4;

      const low = dusk;
      for (let i = 0; i < 4; i++) T.lamp(i, i % 2 ? 33.4 : -33.4, 5.9, -370 - (i >> 1) * 18, 2.6 * low, 1.6 * low, 0.75 * low, 0.05);
      T.lamp(4, 0, 0, -9999, 0, 0, 0);
      dust.gain.value = 0.35 * (1 - smooth(5, 7, s));
      if (f.probe) return;
      T.reflect();
    },
    dispose: T.dispose,
  };
}
