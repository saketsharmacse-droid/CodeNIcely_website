/**
 * A page scene in miniature: built by its own builder, turned, scaled into a
 * slot, its lights shrunk with it. Used where an index shows the pages it
 * leads to (collection.ts, turntable.ts).
 */
import { Box3, Group, Light, PointLight, Vector3 } from "three";
import type { StageBuild, StageContext } from "./stageRuntime";

export type Builder = (ctx: StageContext) => Promise<StageBuild>;

export type Mini = { build: StageBuild; holder: Group; lights: Light[]; k2: number; size: Vector3 };

/**
 * Builds a page scene and shrinks it into a slot: turned so the side its page
 * frames faces this scene's camera, scaled to fit `w` across and `h` high,
 * its base on y = 0 at the holder's origin.
 */
export async function miniature(ctx: StageContext, make: Builder, w: number, h: number, viewYaw: number): Promise<Mini> {
  const build = await make(ctx);
  const inner = new Group();
  inner.add(build.root);
  inner.rotation.y = viewYaw - build.frame.yaw;
  // Measure what the page itself frames (some scenes park effects out of view).
  const fitBox = typeof build.frame.fit === "object" && build.frame.fit ? build.frame.fit.clone() : null;
  inner.updateMatrixWorld(true);
  const box = fitBox ? fitBox.applyMatrix4(inner.matrixWorld) : new Box3().setFromObject(inner);
  const size = box.getSize(new Vector3());
  const s = Math.min(w / Math.max(size.x, size.z), h / size.y);
  inner.scale.setScalar(s);
  const c = box.getCenter(new Vector3());
  inner.position.set(-c.x * s, -box.min.y * s, -c.z * s);
  const holder = new Group();
  holder.add(inner);
  // Lights keep their reach in world units: shrink it with the model, and
  // scale the intensity so a lamp lights its miniature as it lit the page.
  const lights: Light[] = [];
  const k2 = s * s;
  build.root.traverse((o) => {
    const l = o as Light;
    if (!l.isLight) return;
    if ((l as PointLight).isPointLight) (l as PointLight).distance *= s;
    l.castShadow = false;
    l.intensity *= k2;
    l.userData.written = l.intensity;
    lights.push(l);
  });
  return { build, holder, lights, k2, size: size.multiplyScalar(s) };
}

/** After a miniature's own update: rescale any light intensity it set this frame. */
export function relight(m: Mini) {
  for (const l of m.lights) {
    if (l.intensity !== l.userData.written) {
      l.intensity *= m.k2;
      l.userData.written = l.intensity;
    }
  }
}

