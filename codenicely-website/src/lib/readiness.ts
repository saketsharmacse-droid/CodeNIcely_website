/**
 * What the first screen is waiting for, so the intro loader can report real
 * progress and leave the moment the page is ready (no minimum duration).
 *
 * Components that own something essential above the fold (the hero's 3D
 * scene, say) call trackReady() with a promise while the intro is running.
 * Every task carries a timeout, so a slow or failing asset can never hold the
 * page: it is counted as settled and carries on loading behind the content.
 * Outside the intro (later navigations, reduced motion) tracking is a no-op.
 */

type Listener = () => void;

let total = 0;
let done = 0;
const listeners = new Set<Listener>();
/** Named tasks, in the order they were registered (the loader lists them as it works). */
const tasks: { label: string; pending: number }[] = [];

function emit() {
  listeners.forEach((l) => l());
}

/** True while the intro loader is on screen and still collecting work. */
export function introCollecting() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("intro-run");
}

export function trackReady(work: PromiseLike<unknown>, { weight = 1, timeout = 6000, label = "" } = {}) {
  if (!introCollecting()) return;
  total += weight;
  // Tasks with the same label are listed once; the line is done when all of them are.
  let entry = label ? tasks.find((t) => t.label === label) : undefined;
  if (label && !entry) tasks.push((entry = { label, pending: 0 }));
  if (entry) entry.pending++;
  emit();
  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    done += weight;
    if (entry) entry.pending--;
    emit();
  };
  Promise.resolve(work).then(settle, settle);
  window.setTimeout(settle, timeout);
}

export function readiness() {
  return { total, done, tasks: tasks.map((t) => ({ label: t.label, done: t.pending <= 0 })) };
}

export function onReadiness(cb: Listener) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Shared with the inline boot script in app/layout.tsx (window.__cnLd). */
export type BootProgress = {
  /** Where the bar is heading, 0..1. Only ever increases. */
  target: number;
  /** What is drawn, eased towards target every frame. */
  shown: number;
  /** Set once React has taken over from the boot script's estimate. */
  own: boolean;
  /** Ease faster once everything is ready. */
  fast: boolean;
  /** Stops the frame loop. */
  stop: boolean;
};
