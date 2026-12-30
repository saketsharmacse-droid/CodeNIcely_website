/**
 * "A day inside the studio" (/what-its-like).
 *
 * One room, one table, and the light going round it. It is before sunrise when
 * you come in. Seven weeks pass like the hours of that day: cups and a notebook,
 * a wall of cards, a lighthouse that is built on the table stage by stage and lit
 * when the sun has gone. Then an ordinary day runs from nine to six while you
 * watch from the corner, and the room stays lit into the evening.
 *
 * Metres; the room is 16 by 12, windows at -z, board on +x, shelves on -x, door
 * at +z. Time is counted in days: 0 is midnight before, 1 the midnight after.
 * Parts: tools/worlds/studio.py.
 */
import { AdditiveBlending, BoxGeometry, ConeGeometry, Group, Mesh, ShaderMaterial, Vector3 } from "three";
import { AIR_GLSL, airUniforms } from "../air";
import type { Thing, World, WorldKit } from "../runtime";
import { along, alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const STOPS = [
  view([-4.4, 1.75, 5.0], [0.5, 1.45, -1.4], 0.34, { fov: 46, tall: { eye: [-1.6, 1.7, 5.4], fov: 62 } }),
  view([-3.0, 1.7, 4.2], [0.3, 1.45, -1.6], -0.36, { fov: 46, tall: { eye: [-1.2, 1.7, 4.8], fov: 62 } }),
  view([-3.5, 1.5, 1.75], [-1.0, 0.9, -0.1], 0.42, { fov: 42, tall: { eye: [-2.9, 1.7, 1.7], fov: 60 } }),
  view([2.5, 1.7, 1.3], [7.9, 2.15, -0.1], -0.42, { fov: 44, tall: { eye: [3.4, 1.7, 0.4], fov: 62 } }),
  view([-2.5, 1.65, 2.5], [0, 1.35, 0], 0.42, { fov: 42, tall: { eye: [-1.7, 1.75, 2.9], fov: 62 } }),
  view([-0.9, 1.75, 3.6], [0, 1.6, 0], -0.4, { fov: 42, tall: { eye: [-0.5, 1.75, 3.2], fov: 60 } }),
  view([-2.9, 3.0, 5.5], [0.9, 1.25, -1.6], 0, { fov: 56, tall: { eye: [-6.2, 2.7, 5.2], at: [0.4, 0.8, -1], fov: 74 } }),
  view([3.2, 1.75, -0.7], [7.9, 2.3, 0.1], 0.42, { fov: 44, tall: { eye: [3.6, 1.75, -0.2], fov: 62 } }),
  view([2.0, 1.7, 1.9], [5.4, 1.2, -5.2], -0.4, { fov: 40, tall: { eye: [3.2, 1.7, -1], fov: 60 } }),
  view([-2.5, 1.7, 3.0], [0, 1.45, 0.1], 0.5, { fov: 42, tall: { eye: [-0.9, 1.75, 3.6], fov: 62 } }),
  view([-3.6, 1.75, 4.9], [0, 1.75, -0.4], 0.38, { fov: 46, tall: { eye: [-1.4, 1.75, 5.2], fov: 64 } }),
];
/** The hour at each stop. */
const DAY = [0.225, 0.25, 0.375, 0.46, 0.6, 0.835, 1.35, 1.735, 1.85, 1.9, 1.93];
const DESKS = [[-5.3, -5.15], [5.3, -5.15]], OVER = [[-1.25, 0], [1.25, 0], [-0.9, 5.2]];
const LENS: [number, number, number] = [0, 2.03, 0];

export async function studio(kit: WorldKit): Promise<World> {
  const light = { value: 0 }, dusk = { value: 1 }, turn = { value: 0 }, beam = { value: 0 }, lit = { value: [0, 0, 0] }, work = { value: 0 };
  const T = await createSet(kit, "studio", {
    stops: STOPS,
    far: 400,
    sway: 0.12,
    decl: `uniform float uLight, uDusk, uTurn, uBeam, uWork; uniform float uLit[3];
      vec3 swept(vec3 p) { vec2 q = p.xz; float r = length(q), a = atan(q.y, q.x) - uTurn; a = abs(mod(a + 1.5708, 3.14159) - 1.5708) * r; return vec3(1.5, 1.08, 0.62) * uBeam * smoothstep(0.62, 0.1, a) * smoothstep(0.95, 0.2, abs(p.y - 2.03)) * smoothstep(0.5, 2.0, r); }
      vec3 blocks(vec3 c, vec3 mist, float az, float y, float many, vec2 tall, float fine, float air) {
        float k = az * many, i = floor(k), q = abs(fract(k) - 0.5) * 2.0 / mix(0.78, 1.0, h1(i + 2.0)), r = h1(i + many), t = h1(i + 5.0 + many), px = fwidth(y) + 0.0006;
        float top = tall.x + (tall.y) * r * r, lift = t < 0.4 ? (q < 0.34 ? 1.0 : q < 0.64 ? 0.90 : 0.76) : t < 0.7 ? (q < 0.8 ? 1.0 : 0.94) : (q < 0.5 ? 1.0 : 0.87);
        float h = q < 1.0 ? top * lift : tall.x * 0.7; if (t < 0.22 && q < 0.035) h = top * 1.22;
        float in_ = 1.0 - smoothstep(h - px, h + px, y); if (in_ <= 0.0) return c;
        vec2 cell = vec2(fine * mix(0.55, 1.1, h1(i + 8.0)), fine * 0.72), g = vec2(az, y) * cell, w = fwidth(g) + 1e-4, f = fract(g), n = floor(g), open = t < 0.5 ? vec2(0.52, 0.56) : vec2(0.88, 0.46), e = clamp((open * 0.5 - abs(f - 0.5)) / w + 0.5, 0.0, 1.0);
        e = mix(e, open, smoothstep(0.5, 1.2, w)); float pane = e.x * e.y * step(y, h - 0.006) * step(q, 0.94), storey = h2(vec2(n.y, i)), room = h2(vec2(floor(n.x / 3.0), n.y + i * 7.0)), on = max(step(0.86, storey) * step(0.3, room), step(0.90, h2(n + i))) * (1.0 - uLight);
        vec3 brick = mix(vec3(0.50, 0.41, 0.34), vec3(0.42, 0.29, 0.22), h1(i + 3.0)) * (0.72 + 0.3 * h1(i + 6.0)) * (q < 0.34 || t >= 0.4 ? 1.0 : 0.9), wall = mix(vec3(0.020, 0.022, 0.036), brick, clamp(uLight + 0.2 * uDusk, 0.0, 1.0)), glass = mix(vec3(0.012, 0.015, 0.026), brick * 0.62 + mist * 0.12, uLight);
        wall = mix(wall, glass, pane); wall += vec3(0.16, 0.085, 0.04) * exp(-max(y, 0.0) * 26.0) * (1.0 - uLight) * 0.55;
        return mix(c, mix(wall, mist, air) + mix(vec3(1.0, 0.60, 0.27), vec3(0.85, 0.86, 0.78), step(0.75, room)) * on * pane * (0.35 + 0.65 * room) * (1.0 - air * 0.55), in_); }`,
    uniforms: { uLight: light, uDusk: dusk, uTurn: turn, uBeam: beam, uLit: lit, uWork: work },
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), az = atan(d.x, -d.z), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0);
      vec3 night = mix(vec3(0.085, 0.090, 0.15), vec3(0.012, 0.018, 0.045), smoothstep(0.0, 0.5, y)) + stars(d) * 0.6 * smoothstep(0.1, 0.4, y);
      vec3 noon = mix(vec3(0.86, 0.90, 0.92), vec3(0.26, 0.45, 0.68), smoothstep(0.0, 0.6, y));
      vec3 low = mix(mix(vec3(1.35, 0.62, 0.27), vec3(0.72, 0.42, 0.42), smoothstep(0.0, 0.2, y)), vec3(0.16, 0.22, 0.40), smoothstep(0.1, 0.6, y)) * (0.55 + 0.6 * to);
      vec3 c = mix(night, noon, uLight); c = mix(c, low, uDusk * (0.25 + 0.6 * smoothstep(0.0, 0.25, uLight + 0.12)));
      c = mix(c, mix(vec3(0.10, 0.10, 0.15), mix(vec3(1.25, 0.72, 0.5), vec3(1.05), smoothstep(0.3, 0.9, uLight)), clamp(uLight + uDusk * 0.5, 0.0, 1.0)), 0.6 * clouds(d, 0.42, uTime * 0.003));
      // The town outside, three rows deep: towers that step back as they rise, each row paler in the air than the one before it.
      vec3 mist = c; c = blocks(c, mist, az + 0.31, d.y, 21.0, vec2(0.105, 0.135), 380.0, 0.64); c = blocks(c, mist, az, d.y, 12.5, vec2(0.075, 0.120), 270.0, 0.34); c = blocks(c, mist, az + 0.17, d.y, 7.5, vec2(0.030, 0.062), 175.0, 0.07);
      return c; }`,
    ground: [0.12, 0.09, 0.07],
    dresses: {
      plaster: { colour: 0xdcd0ba, grain: "diffuseColor.rgb *= 0.86 + 0.2 * fbm(vMetre * 0.9) + 0.05 * n2(vMetre * 30.0);", glow: "own = diffuseColor.rgb * swept(vWorld);" },
      floor: { colour: 0x8a5f38, flat: true, rough: 0.4, shine: 0.5, grain: "{ float p = vMetre.y / 0.16, i = floor(p); float e = vMetre.x / 2.4 + h1(i) * 5.0; diffuseColor.rgb *= 0.66 + 0.26 * h1(i + floor(e) * 7.0) + 0.3 * n2(vec2(vMetre.x * 2.0 + h1(i) * 9.0, vMetre.y * 55.0)); diffuseColor.rgb *= 1.0 - 0.55 * max(smoothstep(0.06, 0.0, min(fract(p), 1.0 - fract(p))) * clamp(1.5 - fwidth(p) * 3.0, 0.0, 1.0), smoothstep(0.004, 0.001, min(fract(e), 1.0 - fract(e)))); }" },
      beam: { colour: 0x5b3c24, grain: "diffuseColor.rgb *= 0.62 + 0.5 * n2(vMetre * vec2(3.0, 40.0)) + 0.15 * n2(vMetre * 4.0);", glow: "own = diffuseColor.rgb * swept(vWorld);" },
      frame: { colour: 0xe9e1d0, rough: 0.45, shine: 0.3 },
      timber: { colour: 0x7a4d2a, rough: 0.45, shine: 0.35, grain: "diffuseColor.rgb *= 0.66 + 0.5 * n2(vMetre * vec2(38.0, 2.4)) + 0.1 * n2(vMetre * 3.0);" },
      oak: { colour: 0xb3834e, rough: 0.38, shine: 0.45, grain: "diffuseColor.rgb *= 0.74 + 0.28 * n2(vMetre * vec2(2.2, 34.0)) + 0.16 * n2(vMetre * vec2(0.8, 9.0));" },
      iron: { colour: 0x2a2826, rough: 0.4, shine: 0.6 },
      steel: { colour: 0xb6b4ae, rough: 0.25, metal: 0.85, shine: 0.9 },
      brass: { colour: 0xc2934a, rough: 0.28, metal: 0.8, shine: 1 },
      paper: { colour: 0xf0e8d8, grain: "diffuseColor.rgb *= 1.0 - 0.3 * step(0.6, fract(vMetre.y * 60.0)) * step(0.3, h2(floor(vMetre * vec2(12.0, 60.0)))) * clamp(1.6 - fwidth(vMetre.y) * 80.0, 0.0, 1.0);" },
      // The plan and the cards are drawn on: a lighthouse in elevation on the big sheet, small marks on the cards.
      note: { colour: 0xf3ecdc, sides: true, grain: "{ vec2 q = vWorld.y < 0.9 ? vWorld.xz * 22.0 : (vWorld.zy - vOwn.zy) * 70.0; float ink; if (vWorld.y < 0.9) { vec2 g = abs(fract(q * 0.5) - 0.5); ink = 0.35 * smoothstep(0.03, 0.0, min(g.x, g.y)); vec2 p = vWorld.xz - vec2(-0.55, 0.05); float w = mix(0.10, 0.06, (0.3 - p.y) / 0.6); ink = max(ink, smoothstep(0.004, 0.0015, abs(abs(p.x) - w)) * step(abs(p.y), 0.3)); ink = max(ink, step(abs(fract(p.y * 9.0) - 0.5), 0.03) * step(abs(p.x), w) * step(abs(p.y), 0.3)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.25, 0.32), 0.75 * ink); } else { float id = h2(vOwn.yz * 31.0); vec3 tint = id < 0.3 ? vec3(0.96, 0.72, 0.50) : id < 0.55 ? vec3(0.70, 0.82, 0.74) : vec3(0.95, 0.91, 0.82); float line = step(0.5, fract(q.y * 0.42)) * step(q.x, -5.0 + 9.0 * h2(vec2(floor(q.y * 0.42), id))) * step(-5.4, q.x) * step(q.y, 2.0) * step(-3.8, q.y); float head = step(abs(q.y - 3.1), 0.5) * step(-5.4, q.x) * step(q.x, 1.0 + id * 3.0); diffuseColor.rgb = tint * (1.0 - 0.62 * max(line * 0.6, head)); } }" },
      ink: { colour: 0x2c2825 },
      screen: { colour: 0x0c1414, rough: 0.12, shine: 0.6, glow: "{ vec2 q = vMetre * vec2(26.0, 34.0) + vOwn.xz, i = floor(q), g = fract(q); float row = i.y + floor(uTime * 0.5); float bar = step(0.3, h2(vec2(floor(q.x / 6.0), row))) * step(0.32, g.y) * step(fract(q.x / 6.0), 0.2 + 0.75 * h2(vec2(row, floor(q.x / 6.0) + 3.0))); vec3 c = h2(vec2(row, 1.0 + floor(q.x / 6.0))) < 0.25 ? vec3(1.0, 0.45, 0.2) : vec3(0.62, 0.88, 0.82); own = (vec3(0.05, 0.10, 0.10) + c * bar * 0.7) * uWork; }" },
      bulb: { colour: 0xfff0d0, glow: "own = vec3(5.5, 3.6, 1.8) * uLit[vOwn.z > 2.0 ? 1 : vOwn.z < -3.0 ? 2 : 0];" },
      cloth: { colour: 0x7d3a26, grain: "diffuseColor.rgb *= 0.8 + 0.28 * n2(vMetre * 60.0);" },
      wool: { colour: 0x39474f, grain: "diffuseColor.rgb *= 0.75 + 0.35 * n2(vMetre * 45.0);" },
      leaf: { colour: 0x47653a, thin: 0.35, grain: "diffuseColor.rgb *= 0.7 + 0.45 * n2(vMetre * vec2(3.0, 14.0));", move: "transformed.x += 0.012 * sin(uTime * 0.9 + position.y * 3.0) * position.y;" },
      bark: { colour: 0x4b3728 },
      dark: { colour: 0x1c1a18, rough: 0.4, shine: 0.4 },
      red: { colour: 0xb23c21, rough: 0.4, shine: 0.45 },
      green: { colour: 0x2f5748, rough: 0.4, shine: 0.45 },
      enamel: { colour: 0xe6dfcf, rough: 0.22, shine: 0.7 },
      cork: { colour: 0xb58a5a, grain: "diffuseColor.rgb *= 0.78 + 0.32 * n2(vWorld.zy * 60.0) + 0.1 * n2(vWorld.zy * 6.0);" },
      book: { colour: 0xc9a77a, grain: "{ float i = floor(vWorld.z * 21.0) + floor((vWorld.y - 0.42) / 0.6) * 31.0, a = h1(i); vec3 c = a < 0.18 ? vec3(0.55, 0.20, 0.12) : a < 0.36 ? vec3(0.16, 0.29, 0.25) : a < 0.5 ? vec3(0.15, 0.22, 0.31) : a < 0.66 ? vec3(0.78, 0.68, 0.52) : a < 0.8 ? vec3(0.32, 0.24, 0.18) : vec3(0.70, 0.50, 0.24); float h = fract((vWorld.y - 0.42) / 0.6); diffuseColor.rgb = c * (0.8 + 0.3 * h1(i + 4.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.76, 0.55), 0.55 * step(abs(h - 0.34), 0.018) * step(0.4, h1(i + 8.0))); }", glow: "own = diffuseColor.rgb * swept(vWorld);" },
      tower: { colour: 0xf4efe4, rough: 0.4, shine: 0.3, grain: "diffuseColor.rgb *= 0.95 + 0.06 * n2(vMetre * 40.0);" },
      band: { colour: 0xb8401f, rough: 0.4, shine: 0.35 },
      rock: { colour: 0x6f685e, grain: "diffuseColor.rgb *= 0.55 + 0.7 * fbm(vMetre * 5.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.32, 0.18), 0.6 * smoothstep(0.5, 0.75, fbm(vWorld.xz * 9.0)));" },
      lens: { colour: 0xfff2d0, rough: 0.1, shine: 1, glow: "own = vec3(8.0, 5.6, 3.0) * uBeam;" },
      glassy: { colour: 0x20303a, rough: 0.06, shine: 1.3 },
      pot: { colour: 0xa45a38, rough: 0.5, shine: 0.3, grain: "diffuseColor.rgb *= 0.85 + 0.25 * n2(vMetre * 12.0);" },
      rug: { colour: 0x8c3e28, grain: "{ vec2 p = vWorld.xz - vec2(-0.2, -0.1), e = vec2(3.7, 2.3) - abs(p); float m = min(e.x, e.y); vec2 g = abs(fract(p * 1.6) - 0.5); float dia = step(g.x + g.y, 0.3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.54, 0.38), max(step(abs(m - 0.22), 0.05), dia * step(0.42, m) * 0.8)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.15, 0.16), step(abs(m - 0.36), 0.03)); diffuseColor.rgb *= 0.72 + 0.4 * n2(vWorld.xz * vec2(160.0, 60.0)); }" },
      face: { colour: 0xf2ecdf, sides: true },
    },
    sun: { dir: [-0.5, 0.4, -0.75], colour: 0xffe2bd, power: 0, reach: 11 },
    fill: { sky: 0xbcc6d2, ground: 0x7a6148, power: 0.3 },
    lamps: 8,
    finish: { bloom: 0.38, knee: 1.25, shafts: 0.5, reach: 16 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(5);

  for (const p of ["room", "walls", "table"]) T.place(p, [[0, 0, 0]]);
  T.place("desk", DESKS.map(([x, z]) => [x, 0, z]));
  T.place("plant", [[-2.45, 0, -5.35, 0.4, 0.9], [7.25, 0, -5.2, 2, 1.15], [7.2, 0, 4.7, 1, 1], [2.5, 0.78, -5.8, 3, 0.38], [-6.9, 0.78, -5.8, 1, 0.34], [-7.2, 0, 4.6, 5, 0.9]]);
  const pendants = [...OVER.map(([x, z]) => [x, 4.3, z]), ...DESKS.map(([x, z]) => [x, 4.3, z + 0.1])];
  T.place("lamp", pendants, false);
  const morning = T.one("morning"), plan = T.one("plan"), tools = T.one("tools");
  // The lighthouse, in the order it is built.
  const tower = ["light_rock", "light_low", "light_high", "light_top", "light_lens"].map((p) => { const g = T.one(p); return g; });

  // The board: every card is one piece of work, and moves a column on as it is done.
  const N = 27, cards = T.many("card", N, false), late = Array.from({ length: N }, () => rnd()), tiltOf = Array.from({ length: N }, () => (rnd() - 0.5) * 0.02);
  const nudge = { v: 0 };

  // The clock keeps the hour of the story.
  const clock = T.one("clock");
  clock.position.set(7.95, 3.62, 0);
  const hands = [[0.018, 0.17], [0.012, 0.25]].map(([w, l]) => { const g = new Group(), m = T.own(new BoxGeometry(0.008, l, w), "dark", false, g); m.position.set(-0.035, l * 0.42, 0); clock.add(g); return g; });

  // The lamp's own light in the air of the room.
  const rays = new Group(), gain = { value: 0 };
  rays.position.set(...LENS);
  scene.add(rays);
  for (const s of [1, -1]) {
    const g = new ConeGeometry(0.62, 7.4, 28, 1, true).rotateZ((s * Math.PI) / 2).translate(s * 3.72, 0, 0);
    const m = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: AdditiveBlending, uniforms: { ...airUniforms(air), uGain: gain }, vertexShader: "varying vec3 vP; varying vec3 vN, vV; void main() { vP = position; vec4 v = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-v.xyz); gl_Position = projectionMatrix * v; }", fragmentShader: `uniform float uGain; varying vec3 vP; varying vec3 vN, vV; ${AIR_GLSL} void main() { float r = abs(vP.x); float a = pow(abs(dot(normalize(vN), normalize(vV))), 2.2) * (0.16 / (0.5 + r * 0.9)) * smoothstep(0.05, 0.3, r) * smoothstep(7.4, 5.0, r); gl_FragColor = vec4(vec3(1.0, 0.78, 0.48) * a * uGain, 1.0); }` }));
    m.frustumCulled = false;
    m.renderOrder = 5;
    rays.add(m);
  }
  const dust = T.motes({ count: kit.tier === 2 ? 420 : 160, box: [9, 5, 9], size: 0.006, colour: [1, 0.9, 0.72], drift: [0.04, 0.015, 0.03], gain: 0.6 });

  let now = 0, spin = 0.6, keep = 0;
  const off = pendants.map(() => false), hurry = { v: 0 }, level = [0, 0, 0];
  const things: Thing[] = [
    ...pendants.map(([x, , z], i): Thing => ({ at: new Vector3(x, 2.85, z), r: 0.45, hover: 0, act: () => { const pair = i < 2 ? [0, 1] : i === 2 ? [2] : [3, 4]; pair.forEach((j) => { off[j] = !off[j]; }); } })),
    { at: new Vector3(0, 1.75, 0), r: 0.6, hover: 0, on: () => now > 3.6, act: () => { hurry.v = 1; keep = 1; } },
    { at: new Vector3(7.8, 2, 0), r: 2.2, hover: 0, on: () => (now > 2.5 && now < 3.6) || (now > 6.4 && now < 7.6), act: () => { nudge.v = 1; } },
  ];
  const toSun = new Vector3();

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, journey: 1, "phase-0": [1.95, 2.05], "phase-1": [2.95, 3.05], "phase-2": [3.8, 4.12], "phase-3": [4.94, 5.06], day: [5.92, 6.12], clear: [6.95, 7.05], support: [7.94, 8.06], built: [8.94, 9.06], close: 10 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      // The hour: in the corner view it runs from nine to six while you read.
      const s0 = now, d0 = s0 < 5.88 ? along(DAY.slice(0, 7).map((v, i) => (i === 6 ? 1.37 : v)), s0 < 5 ? s0 : 5 + (s0 - 5) / 0.88) : s0 < 6.16 ? mix(1.37, 1.72, (s0 - 5.88) / 0.28) : s0 < 7 ? mix(1.72, DAY[7], (s0 - 6.16) / 0.84) : along(DAY.slice(6), s0 - 6);
      const d = d0 % 1, a = clamp((d - 0.235) / 0.55, -0.1, 1.1) * Math.PI;
      toSun.set(-Math.cos(a) * 0.85, Math.sin(a) * 0.72 + 0.02, -0.78).normalize();
      air.sun.value.copy(toSun);
      const day = smooth(0.265, 0.37, d) * (1 - smooth(0.70, 0.815, d)), gold = during(0.215, 0.27, 0.3, 0.4, d) + during(0.62, 0.74, 0.79, 0.86, d), high = clamp(toSun.y / 0.12);
      light.value = day;
      dusk.value = clamp(gold);
      const m = T.ride(f);
      const s = m.s;
      if (!f.probe) {
        hurry.v = Math.max(0, hurry.v - m.dt * 0.4);
        nudge.v = Math.max(0, nudge.v - m.dt * 0.7);
        spin = (spin + m.dt * (0.34 + 2.2 * hurry.v)) % (Math.PI * 2);
        const want = 1 - day * 0.96;
        [0, 1, 2].forEach((g) => { const w = off[g === 0 ? 0 : g === 1 ? 2 : 3] ? 1 - want : want; level[g] += (w - level[g]) * (1 - Math.exp(-m.dt * 6)); });
      }
      lit.value = level;
      work.value = mix(1, 0.62, day);
      turn.value = spin;
      rays.rotation.y = -spin;
      const glow = Math.max(smooth(4.55, 4.95, s) * (1 - day), keep * 0.5 * (1 - day * 0.7) * (s > 4.4 ? 1 : 0), smooth(4.4, 4.6, s) * 0.12);
      beam.value = glow;
      gain.value = glow * (1 - day) * 1.3;
      rays.visible = gain.value > 0.01;

      sun.intensity = 5.2 * high * Math.max(day, gold * 0.7);
      sun.castShadow = sun.intensity > 0.01;
      sun.color.setRGB(1, mix(0.62, 0.9, smooth(0.1, 0.55, toSun.y)), mix(0.34, 0.76, smooth(0.1, 0.55, toSun.y)));
      fill.intensity = mix(0.2, 0.72, day) + 0.28 * gold;
      fill.color.setRGB(mix(0.42, 0.88, day) + 0.3 * gold * (1 - day), mix(0.5, 0.9, day), mix(0.82, 0.95, day));
      fill.groundColor.setRGB(mix(0.10, 0.56, day), mix(0.08, 0.42, day), mix(0.08, 0.30, day));
      air.body.value.set(mix(0.003, 0.0006, day), 0.02, 0, 14);
      air.colour.value.setRGB(...alongRGB([[0.05, 0.045, 0.06], [0.82, 0.76, 0.68]], day));
      air.glow.value.setRGB(...alongRGB([[0.08, 0.05, 0.04], [1.1, 0.95, 0.75]], day));
      look.shafts = kit.tier === 2 ? high * mix(0.11, 0.022, day) * Math.max(day, gold) : 0;
      look.shaftColour?.setRGB(1, 0.84, 0.62);
      look.exposure = 1;
      look.contrast = 0.36;
      look.saturation = 1.06;
      look.vignette = 0.2 * (1 - day);
      dust.gain.value = mix(0.35, 0.8, Math.max(day, gold));

      // Light from the three windows, and from the lamps.
      const win: [number, number, number] = [mix(0.05, 0.62, day) + 0.75 * gold, mix(0.06, 0.64, day) + 0.42 * gold, mix(0.12, 0.66, day) + 0.24 * gold];
      T.lamp(0, -5.3, 2.4, -5.3, win[0] * 0.9, win[1] * 0.9, win[2] * 0.9, 0.09);
      T.lamp(1, 0, 2.4, -5.3, win[0] * 1.1, win[1] * 1.1, win[2] * 1.1, 0.08);
      T.lamp(2, 5.3, 2.4, -5.3, win[0] * 0.9, win[1] * 0.9, win[2] * 0.9, 0.09);
      OVER.forEach(([x, z], i) => { const g = level[i < 2 ? 0 : 1] * (i < 2 ? 1.5 : 1.7); T.lamp(3 + i, x, 2.72, z, 1.5 * g, 0.98 * g, 0.5 * g, 0.2); });
      DESKS.forEach(([x, z], i) => { const g = level[2] * 1.6; T.lamp(6 + i, x, 2.72, z + 0.1, 1.5 * g, 0.98 * g, 0.5 * g, 0.24); });

      // ---- the table ----
      const lay = (g: Mesh, k: number) => { g.visible = k > 0.001; g.position.y = (1 - k) * 0.14; g.scale.setScalar(0.9 + 0.1 * k); };
      lay(morning, 1);
      lay(plan, smooth(2.3, 2.7, s));
      lay(tools, smooth(3.25, 3.6, s));
      tower.forEach((g, i) => { const k = smooth(3.36 + i * 0.16, 3.62 + i * 0.16, s); g.visible = k > 0.001; g.position.set(0, 0.772 + (1 - k) * (1 - k) * (0.5 + i * 0.12), 0); g.rotation.y = (1 - k) * 0.5; });

      // ---- the board ----
      const again = smooth(5.2, 5.5, s);
      for (let i = 0; i < N; i++) {
        const q = late[i], shown = smooth(2.2 + q * 0.5, 2.35 + q * 0.5, s);
        const first = smooth(2.75 + q * 0.4, 2.95 + q * 0.4, s) + smooth(3.2 + q * 0.7, 3.4 + q * 0.7, s) + smooth(4.1 + q * 0.6, 4.3 + q * 0.6, s);
        const next = smooth(5.8 + q * 0.6, 6 + q * 0.6, s) + smooth(6.1 + q * 0.6, 6.3 + q * 0.6, s) + smooth(6.35 + q * 1.1, 6.55 + q * 1.1, s);
        const c = mix(first, next, again > 0.5 ? 1 : 0), lift = Math.sin((c % 1) * Math.PI) * 0.1 + nudge.v * 0.05 * Math.abs(Math.sin(i * 7 + f.time * 9));
        cards.put(i, 7.875 - lift - (1 - shown) * 0.5, 2.86 - Math.floor(i / 3) * 0.215 + tiltOf[i], -2.04 + c * 1.36 + ((i % 3) - 1) * 0.36 + tiltOf[N - 1 - i], 0, Math.max(shown, 0.001));
      }
      const hour = d * 24;
      hands[0].rotation.x = (hour / 12) * Math.PI * 2;
      hands[1].rotation.x = hour * Math.PI * 2;
    },
    dispose: T.dispose,
  };
}
