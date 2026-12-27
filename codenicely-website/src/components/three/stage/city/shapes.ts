/**
 * Small shapes shared by the city and the other dioramas: vehicles (cars,
 * taxis, vans, buses, trucks and India's autos), scale figures, birds and
 * street furniture. Each is a handful
 * of boxes merged into one geometry with vertex colours; white parts take an
 * instance's colour.
 */
import { BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch } from "./kit";

const hex = (h: string) => new Color(h);

export function boxGeo(parts: { b: [number, number, number, number, number, number]; c: Color }[]) {
  const bt = new Batch();
  for (const p of parts) bt.box(p.b[0], p.b[1], p.b[2], p.b[3], p.b[4], p.b[5], { color: p.c, bottom: false });
  const g = bt.geometry();
  g.deleteAttribute("aDelay");
  g.deleteAttribute("aBase");
  return g;
}

export const W = new Color(1, 1, 1);
const GLASS = hex("#20262c");
const TYRE = hex("#151515");
const LIGHTER = new Color(0.88, 0.88, 0.88);

function wheels(xs: number[], half: number, r = 0.12) {
  const out: { b: [number, number, number, number, number, number]; c: Color }[] = [];
  for (const x of xs) for (const s of [-1, 1]) out.push({ b: [x - r, 0, s * half - 0.05, x + r, r * 2, s * half + 0.05], c: TYRE });
  return out;
}

export const VEH = {
  car: () =>
    boxGeo([
      { b: [-0.5, 0.08, -0.21, 0.5, 0.27, 0.21], c: W },
      { b: [-0.27, 0.27, -0.18, 0.2, 0.42, 0.18], c: GLASS },
      { b: [-0.25, 0.42, -0.17, 0.18, 0.44, 0.17], c: W },
      ...wheels([-0.3, 0.3], 0.19, 0.1),
    ]),
  auto: () =>
    boxGeo([
      { b: [-0.3, 0.06, -0.19, 0.22, 0.28, 0.19], c: W },
      { b: [0.22, 0.06, -0.09, 0.32, 0.26, 0.09], c: W },
      { b: [-0.3, 0.28, -0.19, 0.2, 0.46, 0.19], c: GLASS },
      { b: [-0.32, 0.46, -0.21, 0.22, 0.5, 0.21], c: hex("#1b1b1b") },
      ...wheels([-0.2], 0.17, 0.07),
      { b: [0.24, 0, -0.04, 0.32, 0.14, 0.04], c: TYRE },
    ]),
  bus: () =>
    boxGeo([
      { b: [-1.3, 0.12, -0.3, 1.3, 0.42, 0.3], c: W },
      { b: [-1.28, 0.42, -0.305, 1.28, 0.64, 0.305], c: GLASS },
      { b: [-1.3, 0.64, -0.3, 1.3, 0.76, 0.3], c: W },
      { b: [-1.2, 0.76, -0.22, 1.2, 0.79, 0.22], c: LIGHTER },
      ...wheels([-0.85, 0.85], 0.27, 0.13),
    ]),
  truck: () =>
    boxGeo([
      { b: [0.62, 0.1, -0.28, 1.1, 0.48, 0.28], c: W },
      { b: [0.75, 0.48, -0.27, 1.1, 0.68, 0.27], c: GLASS },
      { b: [0.66, 0.68, -0.28, 1.1, 0.72, 0.28], c: W },
      { b: [-1.1, 0.14, -0.3, 0.58, 0.32, 0.3], c: hex("#3a3632") },
      { b: [-1.1, 0.32, -0.3, 0.58, 0.82, 0.3], c: LIGHTER },
      ...wheels([-0.75, -0.35, 0.85], 0.26, 0.13),
    ]),
};

/**
 * A pedestrian at about 1:4 (0.45 tall): two legs with a gap and shoes,
 * hips, a chest broader at the shoulders, arms at the sides. The coat (white)
 * takes the instance's colour; trousers and shoes stay dark.
 */
