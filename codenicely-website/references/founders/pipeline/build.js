// Founder head builder (prototype). Canonical units are centimetres.
import * as THREE from "three";

const LEYE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
const REYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
const LIPS = new Set([61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 185, 40, 39, 37, 0, 267, 269, 270, 409, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 191, 80, 81, 82, 13, 312, 311, 310, 415, 62, 96, 89, 179, 86, 15, 316, 403, 319, 325, 292, 76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 184, 74, 73, 72, 11, 302, 303, 304, 408, 183, 42, 41, 38, 12, 268, 271, 272, 407]);
const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Flip any triangle whose normal faces the centre, so every surface faces outward. */
function orient(g, C) {
  const p = g.attributes.position, ix = g.index.array;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]);
    n.subVectors(b, a).cross(m.subVectors(c, a));
    m.copy(a).add(b).add(c).divideScalar(3).sub(C);
    if (n.dot(m) < 0) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  }
  g.index.needsUpdate = true;
  g.computeVertexNormals();
}

/** Combed strands, running from the hairline to the crown (v), for the hair's bump map. */
let strandTex = null;
export function strands() {
  if (strandTex) return strandTex;
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, c.width, c.height);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * c.width, w = 1 + rnd() * 2.5, l = 60 + rnd() * 200, y = rnd() * c.height;
    const v = Math.round(90 + rnd() * 90);
    g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.globalAlpha = 0.5;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l * 0.3, x - 6, y + l * 0.6, x + (rnd() - 0.5) * 14, y + l); g.stroke();
  }
  strandTex = new THREE.CanvasTexture(c);
  strandTex.wrapS = strandTex.wrapT = THREE.RepeatWrapping;
  strandTex.repeat.set(3, 1);
  return strandTex;
}

/**
 * One step of Loop subdivision on an indexed triangle mesh. Positions are
 * smoothed (boundary edges keep the 1-D cubic rule, so the eye openings and the
 * face outline stay clean curves); UVs are interpolated linearly so the painted
 * features stay where the landmarks put them. Old vertices keep their indices.
 */
export function loopSubdivide(P, U, I) {
  const nV = P.length / 3;
  const edges = new Map();
  const key = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a);
  const nb = Array.from({ length: nV }, () => new Set());
  for (let f = 0; f < I.length; f += 3) {
    for (let e = 0; e < 3; e++) {
      const a = I[f + e], b = I[f + ((e + 1) % 3)], c = I[f + ((e + 2) % 3)];
      const k = key(a, b);
      let E = edges.get(k);
      if (!E) edges.set(k, (E = { a, b, opp: [], id: -1 }));
      E.opp.push(c);
      nb[a].add(b); nb[b].add(a);
    }
  }
  const bnd = Array.from({ length: nV }, () => []);
  for (const E of edges.values()) if (E.opp.length === 1) { bnd[E.a].push(E.b); bnd[E.b].push(E.a); }
  const NP = [], NU = [];
  const g = (i, d) => P[i * 3 + d];
  for (let i = 0; i < nV; i++) {
    const n = nb[i].size;
    for (let d = 0; d < 3; d++) {
      let v;
      if (bnd[i].length >= 2) v = 0.75 * g(i, d) + 0.125 * (g(bnd[i][0], d) + g(bnd[i][1], d));
      else if (n < 3) v = g(i, d);
      else {
        const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
        let s = 0;
        for (const j of nb[i]) s += g(j, d);
        v = (1 - n * beta) * g(i, d) + beta * s;
      }
      NP.push(v);
    }
    NU.push(U[i * 2], U[i * 2 + 1]);
  }
  for (const E of edges.values()) {
    E.id = NP.length / 3;
    for (let d = 0; d < 3; d++) {
      NP.push(E.opp.length === 2
        ? 0.375 * (g(E.a, d) + g(E.b, d)) + 0.125 * (g(E.opp[0], d) + g(E.opp[1], d))
        : 0.5 * (g(E.a, d) + g(E.b, d)));
    }
    NU.push((U[E.a * 2] + U[E.b * 2]) / 2, (U[E.a * 2 + 1] + U[E.b * 2 + 1]) / 2);
  }
  const NI = [];
  for (let f = 0; f < I.length; f += 3) {
    const [a, b, c] = [I[f], I[f + 1], I[f + 2]];
    const ab = edges.get(key(a, b)).id, bc = edges.get(key(b, c)).id, ca = edges.get(key(c, a)).id;
    NI.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  return { P: NP, U: NU, I: NI };
}

