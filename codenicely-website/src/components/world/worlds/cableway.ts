/**
 * "The founder's journey" (/founder-experience).
 *
 * Before dawn, one lit window at the foot of a mountain: a desk with a drawing on
 * it. Outside hangs the first car, on a trestle. From there the line goes up, and
 * the five pillars are its five pylons: the cable is strung to the next one while
 * you read. The third stands in the cloud, and the cloud opens. Above it the sun
 * is up, two climbers are on the ridge, and the cars run into a working station.
 * The last look is back down the whole line.
 *
 * Metres. The line climbs towards -z; its cables run at x = 3.1 (up) and -3.1
 * (down). Parts: tools/worlds/cableway.py.
 */
import { CatmullRomCurve3, Group, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, TubeGeometry, Vector3 } from "three";
import { AIR_GLSL, airUniforms } from "../air";
import { createCloth } from "../cloth";
import type { Thing, World, WorldKit } from "../runtime";
import { along, alongRGB, clamp, createSet, during, mix, seeded, smooth, view } from "../set";

const TOP = -430, CLOUD = 97, SIDE = 3.1;
const PYLONS = [0, 1, 2, 3, 4].map((i) => -40 - 80 * i);
/** Height of the ridge under the line. The pylons stand on its five shoulders. */
const ridge = (z: number) => { const t = Math.max(0, -z - 20); return t < 410 ? 0.5 * t + 5 * Math.sin((t * Math.PI) / 40) * smooth(0, 20, t) : 205 + 5 * Math.sin((410 * Math.PI) / 40) + (t - 410) * 0.95; };
const PAD = ridge(TOP);
const noise = (() => {
  const h = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const n = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
  return (x: number, y: number) => 0.55 * n(x, y) + 0.27 * n(x * 2.1 + 5, y * 2.1) + 0.13 * n(x * 4.3, y * 4.3 + 9) + 0.05 * n(x * 9, y * 9);
})();
const ground = (x: number, z: number) => {
  const d = Math.abs(x + 6 * Math.sin(z * 0.02)), up = ridge(z), low = smooth(-10, -120, z);
  const crag = 1 - Math.abs(noise(x * 0.014 + 3, z * 0.014) * 2 - 1);
  let y = up - low * Math.pow(Math.max(0, d - 17), 1.12) * 0.42 + (crag * 46 - 20) * smooth(18, 110, d) * (0.25 + 0.75 * low) + (noise(x * 0.09, z * 0.09) - 0.5) * 3.2 * smooth(9, 24, d);
  // The next mountain, across the valley on the left.
  y = Math.max(y, 250 - Math.hypot(x + 330, (z + 330) * 0.8) * 1.05 + crag * 60 - 30);
  y = mix(y, PAD, smooth(30, 20, Math.abs(x)) * smooth(26, 17, Math.abs(z - TOP + 2)));
  return y;
};
/** The cable's height above a place on the line. */
const HANGS: [number, number][] = [[-14, 5], ...PYLONS.map((z): [number, number] => [z, ridge(z) + 17.95]), [TOP, PAD + 5.2]];
const cable = (z: number) => {
  let i = 0;
  while (i < HANGS.length - 2 && z < HANGS[i + 1][0]) i++;
  const [a, b] = [HANGS[i], HANGS[i + 1]], t = clamp((z - a[0]) / (b[0] - a[0]));
  return mix(a[1], b[1], t) - 4 * t * (1 - t) * Math.abs(b[0] - a[0]) * 0.028;
};
const HUT: [number, number] = [6.6, -3], FIRST: [number, number] = [-7.6, -5];
const by = (i: number, put: number, x = 10) => view([x, cable(PYLONS[i]) - 6.6, PYLONS[i] + 16], [0, cable(PYLONS[i]) - 3.4, PYLONS[i] - 1], put, { fov: 46, tall: { eye: [x - 1, cable(PYLONS[i]) - 5, PYLONS[i] + 20], fov: 66 } });

