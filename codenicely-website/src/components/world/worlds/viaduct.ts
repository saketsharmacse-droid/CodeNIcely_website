/**
 * "The bridge of connections" (/clients).
 *
 * A viaduct is being built across a valley full of mist, one pier for each client
 * the page names, in the page's own order. The work goes on just ahead of the
 * reader: footings, courses, the timber an arch is laid on, its stones, the wall
 * and the road, the lamps. While a group of clients is read, the lamps on its
 * piers are lit. Past the last pier one more footing is staked out, with a lantern
 * on it, and nothing on it yet.
 *
 * Metres. The road is y = 0 and bends on a radius of 430; piers stand every 14.
 * Parts: tools/worlds/viaduct.py.
 */
import { Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";
import { AIR_GLSL, airUniforms } from "../air";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type V3, view } from "../set";

const PIERS = 27, SPAN = 14, BEND = 430, MID = 182, TOPS = -8.1;
/** A place along the bridge, to one side of it. */
const at = (u: number, side = 0, y = 0): V3 => { const a = (u - MID) / BEND; return [Math.sin(a) * (BEND - side), y, BEND - Math.cos(a) * (BEND - side)]; };
const p = (n: number) => n * SPAN;
const S = [
  { at: view(at(p(7.2), 50, -9), at(p(1.8), 0, -6.5), 0.32, { fov: 44, tall: { eye: at(p(6), 66, -4), at: at(p(1.6), 0, -7), fov: 46 } }), b: 2.4, day: 0 }, // arrival
  { at: view(at(p(5.4), 38, -14), at(p(1.8), 0, -8), 0.3, { fov: 44, tall: { eye: at(p(5.4), 60, 0), at: at(p(2), 0, -7), fov: 48 } }), b: 3.6, day: 0.1 }, // who trusted us
  { at: view(at(p(4.2), 27, 7), at(p(1.4), 0, -5), 0.34, { fov: 46, tall: { eye: at(p(4), 42, 8), at: at(p(1.4), 0, -4), fov: 50 } }), b: 5.6, day: 0.25 }, // United States
  { at: view(at(p(2.6), 30, -20), at(p(4.6), 0, -9), -0.34, { fov: 52, tall: { eye: at(p(3), 42, -19), at: at(p(4.4), 0, -6), fov: 54 } }), b: 8.6, day: 0.4 }, // Ireland, UAE, Singapore
  { at: view(at(p(10.6), 24, 19), at(p(7.8), 0, -5), 0.34, { fov: 48, tall: { eye: at(p(10.4), 36, 22), at: at(p(8), 0, -5), fov: 52 } }), b: 12.6, day: 0.55 }, // India
  { at: view(at(p(9.6), 13, -15), at(p(12.4), 0, -6), -0.32, { fov: 56, tall: { eye: at(p(9.2), 22, -16), at: at(p(11.8), 0, -5), fov: 58 } }), b: 16.6, day: 0.65 },
  { at: view(at(p(18.6), 66, 2), at(p(16.4), 0, -12), 0.33, { fov: 44, tall: { eye: at(p(17), 84, 4), at: at(p(16), 0, -9), fov: 46 } }), b: 20.6, day: 0.72 },
  { at: view(at(p(17.2), 0.5, 2.3), at(p(20.2), -0.4, 1.5), -0.3, { fov: 52, tall: { eye: at(p(16.6), 0.3, 3), at: at(p(20), 0, 1.8), fov: 58 } }), b: 23.4, day: 0.8 },
  { at: view(at(p(25), 26, -13), at(p(22.4), 0, -7), 0.34, { fov: 50, tall: { eye: at(p(25), 40, -12), at: at(p(22.4), 0, -5), fov: 52 } }), b: 26.6, day: 0.88 },
  { at: view(at(p(23.2), 34, 12), at(p(25.6), 0, -5), -0.34, { fov: 46, tall: { eye: at(p(23.4), 48, 13), at: at(p(25.4), 0, -4), fov: 50 } }), b: 29.4, day: 0.94 },
  { at: view(at(p(30.6), 27, 1), at(p(26.2), 0, -8), 0.3, { fov: 46, tall: { eye: at(p(31), 36, 3), at: at(p(26.2), 0, -8), fov: 52 } }), b: 29.4, day: 1 }, // the next one
];
const LAST = S.length - 1;
/** Which piers belong to the clients being read at each stop. */
const GROUP: [number, number][] = [[-9, -9], [-9, -9], [0, 2], [3, 5], [6, 9], [10, 13], [14, 17], [18, 20], [21, 23], [24, 26], [27, 27]];