/** An iris: radial fibres, a darker limbal ring, a collarette, the pupil. */
function irisTexture(base) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  const col = new THREE.Color(base);
  const css = (k, a = 1) => `rgba(${Math.round(Math.min(1, col.r * k) * 255)},${Math.round(Math.min(1, col.g * k) * 255)},${Math.round(Math.min(1, col.b * k) * 255)},${a})`;
  // the cap's UV runs around (u) and outwards from the centre (v), so draw in polar strips
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#030202"); g.addColorStop(0.26, "#030202"); g.addColorStop(0.3, css(0.9));
  g.addColorStop(0.55, css(1.35)); g.addColorStop(0.8, css(1.0)); g.addColorStop(0.93, css(0.55)); g.addColorStop(1, css(0.3));
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 520; i++) {
    const u = rnd() * 256, y0 = 100 + rnd() * 30, y1 = 200 + rnd() * 50;
    x.strokeStyle = rnd() < 0.5 ? css(1.7, 0.35) : css(0.45, 0.4);
    x.lineWidth = 0.6 + rnd() * 1.2;
    x.beginPath(); x.moveTo(u, y0); x.lineTo(u + (rnd() - 0.5) * 4, y1); x.stroke();
  }
  // collarette
  x.strokeStyle = css(1.8, 0.5); x.lineWidth = 3; x.beginPath(); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.mimeType = "image/jpeg";
  return t;
}

/** Strands along a lock (v runs root to tip): fine light and dark lines, for the locks' colour. */
let lockTex = null;
function lockTexture() {
  if (lockTex) return lockTex;
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "rgb(170,170,170)"; x.fillRect(0, 0, 256, 256);
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const u = rnd() * 256, v = rnd() * 256 - 60, l = 80 + rnd() * 200, k = Math.round(90 + rnd() * 165);
    x.strokeStyle = `rgb(${k},${k},${k})`; x.globalAlpha = 0.55; x.lineWidth = 0.7 + rnd() * 1.6;
    x.beginPath(); x.moveTo(u, v); x.bezierCurveTo(u + 3, v + l * 0.3, u - 3, v + l * 0.6, u + (rnd() - 0.5) * 6, v + l); x.stroke();
  }
  lockTex = new THREE.CanvasTexture(c);
  lockTex.colorSpace = THREE.SRGBColorSpace;
  lockTex.wrapS = lockTex.wrapT = THREE.RepeatWrapping;
  lockTex.userData.mimeType = "image/jpeg";
  return lockTex;
}

export function sampler(img) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const D = g.getImageData(0, 0, c.width, c.height).data;
  return (u, v) => {
    const x = Math.min(c.width - 1, Math.max(0, Math.round(u * c.width)));
    const y = Math.min(c.height - 1, Math.max(0, Math.round((1 - v) * c.height)));
    const i = (y * c.width + x) * 4;
    return [D[i] / 255, D[i + 1] / 255, D[i + 2] / 255];
  };
}

/**
 * o: { k, kz, skin:[r,g,b] 0..1, tex: THREE.Texture, sample: (u,v)=>rgb,
 *      center:[x,y,z], axes:{x,up,down,back,front}, beard:{amt, below}, hair:{...}, eyes:{r, iris} }
 */
