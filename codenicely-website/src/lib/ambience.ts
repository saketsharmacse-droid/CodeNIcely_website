/**
 * The quiet sound of a place, for visitors who have switched sound on. Nothing is
 * downloaded: wind, water, machines and birds are all shaped from one short stretch
 * of noise and a few oscillators. It never starts by itself, fades in and out, stops
 * when the tab is hidden and makes way for a film with its own sound.
 */
import type { WorldName } from "@/components/world/runtime";
import { audioContext, onSoundChange, soundOn } from "./wire/sound";

type Now = { k: "bird" | "cricket" | "crackle" | "drip" | "tick" | "thump" | "bell"; every: number; gain: number; hz?: number; steady?: boolean };
type Layer =
  /** Noise through a filter that wanders: wind, sea, rain, a room. */
  | { k: "air"; hz: number; q?: number; gain: number; sway?: number; every?: number; type?: BiquadFilterType }
  /** A steady low note with a little beating: motors, lamps, a hall. */
  | { k: "hum"; hz: number; gain: number }
  /** Something that happens now and then, `every` seconds on average. */
  | Now;

const wind = (gain = 0.5, hz = 420): Layer => ({ k: "air", hz, q: 0.7, gain, sway: 0.55, every: 9 });
const room = (gain = 0.22): Layer => ({ k: "air", hz: 210, q: 0.4, gain, type: "lowpass" });
const sea = (gain = 0.55): Layer => ({ k: "air", hz: 620, q: 0.5, gain, sway: 0.8, every: 7, type: "lowpass" });
const birds = (every = 5, gain = 0.1): Layer => ({ k: "bird", every, gain });
const crickets: Layer = { k: "cricket", every: 1.5, gain: 0.035 };
const engine = (hz = 55, gain = 0.1): Layer => ({ k: "hum", hz, gain });
const turning = (every: number, gain = 0.16): Layer => ({ k: "thump", every, gain, hz: 74, steady: true });

const PLACES: Record<WorldName, Layer[]> = {
  forest: [wind(0.42, 700), birds(3.4)],
  river: [{ k: "air", hz: 1100, q: 0.4, gain: 0.26, sway: 0.2, every: 4 }, birds(5)],
  years: [wind(0.3, 620), birds(5)],
  bazaar: [wind(0.22), room(0.3), birds(6), { k: "bell", every: 14, gain: 0.03, hz: 1180 }],
  viaduct: [wind(0.5, 380), birds(9, 0.06)],
  cableway: [wind(0.72, 340), engine(48, 0.05)],
  blueprint: [wind(0.42, 460), birds(11, 0.05)],
  isles: [sea(0.45), wind(0.25)],
  coast: [sea(0.6), birds(10, 0.05)],
  dive: [{ k: "air", hz: 170, q: 0.6, gain: 0.7, sway: 0.4, every: 11, type: "lowpass" }, { k: "drip", every: 2.6, gain: 0.05, hz: 520 }],
  constellation: [sea(0.3), { k: "bell", every: 9, gain: 0.02, hz: 760 }],
  observatory: [wind(0.34, 300), crickets],
  planet: [wind(0.3, 260)],
  ghat: [wind(0.3, 320), crickets],
  highway: [wind(0.36, 300), engine(62, 0.06)],
  london: [{ k: "air", hz: 1900, q: 0.3, gain: 0.2 }, room(0.3), { k: "drip", every: 1.8, gain: 0.03, hz: 900 }],
  metropolis: [room(0.42), engine(58, 0.05)],
  origin: [room(0.3), wind(0.2, 300)],
  fabrication: [room(0.3), engine(50, 0.1), turning(3.2)],
  coilhall: [room(0.34), engine(46, 0.1), turning(4.6, 0.12)],
  engine: [room(0.2), engine(52, 0.07), turning(1.25, 0.14)],
  circuit: [room(0.2), { k: "tick", every: 0.62, gain: 0.05, hz: 1900 }],
  freight: [room(0.26), wind(0.3), engine(44, 0.1)],
  dispensary: [room(0.2), engine(60, 0.05), { k: "tick", every: 0.9, gain: 0.03, hz: 1300, steady: true }],
  workshop: [room(0.2), crickets],
  studio: [room(0.24), { k: "tick", every: 1, gain: 0.03, hz: 2100, steady: true }],
  house: [room(0.2), wind(0.2), crickets],
  door: [wind(0.24, 640), birds(4.2)],
  spark: [wind(0.3, 380), { k: "crackle", every: 0.5, gain: 0.05 }],
  circle: [wind(0.2, 380), { k: "crackle", every: 0.22, gain: 0.09 }, crickets],
  swarm: [room(0.24), engine(66, 0.04)],
  ledger: [room(0.2), { k: "tick", every: 1.7, gain: 0.02, hz: 900 }],
  files: [room(0.26), wind(0.14)],
  archive: [room(0.24), { k: "tick", every: 1, gain: 0.025, hz: 1500, steady: true }],
  gallery: [room(0.24)],
  vault: [room(0.3), { k: "drip", every: 6, gain: 0.03, hz: 640 }],
  clock: [room(0.2), { k: "tick", every: 1, gain: 0.07, hz: 1250, steady: true }],
  podcast: [room(0.16)],
};

