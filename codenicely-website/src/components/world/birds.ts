/**
 * Small birds. They sit until something gives them a reason to go, then fly a
 * bowed line to the next perch and settle. A world owns the reasons; this owns
 * the flying. One instanced mesh; wings beat in the vertex shader.
 */
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { type Air, inAir } from "./air";

const RINGS: [number, number, number, number][] = [
  // along, height, half width, half height
  [0.5, 0.1, 0.002, 0.002], [0.4, 0.105, 0.035, 0.035], [0.3, 0.11, 0.085, 0.085], [0.18, 0.06, 0.09, 0.09], [0.02, 0.0, 0.135, 0.13], [-0.18, -0.02, 0.1, 0.095], [-0.32, 0.0, 0.04, 0.03], [-0.58, 0.01, 0.075, 0.006],
];

function shape() {
  const pos: number[] = [], wing: number[] = [], idx: number[] = [], N = 8;
  RINGS.forEach(([x, y, w, h]) => {
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2;
      pos.push(x, y + Math.sin(a) * h, Math.cos(a) * w);
      wing.push(0);
    }
  });
  for (let r = 0; r < RINGS.length - 1; r++) for (let k = 0; k < N; k++) {
    const a = r * N + k, b = r * N + ((k + 1) % N);
    idx.push(a, b, a + N, b, b + N, a + N);
  }
  for (const s of [1, -1]) {
    const o = pos.length / 3;
    for (const [z, front, back] of [[0.08, 0.17, -0.16], [0.36, 0.2, -0.13], [0.66, 0.1, -0.1], [0.92, -0.1, -0.16]]) {
      pos.push(front, 0.05, z * s, back, 0.05, z * s);
      wing.push(z * s, z * s);
    }
    for (let i = 0; i < 3; i++) idx.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("wing", new Float32BufferAttribute(wing, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export type Bird = { at: Vector3; flying: boolean; go: (to: Vector3, o?: { delay?: number; speed?: number; bow?: number }) => void; put: (at: Vector3, face?: number) => void; look: number; shown: boolean };

export function createBirds(air: Air, o: { count: number; size: number; back: number; breast: number; light?: string; frag?: string; uniforms?: Record<string, { value: unknown }> }) {
  const geometry = shape(), beat = new InstancedBufferAttribute(new Float32Array(o.count * 2), 2);
  geometry.setAttribute("beat", beat);
  const material = inAir(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0, side: DoubleSide }), air, {
    key: `bird${o.light ? "l" : ""}`,
    vert: "attribute float wing; attribute vec2 beat; varying float vBelly;\n",
    // Open, the wing hinges at the shoulder and its tip trails; closed, it lies along the back.
    move: /* glsl */ `vBelly = position.y; { float s = sign(wing), z = abs(wing); if (z > 0.0) { float a = sin(beat.x) * 0.95 * beat.y, tip = sin(beat.x - 0.9) * 0.6 * beat.y * smoothstep(0.3, 0.9, z);
      vec3 open_ = vec3(transformed.x, 0.05 + sin(a) * z + tip * (z - 0.3), s * cos(a) * z); vec3 shut = vec3(transformed.x * 0.55 - z * 0.42, 0.075 - z * 0.05, s * (0.10 + 0.03 * z));
      transformed = mix(shut, open_, smoothstep(0.0, 0.35, beat.y)); vBelly = 0.1; } }`,
    frag: `varying float vBelly; uniform vec3 uBack, uBreast;\n${o.frag ?? ""}`,
    colour: "diffuseColor.rgb = mix(uBreast, uBack, smoothstep(-0.05, 0.05, vBelly));\n",
    light: o.light,
    uniforms: { uBack: { value: new Color(o.back) }, uBreast: { value: new Color(o.breast) }, ...o.uniforms },
  });
  const mesh = new InstancedMesh(geometry, material, o.count);
  mesh.frustumCulled = false;
  const M = new Matrix4(), Q = new Quaternion(), S = new Vector3(), dir = new Vector3(), ahead = new Vector3(), E = new Quaternion(), UP = new Vector3(0, 1, 0), SIDE = new Vector3(0, 0, 1);
  const inner = Array.from({ length: o.count }, (_, i) => ({ from: new Vector3(), to: new Vector3(), t: 1, wait: 0, time: 1, bow: 0.6, phase: i * 1.7, open: 0, yaw: i * 2.1, next: i * 0.6 }));
  const birds: Bird[] = inner.map((q) => {
    const b: Bird = {
      at: new Vector3(), flying: false, look: 0, shown: true,
      put(at, face = 0) {
        b.at.copy(at);
        b.look = q.yaw = face;
        q.t = 1;
        b.flying = false;
      },
      go(to, p = {}) {
        q.from.copy(b.at);
        q.to.copy(to);
        q.t = 0;
        q.wait = p.delay ?? 0;
        q.time = Math.max(0.6, q.from.distanceTo(to) / (p.speed ?? 5));
        q.bow = p.bow ?? 0.12 * q.from.distanceTo(to);
        b.flying = true;
      },
    };
    return b;
  });
  const along = (q: (typeof inner)[number], t: number, v: Vector3) => {
    const e = t * t * (3 - 2 * t);
    return v.copy(q.from).lerp(q.to, e).setY(q.from.y + (q.to.y - q.from.y) * e + Math.sin(e * Math.PI) * q.bow);
  };
  return {
    mesh,
    birds,
    update(dt: number, time: number) {
      birds.forEach((b, i) => {
        const q = inner[i];
        let pitch = 0;
        if (b.flying) {
          q.wait -= dt;
          if (q.wait <= 0) {
            q.t = Math.min(1, q.t + dt / q.time);
            along(q, q.t, b.at);
            along(q, Math.min(1, q.t + 0.03), ahead);
            dir.subVectors(ahead, b.at);
            if (dir.lengthSq() > 1e-7) {
              dir.normalize();
              q.yaw = Math.atan2(-dir.z, dir.x);
              pitch = Math.asin(dir.y) * 0.8;
            }
            q.open += ((q.t < 0.96 ? 1 : 0) - q.open) * Math.min(1, dt * 12);
            // They glide a moment now and then.
            q.phase += dt * 30 * (Math.sin(q.t * 9 + i) > 0.55 ? 0.15 : 1);
            if (q.t >= 1) b.flying = false;
          }
        } else {
          q.open *= Math.max(0, 1 - dt * 9);
          // A quick look one way or the other.
          if (time > q.next) {
            q.next = time + 0.8 + ((Math.sin(time * 91 + i) + 1) * 1.6);
            q.yaw = b.look + Math.sin(time * 57 + i * 3) * 0.9;
          }
        }
        E.setFromAxisAngle(UP, q.yaw).multiply(Q.setFromAxisAngle(SIDE, pitch + (b.flying ? 0 : 0.42)));
        M.compose(b.at, E, S.setScalar(b.shown ? o.size : 0));
        mesh.setMatrixAt(i, M);
        beat.setXY(i, q.phase, q.open);
      });
      mesh.instanceMatrix.needsUpdate = beat.needsUpdate = true;
    },
  };
}