export function buildHead(d, who, o) {
  const { canon, faces, uv, oval } = d;
  const mean = d[who].mean;
  const k = o.k ?? 1.5,
    kz = o.kz ?? 1.15;
  const P = canon.map((c, i) => new THREE.Vector3(
    c[0] + k * (mean[i][0] - c[0]),
    c[1] + k * (mean[i][1] - c[1]),
    c[2] + kz * (mean[i][2] - c[2]),
  ));
  // Symmetrise lightly: caricature keeps character, not one-off asymmetry of a pose.
  if (o.sym) {
    // pair each vertex with its mirror (nearest canonical vertex at -x)
    const pairs = canon.map((c, i) => {
      let best = i, bd = 1e9;
      canon.forEach((q, j) => {
        const dd = (q[0] + c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2;
        if (dd < bd) { bd = dd; best = j; }
      });
      return best;
    });
    const Q = P.map((p) => p.clone());
    P.forEach((p, i) => {
      const m = Q[pairs[i]];
      p.set(p.x * (1 - o.sym) + -m.x * o.sym * 1, p.y * (1 - o.sym) + m.y * o.sym, p.z * (1 - o.sym) + m.z * o.sym);
      p.x = (Q[i].x - m.x) / 2 * o.sym + Q[i].x * (1 - o.sym);
    });
  }
  if (o.jawX) {
    const ny = P[2].y, cy = P[152].y, cx = P[1].x;
    for (const p of P) { const t = sm(ny, cy, p.y); p.x = cx + (p.x - cx) * (1 - (1 - o.jawX) * t); }
  }
  if (o.closeMouth && o.v2) {
    // close the lips by moving each lip down/up as a whole, the inner edge most, so they
    // meet along the midline without folding the corners
    const pr = [[78, 78], [191, 95], [80, 88], [81, 178], [82, 87], [13, 14], [312, 317], [311, 402], [310, 318], [415, 324], [308, 308]];
    const S = pr.map(([u, l]) => ({ x: (P[u].x + P[l].x) / 2, y: (P[u].y + P[l].y) / 2, h: Math.max(0, (P[u].y - P[l].y) / 2) * o.closeMouth })).sort((a, b) => a.x - b.x);
    const at = (x) => {
      if (x <= S[0].x || x >= S[S.length - 1].x) return null;
      for (let i = 0; i < S.length - 1; i++) if (x <= S[i + 1].x) { const t = (x - S[i].x) / (S[i + 1].x - S[i].x); return { y: S[i].y + (S[i + 1].y - S[i].y) * t, h: S[i].h + (S[i + 1].h - S[i].h) * t }; }
      return null;
    };
    const hmax = Math.max(...S.map((s) => s.h));
    P.forEach((p, i) => {
      if (!LIPS.has(i)) return;
      const m = at(p.x);
      if (!m) return;
      const d = Math.abs(p.y - m.y);
      const f = Math.min(1, Math.max(0.3, 1 - (d - m.h) / (2.5 * hmax + 1.0)));
      p.y += (p.y > m.y ? -1 : 1) * Math.min(m.h * f, d);
    });
  } else if (o.closeMouth) {
    const pairs = [[13, 14], [82, 87], [81, 178], [80, 88], [191, 95], [312, 317], [311, 402], [310, 318], [415, 324]];
    for (const [a, b] of pairs) {
      const m = P[a].clone().add(P[b]).multiplyScalar(0.5);
      P[a].lerp(m, o.closeMouth); P[b].lerp(m, o.closeMouth);
    }
  }
  const group = new THREE.Group();
  group.name = `${who}-head`;
  const skin = new THREE.Color().setRGB(...o.skin, THREE.SRGBColorSpace);
  const C = new THREE.Vector3(...o.center);
  const A = o.axes;

  // ---- face ----
  const eyeSet = new Set([...LEYE, ...REYE]);
  const idx = [];
  faces.forEach((f) => {
    if (eyeSet.has(f[0]) && eyeSet.has(f[1]) && eyeSet.has(f[2])) return;
    idx.push(f[0], f[1], f[2]);
  });
  const fg = new THREE.BufferGeometry();
  const pos = new Float32Array(468 * 3);
  P.forEach((p, i) => p.toArray(pos, i * 3));
  fg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  fg.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv.flat()), 2));
  fg.setIndex(idx);
  orient(fg, new THREE.Vector3(...o.center));
  // beard volume: dark, low texels push outward along the normal
  if (o.beard) {
    const nrm = fg.attributes.normal;
    const noseY = P[2].y;
    for (let i = 0; i < 468; i++) {
      if (eyeSet.has(i) || LIPS.has(i)) continue;
      const [r, g, b] = o.sample(uv[i][0], uv[i][1]);
      const lum = 0.3 * r + 0.59 * g + 0.11 * b;
      const dark = sm(o.beard.light, o.beard.dark, lum) * sm(noseY + 1.2, noseY - 1.2, P[i].y);
      const t = o.beard.amt * dark;
      pos[i * 3] += nrm.getX(i) * t;
      pos[i * 3 + 1] += nrm.getY(i) * t;
      pos[i * 3 + 2] += nrm.getZ(i) * t;
    }
    fg.computeVertexNormals();
  }
  // v2: two steps of Loop subdivision (870 → 13 920 triangles), then the painted
  // crease height (lip seam, philtrum, alar and nasolabial creases, eyelid creases,
  // brow ridge, chin crease) displaces the surface along its normal.
  let FG = fg;
  if (o.subdiv) {
    let S = { P: Array.from(fg.attributes.position.array), U: Array.from(fg.attributes.uv.array), I: Array.from(fg.index.array) };
    for (let s = 0; s < o.subdiv; s++) S = loopSubdivide(S.P, S.U, S.I);
    FG = new THREE.BufferGeometry();
    FG.setAttribute("position", new THREE.Float32BufferAttribute(S.P, 3));
    FG.setAttribute("uv", new THREE.Float32BufferAttribute(S.U, 2));
    FG.setIndex(S.I);
    FG.computeVertexNormals();
    if (o.hsample) {
      const p = FG.attributes.position, nr = FG.attributes.normal, u = FG.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const h = (o.hsample(u.getX(i), u.getY(i))[0] - 0.5) * 8 * (o.disp ?? 0.07);
        p.setXYZ(i, p.getX(i) + nr.getX(i) * h, p.getY(i) + nr.getY(i) * h, p.getZ(i) + nr.getZ(i) * h);
      }
      FG.computeVertexNormals();
    }
  }
  const skinMat = new THREE.MeshStandardMaterial({ map: o.tex, roughness: 0.58, metalness: 0, side: o.ds ? THREE.DoubleSide : THREE.FrontSide });
  if (o.ntex) { skinMat.normalMap = o.ntex; skinMat.normalScale.set(o.nscale ?? 1, o.nscale ?? 1); }
  const face = new THREE.Mesh(FG, skinMat);
  face.name = "face";
  group.add(face);

  // ---- skull: lofted from the face's outline back to a pole behind the head ----
  const rE = (dir) => {
    const ay = dir.y > 0 ? A.up : A.down;
    const az = dir.z > 0 ? A.front : A.back;
    return 1 / Math.sqrt((dir.x / A.x) ** 2 + (dir.y / ay) ** 2 + (dir.z / az) ** 2);
  };
  const fpos = FG.attributes.position;
  // the outline as the (possibly subdivided) face's own boundary, in the oval's order,
  // so the skull meets the face without a crack
  let ring = oval;
  if (FG !== fg) {
    const ix = FG.index.array, cnt = new Map(), adj = new Map();
    const ek = (a, b) => (a < b ? a + "," + b : b + "," + a);
    for (let f = 0; f < ix.length; f += 3) for (let e = 0; e < 3; e++) { const k = ek(ix[f + e], ix[f + (e + 1) % 3]); cnt.set(k, (cnt.get(k) || 0) + 1); }
    for (const [k, c] of cnt) if (c === 1) { const [a, b] = k.split(",").map(Number); (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); }
    const walk = (first) => { const L = [oval[0]]; let prev = oval[0], cur = first; while (cur !== oval[0] && L.length < 5000) { L.push(cur); const nx = adj.get(cur).find((v) => v !== prev); prev = cur; cur = nx; } return L; };
    let L = walk(adj.get(oval[0])[0]);
    const ovs = new Set(oval);
    if (L.find((v, i) => i > 0 && ovs.has(v)) !== oval[1]) L = walk(adj.get(oval[0])[1]);
    ring = L;
  }
  const K = 14, n = ring.length;
  const sp = [], sc = [];
  const fuv = FG.attributes.uv;
  for (let j = 0; j < n; j++) {
    const p = new THREE.Vector3().fromBufferAttribute(fpos, ring[j]);
    const dv = p.clone().sub(C);
    const r0 = dv.length();
    const phi = Math.atan2(dv.y, dv.x);
    const al = Math.acos(-dv.z / r0);
    const col = new THREE.Color().setRGB(...o.sample(fuv.getX(ring[j]), fuv.getY(ring[j])), THREE.SRGBColorSpace);
    for (let s = 0; s <= K; s++) {
      const t = s / K;
      const a = al * (1 - t);
      const dir = new THREE.Vector3(Math.sin(a) * Math.cos(phi), Math.sin(a) * Math.sin(phi), -Math.cos(a));
      const r = THREE.MathUtils.lerp(r0, rE(dir), sm(0, 0.45, t));
      sp.push(C.x + dir.x * r, C.y + dir.y * r, C.z + dir.z * r);
      const cc = col.clone().lerp(skin, sm(0, o.skullFade ?? 0.35, t));
      sc.push(cc.r, cc.g, cc.b);
    }
  }
  const si = [];
  for (let j = 0; j < n; j++) {
    const j2 = (j + 1) % n;
    for (let s = 0; s < K; s++) {
      const a = j * (K + 1) + s, b = j2 * (K + 1) + s;
      si.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  sg.setAttribute("color", new THREE.Float32BufferAttribute(sc, 3));
  sg.setIndex(si);
  orient(sg, C);
  const skull = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }));
  skull.name = "skull";
  group.add(skull);

  // ---- ears ----
  const earMat = new THREE.MeshStandardMaterial({ color: skin.clone().multiplyScalar(0.96), roughness: 0.6 });
  for (const [i, sx] of [[234, -1], [454, 1]]) {
    const p = new THREE.Vector3().fromBufferAttribute(fpos, i);
    const ear = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), earMat);
    outer.scale.set(0.55, 3.0, 1.75);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: skin.clone().multiplyScalar(0.7), roughness: 0.7 }));
    inner.scale.set(0.3, 2.1, 1.1);
    inner.position.set(sx * 0.32, 0.15, 0.05);
    ear.add(outer, inner);
    if (o.v2) {
      // the helix: a rolled rim around the back and top of the ear
      const pts = [];
      for (let t = 0; t <= 1.0001; t += 1 / 24) {
        const a = -0.55 * Math.PI + t * 1.35 * Math.PI; // from the lobe, up the back, over the top
        pts.push(new THREE.Vector3(sx * 0.12, Math.sin(a) * 2.75, -Math.cos(a) * 1.55 + 0.1));
      }
      const helix = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.3, 8, false), earMat);
      ear.add(helix);
    }
    ear.position.set(p.x + sx * (o.earOut ?? 0.2), p.y + (o.earUp ?? 0.6), p.z - (o.earBack ?? 1.6));
    ear.rotation.set(0.12, sx * -0.35, sx * -0.08);
    ear.name = sx < 0 ? "earR" : "earL";
    group.add(ear);
  }

  // ---- eyes ----
  const eyes = [];
  const scl = new THREE.MeshStandardMaterial({ color: o.v2 ? 0xe2d6c8 : 0xe9e3da, roughness: 0.25 });
  const iris = new THREE.MeshStandardMaterial({ color: o.iris ?? 0x2e1b10, roughness: 0.2 });
  const pupil = new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.1 });
  const irisMat = o.v2 ? new THREE.MeshStandardMaterial({ map: irisTexture(o.iris ?? 0x3a2414), roughness: 0.35 }) : null;
  // the cornea: a clear, glossy dome over the iris that carries the catchlight
  const cornea = o.v2 ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.06, depthWrite: false }) : null;
  const lash = o.v2 ? new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.8 }) : null;
  for (const [set, name] of [[LEYE, "eyeL"], [REYE, "eyeR"]]) {
    const cen = new THREE.Vector3();
    set.forEach((i) => cen.add(new THREE.Vector3().fromBufferAttribute(fpos, i)));
    cen.divideScalar(set.length);
    const r = o.eyeR ?? 1.2;
    const pivot = new THREE.Group();
    pivot.position.copy(cen).add(new THREE.Vector3(0, 0, -r * (o.eyeSink ?? 0.78)));
    if (o.v2) {
      // sclera shaded towards its edges, as the socket shades a real eye
      const bg = new THREE.SphereGeometry(r, 28, 18);
      const bp = bg.attributes.position, bc = [];
      for (let i = 0; i < bp.count; i++) {
        const z = bp.getZ(i) / r;
        const k = 0.55 + 0.45 * sm(-0.1, 0.85, z);
        bc.push(k, k * 0.98, k * 0.96);
      }
      bg.setAttribute("color", new THREE.Float32BufferAttribute(bc, 3));
      scl.vertexColors = true;
      const ball = new THREE.Mesh(bg, scl);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 40, 12, 0, Math.PI * 2, 0, o.irisA ?? 0.62), irisMat);
      ir.rotation.x = Math.PI / 2;
      const co = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 28, 8, 0, Math.PI * 2, 0, (o.irisA ?? 0.62) * 1.08), cornea);
      co.rotation.x = Math.PI / 2;
      co.renderOrder = 2;
      pivot.add(ball, ir, co);
    } else {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), scl);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 28, 10, 0, Math.PI * 2, 0, o.irisA ?? 0.62), iris);
      ir.rotation.x = Math.PI / 2;
      const pu = new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 20, 6, 0, Math.PI * 2, 0, (o.irisA ?? 0.62) * 0.45), pupil);
      pu.rotation.x = Math.PI / 2;
      pivot.add(ball, ir, pu);
    }
    pivot.name = name;
    group.add(pivot);
    // eyelid: a skin shell above the eye that rolls down to blink
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: skin.clone().multiplyScalar(0.92), roughness: 0.6 }));
    lid.name = name + "Lid";
    lid.position.copy(pivot.position);
    lid.rotation.x = o.lidOpen ?? -0.15; // open: rests over the top of the iris, as an eyelid does
    if (o.v2) {
      // the lash line along the lid's edge, which moves with the blink
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.075, r * 0.07, 6, 32, Math.PI), lash);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1, 1, 0.6);
      lid.add(rim);
    }
    group.add(lid);
    eyes.push(pivot);
  }

  // ---- hair: a thin scalp layer fading into the skin at the hairline, and
  //      locks rooted on it that follow the person's own combing ----
  if (o.hair) {
    const H = o.hair, Na = o.v2 ? 150 : o.lo ? 84 : 120, Ns = o.v2 ? 34 : o.lo ? 26 : 40;
    const hairCol = new THREE.Color(H.color ?? 0x15100d);
    const eLine = (a) => {
      const ca = Math.cos(a);
      const wf = Math.max(0, ca) ** H.frontPow, wb = Math.max(0, -ca) ** 1.4;
      // temples recede a little: a dip in the line either side of the front
      const temple = (H.temple ?? 0.12) * Math.exp(-(((Math.abs(a) - 0.75) / 0.22) ** 2));
      return H.eFront * wf + H.eSide * (1 - wf - wb) + H.eBack * wb + temple;
    };
    const HC = C.clone().add(new THREE.Vector3(...(H.offset ?? [0, 0, 0])));
    const ray = new THREE.Raycaster();
    face.material.side = THREE.DoubleSide; skull.material.side = THREE.DoubleSide;
    face.updateMatrixWorld(); skull.updateMatrixWorld();
    const scalp = (dir) => {
      ray.set(HC, dir);
      const hits = ray.intersectObjects([face, skull], false);
      return hits.length ? hits[hits.length - 1].distance : rE(dir);
    };
    const toAE = (dir) => [Math.atan2(dir.x, dir.z), Math.asin(Math.max(-1, Math.min(1, dir.y)))];
    // how far the hair stands off the scalp: thin at the sides, fuller on top, the lift at the front
    const env = (a, e) => {
      const front = Math.max(0, Math.cos(a)), side = Math.abs(Math.sin(a));
      const top = sm(H.topFrom ?? 0.35, 1.3, e);
      const lift = H.front * Math.exp(-(((e - H.frontE) / H.frontW) ** 2)) * front ** (H.frontSharp ?? 2);
      return H.thick + H.crown * top * (1 - 0.35 * side) + lift;
    };
    const inHair = (a, e) => (e - eLine(a)) / (Math.PI / 2 - eLine(a)); // 0 at the hairline, 1 at the crown
    // scalp layer
    const hp = [], hc = [], hi = [], huv = [];
    for (let ia = 0; ia <= Na; ia++) {
      const a = -Math.PI + (ia / Na) * Math.PI * 2;
      const e0 = eLine(a);
      for (let is = 0; is <= Ns; is++) {
        const s = is / Ns;
        const e = e0 - 0.03 + (Math.PI / 2 - e0 + 0.03) * s;
        const dir = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
        let groove = (H.groove ?? 0.12) * (Math.sin(a * (H.grooveN ?? 26) + Math.sin(e * 3) * 1.5) * 0.6 + Math.sin(a * 61 + e * 2) * 0.4) * sm(0.05, 0.4, s);
        let ridge = 0;
        if (o.v2) {
          // sculpted clumps, combed from the hairline back over the crown: broad waves, finer
          // partings inside them, each line sweeping slightly as it runs back
          const sw = a * 1.0 + e * 0.35;
          const w1 = Math.sin(sw * 11 + Math.sin(e * 2.3) * 1.2), w2 = Math.sin(sw * 29 + 1.7 + Math.sin(e * 4.1));
          ridge = 0.62 * w1 + 0.38 * w2;
          groove = (H.groove2 ?? 0.32) * ridge * sm(0.04, 0.3, s) - (H.groove2 ?? 0.32) * 0.5 * Math.max(0, -w2) ** 3 * sm(0.04, 0.3, s);
        }
        const r = scalp(dir) + 0.04 + (env(a, e) * (H.fill ?? 0.7) + groove) * sm(0.0, H.rise ?? 0.25, s);
        hp.push(HC.x + dir.x * r, HC.y + dir.y * r, HC.z + dir.z * r);
        const c = skin.clone().lerp(hairCol, sm(0.0, H.fade ?? 0.14, s));
        if (o.v2) c.multiplyScalar(0.8 + 0.4 * (0.5 + 0.5 * ridge) * sm(0.04, 0.3, s) + 0.2 * (1 - sm(0.04, 0.3, s)));
        hc.push(c.r, c.g, c.b);
        huv.push(ia / Na * 4, s);
      }
    }
    for (let ia = 0; ia < Na; ia++)
      for (let is = 0; is < Ns; is++) {
        const a = ia * (Ns + 1) + is, b = (ia + 1) * (Ns + 1) + is;
        hi.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const hg = new THREE.BufferGeometry();
    hg.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3));
    hg.setAttribute("color", new THREE.Float32BufferAttribute(hc, 3));
    hg.setAttribute("uv", new THREE.Float32BufferAttribute(huv, 2));
    hg.setIndex(hi);
    orient(hg, HC);
    const scalpMesh = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.v2 ? 0.46 : 0.6, bumpMap: strands(), bumpScale: H.bump ?? 1.5, map: o.v2 ? lockTexture() : null }));
    if (o.v2) { for (let i = 0; i < hc.length; i++) hc[i] *= 1.3; hg.attributes.color.needsUpdate = true; }
    scalpMesh.name = "hairBase";
    group.add(scalpMesh);
    // locks
    let seed = H.seed ?? 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const T = HC.clone().add(new THREE.Vector3(...(H.flowTo ?? [0, 2, -16])));
    const lp = [], lc = [], li = [], luv = [];
    const RS = o.lo ? 5 : 6, NS = o.lo ? 8 : 10;
    let made = 0;
    for (let tries = 0; made < (H.count ?? 260) && tries < 20000 && (H.count ?? 260) > 0; tries++) {
      const a0 = -Math.PI + rnd() * Math.PI * 2;
      const e0 = eLine(a0) + 0.04 + rnd() * (Math.PI / 2 - eLine(a0));
      // even density over the sphere: accept by cos(e)
      if (rnd() > Math.cos(e0) + 0.15) continue;
      const s0 = inHair(a0, e0);
      if (H.lockFront && Math.cos(a0) < H.lockFront) continue;
      const front = Math.max(0, Math.cos(a0));
      const topness = sm(0.25, 1.1, e0);
      const L = THREE.MathUtils.lerp(H.lenSide ?? 1.6, H.lenTop ?? 4, Math.max(topness, front * sm(0.0, 0.3, s0))) * (0.75 + rnd() * 0.5);
      const w0 = THREE.MathUtils.lerp(H.wSide ?? 0.55, H.wTop ?? 1.1, topness) * (0.8 + rnd() * 0.4);
      let dir = new THREE.Vector3(Math.cos(e0) * Math.sin(a0), Math.sin(e0), Math.cos(e0) * Math.cos(a0));
      const pts = [], nrms = [];
      let p = HC.clone().add(dir.clone().multiplyScalar(scalp(dir) + 0.05));
      for (let i = 0; i <= NS; i++) {
        const t = i / NS;
        const [a, e] = toAE(dir);
        const h = env(a, e) * (H.lie ?? 0.82) * Math.min(1, 0.75 + t * 1.2) * (1 - 0.15 * t) + (rnd() - 0.5) * 0.06;
        p = HC.clone().add(dir.clone().multiplyScalar(scalp(dir) + h + 0.05));
        pts.push(p.clone()); nrms.push(dir.clone());
        // step along the scalp towards the flow target, with a little wander
        const tan = T.clone().sub(p);
        tan.sub(dir.clone().multiplyScalar(tan.dot(dir))).normalize();
        const wob = new THREE.Vector3().crossVectors(dir, tan).multiplyScalar((rnd() - 0.5) * (H.wander ?? 0.25));
        const np = p.clone().add(tan.add(wob).normalize().multiplyScalar(L / NS));
        dir = np.sub(HC).normalize();
      }
      // a flattened, tapering tube along the points
      const base = lp.length / 3;
      const shade = 0.82 + rnd() * 0.3;
      for (let i = 0; i <= NS; i++) {
        const t = i / NS;
        const nx = i < NS ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1]);
        nx.normalize();
        const bn = new THREE.Vector3().crossVectors(nx, nrms[i]).normalize();
        const up = new THREE.Vector3().crossVectors(bn, nx).normalize();
        const w = w0 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)) ** 0.6 * (1 - t ** 2.2);
        for (let j = 0; j < RS; j++) {
          const th = (j / RS) * Math.PI * 2;
          const q = pts[i].clone().add(bn.clone().multiplyScalar(Math.cos(th) * w)).add(up.clone().multiplyScalar(Math.sin(th) * w * (H.flat ?? 0.18)));
          lp.push(q.x, q.y, q.z);
          luv.push(j / RS, t);
          const c = hairCol.clone().multiplyScalar(shade * (1 + 0.25 * Math.max(0, Math.sin(th))) * (o.v2 ? 1.25 + 0.5 * t : 1));
          lc.push(c.r, c.g, c.b);
        }
      }
      for (let i = 0; i < NS; i++)
        for (let j = 0; j < RS; j++) {
          const a = base + i * RS + j, b = base + i * RS + ((j + 1) % RS);
          li.push(a, a + RS, b, b, a + RS, b + RS);
        }
      made++;
    }
    if (made > 0) {
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    lg.setAttribute("color", new THREE.Float32BufferAttribute(lc, 3));
    lg.setIndex(li);
    lg.computeVertexNormals();
    if (o.v2) lg.setAttribute("uv", new THREE.Float32BufferAttribute(luv, 2));
    const locks = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide, map: o.v2 ? lockTexture() : null }));
    locks.name = "hair";
    group.add(locks);
    }
    face.material.side = THREE.FrontSide; skull.material.side = THREE.FrontSide;
  }

  // ---- neck ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(o.neckR ?? 5.0, (o.neckR ?? 5.0) * 1.08, 12, 28), new THREE.MeshStandardMaterial({ color: skin.clone().multiplyScalar(0.9), roughness: 0.65 }));
  neck.position.set(C.x, C.y - (o.neckDrop ?? 12), C.z - 0.6);
  neck.name = "neck";
  group.add(neck);

  return { group, eyes, P };
}

