/**
 * "The American innovation highway" (/ai-development-company-usa).
 *
 * One road, one night. It leaves the desert at sundown behind a pickup, passes a
 * diner that lights up and a filling station, crosses a long bridge, and comes
 * into a city whose windows go out one by one as the morning arrives.
 *
 * Metres; the road runs along -z at x = 0. Desert to z = -230, water to -450,
 * city beyond. Stops: 0 arrival, 1 clock, 2 points, 3 to 6 the four answers,
 * 7 work, 8 to 11 the products, 12 questions, 13 close. Parts: tools/worlds/highway.py.
 */
import { CatmullRomCurve3, Matrix4, TubeGeometry, Vector3 } from "three";
import { FACADE_GLSL } from "../facade";
import type { Thing, World, WorldKit } from "../runtime";
import { alongRGB, clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const STOPS = [
  view([-1.4, 1.75, 6], [0.6, 2.6, -60], 0.42, { fov: 40 }),
  view([-6, 5.4, -34], [15, 7.6, -74], 0.5, { up: 0.2 }),
  view([5.2, 2.2, -72], [-12, 4.4, -118], 0.42),
  view([5.5, 2.1, -97], [-11.5, 3.4, -117], -0.42),
  view([-4.6, 1.9, -137], [12, 3.4, -158], 0.4),
  view([-3.6, 3.2, -205], [0, 17, -286], -0.36, { fov: 46 }),
  view([3.4, 2.3, -262], [0, 22, -330], 0.36, { fov: 50 }),
  view([-66, 16, -300], [16, 30, -480], 0.4, { fov: 40 }),
  view([-150, 26, -330], [30, 56, -600], 0.42, { fov: 40 }),
  view([92, 9, -372], [-10, 54, -580], -0.42, { fov: 44 }),
  view([0, 58, -452], [6, 26, -640], 0.36, { fov: 52 }),
  view([-205, 62, -436], [-10, 62, -640], -0.42, { fov: 40 }),
  view([150, 84, -400], [-10, 62, -640], 0.44, { fov: 38 }),
  view([-130, 30, -330], [70, 46, -560], 0.34, { fov: 40 }),
];
/** Ridge lines and mesas either side of the road; nothing on the road itself. */
const h1 = (n: number) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p: number, q: number) => h1(p + q * 57.3); return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
const MESAS = [[70, -330, 34, 40], [-120, -300, 52, 52], [150, -210, 44, 34], [-190, -160, 60, 46], [210, -330, 70, 60], [-70, -420, 30, 30], [-260, -330, 60, 70]];
const desert = (x: number, z: number) => {
  const off = Math.max(0, Math.abs(x) - 9), low = smooth(0, 26, off);
  let h = low * (vn(x * 0.05, z * 0.05) * 1.5 + vn(x * 0.21, z * 0.21) * 0.35 + off * 0.006) - 0.05;
  for (const [mx, mz, r, t] of MESAS) { const d = Math.hypot(x - mx, (z - mz) * 1.15) + (vn(x * 0.06 + 9, z * 0.06) - 0.5) * 22; h += t * (0.36 * smooth(r * 1.9, r * 0.95, d) + 0.64 * smooth(r * 0.98, r * 0.86, d)); }
  return h;
};
const shore = (x: number, z: number) => desert(x, z + 0) * smooth(-262, -232, z) - 14 * smooth(-228, -262, z);

