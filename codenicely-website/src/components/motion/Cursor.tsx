"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./Cursor.module.css";

/**
 * Caliper: four corner marks around a small ember point. Over a link or button
 * the marks measure it (they snap to its bounds); over photographs and video
 * they become a viewfinder; over 3D scenes, strings and the signature they
 * name the gesture. The system cursor is kept, the follower never takes
 * pointer events, and it is off for touch, reduced motion and forced colours.
 */

type Kind = "rest" | "link" | "card" | "frame" | "play" | "explore" | "pluck" | "text" | "hidden";
/** track: the state depends on where the pointer is inside one element (a scene under text). */
type State = { kind: Kind; dark: boolean; media: boolean; target: Element | null; label: string; track: boolean };

const ZONES: Record<string, { kind: Kind; label: string }> = {
  explore: { kind: "explore", label: "Explore" },
  drag: { kind: "explore", label: "Drag" },
  pluck: { kind: "pluck", label: "Pluck" },
  play: { kind: "play", label: "Play" },
  view: { kind: "frame", label: "View" },
};
/** Links larger than this are cards: the marks stay at the pointer instead of framing the whole card. */
const MAX_SNAP = { w: 520, h: 140 };
/** Images smaller than this (logos, icons) are not framed. */
const MIN_MEDIA = { w: 160, h: 120 };
const DARK = new Set(["carbon", "forge", "patina"]);

/** Text layered over a scene (marked data-cursor-quiet) keeps the quiet marks, so labels never sit on it. */
function quietAt(zone: Element, x: number, y: number) {
  const scope = zone.closest("section, [data-surface]") ?? document;
  for (const q of scope.querySelectorAll("[data-cursor-quiet]")) {
    const r = q.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
  }
  return false;
}

function stateFor(target: Element | null, x = -1, y = -1): State {
  const surface = target?.closest("[data-surface]")?.getAttribute("data-surface") ?? "";
  const base: State = { kind: "rest", dark: DARK.has(surface), media: false, target: null, label: "", track: false };
  if (!target) return base;
  if (target.closest("input, textarea, select, [contenteditable='true']")) return { ...base, kind: "text" };
  const zone = target.closest<HTMLElement>("[data-cursor]");
  const link = target.closest("a[href], button, [role='button'], label[for], summary");
  // A link or button inside a zone wins: it is the more specific target.
  if (link && (!zone || zone.contains(link))) {
    const own = link.getAttribute("data-cursor");
    if (own === "none") return { ...base, kind: "hidden" };
    if (own === "play") return { ...base, kind: "play", media: true, label: "Play" };
    const r = link.getBoundingClientRect();
    if (r.width <= MAX_SNAP.w && r.height <= MAX_SNAP.h) return { ...base, kind: "link", target: link };
    return { ...base, kind: "card", label: link.querySelector("img, picture, video") ? "View" : "" };
  }
  if (zone) {
    const z = ZONES[zone.dataset.cursor ?? ""];
    if (zone.dataset.cursor === "none") return { ...base, kind: "hidden" };
    if (z?.kind === "explore" && quietAt(zone, x, y)) return { ...base, track: true };
    if (z) return { ...base, kind: z.kind, label: z.label, media: z.kind === "play" || z.kind === "frame", track: z.kind === "explore" };
  }
  const m = target.closest("img, picture, video");
  if (m && !(m instanceof HTMLVideoElement && m.controls)) {
    const r = m.getBoundingClientRect();
    if (r.width >= MIN_MEDIA.w && r.height >= MIN_MEDIA.h) return { ...base, kind: "frame", media: true };
  }
  if (target.closest("video[controls]")) return { ...base, kind: "hidden" };
  return base;
}

type Goal = { x: number; y: number; w: number; h: number; r: number };
function goalFor(s: State, px: number, py: number): Goal {
  switch (s.kind) {
    case "link": {
      const r = s.target!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.max(28, r.width + 12), h: Math.max(28, r.height + 12), r: 0 };
    }
    case "card":
      return { x: px, y: py, w: 44, h: 44, r: 0 };
    case "frame":
    case "play":
      return { x: px, y: py, w: 64, h: 64, r: 0 };
    case "explore":
      return { x: px, y: py, w: 40, h: 40, r: 45 };
    case "pluck":
      return { x: px, y: py, w: 36, h: 12, r: 0 };
    default:
      return { x: px, y: py, w: 18, h: 18, r: 0 };
  }
}

/** Frame-rate independent smoothing: k is the share covered per 60 Hz frame. */
const lerpK = (k: number, dt: number) => 1 - Math.pow(1 - k, dt * 60);

