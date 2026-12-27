/**
 * Procedural surfaces for the dioramas, drawn once into small canvases (no
 * downloads): poured concrete, the wound edge of a steel coil, mill scale.
 */
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  LatheGeometry,
  MeshStandardMaterial,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  Vector2,
} from "three";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Poured concrete: blotchy tone, fine aggregate, a few hairline cracks. */
export function concrete(opts: { base: string; size?: number; seed?: number; repeat?: number; blotch?: number }) {
  const size = opts.size ?? 512;
  const r = rng(opts.seed ?? 7);
  const [c, g] = canvas(size, size);
  g.fillStyle = opts.base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 20 + r() * 90;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    const k = opts.blotch ?? 1;
    grd.addColorStop(0, dark ? `rgba(0,0,0,${0.07 * k})` : `rgba(255,255,255,${0.06 * k})`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < size * 14; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.08)";
    g.fillRect(r() * size, r() * size, 1, 1);
  }
  g.strokeStyle = "rgba(0,0,0,0.12)";
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    let x = r() * size;
    let y = r() * size;
    g.moveTo(x, y);
    for (let k = 0; k < 12; k++) {
      x += (r() - 0.5) * 40;
      y += (r() - 0.3) * 30;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(opts.repeat ?? 2, opts.repeat ?? 2);
  return tex;
}

/**
 * A steel coil as a lathe: the profile runs bottom face → outer wrap → top
 * face → bore, and the texture's v follows it, so the end faces carry fine
 * concentric wraps and the outer face a rolled sheen.
 */
export function coilGeometry(outer: number, inner: number, width: number, segments = 72): BufferGeometry {
  const h = width / 2;
  const bev = Math.min(0.025, (outer - inner) * 0.04);
  const pts = [
    new Vector2(inner, -h + bev),
    new Vector2(inner + bev, -h),
    new Vector2(outer - bev, -h),
    new Vector2(outer, -h + bev),
    new Vector2(outer, h - bev),
    new Vector2(outer - bev, h),
    new Vector2(inner + bev, h),
    new Vector2(inner, h - bev),
    new Vector2(inner, -h + bev),
  ];
  return new LatheGeometry(pts, segments);
}

/** The coil's surface: wraps on the faces, mill finish on the wrap. */
export function coilMaterial(kind: "hot" | "cold" | "galv", seed = 3) {
  const r = rng(seed);
  const [c, g] = canvas(16, 1024);
  const base = kind === "hot" ? [62, 64, 70] : kind === "cold" ? [168, 172, 178] : [196, 200, 204];
  // Lathe v = point index / 8 along the profile: the faces are segments 1 and 5.
  for (let y = 0; y < 1024; y++) {
    const v = 1 - y / 1024;
    const face = (v > 0.125 && v < 0.25) || (v > 0.625 && v < 0.75);
    let k = 1;
    if (face) k = 0.82 + 0.3 * r() * (Math.sin(y * 1.7) > 0.2 ? 1 : 0.55);
    else k = 0.95 + 0.08 * r();
    const tint = kind === "hot" ? [k * 0.98, k, k * 1.06] : [k, k, k];
    g.fillStyle = `rgb(${Math.min(255, base[0] * tint[0])},${Math.min(255, base[1] * tint[1])},${Math.min(255, base[2] * tint[2])})`;
    g.fillRect(0, y, 16, 1);
  }
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return new MeshStandardMaterial({
    map,
    metalness: kind === "hot" ? 0.55 : 0.95,
    roughness: kind === "hot" ? 0.62 : kind === "cold" ? 0.28 : 0.34,
    envMapIntensity: kind === "hot" ? 0.7 : 1.1,
  });
}

/** A wide-flange (I) section, extruded along z. */
export function iBeam(depth: number, flange: number, tw: number, tf: number, length: number) {
  const s = new Shape();
  const hd = depth / 2;
  const hf = flange / 2;
  const ht = tw / 2;
  s.moveTo(-hf, -hd);
  s.lineTo(hf, -hd);
  s.lineTo(hf, -hd + tf);
  s.lineTo(ht, -hd + tf);
  s.lineTo(ht, hd - tf);
  s.lineTo(hf, hd - tf);
  s.lineTo(hf, hd);
  s.lineTo(-hf, hd);
  s.lineTo(-hf, hd - tf);
  s.lineTo(-ht, hd - tf);
  s.lineTo(-ht, -hd + tf);
  s.lineTo(-hf, -hd + tf);
  s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: length, bevelEnabled: false });
  geo.translate(0, 0, -length / 2);
  return geo;
}

