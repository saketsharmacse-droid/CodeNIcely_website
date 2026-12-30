/**
 * The faces of tall buildings, by lot: masonry with piers and punched windows, a
 * curtain wall of glass between thin mullions, long ribbons of window, or a deep
 * concrete grid. At night people are in on some floors and not on others, so the
 * light comes in runs along a storey instead of in a scatter.
 */
export const FACADE_GLSL = /* glsl */ `
  /** pane: how much of this is glass, the window's own number, the storey's number, how high in the window. */
  vec3 facade(vec2 m, vec2 lot, out vec4 pane, out float glassy) {
    float t = h2(lot + 5.0) * 4.0, tone = h2(lot.yx + 9.0), kind = floor(t);
    vec2 cell = kind < 1.0 ? vec2(2.5, 3.7) : kind < 2.0 ? vec2(1.55, 3.7) : kind < 3.0 ? vec2(6.4, 3.8) : vec2(3.3, 3.6), open = kind < 1.0 ? vec2(0.46, 0.58) : kind < 2.0 ? vec2(0.90, 0.76) : kind < 3.0 ? vec2(0.965, 0.46) : vec2(0.68, 0.64);
    vec2 g = m / cell + vec2(0.5, 0.0), i = floor(g), f = fract(g), w = fwidth(g) + 1e-4, e = open * 0.5 - abs(f - vec2(0.5, 0.52)), in_ = clamp(e / w + 0.5, 0.0, 1.0);
    vec2 away = smoothstep(vec2(0.45), vec2(1.1), w); in_ = mix(in_, open, away);
    pane = vec4(in_.x * in_.y, h2(i + floor(lot)), h2(vec2(i.y, floor(lot.x) + 3.0)), clamp(0.5 - e.y * 0.0 + (f.y - 0.52) / open.y, 0.0, 1.0));
    vec3 wall = kind < 1.0 ? mix(vec3(0.44, 0.36, 0.27), vec3(0.36, 0.20, 0.13), step(0.55, tone)) : kind < 2.0 ? mix(vec3(0.10, 0.12, 0.13), vec3(0.17, 0.12, 0.085), step(0.5, tone)) : kind < 3.0 ? mix(vec3(0.46, 0.43, 0.38), vec3(0.30, 0.31, 0.31), tone) : vec3(0.42, 0.37, 0.31) * (0.8 + 0.4 * tone);
    // Piers stand forward of the storeys between them, and every fourth storey carries a string course.
    float pier = 1.0 - in_.x, course = step(fract(m.y / (cell.y * 4.0)), 0.06) * (1.0 - away.y);
    wall *= (kind < 1.0 ? mix(0.70, 1.0, pier) : 1.0) * (1.0 + 0.16 * course) * (0.86 + 0.18 * n2(m * 0.21 + lot) + 0.08 * n2(m * 1.7));
    // The head of a window throws its shade on the glass; the sill below catches the light.
    float sill = (1.0 - in_.y) * in_.x * step(f.y, 0.52) * smoothstep(0.52 - open.y * 0.5 - 0.10, 0.52 - open.y * 0.5, f.y) * (1.0 - away.y); wall *= 1.0 + 0.25 * sill;
    glassy = kind < 2.0 && kind >= 1.0 ? 1.0 : kind < 1.0 ? 0.35 : 0.6;
    return mix(wall, mix(vec3(0.030, 0.040, 0.050), vec3(0.055, 0.050, 0.045), tone) * mix(1.0, 0.5, smoothstep(0.75, 0.95, pane.w)), pane.x);
  }
  /** What shines out of it: how = the share of storeys at work. */
  vec3 indoors(vec4 pane, vec2 m, vec2 lot, float how) {
    float party = h2(vec2(floor(pane.z * 97.0), floor(m.x / 9.0) + lot.y)), storey = step(1.0 - how, pane.z), on = max(storey * step(0.22, party) * step(0.12, pane.y), step(1.0 - 0.32 * how, pane.y));
    float hue = h1(pane.z * 31.0 + floor(party * 5.0)); vec3 c = hue < 0.55 ? vec3(1.50, 0.86, 0.38) : hue < 0.85 ? vec3(1.22, 0.98, 0.68) : vec3(0.78, 0.95, 1.02);
    float blind = step(0.55, h1(pane.y * 57.0)) * step(h1(pane.y * 23.0) * 0.8, pane.w); // some have the blind half down
    return c * on * pane.x * (0.30 + 0.62 * h1(pane.y * 33.0)) * (0.55 + 0.6 * pane.w) * mix(1.0, 0.55, blind);
  }`;
