/**
 * An accurate, lit Earth: Solar System Scope's NASA-derived day, night-lights
 * and cloud maps (CC BY 4.0), an ocean mask for sun glint, a 23.4° axial tilt,
 * city lights only on the night side, and a thin atmosphere. Raipur is marked,
 * joined by arcs to the countries where the site's verified client work is:
 * the United States, Ireland, the UAE and Singapore. Points sit at country
 * level, never at invented office addresses.
 */
import {
  AdditiveBlending,
  BackSide,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import type { StageBuild, StageContext } from "./stageRuntime";

const R = 2;
const DEG = Math.PI / 180;

/** Same mapping as three's SphereGeometry UVs for an equirectangular map. */
function latLon(lat: number, lon: number, r: number) {
  const phi = (90 - lat) * DEG;
  const th = (lon + 180) * DEG;
  return new Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

const HOME = { lat: 21.25, lon: 81.63 }; // Raipur
const PLACES = [
  { lat: 39.5, lon: -98.35 }, // United States
  { lat: 53.2, lon: -8.0 }, // Ireland
  { lat: 24.2, lon: 54.4 }, // United Arab Emirates
  { lat: 1.35, lon: 103.82 }, // Singapore
];

export async function build(ctx: StageContext): Promise<StageBuild> {
  const dark = ctx.dark;
  const [day, night, clouds, ocean] = await Promise.all([
    ctx.texture("/3d/tex/earth-day.webp"),
    ctx.texture("/3d/tex/earth-night.webp"),
    ctx.texture("/3d/tex/earth-clouds.webp", false),
    ctx.texture("/3d/tex/earth-ocean.webp", false),
  ]);

  const sun = new Vector3(-0.85, 0.32, 0.5).normalize();
  const root = new Group();
  const tilt = new Group();
  tilt.rotation.z = 23.4 * DEG;
  root.add(tilt);
  const globe = new Group();
  tilt.add(globe);

  const seg = ctx.tier === 2 ? 96 : 64;
  const sunUniform = { value: sun.clone() };
  // Oceans are glossy, land is matte: invert the ocean mask into roughness.
  const earthMat = new MeshStandardMaterial({
    map: day,
    roughness: 1,
    metalness: 0,
    emissive: new Color(1, 0.86, 0.62),
    emissiveMap: night,
    emissiveIntensity: 1.6,
  });
  earthMat.onBeforeCompile = (shader) => {
    shader.uniforms.sunDirection = sunUniform;
    shader.uniforms.oceanMap = { value: ocean };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldN;")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvWorldN = normalize(mat3(modelMatrix) * objectNormal);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldN;\nuniform vec3 sunDirection;\nuniform sampler2D oceanMap;")
      .replace(
        "#include <roughnessmap_fragment>",
        "float roughnessFactor = mix(0.92, 0.32, texture2D(oceanMap, vMapUv).r);",
      )
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\nfloat sd = dot(normalize(vWorldN), sunDirection);\ntotalEmissiveRadiance *= smoothstep(0.12, -0.22, sd);",
      );
  };
  const earth = new Mesh(new SphereGeometry(R, seg, seg / 2), earthMat);
  globe.add(earth);

  const cloudMat = new MeshStandardMaterial({ color: 0xffffff, alphaMap: clouds, transparent: true, depthWrite: false, roughness: 1, opacity: 0.85 });
  const cloud = new Mesh(new SphereGeometry(R * 1.008, seg, seg / 2), cloudMat);
  globe.add(cloud);

  // Atmosphere: a rim that is brighter on the day side.
  const atmo = new Mesh(
    new SphereGeometry(R * (dark ? 1.05 : 1.025), 64, 32),
    new ShaderMaterial({
      uniforms: { sunDirection: sunUniform, tint: { value: new Color(dark ? 0x6fa8ff : 0x5b8fd6) }, strength: { value: dark ? 0.9 : 0.45 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          vWorldN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 sunDirection; uniform vec3 tint; uniform float strength;
        varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
        void main(){
          float rim = pow(clamp(1.0 - abs(dot(vN, vView)), 0.0, 1.0), 2.6);
          float lit = smoothstep(-0.35, 0.6, dot(vWorldN, sunDirection));
          float a = rim * (0.25 + 0.75 * lit) * strength;
          gl_FragColor = vec4(tint, a);
        }`,
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: dark ? AdditiveBlending : NormalBlending,
    }),
  );
  root.add(atmo);
  const haze = new Mesh(
    new SphereGeometry(R * 1.012, 64, 32),
    new ShaderMaterial({
      uniforms: { sunDirection: sunUniform },
      vertexShader: `
        varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          vWorldN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 sunDirection;
        varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
        void main(){
          float f = pow(1.0 - max(dot(vN, vView), 0.0), 3.0);
          float lit = smoothstep(-0.2, 0.5, dot(vWorldN, sunDirection));
          gl_FragColor = vec4(vec3(0.55, 0.75, 1.0), f * lit * 0.55);
        }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  root.add(haze);

  // ---- Raipur and the arcs ----
  const ember = ctx.palette.ember.clone();
  const markGroup = new Group();
  globe.add(markGroup);
  const home = latLon(HOME.lat, HOME.lon, R * 1.004);
  const dotMat = new MeshBasicMaterial({ color: ember.clone().multiplyScalar(1.4), toneMapped: false });
  const haloMat = new MeshBasicMaterial({ color: ember, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const halos: Mesh[] = [];
  const mark = (v: Vector3, big: boolean) => {
    const d = new Mesh(new SphereGeometry(big ? 0.038 : 0.026, 16, 12), dotMat);
    d.position.copy(v);
    markGroup.add(d);
    const h = new Mesh(new SphereGeometry(big ? 0.09 : 0.06, 16, 12), haloMat);
    h.position.copy(v);
    markGroup.add(h);
    halos.push(h);
  };
  mark(home, true);
  const arcs: { geo: TubeGeometry; mat: MeshBasicMaterial; off: number; segs: number }[] = [];
  for (const p of PLACES) {
    const b = latLon(p.lat, p.lon, R * 1.004);
    mark(b, false);
    const mid = home.clone().add(b).multiplyScalar(0.5);
    mid.setLength(R + home.distanceTo(b) * 0.2);
    const q1 = home.clone().lerp(mid, 0.5).setLength(R + home.distanceTo(b) * 0.14);
    const q2 = b.clone().lerp(mid, 0.5).setLength(R + home.distanceTo(b) * 0.14);
    const curve = new CatmullRomCurve3([home, q1, mid, q2, b]);
    const segs = 120;
    const geo = new TubeGeometry(curve, segs, 0.009, 5, false);
    const mat = new MeshBasicMaterial({ color: ember.clone().multiplyScalar(1.2), transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false });
    markGroup.add(new Mesh(geo, mat));
    arcs.push({ geo, mat, off: Math.random(), segs });
  }

  // Face Raipur a little right of centre, so the arcs read leftwards over the day side.
  const homeDir = latLon(HOME.lat, HOME.lon, 1).applyAxisAngle(new Vector3(0, 0, 1), 23.4 * DEG);
  const baseYaw = 0.42 - Math.atan2(homeDir.x, homeDir.z);
  globe.rotation.y = baseYaw;

  let spin = 0;
  return {
    root,
    exposure: 1.1,
    frame: { target: new Vector3(0, 0, 0), radius: R * 1.24, yaw: 0, pitch: 0.12, fov: 28, orbit: 0.35 },
    key: { dir: sun.clone(), intensity: 3.2, color: 0xfff5e8, box: 3 },
    hemi: { sky: 0x8aa2c8, ground: 0x0a0a10, intensity: 0.06 },
    update(t, dt, p, scroll) {
      spin += dt * 0.025;
      globe.rotation.y = baseYaw + Math.sin(spin) * 0.35 + scroll * 0.6;
      cloud.rotation.y += dt * 0.004;
      halos.forEach((h, i) => h.scale.setScalar(1 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.2 + i))));
      // Each arc draws out from Raipur, holds, then fades and draws again.
      for (const a of arcs) {
        const c = ((t * 0.16 + a.off) % 1) * 1.4;
        const draw = Math.min(1, c / 0.55);
        a.geo.setDrawRange(0, Math.floor(a.segs * draw) * 5 * 6);
        a.mat.opacity = c < 1 ? 0.95 : Math.max(0, 0.95 - (c - 1) * 2.4);
      }
      void p;
    },
  };
}
