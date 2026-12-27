import { prefersReducedMotion } from "@/lib/motion";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/**
 * Automatic quality for every WebGL scene on the site:
 * 0 = no WebGL at all (reduced motion, Save-Data, 2G, no WebGL support);
 * 1 = light (small screens, <= 4 cores or 4 GB, 3G): no antialiasing, low DPR, no shadows;
 * 2 = full. Scenes can still step down at run time if the frame rate drops.
 */
export function chooseTier(): 0 | 1 | 2 {
  if (prefersReducedMotion()) return 0;
  const nav = navigator as NavigatorHints;
  const c = nav.connection;
  if (c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g") return 0;
  if (!hasWebGL()) return 0;
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const small = window.matchMedia("(max-width: 63.99rem)").matches;
  if (cores <= 4 || mem <= 4 || small || c?.effectiveType === "3g") return 1;
  return 2;
}

let webgl: boolean | undefined;

/** Probes WebGL once per page and frees the probe context straight away. */
function hasWebGL(): boolean {
  if (webgl !== undefined) return webgl;
  try {
    const probe = document.createElement("canvas");
    const gl = (probe.getContext("webgl2") || probe.getContext("webgl")) as WebGLRenderingContext | null;
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}
