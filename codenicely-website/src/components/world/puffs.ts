/**
 * Clouds with a body: each one is a box the eye looks into, stepped through a small
 * block of billowed noise. Light thins on its way in from the sun, so the side that
 * faces it is bright, the hollows are grey and the edges let the sky through.
 *
 * One draw for all of them. The noise is made once, 32 to a side, and repeats.
 */
import { BoxGeometry, Data3DTexture, InstancedMesh, LinearFilter, type IUniform, RedFormat, RepeatWrapping, ShaderMaterial, UnsignedByteType } from "three";
import { AIR_GLSL } from "./air";
import { seeded } from "./set";

const N = 32;
/** Round lobes packed against one another, in two sizes, repeating on every side. */
const billow = () => {
  const out = new Uint8Array(N * N * N), rnd = seeded(41);
  const layer = (c: number, weight: number, add: Float32Array) => {
    const at = Float32Array.from({ length: c * c * c * 3 }, () => rnd()), size = N / c;
    for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const px = x / size, py = y / size, pz = z / size, cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
      let near = 9;
      for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let h = -1; h < 2; h++) {
        const q = (((cz + k + c) % c) * c * c + ((cy + j + c) % c) * c + ((cx + h + c) % c)) * 3;
        const dx = cx + h + at[q] - px, dy = cy + j + at[q + 1] - py, dz = cz + k + at[q + 2] - pz;
        near = Math.min(near, dx * dx + dy * dy + dz * dz);
      }
      add[i] += weight * (1 - Math.min(1, Math.sqrt(near)));
    }
  };
  const sum = new Float32Array(N * N * N);
  layer(4, 0.68, sum); layer(8, 0.32, sum);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(sum[i] * 255);
  const t = new Data3DTexture(out, N, N, N);
  t.format = RedFormat; t.type = UnsignedByteType; t.minFilter = t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
};

/** `lit` is GLSL for `vec3 cloudSun(vec3 world)`, the light on the side that faces the sun, and `vec3 cloudShade(vec3 world)`, what fills the hollows. */
export function createPuffs(count: number, o: { steps: number; uniforms: Record<string, IUniform>; glsl: string; lit: string }) {
  const map = billow(), geometry = new BoxGeometry(5.4, 2.1, 3.2).translate(0, 0.65, 0);
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...o.uniforms, uBillow: { value: map } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld, vAt, vEye, vSun; varying float vSeed; uniform vec3 uToSun;
      vec3 into(vec3 v) { vec3 a = instanceMatrix[0].xyz, b = instanceMatrix[1].xyz, c = instanceMatrix[2].xyz; return vec3(dot(a, v) / dot(a, a), dot(b, v) / dot(b, b), dot(c, v) / dot(c, c)); }
      void main() {
        vec4 w = instanceMatrix * vec4(position, 1.0);
        vWorld = w.xyz; vAt = position; vEye = into(cameraPosition - instanceMatrix[3].xyz); vSun = into(uToSun); vSeed = fract(float(gl_InstanceID) * 0.618);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      precision highp sampler3D;
      varying vec3 vWorld, vAt, vEye, vSun; varying float vSeed; uniform sampler3D uBillow;
      ${AIR_GLSL} ${o.glsl}
      ${o.lit}
      float body(vec3 p, float fine) {
        vec3 q = p + vec3(vSeed * 17.0, vSeed * 5.0, vSeed * 11.0);
        float heap = 0.55 + 0.75 * texture(uBillow, vec3(q.xz * 0.16, vSeed).xzy).r;
        float d = 1.0 - length(vec3(p.x / 2.45, max(p.y, 0.0) / (1.45 * heap), p.z / 1.4));
        d *= smoothstep(-0.38, -0.02, p.y);
        if (d <= 0.0) return 0.0;
        float n = texture(uBillow, q * 0.30 + vec3(uTime * 0.004, 0.0, 0.0)).r;
        if (fine > 0.5) n = n * 0.72 + 0.28 * texture(uBillow, q * 0.93 - vec3(0.0, uTime * 0.006, 0.0)).r;
        return clamp((d * 1.35 + n - 0.78) * 2.3, 0.0, 1.0);
      }
      void main() {
        vec3 dir = normalize(vAt - vEye), lo = (vec3(-2.7, -0.4, -1.6) - vEye) / dir, hi = (vec3(2.7, 1.7, 1.6) - vEye) / dir, a = min(lo, hi), b = max(lo, hi);
        float near = max(max(a.x, max(a.y, a.z)), 0.0), far = min(b.x, min(b.y, b.z));
        if (far <= near) discard;
        const float STEPS = ${o.steps.toFixed(1)};
        float leap = (far - near) / STEPS, t = near + leap * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + 0.618 * mod(floor(uTime * 60.0), 8.0));
        vec3 sum = vec3(0.0), sun = normalize(vSun); float left = 1.0; vec3 bright = cloudSun(vWorld), hollow = cloudShade(vWorld);
        for (float i = 0.0; i < STEPS; i++) {
          vec3 p = vEye + dir * t; float d = body(p, 1.0);
          if (d > 0.01) {
            float shade = body(p + sun * 0.22, 1.0) * 0.9 + body(p + sun * 0.60, 0.0) * 1.3;
            float keep = exp(-d * d * leap * 5.0);
            sum += left * (1.0 - keep) * mix(hollow * (0.80 + 0.28 * clamp(p.y * 0.7 + 0.2, 0.0, 1.0)), bright, exp(-shade * 1.25));
            left *= keep;
            if (left < 0.03) break;
          }
          t += leap;
        }
        float solid = 1.0 - left;
        if (solid < 0.004) discard;
        gl_FragColor = vec4(throughAir(sum / solid, vWorld), solid);
      }`,
  });
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return { mesh, dispose: () => { mesh.dispose(); geometry.dispose(); material.dispose(); map.dispose(); } };
}