export function millScale(seed = 11) {
  const r = rng(seed);
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#3b3936";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 40 + r() * 40;
    g.fillStyle = `rgba(${v + 10},${v + 4},${v},0.35)`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 10, 1 + r() * 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(120,64,30,${0.08 + r() * 0.1})`;
    const x = r() * 256;
    const y = r() * 256;
    g.beginPath();
    g.ellipse(x, y, 4 + r() * 18, 2 + r() * 6, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

export function painted(color: string | number, rough = 0.6) {
  return new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0 });
}

/** Insulated metal wall panels: horizontal seams every metre, faint ribs. */
export function wallPanels(base = "#c8c9c4", seams = 4) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const step = 256 / seams;
  for (let y = 0; y < 256; y += step) {
    g.fillStyle = "rgba(0,0,0,0.22)";
    g.fillRect(0, y, 256, 2);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(0, y + 2, 256, 1);
    for (let k = step / 4; k < step; k += step / 4) {
      g.fillStyle = "rgba(0,0,0,0.05)";
      g.fillRect(0, y + k, 256, 1);
    }
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

/** Running-bond brick with mortar joints and slight per-brick tone. */
export function brick(seed = 5) {
  const r = rng(seed);
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#b9ad9c";
  g.fillRect(0, 0, 512, 512);
  const rows = 16;
  const bh = 512 / rows;
  const bw = bh * 2.6;
  for (let y = 0; y < rows; y++) {
    const off = (y % 2) * bw * 0.5;
    for (let x = -bw; x < 512 + bw; x += bw) {
      const k = 0.85 + r() * 0.25;
      g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(84 * k)},${Math.round(60 * k)})`;
      g.fillRect(x + off + 2, y * bh + 2, bw - 4, bh - 4);
    }
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

/** A lit room seen through a window: warm ceiling light falling off, a mullion. */
export function roomGlow() {
  const [c, g] = canvas(64, 64);
  const grd = g.createLinearGradient(0, 0, 0, 64);
  grd.addColorStop(0, "#fff1cf");
  grd.addColorStop(0.45, "#f3c98a");
  grd.addColorStop(1, "#7a5532");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(40,30,20,0.85)";
  g.fillRect(30, 0, 4, 64);
  g.fillRect(0, 40, 64, 3);
  g.fillStyle = "rgba(60,40,25,0.35)";
  g.fillRect(4, 44, 22, 20);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/**
 * Wood grain, greyscale so it multiplies whatever colour the surface already
 * has (vertex colours on the batched dioramas): long wavering growth lines,
 * a few darker latewood bands and fine pores. u runs across the grain.
 */
export function woodGrain(seed = 21, size = 256) {
  const r = rng(seed);
  const [c, g] = canvas(size, size);
  g.fillStyle = "#f2f2f2";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const x0 = r() * size;
    const w = 0.6 + r() * (r() < 0.15 ? 4 : 1.6);
    const a = 0.05 + r() * (r() < 0.2 ? 0.2 : 0.09);
    const amp = 1 + r() * 5;
    const f = 1 + Math.floor(r() * 3);
    const ph = r() * 6.28;
    g.strokeStyle = `rgba(60,40,20,${a})`;
    g.lineWidth = w;
    g.beginPath();
    for (let y = -4; y <= size + 4; y += 4) {
      // Whole periods over the tile, so the texture repeats without a seam.
      const x = x0 + Math.sin(ph + (y / size) * Math.PI * 2 * f) * amp;
      if (y < 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < size * 6; i++) {
    g.fillStyle = `rgba(50,30,10,${0.05 + r() * 0.08})`;
    g.fillRect(r() * size, r() * size, 1, 1 + r() * 3);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

/** A plain weave for upholstery and rugs: greyscale, used as map and bump. */
export function weave(seed = 4, size = 128) {
  const r = rng(seed);
  const [c, g] = canvas(size, size);
  g.fillStyle = "#e6e6e6";
  g.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2)
    for (let x = 0; x < size; x += 2) {
      const over = ((x + y) / 2) % 2 === 0;
      const k = (over ? 225 : 205) + (r() - 0.5) * 24;
      g.fillStyle = `rgb(${k},${k},${k})`;
      g.fillRect(x, y, 2, 2);
    }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}
