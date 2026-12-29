/**
 * The air every world shares: one height fog that thickens towards the ground,
 * takes the colour of the light when you look towards it, and is worked out in
 * the material itself (never from the depth buffer), so the edges of leaves and
 * wires stay clean. A world tunes it; each material opts in with `inAir`.
 */
import { Color, type Material, Vector3, Vector4, type WebGLProgramParametersWithUniforms } from "three";

export type Air = {
  time: { value: number };
  /** x: density, y: how fast it thins with height, z: ground level, w: clear distance */
  body: { value: Vector4 };
  colour: { value: Color };
  /** Colour when looking into the light. */
  glow: { value: Color };
  /** Unit vector towards the light. */
  sun: { value: Vector3 };
  /** How tightly the glow gathers round the light. */
  focus: { value: number };
  /** A bank of mist (or dark water) lying behind the words, in the scene's own depth: how much left, right, below, everywhere. */
  bank: { value: Vector4 };
  /** Where it begins and is complete, in metres from the eye; then the drawn size in pixels (set by the finish). */
  bankAt: { value: Vector4 };
  bankColour: { value: Color };
  /** A world with its own medium (water) replaces the GLSL; `throughAir`, `airColour` and `uAirSun` must exist. */
  glsl?: string;
  extra?: Record<string, { value: unknown }>;
};

export const createAir = (): Air => ({
  time: { value: 0 },
  body: { value: new Vector4(0.02, 0.1, 0, 0) },
  colour: { value: new Color(1, 1, 1) },
  glow: { value: new Color(1, 1, 1) },
  sun: { value: new Vector3(0, 1, 0) },
  focus: { value: 5 },
  bank: { value: new Vector4(0, 0, 0, 0) },
  bankAt: { value: new Vector4(4, 9, 1, 1) },
  bankColour: { value: new Color(1, 1, 1) },
});

/** `banked(colour, metres)`: anything far enough behind the words sinks into the bank; what is nearer stands in front of it. */
export const BANK_GLSL = /* glsl */ `
uniform vec4 uBank, uBankAt; uniform vec3 uBankColour;
vec3 banked(vec3 c, float d) {
  vec2 q = gl_FragCoord.xy / uBankAt.zw; float r = 0.045 * sin(q.y * 7.0 + uTime * 0.11) + 0.03 * sin(q.y * 17.0 - uTime * 0.07 + q.x * 5.0), s = 0.05 * sin(q.x * 6.0 + uTime * 0.09) + 0.03 * sin(q.x * 15.0 - uTime * 0.06);
  float k = max(max((1.0 - smoothstep(0.30, 0.74, q.x + r)) * uBank.x, smoothstep(0.26, 0.70, q.x + r) * uBank.y), max((1.0 - smoothstep(0.40, 0.80, q.y + s)) * uBank.z, uBank.w));
  return mix(c, uBankColour, k * smoothstep(uBankAt.x, uBankAt.y, d));
}
`;

export const AIR_GLSL = /* glsl */ `
uniform vec4 uAirBody; uniform vec3 uAirColour; uniform vec3 uAirGlow; uniform vec3 uAirSun; uniform float uAirFocus; uniform float uTime;
${BANK_GLSL}
vec3 airColour(vec3 dir) { return mix(uAirColour, uAirGlow, pow(max(dot(dir, uAirSun), 0.0), uAirFocus)); }
float airAmount(vec3 wp) {
  vec3 v = wp - cameraPosition; float d = max(length(v), 1e-3); float f = v.y / d * uAirBody.y;
  float path = max(d - uAirBody.w, 0.0);
  float lift = exp(-max(cameraPosition.y - uAirBody.z, -4.0) * uAirBody.y);
  float od = uAirBody.x * (lift * (abs(f) < 1e-4 ? path : (1.0 - exp(-clamp(f * path, -8.0, 30.0))) / f) + 0.18 * path);
  return 1.0 - exp(-max(od, 0.0));
}
vec3 throughAir(vec3 c, vec3 wp) { return banked(mix(c, airColour(normalize(wp - cameraPosition)), airAmount(wp)), length(wp - cameraPosition)); }
`;

export function airUniforms(air: Air) {
  return { uAirBody: air.body, uAirColour: air.colour, uAirGlow: air.glow, uAirSun: air.sun, uAirFocus: air.focus, uTime: air.time, uBank: air.bank, uBankAt: air.bankAt, uBankColour: air.bankColour, ...air.extra };
}

export type Patch = {
  /** Extra declarations for each stage. */
  vert?: string;
  frag?: string;
  /** Runs after `begin_vertex`; may change `transformed` (object space). */
  move?: string;
  /** Runs after the map lookup; may change `diffuseColor`. */
  colour?: string;
  /** Runs after the normal is final; may change `normal`. */
  normal?: string;
  /** Runs once the lights are summed; may change `reflectedLight` and `totalEmissiveRadiance`. */
  light?: string;
  uniforms?: Record<string, { value: unknown }>;
  key: string;
};

/** Puts a stock three.js material in the world's air, with optional extra shader steps. */
export function inAir<M extends Material>(material: M, air: Air, patch?: Patch): M {
  material.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, airUniforms(air), patch?.uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;\nuniform float uTime;\n${patch?.vert ?? ""}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          mat4 toWorld = modelMatrix * instanceMatrix;
        #else
          mat4 toWorld = modelMatrix;
        #endif
        ${patch?.move ?? ""}
        vWorld = (toWorld * vec4(transformed, 1.0)).xyz;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;\n${air.glsl ?? AIR_GLSL}\n${patch?.frag ?? ""}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${patch?.colour ?? ""}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${patch?.normal ?? ""}`)
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>\n${patch?.light ?? ""}`)
      .replace("#include <fog_fragment>", "gl_FragColor.rgb = throughAir(gl_FragColor.rgb, vWorld);");
  };
  material.customProgramCacheKey = () => `air:${patch?.key ?? ""}`;
  return material;
}