const STOPS = [
  view([1.4, 1.95, 6.6], [6.3, 2.35, -3], 0.36, { fov: 50, up: 0.03, tall: { eye: [4.9, 1.9, 7.4], at: [6, 1.0, -3], fov: 62 } }),
  view([-3.6, 2.0, 4.4], [-7.6, 2.5, -5], -0.4, { fov: 46, tall: { eye: [-7, 2, 5.2], fov: 64 } }),
  view([1.0, 2.5, 4.2], [-0.4, 4.7, -14], 0.36, { fov: 46, tall: { eye: [0.6, 2.4, 4.6], fov: 66 } }),
  view([9.6, 8.4, -14], [1, 19, -42], 0, { fov: 50, tall: { eye: [8, 8, -14], fov: 66 } }),
  view([15, 15.4, -17], [0, 24, -52], -0.4, { fov: 46, tall: { eye: [12, 15, -15], fov: 64 } }),
  view([13, 21, -23], [-1, 40, -112], 0.3, { fov: 44, tall: { eye: [11, 21, -20], fov: 62 } }),
  by(0, -0.4), by(1, 0.4), by(2, -0.42), by(3, 0.4, 11), by(4, -0.4),
  view([74, 214, -262], [0, 171, -356], 0, { fov: 48, up: 0.02, tall: { eye: [70, 218, -250], fov: 70 } }),
  view([25, PAD + 5.4, -394], [0, PAD + 4.4, -428], 0.36, { fov: 46, tall: { eye: [15, PAD + 5, -390], fov: 66 } }),
  view([15.5, PAD + 3.4, -411], [-14, PAD + 5, -424], -0.36, { fov: 46, tall: { eye: [13, PAD + 3.4, -412], fov: 64 } }),
  view([12.4, PAD + 3.6, -415.4], [-46, PAD - 4, -330], 0.4, { fov: 48, tall: { eye: [12, PAD + 3, -416], fov: 66 } }),
  view([10.6, PAD + 6.4, -418], [0.5, PAD - 8, -340], 0.36, { fov: 50, tall: { eye: [8, PAD + 5, -418], fov: 68 } }),
];

