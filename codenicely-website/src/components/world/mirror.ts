/**
 * A planar reflection: the scene drawn once more from under a level surface,
 * into a small picture that the surface's own material looks up. It keeps its
 * mipmaps, so a rough patch reads a blurred level and a wet one a sharp one.
 *
 * Only what is on `MIRRORED` is drawn unless the world passes `all`.
 */
import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, type Object3D, PerspectiveCamera, Plane, type Scene, Vector3, Vector4, type WebGLRenderer, WebGLRenderTarget, Color } from "three";

export const MIRRORED = 1;

/** While the runtime only asks a world where its camera stands, no mirror draws. */
export const mirrors = {
  asleep: false,
  /** Eyes that see only part of a scene: they leave its lights out, so what they see needs shaders of its own. */
  eyes: [] as PerspectiveCamera[],
};

/** `mirrored(p, lift, blur)`: rgb is the reflection seen at world point p, a is how much of it there is. */
export const MIRROR_GLSL = /* glsl */ `
uniform sampler2D tMirror; uniform mat4 uMirror;
vec4 mirrored(vec3 p, vec2 lift, float blur) { vec4 q = uMirror * vec4(p, 1.0); return textureLod(tMirror, clamp(q.xy / q.w + lift, 0.002, 0.998), blur); }
`;

export function createMirror(renderer: WebGLRenderer, o: { y: number; scale: number; all?: boolean }) {
  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  const eye = new PerspectiveCamera(), matrix = new Matrix4(), plane = new Plane(), clip = new Vector4(), q = new Vector4();
  const at = new Vector3(), to = new Vector3(), up = new Vector3(), size = new Vector4(), was = new Color();
  if (!o.all) {
    eye.layers.set(MIRRORED);
    mirrors.eyes.push(eye);
  }
  return {
    uniforms: { tMirror: { value: target.texture }, uMirror: { value: matrix } },
    /** Moves the surface: a river first, a wet street later. */
    level: (y: number) => { o.y = y; },
    /** Call once the camera is final. `hide` must include the surface itself. */
    render(scene: Scene, camera: PerspectiveCamera, hide: Object3D[]) {
      if (mirrors.asleep) return;
      camera.updateMatrixWorld();
      const from = renderer.getRenderTarget();
      renderer.getViewport(size);
      const w = Math.max(8, Math.round(size.z * o.scale)), h = Math.max(8, Math.round(size.w * o.scale));
      if (target.width !== w || target.height !== h) target.setSize(w, h);
      at.setFromMatrixPosition(camera.matrixWorld);
      camera.getWorldDirection(to).add(at);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      at.y = 2 * o.y - at.y;
      to.y = 2 * o.y - to.y;
      eye.position.copy(at);
      eye.up.set(up.x, -up.y, up.z).negate();
      eye.lookAt(to);
      eye.updateMatrixWorld();
      eye.projectionMatrix.copy(camera.projectionMatrix);
      matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      // Lean the near plane onto the surface, so nothing below it gets in (Lengyel).
      plane.normal.set(0, 1, 0);
      plane.constant = -o.y - 0.01;
      plane.applyMatrix4(eye.matrixWorldInverse);
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      const e = eye.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q));
      e[2] = clip.x;
      e[6] = clip.y;
      e[10] = clip.z + 1;
      e[14] = clip.w;
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();

      const seen = hide.map((x) => x.visible), alpha = renderer.getClearAlpha();
      hide.forEach((x) => (x.visible = false));
      renderer.getClearColor(was);
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, eye);
      renderer.setClearColor(was, alpha);
      renderer.setRenderTarget(from);
      hide.forEach((x, i) => (x.visible = seen[i]));
    },
    dispose: () => target.dispose(),
  };
}