// ---------------------------------------------------------------------------
// Body: a jointed, stylised figure (cm, origin at the seat, facing +z). Every
// joint is a named Group so the scene can pose and animate it without skinning.
// ---------------------------------------------------------------------------
const capsule = (r, len, mat, seg = 14) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, seg), mat);
  m.position.y = -len / 2; // hangs from its joint
  return m;
};
function loftTorso(prof, mat, vee) {
  // prof: [y, halfWidth, halfDepthFront, halfDepthBack]; superellipse sections
  const seg = 40, pos = [], idx = [], col = [];
  prof.forEach(([y, w, df, db]) => {
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const ex = 2.6;
      const x = Math.sign(c) * Math.abs(c) ** (2 / ex) * w;
      const z = Math.sign(s) * Math.abs(s) ** (2 / ex) * (s > 0 ? df : db);
      pos.push(x, y, z);
      if (vee) {
        const open = vee.w * Math.max(0, (y - vee.y0) / (vee.y1 - vee.y0));
        const inV = z > 0 && Math.abs(x) < open;
        const c = inV ? vee.inner : vee.outer;
        col.push(c.r, c.g, c.b);
      }
    }
  });
  for (let r = 0; r < prof.length - 1; r++)
    for (let i = 0; i < seg; i++) {
      const a = r * (seg + 1) + i, b = a + seg + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (vee) {
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    mat = mat.clone(); mat.color.set(0xffffff); mat.vertexColors = true;
  }
  return new THREE.Mesh(g, mat);
}