export async function cableway(kit: WorldKit): Promise<World> {
  const day = { value: 0 }, strung = { value: -14 }, desk = { value: 1 };
  const T = await createSet(kit, "cableway", {
    stops: STOPS,
    far: 1500,
    sway: 0.3,
    decl: "uniform float uDay, uStrung, uDesk;",
    uniforms: { uDay: day, uStrung: strung, uDesk: desk },
    sky: /* glsl */ `
    float peaks(float az, float k) { float a = az * k; return 0.5 * abs(fract(a) - 0.5) * 2.0 + 0.3 * n2(vec2(a * 3.0, k)) + 0.14 * n2(vec2(a * 9.0, k + 4.0)) + 0.07 * n2(vec2(a * 27.0, k)); }
    vec3 skyIn(vec3 d) {
      float y = d.y, az = atan(d.x, d.z), to = max(dot(normalize(vec3(d.x, 0.001, d.z)), normalize(vec3(uToSun.x, 0.0, uToSun.z))), 0.0), up = max(y, 0.0);
      vec3 night = mix(vec3(0.15, 0.17, 0.27), vec3(0.018, 0.03, 0.075), smoothstep(0.0, 0.55, up)) + vec3(0.34, 0.16, 0.10) * exp(-up * 9.0) * (0.25 + 0.75 * to) + stars(normalize(d)) * smoothstep(0.08, 0.35, up);
      vec3 noon = mix(mix(vec3(1.02, 0.78, 0.57), vec3(0.42, 0.58, 0.78), smoothstep(0.0, 0.2, up)), vec3(0.055, 0.17, 0.42), smoothstep(0.08, 0.75, up)); noon += vec3(0.7, 0.42, 0.2) * pow(to, 6.0) * exp(-up * 5.0);
      noon = mix(noon, vec3(1.02, 0.92, 0.84), 0.4 * clouds(vec3(d.x * 2.2, up, d.z), 0.22, uTime * 0.0015));
      float disc = dot(normalize(d), uToSun); noon += vec3(9.0, 6.6, 4.0) * smoothstep(0.99955, 0.9997, disc) + vec3(0.9, 0.6, 0.35) * pow(max(disc, 0.0), 90.0);
      vec3 c = mix(night, noon, uDay);
      float a = az / 6.28318 + 0.5, w = fwidth(d.y) + 0.0006;
      if (y < 0.2 && y > -0.09) for (int k = 0; k < 2; k++) {
        float K = k == 0 ? 9.0 : 15.0, o = k == 0 ? 0.0 : 0.37, top = (k == 0 ? 0.035 : 0.004) + (k == 0 ? 0.135 : 0.075) * peaks(a + o, K), in_ = 1.0 - smoothstep(top - w, top + w, y);
        vec2 q = vec2((a + o) * 30.0 * (k == 0 ? 1.0 : 1.7) + 5.0 * y * sin((a + o) * K * 6.28), y * 9.0); float fold = abs(fbm(q + vec2(y * 9.0, 0.0)) - 0.47) * 2.0, r = fbm(q * 2.0 + vec2(0.11, 0.05)) - fbm(q * 2.0), lit = clamp(0.6 * smoothstep(-0.05, 0.06, r) + 0.4 * smoothstep(-0.5, 0.5, sin((a + o) * K * 6.28 + 1.0) + 0.8 * (fold - 0.3)), 0.0, 1.0);
        vec3 snow = mix(vec3(0.050, 0.066, 0.125), mix(vec3(0.33, 0.41, 0.60), vec3(1.0, 0.82, 0.66), lit), uDay), stone = mix(vec3(0.030, 0.036, 0.065), mix(vec3(0.17, 0.19, 0.27), vec3(0.36, 0.30, 0.28), lit), uDay);
        // Alpenglow: the first light is red, takes the summits, and comes down the faces as the day does.
        float first = smoothstep(0.02, 0.30, uDay) * smoothstep(1.0, 0.55, uDay), edge = mix(top * 0.94, -0.03, smoothstep(0.05, 0.85, uDay)); vec3 rose = vec3(1.35, 0.46, 0.34) * first * smoothstep(edge - 0.012, edge + 0.02, y) * (0.35 + 0.65 * lit); snow += rose; stone += rose * 0.42;
        vec3 hill = mix(snow, stone, 0.8 * smoothstep(0.50, 0.66, fbm(q * vec2(2.6, 1.6) + 5.0) + 0.9 * (0.05 - y)));
        c = mix(c, mix(hill, c, k == 0 ? 0.42 : 0.24), in_);
      }
      c = mix(mix(vec3(0.10, 0.115, 0.18), vec3(0.72, 0.68, 0.68), uDay), c, smoothstep(-0.075, 0.03, y));
      return c; }`,
    ground: [0.35, 0.38, 0.44],
    dresses: {
      hill: { colour: 0xe9eef4, flat: true, grain: `{ vec3 g = inverseTransformDirection(normalize(vNormal), viewMatrix); float near = 1.0 / (1.0 + length(vWorld - cameraPosition) * 0.02);
        vec2 p = vWorld.xz; float rel = fbm(p * 0.22 + uToSun.xz * 0.28) - fbm(p * 0.22), fine = n2(p * 2.6 + uToSun.xz * 0.3) - n2(p * 2.6);
        float rock = smoothstep(0.80, 0.72, g.y + 0.30 * (fbm(p * 0.11 + vWorld.y * 0.05) - 0.5) + 0.16 * (n2(p * 0.9) - 0.5) * near); vec3 stone = vec3(0.2); if (rock > 0.004) stone = mix(vec3(0.13, 0.13, 0.15), vec3(0.36, 0.33, 0.31), fbm(p * 0.35 + vWorld.y * vec2(0.2, 0.5))) * (0.6 + 0.8 * mix(0.5, n2(p * 1.6 + vWorld.y * vec2(1.1, 2.3)), near)) * (1.0 - 1.6 * clamp(-rel, 0.0, 0.35));
        vec3 snow = diffuseColor.rgb * (1.0 - 1.5 * clamp(-rel, 0.0, 0.3) - 0.5 * clamp(-fine, 0.0, 0.4) * near) * (0.93 + 0.1 * n2(p * 0.05)); snow = mix(snow, snow * vec3(0.86, 0.92, 1.04), 0.6);
        float tr = smoothstep(0.55, 0.12, abs(p.x - (6.4 - 0.5 * sin(p.y * 0.3)) * smoothstep(-6.0, 3.0, p.y) - (1.0 - smoothstep(-6.0, 3.0, p.y)) * (-9.0 + 1.6 * sin(p.y * 0.11)))) * step(-405.0, p.y); snow *= 1.0 - 0.28 * tr * (0.6 + 0.4 * step(0.5, fract(p.y * 1.4)));
        diffuseColor.rgb = mix(snow, stone, rock); }` },
      snow: { colour: 0xf2f5f8, grain: "diffuseColor.rgb *= 0.92 + 0.1 * n2(vMetre * 6.0);" },
      wood: { colour: 0x6e4728, grain: "diffuseColor.rgb *= 0.6 + 0.5 * n2(vMetre * vec2(3.0, 42.0)) + 0.18 * n2(vMetre * 3.0 + vWorld.y);" },
      plank: { colour: 0x8a5c36, grain: "{ float p = vMetre.x / 0.18; diffuseColor.rgb *= 0.66 + 0.26 * h1(floor(p)) + 0.26 * n2(vMetre * vec2(46.0, 2.0)); diffuseColor.rgb *= 1.0 - 0.4 * smoothstep(0.07, 0.0, min(fract(p), 1.0 - fract(p))) * clamp(1.5 - fwidth(p) * 3.0, 0.0, 1.0); }" },
      oak: { colour: 0xb98a56, rough: 0.45, shine: 0.3, grain: "diffuseColor.rgb *= 0.74 + 0.3 * n2(vMetre * vec2(4.0, 36.0));", glow: "own = diffuseColor.rgb * vec3(1.0, 0.62, 0.3) * 0.10 * (1.0 - uDay);" },
      stone: { colour: 0x7d7872, grain: "{ vec2 b = bricks(vMetre, vec2(0.62, 0.3)); diffuseColor.rgb *= (0.62 + 0.42 * b.y) * (0.75 + 0.4 * fbm(vMetre * 2.0)) * (1.0 - 0.45 * b.x); }" },
      iron: { colour: 0x2c2c2e, rough: 0.45, shine: 0.6 },
      steel: { colour: 0x8f979c, rough: 0.4, metal: 0.5, shine: 0.6 },
      brass: { colour: 0xc2934a, rough: 0.3, metal: 0.8, shine: 1 },
      red: { colour: 0xc2401f, rough: 0.32, shine: 0.6 },
      cream: { colour: 0xefe6d4, rough: 0.4, shine: 0.4 },
      glass: { colour: 0x16222b, rough: 0.05, shine: 1.5, glow: "own = vec3(1.0, 0.62, 0.30) * 0.32 * (1.0 - uDay);" },
      warm: { colour: 0x3a2413, rough: 0.2, shine: 0.7, glow: "own = vec3(1.0, 0.60, 0.27) * (0.75 + 0.5 * h2(floor(vWorld.xy * vec2(0.48, 0.42)))) * mix(0.95, 0.28, uDay);" },
      bulb: { colour: 0xfff0d0, glow: "own = vec3(5.0, 3.3, 1.6) * mix(1.0, 0.25, uDay);" },
      lampred: { colour: 0x7a1508, glow: "own = vec3(5.0, 0.5, 0.16) * step(uStrung, vOwn.z + 6.0) * (0.35 + 0.65 * smoothstep(0.55, 0.95, sin(uTime * 2.4 + vOwn.z))) * mix(1.0, 0.5, uDay);" },
      paper: { colour: 0xf1e9d8, sides: true, grain: "{ vec2 g = abs(fract(vMetre * 11.0) - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.30, 0.38), 0.3 * smoothstep(0.05, 0.0, min(g.x, g.y))); float l = abs(vMetre.y - 0.12 - vMetre.x * 0.55); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.18, 0.08), smoothstep(0.012, 0.006, l)); }" },
      rubber: { colour: 0x1b1b1c },
      wire: { colour: 0x24262a, rough: 0.5, shine: 0.6, grain: "if (vWorld.z < uStrung) discard;" },
      rope: { colour: 0xe06a35 },
      pine: { colour: 0x24382f, sides: true, grain: "{ float s = smoothstep(0.45, 0.95, 0.65 * n2(vMetre * vec2(13.0, 7.0) + vOwn.xz) + 0.45 * vMetre.y); diffuseColor.rgb *= 0.55 + 0.7 * n2(vMetre * vec2(9.0, 2.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.89, 0.95), s * 0.8); }" },
      bark: { colour: 0x4a3729 },
      rock: { colour: 0x5a5654, grain: "{ vec3 g = normalize(cross(dFdx(vWorld), dFdy(vWorld))); g *= sign(dot(g, cameraPosition - vWorld)); diffuseColor.rgb *= 0.6 + 0.7 * fbm(vMetre * 2.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.93, 0.97), smoothstep(0.45, 0.72, g.y + 0.2 * n2(vWorld.xz * 3.0))); }" },
      coat: { colour: 0xb8401f, grain: "diffuseColor.rgb *= 0.86 + 0.2 * step(0.12, fract(vMetre.y * 9.0));" },
      coat2: { colour: 0x2f5748, grain: "diffuseColor.rgb *= 0.86 + 0.2 * step(0.12, fract(vMetre.y * 9.0));" },
      trouser: { colour: 0x23252b }, pack: { colour: 0x4b4138 }, skin: { colour: 0x9a6a4a },
      flag: { colour: 0xd2552b, sides: true, thin: 0.5 },
    },
    sun: { dir: [0.17, 0.23, 0.95], colour: 0xffd8ac, power: 1, reach: 42 },
    fill: { sky: 0x9fb4d4, ground: 0x8490a4, power: 0.4 },
    lamps: 6,
    finish: { bloom: 0.36, knee: 1.35, shafts: 0, reach: 70 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(12);

  // ---- the mountain ----
  const fine = kit.tier === 2 ? 1 : 0.6;
  T.land("hill", -470, 430, 130, -660, ground, Math.round(180 * fine), Math.round(158 * fine)).castShadow = false;
  const woods: [number[][], number[][]] = [[], []];
  for (let i = 0; i < 9000 && woods[0].length + woods[1].length < (kit.tier === 2 ? 460 : 240); i++) {
    const x = (rnd() - 0.5) * 300, z = 60 - rnd() * 270, y = ground(x, z);
    if (y > 92 * (0.5 + 0.5 * rnd()) || y < -60 || Math.abs(x) < 15 + 10 * rnd() || (z > -26 && Math.abs(x) < 20) || (z > 6 && Math.abs(x) < 46)) continue;
    const slope = Math.abs(ground(x + 2, z) - y) + Math.abs(ground(x, z + 2) - y);
    if (slope > 3) continue;
    woods[rnd() < 0.5 ? 0 : 1].push([x, y - 0.3, z, rnd() * 6, 0.7 + rnd() * 0.75, 0.75 + rnd() * 0.8]);
  }
  const forest = [T.place("pine_a", woods[0], false), T.place("pine_b", woods[1], false), T.place("pine_a", [[13.5, 0, -11, 1, 0.9], [15.5, 0, -4, 2, 1.1], [-15, 0, -12, 3, 1.05], [-17, 0, -3, 1, 0.8]]), T.place("pine_b", [[12, 0, -15.5, 2, 1], [-13, 0, -16, 2, 1.2]])];
  const stones: number[][] = [];
  for (let i = 0; i < 90; i++) { const z = -30 - rnd() * 430, s = rnd() < 0.5 ? -1 : 1, x = s * (13 + rnd() * 26); if (Math.abs(z - TOP) < 30 && Math.abs(x) < 34) continue; const k = 0.7 + rnd() * rnd() * 4.4; stones.push([x, ground(x, z) - 0.2 * k, z, rnd() * 6, k, k * (0.7 + 0.5 * rnd())]); }
  T.place("rock_a", stones.slice(0, 45));
  T.place("rock_b", stones.slice(45));

  // ---- the foot ----
  const footOf = [T.place("hut", [[HUT[0], 0, HUT[1], -0.12]]), T.place("trestle", [[FIRST[0], 0, FIRST[1], 0.5]]), T.place("base", [[0, 0, -14]])];
  const first = T.one("car");
  first.rotation.order = "YXZ";
  const wheels = [T.one("wheel"), T.one("wheel")];
  wheels[0].position.set(0, 5, -14);
  wheels[1].position.set(0, PAD + 5.2, TOP);
  for (const g of [first]) g.position.set(FIRST[0], 4.12, FIRST[1]);

  // ---- the line ----
  T.place("pylon", PYLONS.map((z) => [0, ridge(z), z]));
  for (const x of [SIDE, -SIDE]) {
    const p: Vector3[] = [];
    for (let i = 0; i < HANGS.length - 1; i++) for (let j = 0; j < 12; j++) { const z = mix(HANGS[i][0], HANGS[i + 1][0], j / 12); p.push(new Vector3(x, cable(z), z)); }
    p.push(new Vector3(x, HANGS[6][1], TOP));
    T.own(new TubeGeometry(new CatmullRomCurve3(p, false, "centripetal"), 420, 0.045, 5), "wire", false);
  }
  const CARS = 18, cars = T.many("car", CARS);

  // ---- the top ----
  const topOf = [T.place("station", [[0, PAD, TOP]]), T.place("lodge", [[-27, PAD - 0.4, TOP + 4, 0.5], [27, PAD - 0.6, TOP - 9, -0.55], [-33, ground(-33, TOP - 18) - 0.6, TOP - 18, 0.3]])];
  // Real cloth on the poles: held along one edge, filled and dropped by the wind off the ridge.
  const flags = [-13, -10.5, -8].map((x) => { const c = createCloth({ w: 2.6, h: 1.5, nx: 14, ny: 8, held: (u) => u === 0, weight: 0.45 }); const m = T.own(c.geometry, "flag"); m.position.set(x, PAD + 7.85, TOP + 12.2); m.frustumCulled = false; return c; }), blow = new Vector3();

  // ---- two on a rope ----
  const pair = [T.one("climber_a"), T.one("climber_b")];
  const rope = (() => { const p = Array.from({ length: 13 }, (_, i) => new Vector3(0, -0.34 * 4 * (i / 12) * (1 - i / 12), i / 12)); return T.own(new TubeGeometry(new CatmullRomCurve3(p), 24, 0.012, 4), "rope", false); })();
  const from = new Vector3(), to = new Vector3();

  // ---- the cloud: sheets of it, one over another, open where you are ----
  const sheets = kit.tier === 2 ? 6 : 4, gap = { value: 0 }, sea = new Group();
  for (let i = 0; i < sheets; i++) {
    const k = i / (sheets - 1), m = new Mesh(new PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), new ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, blending: NormalBlending,
      uniforms: { ...airUniforms(air), ...T.shared, uK: { value: k }, uGap: gap },
      vertexShader: "varying vec3 vWorld; void main() { vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }",
      fragmentShader: `varying vec3 vWorld; uniform float uK, uGap; ${AIR_GLSL} ${T.GLSL} void main() { vec2 p = vWorld.xz * 0.0085 + vec2(uTime * 0.004, uTime * 0.002); float dist = length(vWorld - cameraPosition);
        if (dist > 1500.0) discard; float broad = 0.62 * n2(p) + 0.3 * n2(p * 2.1 + 7.1), n = broad + 0.42 * fbm(p * 3.3 + 4.0) - 0.05; float thr = 0.30 + 0.46 * uK * uK; float a = smoothstep(thr, thr + 0.20, n); a *= smoothstep(6.0, 60.0, dist) * mix(1.0, smoothstep(20.0, 170.0, length(vWorld.xz - cameraPosition.xz)), uGap);
        if (a < 0.004) discard; vec2 e = p + uToSun.xz * 0.05; float lit = clamp(0.30 + 4.2 * (broad - 0.62 * n2(e) - 0.3 * n2(e * 2.1 + 7.1) + 0.24 * (n2(p * 3.3 + 4.0) - n2(e * 3.3 + 4.0))) + 0.35 * uK, 0.0, 1.2);
        vec3 c = mix(mix(vec3(0.085, 0.10, 0.165), vec3(0.17, 0.18, 0.25), lit), mix(vec3(0.26, 0.34, 0.54), vec3(0.98, 0.84, 0.70), lit), uDay);
        gl_FragColor = vec4(throughAir(c, vWorld), a * 0.88 * smoothstep(1500.0, 700.0, dist) ); }`,
    }));
    m.position.set(0, CLOUD - 7 + 14 * k, -300);
    m.renderOrder = 3 + i;
    sea.add(m);
  }
  scene.add(sea);
  const flakes = T.motes({ count: kit.tier === 2 ? 900 : 300, box: [26, 16, 26], size: 0.028, colour: [0.86, 0.9, 1], drift: [0.7, -0.9, 0.35], wander: 0.5, gain: 0.7, solid: true });
  const birds = T.flock({ count: 9, at: [-20, PAD + 14, -350], round: 34, size: 0.8, colour: [0.12, 0.12, 0.14] });

  let now = 0, run = 0, spin = 0;
  const swing = { v: 0 }, hurry = { v: 0 }, kick = { v: 0 };
  const things: Thing[] = [
    { at: new Vector3(FIRST[0], 1.8, FIRST[1]), r: 1.5, hover: 0, on: () => now < 2.4, act: () => { swing.v = 1; } },
    { at: new Vector3(HUT[0] - 0.6, 1.7, HUT[1] + 1.4), r: 1.5, hover: 0, on: () => now < 0.8, act: () => { desk.value = desk.value > 0.5 ? 0.12 : 1; } },
    ...PYLONS.map((z): Thing => ({ at: new Vector3(0, cable(z) - 1, z), r: 3, hover: 0, on: () => Math.abs(now - 6 - (-40 - z) / 80) < 0.6, act: () => { hurry.v = 1; } })),
    { at: new Vector3(0, PAD + 4, TOP + 6), r: 8, hover: 0, on: () => now > 11.4, act: () => { hurry.v = 1; kick.v = 1; } },
  ];

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, first: 1, supported: 2, comein: 3, framework: [3.95, 4.05], pillars: 5, "pillar-0": [5.95, 6.05], "pillar-1": [6.95, 7.05], "pillar-2": [7.95, 8.05], "pillar-3": [8.95, 9.05], "pillar-4": [9.95, 10.05], journey: [10.95, 11.05], support: [11.95, 12.05], bootstrapped: 13, movement: 14, close: 15 },
    frame(f) {
      now = clamp(f.at, 0, T.last);
      const s = now, d = smooth(6.9, 8.0, s), inside = during(6.75, 7.25, 7.45, 7.95, s);
      day.value = d;
      const m = T.ride(f);
      if (!f.probe) {
        swing.v = Math.max(0, swing.v - m.dt * 0.25);
        hurry.v = Math.max(0, hurry.v - m.dt * 0.3);
        kick.v = Math.max(0, kick.v - m.dt * 0.5);
        if (s > 6.4) flags.forEach((c, i) => c.step(m.dt, m.time + i * 3.7, blow.set(7.5 + 2.5 * Math.sin(m.time * 0.31 + i), 0, 1.6 * Math.sin(m.time * 0.23 + i * 2))));
        const pace = 1 + 2.4 * hurry.v;
        run += m.dt * 5 * pace;
        spin += m.dt * (5 / 3.1) * pace;
      }
      birds.startle.value += ((kick.v > 0 ? 1 : 0) - birds.startle.value) * 0.04;
      sun.intensity = mix(0.42, 3.5, d);
      sun.color.setRGB(mix(0.55, 1, d), mix(0.68, 0.86, d), mix(1, 0.66, d));
      fill.intensity = mix(0.5, 0.82, d);
      fill.color.setRGB(mix(0.42, 0.66, d), mix(0.52, 0.78, d), mix(0.84, 1.0, d));
      fill.groundColor.setRGB(mix(0.14, 0.62, d), mix(0.17, 0.62, d), mix(0.26, 0.68, d));
      // The cloud closes round the line, and opens.
      air.body.value.set(mix(0.0014, 0.0004, d) + 0.045 * inside, 0.012 * (1 - d), 0, 60);
      air.colour.value.setRGB(...alongRGB([[0.10, 0.115, 0.18], [0.62, 0.69, 0.82]], mix(d, clamp(d + 0.25), inside)));
      air.glow.value.setRGB(...alongRGB([[0.16, 0.13, 0.17], [1.15, 0.96, 0.76]], d));
      gap.value = during(5.6, 6.4, 7.7, 8.6, s);
      look.exposure = 1;
      look.contrast = 0.32;
      look.saturation = 1.08;
      look.vignette = 0.22 * (1 - d);
      flakes.gain.value = 0.75 * (1 - smooth(7.6, 8.3, s)) + 0.12;
      forest.forEach((g) => g.show(s < 8.7 || s > 14.4));
      footOf.forEach((g) => g.show(s < 6.3));
      first.visible = s < 6.3;
      topOf.forEach((g) => g.show(s > 6.9));
      sea.visible = s > 4.6;
      const above = m.eye.y > CLOUD;
      sea.children.forEach((c, i) => { c.renderOrder = 3 + (above ? i : sheets - i); });

      // ---- the line, strung as far as you have read ----
      const z = s < 5 ? mix(-14, -40, smooth(3.6, 4.8, s)) : along([-40, -42, -122, -202, -282, -362, TOP], Math.min(s - 5 + 0.35, 6));
      strung.value = z;
      const L = TOP + 14, whole = Math.abs(L) * 2;
      for (let i = 0; i < CARS; i++) {
        const q = (run + (whole * i) / CARS) % whole, upward = q < whole / 2, zz = upward ? -14 - q : TOP + (q - whole / 2), k = smooth(z + 3, z + 14, zz) * smooth(-14.5, -17, zz);
        cars.put(i, upward ? SIDE : -SIDE, cable(zz), zz, upward ? 0 : Math.PI, k > 0.01 ? k : 0.0001);
      }
      wheels[0].rotation.y = wheels[1].rotation.y = z < -39 ? spin : 0;
      const sw = Math.sin(f.time * 1.5) * (0.012 + 0.09 * swing.v + 0.03 * things[0].hover);
      first.rotation.set(sw, 0.5 + Math.PI / 2, sw * 0.5);

      // ---- the pair on the ridge ----
      const walk = mix(-274, -296, smooth(8, 10, s));
      pair.forEach((g, i) => { const pz = walk - i * 3.4, px = 8.2 + 0.8 * Math.sin(pz * 0.11), stride = Math.abs(Math.sin(pz * 2.2 + i)) * 0.03; g.position.set(px, ground(px, pz) + stride, pz); g.rotation.y = 0.14 * Math.sin(pz * 0.11); g.visible = s > 7.4 && s < 11.4; });
      from.copy(pair[0].position).y += 1.02;
      to.copy(pair[1].position).y += 1.02;
      rope.position.copy(from);
      rope.lookAt(to);
      rope.scale.set(1, 1, from.distanceTo(to));
      rope.visible = pair[0].visible;

      // ---- lamps ----
      const n = 1 - d, w = 1 - 0.85 * smooth(1.4, 3, s);
      T.lamp(0, HUT[0] - 0.4, 1.75, HUT[1] + 0.7, 2.6 * n * desk.value, 1.6 * n * desk.value, 0.75 * n * desk.value, 0.28);
      T.lamp(1, HUT[0] - 0.8, 1.6, HUT[1] + 3.4, 0.85 * n * w * desk.value, 0.5 * n * w * desk.value, 0.22 * n * w * desk.value, 0.16);
      T.lamp(2, -3.6, 4.6, -10.6, 1.6 * n, 1.0 * n, 0.5 * n, 0.08);
      T.lamp(3, 3.6, 4.6, -10.6, 1.6 * n, 1.0 * n, 0.5 * n, 0.08);
      T.lamp(4, FIRST[0] + 3, 3.4, FIRST[1] + 3.6, 1.3 * n, 0.85 * n, 0.45 * n, 0.07);
      T.lamp(5, 0, PAD + 6.4, TOP + 1, mix(2.4, 0.9, d), mix(1.6, 0.6, d), mix(0.8, 0.32, d), 0.02);
    },
    dispose: T.dispose,
  };
}
