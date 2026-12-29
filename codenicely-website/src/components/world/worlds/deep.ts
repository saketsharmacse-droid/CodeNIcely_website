/**
 * Who lives on the reef: an octopus with arms that really bend, jellyfish, and
 * the shader every shoal swims in. The dive (dive.ts) decides where they go.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, type Material, Matrix4, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from "three";
import { type Air, airUniforms } from "../air";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ octopus */

const ARMS = 8, ALONG = 26, ROUND = 7;

/** `skin` gets uv.x = 1 on the eyes, uv.y = how far under a point is (suckers). */
export function createOctopus(skin: Material, size: number) {
  const n = ARMS * (ALONG + 1) * ROUND;
  const pos = new BufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage), nor = new BufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage);
  const uv = new Float32Array(n * 2), idx: number[] = [];
  for (let a = 0; a < ARMS; a++) for (let i = 0; i <= ALONG; i++) for (let k = 0; k < ROUND; k++) {
    const v = (a * (ALONG + 1) + i) * ROUND + k, w = (a * (ALONG + 1) + i) * ROUND + ((k + 1) % ROUND);
    uv[v * 2 + 1] = Math.max(0, -Math.sin((k / ROUND) * Math.PI * 2));
    if (i < ALONG) idx.push(v, w, v + ROUND, w, w + ROUND, v + ROUND);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", pos);
  g.setAttribute("normal", nor);
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setAttribute("uv1", new BufferAttribute(new Float32Array(n * 2), 2));
  g.setIndex(idx);
  const arms = new Mesh(g, skin);
  arms.frustumCulled = false;

  // The head and its bag, along +x: narrow at the eyes, full behind them.
  const bag = new SphereGeometry(1, 30, 22).rotateZ(-Math.PI / 2), b = bag.attributes.position, flags: number[] = [];
  for (let i = 0; i < b.count; i++) {
    const x = b.getX(i), y = b.getY(i), z = b.getZ(i), t = (x + 1) / 2;
    const r = 0.105 + 0.085 * Math.sin(Math.min(1, t * 0.98) * Math.PI * 0.72 - 0.35) + 0.012 * Math.sin(y * 7 + x * 5) * Math.sin(z * 6);
    const eye = Math.exp(-((x + 0.52) ** 2) * 26) * Math.exp(-((Math.abs(z) - 0.62) ** 2) * 9) * Math.exp(-((y - 0.55) ** 2) * 9);
    b.setXYZ(i, t * 0.62 - 0.06, y * r * 1.06 + eye * 0.075, z * r * 1.12 + Math.sign(z) * eye * 0.035);
    flags.push(0, 0);
  }
  bag.setAttribute("uv", new Float32BufferAttribute(flags, 2));
  bag.setAttribute("uv1", new Float32BufferAttribute(new Float32Array(b.count * 2), 2));
  bag.computeVertexNormals();
  const head = new Group();
  head.add(new Mesh(bag, skin));
  for (const s of [1, -1]) {
    const e = new SphereGeometry(0.032, 14, 10), m = new Mesh(e, skin);
    const c = e.attributes.position.count;
    e.setAttribute("uv", new Float32BufferAttribute(Array.from({ length: c }, () => [1, 0]).flat(), 2));
    e.setAttribute("uv1", new Float32BufferAttribute(new Float32Array(c * 2), 2));
    m.position.set(0.1, 0.125, 0.085 * s);
    head.add(m);
  }
  const group = new Group();
  group.add(arms, head);
  group.scale.setScalar(size);

  const P = Array.from({ length: ALONG + 1 }, () => new Vector3()), T = new Vector3(), U = new Vector3(), W = new Vector3(), up = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);
  const sit = new Quaternion().setFromUnitVectors(X, new Vector3(-0.66, 0.75, 0).normalize()), swim = new Quaternion(), turn = new Quaternion(), tip = new Quaternion();
  const look = new Vector3(1, 0, 0), flat = new Vector3();
  let jet = 0, beat = 0, stir = 0;
  return {
    group,
    /** Where it is; `dir` is where it is going (or looking, at rest); `go` 0 at rest, 1 swimming; `alarm` 0..1. */
    update(dt: number, time: number, at: Vector3, dir: Vector3, go: number, alarm: number) {
      jet += (go - jet) * Math.min(1, dt * 3.2);
      stir += (alarm - stir) * Math.min(1, dt * 4);
      beat += dt * (2.2 + 3.4 * jet);
      const push = 0.5 + 0.5 * Math.sin(beat);
      group.position.copy(at).y += Math.sin(time * 0.9) * 0.02 * jet;
      look.lerp(dir, Math.min(1, dt * 3)).normalize();
      flat.set(look.x, 0, look.z).normalize();
      turn.setFromUnitVectors(X, flat);
      tip.setFromUnitVectors(flat, look);
      group.quaternion.slerpQuaternions(turn, swim.multiplyQuaternions(tip, turn), jet);
      swim.identity();
      head.quaternion.slerpQuaternions(sit, swim, jet);
      const breath = 1 + Math.sin(beat * 0.8) * mix(0.03, 0.07, jet);
      head.scale.set(1 / breath, breath, breath);
      head.position.set(mix(0.05, 0.02, jet), mix(0.13, 0, jet), 0);
      for (let a = 0; a < ARMS; a++) {
        const th = ((a + 0.5) / ARMS) * Math.PI * 2, L = 1.0 + 0.16 * Math.sin(a * 2.3), hand = a % 2 ? 1 : -1;
        let x = Math.cos(th) * 0.05, z = Math.sin(th) * 0.05;
        for (let i = 0; i <= ALONG; i++) {
          const u = i / ALONG, c = Math.max(0, (u - 0.55) / 0.45);
          const h = th + Math.sin(time * 0.55 + a * 1.7 + u * 3.4) * 0.45 * u + hand * c * c * (4.6 + Math.sin(time * 0.4 + a) * 1.1);
          const step = (L / ALONG) * (1 - 0.35 * c);
          if (i) {
            x += Math.cos(h) * step;
            z += Math.sin(h) * step;
          }
          const drop = Math.max(0, 1 - u / 0.3);
          const y = 0.13 * drop * drop + 0.03 * (1 - u) + (0.05 * Math.max(0, Math.sin(time * 0.7 + a * 2.1)) + 0.34 * stir * (0.6 + 0.4 * Math.sin(time * 6 + a))) * u * u;
          // Swimming, the arms trail together, opening and closing with each push.
          const open = 0.045 + (0.05 + 0.24 * push * push) * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.75), lag = Math.sin(beat - u * 3 + a) * 0.03 * u;
          P[i].set(mix(x, -0.02 - u * L * (1.02 - 0.12 * push), jet), mix(y, Math.sin(th) * open + lag, jet), mix(z, Math.cos(th) * open + lag, jet));
        }
        for (let i = 0; i <= ALONG; i++) {
          const u = i / ALONG, r = 0.05 * Math.pow(1 - u, 0.85) + 0.005;
          T.subVectors(P[Math.min(ALONG, i + 1)], P[Math.max(0, i - 1)]).normalize();
          U.copy(up).addScaledVector(T, -up.dot(T));
          if (U.lengthSq() < 0.02) U.set(0, 0, 1).addScaledVector(T, -T.z);
          U.normalize();
          W.crossVectors(T, U);
          for (let k = 0; k < ROUND; k++) {
            const q = (k / ROUND) * Math.PI * 2, s = Math.sin(q), c = Math.cos(q), v = (a * (ALONG + 1) + i) * ROUND + k;
            nor.setXYZ(v, U.x * s + W.x * c, U.y * s + W.y * c, U.z * s + W.z * c);
            pos.setXYZ(v, P[i].x + nor.getX(v) * r, P[i].y + nor.getY(v) * r + r * 0.6 * (1 - jet), P[i].z + nor.getZ(v) * r);
          }
        }
      }
      pos.needsUpdate = nor.needsUpdate = true;
    },
  };
}

