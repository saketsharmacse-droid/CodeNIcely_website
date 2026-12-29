/**
 * "A planet of industries" (/industries).
 *
 * One small planet with a road all the way round it, and four kinds of work along
 * the road: a steel depot, a fabrication shop, a truck terminal, a street of houses.
 * The sun stays where it is and the reader is carried round, so it is morning at the
 * depot, noon at the shop, dusk at the terminal and night over the houses. Past them
 * the road runs through open land to a sign with nothing on it: "Not on the list?"
 *
 * Metres. The planet is a ball of radius R about the origin and the road is its
 * equator, in the plane z = 0. A place is `u` metres along the road from a quarter
 * and `v` metres to the side of it; the camera is described flat and wrapped round.
 * Parts: tools/worlds/planet.py.
 */
import { AdditiveBlending, BackSide, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import { AIR_GLSL, airUniforms } from "../air";
import type { Thing, World, WorldKit } from "../runtime";
import { along, clamp, createSet, during, mix, seeded, smooth, steady, type V3, view } from "../set";

const R = 64, RAD = Math.PI / 180, ROUND = 2 * Math.PI * R;
/** Where each quarter stands on the road, in degrees; the last is the open land. */
const AT = [0, 62, 132, 205, 318];
type Stop = { turn: number; at: ReturnType<typeof view>; far?: number };
const S: Stop[] = [
  { turn: -14, at: view([0, 16, 226], [0, -R, 0], 0.47, { fov: 42, up: -0.05, tall: { eye: [0, 10, 320], at: [0, -R - 14, 0], fov: 60 } }), far: 1 }, // arrival
  { turn: 0, at: view([13, 9, 31], [1, 2.4, -10], 0.36, { fov: 46, tall: { eye: [10, 12, 40], at: [0, 3, -8], fov: 56 } }) }, // metals distribution
  { turn: 62, at: view([-13, 6.5, 30], [0, 5, -10], -0.36, { fov: 48, tall: { eye: [-9, 11, 42], at: [1, 5, -8], fov: 56 } }) }, // metal fabrication
  { turn: 132, at: view([14, 13, 31], [0, 1.6, -9], 0.36, { fov: 48, tall: { eye: [11, 14, 40], at: [0, 2, -8], fov: 56 } }) }, // logistics
  { turn: 205, at: view([-14, 13, 31], [0, 1, -10], -0.36, { fov: 48, tall: { eye: [-9, 15, 40], at: [0, 1, -9], fov: 56 } }) }, // communities
  { turn: 318, at: view([9, 3.4, 22], [0, 3.4, -8], 0.36, { fov: 46, tall: { eye: [6, 5, 30], at: [0, 3.4, -8], fov: 52 } }) }, // not on the list
  { turn: 392, at: view([0, 34, 132], [0, -9, 0], 0, { fov: 50, tall: { eye: [0, 60, 250], at: [0, -R - 2, 0], fov: 60 } }), far: 0.85 }, // how it works
  { turn: 448, at: view([-15, 3.6, 5.6], [10, -0.4, -2.2], -0.3, { fov: 50, tall: { eye: [-17, 5, 7], at: [6, 0, -1.6], fov: 58 } }) }, // you own
  { turn: 572, at: view([0, 148, -84], [0, -R, 0], 0.47, { fov: 42, tall: { eye: [0, 230, -130], at: [0, -R - 6, -13], fov: 60 } }), far: 1 }, // close
];
const LAST = S.length - 1;

export async function planet(kit: WorldKit): Promise<World> {
  const rise = { value: new Vector3(0, 1, 0) }, space = { value: 1 }, off = { value: 0 }, big = kit.tier === 2;
  const T = await createSet(kit, "planet", {
    stops: S.map((q) => q.at),
    far: 1500,
    sway: 0.5,
    decl: `uniform vec3 uRise; uniform float uSpace, uOff; varying float vPick;
      float dark(vec3 p) { return smoothstep(0.16, -0.05, dot(normalize(p), uToSun)); }
      vec2 onRoad(vec3 p) { return vec2(atan(p.x, p.y), asin(clamp(p.z / length(p), -1.0, 1.0))) * ${R}.0; }
      float off(float u, float deg) { float d = u - deg * ${((RAD) * R).toFixed(5)}; return d - ${ROUND.toFixed(4)} * floor(d / ${ROUND.toFixed(4)} + 0.5); }`,
    uniforms: { uRise: rise, uSpace: space, uOff: off },
    sky: /* glsl */ `vec3 skyIn(vec3 d) { float y = max(dot(d, uRise), 0.0), e = dot(uRise, uToSun), s = max(dot(d, uToSun), 0.0);
      vec3 flat_ = normalize(d - uRise * dot(d, uRise) + 1e-4), sf = normalize(uToSun - uRise * e + 1e-4); float to = max(dot(flat_, sf), 0.0);
      vec3 noon = mix(vec3(0.74, 0.80, 0.77), vec3(0.12, 0.36, 0.55), smoothstep(-0.05, 0.6, y)), dusk = mix(mix(vec3(0.52, 0.24, 0.20), vec3(1.2, 0.60, 0.26), to), mix(vec3(0.075, 0.085, 0.15), vec3(0.20, 0.16, 0.22), to), smoothstep(0.0, 0.45, y)), night = mix(vec3(0.050, 0.060, 0.085), vec3(0.010, 0.015, 0.030), smoothstep(0.0, 0.5, y));
      vec3 c = mix(night * 1.5, mix(dusk, noon, smoothstep(0.08, 0.42, e)), smoothstep(-0.34, 0.0, e));
      float mist = fbm(d.xy * 2.2 + d.z * 1.7 + 3.0) * fbm(d.yz * 3.1 - d.x); vec3 deep = vec3(0.0075, 0.0095, 0.016) + vec3(0.085, 0.034, 0.018) * mist * mist * 2.2 + vec3(0.010, 0.030, 0.040) * fbm(d.xy * 1.3 - 4.0) * mist;
      c = mix(c, deep, uSpace); c += stars(d) * max(uSpace, smoothstep(0.0, -0.3, e)) * 1.3; c += vec3(1.0, 0.74, 0.46) * (pow(s, 60.0) * 0.30 + pow(s, 900.0) * 6.0); return c; }`,
    ground: [0.10, 0.11, 0.08],
    dresses: {
      earth: {
        colour: 0xffffff, flat: true,
        grain: `{ vec2 q = onRoad(vWorld); float u = q.x, v = q.y, cap = smoothstep(46.0, 58.0, abs(v)); vec2 e = mix(q, vWorld.xy, step(0.5, cap)); float n = mix(fbm(q * 0.05 + 3.0), fbm(vWorld.xy * 0.05 + 3.0), cap), m = mix(n2(q * 0.9), n2(vWorld.xy * 0.9), cap), g = n2(e * 5.0), up = dot(normalize(vNormal), normalize(vWorld)); vec2 f = vec2(u + v * 0.25, v - u * 0.1) / vec2(17.0, 12.0), c = floor(f); float r = h2(c), rows = 0.5 + 0.5 * sin((r > 0.5 ? f.x * 17.0 : f.y * 12.0) * 5.2);
          vec3 grass = mix(vec3(0.085, 0.135, 0.040), vec3(0.215, 0.225, 0.075), n) * (0.75 + 0.3 * m + 0.2 * g), crop = r < 0.3 ? vec3(0.42, 0.31, 0.10) : r < 0.55 ? vec3(0.13, 0.19, 0.055) : r < 0.75 ? vec3(0.235, 0.15, 0.085) : vec3(0.27, 0.27, 0.10); crop *= (0.74 + 0.3 * rows) * (0.85 + 0.25 * m);
          float hedge = joint(f, 0.05); vec3 k = mix(grass, mix(crop, grass * 0.6, hedge), smoothstep(8.0, 11.0, abs(v)) * (1.0 - cap) * smoothstep(0.35, 0.5, n2(q * 0.022 + 9.0)));
          float near = min(min(abs(off(u, 0.0)), abs(off(u, 62.0))), abs(off(u, 132.0))), yard = smoothstep(22.6, 22.2, near) * smoothstep(-26.0, -25.6, v) * smoothstep(12.0, 11.6, v); vec2 s = q / 4.0; vec3 slab = vec3(0.36, 0.335, 0.295) * (0.74 + 0.2 * h2(floor(s)) + 0.14 * n2(q * 0.5) + 0.1 * g) * (1.0 - 0.4 * joint(s, 0.012)); slab *= 1.0 - 0.35 * smoothstep(0.55, 0.8, n2(q * 0.31));
          k = mix(k, slab, yard); float h = abs(off(u, 205.0)); k = mix(k, mix(vec3(0.075, 0.15, 0.035), vec3(0.12, 0.20, 0.05), step(0.5, fract(v / 1.6))) * (0.8 + 0.3 * g), smoothstep(34.0, 32.0, h) * smoothstep(32.0, 29.0, abs(v))); float o = off(u, 318.0); k = mix(k, vec3(0.30, 0.235, 0.155) * (0.75 + 0.4 * m), smoothstep(8.0, 6.5, abs(o)) * smoothstep(-12.0, -11.0, v) * step(v, 0.0));
          k = mix(k, vec3(0.27, 0.23, 0.18) * (0.6 + 0.6 * n2(e * 1.4)), smoothstep(0.86, 0.72, up)); float road = smoothstep(3.75, 3.6, abs(v)); vec3 tar = vec3(0.075, 0.072, 0.070) * (0.8 + 0.3 * g + 0.2 * m); tar = mix(tar, vec3(0.62, 0.58, 0.50), max(step(abs(v), 0.075) * step(fract(u / 5.4), 0.5), step(abs(abs(v) - 3.3), 0.06)) * 0.85); k = mix(k, vec3(0.33, 0.31, 0.27), smoothstep(5.2, 5.1, abs(v)) * max(yard, smoothstep(34.0, 32.0, h))); diffuseColor.rgb = mix(k, tar, road); }`,
        glow: `{ vec2 q = onRoad(vWorld); float w = ${(ROUND / 36).toFixed(4)}, side = step(0.5, fract(q.x / w / 2.0)) * 2.0 - 1.0; vec2 a = vec2((fract(q.x / w) - 0.5) * w, q.y - side * 3.1); own = diffuseColor.rgb * vec3(2.6, 1.25, 0.48) * exp(-dot(a, a) * 0.10) * dark(vWorld) * mix(2.0, 4.5, uSpace); vec2 s = vWorld.xy / 7.0 + vWorld.z * 0.02, i = floor(s), j = fract(s) - 0.5 - 0.6 * (vec2(h2(i + 3.0), h2(i + 9.0)) - 0.5); own += vec3(2.6, 1.15, 0.36) * step(0.72, h2(i + floor(vWorld.z / 7.0))) * smoothstep(0.10, 0.02, length(j)) * dark(vWorld) * uSpace; }`,
      },
      clad: { colour: 0xb9b5a8, rough: 0.6, shine: 0.2, grain: "{ float q = onRoad(vOwn).x, w = 0.5 + 0.5 * sin(vMetre.x * 21.0); vec3 t = abs(off(q, 0.0)) < 24.0 ? vec3(0.33, 0.42, 0.41) : abs(off(q, 62.0)) < 24.0 ? vec3(0.62, 0.55, 0.43) : vec3(0.60, 0.60, 0.56); diffuseColor.rgb = t * (0.80 + 0.2 * w) * (0.82 + 0.25 * n2(vMetre * vec2(0.6, 0.2))); }" },
      roof: { colour: 0x6b5a4c, rough: 0.7, grain: "{ float h = step(abs(off(onRoad(vOwn).x, 205.0)), 40.0); vec2 q = vMetre / vec2(0.34, 0.24); q.x += 0.5 * mod(floor(q.y), 2.0); float r = h2(floor(vOwn.xz * 0.7) + 3.0); vec3 tile = (r < 0.35 ? vec3(0.30, 0.13, 0.08) : r < 0.7 ? vec3(0.17, 0.15, 0.145) : vec3(0.27, 0.215, 0.16)) * (0.7 + 0.5 * h2(floor(q))) * (1.0 - 0.4 * joint(q, 0.06)); diffuseColor.rgb = mix(vec3(0.44, 0.41, 0.36) * (0.82 + 0.18 * sin(vMetre.x * 14.0)), tile, h); }" },
      concrete: { colour: 0xa39b8b, rough: 0.9, grain: "diffuseColor.rgb *= 0.75 + 0.35 * n2(vMetre * 1.3);" }, stone: { colour: 0xa3947c, rough: 0.9, grain: "diffuseColor.rgb *= 0.7 + 0.4 * n2(vMetre * 3.0);" }, brick: { colour: 0x8a4a30, grain: "{ vec2 q = vMetre / vec2(0.24, 0.08); q.x += 0.5 * mod(floor(q.y), 2.0); diffuseColor.rgb *= (0.7 + 0.5 * h2(floor(q))) * (1.0 + 0.8 * joint(q, 0.07)); }" },
      steel: { colour: 0x8f959a, rough: 0.35, metal: 0.8, shine: 0.7 }, coil: { colour: 0xb7b9b8, rough: 0.28, metal: 0.85, shine: 0.9, grain: "diffuseColor.rgb = mix(vec3(0.50, 0.52, 0.53), vec3(0.60, 0.50, 0.38), step(0.72, h2(floor(vOwn.xz + vWorld.xz * 0.45)))) * (0.8 + 0.2 * sin(vMetre.y * 90.0));" }, oxide: { colour: 0x8c3c1f, rough: 0.6 }, dark: { colour: 0x24221f, rough: 0.6 }, chrome: { colour: 0xb9bab6, rough: 0.3, metal: 0.8, shine: 0.8 }, iron: { colour: 0x2f302e, rough: 0.5 }, hazard: { colour: 0xd99a2b, rough: 0.5, shine: 0.2 },
      glass: { colour: 0x1c2a2e, rough: 0.1, shine: 1 }, pane: { colour: 0x2a3a40, rough: 0.12, shine: 0.9, glow: "{ float r = h2(floor(vWorld.xy * 0.45) + floor(vWorld.z * 0.4)), on = step(0.24, r) * step(uOff, r + 0.001); own = mix(vec3(2.1, 1.05, 0.36), vec3(1.7, 1.15, 0.62), r) * dark(vWorld) * on * (0.75 + 0.5 * n2(vMetre * 2.0)); }" },
      lamp: { colour: 0xffe3b0, glow: "own = vec3(5.2, 2.6, 0.95) * (0.10 + dark(vWorld));" }, fire: { colour: 0x33302c, glow: "{ float w = abs(off(onRoad(vOwn).x, 62.0)) < 24.0 ? 1.0 : 0.0; own = mix(vec3(1.5, 0.85, 0.36) * (0.15 + 0.85 * dark(vWorld)), vec3(2.2, 0.62, 0.14) * (0.45 + 0.35 * n2(vec2(uTime * 7.0, 1.0)) + 0.5 * step(0.86, n2(vec2(uTime * 13.0, 7.0)))), w); }" }, head: { colour: 0xfff1d0, glow: "own = vec3(5.0, 3.9, 2.4) * (0.05 + dark(vWorld));" }, tail: { colour: 0x8c1d10, glow: "own = vec3(3.0, 0.22, 0.08) * (0.05 + dark(vWorld));" },
      paint: { colour: 0xffffff, rough: 0.3, shine: 0.6, grain: "{ float r = vPick; diffuseColor.rgb = r < 0.28 ? vec3(0.62, 0.15, 0.055) : r < 0.5 ? vec3(0.80, 0.76, 0.68) : r < 0.72 ? vec3(0.06, 0.19, 0.165) : r < 0.88 ? vec3(0.66, 0.40, 0.10) : vec3(0.12, 0.13, 0.15); }", vert: "varying float vPick;", move: "vPick = fract(float(gl_InstanceID) * 0.618 + 0.13);" }, canvas: { colour: 0xd8c9a9, rough: 0.8, grain: "diffuseColor.rgb *= 0.86 + 0.2 * n2(vMetre * 2.0);" }, tyre: { colour: 0x1b1a18 },
      box: { colour: 0xffffff, rough: 0.6, grain: "{ float r = h2(floor(vOwn.xy * 1.7) + floor(vOwn.z * 1.3)); vec3 t = r < 0.3 ? vec3(0.56, 0.17, 0.07) : r < 0.55 ? vec3(0.10, 0.25, 0.23) : r < 0.75 ? vec3(0.63, 0.42, 0.15) : r < 0.9 ? vec3(0.55, 0.51, 0.44) : vec3(0.14, 0.20, 0.28); diffuseColor.rgb = t * (0.78 + 0.3 * n2(vMetre * vec2(3.0, 0.7))); }" },
      wall: { colour: 0xffffff, rough: 0.8, grain: "{ float r = h2(floor(vOwn.xz * 0.9) + 7.0); vec3 t = r < 0.3 ? vec3(0.70, 0.64, 0.53) : r < 0.5 ? vec3(0.36, 0.43, 0.42) : r < 0.75 ? vec3(0.60, 0.44, 0.29) : vec3(0.73, 0.70, 0.62); diffuseColor.rgb = t * (0.93 + 0.07 * step(0.12, fract(vMetre.y / 0.22))) * (0.88 + 0.16 * n2(vMetre)); }" },
      trim: { colour: 0xe6dfd0, rough: 0.6 }, door: { colour: 0x8c3a1e, rough: 0.6, grain: "diffuseColor.rgb *= 0.85 + 0.15 * step(0.1, fract(vMetre.y / 0.45));" }, board: { colour: 0xe9e0cd, rough: 0.7, glow: "{ float b = abs(off(onRoad(vOwn).x, 318.0)) < 12.0 ? 1.0 : 0.0; own = diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * mix(0.9 * dark(vWorld), 0.16, b); }" }, water: { colour: 0x2b7f86, rough: 0.05, shine: 1, glow: "own = vec3(0.03, 0.55, 0.60) * dark(vWorld) * (0.7 + 0.6 * n2(vWorld.xy * 1.6 + uTime * 0.5));" },
      leaf: { colour: 0x55702f, sides: true, thin: 0.35, grain: "diffuseColor.rgb = mix(vec3(0.085, 0.155, 0.035), vec3(0.30, 0.27, 0.06), 0.6 * vMetre.x + 0.4 * h2(floor(vOwn.xz))) * (0.7 + 0.5 * vMetre.y);" }, hedge: { colour: 0x3e5a2b, sides: true, thin: 0.2 }, pine: { colour: 0x2c4a30, sides: true, thin: 0.25, grain: "diffuseColor.rgb = mix(vec3(0.030, 0.080, 0.042), vec3(0.085, 0.135, 0.050), h2(floor(vOwn.xz * 0.5))) * (0.65 + 0.6 * vMetre.y);" }, bark: { colour: 0x54402d }, rock: { colour: 0x7b7060, rough: 0.9, grain: "diffuseColor.rgb *= 0.6 + 0.6 * n2(vMetre * 2.3);" },
    },
    sun: { dir: [Math.sin(40 * RAD), Math.cos(40 * RAD), 0.42], colour: 0xfff0d6, power: 3.4, reach: 38 },
    fill: { sky: 0xa9c0c8, ground: 0x6a6048, power: 1 },
    lamps: 1,
    finish: { bloom: 0.4, knee: 1.1 },
  });
  const { scene, air, look, sun, fill } = T, rnd = seeded(12);

  // ---- where things stand on a ball ----
  const M = new Matrix4(), B = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), K = new Vector3(), X = new Vector3(), U = new Vector3(), Z = new Vector3(), Y = new Vector3(0, 1, 0);
  const nz = (x: number, z: number) => { const q = Math.sin(x * 12.9 + z * 78.2) * 43758.5; return q - Math.floor(q); };
  const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(nz(i, j), nz(i + 1, j), a), mix(nz(i, j + 1), nz(i + 1, j + 1), a), b); };
  const apart = (u: number, deg: number) => { const d = u - deg * RAD * R; return Math.abs(d - ROUND * Math.round(d / ROUND)); };
  const town = (u: number) => Math.max(...AT.map((a, i) => smooth(i === 3 ? 44 : i === 4 ? 24 : 32, i === 3 ? 34 : i === 4 ? 12 : 23, apart(u, a))));
  const hill = (u: number, v: number) => { const w = ((u % ROUND) + ROUND) % ROUND, t = town(w), a = Math.abs(v), end = smooth(76, 54, a), n = mix(vn(w * 0.07, v * 0.07 + 40), vn((w - ROUND) * 0.07, v * 0.07 + 40), smooth(ROUND - 30, ROUND, w)); return (smooth(8 + 18 * t, 22 + 20 * t, a) * (n * 9 - 1.6) + smooth(6, 12, a) * (n - 0.5) * 0.8 * (1 - t)) * end; };
  /** Where `u` along and `v` aside is, standing upright there. */
  const stand = (u: number, v: number, h = 0, ry = 0, k = 1, ky = k) => {
    const a = u / R, b = v / R; U.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); X.set(Math.cos(a), -Math.sin(a), 0); Z.crossVectors(X, U);
    Q.setFromRotationMatrix(B.makeBasis(X, U, Z)).multiply(Q2.setFromAxisAngle(Y, ry)); return M.compose(P.copy(U).multiplyScalar(R + h), Q, K.set(k, ky, k));
  };
  const put = (part: string, at: number[][], cast = true) => { const m = T.many(part, at.length, cast); at.forEach(([u, v, ry = 0, k = 1, h = 0, ky = k], i) => m.set(i, stand(u, v, h, ry, k, ky))); return m; };
  const q = (i: number, u: number) => AT[i] * RAD * R + u;
  { // the land: a ball raised into hills away from the road
    const nx = 420, ny = 150, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= ny; j++) { const t = j / ny, v = Math.sign(t - 0.5) * Math.pow(Math.abs(t - 0.5) * 2, 1.25) * (Math.PI / 2) * R * 0.9999; for (let i = 0; i <= nx; i++) { const u = (i / nx) * ROUND, r = R + hill(u, v), a = u / R, b = v / R; pos.push(Math.sin(a) * Math.cos(b) * r, Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); T.own(g, "earth", true);
  }

  // ---- metals distribution ----
  put("depot", [[q(0, 0), -14]]); put("gantry", [[q(0, -15.4), 8.2, 0.0, 0.8]]); const trolley = T.many("trolley", 1);
  put("coil", [...Array.from({ length: 11 }, (_, i) => [q(0, -19 + (i % 6) * 1.55), 7 + Math.floor(i / 6) * 2.3, 0.02 * i]), ...Array.from({ length: 5 }, (_, i) => [q(0, 6 + i * 1.7), -6.7, 0])]); put("plate", [[q(0, 9), 8.0, 0.1], [q(0, 13.4), 8.2, -0.05], [q(1, -14), -7.4, 0.1], [q(1, 15), 8, 1.6]]);
  // ---- metal fabrication ----
  put("fabshop", [[q(1, -9), -15]]); put("frame", [[q(1, 9.4), -14]]); put("mast", [[q(1, 17.4), -15]]); const jib = T.many("jib", 1); put("beams", [[q(1, -9), -7.6, 0.05], [q(1, -2.6), 8.2, 0.1], [q(1, 4.2), 8.4, -0.06], [q(1, 1), 11, 0.03], [q(0, 17), 8.4, 1.5]]);
  // ---- logistics and trucking ----
  put("terminal", [[q(2, 0), -20.4]]); const docked = [-12, -8, 0, 4, 12].map((u) => [q(2, u), -11.6, Math.PI]); put("tower", [[q(2, 18.6), -13]]); put("fuel", [[q(2, -14), 10, 0.1]]); put("signs", [[q(2, -25), 0], [q(0, 27), 0], [q(1, 47), 0]]);
  { const c: number[][] = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let h = 0; h < 2 - ((i + j) % 2); h++) c.push([q(2, -4 + i * 6.6), 7.4 + j * 2.7, 0.01 * (i - h), 1, h * 2.6]); for (let h = 0; h < 2; h++) c.push([q(2, 19), -21.5, Math.PI / 2, 1, h * 2.6]); put("container", c); }
  // ---- communities ----
  put("house_a", [[q(3, -21), -13], [q(3, 3), -29, 0.1], [q(3, -30), 15, Math.PI]]); put("house_b", [[q(3, 24.5), -13], [q(3, -13), -29, -0.1], [q(3, 31), -28, 0.2]]); put("house_c", [[q(3, -7), -13], [q(3, 18), -29.5], [q(3, 27), 15, Math.PI]]); put("club", [[q(3, 9), -14.5]]);
  put("fence", [...[-27, -23, -13, -9, -3].map((u) => [q(3, u), -6.4]), ...[20, 24, 28, 32].map((u) => [q(3, u), -6.4]), ...[-24, -28, -32, 22, 26, 30].map((u) => [q(3, u), 6.4, Math.PI])]); put("hedge", [...[-15.4, -30, 17.2, 35].flatMap((u) => [-9, -12, -15, -18].map((v) => [q(3, u), v, Math.PI / 2])), ...[-14, -11, 10, 13].map((u) => [q(3, u), 6.6])]);
  // ---- the open land, and what is between ----
  put("billboard", [[q(4, 0), -8]]); put("farm", [[q(4, -34), -22, 0.4], [q(0, 38), 24, 2.8], [q(1, 36), -24, 0.3], [q(2, 38), -26, -0.2], [q(3, 66), 20, 2.6]]);
  const lampAt: number[][] = Array.from({ length: 36 }, (_, i) => { const s = i % 2 ? 1 : -1; return [(i + 0.5) * (ROUND / 36), s * 4.7, s > 0 ? 0 : Math.PI]; }); put("lamp", lampAt);
  const wood = (part: string, n: number, ok: (u: number, v: number, t: number) => boolean, k0: number, k1: number, cast: boolean) => { const o: number[][] = []; for (let i = 0; i < n * 14 && o.length < n; i++) { const u = rnd() * ROUND, v = (rnd() * 2 - 1) * 88; if (rnd() > Math.cos(v / R) || !ok(u, v, town(u))) continue; o.push([u, v, rnd() * 6.3, mix(k0, k1, rnd()), hill(u, v) - 0.15]); } return put(part, o, cast); };
  wood("pine", big ? 340 : 180, (u, v, t) => Math.abs(v) > 12 + 22 * t && vn(u * 0.05 + 3, v * 0.05) > 0.52, 0.6, 1.25, big); wood("tree", big ? 150 : 80, (u, v, t) => Math.abs(v) > 7.5 + 26 * t && vn(u * 0.06, v * 0.06 + 8) > 0.5, 0.7, 1.25, big); wood("rock", 60, (_, v, t) => Math.abs(v) > 11 + 24 * t, 0.4, 1.5, false);
  put("tree_b", [...[-34, -26.5, -14.6, -1, 1.4, 17, 31, 35].map((u, i) => [q(3, u), i % 2 ? -8.2 : -20, i, 0.9 + 0.1 * (i % 3)]), ...[-20, -6, 3, 16, 34].map((u, i) => [q(3, u), 10 + (i % 2) * 3, i, 1]), ...[-8, -5.5, 6.5, 9].map((u, i) => [q(4, u), -11 - (i % 2) * 2, i, 1.1])]);

  // ---- traffic ----
  const LORRIES = 12, CARS = 12, lorries = T.many("lorry", LORRIES + docked.length + 2), cars = T.many("car", CARS + 7);
  docked.forEach(([u, v, ry], i) => lorries.set(LORRIES + i, stand(u, v, 0, ry))); lorries.set(LORRIES + 5, stand(q(0, -5), -6, 0, -Math.PI / 2)); lorries.set(LORRIES + 6, stand(q(2, -16), 7.2, 0, -Math.PI / 2 + 0.05));
  [[q(3, -17), -9.6, Math.PI], [q(3, 19), -9.4, 0], [q(3, -26), 11, 0], [q(0, 15.6), -8.6, 0], [q(0, 18.4), -8.6, Math.PI], [q(1, -19.4), -9, 0.1], [q(3, 4), -6.2, Math.PI / 2]].forEach(([u, v, ry], i) => cars.set(CARS + i, stand(u, v, 0, ry)));
  const birds = T.flock({ count: 22, at: [0, 0, 0], round: 16, size: 0.6, colour: [0.12, 0.11, 0.10] });

  // ---- clouds: heaped shapes with soft edges, and the thin air seen edge on ----
  const cloud = (seed: number) => { const g = new IcosahedronGeometry(1, big ? 10 : 8), p = g.getAttribute("position"), r = seeded(seed), b = Array.from({ length: 26 }, (_, i) => { const w = i / 25 - 0.5; return [w * 3.6 + (r() - 0.5) * 0.5, (r() * 0.95 + 0.05) * (1 - Math.abs(w) * 1.6), (r() - 0.5) * 1.5, 0.3 + r() * 0.42 * (1.15 - Math.abs(w))]; }), d = new Vector3();
    for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let o = 0.35; for (const [x, y, z, s] of b) { const t = d.x * x + d.y * y + d.z * z, q2 = x * x + y * y + z * z - t * t; if (t > 0 && q2 < s * s) o = Math.max(o, t + Math.sqrt(s * s - q2)); } p.setXYZ(i, d.x * o, Math.max(d.y * o, -0.22), d.z * o); } g.computeVertexNormals(); return g; };
  const puffMat = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...airUniforms(air), ...T.shared },
    vertexShader: "varying vec3 vWorld, vN; void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vWorld = w.xyz; vN = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vWorld, vN; ${AIR_GLSL} ${T.GLSL} void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vWorld); float a = dot(n, v), day = 1.0 - dark(vWorld), l = clamp(dot(n, uToSun) * 0.6 + 0.4, 0.0, 1.0), e = dot(normalize(vWorld), uToSun); vec3 c = mix(vec3(0.56, 0.62, 0.66), mix(vec3(1.05, 0.62, 0.40), vec3(1.0, 0.95, 0.87), smoothstep(0.05, 0.4, e)), l) * day + vec3(0.012, 0.016, 0.026) + vec3(0.05, 0.03, 0.015) * (1.0 - day); gl_FragColor = vec4(throughAir(c, vWorld), smoothstep(0.12, 0.80, a - 0.22 * (1.0 - fbm(vWorld.xy * 0.8 + vWorld.z * 0.6 + uTime * 0.03))) * 0.86); }` });
  const shrink = new Vector3(), puffs = [3, 8].map((s) => { const m = new InstancedMesh(cloud(s), puffMat, 11); m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return m; });
  const PUFF = Array.from({ length: 22 }, (_, i) => ({ u: (i / 22) * ROUND + rnd() * 9, v: (i % 3 === 0 ? 1 : -1) * mix(26, 74, rnd()), h: mix(15, 23, rnd()), k: mix(2.2, 4.4, rnd()), s: mix(0.25, 0.5, rnd()) }));
  const limb = new Mesh(new SphereGeometry(R * 1.32, 64, 40), new ShaderMaterial({ side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...airUniforms(air), ...T.shared, uRimGain: { value: 1 } },
    vertexShader: "varying vec3 vWorld; void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vWorld; uniform float uRimGain; ${AIR_GLSL} ${T.GLSL} void main() { vec3 d = normalize(vWorld - cameraPosition), c = cameraPosition - d * dot(cameraPosition, d); float b = length(c), e = dot(normalize(c), uToSun), s = max(dot(d, uToSun), 0.0); float g = exp(-max(b - ${R}.0, 0.0) / 3.4) + 0.35 * exp(-max(b - ${R}.0, 0.0) / 9.0); g *= smoothstep(${(R * 1.32).toFixed(1)}, ${(R * 1.12).toFixed(1)}, b); vec3 k = mix(vec3(1.0, 0.36, 0.11), vec3(0.24, 0.52, 0.62), smoothstep(0.0, 0.5, e)) * smoothstep(-0.75, 0.35, e) + vec3(1.0, 0.45, 0.16) * pow(s, 6.0) * 1.5; gl_FragColor = vec4(k * g * uRimGain * (1.0 - bankShare(gl_FragCoord.xy / uBankAt.zw)), 1.0); }` }));
  limb.frustumCulled = false; limb.renderOrder = 3; scene.add(limb);

  let now = 0, spin = 0, spun = 0, lit = 0; const kick = [0, 0, 0, 0, 0];
  const where = (i: number, u: number, v: number, h: number) => { stand(q(i, u), v, h); return P.clone(); };
  const things: Thing[] = [
    { at: new Vector3(), r: 40, hover: 0, on: () => now < 0.4, act: () => { if (spin <= 0) spin = 1; } },
    { at: where(0, 0, -9, 4), r: 9, hover: 0, on: () => Math.abs(now - 1) < 0.4, act: () => { kick[0] = 1; } },
    { at: where(1, 6, -12, 7), r: 9, hover: 0, on: () => Math.abs(now - 2) < 0.4, act: () => { kick[1] = 1; } },
    { at: where(2, 0, -10, 2), r: 9, hover: 0, on: () => Math.abs(now - 3) < 0.4, act: () => { kick[2] = 1; } },
    { at: where(3, 2, -12, 3), r: 10, hover: 0, on: () => Math.abs(now - 4) < 0.4, act: () => { lit = lit > 0.5 ? 0 : 1; } },
  ];
  sun.shadow.autoUpdate = false; let beat = 0;
  const turnAt = steady(S.map((s) => s.turn)), FAR = S.map((s) => s.far ?? 0); let swing = 0, clock = 0;

  return {
    scene,
    camera: T.camera,
    finish: T.finish,
    things,
    keys: { arrival: 0, metals: [0.93, 1.07], fabrication: [1.93, 2.07], logistics: [2.93, 3.07], community: [3.93, 4.07], unlisted: 5, how: 6, own: 7, close: 8 },
    drift: { how: 0.006 },
    frame(f) {
      now = clamp(f.at, 0, LAST);
      const s = now, t = f.time, far = along(FAR, s), dt = f.probe ? 0 : f.dt;
      kick.forEach((_, i) => { kick[i] = Math.max(0, kick[i] - dt * 0.3); }); if (spin > 0) { spin = Math.max(0, spin - dt / 7); if (spin === 0) spun = 0; }
      if (spin > 0) spun = 360 * smooth(1, 0, spin); off.value += (lit - off.value) * Math.min(1, dt * 1.2); clock += dt * (1 + 2.5 * kick[2]); swing += dt * (0.05 + 0.5 * kick[1]);
      const turn = (turnAt(s) - spun * (1 - smooth(0.1, 0.6, s)) + far * 3 * Math.sin(t * 0.06)) * RAD, c = Math.cos(turn), n = Math.sin(turn);
      const wrap = (p: Vector3) => { const x = p.x, y = p.y + R; return p.set(x * c + y * n, -x * n + y * c, p.z); };
      rise.value.set(n, c, 0); T.camera.up.copy(rise.value); space.value = smooth(0.25, 0.8, far);

      // The hour where the reader is: the height of the sun over this side.
      const e = rise.value.dot(air.sun.value), day = smooth(0.06, 0.34, e), eve = during(-0.3, -0.04, 0.1, 0.4, e), sp = space.value, pale = smooth(0.2, 0.34, e) * (1 - sp);
      const bank: V3 = [mix(0.0105, 0.82, pale), mix(0.0085, 0.75, pale), mix(0.0075, 0.625, pale)];
      T.ride(f, { side: 0.95, foot: 0.93, near: mix(3, 60, far), far: mix(30, 190, far), colour: bank, left: [0.36, 0.62], right: [0.36, 0.62], low: [0.25, 0.41] }, (m) => { wrap(m.eye); wrap(m.aim); });
      const g = sun.target.position; stand(turn * R, -6); g.copy(P).round(); if (far > 0.5) g.set(0, 0, 0); const moon = e < -0.2 && far < 0.5; if (moon) sun.position.copy(rise.value).multiplyScalar(0.8).add(X.set(c * 0.4, -n * 0.4, 0.5)).normalize(); else sun.position.copy(air.sun.value); sun.position.multiplyScalar(120).add(g);
      const reach = far > 0.5 ? 92 : 38; if (sun.shadow.camera.right !== reach) { Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: 260 }); sun.shadow.camera.updateProjectionMatrix(); }

      trolley.set(0, stand(q(0, -15.4) + 3.2 * Math.sin(t * 0.22 + kick[0] * 3), 8.2, 5.1 - 1.4 * (0.5 + 0.5 * Math.sin(t * 0.44)) * (1 - kick[0] * 0.5), 0, 0.8));
      jib.set(0, stand(q(1, 17.4), -15, 17.5, Math.PI * 0.86 + 0.5 * Math.sin(swing * 2) + kick[1] * 0.2));
      for (let i = 0; i < LORRIES; i++) { const w = i % 2 ? 1 : -1; lorries.set(i, stand(((i * ROUND) / LORRIES + w * clock * 4.6 + ROUND * 9) % ROUND, w * 1.75, 0, -w * Math.PI / 2)); }
      for (let i = 0; i < CARS; i++) { const w = i % 2 ? 1 : -1; cars.set(i, stand((((i + 0.47) * ROUND) / CARS + w * clock * 4.6 + ROUND * 9) % ROUND, w * 1.75, 0, -w * Math.PI / 2)); }
      // From far off the words of `how` stand over the near side of the planet: no cloud passes behind them.
      const clear = during(5.3, 5.8, 6.2, 6.7, s);
      PUFF.forEach((p, i) => { const q = stand(p.u + t * p.s, p.v, p.h, i, p.k, p.k * 0.8); if (clear > 0) { const e = q.elements, k = Math.max(0.001, 1 - clear * (1 - smooth(88, 112, Math.hypot(e[12] - T.camera.position.x, e[13] - T.camera.position.y, e[14] - T.camera.position.z)))); q.scale(shrink.setScalar(k)); } puffs[i % 2].setMatrixAt(i >> 1, q); }); puffs.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
      stand(turn * R, -20, 14); birds.mesh.position.copy(P); birds.mesh.quaternion.copy(Q); birds.mesh.visible = day > 0.2 && far < 0.3; (limb.material as ShaderMaterial).uniforms.uRimGain.value = mix(0.12 + 0.3 * eve, 1, sp);

      sun.shadow.needsUpdate = f.probe || beat++ % 2 === 0;
      const up = Math.max(day, sp); sun.intensity = moon ? 0.75 * smooth(-0.2, -0.4, e) : mix(0, mix(3.6, 3.4, day), Math.max(smooth(-0.12, 0.1, e), sp)); sun.color.setRGB(1, mix(0.62, 0.93, up), mix(0.36, 0.80, up)); if (moon) sun.color.setRGB(0.55, 0.72, 1); fill.position.copy(rise.value); fill.intensity = mix(mix(mix(1.0, 1.15, day), 1.35, eve), 0.4, sp); fill.color.setRGB(mix(0.42, 0.68, day) + 0.2 * eve, mix(0.52, 0.78, day), mix(0.74, 0.84, day)); fill.groundColor.setRGB(mix(0.20, 0.44, day), mix(0.17, 0.38, day), mix(0.14, 0.28, day));
      air.body.value.set(mix(0.0026, 0, smooth(0.15, 0.6, far)), 0, 0, 16); air.colour.value.setRGB(mix(mix(0.05, 0.74, day), 0.46, eve), mix(mix(0.06, 0.78, day), 0.29, eve), mix(mix(0.09, 0.76, day), 0.29, eve)); air.glow.value.setRGB(1.0, mix(0.55, 0.88, day), mix(0.26, 0.72, day)).multiplyScalar(Math.max(0.1, Math.max(day, eve)));
      look.exposure = mix(1.12, 1.0, day); look.contrast = 0.36; look.saturation = 1.1; look.vignette = 0.14 * (1 - pale); look.veilColour.setRGB(mix(0.0105, 0.83, pale), mix(0.0085, 0.765, pale), mix(0.0075, 0.65, pale));
      stand(q(4, 0), -5.4, 6.2); T.lamp(0, P.x, P.y, P.z, 1.4, 0.8, 0.36, 0.05);
    },
    dispose: () => { puffs.forEach((m) => m.geometry.dispose()); puffMat.dispose(); limb.geometry.dispose(); (limb.material as ShaderMaterial).dispose(); T.dispose(); },
  };
}