export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const magnetRef = useRef<{ run: () => void } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    if (!mq.matches) return;
    const html = document.documentElement;
    const grp = el.querySelector<HTMLElement>("[data-grp]")!;
    const ks = [...el.querySelectorAll<HTMLElement>("[data-k]")];
    const pt = el.querySelector<HTMLElement>("[data-pt]")!;
    const lb = el.querySelector<HTMLElement>("[data-lb]")!;

    const s = { x: 0, y: 0, w: 18, h: 18, r: 0, cx: 0, cy: 0, press: 0 };
    const p = { x: 0, y: 0, down: 0 };
    let st: State = stateFor(null);
    let key = "";
    let shown = false;
    let raf = 0;
    let last = 0;
    let reread = false;

    const apply = (n: State) => {
      st = n;
      const k = `${n.kind}|${n.dark}|${n.media}|${n.label}`;
      if (k === key) return;
      key = k;
      el.dataset.kind = n.kind;
      el.dataset.dark = n.dark ? "true" : "false";
      el.dataset.media = n.media ? "true" : "false";
      lb.textContent = n.label;
    };

    const paint = () => {
      const m = 1 - 0.12 * s.press;
      const w = (s.w * m) / 2;
      const h = (s.h * m) / 2;
      grp.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.r}deg)`;
      ks[0].style.transform = `translate3d(${-w}px, ${-h}px, 0)`;
      ks[1].style.transform = `translate3d(${w}px, ${-h}px, 0)`;
      ks[2].style.transform = `translate3d(${-w}px, ${h}px, 0)`;
      ks[3].style.transform = `translate3d(${w}px, ${h}px, 0)`;
      pt.style.transform = `translate3d(${s.cx}px, ${s.cy}px, 0)`;
      // The label sits below the marks, clear of what they frame.
      const below = s.r ? (s.w * Math.SQRT2) / 2 : s.h / 2;
      lb.style.transform = `translate3d(${s.x}px, ${s.y + below + 10}px, 0) translateX(-50%)`;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (reread) {
        reread = false;
        apply(stateFor(document.elementFromPoint(p.x, p.y), p.x, p.y));
      }
      const g = goalFor(st, p.x, p.y);
      // Snapping to a target is a touch quicker than following the pointer.
      const a = lerpK(st.kind === "link" ? 0.3 : 0.26, dt);
      const b = lerpK(0.65, dt);
      const before = s.x + s.y + s.w + s.h + s.r + s.cx + s.cy + s.press;
      s.x += (g.x - s.x) * a;
      s.y += (g.y - s.y) * a;
      s.w += (g.w - s.w) * a;
      s.h += (g.h - s.h) * a;
      s.r += (g.r - s.r) * a;
      s.cx += (p.x - s.cx) * b;
      s.cy += (p.y - s.cy) * b;
      s.press += (p.down - s.press) * lerpK(0.35, dt);
      paint();
      const after = s.x + s.y + s.w + s.h + s.r + s.cx + s.cy + s.press;
      // Run while anything still moves; pointer, scroll and press events restart it.
      if (Math.abs(after - before) > 0.02) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => {
      if (!raf && shown) raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        if (shown) hide();
        return;
      }
      p.x = e.clientX;
      p.y = e.clientY;
      if (st.track) apply(stateFor(e.target as Element, p.x, p.y));
      if (!shown) {
        shown = true;
        apply(stateFor(e.target as Element, p.x, p.y));
        const g = goalFor(st, p.x, p.y);
        Object.assign(s, { x: g.x, y: g.y, w: g.w, h: g.h, r: g.r, cx: p.x, cy: p.y });
        paint();
        el.dataset.on = "true";
      }
      kick();
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      apply(stateFor(e.target as Element, e.clientX, e.clientY));
      kick();
    };
    const hide = () => {
      shown = false;
      el.dataset.on = "false";
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) hide();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.down = 1;
      kick();
    };
    const up = () => {
      p.down = 0;
      kick();
    };
    // The page can move under a still pointer (scroll, route change): read what is there now.
    const onScroll = () => {
      if (!shown) return;
      reread = true;
      kick();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("blur", hide);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("cn:route", onScroll);
    window.addEventListener("cn:transition-end", onScroll);
    html.classList.add("has-cursor");

    // Magnetic buttons, from saketjs (loaded on demand); re-bound after each route change.
    let cancelled = false;
    let destroyMagnet = () => {};
    // saketjs marks each button it binds; binding one React has not hydrated yet
    // (a section still streaming in) would make hydration fail, so wait for them.
    const hydrated = () => Array.from(document.querySelectorAll("[data-magnetic]")).every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber$")));
    const bind = (tries = 0): Promise<void> => {
      if (!hydrated() && tries < 40) return new Promise((r) => window.setTimeout(() => r(bind(tries + 1)), 250));
      return import("saketjs").then(({ default: Saket }) => {
        if (cancelled) return;
        destroyMagnet();
        destroyMagnet = Saket.magnet("[data-magnetic]", { strength: 0.28, radius: 36, ease: 0.9, scaleOnHover: 1.02 });
      });
    };
    magnetRef.current = { run: () => void bind() };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 800));
    idle(() => void bind());

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("blur", hide);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("cn:route", onScroll);
      window.removeEventListener("cn:transition-end", onScroll);
      html.classList.remove("has-cursor");
      destroyMagnet();
      magnetRef.current = null;
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      magnetRef.current?.run();
      window.dispatchEvent(new Event("cn:route"));
    }, 350);
    return () => clearTimeout(id);
  }, [pathname]);

  return (
    <div
      ref={root}
      className={styles.cursor}
      data-overlay
      aria-hidden
      data-on="false"
      data-kind="rest"
      data-dark="false"
      data-media="false"
    >
      <div data-grp className={styles.grp}>
        <span data-k className={`${styles.k} ${styles.tl}`} />
        <span data-k className={`${styles.k} ${styles.tr}`} />
        <span data-k className={`${styles.k} ${styles.bl}`} />
        <span data-k className={`${styles.k} ${styles.br}`} />
        <span className={styles.tri} />
      </div>
      <span data-pt className={styles.pt} />
      <span data-lb className={styles.lb} />
    </div>
  );
}