export function personBody() {
  const LEG = hex("#2b2b31");
  const SHOE = hex("#17171a");
  return boxGeo([
    { b: [-0.042, 0.012, -0.03, -0.006, 0.2, 0.03], c: LEG },
    { b: [0.006, 0.012, -0.03, 0.042, 0.2, 0.03], c: LEG },
    { b: [-0.044, 0, -0.034, -0.004, 0.014, 0.045], c: SHOE },
    { b: [0.004, 0, -0.034, 0.044, 0.014, 0.045], c: SHOE },
    { b: [-0.05, 0.19, -0.038, 0.05, 0.25, 0.038], c: W },
    { b: [-0.058, 0.25, -0.044, 0.058, 0.355, 0.044], c: W },
    { b: [-0.078, 0.215, -0.022, -0.058, 0.35, 0.022], c: W },
    { b: [0.058, 0.215, -0.022, 0.078, 0.35, 0.022], c: W },
    { b: [-0.016, 0.355, -0.016, 0.016, 0.375, 0.016], c: LIGHTER },
  ]);
}
export function personHead() {
  return merge([tint(new SphereGeometry(0.036, 10, 7).scale(0.95, 1.08, 1).translate(0, 0.41, 0), W)]);
}
/** A park bench: three seat slats and two back slats on cast-iron ends with arms. */
export function bench() {
  const SLAT = hex("#9a7446");
  const IRON = hex("#26292b");
  const parts: { b: [number, number, number, number, number, number]; c: Color }[] = [];
  for (let k = 0; k < 3; k++) parts.push({ b: [-0.3, 0.125, -0.07 + k * 0.048, 0.3, 0.14, -0.03 + k * 0.048], c: SLAT });
  for (let k = 0; k < 2; k++) parts.push({ b: [-0.3, 0.18 + k * 0.06, -0.09, 0.3, 0.215 + k * 0.06, -0.075], c: SLAT });
  for (const x of [-0.27, 0.25]) {
    parts.push({ b: [x, 0, -0.07, x + 0.02, 0.125, -0.05], c: IRON });
    parts.push({ b: [x, 0, 0.05, x + 0.02, 0.2, 0.07], c: IRON });
    parts.push({ b: [x, 0.11, -0.07, x + 0.02, 0.125, 0.07], c: IRON });
    parts.push({ b: [x, 0.125, -0.095, x + 0.02, 0.28, -0.075], c: IRON });
    parts.push({ b: [x - 0.005, 0.2, -0.06, x + 0.025, 0.215, 0.08], c: IRON });
  }
  return boxGeo(parts);
}
/** A wire litter basket on a short post, as on Manhattan corners. */
export function litterBasket() {
  return merge([
    tint(new CylinderGeometry(0.06, 0.048, 0.16, 10, 1, true).translate(0, 0.1, 0), hex("#2f6e4e")),
    // A galvanised rim catches the light, so the basket reads from a distance.
    tint(new CylinderGeometry(0.064, 0.064, 0.016, 10).translate(0, 0.182, 0), hex("#c9cfca")),
    tint(new CylinderGeometry(0.046, 0.046, 0.01, 10).translate(0, 0.025, 0), hex("#2e4436")),
  ]);
}
/** Two hooped bike stands, one with a bicycle locked to it. */
export function bikeRack() {
  const IRON = hex("#4b5157");
  const parts: { b: [number, number, number, number, number, number]; c: Color }[] = [];
  for (const x of [-0.12, 0.12]) {
    parts.push({ b: [x - 0.08, 0, -0.008, x - 0.066, 0.13, 0.008], c: IRON });
    parts.push({ b: [x + 0.066, 0, -0.008, x + 0.08, 0.13, 0.008], c: IRON });
    parts.push({ b: [x - 0.08, 0.13, -0.008, x + 0.08, 0.144, 0.008], c: IRON });
  }
  const BIKE = hex("#d4502e");
  return merge([
    boxGeo(parts),
    tint(new CylinderGeometry(0.07, 0.07, 0.012, 14).rotateX(Math.PI / 2).translate(-0.24, 0.07, 0.03), TYRE),
    tint(new CylinderGeometry(0.07, 0.07, 0.012, 14).rotateX(Math.PI / 2).translate(0.0, 0.07, 0.03), TYRE),
    boxGeo([
      { b: [-0.24, 0.07, 0.026, 0.0, 0.08, 0.034], c: BIKE },
      { b: [-0.17, 0.08, 0.026, -0.16, 0.16, 0.034], c: BIKE },
      { b: [-0.16, 0.15, 0.026, -0.02, 0.16, 0.034], c: BIKE },
      { b: [-0.03, 0.07, 0.026, -0.02, 0.19, 0.034], c: BIKE },
      { b: [-0.05, 0.19, 0.0, 0.0, 0.198, 0.06], c: TYRE },
      { b: [-0.19, 0.16, 0.02, -0.14, 0.17, 0.04], c: TYRE },
    ]),
  ]);
}
/** A low iron guard round a street tree's pit. */
export function treeGuard() {
  const IRON = hex("#1f2422");
  const parts: { b: [number, number, number, number, number, number]; c: Color }[] = [];
  const h = 0.085;
  for (const s of [-1, 1]) {
    parts.push({ b: [-0.19, h - 0.014, s * 0.19 - 0.008, 0.19, h, s * 0.19 + 0.008], c: IRON });
    parts.push({ b: [s * 0.19 - 0.008, h - 0.014, -0.19, s * 0.19 + 0.008, h, 0.19], c: IRON });
    parts.push({ b: [-0.19, 0.025, s * 0.19 - 0.005, 0.19, 0.035, s * 0.19 + 0.005], c: IRON });
    parts.push({ b: [s * 0.19 - 0.005, 0.025, -0.19, s * 0.19 + 0.005, 0.035, 0.19], c: IRON });
    for (const t of [-1, 1]) parts.push({ b: [s * 0.19 - 0.009, 0, t * 0.19 - 0.009, s * 0.19 + 0.009, h + 0.01, t * 0.19 + 0.009], c: IRON });
  }
  return boxGeo(parts);
}

