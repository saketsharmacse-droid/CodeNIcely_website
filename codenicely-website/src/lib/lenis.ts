import type Lenis from "lenis";

/**
 * The one smooth-scroll instance, if it is running. Kept here (not in the
 * component) so the header can pause scrolling while the mobile menu is open
 * without importing Lenis itself.
 */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function getLenis() {
  return instance;
}