const LEVEL = 0.12;
let noise: AudioBuffer | null = null;
const pink = (ac: AudioContext) => {
  if (noise?.sampleRate === ac.sampleRate) return noise;
  const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    s[0] = 0.99765 * s[0] + w * 0.099;
    s[1] = 0.963 * s[1] + w * 0.2965;
    s[2] = 0.57 * s[2] + w * 1.0527;
    d[i] = (s[0] + s[1] + s[2] + w * 0.1848) * 0.16;
  }
  // The end runs into the beginning, so the loop has no seam.
  const m = Math.floor(ac.sampleRate * 0.3);
  for (let i = 0; i < m; i++) { const t = i / m; d[n - m + i] = d[n - m + i] * Math.sqrt(1 - t) + d[i] * Math.sqrt(t); }
  return (noise = b);
};

/** One thing that happens once, at `t`. */
function event(ac: AudioContext, out: AudioNode, l: Now, t: number) {
  const g = ac.createGain(), pan = ac.createStereoPanner(), r = Math.random;
  pan.pan.value = r() * 1.4 - 0.7;
  g.connect(pan).connect(out);
  g.gain.value = 0;
  const env = (at: number, peak: number, up: number, down: number) => { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + up); g.gain.exponentialRampToValueAtTime(0.0001, at + up + down); };
  const tone = (type: OscillatorType, f0: number, f1: number, at: number, len: number) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len); o.connect(g); o.start(at); o.stop(at + len + 0.05); return o; };
  const burst = (hz: number, q: number, at: number, len: number) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = pink(ac); f.type = "bandpass"; f.frequency.value = hz; f.Q.value = q; s.connect(f).connect(g); s.start(at, r() * 4); s.stop(at + len); return s; };
  let last: AudioScheduledSourceNode;
  const p = l.gain * (0.5 + 0.5 * r());
  if (l.k === "bird") {
    const f = 2200 + r() * 1900, n = 2 + Math.floor(r() * 4);
    last = tone("sine", f, f * 1.2, t, 0.07);
    for (let i = 0; i < n; i++) { const a = t + i * (0.11 + r() * 0.05); env(a, p, 0.012, 0.07); last = tone("sine", f * (0.9 + r() * 0.3), f * (1 + r() * 0.35), a, 0.08); }
  } else if (l.k === "cricket") {
    last = tone("sine", 4300, 4250, t, 0.01);
    for (let i = 0; i < 4; i++) { env(t + i * 0.055, p, 0.008, 0.03); last = tone("sine", 4300, 4250, t + i * 0.055, 0.045); }
  } else if (l.k === "bell") {
    env(t, p, 0.004, 1.8);
    last = tone("sine", l.hz ?? 900, (l.hz ?? 900) * 0.998, t, 1.9);
  } else if (l.k === "drip") {
    env(t, p, 0.004, 0.16);
    last = tone("sine", (l.hz ?? 700) * (0.8 + r() * 0.5), (l.hz ?? 700) * 1.9, t, 0.17);
  } else if (l.k === "thump") {
    env(t, p, 0.02, 0.4);
    last = tone("sine", l.hz ?? 70, (l.hz ?? 70) * 0.6, t, 0.42);
  } else {
    env(t, p, 0.001, l.k === "crackle" ? 0.03 + r() * 0.05 : 0.035);
    last = burst(l.k === "crackle" ? 1200 + r() * 2600 : (l.hz ?? 1600), l.k === "crackle" ? 1.2 : 6, t, 0.1);
  }
  last.onended = () => { g.disconnect(); pan.disconnect(); };
}