export function birdGeo() {
  // Two wings whose tips sit a little high; scaling y by a signed amount flaps them.
  const p = new Float32Array([0.12, 0, 0, -0.06, 0, 0, -0.02, 0.06, 0.32, 0.12, 0, 0, -0.02, 0.06, -0.32, -0.06, 0, 0]);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}


// ------------------------------------------------------------------ the New York city

const LAMP_ON = hex("#fff3d6");
const HEAD = hex("#f4f0e4");
const TAIL = hex("#c2231d");
const CHROME = hex("#9aa0a6");

/** A sedan with a lower bonnet and boot than its cabin, lamps front and back. */
function sedanParts(): { b: [number, number, number, number, number, number]; c: Color }[] {
  return [
    { b: [-0.5, 0.09, -0.2, 0.5, 0.25, 0.2], c: W },
    { b: [-0.22, 0.25, -0.18, 0.2, 0.39, 0.18], c: GLASS },
    { b: [-0.2, 0.39, -0.17, 0.17, 0.41, 0.17], c: W },
    { b: [0.49, 0.15, -0.17, 0.51, 0.2, -0.1], c: HEAD },
    { b: [0.49, 0.15, 0.1, 0.51, 0.2, 0.17], c: HEAD },
    { b: [-0.51, 0.16, -0.18, -0.49, 0.21, -0.1], c: TAIL },
    { b: [-0.51, 0.16, 0.1, -0.49, 0.21, 0.18], c: TAIL },
    { b: [-0.52, 0.09, -0.19, -0.5, 0.13, 0.19], c: CHROME },
    ...wheels([-0.3, 0.3], 0.19, 0.1),
  ];
}

