/**
 * "The blueprint of belief" (/manifesto).
 *
 * A drawing the size of a field, and the building that stands up out of it: one part for
 * each belief. The steps are there before the ink is dry. One column is set, and the row
 * follows it. Two halves of an arch meet at a stone. A tower goes up block by block beside
 * a line that hangs still. The ground opens and shows what it all rests on. Then the room
 * with a desk in it, and past the walls a thousand small buildings, for the thousand teams.
 *
 * Metres. The building runs along -z on a floor 3 m above the field; `uDraw` is how far the
 * ink has got. Each part rises by its own height, so a part at nothing is only its drawing.
 * Parts: tools/worlds/blueprint.py.
 */
import { BoxGeometry, CylinderGeometry, Matrix4, PlaneGeometry, Quaternion, Vector3 } from "three";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, type StopAt, type V3, view } from "../set";

type Stop = { cam: StopAt; sun: V3; night: number };
const S: Stop[] = [
  { cam: view([21, 30, 47], [-3, 0, -38], 0.36, { fov: 42, up: 0.02, tall: { eye: [6, 24, 62], at: [0, 0, -26], fov: 52 } }), sun: [-0.72, 0.24, -0.42], night: 0 }, // arrival
  { cam: view([-10, 3, 18], [3.4, 2.4, 0], 0.34, { fov: 42, tall: { eye: [-8, 4.6, 22], at: [3.4, 2, 0], fov: 50 } }), sun: [-0.55, 0.46, 0.55], night: 0 }, // ideas do not wait
  { cam: view([4, 4.8, -1.5], [-13.4, 7.2, -26], -0.36, { fov: 48, tall: { eye: [0, 5, 3], at: [-9, 7, -30], fov: 56 } }), sun: [-0.5, 0.62, 0.42], night: 0 }, // AI amplifies
  { cam: view([-3.5, 4.9, -36], [0.5, 10.4, -64], 0.34, { fov: 48, tall: { eye: [0, 5.4, -30], at: [0, 9.5, -64], fov: 54 } }), sun: [-0.5, 0.6, 0.5], night: 0 }, // co-founders
  { cam: view([-20.5, 5.6, -9], [-32.4, 10.6, -36], -0.36, { fov: 50, tall: { eye: [-22, 6, -2], at: [-32, 10, -36], fov: 56 } }), sun: [0.3, 0.62, 0.6], night: 0 }, // speed
  { cam: view([50, 7.5, -24], [20, 0.5, -36], 0.36, { fov: 48, tall: { eye: [56, 9, -30], at: [18, 0.5, -34], fov: 54 } }), sun: [0.62, 0.55, 0.42], night: 0 }, // bootstrapped
  { cam: view([-1.4, 4.6, -80.4], [1.2, 8.2, -90], 0.32, { fov: 66, tall: { eye: [0, 5.2, -80.4], at: [0.9, 4.6, -90], fov: 58 } }), sun: [0.22, 0.9, 0.24], night: 0 }, // the promise
  { cam: view([0, 40, 66], [0, 6, -60], 0, { fov: 46, up: 0.16, tall: { eye: [0, 62, 86], at: [0, 0, -50], fov: 56 } }), sun: [-0.55, 0.045, -0.8], night: 1 }, // the mission
  { cam: view([-13, 1.8, 30], [2, 6.5, -6], 0.38, { fov: 44, tall: { eye: [-5, 3, 36], at: [0, 5, 0], fov: 54 } }), sun: [-0.55, 0.03, -0.8], night: 1 }, // join
];
const LAST = S.length - 1, COLS = 14, COURSES = 24, TX = -32, TZ = -36, HALL = -90, ARCH = -64;
const PIT = { x0: 19, x1: 43, z0: -58, z1: -10, deep: 8.4 };

