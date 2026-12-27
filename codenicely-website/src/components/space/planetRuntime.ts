/**
 * The Our Space opening: one planet in black space and a restrained field of
 * stars. Scrolling through the opening moves the camera from a distant view
 * to just above the planet's sunlit limb, so the planet ends as a horizon
 * across the bottom of the screen and the page continues below it.
 *
 * The planet is Jupiter, from Solar System Scope's NASA-derived map (CC BY
 * 4.0). Its bands drift at different speeds by latitude, as Jupiter's do,
 * with a little flowing turbulence and fine band detail added in the shader
 * so the surface holds up close. Native scroll is the only input; the camera
 * follows it through a damped spring and never takes it over.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  ACESFilmicToneMapping,
  LinearMipmapLinearFilter,
} from "three";
import type { Texture } from "three";
import { releaseContext } from "@/lib/webgl";

export type PlanetHandle = { dispose: () => void; setActive: (on: boolean) => void };

type Options = {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  tier: 1 | 2;
  /** 0 = distant view, 1 = at the horizon. */
  progress: () => number;
  onReady: () => void;
};

const R = 10;
const DEG = Math.PI / 180;
/** Where the camera starts and ends, as directions from the planet's centre. */
const START_DIR = new Vector3(-0.42, 0.2, 1).normalize();
const END_DIR = new Vector3(0.22, 0.12, 1).normalize();
const SUN = new Vector3().addScaledVector(END_DIR, 0.55).add(new Vector3(0.45, 0.62, 0)).normalize();

const NOISE = /* glsl */ `
  float hash(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float vnoise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int k = 0; k < OCTAVES; k++){ s += a*vnoise(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }
`;

