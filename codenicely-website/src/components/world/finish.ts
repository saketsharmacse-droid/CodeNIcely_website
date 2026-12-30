/**
 * The finish: how a rendered frame becomes the picture on the page. A few small
 * steps after the scene itself:
 *   1. light in the air, marched through the sun's own shadow map at half size,
 *      so a shaft falls exactly where the canopy lets it through;
 *   2. a soft bloom from what is brighter than white (lamps, arcs, the sun);
 *   3. the shade that gathers where things meet (corners, feet, the underside of a
 *      ledge), worked out from the depth of the picture and dropped where the air
 *      is thick, since haze has no corners;
 *   4. one pass that joins them, puts what is very near or very far a little out of focus, exposes and grades. Right behind the words, and only
 *      there, it holds the picture's brightness to what the letters can be read against.
 */
import {
  Color,
  DepthTexture,
  type DirectionalLight,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  type PerspectiveCamera,
  BufferGeometry,
  Float32BufferAttribute,
  RedFormat,
  RGFormat,
  type Scene,
  ShaderMaterial,
  UnsignedIntType,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
  Matrix4,
} from "three";
import { AIR_GLSL, airUniforms, type Air } from "./air";

export type Look = {
  exposure: number;
  /** Strength and colour of the light in the air (0 switches the march off). */
  shafts: number;
  shaftColour: Color;
  bloom: number;
  saturation: number;
  contrast: number;
  /** Pushed into the shadows and the highlights. */
  shade: Color;
  tint: Color;
  vignette: number;
  /** 0..1.5: how much shade gathers where surfaces meet. */
  corners: number;
  /** The height below which mist lies over everything, so nothing down there throws shade on it. */
  mist: number;
  /** Metres to what the camera is looking at. What is far nearer or far beyond softens; 0 keeps everything sharp. */
  focus: number;
};

export const createLook = (): Look => ({
  exposure: 1,
  shafts: 0,
  shaftColour: new Color(1, 1, 1),
  bloom: 0.3,
  saturation: 1,
  contrast: 1,
  shade: new Color(0, 0, 0),
  tint: new Color(1, 1, 1),
  vignette: 0.2,
  corners: 1,
  mist: -1e4,
  focus: 0,
});

const halton = (i: number, b: number) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b);
  return r;
};

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const MARCH = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDepth; uniform mat4 uUnproject;
#ifdef SHADOW
uniform sampler2DShadow tShadow; uniform mat4 uShadow;
#endif
 uniform float uReach;