export async function highway(kit: WorldKit): Promise<World> {
  const day = { value: 0 }, neon = { value: 0 }, wake = { value: 1 };
  const T = await createSet(kit, "highway", {
    stops: STOPS,
    far: 1500,
    sway: 0.3,
    decl: `uniform float uDay, uNeon, uWake; ${FACADE_GLSL}
      /** The streets between the blocks: how far to the middle of the nearest one each way. */
      vec2 streets(vec2 p) { return vec2(abs(mod(abs(p.x) + 18.0, 40.0) - 20.0), abs(mod(-p.y - 489.0, 42.0) - 21.0)); }`,
    uniforms: { uDay: day, uNeon: neon, uWake: wake },
    // uDay: 0 sundown, 1 night, 2 morning.
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), n = smoothstep(0.0, 1.0, uDay) * smoothstep(2.0, 1.15, uDay), m = smoothstep(1.25, 2.0, uDay);
      vec3 dusk = mix(mix(vec3(1.35, 0.46, 0.13), vec3(0.62, 0.23, 0.22), smoothstep(0.0, 0.16, y)), vec3(0.075, 0.09, 0.20), smoothstep(0.08, 0.62, y)); dusk = mix(dusk * vec3(0.55, 0.6, 0.85), dusk * 1.15, to);
      vec3 night = mix(vec3(0.060, 0.058, 0.085), vec3(0.010, 0.015, 0.036), smoothstep(0.0, 0.4, y)) + vec3(0.20, 0.10, 0.05) * exp(-y * 9.0) * smoothstep(0.2, 1.0, -d.z) * 0.7;
      vec3 dawn = mix(mix(vec3(1.18, 0.74, 0.44), vec3(0.82, 0.66, 0.60), smoothstep(0.0, 0.2, y)), vec3(0.30, 0.46, 0.66), smoothstep(0.08, 0.7, y)); dawn = mix(dawn * vec3(0.72, 0.8, 0.95), dawn * 1.1, to);
      vec3 c = mix(mix(dusk, night, n), dawn, m);
      float k = clouds(d, 0.46, uTime * 0.002); c = mix(c, mix(mix(vec3(1.0, 0.36, 0.16), vec3(0.03, 0.032, 0.05), n), vec3(1.25, 0.88, 0.66), m) * (0.55 + 0.6 * to), k * 0.62 * smoothstep(0.02, 0.12, y));
      c += stars(d) * (n + 0.25 * (1.0 - m) * (1.0 - n) * smoothstep(0.3, 0.8, y)) * (1.0 - k) * smoothstep(0.04, 0.3, y);
      float s = max(dot(d, uToSun), 0.0); c += vec3(1.0, 0.5, 0.2) * (pow(s, 90.0) * 0.8 + pow(s, 1400.0) * 9.0) * (1.0 - n);
      return c; }`,
    ground: [0.12, 0.08, 0.06],
    dresses: {
      asphalt: { colour: 0x2a2726, rough: 0.8, grain: "{ float x = abs(vWorld.x); float g = n2(vWorld.xz * 22.0), wear = n2(vWorld.xz * vec2(0.9, 0.06)); diffuseColor.rgb *= 0.72 + 0.4 * g; diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.9, 0.2, abs(x - 2.1)) * wear; float w = fwidth(vWorld.x) + 0.01; float edge = smoothstep(0.07 + w, 0.07, abs(x - 4.25)); float mid = smoothstep(0.065 + w, 0.065, abs(x - 0.13)) * (vWorld.x > 0.0 ? 1.0 : step(fract(vWorld.z / 9.0), 0.36)); vec3 paint = mix(vec3(0.62, 0.60, 0.55), vec3(0.72, 0.40, 0.06), step(x, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, paint, max(edge, mid) * (0.6 + 0.4 * n2(vWorld.xz * 6.0))); }", flat: true },
      sand: { colour: 0x9a6240, flat: true, grain: "{ float s = clamp(1.0 - normalize(vNormal).y, 0.0, 1.0); vec3 q = vWorld; float hgt = q.y + 1.6 * n2(q.xz * 0.09) + 0.5 * n2(q.xz * 0.6); float band = n2(vec2(hgt * 0.55, 2.0)) * 0.6 + n2(vec2(hgt * 1.7, 7.0)) * 0.4; vec3 rock = mix(vec3(0.30, 0.10, 0.055), vec3(0.56, 0.28, 0.16), band); float up = smoothstep(3.0, 9.0, q.y); diffuseColor.rgb = mix(diffuseColor.rgb * (0.72 + 0.45 * n2(q.xz * 0.7) * (0.6 + 0.6 * n2(q.xz * 7.0))), rock * (0.75 + 0.4 * n2(vec2(q.x + q.z, 0.0) * 0.6)), up); if (q.z < -462.0) { vec2 st = streets(q.xz); float road = smoothstep(6.2, 5.8, min(st.x, st.y)); vec2 c = q.xz; float line = step(min(st.x, st.y), 0.14) * step(0.5, fract((st.x < st.y ? c.y : c.x) / 7.0)); diffuseColor.rgb = mix(vec3(0.17, 0.155, 0.14) * (0.8 + 0.3 * n2(c * 0.6)), mix(vec3(0.05, 0.048, 0.047), vec3(0.5, 0.42, 0.25), line), road); } }", glow: "{ if (vWorld.z < -462.0) { vec2 p = vWorld.xz, st = streets(p); float up = step(st.x, st.y), a = up > 0.5 ? p.y : p.x, side = min(st.x, st.y), eve = smoothstep(0.15, 0.8, uDay) * uWake; float post = abs(fract(a / 15.0) - 0.5) * 15.0; own = diffuseColor.rgb * vec3(5.2, 2.4, 0.85) * exp(-(post * post + (side - 5.0) * (side - 5.0)) * 0.035) * eve; float lane = floor(a / 17.0 - uTime * 0.6), at = fract(a / 17.0 - uTime * 0.6), back = floor(a / 17.0 + uTime * 0.5), at2 = fract(a / 17.0 + uTime * 0.5); own += (vec3(3.0, 2.3, 1.5) * step(0.45, h1(lane + floor(p.x * 0.02) * up)) * smoothstep(0.045, 0.01, abs(at - 0.5)) * smoothstep(0.9, 0.4, abs(side - 1.7)) + vec3(2.6, 0.16, 0.05) * step(0.45, h1(back + 9.0)) * smoothstep(0.04, 0.01, abs(at2 - 0.5)) * smoothstep(0.8, 0.4, abs(side - 3.6))) * eve; } }" },
      paint: { colour: 0xa8381c, rough: 0.35, shine: 1.1 },
      glass: { colour: 0x0b0f12, rough: 0.1, shine: 1.5 },
      dark: { colour: 0x0c0b0a },
      chrome: { colour: 0xaeb2b4, rough: 0.2, metal: 0.8, shine: 1 },
      tyre: { colour: 0x141312 },
      tail: { colour: 0x4a0804, glow: "own = vec3(3.6, 0.22, 0.06);" },
      head: { colour: 0xfff2d8, glow: "own = vec3(5.0, 4.0, 2.7) * (0.3 + uNeon);" },
      wood: { colour: 0x4d3a2b, grain: "diffuseColor.rgb *= 0.7 + 0.5 * n2(vMetre * vec2(60.0, 2.0));" },
      wire: { colour: 0x0a0909 },
      steel: { colour: 0x7a4a3a, rough: 0.5, shine: 0.5, grain: "diffuseColor.rgb = mix(vec3(0.42, 0.40, 0.38), vec3(0.36, 0.085, 0.045), step(vWorld.z, -225.0)) * (0.84 + 0.25 * n2(vWorld.xy * 2.0 + vWorld.z));" },
      cactus: { colour: 0x47552c, sides: true, grain: "diffuseColor.rgb *= 0.62 + 0.55 * abs(cos(vMetre.x * 81.7)) * step(0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.30, 0.15), 0.4 * h2(vOwn.xz));" },
      stone: { colour: 0x7d4c33, grain: "diffuseColor.rgb *= 0.65 + 0.6 * n2(vMetre * 5.0 + vOwn.xz) * (0.6 + 0.7 * n2(vMetre * 19.0));" },
      enamel: { colour: 0xd8cdb8, rough: 0.35, shine: 0.9 },
      red: { colour: 0x9c2414, rough: 0.35, shine: 1 },
      window: { colour: 0x16130f, rough: 0.15, shine: 1.2, glow: "own = vec3(1.9, 1.05, 0.42) * (0.55 + 0.45 * n2(vMetre * vec2(0.9, 2.2))) * smoothstep(0.0, 0.5, uNeon) * (0.75 + 0.25 * smoothstep(2.4, 1.4, vWorld.y));" },
      neon: { colour: 0x35100a, glow: "own = vec3(5.5, 0.95, 0.35) * uNeon * (0.94 + 0.06 * sin(uTime * 47.0 + vWorld.z));" },
      bulb: { colour: 0xd9c49a, glow: "own = vec3(5.4, 3.3, 1.35) * uNeon * (0.35 + 0.65 * step(0.45, fract((vWorld.z + vWorld.y) * 0.32 - uTime * 0.7)));" },
      concrete: { colour: 0x8a8378, flat: true, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vWorld.xz * 2.0) * (0.7 + 0.5 * n2(vWorld.xz * 14.0));" },
      cable: { colour: 0x6b1c10 },
      tower: {
        colour: 0x6f675c, rough: 0.6, flat: true,
        grain: "vec4 wd; float gl; diffuseColor.rgb = facade(vMetre, vOwn.xz, wd, gl);",
        // The rooms, the shops at the pavement, the glow of the street on the lowest storeys, and the sky in the glass.
        glow: "{ float up = vWorld.y + 7.4, shop = smoothstep(4.6, 3.9, vMetre.y) * smoothstep(0.4, 0.8, vMetre.y), bay = floor(vMetre.x / 5.0), eve = smoothstep(0.15, 0.8, uDay), kind = h1(bay * 7.0 + vOwn.x); own = indoors(wd, vMetre, vOwn.xz, 0.05 + 0.17 * uWake) * eve; own = mix(own, mix(vec3(1.7, 0.92, 0.38), vec3(1.0, 0.95, 0.80), step(0.6, kind)) * step(0.25, kind) * (0.35 + 0.5 * h1(bay + vOwn.z)) * smoothstep(0.5, 0.42, abs(fract(vMetre.x / 5.0) - 0.5)) * uWake * eve, shop); own += diffuseColor.rgb * vec3(1.5, 0.78, 0.34) * exp(-up * 0.10) * uWake * eve * 1.1; own += diffuseColor.rgb * vec3(2.6, 1.6, 0.85) * step(104.0, vMetre.y) * exp(-mod(vMetre.y - 104.0, 14.0) * 0.12) * eve * (0.3 + 0.7 * uWake); own += skyIn(d) * wd.x * (0.05 + 0.75 * f + 0.22 * gl * smoothstep(0.9, 2.0, uDay)); }",
      },
      crown: { colour: 0x4c463f, flat: true },
      tank: { colour: 0x8d8375, rough: 0.6, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.13, 0.06), smoothstep(0.25, 0.27, abs(fract(vWorld.y * 0.0) - 0.5) - 0.24) * 0.0); diffuseColor.rgb *= 0.75 + 0.35 * n2(vec2(vMetre.x * 2.0, vMetre.y * 0.3));" },
    },
    sun: { dir: [0.16, 0.055, -1], colour: 0xffb27a, power: 4.2, reach: 34 },
    fill: { sky: 0x8a7fa0, ground: 0x6a3f28, power: 1.0 },
    lamps: 6,
    mirror: { y: -11 },
    finish: { bloom: 0.42, knee: 1.15 },
  });
  const { scene, air, look, sun, fill } = T;
  const rnd = seeded(12);
  /** What is behind you, or not yet in sight, is not drawn. */
  const early: { show: (v: boolean) => void }[] = [], bridge: { show: (v: boolean) => void }[] = [];

  // ---- the road and the land ----
  T.land("asphalt", -5, 5, 60, -232, () => 0.02, 1, 60);
  T.land("sand", -340, 340, 90, -300, shore, 150, 90);
  T.land("sand", -900, 900, -452, -1100, () => -7.5, 1, 1);
  bridge.push(T.place("deck", Array.from({ length: 19 }, (_, i) => [0, 0, -228 - i * 12])));
  T.land("asphalt", -5.4, 5.4, -226, -760, () => 0.03, 1, 60);
  T.place("pylon", [[0, 0, -286], [0, 0, -400]]);
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 46 }, (_, i) => { const z = -226 - (i / 45) * 234, m = (z + 343) / 57, side = Math.abs(z + 343) <= 57 ? 3 + 35.5 * m * m : 38.5 * Math.pow(clamp(1 - (Math.abs(z + 343) - 57) / 60), 1.35) + 0.5; return new Vector3(s * 7.2, side, z); });
    T.own(new TubeGeometry(new CatmullRomCurve3(pts), 120, 0.2, 6), "cable");
  }
  const hangers = T.many("hanger", 74, false), up = new Matrix4();
  for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, z = -232 - (i >> 1) * 6, m = (z + 343) / 57, y = Math.abs(m) <= 1 ? 3 + 35.5 * m * m : 38.5 * Math.pow(clamp(1 - (Math.abs(z + 343) - 57) / 60), 1.35); hangers.set(i, up.makeScale(1, Math.max(0.1, y), 1).setPosition(s * 7.2, 0, z)); }
  T.water(2400, 700, 0, -480, { deep: [0.012, 0.026, 0.036], chop: 1.1, size: 3.2 });

  // ---- along the way ----
  const poles = Array.from({ length: 9 }, (_, i) => [-13.5, -0.05, 30 - i * 36]);
  early.push(T.place("pole", poles));
  early.push(T.place("span", poles, false));
  const around = (n: number, near: number, far: number, z0: number, z1: number, k: () => number) => Array.from({ length: n }, () => { const side = rnd() < 0.5 ? -1 : 1, x = side * mix(near, far, Math.pow(rnd(), 1.5)), z = mix(z0, z1, rnd()), clear = z < -92 && z > -178 && Math.abs(x) < 32; return [clear ? x + side * 30 : x, 0, z, rnd() * 6.3, k()]; }).map((q) => [q[0], desert(q[0], q[2]) - 0.05, ...q.slice(2)]);
  early.push(T.place("saguaro", around(34, 10, 95, 12, -225, () => 0.7 + rnd() * 0.5)));
  early.push(T.place("bush", around(320, 6.3, 80, 20, -228, () => 0.7 + rnd() * 1.3), kit.tier === 2));
  early.push(T.place("rock", around(110, 7, 90, 20, -228, () => 0.15 + Math.pow(rnd(), 3) * 1.6)));
  early.push(T.place("pump", [[15, desert(15, -74), -74, 0.5]]));
  const fan = T.one("fan");
  fan.position.set(15 - Math.sin(0.5) * 0.24, desert(15, -74) + 9.16, -74 - Math.cos(0.5) * 0.24);
  fan.rotation.order = "YXZ";
  early.push(T.place("diner", [[-12.5, 0, -118]]));
  early.push(T.place("sign", [[-6.9, 0, -104.5, -0.25]]));
  early.push(T.place("forecourt", [[11.5, 0, -158]]));
  early.push(T.place("watertower", [[33, 0, -196, 0.3]]));
  T.land("concrete", -18, -5, -104, -132, () => 0.0);
  T.land("concrete", 5, 19, -145, -171, () => 0.0);

  // ---- the city ----
  const kinds = ["tower_a", "tower_b", "tower_c", "tower_d"], lots: number[][][] = [[], [], [], []];
  for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) {
    const x = (i - 6) * 40 + (rnd() - 0.5) * 6 + (i >= 6 ? 22 : -22) - 0, z = -486 - j * 42 - rnd() * 6, mid = Math.exp(-((x * x) / 16000 + ((z + 620) * (z + 620)) / 14000)), r = rnd();
    const k = mid > 0.5 ? (r < 0.3 ? 0 : r < 0.65 ? 1 : 2) : mid > 0.18 ? (r < 0.4 ? 1 : r < 0.7 ? 2 : 3) : 3;
    const turn = rnd() < 0.5 ? 0 : Math.PI / 2, tall = rnd(), wide = rnd();
    // A few towers stand well above the rest and most keep low, so the skyline has peaks and gaps.
    lots[k].push([x, -7.4, z, turn, 0.78 + 0.3 * wide, (0.42 + 0.62 * mid + (tall > 0.8 ? 0.42 : tall * 0.3)) * (k === 3 ? 0.6 + 1.2 * wide : 1)]);
  }
  // Nearest first, so what stands behind is not drawn twice.
  kinds.forEach((k, i) => T.place(k, lots[i].sort((a, b) => b[2] - a[2]), false));

  // ---- the pickup, and the others out tonight ----
  const truck = T.one("pickup");
  const others = T.many("pickup", 16, false);
  const wasAt = new Vector3();
  let speed = 0, neonOn = 1, spin = 0;
  const dust = T.motes({ count: kit.tier === 2 ? 700 : 260, box: [30, 12, 30], size: 0.012, colour: [1, 0.6, 0.32], drift: [0.5, 0.05, 0.3], gain: 0.5 });
  const signThing: Thing = { at: new Vector3(-6.9, 7, -104.5), r: 3, hover: 0, on: () => now > 1.8 && now < 4.4, act: () => (neonOn = neonOn > 0.5 ? 0 : 1) };
  const fanThing: Thing = { at: fan.position, r: 1.8, hover: 0, on: () => now < 2.4, act: () => (speed = 9) };
  const truckThing: Thing = { at: truck.position, r: 2, hover: 0, act: () => (flash = 1) };
  const cityThing: Thing = { at: new Vector3(0, 60, -600), r: 60, hover: 0, on: () => now > 7.2, act: () => (surge = 1) };
  let now = 0, flash = 0, surge = 0;
  // Where the pickup is at each stop: ahead of you on the road, parked, across the bridge, home.
  const ROUTE: V3[] = [[2.2, 0.04, -9], [2.2, 0.04, -60], [2.2, 0.04, -100], [-6.9, 0.04, -113], [2.2, 0.04, -168], [2.2, 0.06, -232], [2.2, 0.06, -284], [2.2, 0.06, -380], [2.2, 0.06, -440], [2.2, 0.06, -500], [2.2, 0.06, -560], [2.2, 0.06, -600], [2.2, 0.06, -620], [2.2, 0.06, -640]];
  const route = new CatmullRomCurve3(ROUTE.map((p) => new Vector3(...p)), false, "centripetal"), dir = new Vector3();

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things: [signThing, fanThing, truckThing, cityThing],
    keys: { arrival: 0, clock: [0.96, 1.04], points: 2, "point-0": [2.95, 3.05], "point-1": [3.95, 4.05], "point-2": [4.95, 5.05], "point-3": [5.95, 6.05], work: 7, "work-0": [7.95, 8.05], "work-1": [8.95, 9.05], "work-2": [9.95, 10.05], "work-3": [10.95, 11.05], clients: [11.4, 11.62], questions: [11.8, 12.2], close: 13 },
    frame(f) {
      const s0 = clamp(f.at, 0, T.last);
      now = s0;
      const d = s0 < 3 ? mix(0, 1, smooth(0.4, 3.4, s0)) : s0 < 9.4 ? 1 : 1 + smooth(9.4, 12.4, s0);
      day.value = d;
      const night = smooth(0, 1, d) * smooth(2, 1.15, d), dawn = smooth(1.25, 2, d);
      air.sun.value.set(mix(0.16, 0.9, dawn), mix(mix(0.055, 0.3, night), 0.2, dawn), mix(-1, -0.55, dawn)).normalize();
      const m = T.ride(f);
      const s = m.s;

      sun.color.setRGB(mix(1, 1, dawn), mix(mix(0.5, 0.62, night), 0.76, dawn), mix(mix(0.24, 0.9, night), 0.55, dawn));
      sun.intensity = mix(mix(4.6, 0.5, night), 3.6, dawn);
      fill.intensity = mix(mix(1.3, 0.62, night), 1.9, dawn);
      fill.color.setRGB(mix(mix(0.62, 0.36, night), 0.72, dawn), mix(mix(0.42, 0.42, night), 0.74, dawn), mix(mix(0.52, 0.7, night), 0.84, dawn));
      air.body.value.set(mix(mix(0.0042, 0.0011, night), 0.0019, dawn), 0.02, 0, 12);
      air.colour.value.setRGB(...(alongRGB([[0.42, 0.17, 0.14], [0.04, 0.038, 0.056], [0.80, 0.62, 0.50]], d)));
      air.glow.value.setRGB(...(alongRGB([[1.2, 0.46, 0.16], [0.10, 0.07, 0.07], [1.15, 0.78, 0.5]], d)));
      look.exposure = 1.02;
      look.contrast = 0.4;
      look.saturation = 1.06;
      look.vignette = 0.14 * (1 - dawn);

      if (!f.probe) {
        speed += ((0.9 + fanThing.hover * 2) - speed) * Math.min(1, m.dt * 0.6);
        spin += speed * m.dt;
        flash = Math.max(0, flash - m.dt * 0.9);
        surge = Math.max(0, surge - m.dt * 0.35);
      }
      fan.rotation.set(0, 0.5, 0);
      fan.rotateZ(spin);
      const lit = smooth(1.2, 2.2, s) * mix(1, neonOn, 1) * (1 + signThing.hover * 0.25);
      neon.value = lit * (lit > 0 && lit < 0.9 ? 0.6 + 0.4 * Math.sign(Math.sin(m.time * 31) + 0.4) : 1);
      wake.value = mix(1, 0.22, smooth(10.2, 13, s)) + surge * 0.8;

      route.getPoint(s / T.last, wasAt);
      route.getTangent(s / T.last, dir);
      const parked = during(2.75, 3, 3.02, 3.25, s);
      truck.position.copy(wasAt);
      truck.rotation.y = Math.atan2(-dir.x, -dir.z) * (1 - parked) + parked * 0.12;
      truck.rotation.z = Math.sin(m.time * 9) * 0.002;
      for (let i = 0; i < 16; i++) { const way = i % 2 ? 1 : -1, z = -((((i * 83 + m.time * (way > 0 ? 16 : 19)) % 560) + 560) % 560) - 225; others.put(i, way * 2.2, 0.06, way > 0 ? z : -1010 - z, way > 0 ? 0 : Math.PI); }
      others.show(s > 3.6);
      early.forEach((q) => q.show(s < 6.6));
      fan.visible = s < 5;
      bridge.forEach((q) => q.show(s > 2.4));
      sun.castShadow = s < 7.4;

      const e = 1 + flash * 2;
      T.lamp(0, truck.position.x, 0.9, truck.position.z - 5, 2.6 * e * (0.3 + night), 2.0 * e * (0.3 + night), 1.3 * e * (0.3 + night), 0.05);
      T.lamp(1, truck.position.x, 0.8, truck.position.z + 3.2, 1.7 * e, 0.14, 0.04, 0.35);
      const near = s < 3.6 ? 0 : 1, gas = smooth(3.2, 3.8, s);
      T.lamp(2, -9.1, 1.9, -117, 3.4 * neon.value, 1.9 * neon.value, 0.75 * neon.value, 0.045);
      T.lamp(3, -6.9, 6.2, -104.5, 3.2 * neon.value, 0.75 * neon.value, 0.3 * neon.value, 0.03);
      T.lamp(4, 11.5, 4.1, -158, 4.4 * neon.value, 3.0 * neon.value, 1.6 * neon.value, 0.03);
      T.lamp(5, 0, 12, -286, near * gas * 2.4 * night, near * gas * 1.2 * night, near * gas * 0.5 * night, 0.006);
      dust.gain.value = 0.5 * (1 - smooth(3, 5, s));
      if (f.probe) return;
      if (s > 3.7 && s < 10.4) T.reflect();
    },
    dispose: T.dispose,
  };
}