function planetMaterial(map: Texture, tier: 1 | 2) {
  return new ShaderMaterial({
    defines: { OCTAVES: tier === 2 ? 4 : 2 },
    uniforms: { map: { value: map }, time: { value: 0 }, sun: { value: SUN }, haze: { value: new Color(0xe0b98f) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 w = modelMatrix*vec4(position,1.0);
        vN = normalize(mat3(modelMatrix)*normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float time; uniform vec3 sun; uniform vec3 haze;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      ${NOISE}
      void main(){
        float lat = (vUv.y - 0.5) * 3.14159;
        // Zonal winds: each latitude band drifts at its own speed.
        float drift = time * (0.0022 + 0.0016*sin(lat*11.0) + 0.0009*cos(lat*27.0));
        vec2 uv = vec2(vUv.x + drift, vUv.y);
        float n = fbm(vec3(uv.x*28.0, uv.y*14.0, time*0.015));
        uv += vec2(0.0055, 0.0028) * (n - 0.5);
        vec3 col = texture2D(map, uv).rgb;
        // Fine streaks along the bands, so the surface stays crisp up close.
        float fine = fbm(vec3(uv.x*260.0, uv.y*900.0, time*0.02));
        float mid = fbm(vec3(uv.x*70.0, uv.y*220.0, time*0.012));
        col *= 0.9 + 0.12*fine + 0.08*mid;
        vec3 N = normalize(vN); vec3 V = normalize(vV);
        float ndl = dot(N, sun);
        float lit = smoothstep(-0.1, 0.2, ndl) * (0.18 + 0.82*clamp(ndl, 0.0, 1.0));
        float mu = clamp(dot(N, V), 0.0, 1.0);
        col *= mix(0.5, 1.0, pow(mu, 0.4));
        vec3 c = col*lit*1.35 + col*0.012;
        c += haze * pow(1.0 - mu, 3.0) * 0.32 * smoothstep(-0.2, 0.5, ndl);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function atmosphere() {
  return new Mesh(
    new SphereGeometry(R * 1.018, 128, 64),
    new ShaderMaterial({
      uniforms: { tint: { value: new Color(0xf0c79a) }, sun: { value: SUN } },
      vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec3 vW;
        void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = normalize(mat3(modelMatrix)*normal); vN = vW; vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */ `uniform vec3 tint; uniform vec3 sun; varying vec3 vN; varying vec3 vV; varying vec3 vW;
        void main(){ float f = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 3.0);
          // Only the sunlit limb glows; the night limb fades to nothing.
          float lit = smoothstep(-0.15, 0.55, dot(-normalize(vW), sun));
          gl_FragColor = vec4(tint, f*0.75*lit); }`,
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
}

/** A quiet star field: mostly faint points, a few brighter, slightly warm or cool. */
function stars(count: number) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    pos.set([1500 * s * Math.cos(th), 1500 * u, 1500 * s * Math.sin(th)], i * 3);
    const b = Math.pow(rnd(), 3.2);
    const warm = rnd();
    const c = new Color().setHSL(warm < 0.5 ? 0.6 : 0.09, 0.25 * rnd(), 0.55 + 0.4 * b);
    col.set([c.r, c.g, c.b], i * 3);
    size[i] = 0.7 + b * 2.1;
    phase[i] = rnd() * 6.283;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setAttribute("size", new BufferAttribute(size, 1));
  g.setAttribute("phase", new BufferAttribute(phase, 1));
  const m = new ShaderMaterial({
    uniforms: { dpr: { value: 1 }, time: { value: 0 } },
    vertexShader: /* glsl */ `attribute float size; attribute float phase; attribute vec3 color; uniform float dpr; uniform float time; varying vec3 vC; varying float vA;
      void main(){ vC = color; vA = 0.75 + 0.25*sin(time*0.6 + phase); gl_PointSize = size*dpr; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC, a*vA); }`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  return new Points(g, m);
}

const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function createPlanet(o: Options): PlanetHandle | null {
  const { canvas, host, tier } = o;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: tier === 2, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  // Production: skip the shader-error readback. It blocks until the driver has
  // finished compiling, which turned each scene's arrival into a hitch.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const dpr = Math.min(window.devicePixelRatio || 1, tier === 2 ? 1.75 : 1.25);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x050508, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.05, 4000);
  const sky = stars(tier === 2 ? 2400 : 1200);
  (sky.material as ShaderMaterial).uniforms.dpr.value = dpr;
  scene.add(sky);

  let planet: Mesh | null = null;
  let mat: ShaderMaterial | null = null;
  const atmo = atmosphere();
  const tex = new TextureLoader().load(
    tier === 2 ? "/3d/tex/jupiter-4k.webp" : "/3d/tex/jupiter.webp",
    async () => {
      // Decode the image off the main thread and compile the shaders in
      // parallel before the first frame, so the planet's arrival doesn't
      // stall the page (a 4K texture decoded at upload time is a long freeze).
      const img = tex.image as HTMLImageElement | undefined;
      await img?.decode?.().catch(() => {});
      await renderer.compileAsync(scene, camera).catch(() => {});
      if (gone) return;
      renderer.initTexture(tex);
      ready = true;
      draw(performance.now());
      o.onReady();
    },
    undefined,
    () => o.onReady(),
  );
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.minFilter = LinearMipmapLinearFilter;
  mat = planetMaterial(tex, tier);
  planet = new Mesh(new SphereGeometry(R, tier === 2 ? 160 : 96, tier === 2 ? 80 : 48), mat);
  planet.rotation.z = 3.1 * DEG; // Jupiter's small axial tilt
  scene.add(planet, atmo);

  let w = 1;
  let h = 1;
  function resize() {
    w = Math.max(1, host.clientWidth);
    h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!active) draw(performance.now());
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let ready = false;
  let gone = false;
  let active = true;
  let raf = 0;
  let last = 0;
  let t = 0;
  let p = clamp01(o.progress());

  const dir = new Vector3();
  const pos = new Vector3();
  const toC = new Vector3();
  const up = new Vector3();
  const right = new Vector3();
  const look = new Vector3();
  const Y = new Vector3(0, 1, 0);

  function place(pp: number) {
    const portrait = w / h < 0.9;
    const k = ease(clamp01(pp / 0.92));
    const d0 = portrait ? 34 / Math.max(0.42, w / h) : 58;
    const d1 = R * 1.22;
    const d = d0 * Math.pow(d1 / d0, k);
    dir.copy(START_DIR).lerp(END_DIR, k).normalize();
    pos.copy(dir).multiplyScalar(d);
    camera.position.copy(pos);
    toC.copy(dir).negate();
    up.copy(Y).addScaledVector(toC, -Y.dot(toC)).normalize();
    right.crossVectors(toC, up).normalize();
    const halfV = (camera.fov / 2) * DEG;
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
    // Look up from the centre until the limb sits low in the frame.
    const alpha = Math.asin(Math.min(0.999, R / d));
    const beta = k * Math.max(0, alpha - (portrait ? 0.06 : 0.42) * halfV);
    // At the start the planet sits to the right of the title (low on portrait screens).
    const side = portrait ? 0 : (1 - k) * 0.36 * halfH;
    const lift = portrait ? (1 - k) * 0.3 * halfV : (1 - k) * 0.04 * halfV;
    look.copy(toC).addScaledVector(up, Math.tan(beta + lift)).addScaledVector(right, -Math.tan(side));
    camera.up.copy(up);
    camera.lookAt(look.add(pos));
  }

  function draw(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    const target = clamp01(o.progress());
    p = dt ? p + (target - p) * (1 - Math.exp(-dt * 7)) : target;
    place(p);
    if (planet) planet.rotation.y = t * 0.012 + 0.6;
    if (mat) mat.uniforms.time.value = t;
    (sky.material as ShaderMaterial).uniforms.time.value = t;
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    if (!ready || document.hidden) {
      last = now;
      return;
    }
    draw(now);
  }

  resize();
  raf = requestAnimationFrame(loop);

  return {
    setActive(on) {
      if (on === active) return;
      active = on;
      if (on) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else cancelAnimationFrame(raf);
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((obj) => {
        const m = obj as Mesh;
        m.geometry?.dispose();
        const mm = m.material as ShaderMaterial | undefined;
        mm?.dispose?.();
      });
      tex.dispose();
      const gl = renderer.getContext();
      renderer.dispose();
      releaseContext(gl);
    },
  };
}