export const NYC = {
  car: () => boxGeo(sedanParts()),
  /** The yellow cab: a sedan with the roof light (the body takes the instance's yellow). */
  taxi: () =>
    boxGeo([
      ...sedanParts(),
      { b: [-0.06, 0.41, -0.09, 0.06, 0.47, 0.09], c: LAMP_ON },
      { b: [-0.5, 0.17, 0.2, 0.5, 0.19, 0.205], c: hex("#202020") },
      { b: [-0.5, 0.17, -0.205, 0.5, 0.19, -0.2], c: hex("#202020") },
    ]),
  /** A delivery van: tall box body, short bonnet. */
  van: () =>
    boxGeo([
      { b: [-0.55, 0.1, -0.22, 0.38, 0.62, 0.22], c: W },
      { b: [0.38, 0.1, -0.22, 0.58, 0.36, 0.22], c: W },
      { b: [0.38, 0.36, -0.2, 0.5, 0.56, 0.2], c: GLASS },
      { b: [0.57, 0.16, -0.18, 0.59, 0.22, -0.11], c: HEAD },
      { b: [0.57, 0.16, 0.11, 0.59, 0.22, 0.18], c: HEAD },
      { b: [-0.56, 0.18, -0.2, -0.55, 0.26, -0.14], c: TAIL },
      { b: [-0.56, 0.18, 0.14, -0.55, 0.26, 0.2], c: TAIL },
      ...wheels([-0.32, 0.36], 0.2, 0.11),
    ]),
  /** A city bus: white with a blue band under the windows, a route sign. */
  bus: () =>
    boxGeo([
      { b: [-1.3, 0.12, -0.3, 1.3, 0.38, 0.3], c: W },
      { b: [-1.3, 0.38, -0.302, 1.3, 0.44, 0.302], c: hex("#1f4fa8") },
      { b: [-1.28, 0.44, -0.305, 1.28, 0.66, 0.305], c: GLASS },
      { b: [-1.3, 0.66, -0.3, 1.3, 0.78, 0.3], c: W },
      { b: [1.3, 0.62, -0.2, 1.31, 0.7, 0.2], c: hex("#ffb22e") },
      { b: [-1.0, 0.78, -0.2, 0.2, 0.86, 0.2], c: LIGHTER },
      ...wheels([-0.85, 0.85], 0.27, 0.13),
    ]),
};

function tint(g: BufferGeometry, c: Color) {
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  const out = g.index ? g.toNonIndexed() : g;
  if (out !== g) {
    const m = out.attributes.position.count;
    const c2 = new Float32Array(m * 3);
    for (let i = 0; i < m; i++) {
      c2[i * 3] = c.r;
      c2[i * 3 + 1] = c.g;
      c2[i * 3 + 2] = c.b;
    }
    out.setAttribute("color", new BufferAttribute(c2, 3));
  } else out.setAttribute("color", new BufferAttribute(col, 3));
  if (out.attributes.uv) out.deleteAttribute("uv");
  return out;
}

function merge(parts: BufferGeometry[]) {
  // every part must carry the same attributes: position, normal, colour
  return mergeGeometries(
    parts.map((p) => {
      const q = p.index ? p.toNonIndexed() : p;
      if (q.attributes.uv) q.deleteAttribute("uv");
      return q;
    }),
  )!;
}

/** The rooftop water tank on its steel stand: a cedar barrel with hoops and a conical cap. */
export function waterTower() {
  const wood = hex("#7a5a3e");
  const steel = hex("#3b3836");
  const parts = [
    tint(new CylinderGeometry(0.36, 0.38, 0.62, 14, 1).translate(0, 0.86, 0), wood),
    tint(new CylinderGeometry(0.385, 0.385, 0.03, 14, 1).translate(0, 0.72, 0), steel),
    tint(new CylinderGeometry(0.375, 0.375, 0.03, 14, 1).translate(0, 0.95, 0), steel),
    tint(new ConeGeometry(0.42, 0.3, 14, 1).translate(0, 1.32, 0), hex("#5e4630")),
    tint(new CylinderGeometry(0.42, 0.42, 0.04, 14, 1).translate(0, 0.53, 0), steel),
  ];
  for (const [x, z] of [
    [-0.26, -0.26],
    [0.26, -0.26],
    [0.26, 0.26],
    [-0.26, 0.26],
  ])
    parts.push(tint(new CylinderGeometry(0.025, 0.03, 0.55, 5).translate(x, 0.27, z), steel));
  return merge(parts);
}

/** A cobra-head street lamp: tall pole, an arm out over the road, the lamp under it. */
export function streetLamp() {
  return boxGeo([
    { b: [-0.025, 0, -0.025, 0.025, 1.55, 0.025], c: hex("#4b5157") },
    { b: [-0.045, 0, -0.045, 0.045, 0.18, 0.045], c: hex("#3e4348") },
    { b: [-0.02, 1.5, -0.02, 0.02, 1.54, 0.5], c: hex("#4b5157") },
    { b: [-0.05, 1.48, 0.42, 0.05, 1.53, 0.62], c: hex("#5a6066") },
  ]);
}
/** The lamp's glass, lit at dusk (a separate mesh so it can glow). */
export function streetLampGlass() {
  return boxGeo([{ b: [-0.04, 1.465, 0.44, 0.04, 1.48, 0.6], c: W }]);
}