/** Plays a world's place for as long as it is on the page. Returns how to end it. */
export function ambience(name: WorldName): () => void {
  let stop: (() => void) | null = null, films = 0;

  const start = () => {
    const ac = audioContext();
    if (!ac || stop) return;
    const out = ac.createGain(), nodes: AudioScheduledSourceNode[] = [], layers = PLACES[name];
    out.gain.value = 0;
    out.connect(ac.destination);
    out.gain.linearRampToValueAtTime(LEVEL, ac.currentTime + 2.5);
    for (const l of layers) {
      if (l.k === "air") {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = pink(ac);
        s.loop = true;
        f.type = l.type ?? "bandpass";
        f.frequency.value = l.hz;
        f.Q.value = l.q ?? 0.5;
        g.gain.value = l.gain;
        s.connect(f).connect(g).connect(out);
        s.start(0, Math.random() * 4);
        nodes.push(s);
        if (l.sway) for (const [every, share] of [[l.every ?? 8, 0.6], [(l.every ?? 8) * 0.37, 0.4]]) {
          const o = ac.createOscillator(), a = ac.createGain(), b = ac.createGain();
          o.frequency.value = 1 / every;
          a.gain.value = l.gain * l.sway * share;
          b.gain.value = l.hz * 0.35 * l.sway * share;
          o.connect(a).connect(g.gain);
          o.connect(b).connect(f.frequency);
          o.start();
          nodes.push(o);
        }
      } else if (l.k === "hum") {
        for (const [m, share] of [[1, 1], [1.006, 0.7], [2.01, 0.22]]) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = l.hz * m;
          g.gain.value = l.gain * share;
          o.connect(g).connect(out);
          o.start();
          nodes.push(o);
        }
      }
    }
    const now = layers.filter((l): l is Now => l.k !== "air" && l.k !== "hum");
    const next = now.map((l) => ac.currentTime + 1 + Math.random() * l.every);
    const timer = window.setInterval(() => {
      now.forEach((l, i) => { while (next[i] < ac.currentTime + 0.6) { event(ac, out, l, Math.max(next[i], ac.currentTime)); next[i] = Math.max(next[i], ac.currentTime - 0.1) + (l.steady ? l.every : l.every * (0.35 + 1.3 * Math.random())); } });
    }, 250);
    stop = () => {
      window.clearInterval(timer);
      out.gain.cancelScheduledValues(ac.currentTime);
      out.gain.setValueAtTime(out.gain.value, ac.currentTime);
      out.gain.linearRampToValueAtTime(0, ac.currentTime + 0.7);
      nodes.forEach((n) => n.stop(ac.currentTime + 0.75));
      window.setTimeout(() => out.disconnect(), 900);
      stop = null;
    };
  };

  /** Sound that was switched on during an earlier visit still waits for the first touch or key of this one. */
  const settle = () => {
    const want = soundOn() && !document.hidden && films === 0 && navigator.userActivation?.hasBeenActive !== false;
    if (want) start();
    else stop?.();
  };
  const loud = (e: Event) => e.target instanceof HTMLMediaElement && !e.target.muted && e.target.volume > 0;
  const film = () => { films = [...document.querySelectorAll("video, audio")].filter((m) => { const q = m as HTMLMediaElement; return !q.paused && !q.muted && q.volume > 0; }).length; settle(); };
  const onPlay = (e: Event) => { if (loud(e)) film(); };
  const off = onSoundChange(settle);
  const gestures = ["pointerdown", "keydown"] as const;
  const first = () => window.setTimeout(settle, 0);
  gestures.forEach((g) => window.addEventListener(g, first, { passive: true }));
  document.addEventListener("visibilitychange", settle);
  document.addEventListener("play", onPlay, true);
  document.addEventListener("pause", film, true);
  document.addEventListener("volumechange", film, true);
  settle();
  return () => {
    off();
    gestures.forEach((g) => window.removeEventListener(g, first));
    document.removeEventListener("visibilitychange", settle);
    document.removeEventListener("play", onPlay, true);
    document.removeEventListener("pause", film, true);
    document.removeEventListener("volumechange", film, true);
    stop?.();
  };
}