/** The octopus's skin: rust, mottled, pale underneath; it blanches or flushes. */
export const OCTOPUS_SKIN = /* glsl */ `{ float a = n2(vO.xz * 21.0 + vO.y * 17.0), b = n2(vO.xy * 60.0 + vO.z * 40.0); vec3 rust = mix(vec3(0.26, 0.05, 0.02), vec3(0.50, 0.15, 0.055), a), pale = mix(vec3(0.34, 0.19, 0.11), vec3(0.56, 0.38, 0.25), a);
  diffuseColor.rgb = mix(rust, pale, smoothstep(0.45, 0.62, a * 0.6 + b * 0.4) * 0.55); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.17, 0.05) * (0.7 + 0.5 * b), uFlush * 0.85);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.52, 0.42) * (0.7 + 0.5 * step(0.45, fract(length(vO.xz) * 26.0))), smoothstep(0.45, 0.9, vS.y) * 0.8);
  if (vS.x > 0.5) { diffuseColor.rgb = mix(vec3(0.62, 0.44, 0.14), vec3(0.01), smoothstep(0.012, 0.008, abs(vO.y))); totalEmissiveRadiance += vec3(0.05, 0.035, 0.01); }
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.065, 0.06) * uRise; }\n`;

/* ---------------------------------------------------------------- jellyfish */

