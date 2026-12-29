/**
 * "One load, start to finish" (/industries/logistics-trucking).
 *
 * A container port at night. One box of the brand's own colour hangs from a crane;
 * the page follows it. First, how it goes today: phones in the dispatcher's cabin, a
 * lorry stopped somewhere in the rain, a delivery note going soft on a crate. Then the
 * roads light up as one network, the yard becomes a board of slots, the lorry leaves
 * with the box, is seen from the driver's seat and from above, and is signed for at
 * the dock as the sun comes up. The ship sails.
 *
 * Metres. The sea is z > 0 with the quay along z = 0; the road runs inland along -z,
 * over a motorway at z = -262, to the dock at z = -470. Parts: tools/worlds/freight.py.
 * Invented places; the phone in the cab shows no real product.
 */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Matrix4, Quaternion, Vector2, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, steady, type V3, view } from "../set";

const S = [
  { at: view([-66, 4.5, 62], [20, 15, 6], 0.36, { fov: 46, tall: { eye: [-52, 5, 84], at: [16, 14, 4], fov: 56 } }), hour: 0.16, u: 0, wet: 0 }, // arrival
  { at: view([15.4, 4.9, -128.6], [7.6, 4.9, -139.4], 0.36, { fov: 46, tall: { eye: [14, 5.4, -127], at: [8, 4.6, -139.4], fov: 54 } }), hour: 0, u: 0, wet: 1 }, // by phone and text
  { at: view([9.6, 2.1, -174], [17.0, 1.8, -186], -0.44, { fov: 48, tall: { eye: [9.4, 2.7, -173.6], at: [17.2, 1.5, -187], fov: 56 } }), hour: 0, u: 0, wet: 1 }, // no live status
  { at: view([31.35, 1.9, -150.45], [32.9, 0.9, -152.2], 0.36, { fov: 44, tall: { eye: [30.7, 2.1, -149.6], at: [32.9, 0.8, -152.2], fov: 46 } }), hour: 0.02, u: 0, wet: 1 }, // on paper
  { at: view([74, 84, -118], [0, 0, -262], 0.3, { fov: 50, tall: { eye: [60, 100, -100], at: [0, 0, -250], fov: 60 } }), hour: 0.12, u: 0, wet: 0.2 }, // the project
  { at: view([44, 36, -34], [16, 0, -78], -0.34, { fov: 50, tall: { eye: [40, 46, -26], at: [18, 0, -78], fov: 58 } }), hour: 0.2, u: 0.17, wet: 0 }, // the load board
  { at: view([10, 6, -190], [6, 4, -214], 0.3, { fov: 58, tall: { eye: [10, 6, -190], at: [6, 4, -214], fov: 66 } }), hour: 0.52, u: 0.43, wet: 0 }, // the driver's seat
  { at: view([36, 23, -240], [-1, 7, -272], -0.36, { fov: 46, tall: { eye: [32, 28, -232], at: [0, 6, -268], fov: 58 } }), hour: 0.66, u: 0.635, wet: 0 }, // live status
  { at: view([-13, 3.4, -424], [3.4, 2.7, -447], 0.36, { fov: 48, tall: { eye: [-8, 4.4, -418], at: [3, 2.6, -447], fov: 56 } }), hour: 0.8, u: 1, wet: 0 }, // delivered
  { at: view([118, 62, -512], [-6, 0, -230], 0, { fov: 52, up: 0.1, tall: { eye: [70, 84, -520], at: [0, 0, -250], fov: 58 } }), hour: 0.92, u: 1, wet: 0 }, // how it works
  { at: view([44, 5.5, 3], [-58, 5, 118], 0.36, { fov: 42, tall: { eye: [40, 6.5, 0], at: [-50, 3, 118], fov: 50 } }), hour: 1, u: 1, wet: 0 }, // close
];
const LAST = S.length - 1;
const MASTS: [number, number][] = [[-52, -34], [8, -34], [66, -34], [-52, -78], [66, -78], [-20, -122], [44, -122], [30, -158]];