export function hydrant() {
  return merge([
    tint(new CylinderGeometry(0.035, 0.04, 0.14, 8).translate(0, 0.07, 0), hex("#b8322a")),
    tint(new SphereGeometry(0.036, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.14, 0), hex("#b8322a")),
    tint(new CylinderGeometry(0.014, 0.014, 0.1, 6).rotateZ(Math.PI / 2).translate(0, 0.09, 0), hex("#d9d4c7")),
  ]);
}

/** A subway entrance: green railings round the stair, a globe lamp on each newel. */
export function subwayEntrance() {
  const g = hex("#2e5a3e");
  return boxGeo([
    { b: [-0.36, 0, -0.62, 0.36, 0.02, 0.62], c: hex("#3a3836") },
    { b: [-0.38, 0, -0.64, -0.34, 0.32, 0.62], c: g },
    { b: [0.34, 0, -0.64, 0.38, 0.32, 0.62], c: g },
    { b: [-0.38, 0, -0.64, 0.38, 0.32, -0.6], c: g },
    { b: [-0.38, 0.3, -0.64, -0.34, 0.52, -0.6], c: g },
    { b: [0.34, 0.3, -0.64, 0.38, 0.52, -0.6], c: g },
  ]);
}
export function subwayGlobes() {
  return merge([
    tint(new SphereGeometry(0.05, 10, 8).translate(-0.36, 0.56, -0.62), W),
    tint(new SphereGeometry(0.05, 10, 8).translate(0.36, 0.56, -0.62), W),
  ]);
}

/** A food cart with its striped umbrella. */
export function foodCart() {
  return merge([
    boxGeo([
      { b: [-0.22, 0.08, -0.12, 0.22, 0.34, 0.12], c: hex("#cfd3d6") },
      { b: [-0.23, 0.34, -0.13, 0.23, 0.36, 0.13], c: hex("#9aa0a6") },
      ...wheels([-0.12, 0.12], 0.11, 0.06),
    ]),
    tint(new CylinderGeometry(0.008, 0.008, 0.42, 5).translate(0, 0.56, 0), hex("#6b6f74")),
    tint(new ConeGeometry(0.3, 0.12, 8).translate(0, 0.8, 0), hex("#e0a12a")),
  ]);
}

/** A rooftop cooling tower. */
export function coolingTower() {
  return merge([
    boxGeo([{ b: [-0.3, 0, -0.3, 0.3, 0.42, 0.3], c: hex("#c9cbc8") }]),
    tint(new CylinderGeometry(0.22, 0.22, 0.08, 14).translate(0, 0.46, 0), hex("#8d9196")),
  ]);
}

/** A harbour ferry: a long hull, two decks of cabin, a wheelhouse. */
export function ferry() {
  return boxGeo([
    { b: [-2.2, -0.15, -0.55, 2.2, 0.25, 0.55], c: hex("#e8662e") },
    { b: [-2.3, 0.25, -0.6, 2.3, 0.3, 0.6], c: hex("#f2efe8") },
    { b: [-1.7, 0.3, -0.45, 1.7, 0.72, 0.45], c: hex("#f2efe8") },
    { b: [-1.66, 0.4, -0.455, 1.66, 0.62, 0.455], c: GLASS },
    { b: [-1.2, 0.72, -0.36, 1.2, 1.02, 0.36], c: hex("#f2efe8") },
    { b: [-1.16, 0.8, -0.365, 1.16, 0.96, 0.365], c: GLASS },
    { b: [-0.3, 1.02, -0.22, 0.3, 1.28, 0.22], c: hex("#e8662e") },
  ]);
}

/** A tug. */
export function tug() {
  return boxGeo([
    { b: [-0.7, -0.12, -0.3, 0.7, 0.2, 0.3], c: hex("#22252a") },
    { b: [-0.72, 0.18, -0.32, 0.72, 0.24, 0.32], c: hex("#b3271f") },
    { b: [-0.2, 0.24, -0.22, 0.4, 0.6, 0.22], c: hex("#f0ece2") },
    { b: [-0.18, 0.42, -0.225, 0.38, 0.54, 0.225], c: GLASS },
    { b: [-0.1, 0.6, -0.06, 0.02, 0.9, 0.06], c: hex("#b3271f") },
  ]);
}