export async function viaduct(kit: WorldKit): Promise<World> {
  const day = { value: 0 }, dusk = { value: 0 }, near = { value: new Vector3(-9, -9, 0) }, big = kit.tier === 2;
  const T = await createSet(kit, "viaduct", {
    stops: S.map((q) => q.at),
    far: 1400,
    sway: 0.5,
    decl: `uniform float uDay, uDusk; uniform vec3 uGroup; varying float vLamp;`,
    uniforms: { uDay: day, uDusk: dusk, uGroup: near },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), s = max(dot(d, uToSun), 0.0);
      vec3 low = mix(mix(vec3(0.95, 0.80, 0.66), vec3(0.80, 0.86, 0.85), smoothstep(0.0, 0.5, uDay)), vec3(1.15, 0.60, 0.28), smoothstep(0.72, 1.0, uDay)), high = mix(mix(vec3(0.40, 0.52, 0.62), vec3(0.17, 0.40, 0.57), smoothstep(0.0, 0.5, uDay)), vec3(0.15, 0.19, 0.31), smoothstep(0.72, 1.0, uDay));
      low = mix(low * vec3(0.72, 0.82, 0.96), low, 0.25 + 0.75 * to); vec3 c = mix(low, high, smoothstep(0.0, 0.55, y)); float k = clouds(d, 0.48, uTime * 0.0016); c = mix(c, c * 1.1 + vec3(0.16, 0.13, 0.10) * (1.0 - 0.6 * uDusk) + vec3(0.30, 0.10, 0.03) * uDusk * to, k * 0.7); c += vec3(1.0, 0.7, 0.4) * (pow(s, 60.0) * 0.35 + pow(s, 1200.0) * 6.0);
      float a = atan(d.x, -d.z) * 3.0; for (int i = 0; i < 4; i++) { float n = float(i), h = 0.105 - 0.024 * n + (0.05 - 0.007 * n) * (fbm(vec2(a * (1.3 + n * 0.8) + n * 17.0, n)) * 2.0 - 1.0) + 0.006 * n2(vec2(a * 40.0, n)); vec3 r = mix(mix(vec3(0.42, 0.50, 0.53), vec3(0.44, 0.33, 0.33), uDusk), mix(vec3(0.16, 0.235, 0.215), vec3(0.115, 0.115, 0.125), uDusk), n / 3.0); r = mix(r, low, 0.52 - 0.1 * n + 0.3 * smoothstep(0.03, -0.02, d.y)); c = mix(c, r, smoothstep(h + 0.0025, h - 0.0025, d.y)); } return c; }`,
    ground: [0.10, 0.12, 0.10],
    dresses: {
      earth: { colour: 0xffffff, flat: true, grain: "{ vec2 q = vWorld.xz; float n = fbm(q * 0.05), m = n2(q * 0.7), up = normalize(vNormal).y; diffuseColor.rgb = mix(vec3(0.055, 0.095, 0.05), vec3(0.17, 0.18, 0.075), n) * (0.7 + 0.45 * m) * (0.85 + 0.3 * n2(q * 4.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.205, 0.165) * (0.7 + 0.5 * n2(vec2(q.x + q.y, vWorld.y * 2.0))), smoothstep(0.80, 0.62, up)); }" },
      brick: { colour: 0xa85c38, rough: 0.85, grain: "{ vec2 q = vMetre / vec2(0.62, 0.21); q.x += 0.5 * mod(floor(q.y), 2.0); float r = h2(floor(q) + floor(vOwn.xz * 0.13)); diffuseColor.rgb = mix(vec3(0.33, 0.135, 0.062), vec3(0.52, 0.255, 0.125), r) * (0.80 + 0.3 * n2(vMetre * 0.6 + vOwn.xz)) * (0.86 + 0.2 * n2(vMetre * 9.0)); float near = smoothstep(90.0, 25.0, distance(vWorld, cameraPosition)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.38, 0.29), joint(q, 0.05) * 0.8 * near); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.115, 0.125, 0.07), 0.5 * smoothstep(-18.0, -40.0, vWorld.y) * n2(vWorld.xz * 0.6 + vWorld.y * 0.3)); }" },
      stone: { colour: 0xc9b795, rough: 0.8, grain: "diffuseColor.rgb = vec3(0.56, 0.475, 0.345) * (0.72 + 0.3 * h2(floor(vOwn.xz * 1.3) + floor(vOwn.y * 1.7))) * (0.80 + 0.3 * n2(vMetre * 5.0));" },
      road: { colour: 0x9d8c70, rough: 0.85, grain: "{ vec2 q = vMetre / vec2(0.34, 0.22); q.x += 0.5 * mod(floor(q.y), 2.0); diffuseColor.rgb = vec3(0.33, 0.29, 0.23) * (0.62 + 0.6 * h2(floor(q))) * (1.0 - 0.5 * joint(q, 0.06)); }" },
      timber: { colour: 0x9a7145, rough: 0.8, grain: "diffuseColor.rgb = mix(vec3(0.36, 0.23, 0.115), vec3(0.52, 0.375, 0.215), h2(floor(vOwn.xz) + 2.0)) * (0.62 + 0.55 * n2(vMetre * vec2(26.0, 2.0)));" }, rope: { colour: 0x4a3c2a }, iron: { colour: 0x2f302e, rough: 0.5, shine: 0.4 }, canvas: { colour: 0xd9c8a4, sides: true },
      lantern: { colour: 0xffd8a0, vert: "varying float vLamp;", move: "{ float u = 182.0 + 430.0 * atan(toWorld[3].x, 430.0 - toWorld[3].z); vLamp = u / 14.0; }", glow: "{ float g = step(uGroup.x - 0.4, vLamp) * step(vLamp, uGroup.y + 0.4) * uGroup.z; own = vec3(4.6, 1.75, 0.5) * (0.12 + 0.9 * uDusk + 1.3 * g); }" },
      bark: { colour: 0x4b3a2b }, pine: { colour: 0x2c4a30, sides: true, thin: 0.25, grain: "{ float r = h2(floor(vOwn.xz * 0.5)); diffuseColor.rgb = mix(vec3(0.030, 0.075, 0.042), vec3(0.085, 0.135, 0.050), r) * (0.65 + 0.6 * vMetre.y) * (0.8 + 0.35 * n2(vWorld.xz * 2.0 + vWorld.y)); }" },
      rock: { colour: 0x7b7060, rough: 0.9, grain: "diffuseColor.rgb = vec3(0.29, 0.26, 0.215) * (0.55 + 0.7 * n2(vMetre * 2.3 + vOwn.xz));" },
    },
    sun: { dir: [-0.5, 0.4, 0.6], colour: 0xffe2b8, power: 3.4, reach: 60 },
    fill: { sky: 0xa6bcc6, ground: 0x6a6048, power: 1.0 },
    lamps: 2,
    finish: { bloom: 0.36, knee: 1.15 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(6);

  // ---- the valley ----
  const nz = (x: number, z: number) => { const q = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return q - Math.floor(q); };
  const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(nz(i, j), nz(i + 1, j), a), mix(nz(i, j + 1), nz(i + 1, j + 1), a), b); };
  const ground = (x: number, z: number) => { const c = x + 22 * Math.sin(z * 0.009 + 0.6), t = Math.min(c > 0 ? 0.86 + 0.6 * smooth(262, 330, x) : 1.35, Math.abs(c) / 222), out = smooth(60, 230, Math.abs(z - 20)); return -52 + 50 * Math.pow(t, 2.1) + (vn(x * 0.021 + 5, z * 0.021) - 0.5) * (9 + 26 * out) + (vn(x * 0.09, z * 0.09) - 0.5) * 3.4 - 6 * out * smooth(0.6, 1.2, t); };
  T.land("earth", -330, 330, -300, 190, ground, 150, 110);
  const spot = (u: number, side = 0) => { const q = at(u, side); return { x: q[0], z: q[2], ry: -(u - MID) / BEND }; };
  const forest = (part: string, n: number, z0: number, z1: number, clear: number, k0: number, k1: number, cast: boolean) => { const o: number[][] = []; for (let i = 0; i < n * 6 && o.length < n; i++) { const x = -300 + rnd() * 600, z = z0 + rnd() * (z1 - z0), u = MID + BEND * Math.atan2(x, BEND - z), side = BEND - Math.hypot(x, BEND - z), y = ground(x, z); if (Math.abs(side) < clear && u > -40 && u < p(30)) continue; if (side > 0 && side < 95 && u > -20 && u < p(31) && y > -30) continue; if (vn(x * 0.03 + 9, z * 0.03) < 0.36) continue; o.push([x, y - 0.4, z, rnd() * 6.3, mix(k0, k1, rnd())]); } return T.place(part, o, cast); };
  forest("pine_far", big ? 620 : 300, -290, -34, 30, 0.8, 1.5, false); forest("pine_b", big ? 150 : 70, -40, 110, 11, 0.8, 1.5, big); forest("pine_a", big ? 70 : 34, -60, 60, 13, 0.8, 1.25, big);
  T.place("rock", Array.from({ length: 130 }, () => { const x = -230 + rnd() * 460, z = -70 + rnd() * 160; return [x, ground(x, z), z, rnd() * 6, 0.6 + rnd() ** 3 * (x > 150 ? 1.2 : 4)]; }), false);

  // ---- the bridge ----
  const base = Array.from({ length: PIERS + 1 }, (_, i) => { const q = spot(p(i)); return { ...q, y: Math.min(ground(q.x, q.z), ground(q.x + 3, q.z), ground(q.x - 3, q.z)) - 0.4 }; });
  const rows = base.map((q) => Math.max(1, Math.round((TOPS - q.y) / 1.98))), first: number[] = []; rows.reduce((a, r, i) => { first[i] = a; return a + r; }, 0);
  const courses = T.many("course", rows.slice(0, PIERS).reduce((a, r) => a + r, 0)), caps = T.many("cap", PIERS), footings = T.many("footing", PIERS + 1), wedges = T.many("wedge", (PIERS + 1) * 15), walls = T.many("wall", PIERS + 1), rails = T.many("parapet", PIERS + 1), lamps = T.many("lamp", PIERS * 2), centring = T.many("centring", 4), scaffold = T.many("scaffold", 30);
  const last = base[PIERS]; T.place("stakes", [[last.x, last.y + 0.4, last.z, last.ry]]);
  { const a = spot(-21), c = spot(-35); T.place("wall", [[a.x, 0, a.z, a.ry], [c.x, 0, c.z, c.ry]]); T.place("parapet", [[a.x, 0, a.z, a.ry], [c.x, 0, c.z, c.ry]]); const w: number[][] = []; for (let r = 0; r < 8; r++) for (const u of [-14, -28]) { const q = spot(u); w.push([q.x, TOPS - 1.98 * (r + 1), q.z, q.ry, 1 + r * 0.02, 1]); } T.place("course", w); }
  const derrick = T.one("derrick"), jib = T.one("jib"), load = T.one("load"), line = T.one("line"), cart = T.one("cart"); T.place("beams", [3.2, 9.4, 14.5].map((n) => { const q = spot(p(n), 0.6); return [q.x, 0, q.z, q.ry]; }));
  const birds = T.flock({ count: 26, at: [0, 18, 20], round: 60, size: 0.75, colour: [0.10, 0.10, 0.10] });

  // Mist lies in the valley in three thin sheets, so that nothing cuts it with an edge.
  const mist = [-31, -27, -23.5].map((y, i) => {
    const m = new Mesh(new PlaneGeometry(1100, 800).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...airUniforms(air), ...T.shared, uK: { value: i } },
      vertexShader: "varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec3 vWorld; uniform float uK; ${AIR_GLSL} ${T.GLSL} void main() { vec2 q = vWorld.xz * 0.013 + vec2(uTime * (0.008 + 0.003 * uK), uTime * 0.004) + uK * 7.0; float n = fbm(q + 0.6 * fbm(q * 0.7)); float a = smoothstep(0.30 + 0.06 * uK, 0.78, n) * (0.62 - 0.08 * uK); float dist = length(vWorld - cameraPosition); a *= smoothstep(6.0, 40.0, dist) * smoothstep(1.5, 9.0, abs(cameraPosition.y - vWorld.y)) * (1.0 - smoothstep(300.0, 520.0, length(vWorld.xz))); vec3 c = mix(mix(vec3(0.90, 0.84, 0.77), vec3(0.86, 0.88, 0.86), smoothstep(0.0, 0.5, uDay)), vec3(0.88, 0.58, 0.40), smoothstep(0.75, 1.0, uDay)) * (0.86 + 0.24 * n); gl_FragColor = vec4(throughAir(c, vWorld), a); }` }));
    m.position.y = y; m.renderOrder = 2 + i; m.frustumCulled = false; scene.add(m); return m;
  });

  let now = 0, was = -1, sway = 0, rush = 0;
  const things: Thing[] = [{ at: new Vector3(), r: 6, hover: 0, on: () => now < 9.4, act: () => { rush = 1; } }];
  const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), K = new Vector3(), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
  const BS = S.map((q) => q.b), DAYS = S.map((q) => q.day), drop = (e: number) => { const k = clamp(e); return (1 - k) * (1 - k); };

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, who: 1, ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`group-${i + 1}`, [1.93 + i, 2.07 + i] as [number, number]])), close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, b = along(BS, s), d = along(DAYS, s), g = Math.round(s), eve = smooth(0.86, 1, d);
      day.value = d; dusk.value = eve; near.value.set(GROUP[g][0], GROUP[g][1], 1 - smooth(0.25, 0.5, Math.abs(s - g)));
      if (!f.probe) { rush = Math.max(0, rush - f.dt * 0.35); sway += f.dt * (1 + rush * 3); }

      const pale: V3 = [0.82, mix(0.75, 0.715, eve), mix(0.625, 0.57, eve)];
      T.ride(f, { side: 0.94, foot: 0.93, near: mix(4, 2, during(6.5, 6.9, 7.1, 7.5, s)), far: mix(46, 20, during(6.5, 6.9, 7.1, 7.5, s)), colour: pale, left: [0.38, 0.66], right: [0.38, 0.66] });

      if (Math.abs(b - was) > 1e-5 || was < 0) {
        was = b;
        for (let i = 0; i <= PIERS; i++) {
          const q = base[i]; Q.setFromAxisAngle(Y, q.ry);
          const foot = i === PIERS ? 1 : smooth(i - 3.4, i - 2.6, b); footings.set(i, M.compose(P.set(q.x, q.y + 0.4 - (1 - foot) * 3, q.z), Q, K.setScalar(Math.max(1e-3, foot))));
          if (i === PIERS) break;
          const n = rows[i], h = (TOPS - q.y) / n / 1.98, up = clamp((b - i + 2.5) / 1.9) * (n + 1.5);
          for (let r = 0; r < n; r++) { const e = up - r, k = 1 + (n - r) * 0.021; courses.set(first[i] + r, M.compose(P.set(q.x, q.y + r * 1.98 * h + 5 * drop(e), q.z), Q, e > 0 ? K.set(k, h, k) : K.setScalar(1e-3))); }
          const e = up - n; caps.set(i, M.compose(P.set(q.x, ZC + 6 * drop(e), q.z), Q, K.setScalar(e > 0 ? 1 : 1e-3)));
          const lit = clamp((b - i - 2.0) / 0.5); for (const side of [0, 1]) { const w = spot(p(i), side ? 1.86 : -1.86); lamps.set(i * 2 + side, M.compose(P.set(w.x, 0, w.z), Q, K.setScalar(lit > 0 ? mix(0.4, 1, lit) : 1e-3))); }
        }
        // Arch i stands between pier i - 1 and pier i; the one before the first springs from the bank.
        for (let i = 0; i <= PIERS; i++) {
          const q = spot(p(i) - 7), end = i === PIERS, a = end ? 0 : clamp((b - i - 0.35) / 1.0) * 9, w = end ? 0 : smooth(i + 1.35, i + 1.95, b), r = end ? 0 : smooth(i + 1.8, i + 2.3, b); Q.setFromAxisAngle(Y, q.ry);
          for (let j = 0; j < 15; j++) { const order = j < 8 ? j : 14 - j, e = a - order, ang = (Math.PI * (j + 0.5)) / 15; Q2.setFromAxisAngle(Z, ang); wedges.set(i * 15 + j, M.compose(P.set(q.x, -7.2 + 4 * drop(e), q.z), Q.setFromAxisAngle(Y, q.ry).multiply(Q2), e > 0 ? K.setScalar(1) : K.setScalar(1e-3))); }
          Q.setFromAxisAngle(Y, q.ry); walls.set(i, M.compose(P.set(q.x, -7.2 * (1 - w), q.z), Q, K.set(1, Math.max(1e-3, w), w > 0 ? 1 : 1e-3))); rails.set(i, M.compose(P.set(q.x, (1 - r) * 0.4, q.z), Q, K.set(1, Math.max(1e-3, r), r > 0 ? 1 : 1e-3)));
        }
        for (let j = 0; j < 4; j++) { const i = Math.floor(b - 0.1) - j, on = i >= 0 && i < PIERS && b - i < 2.2, q = spot(p(i) - 7), k = on ? smooth(i + 0.1, i + 0.35, b) * (1 - smooth(i + 1.7, i + 2.1, b)) : 0; centring.set(j, M.compose(P.set(q.x, -5 * (1 - k), q.z), Q.setFromAxisAngle(Y, q.ry), K.setScalar(k > 0.02 ? 1 : 1e-3))); }
        let c = 0; for (let i = Math.max(0, Math.floor(b) - 1); i < Math.min(PIERS, Math.floor(b) + 3) && c < 30; i++) { const q = base[i], up = clamp((b - i + 2.5) / 1.9), top = mix(q.y, TOPS, up), k = 1 - smooth(i + 0.9, i + 1.5, b); Q.setFromAxisAngle(Y, q.ry); for (let l = 0; l < 8 && c < 30; l++) { const y = q.y + 0.6 + l * 4; if (y > top + 1 || k <= 0 || up <= 0) break; scaffold.set(c++, M.compose(P.set(q.x, y, q.z), Q, K.setScalar(k > 0.05 ? 1 : 1e-3))); } }
        for (; c < 30; c++) scaffold.set(c, M.compose(P.set(0, -90, 0), Q.identity(), K.setScalar(1e-3)));
      }
      // ---- the derrick, at the end of what is finished, always lifting the next stone ----
      const u = p(Math.min(b - 2.9, PIERS - 1.6)), q = spot(u), turn = 0.6 * Math.sin(sway * 0.23) - 0.5; derrick.position.set(q.x, 0, q.z); derrick.rotation.y = q.ry; jib.position.copy(derrick.position); jib.rotation.y = q.ry + turn;
      const lift = 0.5 + 0.5 * Math.sin(sway * 0.31 + 1), tip = P.set(9.4, 6.5, 0).applyAxisAngle(Y, jib.rotation.y).add(derrick.position), low = mix(1.2, -9, lift), rock = 0.05 * Math.sin(t * 1.1);
      line.position.set(tip.x, low + 1.7, tip.z); line.scale.set(1, tip.y - low - 1.7, 1); load.position.set(tip.x + rock, low, tip.z); load.rotation.y = jib.rotation.y + 0.4 * Math.sin(t * 0.3); things[0].at.set(tip.x, 2, tip.z);
      const cu = p(Math.max(0.2, b - 5)) + 7 * Math.sin(t * 0.12), cq = spot(cu, -0.7); cart.position.set(cq.x, 0, cq.z); cart.rotation.y = cq.ry + (Math.cos(t * 0.12) > 0 ? 0 : Math.PI);
      birds.mesh.position.x = at(p(clamp(b, 2, 24)))[0];

      // ---- a day of it ----
      const noon = during(0.05, 0.45, 0.72, 0.95, d); air.sun.value.set(mix(0.85, mix(0.25, -0.75, eve), smooth(0.1, 0.8, d)), mix(mix(0.3, 0.72, noon), 0.15, eve), mix(0.12, mix(0.62, -0.42, eve), smooth(0.1, 0.8, d))).normalize();
      sun.color.setRGB(1, mix(mix(0.80, 0.93, noon), 0.62, eve), mix(mix(0.58, 0.80, noon), 0.34, eve)); sun.intensity = mix(4.2, 3.7, noon); fill.color.setRGB(mix(0.70, 0.62, eve), mix(0.79, 0.60, eve), mix(0.85, 0.68, eve)); fill.groundColor.setRGB(0.42, 0.37, 0.28); fill.intensity = mix(1.25, 0.85, eve);
      air.body.value.set(mix(0.0042, 0.0088, smooth(0.05, 0.4, d)), 0.042, -46, 26); air.colour.value.setRGB(mix(mix(0.86, 0.62, noon), 0.62, eve), mix(mix(0.76, 0.69, noon), 0.46, eve), mix(mix(0.66, 0.70, noon), 0.40, eve)); air.glow.value.setRGB(1.0, mix(mix(0.80, 0.90, noon), 0.60, eve), mix(mix(0.60, 0.78, noon), 0.32, eve));
      look.exposure = 1; look.contrast = 0.36; look.saturation = 1.1; look.vignette = 0; look.veilColour.setRGB(0.83, mix(0.765, 0.74, eve), mix(0.65, 0.61, eve));
      T.lamp(0, last.x + 1, last.y + 4, last.z + 2.4, 5 * eve, 2.3 * eve, 0.8 * eve, 0.03); const lq = spot(p(26), 1); T.lamp(1, lq.x, 3.4, lq.z, 3 * eve, 1.5 * eve, 0.6 * eve, 0.05);
    },
    dispose: () => { mist.forEach((m) => { m.geometry.dispose(); (m.material as ShaderMaterial).dispose(); }); T.dispose(); },
  };
}
/** The cap is modelled from its own top edge down to the springing. */
const ZC = -7.2;
