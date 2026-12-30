/**
 * The optional sound of a plucked wire: a Karplus–Strong string, synthesised
 * on the spot (no audio files). Off by default; the visitor turns it on with
 * the Sound control, and the choice is remembered on this device. No audio
 * context is created until sound is turned on.
 */

const KEY = "cn-sound";
const EVENT = "cn:sound";

let enabled = false;
let ctx: AudioContext | null = null;
let lastAt = 0;

if (typeof window !== "undefined") {
  try {
    enabled = window.localStorage.getItem(KEY) === "on";
  } catch {
    enabled = false;
  }
}

export function soundOn() {
  return enabled;
}

export function setSound(on: boolean) {
  enabled = on;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* Private mode: the choice lasts for this page only. */
  }
  if (on) ensureContext();
  window.dispatchEvent(new Event(EVENT));
}

export function onSoundChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

/** The page's one audio context; made only once sound has been switched on. */
export function audioContext() {
  return enabled ? ensureContext() : null;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

/** Pluck a string at `freq` Hz; `amp` 0..1 from how hard the wire was pulled. */
export function pluckSound(freq: number, amp: number) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastAt < 45) return; // a sweep across several wires is not a burst of noise
  lastAt = now;
  const ac = ensureContext();
  if (!ac) return;
  const sr = ac.sampleRate;
  const len = Math.floor(sr * 1.4);
  const buf = ac.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / freq));
  const ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let p = 0;
  for (let i = 0; i < len; i++) {
    const nx = (p + 1) % N;
    const v = 0.4985 * (ring[p] + ring[nx]);
    d[i] = ring[p];
    ring[p] = v;
    p = nx;
  }
  const src = ac.createBufferSource();
  const lp = ac.createBiquadFilter();
  const g = ac.createGain();
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  g.gain.value = 0.08 * Math.min(1, Math.max(0.15, amp));
  src.buffer = buf;
  src.connect(lp).connect(g).connect(ac.destination);
  src.start();
}
