/**
 * "The London connection" (/software-development-company-uk).
 *
 * One wet day on foot. The river in the morning, where the clock tower keeps the
 * real time; under a bridge; up a brick street in the rain; through an arcade
 * whose four shop windows belong to four clients; and out into a garden square
 * once the lamps are lit and the rain has stopped.
 *
 * Metres; the walk runs along -z. River to the right (x > 4), street at x = -18.
 * Stops: 0 arrival, 1 clock, 2 points, 3 to 8 the six answers, 9 work,
 * 10 to 13 four clients, 14 clients and questions, 15 close. Parts: tools/worlds/london.py.
 */
import { BoxGeometry, Group, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const TOWER: [number, number] = [64, -150], RIVER = -2.7, ST = -18;
/** The arcade's four windows: which bay, which side, what stands in it. */
const SHOPS = [
  { part: "window_club", bay: 2, side: 1 },
  { part: "window_chemist", bay: 5, side: -1 },
  { part: "window_learn", bay: 8, side: 1 },
  { part: "window_pets", bay: 11, side: -1 },
];
const shopZ = (bay: number) => -238 - bay * 4 - 1.72;
const STOPS = [
  view([0.4, 1.9, 14], [TOWER[0], 40, TOWER[1]], 0.5, { fov: 38, up: 0.26 }),
  view([3.7, 2.3, -59.6], [TOWER[0], 52, TOWER[1]], 0.02, { fov: 27, up: 0.42 }),
  view([0.2, 1.9, -78], [26, 6, -138], 0.36, { fov: 42 }),
  view([1.2, 1.9, -92], [-9.4, 2.4, -112], -0.42),
  view([-17.4, 1.8, -145.4], [-11.2, 3.4, -157], 0.44, { fov: 46 }),
  view([-15.6, 1.75, -158], [-24.8, 2.7, -171], -0.42),
  view([-19.6, 1.7, -172], [-14.4, 1.3, -184], 0.44),
  view([-17.2, 1.7, -192], [-23.3, 1.6, -204], -0.42),
  view([-19.4, 1.9, -209], [ST, 5.6, -237], 0.38, { fov: 46 }),
  view([-19, 2, -239.6], [ST + 0.6, 3.4, -262], 0.34, { fov: 50 }),
  ...SHOPS.map((q) => view([ST - q.side * 1.5, 1.62, shopZ(q.bay) + 3.3], [ST + q.side * 3.3, 1.62, shopZ(q.bay)], q.side * 0.42, { fov: 44 })),
  view([ST, 2.3, -305], [-2, 5, -342], 0.4, { fov: 44 }),
  view([-14.6, 1.5, -321], [-9, 1.7, -330], 0.44, { fov: 40, up: -0.1 }),
];

const zone = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
/** Hours past midnight in London, right now. */
const londonHour = () => { const p = zone.format(new Date()).split(":").map(Number); return p[0] + p[1] / 60 + p[2] / 3600; };

export async function london(kit: WorldKit): Promise<World> {
  const dusk = { value: 0 }, lit = { value: 0.5 }, street = { value: 0 }, keen = { value: [0, 0, 0, 0] };
  const T = await createSet(kit, "london", {
    stops: STOPS,
    far: 1300,
    sway: 0.18,
    decl: "uniform float uDusk, uLit, uStreet; uniform float uKeen[4];",
    uniforms: { uDusk: dusk, uLit: lit, uStreet: street, uKeen: keen },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 day = mix(mix(vec3(0.80, 0.68, 0.56), vec3(0.44, 0.48, 0.52), smoothstep(0.0, 0.2, y)), vec3(0.17, 0.22, 0.28), smoothstep(0.1, 0.7, y)); day *= mix(vec3(0.62, 0.70, 0.80), vec3(1.12), pow(to, 2.0));
      vec3 night = mix(mix(vec3(0.21, 0.125, 0.09), vec3(0.07, 0.065, 0.10), smoothstep(0.0, 0.22, y)), vec3(0.018, 0.025, 0.055), smoothstep(0.1, 0.6, y));
      vec2 q = d.xz / (y + 0.16) * 0.8 + vec2(uTime * 0.006, 0.0); float n = fbm(q) + 0.45 * fbm(q * 2.7 + 3.0), k = smoothstep(0.42, 0.95, n);
      vec3 c = mix(day * mix(1.25, 0.62, k), night * mix(0.8, 1.7, k), uDusk);
      return c * mix(1.0, 0.92 + 0.16 * n, smoothstep(0.02, 0.1, y)); }`,
    ground: [0.12, 0.11, 0.1],
    dresses: {
      brick: { colour: 0x8a5a42, grain: "{ vec2 b = bricks(vMetre, vec2(0.225, 0.075)); float a = fbm(vMetre * 0.5 + vOwn.xz); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.82, 0.88, 0.80), step(0.55, h2(vOwn.xz + 2.0))) * mix(1.0, 1.18, h2(vOwn.zx)); diffuseColor.rgb *= (0.72 + 0.42 * b.y) * (0.72 + 0.5 * a); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.31, 0.28), 0.5 * b.x); diffuseColor.rgb *= 0.78 + 0.22 * smoothstep(0.0, 4.0, vWorld.y); }" },
      stone: { colour: 0xb9ad99, grain: "{ float a = fbm(vMetre * 0.8), j = joint(vMetre / vec2(1.3, 0.62) + vec2(0.5 * mod(floor(vMetre.y / 0.62), 2.0), 0.0), 0.012); diffuseColor.rgb *= 0.62 + 0.6 * a + 0.08 * n2(vMetre * 14.0); diffuseColor.rgb *= 1.0 - 0.3 * j; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.13, 0.09), smoothstep(0.4, -2.4, vWorld.y) * 0.8); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.41, 0.31), smoothstep(40.0, 44.0, vOwn.x)); }" },
      iron: { colour: 0x1d1c1b, rough: 0.4, shine: 0.8 },
      black: { colour: 0x17171a, rough: 0.28, shine: 0.9 },
      lamp: { colour: 0xfff0d2, glow: "own = vec3(5.2, 3.3, 1.5) * (0.28 + 0.95 * uLit);" },
      white: { colour: 0xe2dccf, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.86 + 0.18 * fbm(vMetre * 1.2);" },
      pane: { colour: 0x11171a, rough: 0.08, shine: 1.5, glow: "{ float r = h2(floor(vWorld.xz * 0.5) + floor(vWorld.y * 0.31) * 3.0); own = mix(vec3(1.0, 0.52, 0.20), vec3(0.95, 0.70, 0.40), r) * step(0.52, r) * uDusk * 0.42 * (0.6 + 0.4 * r); }" },
      bright: { colour: 0x2a2018, rough: 0.1, shine: 0.9, glow: "{ float r = h2(floor(vWorld.xz * 0.5) + floor(vWorld.y * 0.4)), fall = 0.55 + 0.45 * smoothstep(0.0, 1.6, fract(vWorld.y / 3.2) * 3.2); own = mix(vec3(1.35, 0.72, 0.30), vec3(1.15, 0.86, 0.52), r) * (0.45 + 0.55 * r) * fall * (0.22 + 0.62 * uLit) * (0.85 + 0.15 * n2(vMetre * 2.0)); }" },
      wood: { colour: 0x6d4426, rough: 0.5, shine: 0.4, grain: "diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * vec2(4.0, 40.0));" },
      gilt: { colour: 0xc99d4c, rough: 0.3, metal: 0.75, shine: 1 },
      red: { colour: 0xa3231a, rough: 0.28, shine: 0.75 },
      paint: { colour: 0x1f4034, rough: 0.3, shine: 0.7, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.045, 0.10), step(0.6, h2(vOwn.xz + 5.0)));" },
      dark: { colour: 0x0f0e0d },
      glass: { colour: 0x1b2326, rough: 0.05, shine: 1.6 },
      tyre: { colour: 0x141313 },
      chrome: { colour: 0xb7b5b0, rough: 0.15, metal: 1, shine: 1.2 },
      tail: { colour: 0x5a0d08, glow: "own = vec3(2.2, 0.12, 0.05) * uLit;" },
      head: { colour: 0xefe8d8, glow: "own = vec3(3.4, 2.8, 2.0) * uLit;" },
      slate: { colour: 0x3a3f45, rough: 0.35, shine: 0.7, grain: "{ vec2 b = bricks(vMetre, vec2(0.6, 0.35)); diffuseColor.rgb *= (0.75 + 0.4 * b.y) * (1.0 - 0.3 * b.x); }" },
      roofglass: { colour: 0x2a3338, sides: true, rough: 0.2, shine: 0.6, glow: "own = skyIn(vec3(0.2, 0.9, 0.1)) * 0.75;" },
      bark: { colour: 0x6f6350, grain: "{ float p = n2(vMetre * vec2(3.0, 2.0)); diffuseColor.rgb = mix(diffuseColor.rgb * 0.55, vec3(0.52, 0.50, 0.40), smoothstep(0.45, 0.62, p)); }" },
      leaf: { colour: 0x56602f, thin: 0.3, grain: "diffuseColor.rgb *= 0.6 + 0.6 * n2(vMetre * 6.0 + vOwn.xz); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.24, 0.07), 0.55 * smoothstep(0.45, 0.8, n2(vWorld.xz * 0.35)));", move: "transformed += 0.035 * sin(uTime * 1.2 + position.x * 1.7 + position.z) * smoothstep(2.0, 8.0, position.y);" },
      facade: { colour: 0x86796a, flat: true, rough: 0.5, shine: 0.5, grain: "vec3 wd = windows(vMetre, vec2(3.0, 3.6), vec2(1.5, 1.5)); diffuseColor.rgb = mix(diffuseColor.rgb * (0.8 + 0.3 * n2(vMetre * 0.3)), vec3(0.06, 0.07, 0.08), wd.x);", glow: "own = vec3(1.2, 0.68, 0.28) * wd.x * step(0.72, wd.y) * (0.15 + 0.6 * uLit);" },
      face: { colour: 0xf3ead2, sides: true, glow: "own = vec3(1.25, 1.0, 0.62) * (0.75 + 0.4 * uLit);" },
      hand: { colour: 0x0b0a0a },
      good_a: { colour: 0xb4472a, rough: 0.4, shine: 0.5 },
      good_b: { colour: 0x2f6a63, rough: 0.3, shine: 0.7 },
      good_c: { colour: 0xd2a13c, rough: 0.4, shine: 0.5 },
      paper: { colour: 0xece4d2 },
      fur: { colour: 0xc9b08a, grain: "diffuseColor.rgb *= 0.72 + 0.4 * n2(vMetre * vec2(60.0, 14.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.18, 0.09), smoothstep(0.42, 0.62, n2(vWorld.xy * 7.0 + 3.0)) * 0.7);" },
      road: { colour: 0x35322f, flat: true, rough: 0.3, shine: 0.5, mirror: [0.1, 1.6], wet: "uStreet * (0.25 + 0.75 * smoothstep(0.35, 0.7, fbm(vWorld.xz * 0.6)))", grain: "{ vec2 q = vWorld.xz; diffuseColor.rgb *= 0.75 + 0.3 * n2(q * 26.0) + 0.2 * n2(q * 0.6); float far = q.y < -148.0 ? abs(abs(q.x + 18.0) - 3.72) : abs(abs(q.x + 9.5) - 4.2); float w = fwidth(q.x) + 0.004, line = (1.0 - smoothstep(0.035, 0.035 + w, abs(far - 0.1))) + (1.0 - smoothstep(0.035, 0.035 + w, abs(far + 0.1))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.40, 0.10), line * 0.8 * (0.6 + 0.4 * n2(q * 9.0))); }" },
      paving: { colour: 0x7b756b, flat: true, rough: 0.35, shine: 0.45, mirror: [0.09, 1.3], wet: "uStreet * (0.2 + 0.8 * smoothstep(0.4, 0.68, fbm(vWorld.xz * 0.9 + 4.0)))", grain: "{ vec2 q = vWorld.xz / vec2(0.62, 0.92); q.x += 0.5 * mod(floor(q.y), 2.0); diffuseColor.rgb *= 0.7 + 0.32 * h2(floor(q)) + 0.14 * n2(vWorld.xz * 9.0); diffuseColor.rgb *= 1.0 - 0.45 * joint(q, 0.014); diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.4, 0.68, fbm(vWorld.xz * 0.9 + 4.0)); }" },
      marble: { colour: 0xcfc4b0, flat: true, rough: 0.2, shine: 0.6, mirror: [0.14, 0.9], grain: "{ vec2 q = vec2(vWorld.x + vWorld.z, vWorld.x - vWorld.z) / 0.9; float c = mod(floor(q.x) + floor(q.y), 2.0), w = clamp(1.5 - fwidth(q.x) * 2.0, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075, 0.068, 0.065), mix(0.5, c, w)); diffuseColor.rgb *= (0.8 + 0.3 * fbm(vWorld.xz * 3.0)) * (1.0 - 0.4 * joint(q, 0.008)); }" },
      grass: { colour: 0x55632f, flat: true, grain: "diffuseColor.rgb *= 0.55 + 0.4 * n2(vWorld.xz * 24.0) + 0.4 * n2(vWorld.xz * 0.7);" },
    },
    sun: { dir: [0.5, 0.3, -0.8], colour: 0xffd9b0, power: 2, reach: 34 },
    fill: { sky: 0x9fb0c2, ground: 0x4c4138, power: 1.5 },
    lamps: 6,
    mirror: { y: RIVER },
    finish: { bloom: 0.42, knee: 1.2 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(11);
  type Shown = { show: (v: boolean) => void };
  const one = (m: { visible: boolean }): Shown => ({ show: (v) => { m.visible = v; } });
  const bank: Shown[] = [], road: Shown[] = [], shops: Shown[] = [], square: Shown[] = [];
  const facing = { east: 0, north: Math.PI / 2, west: Math.PI, south: -Math.PI / 2 };
  /** Houses in a row, shared out among the three of them. */
  const row = (at: number[][], into: Shown[]) => ["house_a", "house_b", "house_c"].forEach((h, k) => into.push(T.place(h, at.filter((_, i) => (i * 2 + (i >> 2)) % 3 === k))));

  // ---- the embankment ----
  const river = T.water(900, 1500, 453, -400, { deep: [0.045, 0.055, 0.05], chop: 1.1, size: 1.8, flow: [0.1, 0.45], gain: 0.25 });
  bank.push(one(river), T.place("parapet", Array.from({ length: 26 }, (_, i) => [4.3, 0, 40 - (i + 1) * 8, Math.PI])));
  bank.push(one(T.land("paving", -5, 4.4, 60, -132)), one(T.land("road", -14, -5, 60, -148)), one(T.land("paving", -30, -14, 60, -148)));
  row(Array.from({ length: 27 }, (_, i) => [-20, 0, 34 - i * 6, facing.east]), bank);
  const avenue = Array.from({ length: 9 }, (_, i) => [-3.7, 0, 26 - i * 17, rnd() * 6, 0.9 + rnd() * 0.2]);
  bank.push(T.place("plane", avenue), T.place("bench", Array.from({ length: 8 }, (_, i) => [2.9, 0, 14 - i * 17, Math.PI])));
  bank.push(T.place("bridge_arch", Array.from({ length: 9 }, (_, i) => [-56 + i * 28, -3.4, -138, -Math.PI / 2]), true));
  const bus = T.many("bus", 3), cabs = T.many("cab", 4);

  // ---- across the river ----
  const turn = Math.atan2(1.6 - TOWER[0], -52 - TOWER[1]);
  const clock = T.one("clocktower");
  clock.position.set(TOWER[0], RIVER, TOWER[1]);
  clock.rotation.y = turn;
  const hands: { hour: Group; minute: Group }[] = [];
  for (let a = 0; a < 4; a++) {
    const face = new Group();
    face.rotation.y = (a * Math.PI) / 2;
    clock.add(face);
    const on = (g: BoxGeometry, x: number, y: number, z: number, r: number, into: Group) => { const m = T.own(g, "hand", false, into); m.position.set(x, y, z); m.rotation.z = r; };
    for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; on(new BoxGeometry(i % 3 ? 0.14 : 0.24, i % 3 ? 0.5 : 0.8, 0.06), Math.sin(t) * 3.1, 53 + Math.cos(t) * 3.1, 6.84, -t, face); }
    const pair = [new Group(), new Group()].map((g) => { g.position.set(0, 53, 6.9); face.add(g); return g; });
    on(new BoxGeometry(0.5, 2.3, 0.06), 0, 0.8, 0, 0, pair[0]);
    on(new BoxGeometry(0.3, 3.5, 0.06), 0, 1.35, 0.08, 0, pair[1]);
    hands.push({ hour: pair[0], minute: pair[1] });
  }
  bank.push(one(clock));
  const over: number[][] = [], tall: number[][] = [];
  for (let i = 0; i < 26; i++) { const z = 60 - i * 26; if (Math.abs(z - TOWER[1]) > 16) over.push([72 + rnd() * 8, RIVER, z, facing.west + Math.PI / 2, 1, 0.8 + rnd() * 0.7]); over.push([104 + rnd() * 30, RIVER, z - 8, facing.west + Math.PI / 2, 1.1, 1.2 + rnd() * 0.9]); }
  for (let i = 0; i < 16; i++) tall.push([120 + rnd() * 210, RIVER, -200 - i * 22, rnd() * 3, 1, 0.5 + rnd() * 0.9]);
  bank.push(T.place("block_a", over, false), T.place("block_b", tall, false), T.place("shard", [[210, RIVER, -330, 0.4]], false), T.place("domechurch", [[116, RIVER, -262, facing.west + Math.PI / 2 - 0.3]], false));

  // ---- the street ----
  road.push(one(T.land("road", ST - 4, ST + 4, -148, -236)), one(T.land("paving", ST - 9, ST - 4, -148, -240)), one(T.land("paving", ST + 4, ST + 9, -148, -240)));
  road.push(T.place("pub", [[ST + 7, 0, -156, facing.west]]));
  row(Array.from({ length: 15 }, (_, i) => [ST - 7, 0, -153 - i * 6, facing.east]), road);
  row(Array.from({ length: 13 }, (_, i) => [ST + 7, 0, -164.4 - i * 6, facing.west]), road);
  row([[ST - 9.6, 0, -240, facing.south], [ST + 9.6, 0, -240, facing.south], [ST - 15.6, 0, -240, facing.south], [ST + 15.6, 0, -240, facing.south]], road);
  road.push(T.place("kiosk", [[-23.3, 0, -204, 0]]));
  const posts = [[-23, -150], [-13.2, -166], [-23, -178], [-13.2, -194], [-22.8, -207], [-13.2, -222], [-23, -230]];
  road.push(T.place("post", posts.map(([x, z]) => [x, 0, z])));
  road.push(T.place("portal", [[ST, 0, -237.4, Math.PI]]));

  // ---- the arcade ----
  shops.push(T.place("arcade", Array.from({ length: 14 }, (_, i) => [ST, 0, -238 - i * 4])), one(T.land("marble", ST - 5, ST + 5, -238, -295)));
  SHOPS.forEach((q) => shops.push(T.place(q.part, [[ST + q.side * 3.28, 0.7, shopZ(q.bay), q.side > 0 ? Math.PI : 0]])));
  // The other shops keep something in their windows too.
  const rest = Array.from({ length: 28 }, (_, i) => ({ bay: i >> 1, side: i % 2 ? 1 : -1 })).filter((w) => !SHOPS.some((q) => q.bay === w.bay && q.side === w.side));
  ["window_learn", "window_club", "window_pets"].forEach((part, k) => shops.push(T.place(part, rest.filter((_, i) => i % 3 === k).map((w) => [ST + w.side * 3.28, 0.7, shopZ(w.bay), w.side > 0 ? Math.PI : 0]))));

  // ---- the square ----
  square.push(T.place("portal", [[ST, 0, -294.6, 0]]));
  row(Array.from({ length: 5 }, (_, i) => [ST - 9 - i * 6, 0, -292.4, facing.north]).concat(Array.from({ length: 5 }, (_, i) => [ST + 9 + i * 6, 0, -292.4, facing.north])), square);
  row(Array.from({ length: 17 }, (_, i) => [ST - 47 + i * 6, 0, -384, facing.south]), square);
  row(Array.from({ length: 14 }, (_, i) => [ST - 40, 0, -302 - i * 6, facing.east]), square);
  row(Array.from({ length: 14 }, (_, i) => [ST + 40, 0, -302 - i * 6, facing.west]), square);
  square.push(one(T.land("paving", ST - 44, ST + 44, -292, -392)));
  const lawn = [T.land("grass", ST - 28, ST - 2.2, -312, -378), T.land("grass", ST + 2.2, ST + 28, -312, -378)];
  lawn.forEach((g) => { g.position.y = 0.05; square.push(one(g)); });
  square.push(T.place("railing", Array.from({ length: 16 }, (_, i) => [i < 8 ? ST - 26.4 + i * 3 : ST + 2.4 + (i - 8) * 3, 0, -311, -Math.PI / 2])));
  square.push(T.place("plane", [[-32, -320], [-6, -340], [-28, -338], [2, -322], [-34, -356], [-8, -360], [4, -350], [-24, -366]].map(([x, z]) => [x, 0, z, rnd() * 6, 0.85 + rnd() * 0.35])));
  square.push(T.place("bush", Array.from({ length: 26 }, (_, i) => [ST + (i % 2 ? 1 : -1) * (4 + rnd() * 23), 0, -313.4 - rnd() * 2.2 - (i % 5 === 0 ? 40 : 0), rnd() * 6, 0.8 + rnd() * 0.5])));
  square.push(T.place("bench", [[-8.6, 0.05, -330, -Math.PI / 2 - 0.3], [-26, 0.05, -330, -Math.PI / 2]]));
  const lamps = [[-6.4, -331.4], [-20.4, -311.6], [-15.4, -346], [-20.6, -330], [-40, -306], [6, -306], [-20.6, -362]];
  square.push(T.place("post", lamps.map(([x, z]) => [x, 0, z])));
  const dog = T.one("dog");
  square.push(one(dog));

  /** Every lamp there is; the six nearest are the ones that light anything. */
  const all: [number, number, number, number][] = [
    ...Array.from({ length: 26 }, (_, i): [number, number, number, number] => [4.1, 4.9, 32 - i * 8 + 0.5, 1]).filter((_, i) => i % 2 === 0),
    ...[...posts, ...lamps].map(([x, z]): [number, number, number, number] => [x, 5, z, 1.25]),
    ...Array.from({ length: 7 }, (_, i): [number, number, number, number] => [ST, 4.7, -240 - i * 8, 0.8]),
    ...SHOPS.map((q): [number, number, number, number] => [ST + q.side * 2.95, 3.0, shopZ(q.bay), 0.7]),
  ];
  const near = all.map((q) => ({ q, d: 0 }));

  const birds = T.flock({ count: 30, at: [20, 12, -60], round: 20, size: 0.42, speed: 1.3, colour: [0.42, 0.42, 0.46] });
  const drops = T.rain(kit.tier === 2 ? 2600 : 900, [26, 13, 26], [0.34, 0.38, 0.42], 0.1);

  let now = 0, fright = 0, hop = 0;
  const things: Thing[] = [
    { at: new Vector3(TOWER[0], 50, TOWER[1]), r: 13, hover: 0, on: () => now < 2.4, act: () => { fright = 1; } },
    ...SHOPS.map((q): Thing => ({ at: new Vector3(ST + q.side * 3.3, 1.7, shopZ(q.bay)), r: 1.4, hover: 0, on: () => now > 9 && now < 13.6 })),
    { at: new Vector3(-11, 0.4, -326.6), r: 0.6, hover: 0, on: () => now > 13.8, act: () => { hop = 1; } },
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, clock: [0.95, 1.05], points: 2, "point-0": [2.95, 3.05], "point-1": [3.95, 4.05], "point-2": [4.95, 5.05], "point-3": [5.95, 6.05], "point-4": [6.95, 7.05], "point-5": [7.95, 8.05], work: 9, "work-0": [9.95, 10.05], "work-1": [10.95, 11.05], "work-2": [11.95, 12.05], "work-3": [12.95, 13.05], clients: [13.95, 14.05], questions: [14.15, 14.3], close: 15 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const late = smooth(5, 10.5, now), indoors = during(8.6, 9.1, 13.3, 13.8, now), wet = smooth(3.5, 4.3, now);
      dusk.value = late;
      lit.value = mix(0.42, 1, late);
      street.value = wet;
      T.mirror?.level(now < 3.5 ? RIVER : 0);
      air.sun.value.set(0.55, 0.36, -0.75).normalize();
      const m = T.ride(f, { side: 0.95, foot: 0.95, near: mix(3, 1.4, indoors), far: mix(14, 4, indoors), colour: [0.034, 0.028, 0.028], left: [0.36, 0.66], right: [0.36, 0.66], low: [0.42, 0.68] });
      const s = m.s, t = m.time;
      sun.color.setRGB(1, 0.86, 0.72);
      sun.intensity = mix(1.7, 0.1, late) * (1 - indoors);
      sun.castShadow = s < 7;
      fill.intensity = mix(mix(1.55, 0.55, late), 0.75, indoors);
      fill.color.setRGB(...(alongRGB([[0.62, 0.69, 0.78], [0.42, 0.46, 0.72], [0.95, 0.76, 0.56]], Math.min(late, 1) * (1 - indoors) + indoors * 2)));
      air.body.value.set(mix(mix(0.0024, 0.0065, during(3.2, 4.4, 8, 9, s)), 0.004, late), 0.02, RIVER, 16);
      air.colour.value.setRGB(...(alongRGB([[0.50, 0.50, 0.51], [0.105, 0.085, 0.10]], late)));
      air.glow.value.setRGB(...(alongRGB([[0.88, 0.74, 0.60], [0.24, 0.14, 0.09]], late)));
      look.exposure = 1;
      look.contrast = 0.36;
      look.saturation = 1.08;
      look.vignette = 0.22;
      look.veilColour.setRGB(0.045, 0.036, 0.034);
      drops.gain.value = (0.55 + 0.6 * wet) * (1 - smooth(8.4, 8.9, s));
      drops.mesh.visible = drops.gain.value > 0.01;

      const h = londonHour();
      hands.forEach((q) => { q.hour.rotation.z = -(h / 12) * Math.PI * 2; q.minute.rotation.z = -h * Math.PI * 2; });
      if (!f.probe) { fright = Math.max(0, fright - m.dt * 0.2); hop = Math.max(0, hop - m.dt * 1.1); }
      birds.startle.value = Math.sin(fright * Math.PI) * 1.3;
      birds.mesh.visible = s < 3.6 || s > 13.7;
      birds.at.set(s > 9 ? -6 : 22, s > 9 ? 15 : 13, s > 9 ? -345 : -60 - 40 * smooth(0, 2, s));
      keen.value.forEach((_, i) => { keen.value[i] = things[i + 1].hover; });

      bank.forEach((q) => q.show(s < 4.9));
      road.forEach((q) => q.show(s > 2.6 && s < 9.05));
      shops.forEach((q) => q.show(s > 7 && s < 14.2));
      square.forEach((q) => q.show(s > 8.8));
      // Traffic keeps to the left, and never drives through whoever is watching.
      const run = (v: number, a: number, b: number) => a - ((((v % 1) + 1) % 1) * (a - b));
      bus.put(0, -11.6, 0, s > 2.4 ? mix(-60, -113, smooth(2.2, 3, s)) - 0.4 * Math.sin(t * 0.2) : run(t * 0.012, 60, -130), 0);
      bus.put(1, -7.4, 0, run(-t * 0.014 + 0.3, 60, -150), Math.PI);
      bus.put(2, -7.4, 0, run(-t * 0.014 + 0.82, 60, -150), Math.PI);
      bus.show(s < 3.75);
      cabs.put(0, ST + 2.9, 0, -184.4, Math.PI);
      cabs.put(1, ST - 2.9, 0, -224, 0);
      cabs.put(2, -11.6, 0, run(t * 0.02 + 0.5, 60, -120), 0);
      cabs.put(3, ST + 2.9, 0, -230, Math.PI);
      cabs.show(s < 9.05);
      dog.position.set(-11, 0.05 + 0.22 * Math.abs(Math.sin(hop * Math.PI * 2)) * hop, -326.6);
      dog.rotation.set(0, Math.PI - 0.55 + 0.22 * Math.sin(t * 0.5) + hop * Math.sin(hop * 9) * 0.5, 0);
      dog.scale.setScalar(1.15);

      const cx = m.eye.x * 0.55 + m.aim.x * 0.45, cz = m.eye.z - 7;
      for (const n of near) n.d = Math.hypot(n.q[0] - cx, n.q[2] - cz);
      near.sort((a, b) => a.d - b.d);
      for (let i = 0; i < 6; i++) { const n = near[i], g = n.q[3] * lit.value * (1 - smooth(16, 27, n.d)) * (n.q[1] < 4 ? 1 + 0.6 * Math.max(...keen.value) : 1); T.lamp(i, n.q[0], n.q[1], n.q[2], 3.1 * g, 1.95 * g, 0.92 * g, n.q[1] < 4 ? 0.5 : 0.09); }
      if (f.probe) return;
      if (s < 4.9 || wet > 0) T.reflect();
    },
    dispose: T.dispose,
  };
}
