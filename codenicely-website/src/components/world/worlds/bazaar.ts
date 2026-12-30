/**
 * "The Indian business landscape" (/ai-development-company-india).
 *
 * One road on one morning. Through the town gate as the sun comes up, past the
 * tea stall and the greengrocer who takes payment on a printed code, under the
 * metro line, into a market lane where four of the shops belong to four clients'
 * trades, and out to the new towers beside a pool.
 *
 * Metres; the road runs along -z, five metres either side of x = 0, shop fronts
 * at x = +-9. Stops: 0 arrival, 1 points, 2 to 5 the four answers, 6 work,
 * 7 to 10 four clients, 11 clients and questions, 12 close. Parts: tools/worlds/bazaar.py.
 */
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Vector3 } from "three";
import { createCloth } from "../cloth";
import type { Thing, World, WorldKit } from "../runtime";
import { alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const FRONT = 9, METRO = -158;
/** The four shops at the end of the lane: where, which side, what they hold. */
const SHOPS = [
  { goods: "goods_ledger", z: -176, side: 1 },
  { goods: "goods_steel", z: -190, side: -1 },
  { goods: "goods_pharmacy", z: -204, side: 1 },
  { goods: "goods_seeds", z: -218, side: -1 },
];
const BARROW: [number, number] = [6, -92];
const STOPS = [
  view([-2.2, 1.8, 9], [0, 7.6, -40], 0.44, { fov: 42, up: 0.12 }),
  view([-1.6, 1.7, -48.5], [6.6, 1.55, -57], 0.4, { fov: 44 }),
  view([1.8, 1.6, -63], [-4.3, 1.2, -71.5], -0.42),
  view([0.6, 1.6, -86], [BARROW[0] - 0.2, 1.25, BARROW[1]], 0.42),
  view([2.6, 1.8, -106], [-12, 9.6, METRO], -0.4, { fov: 46, up: 0.1 }),
  view([-2.4, 1.8, -120], [12.5, 3.8, -138], 0.4, { fov: 48 }),
  view([-1.6, 1.9, -161], [2.4, 4.4, -200], 0.3, { fov: 50 }),
  ...SHOPS.map((q) => view([q.side * 1.7, 1.75, q.z + 4.6], [q.side * 8.4, 2.15, q.z], q.side * 0.42, { fov: 45, tall: { eye: [q.side * -0.6, 1.75, q.z + 3.4] } })),
  view([-1, 2.4, -240], [22, 20, -330], 0.42, { fov: 46 }),
  view([-4, 3.2, -266], [24, 19, -334], 0.44, { fov: 50, up: 0.2 }),
];

export async function bazaar(kit: WorldKit): Promise<World> {
  const up = { value: 0 }, paid = { value: 0 }, keen = { value: [0, 0, 0, 0] };
  const T = await createSet(kit, "bazaar", {
    stops: STOPS,
    far: 1100,
    sway: 0.18,
    decl: "uniform float uUp, uPaid; uniform float uKeen[4];",
    uniforms: { uUp: up, uPaid: paid, uKeen: keen },
    // uUp: 0 first light, 1 a clear forenoon.
    sky: /* glsl */ `vec3 skyIn(vec3 d) {
      float y = max(d.y, 0.0), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), s = max(dot(d, uToSun), 0.0);
      vec3 dawn = mix(mix(vec3(1.25, 0.72, 0.44), vec3(0.92, 0.66, 0.60), smoothstep(0.0, 0.16, y)), vec3(0.36, 0.46, 0.66), smoothstep(0.1, 0.6, y)); dawn = mix(dawn * vec3(0.66, 0.74, 0.96), dawn * 1.08, to);
      vec3 noon = mix(mix(vec3(0.82, 0.80, 0.74), vec3(0.42, 0.62, 0.78), smoothstep(0.0, 0.2, y)), vec3(0.09, 0.25, 0.52), smoothstep(0.1, 0.75, y)); noon *= mix(0.9, 1.08, to);
      vec3 c = mix(dawn, noon, uUp); float k = clouds(d, 0.42, uTime * 0.002); c = mix(c, mix(vec3(1.28, 0.88, 0.70), vec3(1.10, 1.08, 1.04), uUp), k * 0.7);
      return c + mix(vec3(1.0, 0.58, 0.28), vec3(1.0, 0.94, 0.8), uUp) * (pow(s, 30.0) * 0.3 + pow(s, 1300.0) * 9.0); }`,
    ground: [0.34, 0.27, 0.2],
    dresses: {
      plaster: { colour: 0xffffff, grain: "{ float r = h2(vOwn.xz * 0.37 + 1.7); vec3 c = r < 0.22 ? vec3(0.78, 0.50, 0.21) : r < 0.42 ? vec3(0.32, 0.55, 0.53) : r < 0.6 ? vec3(0.74, 0.40, 0.33) : r < 0.8 ? vec3(0.84, 0.78, 0.64) : vec3(0.36, 0.50, 0.66); float a = fbm(vMetre * 0.6 + vOwn.zx), st = n2(vec2(vMetre.x * 5.0, vMetre.y * 0.35)); diffuseColor.rgb = c * (0.72 + 0.42 * a) * (0.86 + 0.18 * n2(vMetre * 12.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.17, 0.14), 0.34 * smoothstep(0.62, 0.95, st) * smoothstep(2.0, 9.0, vWorld.y) + 0.35 * smoothstep(1.3, 0.3, vWorld.y) * a); }" },
      trim: { colour: 0xe9dfca, grain: "diffuseColor.rgb *= 0.76 + 0.34 * fbm(vMetre * 1.4 + vOwn.xz);" },
      shutter: { colour: 0x2c6a63, rough: 0.5, shine: 0.3, grain: "{ float r = h2(vOwn.zx + 4.0); diffuseColor.rgb = mix(diffuseColor.rgb, r < 0.35 ? vec3(0.30, 0.13, 0.06) : vec3(0.06, 0.16, 0.30), step(r, 0.35) + step(0.72, r)); diffuseColor.rgb *= 0.75 + 0.4 * n2(vMetre * vec2(40.0, 3.0)); }" },
      dark: { colour: 0x1d1814 },
      inside: { colour: 0xc9bfa6, sides: true, grain: "diffuseColor.rgb *= mix(vec3(0.62, 0.80, 0.80), vec3(1.0, 0.92, 0.80), h2(vOwn.zx + 9.0)) * (0.8 + 0.25 * fbm(vMetre)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.36, 0.36), step(vMetre.y, 1.2) * 0.6);", glow: "own = diffuseColor.rgb * vec3(0.30, 0.30, 0.26);" },
      tube: { colour: 0xffffff, glow: "own = vec3(3.4, 3.4, 3.0);" },
      sign: { colour: 0xffffff, rough: 0.35, shine: 0.5, grain: "{ float r = h2(vOwn.xz * 0.71 + 3.1); vec3 c = r < 0.3 ? vec3(0.62, 0.10, 0.06) : r < 0.55 ? vec3(0.05, 0.22, 0.42) : r < 0.78 ? vec3(0.80, 0.50, 0.08) : vec3(0.06, 0.30, 0.20); diffuseColor.rgb = c * (0.82 + 0.25 * n2(vMetre * 3.0)); }" },
      steel: { colour: 0xb3b2ae, rough: 0.25, metal: 0.9, shine: 1 },
      tank: { colour: 0x191a1b, rough: 0.5, shine: 0.5 },
      iron: { colour: 0x37322d, rough: 0.6 },
      stone: { colour: 0xcaa27a, grain: "{ vec2 b = bricks(vMetre, vec2(1.1, 0.45)); diffuseColor.rgb *= (0.78 + 0.3 * b.y) * (0.68 + 0.5 * fbm(vMetre * 0.9)) * (1.0 - 0.35 * b.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.24, 0.18), 0.4 * smoothstep(1.2, 0.0, vWorld.y)); }" },
      cloth_a: { colour: 0x9c1f35 }, cloth_b: { colour: 0x8c3f12 }, cloth_c: { colour: 0x1f4f86 },
      brass: { colour: 0xc8963e, rough: 0.25, metal: 0.85, shine: 1.1 },
      sack: { colour: 0xb59763, grain: "diffuseColor.rgb *= 0.72 + 0.2 * step(0.5, fract(vMetre.x * 60.0)) + 0.2 * step(0.5, fract(vMetre.y * 60.0));" },
      seed: { colour: 0xb07a35, grain: "diffuseColor.rgb *= 0.6 + 0.7 * n2(vWorld.xz * 160.0);" },
      paper: { colour: 0xf1eadb },
      paint: { colour: 0xe6e2d8, rough: 0.25, shine: 0.7 },
      canvas: { colour: 0xffffff, sides: true, thin: 0.45, grain: "{ float r = h2(vOwn.xz + 8.0); vec3 c = r < 0.4 ? vec3(0.66, 0.16, 0.08) : r < 0.7 ? vec3(0.10, 0.34, 0.36) : vec3(0.80, 0.46, 0.10); diffuseColor.rgb = mix(vec3(0.88, 0.82, 0.68), c, step(0.5, fract(vMetre.x * 1.6))) * (0.8 + 0.25 * n2(vMetre * 5.0)); }", move: "transformed.y += 0.02 * sin(uTime * 1.6 + position.z * 1.3 + toWorld[3].z);" },
      glass: { colour: 0x24302f, rough: 0.06, shine: 1.4 },
      tyre: { colour: 0x181716 },
      chrome: { colour: 0xc9c7c2, rough: 0.15, metal: 1, shine: 1.2 },
      tail: { colour: 0x7a120a }, head: { colour: 0xf4efe2, rough: 0.2, shine: 1 },
      leaf: { colour: 0x52682a, thin: 0.35, grain: "diffuseColor.rgb *= 0.62 + 0.6 * n2(vMetre * 5.0 + vOwn.xz);", move: "transformed += 0.04 * sin(uTime * 1.3 + position.x * 1.4 + position.z) * smoothstep(2.0, 7.0, position.y);" },
      bark: { colour: 0x6b5945, grain: "diffuseColor.rgb *= 0.55 + 0.6 * n2(vMetre * vec2(26.0, 3.0));" },
      lamp: { colour: 0xffefd0, glow: "own = vec3(2.6, 1.9, 1.0) * (1.0 - 0.9 * uUp);" },
      concrete: { colour: 0xb9b3a7, grain: "diffuseColor.rgb *= 0.74 + 0.34 * fbm(vMetre * 0.6 + vOwn.xz); diffuseColor.rgb *= 1.0 - 0.22 * joint(vMetre / 3.0, 0.004);" },
      coach: { colour: 0xe4e2dc, rough: 0.2, shine: 0.9 },
      facade: { colour: 0xc3b9a8, flat: true, rough: 0.5, shine: 0.6, grain: "vec3 wd = windows(vMetre, vec2(3.4, 3.4), vec2(1.3, 1.2)); diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(1.0, 0.92, 0.80), vec3(0.82, 0.92, 0.96), h2(vOwn.xz)) * (0.86 + 0.2 * n2(vMetre * 0.3)), vec3(0.14, 0.20, 0.24), wd.x);" },
      glazing: { colour: 0x2b5560, rough: 0.08, shine: 1.45, grain: "diffuseColor.rgb *= 0.75 + 0.4 * h2(vec2(floor(vMetre.x * 0.5), floor(vWorld.y / 3.8)));" },
      slab: { colour: 0xe6ded0, rough: 0.5, shine: 0.3 },
      sari: { colour: 0xffffff, sides: true, thin: 0.55, grain: "{ float k = h1(floor(vOwn.z) + 3.0); vec3 c = k < 0.34 ? vec3(0.62, 0.09, 0.20) : k < 0.67 ? vec3(0.05, 0.33, 0.36) : vec3(0.80, 0.47, 0.06); float e = min(vMetre.x, 1.1 - vMetre.x), b = step(e, 0.09) + step(vMetre.y, 0.34) * step(0.35, fract(vMetre.y * 9.0)); diffuseColor.rgb = mix(c * (0.86 + 0.22 * n2(vMetre * vec2(90.0, 3.0))), vec3(0.86, 0.60, 0.20), 0.8 * clamp(b, 0.0, 1.0)); }" },
      flag: { colour: 0xffffff, sides: true, thin: 0.6, grain: "{ float r = vMetre.x; diffuseColor.rgb = r < 0.25 ? vec3(0.80, 0.18, 0.10) : r < 0.5 ? vec3(0.88, 0.56, 0.08) : r < 0.75 ? vec3(0.08, 0.42, 0.40) : vec3(0.72, 0.14, 0.34); }", move: "transformed.z += 0.13 * sin(uTime * 3.0 + position.x * 5.0 + toWorld[3].z) * vMetre.y; transformed.y += 0.06 * sin(uTime * 0.9 + position.x * 0.5);" },
      marigold: { colour: 0xe5861a, thin: 0.2, grain: "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.62, 0.06), n2(vWorld.xy * 9.0 + vWorld.z)) * (0.7 + 0.5 * n2(vMetre * 90.0));" },
      green: { colour: 0x2f6b3a, rough: 0.4, shine: 0.4 },
      red: { colour: 0xb5281c, rough: 0.4, shine: 0.4 },
      yellow: { colour: 0xe0a51f, rough: 0.4, shine: 0.4 },
      wood: { colour: 0x7b4f2c, grain: "diffuseColor.rgb *= 0.66 + 0.55 * n2(vMetre * vec2(36.0, 2.4));" },
      screen: { colour: 0xe8f2ee, grain: `if (abs(vOwn.z - ${BARROW[1].toFixed(1)}) < 0.5) { vec2 q = vec2(vWorld.z - ${(BARROW[1] + 0.1).toFixed(2)}, vWorld.y - 1.1) / 0.27 + 0.5, g = q * 21.0; float on = step(0.5, h2(floor(g) + 11.0));
        for (int i = 0; i < 3; i++) { vec2 c = i == 0 ? vec2(3.5) : i == 1 ? vec2(17.5, 3.5) : vec2(3.5, 17.5); c.y = 21.0 - c.y; vec2 e = abs(g - c); float r = max(e.x, e.y); if (r < 4.0) on = r < 1.5 || (r > 2.5 && r < 3.5) ? 1.0 : 0.0; }
        vec3 code = mix(vec3(0.94), vec3(0.03), on); vec2 k = q - 0.5; float tick = min(abs(dot(k - vec2(-0.12, -0.08), normalize(vec2(1.0, 1.0)))) + step(0.0, k.x + 0.05) * 9.0, abs(dot(k - vec2(0.08, 0.02), normalize(vec2(1.0, -0.8)))) + step(k.x, -0.06) * 9.0);
        vec3 done = mix(vec3(0.03, 0.42, 0.20), vec3(1.0), smoothstep(0.045, 0.03, tick) * step(length(k), 0.32)); diffuseColor.rgb = mix(code, done, uPaid); }`, glow: `if (abs(vOwn.z - ${BARROW[1].toFixed(1)}) < 0.5) own = diffuseColor.rgb * uPaid * 0.8;` },
      rust: { colour: 0x7a4327, rough: 0.6, metal: 0.4, shine: 0.4, grain: "diffuseColor.rgb *= 0.66 + 0.6 * fbm(vMetre * 7.0);" },
      cross: { colour: 0x1a8f4c, glow: "own = vec3(0.12, 1.5, 0.55);" },
      road: { colour: 0x968b7a, flat: true, grain: "{ vec2 q = vWorld.xz; float edge = min(abs(abs(q.x) - 4.7), 1.0); diffuseColor.rgb *= 0.74 + 0.25 * n2(q * 22.0) + 0.24 * fbm(q * 0.5); float dash = step(0.5, fract(q.y / 6.0)) * (1.0 - smoothstep(0.05, 0.07, abs(q.x))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.80, 0.70), (dash + 1.0 - smoothstep(0.05, 0.07, edge)) * 0.55 * step(-146.0, q.y + 0.0) * n2(q * 5.0) * 1.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.36, 0.23), smoothstep(3.4, 5.0, abs(q.x) + fbm(q * 0.8)) * 0.6); }" },
      earth: { colour: 0xa9825a, flat: true, grain: "diffuseColor.rgb *= 0.72 + 0.36 * fbm(vWorld.xz * 0.5) + 0.16 * n2(vWorld.xz * 14.0);" },
      paving: { colour: 0xc2b094, flat: true, rough: 0.6, shine: 0.3, grain: "{ vec2 q = vWorld.xz / 0.75; diffuseColor.rgb *= 0.74 + 0.22 * h2(floor(q)) + 0.16 * n2(vWorld.xz * 6.0); diffuseColor.rgb *= 1.0 - 0.32 * joint(q, 0.016); }" },
      grass: { colour: 0x6e7f39, flat: true, grain: "diffuseColor.rgb *= 0.62 + 0.4 * n2(vWorld.xz * 20.0) + 0.3 * n2(vWorld.xz * 0.4);" },
    },
    sun: { dir: [0.18, 0.13, -1], colour: 0xffc48a, power: 4, reach: 34 },
    fill: { sky: 0xb8c8dc, ground: 0xa07c58, power: 1.5 },
    lamps: 6,
    mirror: { y: -0.25 },
    finish: { bloom: 0.34, knee: 1.35 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(23);
  type Shown = { show: (v: boolean) => void };
  const first: Shown[] = [], lane: Shown[] = [], campus: Shown[] = [];
  const hide = (m: { visible: boolean }): Shown => ({ show: (v) => { m.visible = v; } });

  // ---- the ground ----
  T.land("road", -5, 5, 90, -262);
  T.land("earth", -9.4, -5, 60, -256).position.y = 0.03;
  T.land("earth", 5, 9.4, 60, -256).position.y = 0.03;
  T.land("earth", 5, 34, -121, -166);
  for (const s of [-1, 1]) first.push(hide(T.land("grass", s * 9.4, s * 300, 90, -40)));
  T.land("road", 200, -200, METRO + 8, METRO - 8).position.y = 0.012;

  // ---- the gate, and the country before it ----
  first.push(T.place("gate", [[0, 0, -40]]));
  first.push(T.place("garland", Array.from({ length: 9 }, (_, i) => { const a = (Math.PI * (i + 1)) / 10; return [Math.cos(a) * 3.5, 4.6 + Math.sin(a) * 4.2, -37.4, 0, 1, 0.6 + 0.5 * Math.abs(Math.cos(a))]; })));
  first.push(T.place("neem", [[-13, 0, -14], [14, 0, -22], [-17, 0, 2], [19, 0, -4], [-26, 0, -26], [28, 0, -30], [15, 0, 14]].map(([x, y, z]) => [x, y, z, rnd() * 6, 0.9 + rnd() * 0.4])));
  first.push(T.place("palm", [[-9.5, 0, -28], [10.5, 0, -30], [-22, 0, -34], [23, 0, -38]].map(([x, y, z]) => [x, y, z, rnd() * 6, 0.85 + rnd() * 0.3])));

  // ---- the shops ----
  type Lot = [number, number, number, number, number, number];
  const sites: Record<"near" | "far", Record<string, Lot[]>> = { near: { shop_a: [], shop_b: [], shop_c: [] }, far: { shop_a: [], shop_b: [], shop_c: [] } };
  const stock: Record<"near" | "far", Record<string, number[][]>> = { near: { goods_cloth: [], goods_pots: [], goods_seeds: [] }, far: { goods_cloth: [], goods_pots: [], goods_ledger: [] } };
  const shade: Record<"near" | "far", number[][]> = { near: [], far: [] };
  const WIDE: Record<string, number> = { shop_a: 5.6, shop_b: 5, shop_c: 6.4 };
  let turn = 0;
  const put = (side: number, z: number, kind: string, goods: string | null) => {
    const w = z > METRO ? "near" : "far", ry = side > 0 ? Math.PI : 0;
    sites[w][kind].push([side * FRONT, 0, z, ry, 1, 0.97 + rnd() * 0.08]);
    if (goods) (stock[w][goods] ??= []).push([side * (FRONT + 2.05), 0.44, z, ry]);
  };
  const fill_ = (side: number, from: number, to: number) => {
    let z = from;
    for (;;) {
      const kind = ["shop_a", "shop_b", "shop_c", "shop_a", "shop_c", "shop_b", "shop_b"][turn++ % 7], w = WIDE[kind];
      if (z - w < to) { if (z - 5 >= to) { put(side, z - 2.5, "shop_b", "goods_pots"); } return; }
      const names = Object.keys(z > METRO ? stock.near : stock.far);
      put(side, z - w / 2, kind, names[turn % names.length]);
      if (turn % 3 === 0) shade[z > METRO ? "near" : "far"].push([side * (FRONT - 0.05), 3.72, z - w / 2, side > 0 ? Math.PI : 0]);
      z -= w + 0.05 + (turn % 4 === 0 ? 1.3 : 0);
    }
  };
  fill_(-1, -45, -148);
  fill_(1, -45, -121);
  for (const side of [-1, 1]) {
    const own = SHOPS.filter((q) => q.side === side);
    let z = -167;
    for (const q of own) { fill_(side, z, q.z + 3.25); put(side, q.z, "shop_c", q.goods); z = q.z - 3.25; }
    fill_(side, z, -234);
  }
  // Behind the old tree the square is closed by more houses.
  for (let i = 0; i < 8; i++) sites.near[i % 2 ? "shop_a" : "shop_c"].push([32, 0, -119.5 - i * 6.1, Math.PI, 1, 1.1]);
  (["near", "far"] as const).forEach((w) => {
    const into = w === "near" ? first : lane;
    Object.entries(sites[w]).forEach(([k, at]) => at.length && into.push(T.place(k, at)));
    Object.entries(stock[w]).forEach(([k, at]) => at.length && into.push(T.place(k, at, false)));
    into.push(T.place("awning", shade[w]));
  });
  const poles = Array.from({ length: 9 }, (_, i) => [-6.6, 0, -48 - i * 24, 0]).filter((p) => Math.abs(p[2] - METRO) > 9);
  T.place("wirepole", poles);
  const strings = Array.from({ length: 13 }, (_, i) => (i < 5 ? [0, 6.6 + (i % 2) * 0.5, -54 - i * 13, 0, 1.18] : [0, 6.2 + (i % 3) * 0.5, -170 - (i - 5) * 7.6, 0, 1.18]));
  T.place("bunting", strings, false);

  // Washing on lines strung between the houses' upper floors: real cloth, so it fills and falls with the morning's air.
  const saris = [[FRONT - 1.05, 6.45, -60.6], [FRONT - 1.05, 6.45, -62.0], [FRONT - 1.05, 6.45, -63.5], [1 - FRONT, 7.5, -83.0], [1 - FRONT, 7.5, -84.5]].map(([x, y, z], i) => {
    const c = createCloth({ w: 1.1, h: 2.5 + (i % 2) * 0.4, nx: 7, ny: 13, held: (_, v) => v === 0, weight: 0.8, slack: 0.01 }), q = T.own(c.geometry, "sari", true);
    q.position.set(x, y, z); q.rotation.y = Math.PI / 2; q.frustumCulled = false;
    return { ...c, mesh: q };
  });
  const lines = [[FRONT - 1.05, 6.46, -65.6, -58.4], [1 - FRONT, 7.51, -86.5, -81]].map(([x, y, a, b]) => { const l = T.own(new CylinderGeometry(0.008, 0.008, b - a, 4).rotateX(Math.PI / 2), "iron", false); l.position.set(x, y, (a + b) / 2); return l; }), breeze = new Vector3();

  // ---- what stands in the road ----
  first.push(T.place("teastall", [[7, 0, -57.4, Math.PI + 0.12]]), T.place("barrow", [[BARROW[0], 0, BARROW[1], Math.PI]]));
  T.place("bicycle", [[-6.9, 0, -66.5, 0.35], [6.4, 0, -78, 2.9], [-6.8, 0, -97, 0.2], [6.5, 0, -168.5, 3.3], [-6.6, 0, -200, 0.3], [6.7, 0, -196.4, 2.8]]);
  first.push(T.place("oldtree", [[14.5, 0, -138]]), T.place("cot", [[8.6, 0, -132.4, 0.7]]), T.place("teastall", [[22, 0, -127, -0.6]]));
  first.push(T.place("bicycle", [[10.8, 0, -142.5, 1.9]]));
  const autos = T.many("rickshaw", 7), cars = T.many("car", 4), trucks = T.many("truck", 2);
  autos.put(0, -4.3, 0, -71.5, 0.18);
  autos.put(1, 4.4, 0, -112, Math.PI - 0.1);
  autos.put(2, -4.5, 0, -172, 0.05);

  // ---- the metro ----
  lane.push(T.place("viaduct", Array.from({ length: 12 }, (_, i) => [-156 + i * 24, 0, METRO, -Math.PI / 2])));
  const train = T.many("coach", 4);

  // ---- beyond the market ----
  const back: number[][] = [], high: number[][] = [];
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; back.push([s * (34 + rnd() * 46), 0, -60 - i * 6.6, rnd() * 3, 0.8 + rnd() * 0.4, 0.4 + rnd() * 0.7]); }
  for (let i = 0; i < 16; i++) high.push([(i % 2 ? 1 : -1) * (60 + rnd() * 130), 0, -190 - i * 17, rnd() * 3, 1, 0.5 + rnd() * 0.7]);
  T.place("block_a", back.sort((a, b) => b[2] - a[2]), false);
  T.place("block_b", high.sort((a, b) => b[2] - a[2]), false);

  const POOL = { x0: 1, x1: 52, z0: -278, z1: -310 };
  const around = [[-90, POOL.x0, -256, -330], [POOL.x1, 120, -256, -330], [POOL.x0, POOL.x1, -256, POOL.z0], [POOL.x0, POOL.x1, POOL.z1, -330]] as const;
  around.forEach(([a, b, c, d]) => campus.push(hide(T.land("paving", a, b, c, d))));
  campus.push(hide(T.land("grass", -160, 160, -330, -420)));
  const pool = T.water(POOL.x1 - POOL.x0, POOL.z0 - POOL.z1, (POOL.x0 + POOL.x1) / 2, (POOL.z0 + POOL.z1) / 2, { deep: [0.05, 0.14, 0.14], chop: 0.32, size: 0.8, flow: [0.12, 0.08], gain: 0.5 });
  campus.push(hide(pool));
  const FLOORS = [{ x: 22, z: -336, n: 15, r: 0.1 }, { x: -20, z: -352, n: 10, r: -0.25 }, { x: 60, z: -356, n: 21, r: -0.12 }];
  const at: number[][] = [];
  FLOORS.forEach((t) => { for (let i = 0; i < t.n; i++) at.push([t.x + (i % 5 === 4 ? 1.6 : 0), i * 3.8, t.z, t.r, i % 5 === 4 ? 0.9 : 1, 1]); });
  campus.push(T.place("floor", at));
  campus.push(T.place("neem", Array.from({ length: 16 }, (_, i) => [i < 8 ? -17 - (i % 2) * 7 : 4 + (i - 8) * 6.6, 0, i < 8 ? -262 - i * 8 : -317 - (i % 2) * 5, rnd() * 6, 0.62 + rnd() * 0.25])));
  campus.push(T.place("palm", [[56, 0, -282], [-6, 0, -318], [56, 0, -304]].map(([x, y, z]) => [x, y, z, rnd() * 6, 0.8])));
  campus.push(T.place("post", Array.from({ length: 8 }, (_, i) => [i < 4 ? -0.6 : POOL.x0 + (i - 3) * 11, 0, i < 4 ? -296 - i * 11 : POOL.z1 - 2.4, i < 4 ? -Math.PI / 2 : Math.PI])));

  // ---- kites ----
  const kite = () => {
    const g = new BufferGeometry(), p = [0, 0.62, 0, 0.5, 0, 0, 0, -0.62, 0, 0, 0.62, 0, 0, -0.62, 0, -0.5, 0, 0], c = rnd();
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new Float32BufferAttribute([c, 0, c, 0, c, 0, c, 0, c, 0, c, 0], 2));
    g.computeVertexNormals();
    return T.own(g, "flag", false);
  };
  const kites = Array.from({ length: 6 }, kite);
  const birds = T.flock({ count: 22, at: [0, 17, -40], round: 15, size: 0.34, speed: 1.4, colour: [0.35, 0.45, 0.3] });
  const dust = T.motes({ count: kit.tier === 2 ? 360 : 140, box: [18, 8, 18], size: 0.009, colour: [1, 0.84, 0.6], drift: [0.12, 0.02, 0.06], gain: 0.4 });

  let now = 0, tug = 0, honk = 0, ok = 0, fright = 0;
  const things: Thing[] = [
    { at: new Vector3(0, 12, -40), r: 6, hover: 0, on: () => now < 0.8, act: () => { fright = 1; } },
    { at: new Vector3(-4.3, 1, -71.5), r: 1.5, hover: 0, on: () => now > 1.2 && now < 2.8, act: () => { honk = 1; } },
    { at: new Vector3(BARROW[0], 1.2, BARROW[1]), r: 1.3, hover: 0, on: () => now > 2.3 && now < 3.7, act: () => { ok = 1; } },
    ...SHOPS.map((q): Thing => ({ at: new Vector3(q.side * 9.6, 1.9, q.z), r: 2.4, hover: 0, on: () => now > 6 && now < 10.6 })),
    ...kites.map((k): Thing => ({ at: k.position, r: 2.2, hover: 0, act: () => { tug = 1; } })),
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, points: 1, "point-0": [1.95, 2.05], "point-1": [2.95, 3.05], "point-2": [3.94, 4.06], "point-3": [4.95, 5.05], work: 6, "work-0": [6.95, 7.05], "work-1": [7.95, 8.05], "work-2": [8.95, 9.05], "work-3": [9.95, 10.05], clients: [10.9, 11], questions: [11.1, 11.25], close: 12 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const day = smooth(0.2, 4.6, now);
      up.value = day;
      // It rises ahead of the road and has come round behind the shoulder by the time the lane is reached.
      air.sun.value.set(mix(0.2, -0.75, day), mix(0.14, 0.72, day), mix(-1, 0.42, day)).normalize();
      const m = T.ride(f);
      const s = m.s, t = m.time;
      sun.color.setRGB(1, mix(0.70, 0.93, day), mix(0.44, 0.80, day));
      sun.intensity = mix(3.4, 4.6, day);
      fill.intensity = mix(1.5, 1.35, day);
      fill.color.setRGB(mix(0.76, 0.74, day), mix(0.72, 0.84, day), mix(0.82, 0.94, day));
      air.body.value.set(mix(0.0075, 0.0011, smooth(0, 3.5, s)), 0.02, 0, 16);
      air.colour.value.setRGB(...(alongRGB([[0.86, 0.62, 0.50], [0.70, 0.75, 0.78]], day)));
      air.glow.value.setRGB(...(alongRGB([[1.3, 0.78, 0.44], [0.95, 0.92, 0.84]], day)));
      look.exposure = 1;
      look.contrast = mix(0.28, 0.4, day);
      look.saturation = 1.08;
      look.vignette = 0;

      if (!f.probe) {
        const drop = (v: number, k: number) => Math.max(0, v - m.dt * k);
        if (s < 3.4) saris.forEach((c, i) => c.step(m.dt, m.time + i * 2.3, breeze.set(0.2, 0, 0.7 + 0.8 * Math.sin(m.time * 0.37 + i * 0.6) + 4 * honk)));
        tug = drop(tug, 0.5); honk = drop(honk, 1.3); ok = drop(ok, 0.22); fright = drop(fright, 0.2);
      }
      paid.value = during(0, 0.12, 0.85, 1, ok);
      birds.startle.value = Math.sin(fright * Math.PI) * 1.4;
      birds.mesh.visible = s < 1.4 || s > 10.4;
      birds.at.set(s > 5 ? 20 : 0, s > 5 ? 26 : 17, s > 5 ? -300 : -40);
      dust.gain.value = 0.4 * (1 - 0.7 * day);
      kites.forEach((k, i) => {
        const far = s > 8 ? -330 : s > 3 ? -190 : -95, w = t * 0.35 + i * 1.9;
        k.position.set((i - 2.5) * 11 + 5 * Math.sin(w), 26 + (i % 3) * 7 + 2.2 * Math.sin(w * 1.7) + 3 * Math.sin(tug * Math.PI), far - (i % 2) * 24 + 4 * Math.cos(w));
        k.rotation.set(-0.5 + 0.3 * Math.sin(w * 2), 0.3 * Math.sin(w), 0.35 * Math.sin(w * 1.3) + tug * Math.sin(tug * 14) * 0.5);
        k.scale.setScalar(2.4);
      });

      first.forEach((q) => q.show(s < 5.75));
      saris.forEach((c) => (c.mesh.visible = s < 3.6));
      lines.forEach((l) => (l.visible = s < 3.6));
      lane.forEach((q) => q.show(s > 2.6 && s < 11.6));
      campus.forEach((q) => q.show(s > 9.4));
      // The crossing: traffic runs under the metro line, and waits at the kerb while you walk over.
      const push = during(4.9, 5.5, 6.1, 6.6, s) * 15;
      const cross = (k: number, v: number, lane_: number) => { const x = ((((t * v + k) % 1) + 1) % 1) * 170 - 85, g = Math.sign(x || 1) * Math.hypot(x, push); return [g * lane_, METRO + lane_ * 5.6] as const; };
      const ry = (l: number) => -l * Math.PI / 2;
      for (let i = 0; i < 4; i++) { const l = i % 2 ? 1 : -1, [x, z] = cross(i * 0.27 + 0.1, 0.045, l); autos.put(3 + i, x, 0, z, ry(l)); const [cx, cz] = cross(i * 0.24 + 0.22, 0.045, -l); cars.put(i, cx, 0, cz, ry(-l)); }
      for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, [x, z] = cross(i * 0.5 + 0.44, 0.045, l); trucks.put(i, x, 0, z, ry(l)); }
      const live = s > 2.6 && s < 7.4;
      cars.show(live);
      trucks.show(live);
      train.show(s > 2.4 && s < 6.4);
      const run = ((t * 0.055 + 0.42) % 1) * 300 - 130;
      for (let i = 0; i < 4; i++) train.put(i, run - i * 21.8, 0, METRO, -Math.PI / 2);
      autos.put(0, -4.3, 0.03 * Math.abs(Math.sin(honk * 22)) * honk, -71.5, 0.18);

      for (let i = 0; i < 4; i++) { const q = SHOPS[i], near = 1 - smooth(1.2, 2.4, Math.abs(s - 7 - i)); keen.value[i] = things[3 + i].hover; const g = near * (1.5 + 1.4 * things[3 + i].hover); T.lamp(i, q.side * 10.2, 3.1, q.z, g, 0.95 * g, 0.84 * g, 0.22); }
      T.lamp(4, 6.7, 2, -57.4, 2.2 * (1 - day), 1.4 * (1 - day), 0.6 * (1 - day), 0.35);
      sun.castShadow = true;
      if (f.probe) return;
      if (s > 9.6) T.reflect();
    },
    dispose: T.dispose,
  };
}
