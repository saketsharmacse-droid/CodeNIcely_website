"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Type under tension: a few chosen headings (marked `data-rattle`) answer a
 * pointer with a short shiver, as if the words were metal sorts locked in a
 * forme and the forme had just been tapped. Each word moves on its own, a
 * fraction of a degree and a hundredth of an em, and the tap runs along the
 * line from the first word to the last before everything settles (about half
 * a second). Nothing runs until a heading's words are touched.
 *
 *   Pointer: entering the words (not the empty end of the heading's box) plays
 *   it once; leaving the heading stops it at once. It plays again on the
 *   next entry.
 *   Touch: a deliberate tap on the words plays it once (a scroll never does).
 *   Keyboard: focus landing inside a marked heading plays it once.
 *   Reduced motion: nothing moves.
 *
 * Words, not letters: splitting letters apart would break the face's kerning
 * and ligatures and change the line's width. Each word is wrapped in an
 * inline-block the first time its heading is touched (words already wrapped
 * for the page opening are used as they are), which leaves the text exactly
 * where it was. The movement uses the individual `translate` and `rotate`
 * properties, so it never fights the transforms of the reveals; it waits until
 * those reveals have finished, and while it plays the reveal masks are opened
 * (globals.css, "Rattle") so no ascender or descender is cut. Amplitudes are
 * scaled to each word's width so a long word's ends travel no further than a
 * short one's.
 */
const SEL = "[data-rattle]";
const DURATION = 540;
const STEP_DELAY = 18;

type State = { anims: Animation[]; played: boolean; timer: number };

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The text a screen reader takes from a heading: text nodes, a space for a
 * line break or at the edges of a block (a split line), hidden parts left out.
 */
function spoken(h: HTMLElement): string {
  let s = "";
  const walk = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) s += n.nodeValue ?? "";
    else if (n instanceof HTMLBRElement) s += " ";
    else if (n instanceof Element && n.getAttribute("aria-hidden") !== "true") {
      const block = !getComputedStyle(n).display.startsWith("inline");
      if (block) s += " ";
      n.childNodes.forEach(walk);
      if (block) s += " ";
    }
  };
  h.childNodes.forEach(walk);
  return s.replace(/\s+/g, " ").trim();
}

/** The heading's words: the opening's word boxes, or our own, made once. */
function words(h: HTMLElement): HTMLElement[] {
  const own = h.querySelectorAll<HTMLElement>(".rw-i, .rt-w");
  if (own.length) return Array.from(own);
  // Browsers put a space round an inline-block when they compute a name, so
  // wrapping would turn "a sketch." into "a sketch ." for screen readers.
  // Pin the heading's name, as it was computed before the wrap, first.
  if (!h.hasAttribute("aria-label") && !h.hasAttribute("aria-labelledby")) {
    const name = spoken(h);
    if (name) h.setAttribute("aria-label", name);
  }
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
  for (const t of texts) {
    const parts = (t.nodeValue ?? "").split(/(\s+)/);
    if (parts.every((p) => p === "" || /^\s+$/.test(p))) continue;
    const frag = document.createDocumentFragment();
    const last = parts.length - 1;
    parts.forEach((p, k) => {
      if (p === "") return;
      // A piece glued to a neighbouring element (the full stop after a marked
      // word) stays plain text: two inline-blocks side by side would open a
      // line-break opportunity between them that the text never had.
      const glued = (k === 0 && t.previousSibling instanceof Element) || (k === last && t.nextSibling instanceof Element);
      if (/^\s+$/.test(p) || glued) frag.appendChild(document.createTextNode(p));
      else {
        const w = document.createElement("span");
        w.className = "rt-w";
        w.textContent = p;
        frag.appendChild(w);
      }
    });
    t.replaceWith(frag);
  }
  return Array.from(h.querySelectorAll<HTMLElement>(".rt-w"));
}

/** True once the heading's own entrance (word rise, line reveal) is over. */
function settled(h: HTMLElement) {
  if (h.getAnimations({ subtree: true }).some((a) => a.playState === "running" && !(a as Animation & { rattle?: boolean }).rattle)) return false;
  for (const line of h.querySelectorAll<HTMLElement>(".st-line")) {
    const m = getComputedStyle(line).transform;
    if (m !== "none" && Math.abs(new DOMMatrixReadOnly(m).m42) > 0.5) return false;
  }
  return true;
}

