/**
 * Browsers cap live WebGL contexts (about 16), and a disposed three.js renderer
 * keeps its context until garbage collection. Moving between 3D pages could hit
 * that cap, and the browser then drops the oldest context, which can belong to
 * a scene still on screen (the footer particles, say).
 *
 * The cause is that a canvas can only ever have one context. With Cache
 * Components, Next keeps recently visited routes mounted but hidden, and a
 * route that is shown again reuses its old canvas, as does a StrictMode remount
 * in development. So a scene component never renders its WebGL canvas itself.
 * It renders an empty host element, and each mount calls `mountCanvas` to get
 * a fresh canvas, removing it again on cleanup. Since no canvas is ever reused,
 * `releaseContext` can free the GPU context the moment a scene is disposed.
 */
export function mountCanvas(host: HTMLElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(canvas);
  return canvas;
}

export function releaseContext(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}
