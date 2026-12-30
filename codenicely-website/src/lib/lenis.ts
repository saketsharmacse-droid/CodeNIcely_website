import type Lenis from "lenis";

/**
 * The one smooth-scroll instance, if it is running, and the one way to hold
 * the page still. Kept apart from the component so the menu, the assistant
 * and the photo viewer can use it without importing Lenis itself.
 */
let instance: Lenis | null = null;
let holds = 0;

export function setLenis(l: Lenis | null) {
  instance = l;
  if (holds) l?.stop();
}

export function getLenis() {
  return instance;
}

/**
 * Hold the page still while something is open over it; call what comes back
 * to let go. Holds are counted, so closing the menu does not free a page the
 * assistant is still open over. The class does it where Lenis does not run
 * (touch, reduced motion).
 */
export function holdScroll() {
  let held = true;
  holds++;
  document.documentElement.classList.add("scroll-held");
  instance?.stop();
  return () => {
    if (!held) return;
    held = false;
    if (--holds) return;
    document.documentElement.classList.remove("scroll-held");
    instance?.start();
  };
}

/**
 * The time of the frame being drawn, in ms. Every callback of a frame reads
 * the same value and it advances by whole refreshes, where performance.now()
 * also carries however late the callback happened to start: motion worked out
 * from that trembles even at a full frame rate.
 */
export function frameTime() {
  const t = document.timeline?.currentTime;
  return typeof t === "number" ? t : performance.now();
}