export function Rattle() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const state = new WeakMap<HTMLElement, State>();
    const get = (h: HTMLElement) => {
      let s = state.get(h);
      if (!s) {
        s = { anims: [], played: false, timer: 0 };
        state.set(h, s);
      }
      return s;
    };

    const stop = (h: HTMLElement) => {
      const s = get(h);
      s.anims.forEach((a) => a.cancel());
      s.anims = [];
      window.clearTimeout(s.timer);
      delete h.dataset.rattling;
    };

    const play = (h: HTMLElement) => {
      const s = get(h);
      if (s.anims.length || !settled(h)) return;
      const ws = words(h);
      if (!ws.length) return;
      const fs = parseFloat(getComputedStyle(h).fontSize) || 16;
      h.dataset.rattling = "";
      ws.forEach((w, i) => {
        const r = rng((i + 1) * 7919 + Math.round(performance.now()));
        // Ends of the word travel at most 0.045em under rotation.
        const half = Math.max(0.5, w.offsetWidth / fs / 2);
        const rot = Math.min(1, (0.045 / half) * (180 / Math.PI));
        const tx = 0.014 * fs;
        const ty = 0.02 * fs;
        const n = 14;
        const sign0 = r() > 0.5 ? 1 : -1;
        const frames: Keyframe[] = [];
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          // A quick rise into the shiver, then a damped settle to rest.
          const env = k === 0 || k === n ? 0 : Math.min(1, t / 0.14) * Math.pow(1 - t, 1.5);
          const s1 = (k % 2 ? 1 : -1) * sign0;
          const j = 0.65 + 0.35 * r();
          frames.push({
            rotate: `${(s1 * rot * env * j).toFixed(3)}deg`,
            translate: `${((r() - 0.5) * 2 * tx * env).toFixed(2)}px ${(-s1 * ty * env * (0.6 + 0.4 * r())).toFixed(2)}px`,
          });
        }
        const a = w.animate(frames, { duration: DURATION, delay: Math.min(i, 10) * STEP_DELAY, easing: "linear" }) as Animation & { rattle?: boolean };
        a.rattle = true;
        s.anims.push(a);
      });
      const total = DURATION + Math.min(ws.length - 1, 10) * STEP_DELAY;
      s.timer = window.setTimeout(() => {
        s.anims = [];
        delete h.dataset.rattling;
      }, total + 30);
    };

    const headingOf = (n: EventTarget | null) => (n instanceof Element ? (n.closest(SEL) as HTMLElement | null) : null);
    const onWord = (n: EventTarget | null, h: HTMLElement) => n instanceof Element && h.contains(n) && !!n.closest(".rw-i, .rt-w");

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const h = headingOf(e.target);
      if (!h) return;
      words(h); // make the words targets the first time the box is entered
      const s = get(h);
      if (!s.played && onWord(e.target, h)) {
        s.played = true;
        play(h);
      }
    };
    const onOut = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const h = headingOf(e.target);
      if (!h) return;
      const to = e.relatedTarget as Node | null;
      if (to && h.contains(to)) return;
      get(h).played = false;
      stop(h);
    };

    // Touch: a tap, not a scroll.
    let down: { x: number; y: number; t: number; h: HTMLElement } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const h = headingOf(e.target);
      down = h ? { x: e.clientX, y: e.clientY, t: performance.now(), h } : null;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !down) return;
      const d = down;
      down = null;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 450) return;
      words(d.h);
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (onWord(el, d.h)) {
        stop(d.h);
        play(d.h);
      }
    };
    const onCancel = () => {
      down = null;
    };

    const onFocus = (e: FocusEvent) => {
      const h = headingOf(e.target);
      if (h) play(h);
    };

    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onCancel, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      document.removeEventListener("focusin", onFocus);
      document.querySelectorAll<HTMLElement>(SEL).forEach((h) => {
        const s = state.get(h);
        s?.anims.forEach((a) => a.cancel());
        delete h.dataset.rattling;
      });
    };
  }, []);
  return null;
}
