/**
 * A physical sky: sunlight scattered once by air (Rayleigh) and by haze (Mie),
 * dimmed by the length of atmosphere it crosses. The colours of a low sun, the
 * bright horizon and the blue overhead all follow from where the sun is; a world
 * chooses only the sun, the haze and the exposure.
 */
export const SKY_GLSL = /* glsl */ `
float airMass(float y) { float c = clamp(y, 0.0, 1.0); return 1.0 / (c + 0.15 * pow(93.885 - degrees(acos(c)), -1.253)); }
/** haze: 1 is a clear mountain morning, 10 a dusty yard. */
vec3 physicalSky(vec3 dir, vec3 sun, float haze) {
  const vec3 AIR = vec3(5.8e-6, 13.6e-6, 30.3e-6) * 8400.0;
  vec3 dust = vec3(4.0e-6 * haze) * vec3(1.0, 1.04, 1.1) * 1250.0, all = AIR + dust;
  float c = dot(dir, sun), g = 0.78;
  float rayleigh = 0.0597 * (1.0 + c * c), mie = 0.0796 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
  vec3 thin = exp(-all * airMass(dir.y)), low = exp(-all * airMass(sun.y));
  // Light that has bounced about reaches the far side of the sky less reddened.
  vec3 lit = mix(low, sqrt(low), 0.45);
  return 20.0 * (lit * (AIR * rayleigh + dust * mie) / all * (1.0 - thin) + low * thin * smoothstep(0.99985, 0.99997, c) * 60.0);
}
/** The sun's own colour once it has come through the air. */
vec3 sunlight(vec3 sun, float haze) { return exp(-(vec3(0.0487, 0.1142, 0.2545) + haze * 0.005) * airMass(sun.y)); }
`;