export function createJellies(air: Air, water: string, homes: Vector3[]) {
  const pos: number[] = [], part: number[] = [], idx: number[] = [], S = 26, R = 11;
  for (let r = 0; r <= R; r++) for (let s = 0; s <= S; s++) {
    const u = r / R, a = (s / S) * Math.PI * 2, k = Math.sin(u * Math.PI * 0.56);
    pos.push(Math.cos(a) * k, Math.cos(u * Math.PI * 0.56) * 0.72, Math.sin(a) * k);
    part.push(u, 0);
    if (r < R && s < S) idx.push(r * (S + 1) + s, (r + 1) * (S + 1) + s, r * (S + 1) + s + 1, r * (S + 1) + s + 1, (r + 1) * (S + 1) + s, (r + 1) * (S + 1) + s + 1);
  }
  const ribbon = (a: number, rad: number, len: number, w: number, kind: number) => {
    const o = pos.length / 3, N = 14;
    for (let i = 0; i <= N; i++) for (const e of [-1, 1]) {
      const u = i / N;
      pos.push(Math.cos(a) * rad - Math.sin(a) * w * e * (1 - u * 0.8), -0.12 - u * len, Math.sin(a) * rad + Math.cos(a) * w * e * (1 - u * 0.8));
      part.push(u, kind);
      if (i < N && e < 0) idx.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2);
    }
  };
  for (let i = 0; i < 22; i++) ribbon((i / 22) * Math.PI * 2, 0.93, 2.6 + Math.sin(i * 5) * 0.9, 0.012, 1);
  for (let i = 0; i < 5; i++) ribbon((i / 5) * Math.PI * 2, 0.2, 1.9 + Math.sin(i * 3) * 0.3, 0.13, 2);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("part", new Float32BufferAttribute(part, 2));
  g.setIndex(idx);
  const glow = new InstancedBufferAttribute(new Float32Array(homes.length), 1);
  g.setAttribute("glow", glow);
  const m = new ShaderMaterial({
    uniforms: airUniforms(air),
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `attribute vec2 part; attribute float glow; varying vec3 vWorld; varying vec3 vN; varying vec2 vPart; varying float vGlow; varying float vA; uniform float uTime;
      void main() { float ph = instanceMatrix[3].x * 3.7 + instanceMatrix[3].y * 2.1, t = uTime * 1.5 + ph; vec3 p = position; vPart = part; vGlow = glow; vA = atan(position.z, position.x);
        if (part.y < 0.5) { float q = sin(t - part.x * 0.9) * part.x; p.xz *= 1.0 + 0.17 * q; p.y -= 0.09 * q; }
        else { float u = part.x, q = sin(t - 0.9 - u * 2.6); p.xz *= 1.0 + 0.15 * sin(t - 0.9) * (1.0 - u); p.x += (q * 0.10 + 0.22 * sin(uTime * 0.4 + ph + u * 2.0)) * u * (part.y > 1.5 ? 0.7 : 1.3); p.z += cos(t * 0.8 - u * 3.0 + vA) * 0.13 * u; }
        vec4 w = instanceMatrix * vec4(p, 1.0); vWorld = w.xyz; vN = normalize(mat3(instanceMatrix) * (part.y < 0.5 ? vec3(position.x, position.y * 1.6, position.z) : vec3(position.x, 0.0, position.z))); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec3 vWorld; varying vec3 vN; varying vec2 vPart; varying float vGlow; varying float vA; ${water}
      void main() { vec3 v = cameraPosition - vWorld; float d = length(v); v /= d; float f = 1.0 - abs(dot(normalize(vN), v)); vec3 cold = vec3(0.32, 0.72, 0.66), warm = vec3(1.0, 0.42, 0.16);
        float a; if (vPart.y < 0.5) { a = 0.10 + 0.55 * pow(f, 2.2) + 0.16 * smoothstep(0.75, 1.0, sin(vA * 16.0)) * vPart.x + 0.35 * smoothstep(0.93, 1.0, vPart.x); a += 0.5 * smoothstep(0.30, 0.12, abs(length(vec2(vPart.x - 0.3, sin(vA * 2.0) * 0.12)) - 0.12)) * 0.5; }
        else a = (vPart.y > 1.5 ? 0.20 : 0.30) * (1.0 - vPart.x) * (0.7 + 0.3 * sin(vPart.x * 60.0));
        vec3 c = mix(cold, warm, clamp(vGlow, 0.0, 1.0)) * a * (0.5 + 2.4 * vGlow) * (0.35 + uRise * 0.3); float bk = banked(vec3(1.0), d).g; gl_FragColor = vec4(c * exp(-d * 0.085) * smoothstep(0.02, 1.0, bk), 1.0); }`,
  });
  const mesh = new InstancedMesh(g, m, homes.length), M = new Matrix4(), Q = new Quaternion(), S1 = new Vector3(), up = new Vector3(0, 0, 1);
  mesh.frustumCulled = false;
  const at = homes.map((h) => h.clone());
  return {
    mesh,
    at,
    update(time: number, warm: number[], lift: number[]) {
      homes.forEach((h, i) => {
        at[i].set(h.x + Math.sin(time * 0.13 + i * 2) * 0.5, h.y + Math.sin(time * 0.21 + i * 1.7) * 0.45 + lift[i], h.z + Math.cos(time * 0.11 + i) * 0.5);
        M.compose(at[i], Q.setFromAxisAngle(up, Math.sin(time * 0.17 + i * 3) * 0.28), S1.setScalar(0.3 + 0.17 * Math.sin(i * 2.7 + 1) ** 2));
        mesh.setMatrixAt(i, M);
        glow.setX(i, warm[i]);
      });
      mesh.instanceMatrix.needsUpdate = glow.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------- shoals */

export type Shoal = { mesh: InstancedMesh; at: Vector4; spread: Vector3; scare: Vector4 };

/**
 * A shoal swims round the rock. `at` is its angle, height and distance from the
 * axis; `spread` how loose it is along, up and out; `scare` a point it keeps
 * clear of and how hard. All in the vertex shader, one draw.
 */
export function createShoal(air: Air, water: string, waterV: string, geometry: BufferGeometry, o: { count: number; size: number; seed: number; spread: [number, number, number]; paint: string; key: string }): Shoal {
  const at = new Vector4(0, -9, 9, 0), spread = new Vector3(...o.spread), scare = new Vector4(0, 0, 0, 0);
  const mat = new ShaderMaterial({
    uniforms: { ...airUniforms(air), uSchool: { value: at }, uSpread: { value: spread }, uScare: { value: scare } },
    side: DoubleSide,
    vertexShader: /* glsl */ `varying vec3 vWorld; varying vec3 vN; varying vec3 vK; uniform vec4 uSchool, uScare; uniform vec3 uSpread; ${waterV}
      void main() { vec3 s = instanceMatrix[3].xyz; float ph = instanceMatrix[0].x; float t = uTime * (0.85 + 0.2 * ph);
        float a = uSchool.x + s.x * uSpread.x + 0.05 * sin(t * 0.5 + ph * 40.0), r = uSchool.z + s.z * uSpread.z + 0.3 * sin(t * 0.37 + ph * 17.0), y = uSchool.y + s.y * uSpread.y + 0.22 * sin(t * 0.6 + s.x * 3.0) + 0.7 * uSpread.x * 3.0 * sin(s.x * 2.2 + uTime * 0.2) * 0.9;
        vec3 c = vec3(cos(a) * r, y, -sin(a) * r), f = normalize(vec3(-sin(a), 0.12 * cos(t * 0.6 + s.x * 3.0), -cos(a)));
        vec3 q = c - uScare.xyz; float away = uScare.w * exp(-dot(q, q) * 0.10); q = normalize(q + vec3(0.001, 0.2, 0.0)); c += q * away * (1.6 + ph); f = normalize(mix(f, q, min(1.0, away * 0.9)));
        vec3 u = vec3(0.0, 1.0, 0.0), z = normalize(cross(f, u)); u = cross(z, f);
        float k = uv.x; vec3 p = position * (0.55 + 0.6 * ph) * ${o.size.toFixed(2)}; p.z += sin(uTime * (8.0 + 9.0 * away) * (0.8 + ph * 0.4) - k * 5.0 + ph * 60.0) * 0.09 * ${o.size.toFixed(2)} * k * k;
        vWorld = c + f * p.x + u * p.y + z * p.z; vN = normalize(f * normal.x + u * normal.y + z * normal.z); vK = vec3(position.y / 0.09, uv.x, ph);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vWorld; varying vec3 vN; varying vec3 vK; ${water}
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vWorld); if (dot(n, v) < 0.0) n = -n; vec3 l = dim(vWorld.y) * uRise; vec3 base; float shine = 0.8;
        ${o.paint}
        vec3 h = normalize(v + uAirSun); vec3 c = base * (airColour(vec3(0.0, 1.0, 0.0)) * (0.9 + 0.7 * n.y) + vec3(0.9, 1.0, 0.85) * max(dot(n, uAirSun), 0.0) * l) + vec3(1.0) * pow(max(dot(n, h), 0.0), 30.0) * shine * l;
        gl_FragColor = vec4(throughAir(c, vWorld), 1.0); }`,
  });
  const mesh = new InstancedMesh(geometry, mat, o.count), M = new Matrix4();
  let seed = o.seed;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.35;
  for (let i = 0; i < o.count; i++) {
    M.identity().setPosition(gauss(), gauss(), gauss());
    M.elements[0] = rnd();
    mesh.setMatrixAt(i, M);
  }
  mesh.frustumCulled = false;
  return { mesh, at, spread, scare };
}