export async function blueprint(kit: WorldKit): Promise<World> {
  const big = kit.tier === 2, draw = { value: 0 }, night = { value: 0 }, town = { value: 0 }, pulse = { value: new Vector3(0, 0, -1) };
  const stone = (c: string, w: number, h: number) => `{ vec2 q = vMetre / vec2(${w.toFixed(2)}, ${h.toFixed(2)}); q.x += 0.5 * mod(floor(q.y), 2.0); vec3 k = ${c} * (0.86 + 0.10 * h2(floor(q)) + 0.12 * n2(vMetre * 5.0) + 0.05 * n2(vMetre * 31.0)) * (1.0 - 0.34 * joint(q, 0.012)); k *= 1.0 - 0.16 * smoothstep(0.55, 0.85, n2(vec2(vMetre.x * 1.7, vWorld.y * 0.22) + 3.0)); diffuseColor.rgb = drawn(k, vMetre, vUp); }`;
  const T = await createSet(kit, "blueprint", {
    stops: S.map((q) => q.cam),
    far: 1500,
    sway: 0.4,
    decl: /* glsl */ `uniform float uDraw, uNight, uTown; varying float vUp; uniform vec3 uPulse;
      /** A part that has only begun to rise is still paper with ink on it. */
      vec3 drawn(vec3 k, vec2 q, float up) { float w = joint(q / vec2(0.9, 0.45), 0.02); return mix(mix(vec3(0.74, 0.69, 0.60), vec3(0.12, 0.10, 0.09), w * 0.7), k, smoothstep(0.35, 0.95, up)); }
      float ln(float d, float w) { float a = fwidth(d) + 1e-4, u = max(w, a * 0.55); return (1.0 - smoothstep(u, u + a, abs(d))) * clamp(0.35 + w * 1.8 / a, 0.0, 1.0) * clamp(3.0 - a * 1.6, 0.0, 1.0); }
      float box_(vec2 q, vec2 c, vec2 h) { vec2 d = abs(q - c) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
      float dash(float t, float l, float on) { return step(fract(t / l), on); }
      bool cell(vec2 q, out vec2 c) { c = floor(q / 16.0) * 16.0 + 8.0; return max(abs(c.x) - 64.0, max(c.y - 46.0, -134.0 - c.y)) > 0.0 && abs(c.x) < 420.0 && c.y > -560.0 && c.y < 110.0; }
      /** The drawing, looked straight down on. x: ink, y: red chalk, z: the thin guide lines. */
      vec3 plan(vec2 q) {
        float w = 0.075, k = 0.0, r = 0.0, g = joint(q / 4.0, 0.0045) * 0.55 + joint(q / 20.0, 0.0024);
        k = max(k, ln(box_(q, vec2(0.0, -55.0), vec2(19.0, 55.0)), w * 1.6)); k = max(k, ln(box_(q, vec2(0.0, -55.0), vec2(18.4, 54.4)), w * 0.6));
        if (abs(q.x) < 7.0 && q.y > 0.0 && q.y < 6.4) k = max(k, ln((fract(q.y / 0.42) - 0.5) * 0.42, w * 0.55)); k = max(k, ln(box_(q, vec2(0.0, 3.15), vec2(7.0, 3.15)), w)); k = max(k, ln(box_(vec2(abs(q.x), q.y), vec2(7.6, 3.3), vec2(0.6, 3.4)), w));
        if (q.y < -1.9 && q.y > -58.1) { vec2 c = vec2(abs(q.x) - 14.0, mod(q.y + 2.0, 4.0) - 2.0); float a = length(c); k = max(k, max(ln(a - 0.56, w), ln(box_(c, vec2(0.0), vec2(0.75)), w))); r = max(r, max(ln(c.x, 0.03) * step(abs(c.y), 1.3), ln(c.y, 0.03) * step(abs(c.x), 1.3)) * 0.8); }
        { vec2 c = q - vec2(0.0, ${ARCH}.0 + 5.4); float a = length(c), up = step(0.0, c.y); k = max(k, up * max(ln(a - 7.0, w), ln(a - 8.8, w))); if (c.y < 0.0 && c.y > -5.4) k = max(k, max(ln(abs(c.x) - 7.0, w), max(ln(abs(c.x) - 8.8, w), step(7.0, abs(c.x)) * step(abs(c.x), 8.8) * ln((fract(c.y / 1.08) - 0.5) * 1.08, w * 0.7)))); if (a > 7.0 && a < 8.8) k = max(k, up * ln(sin(atan(c.x, c.y) * 9.0) * a / 9.0, w * 0.7)); r = max(r, up * ln(a - 7.9, 0.03) * dash(atan(c.x, c.y) * 7.9, 1.0, 0.6)); k = max(k, ln(box_(vec2(abs(q.x), q.y), vec2(8.0, ${ARCH}.0), vec2(1.1, 1.3)), w)); }
        { vec2 c = q - vec2(0.0, ${HALL}.0); float a = length(c), t = atan(c.x, c.y); k = max(k, max(ln(a - 11.0, w * 1.5), ln(a - 12.3, w * 1.5))); k = max(k, ln(a - 2.3, w)); if (a > 2.3 && a < 11.0) k = max(k, ln(sin(t * 12.0) * a / 12.0, w * 0.6)); k = max(k, max(ln(a - 5.0, w * 0.6), max(ln(a - 7.2, w * 0.6), ln(a - 9.2, w * 0.6))) * dash(t * a, 0.8, 0.62)); r = max(r, ln(a - 15.0, 0.035)); }
        { vec2 c = abs(q - vec2(${TX}.0, ${TZ}.0)); k = max(k, max(ln(max(c.x, c.y) - 3.91, w * 1.5), ln(max(c.x, c.y) - 3.09, w * 1.5))); r = max(r, step(max(c.x, c.y), 3.09) * ln((c.x - c.y) * 0.707, 0.03)); r = max(r, ln(length(c) - 7.2, 0.03) * 0.8); }
        { vec2 a = vec2(${PIT.x0}.0, ${PIT.z0}.0), b = vec2(${PIT.x1}.0, ${PIT.z1}.0); float d = box_(q, (a + b) * 0.5, (b - a) * 0.5); r = max(r, ln(d, 0.06) * dash(q.x + q.y, 2.0, 0.62)); if (d < 0.0) k = max(k, ln((fract((q.x - q.y) / 3.0) - 0.5) * 3.0 * 0.707, 0.03) * 0.55); }
        float axis = dash(q.y, 5.0, 0.72) + dash(q.y - 4.0, 5.0, 0.08); r = max(r, ln(q.x, 0.035) * min(axis, 1.0) * step(q.y, 24.0)); r = max(r, ln(q.y - ${TZ}.0, 0.035) * dash(q.x, 5.0, 0.72) * step(abs(q.x), 46.0)); float C = length(q - vec2(0.0, -45.0)); r = max(r, ln(C - 58.0, 0.05)); r = max(r, ln(length(q - vec2(0.0, 3.0)) - 26.0, 0.035) * 0.8); r = max(r, ln((abs(q.x) - (q.y - 24.0) * -0.42) * 0.92, 0.03) * step(-70.0, q.y) * step(q.y, 24.0) * 0.7);
        if (abs(q.x + 23.0) < 0.9 && q.y > -110.0 && q.y < 0.0) k = max(k, max(ln(q.x + 23.0, w * 0.5), ln((fract(q.y / 4.0 + 0.5) - 0.5) * 4.0 + (q.x + 23.0), w * 0.5) * step(abs(q.x + 23.0), 0.5)));
        vec2 c; if (cell(q, c)) { k = max(k, ln(box_(q, c, vec2(5.0, 4.4)), w * 1.4)); g += joint(q / 16.0, 0.006); } else if (max(abs(q.x) - 64.0, max(q.y - 46.0, -134.0 - q.y)) > 0.0) g = 0.0;
        return vec3(k, r, g);
      }
      vec3 paper(vec2 q, vec3 base) { float d = length(q - vec2(2.0, 14.0)), lead = uDraw + 7.0 * (fbm(vec2(atan(q.x - 2.0, q.y - 14.0) * 2.0, 3.0)) - 0.5) - d, on = smoothstep(0.0, 1.5, lead), wet = smoothstep(9.0, 0.0, lead) * on; vec3 p = plan(q); float ring = uPulse.z >= 0.0 ? exp(-pow(length(q - uPulse.xy) - uPulse.z * 34.0, 2.0) * 0.12) * (1.0 - uPulse.z) : 0.0;
        vec3 k = mix(base, base * 0.72, p.z * 0.42 * smoothstep(-6.0, 4.0, lead + 12.0)); k = mix(k, mix(vec3(0.070, 0.066, 0.075), vec3(0.030, 0.028, 0.045), wet), clamp(p.x, 0.0, 1.0) * on * 0.92); return mix(k, vec3(0.62, 0.16, 0.065), clamp(p.y * on * 0.8 + ring * max(p.x, p.y), 0.0, 1.0)); }`,
    uniforms: { uDraw: draw, uNight: night, uTown: town, uPulse: pulse },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(d.y, 0.0), s = max(dot(d, uToSun), 0.0), low = 1.0 - smoothstep(0.14, 0.45, uToSun.y), to = 0.5 + 0.5 * dot(normalize(d.xz + 1e-4), normalize(uToSun.xz + 1e-4)); to *= to;
      vec3 day = mix(mix(vec3(0.78, 0.80, 0.77), vec3(1.05, 0.78, 0.50), low * to), mix(vec3(0.13, 0.33, 0.48), vec3(0.26, 0.40, 0.50), low), smoothstep(0.0, 0.55, y)), eve = mix(mix(vec3(0.22, 0.17, 0.20), vec3(1.25, 0.46, 0.17), to), mix(vec3(0.030, 0.048, 0.085), vec3(0.075, 0.095, 0.15), to), smoothstep(0.0, 0.40, y));
      vec3 c = mix(day, eve, uNight); float k = clouds(d, 0.40, uTime * 0.002); c = mix(c, mix(vec3(0.96, 0.92, 0.85), mix(vec3(0.12, 0.10, 0.13), vec3(1.0, 0.36, 0.18), to * 0.8), uNight), k * 0.6); c += stars(d) * uNight * smoothstep(0.12, 0.45, y) * (1.0 - k) * 1.3; c += vec3(1.0, 0.74, 0.44) * (pow(s, 30.0) * 0.26 + pow(s, 600.0) * 5.0) * mix(1.0, 0.6, uNight); return c; }`,
    ground: [0.42, 0.38, 0.32],
    dresses: {
      field: { colour: 0xffffff, flat: true, grain: "{ vec2 q = vWorld.xz; float n = fbm(q * 0.03), m = n2(q * 0.7), g = n2(q * 9.0) * 0.6 + n2(q * 27.0) * 0.4; vec3 k = mix(vec3(0.72, 0.645, 0.52), vec3(0.60, 0.52, 0.40), smoothstep(0.35, 0.65, n)) * (0.84 + 0.12 * m + 0.14 * g); float far = smoothstep(130.0, 420.0, length(q - vec2(0.0, -60.0))); k = mix(k, vec3(0.40, 0.40, 0.29) * (0.7 + 0.5 * m), far * 0.75); diffuseColor.rgb = paper(q, k); }", glow: "{ vec2 c; if (uNight > 0.01 && cell(vWorld.xz, c)) { float d = length(vWorld.xz - c - vec2(0.0, 5.4)); own = vec3(0.85, 0.36, 0.11) * exp(-d * d * 0.09) * uNight * smoothstep(0.7, 1.0, clamp(uTown * 2.4 - length(c - vec2(0.0, -40.0)) / 330.0, 0.0, 1.0)); } }" },
      podium: { colour: 0xffffff, rough: 0.5, shine: 0.25, flat: true, vert: "varying float vUp;", move: "vUp = length(toWorld[1].xyz);", grain: "{ vec2 q = vWorld.xz; vec2 s = q / 2.0; vec3 k = vec3(0.70, 0.61, 0.48) * (0.86 + 0.12 * h2(floor(s)) + 0.1 * n2(q * 6.0)) * (1.0 - 0.3 * joint(s, 0.006)); vec3 p = plan(q); k = mix(k, vec3(0.13, 0.11, 0.10), p.x * 0.55); k = mix(k, vec3(0.60, 0.17, 0.07), p.y * 0.5); if (normalize(vNormal).y < 0.5 && vWorld.y < 2.95) k = vec3(0.64, 0.585, 0.49) * (0.8 + 0.2 * n2(vWorld.xz * 2.0 + vWorld.y)) * (1.0 - 0.4 * joint(vec2((vWorld.x + vWorld.z) / 1.6 + 0.5 * mod(floor(vWorld.y), 2.0), vWorld.y), 0.012)); diffuseColor.rgb = k; }" },
      lime: { colour: 0xffffff, rough: 0.85, vert: "varying float vUp;", move: "vUp = length(toWorld[1].xyz);", grain: stone("vec3(0.70, 0.575, 0.42)", 1.5, 0.75) }, smooth: { colour: 0xffffff, rough: 0.6, shine: 0.2, vert: "varying float vUp;", move: "vUp = length(toWorld[1].xyz);", grain: "{ vec3 k = vec3(0.78, 0.67, 0.52) * (0.86 + 0.12 * n2(vMetre * 2.3) + 0.08 * n2(vMetre * 17.0)); diffuseColor.rgb = drawn(k, vMetre, vUp); }" },
      roof: { colour: 0xffffff, rough: 0.6, shine: 0.2, vert: "varying float vUp; uniform float uTown;", move: "{ vec2 c = toWorld[3].xz; vUp = 1.0; if (max(abs(c.x) - 60.0, max(c.y - 40.0, -130.0 - c.y)) > 0.0) { float t = clamp(uTown * 2.4 - length(c - vec2(0.0, -40.0)) / 330.0, 0.0, 1.0); transformed.y *= max(0.004, t * t * (3.0 - 2.0 * t)); } else vUp = length(toWorld[1].xyz); }", grain: "{ vec2 q = vMetre / vec2(0.8, 0.5); diffuseColor.rgb = drawn(vec3(0.27, 0.325, 0.29) * (0.7 + 0.3 * h2(floor(q)) + 0.25 * n2(vMetre * 1.7)) * (1.0 - 0.35 * joint(q, 0.03)), vMetre, vUp); }" },
      city: { colour: 0xffffff, rough: 0.8, vert: "varying float vUp; uniform float uTown;", move: "{ vec2 c = toWorld[3].xz; float t = clamp(uTown * 2.4 - length(c - vec2(0.0, -40.0)) / 330.0, 0.0, 1.0); vUp = t; transformed.y *= max(0.004, t * t * (3.0 - 2.0 * t)); }", grain: "vec3 wd = windows(vMetre + vec2(0.0, 0.2), vec2(2.3, 2.7), vec2(1.35, 1.35)); { float r = h2(floor(vOwn.xz / 7.0)); vec3 k = (r < 0.4 ? vec3(0.62, 0.55, 0.45) : r < 0.65 ? vec3(0.52, 0.43, 0.34) : r < 0.85 ? vec3(0.44, 0.30, 0.22) : vec3(0.42, 0.44, 0.41)) * (0.84 + 0.2 * n2(vMetre * 1.4) + 0.08 * n2(vMetre * 6.0)); k *= 1.0 + 0.14 * step(fract(vMetre.y / 2.7), 0.07); k = mix(k, vec3(0.055, 0.065, 0.080), wd.x); diffuseColor.rgb = drawn(k, vMetre, vUp); }",
        // One lit room here and there, some with the blind down, and what the street lamps throw up the walls.
        glow: "{ float r = h1(wd.y * 51.0 + vOwn.x * 0.7 + vOwn.z * 0.31), done = uNight * smoothstep(0.8, 1.0, vUp), up = fract((vMetre.y + 0.2) / 2.7); own = mix(vec3(1.9, 0.92, 0.32), vec3(1.5, 1.05, 0.62), h1(r * 17.0)) * wd.x * step(0.66, r) * (0.35 + 0.75 * h1(r * 41.0)) * (0.6 + 0.6 * up) * done; own += diffuseColor.rgb * vec3(1.35, 0.62, 0.24) * exp(-max(vWorld.y, 0.0) * 0.30) * done; }" },
      timber: { colour: 0x9a7647, rough: 0.8, grain: "diffuseColor.rgb *= 0.64 + 0.3 * n2(vMetre * vec2(1.6, 26.0)) + 0.2 * n2(vMetre * 5.0);" }, oak: { colour: 0x7c5230, rough: 0.45, shine: 0.3, grain: "diffuseColor.rgb *= 0.62 + 0.4 * n2(vMetre * vec2(2.0, 30.0));" }, iron: { colour: 0x34322f, rough: 0.5, metal: 0.4, shine: 0.4 }, brass: { colour: 0xb4925a, rough: 0.3, metal: 0.9, shine: 0.9 }, line: { colour: 0x2a211c }, chalk: { colour: 0xa8381a },
      lamp: { colour: 0xffe3b0, glow: "own = vec3(5.2, 2.6, 0.95) * max(uNight, 0.12);" }, page: { colour: 0xf3ecdc, sides: true, grain: "{ float l = step(0.5, fract(vMetre.y * 15.0)) * step(0.1, vMetre.x) * step(vMetre.x, 0.62 + 0.28 * h1(floor(vMetre.y * 15.0))) * step(0.2, vMetre.y) * step(vMetre.y, 0.9); diffuseColor.rgb *= 1.0 - 0.6 * l; }" },
      leaf: { colour: 0xffffff, sides: true, thin: 0.3, move: "transformed.x += 0.05 * sin(uTime + toWorld[3].z) * smoothstep(1.0, 7.0, position.y);", grain: "diffuseColor.rgb = mix(vec3(0.055, 0.095, 0.045), vec3(0.14, 0.17, 0.065), vMetre.x) * (0.7 + 0.5 * vMetre.y);" }, bark: { colour: 0x54422f },
      rubble: { colour: 0xffffff, rough: 0.9, grain: "diffuseColor.rgb = vec3(0.56, 0.50, 0.41) * (0.62 + 0.4 * n2(vMetre * 3.0) + 0.2 * n2(vMetre * 13.0));" },
      earth: { colour: 0xffffff, rough: 1, flat: true, grain: "{ vec2 q = vec2(vWorld.x + vWorld.z, vWorld.y); float n = fbm(q * vec2(0.22, 0.5)), y = vWorld.y + 1.1 * (n - 0.5); vec3 k = mix(vec3(0.30, 0.205, 0.125), vec3(0.42, 0.30, 0.18), smoothstep(-2.2, -1.6, y)); k = mix(k, vec3(0.50, 0.40, 0.27), smoothstep(-5.4, -5.9, y)); k = mix(k, vec3(0.145, 0.10, 0.062), smoothstep(-0.75, -0.45, y)); k *= 0.66 + 0.4 * n2(q * 2.6) + 0.25 * n2(q * 11.0); float peb = smoothstep(0.80, 0.86, n2(q * 4.6 + 3.0)) * step(y, -1.6); k = mix(k, vec3(0.58, 0.52, 0.43) * (0.7 + 0.4 * n2(q * 20.0)), peb * 0.8); k *= 1.0 - 0.35 * joint(vec2(q.y * 0.9 + 0.12 * n, 0.5), 0.02); diffuseColor.rgb = k; }" },
    },
    sun: { dir: S[0].sun, colour: 0xfff0d6, power: 3.4, reach: 46 },
    fill: { sky: 0xb4c2c6, ground: 0x8a7a62, power: 1 },
    lamps: 3,
    finish: { shafts: big ? 0.05 : 0, density: `float density(vec3 p) { float a = length(p.xz - vec2(0.0, ${HALL}.0)); return smoothstep(10.9, 10.3, a) * smoothstep(22.5, 20.0, p.y) * smoothstep(3.0, 4.0, p.y); }`, bloom: 0.4, knee: 1.1, reach: 30 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(7);

  // ---- the field, with a piece of it that can go down ----
  const { x0, x1, z0, z1, deep } = PIT; T.land("field", -900, x0, -900, 900); T.land("field", x1, 900, -900, 900); T.land("field", x0, x1, -900, z0); T.land("field", x0, x1, z1, 900); const lid = T.land("field", x0, x1, z0, z1);
  const wall = (w: number, x: number, z: number, ry: number) => { const m = T.own(new PlaneGeometry(w, deep + 0.1).rotateY(ry), "earth", false); m.position.set(x, -deep / 2, z); return m; };
  const cut = [wall(z1 - z0, x0, (z0 + z1) / 2, Math.PI / 2), wall(z1 - z0, x1, (z0 + z1) / 2, -Math.PI / 2), wall(x1 - x0, (x0 + x1) / 2, z0, 0), wall(x1 - x0, (x0 + x1) / 2, z1, Math.PI)], footings = T.place("footing", Array.from({ length: 6 }, (_, i) => [x0 - 0.35, 0.02, -14 - i * 8]));

  // ---- the building ----
  const podium = T.own(new BoxGeometry(38, 3, 110).translate(0, 1.5, 0), "podium"), steps = T.many("steps", 1), columns = T.many("column", COLS * 2), beams = T.many("beam", COLS * 2), halves = T.many("halfarch", 2), key = T.many("keystone", 1), belfry = T.many("belfry", 1), hall = T.many("hall", 1); podium.position.z = -55;
  type Block = { x: number; y: number; z: number; r: number }; const wallOf: Block[] = [], e = 3.5;
  for (let c = 0; c < COURSES; c++) for (let side = 0; side < 4; side++) for (let i = 0; i < 4; i++) { const front = side === 0; if (front && ((i === 1 && c === 11) || (i === 2 && c === 18) || (i === 2 && c === 5))) continue; const way = c % 2 ? -1 : 1, a = (side * Math.PI) / 2, px = way * (-3.045 + i * 1.75), co = Math.cos(a), n = Math.sin(a), pz = e; wallOf.push({ x: px * co + pz * n, y: c * 0.725, z: -px * n + pz * co, r: a }); }
  const blocks = T.many("block", wallOf.length), scaffold = T.place("scaffold", [[9.6, 0, 1.4, Math.PI / 2], [9.6, 0, 4.9, Math.PI / 2], [TX + 5.4, 0, TZ - 1.8, Math.PI / 2], [TX + 5.4, 0, TZ + 1.8, Math.PI / 2], [TX + 5.4, 6.6, TZ - 1.8, Math.PI / 2], [TX + 5.4, 6.6, TZ + 1.8, Math.PI / 2]]);
  T.place("level", [[4.2, 0, 27, 0.4, 1.25], [-25, 0, -17, 2]]); T.place("peg", [...Array.from({ length: 12 }, (_, i) => [(i % 2 ? 1 : -1) * 19.6, 0, 1 - Math.floor(i / 2) * 11]), [0, 0, 24], [-9, 0, 10], [9, 0, 10], [-46, 0, -36], [46, 0, -36]]);
  T.own(new CylinderGeometry(0.02, 0.02, 1, 5), "line", false).position.set(-9, 0.56, 10); const bob = T.one("bob"), cord = T.own(new CylinderGeometry(0.012, 0.012, 13.4, 5), "line", false); bob.position.set(TX + 4.5, 1.0, TZ + 4.4); cord.position.set(TX + 4.5, 8.55, TZ + 4.4);
  const desk = T.place("desk", [[1.3, 3, HALL - 0.6, 0.35, 1.05]]); const lamps = T.place("lamppost", [[-10, 0, 8.4], [10, 0, 8.4], [-17, 3, -2], [17, 3, -2], ...[-18, -34, -50].flatMap((z) => [[-10.6, 3, z], [10.6, 3, z]]), [-16.6, 3, -74], [16.6, 3, -74]], false), trees = T.many("cypress", 12);
  const TREES = [[-25, -58], [-25, -70], [-25, -82], [-25, -94], [-25, -106], [47, -2], [47, -66], [47, -78], [47, -90], [47, -102], [25, -70], [25, -90]];

  // ---- a thousand small buildings, on the thousand nearest plots ----
  const homes: ReturnType<typeof T.place>[] = [];
  // Quarters: low and gabled in places, up to six storeys in others, so the roofs make a skyline.
  const rise = (x: number, z: number, r: number) => { const k = mix(0.88, 1.14, rnd()), here = 0.5 + 0.5 * Math.sin(x * 0.017 + 1.3) * Math.cos(z * 0.021 - 0.4); return [k, k * (r >= 0.5 && r < 0.75 ? mix(0.75, 2.1, here * rnd() + 0.25 * here) : mix(0.9, 1.35, here * rnd()))]; };
  { const plots: [number, number][] = []; for (let x = -416 + 8; x < 420; x += 16) for (let z = -552; z < 110; z += 16) { if (Math.max(Math.abs(x) - 64, Math.max(z - 46, -134 - z)) > 0) plots.push([x, z]); }
    plots.sort((a, b) => Math.hypot(a[0], a[1] + 130) - Math.hypot(b[0], b[1] + 130)); const kinds: number[][][] = [[], [], []]; plots.slice(0, 1000).forEach(([x, z]) => { const r = rnd(); kinds[r < 0.5 ? 0 : r < 0.75 ? 1 : 2].push([x, 0, z, rnd() < 0.5 ? 0 : Math.PI, ...rise(x, z, r)]); });
    homes.push(...["home_a", "home_b", "home_c"].map((h, i) => T.place(h, kinds[i], false))); }
  const dust = T.motes({ count: big ? 260 : 120, box: [16, 12, 16], size: 0.016, colour: [1.0, 0.84, 0.6], drift: [0.03, 0.02, 0.01], wander: 0.4, gain: 0 }), birds = T.flock({ count: 18, at: [-6, 22, -30], round: 26, size: 0.8, colour: [0.2, 0.18, 0.16] });

  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), K = new Vector3(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Q2 = new Quaternion();
  let now = 0, wave = 9, ring = -1, still = "", beat = 0, tap = 0; const by = (n: number) => () => Math.abs(now - n) < 0.42;
  const spread = (x: number, z: number) => () => { ring = 0; pulse.value.set(x, z, 0); };
  const things: Thing[] = [
    { at: new Vector3(-2, 0, -22), r: 24, hover: 0, on: by(0), act: spread(0, -24) }, { at: new Vector3(2, 1, 2), r: 8, hover: 0, on: by(1), act: spread(0, 8) }, { at: new Vector3(-13, 7, -22), r: 8, hover: 0, on: by(2), act: () => { wave = 0; } },
    { at: new Vector3(0, 11, ARCH), r: 9, hover: 0, on: by(3), act: () => { tap = 1; } }, { at: new Vector3(TX, 9, TZ), r: 9, hover: 0, on: by(4), act: () => { tap = 1; } },
  ];
  sun.shadow.autoUpdate = false; const NIGHT = S.map((q) => q.night), DIR = [0, 1, 2].map((i) => S.map((q) => q.sun[i]));
  const back = (t: number) => { const u = clamp(t) - 1; return 1 + 1.9 * u * u * u + 0.9 * u * u; };

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, ideas: [0.98, 1.06], ai: [1.95, 2.08], partners: [2.94, 3.06], speed: [3.92, 4.08], proud: [4.94, 5.06], promise: 6, mission: [6.95, 7.08], close: 8 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, dt = f.probe ? 0 : f.dt, n = along(NIGHT, s);
      draw.value = (f.probe ? 104 : 30 + 74 * smooth(0, 5, t)) + 110 * smooth(0.1, 1.9, s) + 700 * smooth(5.6, 6.8, s); night.value = n; town.value = smooth(6.25, 7.05, s); homes.forEach((h) => h.show(s > 6.2));
      if (ring >= 0) { ring += dt / 2.4; pulse.value.z = ring >= 1 ? (ring = -1) : ring; } wave += dt; tap = Math.max(0, tap - dt * 0.7);

      // ---- what has risen by now ----
      const tag = `${s.toFixed(4)}|${wave < 4 ? wave.toFixed(2) : ""}|${tap.toFixed(2)}`;
      if (tag !== still || f.probe) { still = tag;
        const up = Math.max(0.002, smooth(1.15, 1.6, s)); podium.scale.y = up; podium.visible = s > 1.15; steps.put(0, 0, 0, 0, 0, 1, Math.max(0.004, back((s - 0.35) / 0.55)));
        for (let i = 0; i < COLS; i++) for (const side of [0, 1]) { const j = i * 2 + side, first = i === 2 && side === 0, w = first ? smooth(1.45, 1.66, s) : smooth(1.68 + i * 0.022 + side * 0.02, 1.86 + i * 0.022 + side * 0.02, s), hop = wave < 4 ? 0.5 * during(0, 0.18, 0.2, 0.5, wave - i * 0.09) : 0, z = -4 - i * 4; columns.put(j, side ? 14 : -14, 3 * up + hop, z, 0, 1, Math.max(0.003, w)); beams.put(j, side ? 14 : -14, 12 + 7 * (1 - smooth(2.1 + i * 0.02, 2.4 + i * 0.02, s)) + hop, z, 0, Math.max(0.001, smooth(2.08 + i * 0.02, 2.16 + i * 0.02, s))); }
        [0, 1].forEach((i) => { const w = i ? smooth(2.62, 2.9, s) : smooth(2.3, 2.62, s), lean = (1 - w) * (Math.PI / 2); halves.set(i, M.compose(P.set(i ? 8 : -8, 3 * up + 0.02 + (1 - w) * 1.3, ARCH), Q.setFromAxisAngle(X, lean).multiply(Q2.setFromAxisAngle(Y, i ? Math.PI : 0)), K.setScalar(up > 0.5 ? 1 : 0.001))); });
        { const w = smooth(2.86, 3.0, s); key.put(0, 0, 8.4 + 5 * (1 - w) + 0.5 * Math.sin(tap * Math.PI) * tap, ARCH, 0, w > 0 ? 1 : 0.001); }
        wallOf.forEach((b, i) => { const at = 3.12 + (i / wallOf.length) * 0.78, w = clamp((s - at) / 0.05), k = w * w * (3 - 2 * w), hop = tap > 0 && Math.abs(s - 4) < 0.5 ? 0.25 * Math.max(0, Math.sin((1 - tap) * 9 - b.y * 0.35)) * tap : 0; M.compose(P.set(TX + b.x, b.y + (1 - k) * 3.2 + hop * (b.y / 17), TZ + b.z), Q.setFromAxisAngle(Y, b.r), K.setScalar(w > 0 ? 1 : 0.0001)); blocks.set(i, M); });
        belfry.put(0, TX, COURSES * 0.725 + 6 * (1 - smooth(3.9, 4.0, s)), TZ, 0, s > 3.89 ? 1 : 0.001);
        const down = smooth(4.25, 4.85, s); lid.position.y = -deep * down; cut.forEach((c) => (c.visible = down > 0.001)); footings.show(down > 0.001); hall.put(0, 0, 3, HALL, 0, 1, Math.max(0.003, smooth(4.5, 5.3, s))); trees.show(s > 3.6); scaffold.show(s > 0.35 && s < 5.6);
        TREES.forEach(([x, z], i) => trees.put(i, x, 0, z, i, 1, Math.max(0.002, smooth(3.6 + i * 0.04, 4.2 + i * 0.04, s)))); lamps.show(s > 5.4); desk.show(s > 5.2);
      }
      bob.rotation.z = 0; dust.gain.value = during(5.5, 5.9, 6.1, 6.4, s) * 0.5; dust.mesh.visible = dust.gain.value > 0.01; birds.mesh.visible = s < 5.4;

      // ---- the light ----
      const pale = 1 - smooth(5.35, 5.7, s), fly = 1 - smooth(0.2, 0.8, s) + during(6.4, 6.9, 7.1, 7.6, s), room = during(5.55, 5.85, 6.15, 6.4, s);
      air.sun.value.set(along(DIR[0], s), along(DIR[1], s), along(DIR[2], s)).normalize();
      T.ride(f, (m) => { m.eye.y += 13 * during(4.05, 4.4, 4.6, 4.95, s); m.eye.z += 5 * during(5.05, 5.4, 5.5, 5.9, s); });
      const h = air.sun.value.y, gold = 1 - smooth(0.16, 0.5, h); if (n > 0.6) sun.position.copy(sun.target.position).add(P.set(60, 80, 56));
      sun.intensity = mix(mix(4.1, 3.8, gold), 0.62, smooth(0.35, 0.8, n)) * (1 - 0.7 * during(0.4, 0.55, 0.6, 0.8, n)) * mix(1, 1.25, room); sun.color.setRGB(mix(1, 0.56, n), mix(mix(0.93, 0.76, gold), 0.68, n), mix(mix(0.82, 0.50, gold), 1, n));
      fill.intensity = mix(mix(0.72, 0.72, n), 0.42, room); fill.color.setRGB(mix(0.70, 0.40, n), mix(0.77, 0.45, n), mix(0.82, 0.62, n)); fill.groundColor.setRGB(mix(0.56, 0.22, n), mix(0.49, 0.18, n), mix(0.40, 0.15, n));
      air.body.value.set(mix(0.0016, 0.0024, n) * (1 - 0.4 * clamp(fly)) * (1 - room), 0.02, 0, 24); air.colour.value.setRGB(mix(0.80, 0.11, n), mix(0.76, 0.095, n), mix(0.69, 0.13, n)); air.glow.value.setRGB(mix(1, 0.62, n), mix(mix(0.88, 0.72, gold), 0.24, n), mix(mix(0.72, 0.42, gold), 0.10, n));
      look.exposure = mix(mix(0.86, 1.2, n), 1.1, room); look.contrast = mix(0.46, 0.36, n); look.saturation = 1.14; look.vignette = 0.16 * (1 - pale); look.shafts = big ? 0.045 * room : 0;
      if (room > 0) { T.lamp(0, 1.3, 15, HALL, 2.6 * room, 2.0 * room, 1.3 * room, 0.03); T.lamp(1, 0.7, 4.4, HALL - 0.3, 1.1 * room, 0.6 * room, 0.22 * room, 0.35); T.lamp(2, 0, 3.4, HALL - 1, 1.5 * room, 1.15 * room, 0.75 * room, 0.05); }
      else { const l = n * smooth(6.4, 6.8, s); T.lamp(0, 0, 9, HALL + 4, 5 * l, 2.6 * l, 0.95 * l, 0.02); T.lamp(1, 0, 8, -26, 3.0 * l, 1.6 * l, 0.62 * l, 0.012); T.lamp(2, 0, 4.6, 8, 2.8 * l, 1.45 * l, 0.55 * l, 0.035); }
      sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
    },
    dispose: T.dispose,
  };
}
