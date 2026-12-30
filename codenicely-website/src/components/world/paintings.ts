/**
 * Fifteen small paintings for the gallery on /faq, one for each question, painted at load
 * on one canvas (5 across, 3 down). Each is a plain figure of what its question is about:
 * a sunrise for how soon work can start, a key for who owns the code, a sealed letter for
 * the NDA. Nothing in them is a claim, and nothing has to be read to use the page.
 */
import { CanvasTexture, SRGBColorSpace } from "three";
import { seeded } from "./set";

const INK = "#17130f", BONE = "#eee8dd", SAND = "#cdb78f", EMBER = "#d2552b", RUST = "#8f3516", BRASS = "#b4925a", PATINA = "#2f4a42", MOSS = "#5f7d6b", SKY = "#8fa7a3", NIGHT = "#22302f";
const CELL = 420;

export function paintings() {
  const canvas = document.createElement("canvas");
  canvas.width = CELL * 5;
  canvas.height = CELL * 3;
  const c = canvas.getContext("2d") as CanvasRenderingContext2D, rnd = seeded(12);
  let W = 0, H = 0;
  const jitter = (hex: string, by: number) => { const n = parseInt(hex.slice(1), 16), d = (rnd() - 0.5) * by, e = (rnd() - 0.5) * by * 0.4; return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(Math.max(0, Math.min(255, v + d + (i - 1) * e)))).join(",")})`; };
  /** Fill a shape the way a brush does: a ground colour, then short strokes along `way` that stop at its edge. */
  const brush = (hex: string, shape: (p: Path2D) => void, way = 0, o: { n?: number; long?: number; wide?: number; by?: number } = {}) => {
    const p = new Path2D(); shape(p); c.save(); c.clip(p, "evenodd"); c.fillStyle = hex; c.fillRect(-5, -5, W + 10, H + 10);
    c.lineCap = "round"; for (let i = 0; i < (o.n ?? 260); i++) { const x = rnd() * W, y = rnd() * H, a = way + (rnd() - 0.5) * 0.5, l = (o.long ?? 16) * (0.4 + rnd()), bend = (rnd() - 0.5) * 4; c.globalAlpha = 0.35 + 0.4 * rnd(); c.strokeStyle = jitter(hex, o.by ?? 46); c.lineWidth = (o.wide ?? 3) * (0.4 + rnd()); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + bend, y + Math.sin(a) * l * 0.5 + bend, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    c.restore();
  };
  const all = (p: Path2D) => p.rect(0, 0, W, H), disc = (x: number, y: number, r: number) => (p: Path2D) => p.arc(x, y, r, 0, 7), box = (x: number, y: number, w: number, h: number) => (p: Path2D) => p.rect(x, y, w, h), poly = (...q: number[]) => (p: Path2D) => { p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); p.closePath(); };
  /** One loaded stroke, laid down in several passes. */
  const line = (hex: string, wide: number, path: () => void) => { c.lineCap = c.lineJoin = "round"; for (let i = 0; i < 5; i++) { c.save(); c.translate((rnd() - 0.5) * wide * 0.25, (rnd() - 0.5) * wide * 0.25); c.globalAlpha = i ? 0.5 : 1; c.strokeStyle = jitter(hex, 40); c.lineWidth = wide * (i ? 0.3 + 0.5 * rnd() : 1); c.beginPath(); path(); c.stroke(); c.restore(); } };
  const tall = [115, 150], wide = [150, 98];
  const works: [number[], () => void][] = [
    [tall, () => { brush(SKY, all, 0.1); brush(SAND, box(0, 40, W, 52), 0); brush(EMBER, disc(58, 82, 25), 0.8, { long: 9 }); brush(BRASS, box(0, 92, W, 20), 0); brush(PATINA, poly(0, 96, 40, 90, W, 104, W, H, 0, H), 0.12); brush(INK, poly(48, H, 56, 104, 60, 104, 88, H), 1.4, { n: 120 }); }], // how soon
    [wide, () => { brush(BONE, all, 0.4, { by: 26 }); brush(EMBER, disc(58, 50, 31), 2.2); brush(PATINA, disc(94, 50, 31), 0.9); c.save(); const p = new Path2D(); p.arc(58, 50, 31, 0, 7); c.clip(p); brush(INK, disc(94, 50, 31), 1.5, { n: 160 }); c.restore(); }], // two people, one subject
    [wide, () => { brush(NIGHT, all, 0); for (let i = 0; i < 6; i++) brush(i === 5 ? EMBER : [BRASS, SAND, BRASS, SAND, BRASS][i], box(14 + i * 21, 80 - i * 11, 19, 30 + i * 11), 1.57, { n: 150, long: 10 }); }], // six steps
    [tall, () => { brush(MOSS, all, 0.5); brush(PATINA, poly(0, 0, W, 0, W, 44, 0, 62), 0.1); line(SAND, 13, () => { c.moveTo(18, 158); c.bezierCurveTo(20, 104, 102, 118, 84, 78); c.bezierCurveTo(74, 54, 40, 62, 48, 30); }); for (const [x, y, r] of [[26, 128, 8], [76, 104, 7], [72, 66, 6], [48, 32, 5]]) brush(EMBER, disc(x, y, r), 0.4, { n: 90, long: 5 }); }], // stones on a path
    [wide, () => { brush(SAND, all, 0.2, { by: 30 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const odd = i === 3 && j === 1; brush(odd ? EMBER : (i + j) % 2 ? PATINA : INK, odd ? poly(94, 34, 116, 40, 110, 62, 88, 56) : box(14 + i * 25, 12 + j * 26, 20, 21), odd ? 0.4 : 1.57, { n: 90, long: 8 }); } }], // one square moved
    [wide, () => { brush(PATINA, all, 0); for (let i = 6; i > 0; i--) brush(i % 2 ? SKY : MOSS, (p) => p.ellipse(75, 52, i * 12.5, i * 7.6, 0, 0, 7), 0, { n: 150 }); brush(EMBER, disc(75, 50, 5), 0, { n: 40, long: 4 }); }], // rings
    [tall, () => { brush(INK, all, 0.7, { by: 24 }); const q = [[22, 30], [60, 22], [94, 44], [38, 64], [74, 74], [20, 100], [56, 112], [96, 104], [40, 134], [80, 136]]; for (const [a, b] of [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [4, 7], [6, 8], [6, 9], [7, 9]]) line(BRASS, 1.8, () => { c.moveTo(q[a][0], q[a][1]); c.lineTo(q[b][0], q[b][1]); }); q.forEach(([x, y], i) => brush(i === 4 ? EMBER : BONE, disc(x, y, i === 4 ? 9 : 5), 0.5, { n: 50, long: 4 })); }], // joined points
    [wide, () => { brush(RUST, all, 0.1); line(SAND, 9, () => { c.arc(42, 49, 19, 0, 7); }); line(SAND, 9, () => { c.moveTo(61, 49); c.lineTo(130, 49); }); line(SAND, 9, () => { c.moveTo(112, 50); c.lineTo(112, 68); }); line(SAND, 9, () => { c.moveTo(127, 50); c.lineTo(127, 72); }); }], // a key
    [wide, () => { brush(BONE, all, 0); const p = [EMBER, PATINA, BRASS, INK, SAND, MOSS, RUST, SKY]; let k = 0; for (const [x, y, w, h] of [[6, 6, 40, 52], [50, 6, 58, 24], [112, 6, 32, 40], [50, 34, 26, 58], [80, 34, 28, 26], [6, 62, 40, 30], [80, 64, 40, 28], [124, 50, 20, 42]]) brush(p[k++], box(x, y, w, h), k % 2 ? 0 : 1.57, { n: 160, long: 12 }); }], // many materials
    [tall, () => { brush(SAND, all, 0.1); brush(SKY, box(0, 0, W, 62), 0.05); brush(PATINA, box(0, 96, W, 60), 0); brush(MOSS, box(0, 96, W, 14), 0); brush(BONE, poly(56, 22, 56, 92, 20, 92), 1.2); brush(EMBER, poly(61, 34, 61, 92, 90, 92), 1.0); brush(INK, poly(16, 97, 98, 97, 84, 112, 28, 112), 0, { n: 120 }); }], // under sail
    [wide, () => { brush(NIGHT, all, 0.2); for (let i = 5; i > 0; i--) brush([INK, EMBER, SAND, RUST, BRASS, PATINA][i], (p) => { p.arc(75, 98, i * 17, Math.PI, 0); p.closePath(); }, 1.57, { n: 200, long: 10 }); }], // growing outward
    [wide, () => { brush(INK, all, 1.4, { by: 22 }); for (const [x, h] of [[52, 46], [98, 34]]) { brush(BONE, box(x - 6, 92 - h, 12, h + 8), 1.57, { n: 120 }); brush(BRASS, (p) => p.ellipse(x, 92 - h - 15, 11, 17, 0, 0, 7), 1.57, { n: 90 }); brush(EMBER, (p) => p.ellipse(x, 92 - h - 11, 5, 10, 0, 0, 7), 1.57, { n: 50, long: 5 }); } }], // one candle lit from another
    [tall, () => { brush(BONE, all, 0.2, { by: 24 }); line(INK, 2.6, () => { let x = 56, y = 116; c.moveTo(x, y); for (let i = 0; i < 70; i++) { const a = i * 0.72, r = 25 - i * 0.12; x = 56 + Math.cos(a) * r * (0.6 + 0.4 * Math.sin(i * 1.7)); y = 108 + Math.sin(a * 1.13) * r * 0.9; c.lineTo(x, y); } }); line(EMBER, 4, () => { c.moveTo(56, 84); c.bezierCurveTo(56, 60, 34, 62, 34, 44); c.lineTo(34, 24); c.lineTo(80, 24); c.lineTo(80, 60); c.lineTo(57, 60); }); }], // from a tangle to a plan
    [wide, () => { brush(SKY, all, 0); brush(SAND, box(0, 0, W, 30), 0); brush(RUST, (p) => { p.rect(0, 40, W, 60); p.moveTo(124, 98); p.arc(75, 98, 49, 0, Math.PI, true); }, 0.05); brush(INK, box(0, 36, W, 7), 0, { n: 160 }); brush(PATINA, box(26, 88, 98, 12), 0); }], // it holds
    [wide, () => { brush(PATINA, all, 0.3); brush(BONE, box(22, 18, 106, 64), 0.1, { by: 26 }); brush(SAND, poly(22, 18, 128, 18, 75, 56), 0.4, { by: 30 }); line(BRASS, 1.6, () => { c.moveTo(22, 18); c.lineTo(75, 56); c.lineTo(128, 18); }); brush(EMBER, disc(75, 55, 10), 0.6, { n: 70, long: 5 }); }], // a sealed letter
  ];
  works.forEach(([[w, h], paint], i) => { W = w; H = h; c.save(); const p = new Path2D(); p.rect((i % 5) * CELL, Math.floor(i / 5) * CELL, CELL, CELL); c.clip(p); c.translate((i % 5) * CELL, Math.floor(i / 5) * CELL); c.scale(CELL / w, CELL / h); paint(); c.restore(); });
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