export function buildFigure(head, o) {
  const B = o.body;
  const fig = new THREE.Group();
  fig.name = "figure";
  const M = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const top = M(B.top, B.topR ?? 0.75), under = M(B.under ?? B.top), trouser = M(B.trousers ?? 0x2a2a2e, 0.8), shoe = M(B.shoes ?? 0x1c1714, 0.5);
  const skinM = M(new THREE.Color().setRGB(...o.skin, THREE.SRGBColorSpace).multiplyScalar(0.95), 0.6);

  // pelvis and torso
  const hips = new THREE.Group(); hips.name = "hips"; fig.add(hips);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), trouser);
  pelvis.scale.set(15, 8.5, 12); pelvis.position.set(0, 6, 0); hips.add(pelvis);
  const chest = new THREE.Group(); chest.name = "chest"; chest.position.set(0, 8, 0); hips.add(chest);
  const vee = B.style === "blazer" ? { y0: 15, y1: 40, w: 9.5, inner: new THREE.Color(B.under), outer: new THREE.Color(B.top) } : null;
  const torso = loftTorso([[0, 13.5, 9, 9], [9, 13.5, 9.5, 9], [20, 14.8, 10.5, 9.5], [30, 15.6, 10, 9], [35, 14.6, 8.5, 8], [38.5, 11, 6.8, 6.5], [40, 6, 5.2, 5.2]], top, vee);
  chest.add(torso);
  // neck and head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 9, 24), M(new THREE.Color().setRGB(...o.skin, THREE.SRGBColorSpace).multiplyScalar(0.78), 0.65));
  neck.position.set(0, 42.5, -0.5); chest.add(neck);
  const headPivot = new THREE.Group(); headPivot.name = "headPivot"; headPivot.position.set(0, 44.5, 0); chest.add(headPivot);
  const hs = B.headScale ?? 1.25;
  head.scale.setScalar(hs);
  // the head's neck-top sits at roughly y = -9 in head space
  head.position.set(0, 9 * hs + (B.headUp ?? 0), (B.headFwd ?? 1.5));
  const old = head.getObjectByName("neck"); if (old) old.parent.remove(old);
  headPivot.add(head);

  // clothing details
  if (B.style === "polo") {
    // collar with a white tipping line, a short placket and two buttons
    const collar = new THREE.Mesh(new THREE.TorusGeometry(6.4, 1.3, 10, 32, Math.PI * 1.6), top);
    collar.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI / 2 + Math.PI * 0.2); collar.position.set(0, 39.8, 0.3); chest.add(collar);
    const tip = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.32, 6, 40, Math.PI * 1.6), M(0xf2efe8, 0.6));
    tip.rotation.copy(collar.rotation); tip.position.set(0, 39.2, 0.5); chest.add(tip);
    const placket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 9, 0.5), top);
    placket.position.set(0, 33.5, 9.6); placket.rotation.x = -0.18; chest.add(placket);
    for (const y of [36, 32]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 12), M(0x2b2b2b, 0.4));
      b.rotation.x = Math.PI / 2 - 0.18; b.position.set(0, y, 10.0 + (36 - y) * 0.06); chest.add(b);
    }
  } else if (B.style === "blazer") {
    // shirt in the opening, lapels, and a pocket square
    for (const sx of [-1, 1]) {
      // a lapel: a thin strip along the edge of the V, turned slightly outward
      const lap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 22, 0.7), top);
      const ang = Math.atan2(9.5, 25);
      lap.position.set(sx * 6.0, 29.5, 10.1); lap.rotation.set(-0.16, sx * 0.3, sx * ang); chest.add(lap);
    }
    const sq = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.6), M(B.square ?? 0xc9a24a, 0.4));
    sq.position.set(9.5, 27, 10.2); sq.rotation.set(-0.1, 0.25, 0.05); chest.add(sq);
    const col = new THREE.Mesh(new THREE.TorusGeometry(5.8, 1.0, 8, 28, Math.PI * 1.3), under);
    col.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI / 2 + Math.PI * 0.35); col.position.set(0, 39.8, 0.4); chest.add(col);
  }

  // arms: shoulder → elbow → wrist, each a named joint
  for (const sx of [-1, 1]) {
    const side = sx < 0 ? "R" : "L"; // figure's own right is -x
    const sh = new THREE.Group(); sh.name = "shoulder" + side; sh.position.set(sx * 14.2, 34, -0.5); chest.add(sh);
    sh.add(new THREE.Mesh(new THREE.SphereGeometry(4.6, 20, 14), top));
    const up = capsule(4.1, 16, top); sh.add(up);
    const el = new THREE.Group(); el.name = "elbow" + side; el.position.set(0, -20, 0); sh.add(el);
    const fo = capsule(3.5, 15, top); el.add(fo);
    const wr = new THREE.Group(); wr.name = "wrist" + side; wr.position.set(0, -19, 0); el.add(wr);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), skinM); palm.scale.set(3.0, 3.9, 1.6); palm.position.y = -3.2; wr.add(palm);
    const thumb = capsule(1.0, 2.6, skinM, 10); thumb.parent; const tg = new THREE.Group(); tg.position.set(-sx * 2.8, -1.8, 0.8); tg.rotation.z = -sx * 0.6; tg.add(thumb); wr.add(tg);
  }
  // legs, seated: hip → knee → ankle
  for (const sx of [-1, 1]) {
    const side = sx < 0 ? "R" : "L";
    const hp = new THREE.Group(); hp.name = "hip" + side; hp.position.set(sx * 7.5, 5, 2); hips.add(hp);
    const th = capsule(5.8, 30, trouser); hp.add(th);
    hp.rotation.x = -Math.PI / 2; // thigh forward
    const kn = new THREE.Group(); kn.name = "knee" + side; kn.position.set(0, -36, 0); hp.add(kn);
    kn.rotation.x = Math.PI / 2; // shin down
    const sh = capsule(4.6, 33, trouser); kn.add(sh);
    const an = new THREE.Group(); an.name = "ankle" + side; an.position.set(0, -38, 0); kn.add(an);
    const sho = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), shoe); sho.scale.set(4.6, 3.2, 12); sho.position.set(0, -1.5, 4.5); an.add(sho);
  }
  return fig;
}