MEDIUM
SHAPE
void main() {
  float z = texture2D(tDepth, vUv).r;
  vec4 p = uUnproject * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0); vec3 end = p.xyz / p.w;
  vec3 ray = end - cameraPosition; float len = min(length(ray), uReach); ray = normalize(ray);
  ivec2 c = ivec2(gl_FragCoord.xy) & 3;
  int m = (c.x ^ c.y) * 4 + c.x; m = ((m & 1) << 3) | ((m & 2) << 1) | ((m & 4) >> 1) | ((m & 8) >> 3);
  float j = (float(m) + 0.5) / 16.0, sum = 0.0, step_ = len / float(STEPS);
  for (int i = 0; i < STEPS; i++) {
    vec3 q = cameraPosition + ray * step_ * (float(i) + j);
    float lit = 1.0;
    #ifdef SHADOW
      vec4 s = uShadow * vec4(q, 1.0); s.xyz /= s.w;
      if (all(greaterThan(s.xyz, vec3(0.0))) && all(lessThan(s.xyz, vec3(1.0)))) lit = texture(tShadow, s.xyz);
    #endif
    sum += lit * density(q);
  }
  float g = 0.55 + 1.7 * pow(max(dot(ray, uAirSun), 0.0), 5.0);
  gl_FragColor = vec4(sum * step_ * g, 0.0, 0.0, 1.0);
}`;

/** Shade in the corners (scalable ambient obscurance): eight looks around each point, turned by a small repeating pattern the next pass averages out. */
const CORNERS = /* glsl */ `
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uUnproject, uFlat; uniform vec2 uPx; uniform float uLens, uMist;
MEDIUM
vec3 at(vec2 uv) { vec4 p = uFlat * vec4(vec3(uv, texture2D(tDepth, uv).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main() {
  float z = texture2D(tDepth, vUv).r;
  if (z >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 p = at(vUv);
  vec3 l = p - at(vUv - vec2(uPx.x, 0.0)), r = at(vUv + vec2(uPx.x, 0.0)) - p, d = p - at(vUv - vec2(0.0, uPx.y)), u = at(vUv + vec2(0.0, uPx.y)) - p;
  vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
  float far = -p.z, reach = min(0.12 + 0.045 * far, 1.1 + 0.012 * far), wide = clamp(uLens * reach / far, 6.0 * uPx.y, 0.16);
  ivec2 c = ivec2(gl_FragCoord.xy) & 3; float turn = float((c.x * 5 + c.y * 9 + c.x * c.y * 3) & 15) / 16.0, sum = 0.0;
  for (int i = 0; i < 8; i++) {
    float k = (float(i) + 0.5 + turn * 0.5) / 8.5, a = (float(i) * 2.39996) + turn * 6.2831853;
    vec3 v = at(vUv + vec2(cos(a) * uPx.x / uPx.y, sin(a)) * k * wide) - p; float vv = dot(v, v), vn = dot(v, n) - 0.0022 * far - 0.004;
    float f = max(reach * reach - vv, 0.0); sum += f * f * f * max(vn / (0.0004 + vv), 0.0);
  }
  float open_ = max(0.28, 1.0 - sum * 3.4 / (pow(reach, 5.0) * 8.0));
  vec4 w = uUnproject * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0);
  gl_FragColor = vec4(mix(open_, 1.0, clamp(airAmount(w.xyz / w.w) * 1.25 + 1.0 - smoothstep(uMist, uMist + 5.0, w.y / w.w), 0.0, 1.0)), far, 0.0, 1.0);
}`;
const EVEN = /* glsl */ `
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uPx;
void main() {
  vec2 m = texture2D(tMap, vUv).rg; float s = 0.0, n = 0.0;
  for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) { vec2 q = texture2D(tMap, vUv + (vec2(x, y) - 1.5) * uPx).rg; float w = exp(-abs(q.g - m.g) / (0.02 * m.g + 0.02)); s += q.r * w; n += w; }
  gl_FragColor = vec4(n > 0.0 ? s / n : m.r, m.g, 0.0, 1.0);
}`;

/**
 * Anti-aliasing and upscaling in one. The scene is drawn a little smaller than the
 * page with its pixels nudged by a different fraction every frame; this gathers
 * those samples, following the camera, into one full-size picture. Multisampling
 * the same scene cost four times as much and still left the needles rough.
 */
const GATHER = /* glsl */ `
varying vec2 vUv; uniform sampler2D tNow, tPast, tDepth; uniform mat4 uBack; uniform vec2 uJitter, uSmall, uFull; uniform float uFresh;
#ifdef CORNERS
uniform sampler2D tCorners; uniform float uCorners;
#endif
vec3 squash(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 open_(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 1e-3); }
vec3 past(vec2 uv) { // Catmull-Rom in five reads, so the picture doesn't soften as it is carried over
  vec2 p = uv * uFull, c = floor(p - 0.5) + 0.5, f = p - c, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w = w1 + w2, a = (c - 1.0) / uFull, b = (c + w2 / w) / uFull, d = (c + 2.0) / uFull;
  vec4 s = vec4(texture2D(tPast, vec2(b.x, a.y)).rgb, 1.0) * (w.x * w0.y) + vec4(texture2D(tPast, vec2(a.x, b.y)).rgb, 1.0) * (w0.x * w.y) + vec4(texture2D(tPast, b).rgb, 1.0) * (w.x * w.y)
    + vec4(texture2D(tPast, vec2(d.x, b.y)).rgb, 1.0) * (w3.x * w.y) + vec4(texture2D(tPast, vec2(b.x, d.y)).rgb, 1.0) * (w.x * w3.y);
  return max(s.rgb / s.a, 0.0);
}
void main() {
  vec2 at = vUv + uJitter; vec3 now = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0); float z = 1.0, n = 0.0; vec2 px = at / uSmall, mid = (floor(px) + 0.5) * uSmall;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 q = mid + vec2(x, y) * uSmall; vec3 c = squash(max(texture2D(tNow, q).rgb, 0.0)); vec2 d = (q - at) / uSmall; float w = exp(-2.2 * dot(d, d));
    now += c * w; n += w; m1 += c; m2 += c * c; z = min(z, texture2D(tDepth, q).r);
  }
  #ifdef CORNERS
    // Lamps and sunlit edges keep their brightness: light fills its own corners.
    { vec3 c = now / n; float lit = smoothstep(0.35, 0.72, max(c.r, max(c.g, c.b))), k = mix(1.0, texture2D(tCorners, at).r, uCorners * (1.0 - 0.75 * lit)); now *= k; m1 *= k; m2 *= k * k; }
  #endif
  now /= n; m1 /= 9.0; vec3 sd = sqrt(max(m2 / 9.0 - m1 * m1, 0.0));
  vec4 b = uBack * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0); vec2 was = b.xy / b.w * 0.5 + 0.5;
  float gone = any(lessThan(was, vec2(0.0))) || any(greaterThan(was, vec2(1.0))) ? 1.0 : 0.0;
  vec3 old = clamp(squash(past(was)), m1 - sd * 1.25, m1 + sd * 1.25);
  float move = length((was - vUv) * uFull);
  gl_FragColor = vec4(open_(mix(old, now, max(max(uFresh, gone), mix(0.075, 0.2, clamp(move / 24.0, 0.0, 1.0))))), 1.0);
}`;

const BRIGHT = /* glsl */ `
varying vec2 vUv; uniform sampler2D tScene; uniform vec2 uTexel; uniform float uKnee;
void main() {
  vec3 c = vec3(0.0); float n = 0.0;
  for (int x = -1; x <= 1; x += 2) for (int y = -1; y <= 1; y += 2) {
    vec3 s = min(texture2D(tScene, vUv + vec2(x, y) * uTexel).rgb, vec3(24.0));
    float l = max(s.r, max(s.g, s.b)), w = 1.0 / (1.0 + l); c += s * max(l - uKnee, 0.0) / max(l, 1e-3) * w; n += w;
  }
  gl_FragColor = vec4(c / n, 1.0);
}`;

const BLUR = /* glsl */ `
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uDir;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb * 0.1964;
  c += (texture2D(tMap, vUv + uDir * 1.411).rgb + texture2D(tMap, vUv - uDir * 1.411).rgb) * 0.2969;
  c += (texture2D(tMap, vUv + uDir * 3.294).rgb + texture2D(tMap, vUv - uDir * 3.294).rgb) * 0.0945;
  c += (texture2D(tMap, vUv + uDir * 5.176).rgb + texture2D(tMap, vUv - uDir * 5.176).rgb) * 0.0104;
  gl_FragColor = vec4(c, 1.0);
}`;

const JOIN = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tScene, tShafts, tBloomA, tBloomB; uniform vec2 uHalf; uniform float uAspect, uTime;
uniform float uExposure, uShafts, uBloom, uSaturation, uContrast, uVignette; uniform vec3 uShaftColour, uShade, uTint; uniform sampler2D tWords;
#ifdef LENS
uniform sampler2D tDepth; uniform vec2 uRange; uniform float uFocus;
#endif
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 film(vec3 x) { // ACES (Hill), as three.js has it
  x = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * x;
  x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
  return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * x, 0.0, 1.0);
}
void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  vec2 words = texture2D(tWords, vUv).rg;
  // Behind small print the picture goes a touch out of focus, as a lens would leave it: everything is still there, its finest edges don't cross the letters.
  float near = max(words.r, words.g), wide = SOFT * near;
  #ifdef LENS
    // Things much nearer than what is looked at, or far behind it, soften. The sky stays as it is: it has nothing to be out of focus with.
    float z = texture2D(tDepth, vUv).r;
    if (uFocus > 0.0 && z < 0.99999) { float d = uRange.x * uRange.y / (uRange.y - z * (uRange.y - uRange.x)) / uFocus; float out_ = max(0.6 * smoothstep(0.38, 0.06, d), 0.4 * smoothstep(3.5, 14.0, d)); if (out_ * 0.0062 > wide) { wide = out_ * 0.0062; near = max(near, out_); } }
  #endif
  if (near > 0.02) {
    vec3 sum = min(c, vec3(8.0)); vec2 r = vec2(1.0 / uAspect, 1.0) * wide;
    for (int i = 1; i < 14; i++) { float a = float(i) * 2.39996; sum += min(texture2D(tScene, vUv + vec2(cos(a), sin(a)) * r * sqrt(float(i) / 13.0)).rgb, vec3(8.0)); }
    c = mix(c, sum / 14.0, smoothstep(0.02, 0.2, near));
  }
  #ifdef SHAFTS
    float s = 0.0; for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) s += texture2D(tShafts, vUv + (vec2(x, y) - 1.5) * uHalf).r;
    c += uShaftColour * s / 16.0 * uShafts * (1.0 - words.r * 0.6);
  #endif
  #ifdef BLOOM
    c += (texture2D(tBloomA, vUv).rgb * 0.6 + texture2D(tBloomB, vUv).rgb * 0.4) * uBloom * (1.0 - words.r * 0.6);
  #endif
  c = film(c * uExposure / 0.6);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSaturation);
  c = mix(c, c * c * (3.0 - 2.0 * c), uContrast);
  c = c * uTint + uShade * (1.0 - l) * (1.0 - l);
  vec2 q = vUv - 0.5; c *= 1.0 - uVignette * smoothstep(0.25, 0.95, length(q * vec2(min(uAspect, 1.6), 1.15)));
  // Behind pale letters nothing gets brighter than they can bear, behind dark ones nothing darker.
  // What is already quiet hardly changes, so the scene stays whole behind the text.
  l = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-3, 0.999);
  c *= mix(1.0, LOW * (1.0 - exp(-l / LOW)) / l, words.r);
  c = 1.0 - (1.0 - c) * mix(1.0, HIGH * (1.0 - exp(-(1.0 - l) / HIGH)) / (1.0 - l), words.g);
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

/** Drawn very small: how much each part of the picture has to give way, to pale letters (r) and to dark ones (g). */
const WORDS = 18;
const SPOTS = /* glsl */ `
varying vec2 vUv; uniform vec4 uBox[${WORDS}]; uniform vec2 uNeed[${WORDS}]; uniform float uAspect; uniform int uCount;
void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y), most = vec2(0.0);
  for (int i = 0; i < ${WORDS}; i++) { if (i >= uCount) break;
    vec2 q = max(abs(p - uBox[i].xy) - uBox[i].zw, 0.0); float s = 1.0 - smoothstep(0.0, 0.34, length(q)); s *= s;
    most = max(most, uNeed[i] * s); }
  gl_FragColor = vec4(most, 0.0, 1.0);
}`;

export type FinishOptions = {
  /** Steps of the light march; 0 leaves it out. */
  steps: number;
  reach: number;
  bloom: boolean;
  /** Drawn size as a share of the page's pixels. */
  detail: number;
  /** GLSL `float density(vec3 p)`: how much there is in the air to catch the light. */
  density?: string;
  light?: DirectionalLight;
  knee?: number;
  /** Contact shade and depth of field; both need the stronger tier. */
  fine?: boolean;
};

export function createFinish(renderer: WebGLRenderer, air: Air, look: Look, o: FinishOptions) {
  const depth = new DepthTexture(4, 4, UnsignedIntType);
  depth.minFilter = depth.magFilter = NearestFilter;
  const main = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 0, depthTexture: depth });
  const half = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const shafts = o.steps && (o.light || o.density) ? new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RedFormat, depthBuffer: false }) : null;
  const plain = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RGFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const corner = o.fine ? plain() : null, even = o.fine ? plain() : null;
  let keep = half(), prev = half();
  const a1 = half(), a2 = half(), b1 = half(), b2 = half();

  const tri = new BufferGeometry();
  tri.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(tri);
  quad.frustumCulled = false;
  const pass = (frag: string, uniforms: Record<string, { value: unknown }>, defines: Record<string, unknown> = {}) =>
    new ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false });

  const unproject = new Matrix4();
  const march = shafts
    ? pass(
        MARCH.replace("MEDIUM", air.glsl ?? AIR_GLSL).replace("SHAPE", o.density ?? "float density(vec3 p) { return 1.0; }"),
        { ...airUniforms(air), tDepth: { value: depth }, ...(o.light ? { tShadow: { value: null }, uShadow: { value: o.light.shadow.matrix } } : {}), uUnproject: { value: unproject }, uReach: { value: o.reach } },
        { STEPS: o.steps, ...(o.light ? { SHADOW: 1 } : {}) },
      )
    : null;
  const gather = pass(GATHER, {
    tNow: { value: main.texture }, tPast: { value: null }, tDepth: { value: depth }, uBack: { value: new Matrix4() },
    uJitter: { value: new Vector2() }, uSmall: { value: new Vector2() }, uFull: { value: new Vector2() }, uFresh: { value: 1 },
    ...(even ? { tCorners: { value: even.texture }, uCorners: { value: 1 } } : {}),
  }, even ? { CORNERS: 1 } : {});
  const px = new Vector2(), flat = new Matrix4();
  const corners = corner ? pass(CORNERS.replace("MEDIUM", air.glsl ?? AIR_GLSL), { ...airUniforms(air), tDepth: { value: depth }, uUnproject: { value: unproject }, uFlat: { value: flat }, uPx: { value: px }, uLens: { value: 1 }, uMist: { value: -1e4 } }) : null;
  const evened = corner ? pass(EVEN, { tMap: { value: corner.texture }, uPx: { value: px } }) : null;
  const last = new Matrix4(), view = new Matrix4(), inverse = new Matrix4();
  let tick = 0, fresh = true;
  const bright = pass(BRIGHT, { tScene: { value: null as unknown }, uTexel: { value: new Vector2() }, uKnee: { value: o.knee ?? 1.1 } });
  const blur = pass(BLUR, { tMap: { value: null }, uDir: { value: new Vector2() } });
  const small = new WebGLRenderTarget(128, 80, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  const u = {
    tScene: { value: null as unknown }, tShafts: { value: shafts?.texture ?? null }, tBloomA: { value: a1.texture }, tBloomB: { value: b1.texture },
    tWords: { value: small.texture }, uHalf: { value: new Vector2() }, uAspect: { value: 1 }, uTime: air.time,
    uExposure: { value: 1 }, uShafts: { value: 0 }, uBloom: { value: 0 }, uSaturation: { value: 1 }, uContrast: { value: 0 }, uVignette: { value: 0 },
    uShaftColour: { value: look.shaftColour }, uShade: { value: new Vector3() }, uTint: { value: new Vector3(1, 1, 1) },
    ...(o.fine ? { tDepth: { value: depth }, uRange: { value: new Vector2(0.1, 900) }, uFocus: { value: 0 } } : {}),
  } as Record<string, { value: unknown }> & { tScene: { value: unknown }; uAspect: { value: number }; uHalf: { value: Vector2 }; uShade: { value: Vector3 }; uTint: { value: Vector3 } };
  const spots = pass(SPOTS, { uBox: { value: Array.from({ length: WORDS }, () => new Vector4()) }, uNeed: { value: Array.from({ length: WORDS }, () => new Vector2()) }, uCount: { value: 0 }, uAspect: u.uAspect });
  const join = pass(JOIN, u, { LOW: "0.28", HIGH: "0.55", SOFT: "0.0055", ...(o.fine ? { LENS: 1 } : {}), ...(shafts ? { SHAFTS: 1 } : {}), ...(o.bloom ? { BLOOM: 1 } : {}) });

  const draw = (m: ShaderMaterial, to: WebGLRenderTarget | null) => {
    quad.material = m;
    renderer.setRenderTarget(to);
    renderer.render(quad, cam);
  };
  const soften = (from: WebGLRenderTarget, via: WebGLRenderTarget, spread: number) => {
    const w = from.width, h = from.height;
    blur.uniforms.tMap.value = from.texture;
    (blur.uniforms.uDir.value as Vector2).set(spread / w, 0);
    draw(blur, via);
    blur.uniforms.tMap.value = via.texture;
    (blur.uniforms.uDir.value as Vector2).set(0, spread / h);
    draw(blur, from);
  };
  const srgb = (c: Color, v: Vector3) => {
    const s = c.clone().convertLinearToSRGB();
    v.set(s.r, s.g, s.b);
  };

  return {
    target: main,
    /** Starts building the shaders of every pass, so that the first picture does not wait for them. */
    warm() {
      for (const m of [march, gather, corners, evened, bright, blur, spots, join]) {
        if (!m) continue;
        quad.material = m;
        renderer.setRenderTarget(m === join ? null : main);
        renderer.compile(quad, cam);
      }
    },
    /** Tells the picture where words stand: each box in shares of the screen from its top left, and how much it needs. */
    words(list: { x0: number; y0: number; x1: number; y1: number; pale: boolean; need: number }[]) {
      const box = spots.uniforms.uBox.value as Vector4[], need = spots.uniforms.uNeed.value as Vector2[], a = u.uAspect.value, n = Math.min(WORDS, list.length);
      for (let i = 0; i < n; i++) {
        const q = list[i];
        box[i].set(((q.x0 + q.x1) / 2) * a, 1 - (q.y0 + q.y1) / 2, ((q.x1 - q.x0) / 2) * a, (q.y1 - q.y0) / 2);
        need[i].set(q.pale ? q.need : 0, q.pale ? 0 : q.need);
      }
      spots.uniforms.uCount.value = n;
    },
    resize(w: number, h: number) {
      const sw = Math.round(w * o.detail), sh = Math.round(h * o.detail);
      main.setSize(sw, sh);
      keep.setSize(w, h);
      prev.setSize(w, h);
      gather.uniforms.uSmall.value.set(1 / sw, 1 / sh);
      gather.uniforms.uFull.value.set(w, h);
      fresh = true;
      shafts?.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
      corner?.setSize(Math.ceil(sw / 2), Math.ceil(sh / 2));
      even?.setSize(Math.ceil(sw / 2), Math.ceil(sh / 2));
      px.set(2 / sw, 2 / sh);
      a1.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      a2.setSize(a1.width, a1.height);
      b1.setSize(Math.ceil(w / 12), Math.ceil(h / 12));
      b2.setSize(b1.width, b1.height);
      (bright.uniforms.uTexel.value as Vector2).set(1 / w, 1 / h);
      u.uHalf.value.set(2 / w, 2 / h);
      u.uAspect.value = w / h;
    },
    render(scene: Scene, camera: PerspectiveCamera) {
      // Nudge the picture by part of a pixel, draw it, and put the camera back.
      tick = (tick % 16) + 1;
      const jx = halton(tick, 2) - 0.5, jy = halton(tick, 3) - 0.5, P = camera.projectionMatrix.elements;
      const p8 = P[8], p9 = P[9];
      P[8] -= (2 * jx) / main.width;
      P[9] -= (2 * jy) / main.height;
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      P[8] = p8;
      P[9] = p9;
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      unproject.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
      cam.position.copy(camera.position);
      cam.updateMatrixWorld();
      if (corners && evened && corner && even) {
        gather.uniforms.uCorners.value = look.corners;
        if (look.corners > 0.01) {
          flat.copy(camera.projectionMatrixInverse);
          corners.uniforms.uMist.value = look.mist;
          corners.uniforms.uLens.value = 0.5 * camera.projectionMatrix.elements[5];
          draw(corners, corner);
          draw(evened, even);
        }
      }
      if (o.fine) { (u.uRange.value as Vector2).set(camera.near, camera.far); u.uFocus.value = look.focus; }
      gather.uniforms.uBack.value.multiplyMatrices(last, inverse.copy(view).invert());
      gather.uniforms.uJitter.value.set(jx / main.width, jy / main.height);
      gather.uniforms.uFresh.value = fresh ? 1 : 0;
      gather.uniforms.tPast.value = prev.texture;
      draw(gather, keep);
      last.copy(view);
      fresh = false;
      bright.uniforms.tScene.value = u.tScene.value = keep.texture;
      [keep, prev] = [prev, keep];
      if (march && shafts && look.shafts > 0.001) {
        if (o.light) march.uniforms.tShadow.value = o.light.shadow.map?.depthTexture ?? null;
        // The march needs the scene camera's position, not the quad's: `cam` was put there above.
        if (!o.light || march.uniforms.tShadow.value) draw(march, shafts);
      }
      if (o.bloom && look.bloom > 0.001) {
        draw(bright, a1);
        soften(a1, a2, 1);
        blur.uniforms.tMap.value = a1.texture;
        (blur.uniforms.uDir.value as Vector2).set(0, 0);
        draw(blur, b1);
        soften(b1, b2, 1.4);
      }
      u.uExposure.value = look.exposure;
      u.uShafts.value = look.shafts;
      u.uBloom.value = look.bloom;
      u.uSaturation.value = look.saturation;
      u.uContrast.value = look.contrast;
      u.uVignette.value = look.vignette;
      srgb(look.shade, u.uShade.value);
      srgb(look.tint, u.uTint.value);
      draw(spots, small);
      draw(join, null);
    },
    dispose() {
      for (const t of [main, keep, prev, shafts, a1, a2, b1, b2, small, corner, even]) t?.dispose();
      depth.dispose();
      for (const m of [march, gather, bright, blur, spots, join, corners, evened]) m?.dispose();
      tri.dispose();
    },
  };
}
export type Finish = ReturnType<typeof createFinish>;