export async function freight(kit: WorldKit): Promise<World> {
  const day = { value: 0 }, wet = { value: 0 }, net = { value: 0 }, board = { value: 0 }, ping = { value: new Vector3(0, 0, 0) }, hazard = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "freight", {
    stops: S.map((q) => q.at),
    far: 1900,
    sway: 0.35,
    decl: `uniform float uDay, uWet, uNet, uBoard, uHazard; uniform vec3 uPing; uniform vec2 uMast[8]; varying float vWide, vPick; float dark() { return 1.0 - smoothstep(0.28, 0.62, uDay); }
      float pools(vec2 p) { float e = 0.0; for (int i = 0; i < 8; i++) { vec2 a = p - uMast[i]; e += exp(-dot(a, a) * 0.0016); } return e; }`,
    uniforms: { uDay: day, uWet: wet, uNet: net, uBoard: board, uPing: ping, uHazard: hazard, uMast: { value: MASTS.map((m) => new Vector2(...m)) } },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), s = max(dot(d, uToSun), 0.0), n = dark();
      vec3 night = mix(vec3(0.085, 0.105, 0.145), vec3(0.012, 0.020, 0.042), smoothstep(0.0, 0.42, y)) + vec3(0.22, 0.10, 0.045) * exp(-y * 11.0);
      vec3 dawn = mix(mix(vec3(0.74, 0.44, 0.33), vec3(1.25, 0.70, 0.36), to), mix(vec3(0.17, 0.26, 0.38), vec3(0.42, 0.40, 0.42), to), smoothstep(0.0, 0.4, y)), noon = mix(mix(vec3(0.78, 0.74, 0.66), vec3(1.1, 0.80, 0.52), to), vec3(0.20, 0.40, 0.54), smoothstep(0.0, 0.5, y));
      vec3 c = mix(night, mix(dawn, noon, smoothstep(0.6, 1.0, uDay)), smoothstep(0.18, 0.6, uDay)); float k = clouds(d, 0.46, uTime * 0.0016); c = mix(c, mix(vec3(0.045, 0.050, 0.062) + vec3(0.11, 0.05, 0.022) * exp(-y * 5.0), c * 1.12 + vec3(0.12, 0.08, 0.05) + vec3(0.25, 0.10, 0.03) * to, 1.0 - n), k * mix(0.75, 0.9, uWet)); c += stars(d) * n * (1.0 - k) * (1.0 - uWet) * smoothstep(0.08, 0.3, y); c += vec3(1.0, 0.66, 0.36) * (pow(s, 50.0) * 0.35 + pow(s, 1200.0) * 7.0) * (1.0 - n);
      float a = atan(d.x, -d.z) * 9.0, inland = smoothstep(0.25, -0.05, d.z), h = (0.014 + 0.030 * fbm(vec2(a, 3.0))) * inland + 0.004; vec3 r = mix(mix(vec3(0.020, 0.024, 0.032), c * 0.55, 0.35 + 0.35 * (1.0 - n)), c * 0.86, 1.0 - inland); r += vec3(1.4, 0.75, 0.30) * step(0.90, h2(floor(vec2(a * 26.0, d.y * 520.0)))) * n * inland * step(0.004, d.y); return mix(c, r, smoothstep(h + 0.0018, h - 0.0018, d.y)); }`,
    ground: [0.09, 0.09, 0.085],
    dresses: {
      ground: { colour: 0xffffff, flat: true, rough: 0.6, shine: 0.7, wet: "uWet * smoothstep(0.35, 0.65, n2(vWorld.xz * 0.35))",
        grain: `{ vec2 p = vWorld.xz; float n = fbm(p * 0.02), m = n2(p * 0.6), g = n2(p * 5.0), hard = smoothstep(-166.0, -160.0, p.y) * smoothstep(122.0, 116.0, abs(p.x)); hard = max(hard, smoothstep(-512.0, -508.0, p.y) * smoothstep(-404.0, -408.0, p.y) * smoothstep(40.0, 37.0, abs(p.x + 1.0)));
          vec3 slab = vec3(0.215, 0.205, 0.19) * (0.72 + 0.3 * m + 0.12 * g) * (1.0 - 0.35 * joint(p / 7.5, 0.006)); slab *= 1.0 - 0.3 * smoothstep(0.5, 0.8, n2(p * vec2(0.09, 0.5))); vec2 f = vec2(p.x + p.y * 0.3, p.y - p.x * 0.2) / vec2(90.0, 62.0); float r = h2(floor(f)), rows = 0.5 + 0.5 * sin((r > 0.5 ? p.x : p.y) * 1.6);
          vec3 grass = mix(vec3(0.075, 0.12, 0.045), vec3(0.20, 0.205, 0.085), n) * (0.75 + 0.35 * m), crop = (r < 0.35 ? vec3(0.34, 0.26, 0.10) : r < 0.7 ? vec3(0.12, 0.17, 0.06) : vec3(0.22, 0.155, 0.095)) * (0.8 + 0.25 * rows); vec3 land = mix(grass, mix(crop, grass * 0.6, joint(f, 0.02)), smoothstep(52.0, 60.0, abs(p.x) + 0.0 * n)); diffuseColor.rgb = mix(land, slab, hard) * (1.0 - 0.35 * uWet);
          vec2 c = vec2(p.x - 22.0, mod(-p.y - 31.0, 22.0)); float lane = step(2.0, c.y) * step(c.y, 7.0) * step(-128.0, p.y) * step(p.y, -31.0) * step(abs(p.x), 90.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.55, 0.40), lane * step(abs(abs(c.y - 4.5) - 2.2), 0.07) * 0.6); }`,
        glow: `{ vec2 p = vWorld.xz; own = diffuseColor.rgb * vec3(2.1, 1.42, 0.82) * pools(p) * dark() * 1.35; vec2 c = vec2((p.x - 22.0) / 13.0, (-p.y - 31.0) / 22.0), i = floor(c), q = fract(c) * vec2(13.0, 22.0); float on = step(h2(i + 5.0), uBoard) * step(0.0, i.y) * step(i.y, 4.0) * step(abs(p.x), 90.0), e = min(min(q.x - 0.5, 12.5 - q.x), min(q.y - 2.7, 6.3 - q.y)); float line = smoothstep(0.0, 0.05, e) * smoothstep(0.30, 0.20, e); vec3 tint = h2(i + 9.0) > 0.45 ? vec3(0.25, 1.55, 1.15) : vec3(2.4, 0.78, 0.20); own += tint * on * (line * 1.5 + 0.07 * step(0.0, e)); }` },
      road: { colour: 0xffffff, flat: true, rough: 0.5, shine: 0.8, wet: "uWet * (0.4 + 0.6 * n2(vWorld.xz * 0.5))",
        grain: `{ float a = abs(vMetre.x), w = vWide, n = n2(vWorld.xz * 6.0); diffuseColor.rgb = vec3(0.070, 0.069, 0.068) * (0.8 + 0.35 * n + 0.25 * n2(vWorld.xz * vec2(0.4, 0.4))); float mark = w < 8.0 ? step(a, 0.075) * step(fract(vMetre.y / 9.0), 0.4) : max(step(abs(a - 1.4), 0.09), step(abs(a - 7.0), 0.075) * step(fract(vMetre.y / 9.0), 0.4)); mark = max(mark, step(abs(a - (w - 1.3)), 0.08)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.59, 0.52) * (0.8 + 0.3 * n), mark * 0.9); if (w > 8.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.13, 0.055), step(a, 1.15)); diffuseColor.rgb *= 1.0 - 0.4 * uWet; }`,
        vert: "attribute float wide; varying float vWide;", move: "vWide = wide;",
        glow: "{ float q = (fract(vMetre.y / 30.0) - 0.5) * 30.0, s = step(0.5, fract(vMetre.y / 60.0)) * 2.0 - 1.0, x = vMetre.x - s * (vWide - 1.5); own = diffuseColor.rgb * vec3(3.0, 1.85, 0.95) * exp(-(q * q * 0.018 + x * x * 0.02)) * dark() * step(vWide, 8.0) * 1.9; }" },
      route: { colour: 0x201a14, flat: true, glow: "{ float w = vWorld.z * -0.0022 + 0.25, on = smoothstep(w, w + 0.06, uNet * 1.6), run = pow(0.5 + 0.5 * sin(vMetre.y * 0.21 - uTime * 2.6), 6.0); if (uPing.y > 0.5) on = step(1.005, vWide) * smoothstep(uPing.z, uPing.z + 3.0, vWorld.z) * smoothstep(uPing.z + 90.0, uPing.z + 20.0, vWorld.z); if (on < 0.02) discard; own = mix(vec3(1.5, 0.52, 0.16), vec3(4.2, 1.9, 0.72), run) * on * smoothstep(1.0, 0.25, abs(vMetre.x)) * 1.25; }", vert: "attribute float wide; varying float vWide;", move: "vWide = wide;" },
      box: { colour: 0xffffff, rough: 0.6, grain: "{ float r = h2(floor(vOwn.xz * 0.77) + floor(vOwn.y * 1.3)); vec3 t = r < 0.2 ? vec3(0.085, 0.20, 0.185) : r < 0.4 ? vec3(0.12, 0.18, 0.27) : r < 0.58 ? vec3(0.44, 0.40, 0.33) : r < 0.74 ? vec3(0.30, 0.085, 0.05) : r < 0.88 ? vec3(0.46, 0.33, 0.13) : vec3(0.17, 0.175, 0.18); diffuseColor.rgb = t * (0.86 + 0.16 * sin(vMetre.x * 22.4)) * (0.72 + 0.4 * n2(vMetre * vec2(2.2, 0.5))); }" },
      mark: { colour: 0xd2552b, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb = vec3(0.80, 0.165, 0.035) * (0.82 + 0.25 * n2(vMetre * vec2(2.0, 0.6)));", glow: "own = vec3(0.85, 0.17, 0.035) * (0.10 + 0.24 * dark());" },
      crane: { colour: 0xd8d0bf, rough: 0.5, grain: "diffuseColor.rgb = vec3(0.64, 0.255, 0.085) * (0.8 + 0.3 * n2(vMetre * vec2(1.6, 0.3)));" }, hull: { colour: 0x1d2b33, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb = vec3(0.035, 0.070, 0.080) * (0.75 + 0.5 * n2(vMetre * vec2(0.6, 0.12)));" }, hullred: { colour: 0x7a2416, rough: 0.6 }, deck: { colour: 0x5a5247 }, white: { colour: 0xe5dfd1, rough: 0.5 }, sign: { colour: 0x23423a, rough: 0.5, glow: "own = diffuseColor.rgb * 0.7 * dark();" },
      glass: { colour: 0x141c20, rough: 0.08, shine: 1 }, pane: { colour: 0x2b3638, rough: 0.15, shine: 0.8, glow: "{ float r = h2(floor(vWorld.xz * 0.6) + floor(vWorld.y * 0.45)); own = mix(vec3(2.3, 1.35, 0.6), vec3(1.6, 1.5, 1.2), r) * (0.25 + 0.75 * step(0.3, r)) * (dark() * 0.85 + 0.12); }" }, lamp: { colour: 0xfff0d0, glow: "own = vec3(6.5, 4.4, 2.5) * (0.04 + dark());" }, warn: { colour: 0x8c1d10, glow: "own = vec3(5.0, 0.35, 0.12) * (0.3 + 0.7 * step(0.5, fract(uTime * 0.45))) * (0.15 + dark());" },
      head: { colour: 0xfff1d0, glow: "own = vec3(7.0, 5.6, 3.8) * (0.06 + dark());" }, tail: { colour: 0x8c1d10, glow: "{ float me = step(length(vOwn.xz - vec2(17.6, -190.0)), 6.0); own = mix(vec3(3.4, 0.22, 0.08) * (0.08 + dark()), vec3(6.0, 2.0, 0.25) * uHazard, me); }" },
      dark: { colour: 0x232220, rough: 0.6, shine: 0.15 }, steel: { colour: 0x7b8285, rough: 0.45, shine: 0.3 }, chrome: { colour: 0xb4b5b1, rough: 0.25, metal: 0.8, shine: 0.8 }, tyre: { colour: 0x191816 }, concrete: { colour: 0x968d7d, rough: 0.9, grain: "diffuseColor.rgb *= 0.7 + 0.4 * n2(vMetre * 0.9);" }, clad: { colour: 0xb7b0a0, rough: 0.7, grain: "diffuseColor.rgb = mix(vec3(0.42, 0.40, 0.35), vec3(0.19, 0.25, 0.25), step(0.55, h2(floor(vOwn.xz * 0.1)))) * (0.88 + 0.12 * sin(vMetre.x * 16.0)) * (0.82 + 0.25 * n2(vMetre * vec2(0.5, 0.12)));" }, door: { colour: 0x9a4425, rough: 0.6, grain: "diffuseColor.rgb *= 0.84 + 0.16 * step(0.1, fract(vMetre.y / 0.5));" }, hazard: { colour: 0xd8991f, rough: 0.5 }, conegrey: { colour: 0x777777 },
      paint: { colour: 0xffffff, rough: 0.28, shine: 0.8, vert: "varying float vPick;", move: "vPick = fract(float(gl_InstanceID) * 0.618 + 0.02);", grain: "{ float r = vPick; diffuseColor.rgb = r < 0.3 ? vec3(0.72, 0.68, 0.60) : r < 0.5 ? vec3(0.07, 0.19, 0.17) : r < 0.68 ? vec3(0.50, 0.12, 0.05) : r < 0.84 ? vec3(0.11, 0.13, 0.16) : vec3(0.55, 0.36, 0.10); }" },
      paper: { colour: 0xeae3d4, sides: true, thin: 0.15, grain: "{ vec2 q = vMetre; float l = step(0.6, fract(q.y * 15.0)) * step(0.12, q.x) * step(q.x, 0.4 + 0.48 * h2(vec2(floor(q.y * 15.0), 3.0))) * step(0.1, q.y) * step(q.y, 0.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.27, 0.27), l * 0.6); diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.45, 0.62, n2(vWorld.xz * 11.0)); }" }, wood: { colour: 0x8a6238, rough: 0.6, shine: 0.3, wet: "uWet", grain: "diffuseColor.rgb = mix(vec3(0.24, 0.145, 0.07), vec3(0.42, 0.28, 0.145), n2(vMetre * vec2(26.0, 1.5)));" },
      screen: { colour: 0x0f1b19, glow: "own = vec3(0.35, 0.9, 0.7) * (0.35 + 0.5 * step(0.5, fract(vMetre.x * 3.0)));" }, phone: { colour: 0x111512, rough: 0.2, glow: "{ vec2 q = vMetre; own = vec3(0.9, 0.86, 0.76) * 0.55; float c = fract(q.y * 26.0); own = mix(own, vec3(1.9, 0.52, 0.14), step(0.72, c) * step(h2(vec2(floor(q.y * 26.0), 2.0)), 0.5)); own = mix(own, vec3(0.10, 0.34, 0.28), step(c, 0.45)); own *= 0.55 + 0.45 * sin(uTime * 2.2) * step(0.8, uWet) + 0.3 * (1.0 - uWet); }" }, vinyl: { colour: 0x2a2724, rough: 0.7, shine: 0.1, sides: true, grain: "diffuseColor.rgb *= 0.8 + 0.3 * n2(vMetre * 60.0);" }, leather: { colour: 0x1d1917, rough: 0.5, shine: 0.25 }, rope: { colour: 0x3a3733 }, bark: { colour: 0x4b3a2b }, leaf: { colour: 0x4b6230, sides: true, thin: 0.3, grain: "diffuseColor.rgb = mix(vec3(0.06, 0.11, 0.035), vec3(0.20, 0.20, 0.06), vMetre.x) * (0.7 + 0.5 * vMetre.y);" },
    },
    sun: { dir: [-0.5, 0.3, 0.75], colour: 0xffdcae, power: 3.2, reach: 46 },
    fill: { sky: 0x8fa3b0, ground: 0x5a5040, power: 0.7 },
    lamps: 3,
    mirror: { y: -2.5, scale: big ? 0.4 : 0.25 },
    finish: { bloom: 0.42, knee: 1.1 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(21);

  // ---- roads: one inland over the motorway, the motorway, its ramps, and the ones beyond ----
  const lift = (z: number) => 7 * smooth(-194, -242, z) * smooth(-330, -282, z);
  const line = (p: [number, number][], up?: (z: number) => number) => new CatmullRomCurve3(p.map(([x, z]) => new Vector3(x, up ? up(z) : 0, z)), false, "centripetal");
  const path = line([[22, -34], [22, -60], [22, -96], [22, -128], [19, -156], [11, -184], [4, -210], [0, -236], [-1, -262], [-3, -288], [-8, -318], [-13, -348], [-12, -378], [-2, -404]]);
  const strips = { p: [] as number[], u: [] as number[], w: [] as number[], i: [] as number[] }, glow = { p: [] as number[], u: [] as number[], w: [] as number[], i: [] as number[] }, D = new Vector3();
  const lay = (c: CatmullRomCurve3, half: number, into: typeof strips, y = 0.03, up?: (z: number) => number) => { const L = c.getLength(), n = Math.ceil(L / 3), b = into.p.length / 3; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), t = c.getTangentAt(i / n, D), l = Math.hypot(t.x, t.z), nx = -t.z / l, nz = t.x / l, h = (up ? up(q.z) : q.y) + y; for (const s of [-1, 1]) { into.p.push(q.x + nx * half * s, h, q.z + nz * half * s); into.u.push(into === glow ? s : half * s, (i / n) * L); into.w.push(half); } if (i < n) { const a = b + i * 2; into.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } };
  const mway = line([[-760, -190], [-420, -246], [-160, -262], [0, -262], [160, -262], [420, -286], [760, -350]]), ramps = [line([[9, -188], [34, -206], [74, -232], [130, -249], [190, -251]]), line([[-190, -273], [-130, -276], [-70, -294], [-34, -322], [-13, -345]])], beyond = [line([[-13, -350], [-60, -392], [-150, -420], [-330, -440], [-640, -520]]), line([[-2, -404], [70, -400], [190, -372], [330, -392], [620, -470]]), line([[22, -128], [80, -150], [180, -158], [380, -130], [640, -150]])];
  lay(path, 5, strips, 0.05, lift); lay(mway, 15, strips, 0.03); ramps.forEach((r, i) => lay(r, 3.6, strips, 0.04 + 0.004 * i)); beyond.forEach((r) => lay(r, 5, strips, 0.028));
  [path, ...ramps, ...beyond].forEach((r) => lay(r, r === path ? 1.02 : 1.0, glow, 0.4, r === path ? lift : undefined)); lay(mway, 1.6, glow, 0.4);
  const made = (s: typeof strips, key: string) => { const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(s.p, 3)); g.setAttribute("uv", new Float32BufferAttribute(s.u, 2)); g.setAttribute("wide", new Float32BufferAttribute(s.w, 1)); g.setAttribute("normal", new Float32BufferAttribute(s.p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const flip: number[] = []; for (let i = 0; i < s.i.length; i += 3) flip.push(s.i[i], s.i[i + 1], s.i[i + 2]); g.setIndex(flip); return T.own(g, key, false); };
  made(strips, "road"); const routes = made(glow, "route"); (routes.material as { side: number }).side = 2;
  const centre = (z: number) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (path.getPoint(m).z > z) a = m; else b = m; } return path.getPoint((a + b) / 2).x; };
  const rowX = Array.from({ length: 80 }, (_, i) => centre(-150 - i * 3)), cx = (z: number) => rowX[Math.round(clamp((-z - 150) / 3, 0, 79))];
  T.land("ground", -760, 760, -760, 0, () => -0.02, 8, 8);
  T.land("ground", -46, 46, -332, -192, (x, z) => { const h = lift(z), gap = smooth(-242, -246, z) * smooth(-282, -278, z), e = Math.abs(x - cx(z)); return mix(-0.03, h - 0.12, smooth(6 + h * 1.9, 5.6, e)) * (1 - gap) - 0.06; }, 60, 110);
  for (const z of [-246, -262, -278]) T.own(new BoxGeometry(9.4, z === -262 ? 6.2 : 7, z === -262 ? 1.2 : 1.6).translate(cx(z), 3.2, z), "concrete"); T.own(new BoxGeometry(10.8, 0.9, 40).translate(cx(-262), 6.52, -262), "concrete");
  for (const s of [-1, 1]) T.own(new BoxGeometry(0.3, 1.0, 44).translate(cx(-262) + s * 5.1, 7.4, -262), "concrete");
  T.own(new BoxGeometry(700, 5, 1.6).translate(0, -2.5, 0.75), "concrete"); T.place("bollard", Array.from({ length: 24 }, (_, i) => [-110 + i * 9.6, 0, 0.6]), false);
  const water = T.water(2600, 1300, 0, 651.5, { deep: [0.012, 0.030, 0.036], chop: 0.9, size: 1.6, gain: "mix(0.05, 0.8, smoothstep(0.4, 0.8, uDay))" });

  // ---- the quay and the yard ----
  T.place("crane", [[20, 0, -13], [-34, 0, -13], [76, 0, -13]]); const trolley = T.many("trolley", 3), spreader = T.many("spreader", 3), ropes = T.many("rope", 12, false), ship = T.many("ship", 1);
  T.place("mast", MASTS.map(([x, z]) => [x, 0, z])); T.place("cabin", [[7.6, 0, -140.6]]); T.place("crate", [[32.9, 0, -152.2, -0.4]]); T.place("cone", [[13.6, 0, -181], [14.4, 0, -179.4], [30.6, 0, -153.6]]);
  const cargo: number[][] = []; for (let b = 0; b < 7; b++) for (let r = 0; r < 10; r++) { const h = 2 + Math.floor(rnd() * 3.4); for (let i = 0; i < h; i++) cargo.push([48.9 - b * 14.2, 8 + i * 2.6, -11.3 + r * 2.51]); }
  const deck = T.many("box_far", cargo.length), stack: number[][] = [], close: number[][] = [];
  for (let k = 0; k < 4; k++) for (const x of [-79, -66, -53, -40, -27, -14, -1, 45, 58, 71, 84]) for (let r = 0; r < 5; r++) { const h = 1 + Math.floor(rnd() * 4); for (let i = 0; i < h; i++) { const q = [x + (rnd() - 0.5) * 0.12, i * 2.6, -(39.6 + k * 22 + r * 2.62), rnd() > 0.5 ? 0 : Math.PI]; (big && (x === -1 || x === 45) ? close : stack).push(q); } }
  T.place("box_far", stack); T.place("box_near", close);
  for (const s of [-1, 1]) T.place("lamppost", Array.from({ length: 5 }, (_, i) => { const L = path.getLength(), q = path.getPointAt(clamp((132 + (i * 2 + (s > 0 ? 0 : 1)) * 30) / L, 0, 1)); return [q.x + s * 5.4, lift(q.z), q.z, s > 0 ? -Math.PI / 2 : Math.PI / 2]; }));
  // ---- the dock, and what else the roads lead to ----
  T.place("dock", [[0, 0, -470]]); T.place("signs", [[cx(-300), lift(-300), -300, Math.PI / 2 + 0.2], [140, 0, -262], [-220, 0, -259, 0.06]]); T.place("shed", [[-96, 0, -350, 0.3], [-190, 0, -372, 0.1], [120, 0, -340, -0.2], [230, 0, -330], [150, 0, -196], [260, 0, -204], [-130, 0, -200, 0.1], [-250, 0, -190, 0.2], [210, 0, -452, 0.2], [-260, 0, -480, 0.1], [330, 0, -432, 0.1], [-400, 0, -400]], big);
  T.place("tree", Array.from({ length: big ? 170 : 80 }, (_, i) => { const far = i % 3 === 0, x = (rnd() > 0.5 ? 1 : -1) * mix(far ? 50 : 14, far ? 240 : 46, rnd()), z = mix(-178, -430, rnd()); return Math.abs(z + 262) < 22 || (z < -400 && Math.abs(x) < 44) ? [x, -40, z] : [x, -0.2, z, rnd() * 6, mix(0.7, 1.3, rnd())]; }), big);

  // ---- lorries ----
  const N = 24, tractors = T.many("tractor", N), trailers = T.many("trailer", N), boxesOn = T.many("box_near", N), load = T.many("load", 1), CARS = 40, cars = T.many("car", CARS, false), seat = T.one("seat");
  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(1, 1, 1), Y = new Vector3(0, 1, 0), E = new Vector3(), A = new Vector3(), O = new Vector3();
  /** A lorry with its pin at (x, y, z), nose along `head`. */
  const artic = (i: number, x: number, y: number, z: number, head: number, mine = false, bend = 0, show = 1) => {
    const f = (h: number, d: number) => P.set(x - Math.sin(h) * d, y, z - Math.cos(h) * d), k = Math.max(1e-3, show); tractors.set(i, M.compose(f(head + bend, 1.4), Q.setFromAxisAngle(Y, head + bend), K.setScalar(k))); trailers.set(i, M.compose(f(head, 0), Q.setFromAxisAngle(Y, head), K.setScalar(k)));
    f(head, -5.3); P.y += 1.36; M.compose(P, Q.setFromAxisAngle(Y, head + Math.PI / 2), K.setScalar(k)); if (mine) load.set(0, M); boxesOn.set(i, mine ? M.compose(P.set(0, -90, 0), Q, K.setScalar(1e-3)) : M);
  };
  const still: [number, number, number][] = [[17.6, -190, -0.28], [15.5, -146, -0.12], [27, -133, 0.02], [32.4, -133, 0.02], [37.8, -133, 0.02], [-2, -57.6, Math.PI / 2], [52, -79.6, -Math.PI / 2], [-36, -101.6, Math.PI / 2], [64, -57.6, Math.PI / 2], [-12, -444.6, Math.PI], [13.75, -444.6, Math.PI]];
  still.forEach(([x, z, h], i) => artic(i + 1, x, z < -186 && z > -195 ? 0.05 : 0, z, h));
  const ROAD = still.length + 1, rain = T.rain(big ? 2600 : 1300, [36, 18, 36], [0.55, 0.62, 0.72], 0.16), birds = T.flock({ count: 22, at: [10, 24, 40], round: 34, size: 0.9, colour: [0.8, 0.78, 0.72] });

  sun.shadow.autoUpdate = false; let beat = 0;
  let now = 0, sound = 0, pinged = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42;
  const things: Thing[] = [
    { at: new Vector3(20, 28, 23), r: 9, hover: 0, on: by(0), act: () => { sound = 1; } },
    { at: new Vector3(7.6, 4.8, -139.4), r: 3, hover: 0, on: by(1), act: () => { sound = 1; } },
    { at: new Vector3(17.6, 2, -188), r: 4, hover: 0, on: by(2), act: () => { sound = 1; } },
    { at: new Vector3(16, 1, -78), r: 12, hover: 0, on: by(5), act: () => { pinged = 1; } },
    { at: new Vector3(-1, 8, -272), r: 8, hover: 0, on: by(7), act: () => { pinged = 1; } },
  ];
  const HOURS = S.map((q) => q.hour), WET = S.map((q) => q.wet), go = steady(S.map((q) => q.u)), last = { b: -1 };

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, phones: 1, nostatus: 2, paper: 3, plan: [3.95, 4.12], board: [4.92, 5.08], driver: [5.9, 6.1], live: [6.9, 7.1], delivered: 8, how: [8.95, 9.06], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, d = along(HOURS, s), w = along(WET, s); sound = Math.max(0, sound - dt * 0.4); pinged = Math.max(0, pinged - dt * 0.35);
      day.value = d; wet.value = w; net.value = smooth(3.55, 4.1, s) * (1 - smooth(4.5, 4.85, s)) + smooth(8.6, 9, s) * (1 - smooth(9.4, 9.8, s)) * 0.9 + 0.62 * during(6.4, 6.9, 7.3, 7.6, s); board.value = smooth(4.55, 5.05, s) * (1 - smooth(5.4, 5.7, s)); hazard.value = step(Math.sin(t * 5.2)) * (1 + sound);

      // ---- the load ----
      const u = clamp(go(s)), at = path.getPointAt(u, O), dir = path.getTangentAt(clamp(u, 0, 0.999), D), head = Math.atan2(-dir.x, -dir.z), y = lift(at.z), inside = during(5.66, 5.86, 6.16, 6.4, s), aboard = inside > 0.5;
      const hang = s < 4.3, docked = s > 7.62; if (hang) { artic(0, 20, 0, -14, -Math.PI / 2, false, 0, 1); boxesOn.set(0, M.makeScale(1e-3, 1e-3, 1e-3)); } else if (docked) artic(0, 2.75, 0, -444.6, Math.PI, true); else { artic(0, at.x, y + 0.05, at.z, head, true); if (aboard) tractors.set(0, M.makeScale(1e-3, 1e-3, 1e-3)); }
      const bob = Math.sin(t * 0.5) * 0.35, hz = mix(23, -13, smooth(0.5, 3.6, s)), hy = mix(27, 1.5, smooth(1.2, 4.1, s)) + bob * 0.6 - 2 * sound * (s < 0.5 ? 1 : 0);
      [0, 1, 2].forEach((i) => { const x = [20, -34, 76][i], z = i === 0 ? hz : [16, 22][i - 1] + 5 * Math.sin(t * 0.11 + i * 2), h = i === 0 ? hy : 17 + 5 * Math.sin(t * 0.17 + i); trolley.put(i, x, 0, z); spreader.put(i, x, h + 2.62, z + bob * (i ? 0 : 0.3)); for (let j = 0; j < 4; j++) ropes.set(i * 4 + j, M.compose(P.set(x + (j % 2 ? 1 : -1) * 0.9, h + 4, z + (j > 1 ? 0.5 : -0.5)), Q.identity(), K.set(1, 29.4 - h, 1))); });
      K.set(1, 1, 1); if (hang) load.put(0, 20, hy, hz + bob * 0.3, 0.02 * Math.sin(t * 0.4));
      // The ship leaves once the load is delivered.
      const away = smooth(8.4, 10, s), sx = mix(-8, -84, away), sz = mix(19.5, 142, away * away), sr = 0.5 * away; if (Math.abs(away - last.b) > 1e-4) { last.b = away; ship.put(0, sx, 0, sz, Math.PI * 0 + sr); const c = Math.cos(sr), n = Math.sin(sr); cargo.forEach(([x, h, z], i) => deck.put(i, sx + x * c + z * n, h, sz - x * n + z * c, sr)); }

      // ---- everything else on the road ----
      const ML = mway.getLength(); for (let i = 0; i < CARS; i++) { const way = i % 2 ? 1 : -1, lane = (i >> 1) % 2 ? 10.6 : 4.4, v = lane > 8 ? 25 : 31, q = ((i * 137.5 + way * t * v) % ML + ML) % ML; const p = mway.getPointAt(q / ML, P), tn = mway.getTangentAt(q / ML, D), l = Math.hypot(tn.x, tn.z), x = p.x + (tn.z / l) * -lane * way, z = p.z + (tn.x / l) * lane * way; cars.put(i, x, 0.03, z, Math.atan2(-tn.x * way, -tn.z * way)); }
      for (let i = ROAD; i < N; i++) { const way = i % 2 ? 1 : -1, q = ((i * 211 + way * t * 22) % ML + ML) % ML, p = mway.getPointAt(q / ML, P), tn = mway.getTangentAt(q / ML, D), l = Math.hypot(tn.x, tn.z); artic(i, p.x + (tn.z / l) * -10.8 * way, 0.03, p.z + (tn.x / l) * 10.8 * way, Math.atan2(-tn.x * way, -tn.z * way)); }

      const lit = s > 6.5 && s < 9.7, bank: V3 = [mix(0.0105, 0.82, lit || s >= 9.7 ? smooth(6.5, 6.85, s) : 0), mix(0.0085, 0.75, smooth(6.5, 6.85, s)), mix(0.0075, 0.625, smooth(6.5, 6.85, s))], pale = smooth(6.5, 6.85, s), wide = during(3.5, 4, 5.3, 5.7, s) + during(6.4, 7, 7.3, 7.7, s) + during(8.4, 9, 9.3, 9.7, s), one = during(2.5, 2.9, 3.1, 3.5, s) + inside;
      T.ride(f, { side: 0.95, foot: 0.94, near: mix(mix(1.5, 16, clamp(wide)), 0.3, clamp(one)), far: mix(mix(11, 90, clamp(wide)), 2.2, clamp(one)), colour: bank, left: [0.37, 0.62], right: [0.37, 0.62], low: [0.24, 0.40] }, (m) => {
        if (inside <= 0) return; const c = Math.cos(head), n = Math.sin(head), loc = (x: number, h: number, z: number, o: Vector3) => o.set(at.x + x * c + z * n, y + h, at.z - x * n + z * c);
        m.eye.lerp(loc(-0.46, 2.86 + 0.006 * Math.sin(t * 9), -3.3, E), inside); m.aim.lerp(loc(m.portrait > 0.5 ? -0.16 : -0.34, 2.72 + 0.24 * m.portrait, -4.3, A), inside); });
      seat.visible = aboard; if (aboard) { seat.position.set(at.x + -0.46 * Math.cos(head) + -3.3 * Math.sin(head), y + 2.86, at.z + 0.46 * Math.sin(head) + -3.3 * Math.cos(head)); seat.rotation.y = head; }
      ping.value.set(at.x, s > 6.3 && s < 7.7 ? 1 : 0, at.z); rain.gain.value = w; rain.mesh.visible = w > 0.02; rain.mesh.position.set(0, 0, 0); birds.mesh.visible = d > 0.6;

      // ---- the light ----
      const m = smooth(0.3, 0.72, d), n = 1 - smooth(0.28, 0.62, d); air.sun.value.set(-0.62, mix(0.10, 0.34, smooth(0.5, 1, d)), mix(0.5, 0.62, m)).normalize(); if (s > 9.5) air.sun.value.set(-0.66, 0.15, 0.7).normalize();
      if (n > 0.55) sun.position.copy(sun.target.position).add(E.set(-46, 78, 62)); sun.intensity = mix(1.15, 3.6, m); sun.color.setRGB(mix(0.55, 1, m), mix(0.68, mix(0.72, 0.88, smooth(0.7, 1, d)), m), mix(0.95, mix(0.42, 0.68, smooth(0.7, 1, d)), m)); fill.intensity = mix(0.62, 1.05, m); fill.color.setRGB(mix(0.42, 0.72, m), mix(0.50, 0.76, m), mix(0.66, 0.80, m)); fill.groundColor.setRGB(mix(0.22, 0.42, m), mix(0.17, 0.35, m), mix(0.12, 0.27, m));
      const soft = 1 - clamp(wide) * 0.75; air.body.value.set(mix(mix(0.0042, 0.012, w), 0.0026, m) * soft, 0.02, 0, 14); air.colour.value.setRGB(mix(0.055, 0.66, m), mix(0.058, 0.56, m), mix(0.070, 0.48, m)); air.glow.value.setRGB(mix(0.30, 1.0, m), mix(0.17, 0.72, m), mix(0.09, 0.44, m));
      look.exposure = mix(1.18, 1.0, m); look.contrast = 0.36; look.saturation = 1.08; look.vignette = 0.16 * (1 - pale); look.veilColour.setRGB(mix(0.0105, 0.83, pale), mix(0.0085, 0.765, pale), mix(0.0075, 0.65, pale));
      const k = during(0.3, 0.8, 1.2, 1.7, s), q = 1 - smooth(0.3, 0.6, s); if (q > 0) T.lamp(0, -6, 26, 62, 5.2 * q, 3.9 * q, 2.5 * q, 0.00035); else T.lamp(0, 7.6, 5.8, -139.6, 3.6 * k, 2.4 * k, 1.2 * k, 0.12); const c = during(2.3, 2.8, 3.2, 3.6, s); T.lamp(1, 31.6, 4.2, -151.2, 5.5 * c, 3.7 * c, 2.0 * c, 0.14); T.lamp(2, 13.6, 2.6, -184, 2.4 * hazard.value * during(1.5, 1.9, 2.2, 2.6, s), 0.8 * hazard.value * during(1.5, 1.9, 2.2, 2.6, s), 0.1, 0.05);
      sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
      const sea = T.camera.position.z > -30; water.visible = sea || s > 8.4; if (sea) T.reflect([water, rain.mesh]);
    },
    dispose: T.dispose,
  };
}
const step = (v: number) => (v > 0 ? 1 : 0);
