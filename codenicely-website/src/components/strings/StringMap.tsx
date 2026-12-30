"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadGsap, type Gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import styles from "./strings.module.css";

export type MapItem = { id: string; label: string; meta?: string };

type Props = {
  left: MapItem[];
  right: MapItem[];
  edges: Record<string, string[]>;
  details?: Record<string, ReactNode>;
  leftCaption: string;
  rightCaption: string;
  /** Accessible name for the selector group. */
  label: string;
  className?: string;
};

type Edge = { key: string; from: string; to: string; sag: number };

/**
 * Relationships drawn as strings. Every item on the left is tied to the
 * items it really uses on the right. Choosing one pulls its strings taut
 * and marks them; the rest hang slack. The relationships are also stated
 * in text (the detail panel), so nothing depends on seeing the lines.
 *
 * On a phone the two lists stand one above the other (strings.module.css) and
 * the strings run down a channel of their own beside them, never across a word.
 */
export function StringMap({ left, right, edges, details, leftCaption, rightCaption, label, className }: Props) {
  const [active, setActive] = useState(left[0]?.id);
  const boxRef = useRef<HTMLDivElement>(null);
  const gsapRef = useRef<Gsap | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const leftRefs = useRef(new Map<string, HTMLElement>());
  const rightRefs = useRef(new Map<string, HTMLElement>());
  const geom = useRef(new Map<string, { x1: number; y1: number; x2: number; y2: number; bow?: number }>());
  const panelId = useId();
  const pathRefs = useRef(new Map<string, SVGPathElement>());

  // One record per string, with a resting slack that varies a little per string.
  const edgeList = useMemo<Edge[]>(
    () =>
      Object.entries(edges).flatMap(([from, tos], i) =>
        tos.map((to, j) => ({ key: `${from}->${to}`, from, to, sag: 26 + ((i * 7 + j * 11) % 5) * 6 })),
      ),
    [edges],
  );

  const drawEdge = useCallback((e: Edge, sag: number) => {
    const g = geom.current.get(e.key);
    const path = pathRefs.current.get(e.key);
    if (!g || !path) return;
    if (g.bow !== undefined) {
      // Stacked: the string bows out into its channel; slack and plucks only widen the bow a little.
      const x = Math.max(g.x1 - g.bow - sag * 0.22, -10).toFixed(1), y = (g.y2 - g.y1) * 0.12;
      path.setAttribute("d", `M${g.x1.toFixed(1)} ${g.y1.toFixed(1)}C${x} ${(g.y1 + y).toFixed(1)} ${x} ${(g.y2 - y).toFixed(1)} ${g.x2.toFixed(1)} ${g.y2.toFixed(1)}`);
      return;
    }
    const dx = g.x2 - g.x1;
    path.setAttribute(
      "d",
      `M${g.x1.toFixed(1)} ${g.y1.toFixed(1)}C${(g.x1 + dx * 0.42).toFixed(1)} ${(g.y1 + sag).toFixed(1)} ${(g.x2 - dx * 0.42).toFixed(1)} ${(g.y2 + sag).toFixed(1)} ${g.x2.toFixed(1)} ${g.y2.toFixed(1)}`,
    );
  }, []);

  // Current sag per string, tweened by GSAP.
  const sagState = useRef(new Map<string, { v: number }>());

  const measure = useCallback(() => {
    const box = boxRef.current;
    const svg = svgRef.current;
    if (!box || !svg) return;
    const b = box.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    // The stylesheet decides the layout; this only looks at where things ended up.
    const first = leftRefs.current.get(left[0]?.id ?? "")?.getBoundingClientRect();
    const last = leftRefs.current.get(left[left.length - 1]?.id ?? "")?.getBoundingClientRect();
    const answers = rightRefs.current.get(right[0]?.id ?? "")?.getBoundingClientRect();
    const stacked = !!last && !!answers && answers.top >= last.bottom;
    for (const e of edgeList) {
      const l = leftRefs.current.get(e.from)?.getBoundingClientRect();
      const r = rightRefs.current.get(e.to)?.getBoundingClientRect();
      if (!l || !r) continue;
      if (stacked && first) {
        // Longer strings bow wider, so they lie side by side instead of on top of each other.
        const x = l.left - b.left - 8, y1 = l.top + l.height / 2 - b.top, y2 = r.top + r.height / 2 - b.top;
        geom.current.set(e.key, { x1: x, y1, x2: x, y2, bow: (x + 4) * (0.35 + 0.8 * Math.min(1, (y2 - y1) / Math.max(1, b.bottom - first.top))) });
        drawEdge(e, sagState.current.get(e.key)?.v ?? e.sag);
        continue;
      }
      geom.current.set(e.key, {
        x1: l.right - b.left + 6,
        y1: l.top + l.height / 2 - b.top,
        x2: r.left - b.left - 6,
        y2: r.top + r.height / 2 - b.top,
      });
      drawEdge(e, sagState.current.get(e.key)?.v ?? e.sag);
    }
  }, [drawEdge, edgeList, left, right]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (boxRef.current) ro.observe(boxRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  // Tighten the active item's strings; let the others hang.
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const apply = (gsap: Gsap | null) => {
      for (const e of edgeList) {
        const s = sagState.current.get(e.key) ?? { v: e.sag };
        sagState.current.set(e.key, s);
        const on = e.from === active;
        const target = on ? 0 : e.sag;
        gsap?.killTweensOf(s);
        if (reduce || !gsap) {
          s.v = target;
          drawEdge(e, s.v);
        } else {
          gsap.to(s, {
            v: target,
            duration: on ? 1.3 : 0.7,
            ease: on ? "elastic.out(1, 0.3)" : "power2.out",
            onUpdate: () => drawEdge(e, s.v),
          });
        }
      }
    };
    if (reduce) {
      apply(null);
      return;
    }
    if (gsapRef.current) {
      apply(gsapRef.current);
      return;
    }
    // First run: draw the resting state at once, then animate from then on.
    apply(null);
    loadGsap().then(({ gsap }) => {
      gsapRef.current = gsap;
    });
  }, [active, drawEdge, edgeList]);

  // Pluck strings: a light one when the pointer passes over an item, a strong
  // one on every click (including on the item that is already chosen), so the
  // strings answer every time, not only when the selection changes.
  const flick = useRef(1);
  const pluck = (match: (e: Edge) => boolean, strength = 10) => {
    const gsap = gsapRef.current;
    if (!gsap || prefersReducedMotion()) return;
    flick.current = -flick.current;
    for (const e of edgeList) {
      if (!match(e)) continue;
      const s = sagState.current.get(e.key);
      if (!s) continue;
      const base = e.from === active ? 0 : e.sag;
      gsap.killTweensOf(s);
      s.v = base + strength * flick.current;
      gsap.to(s, { v: base, duration: 1.6, ease: "elastic.out(1.3, 0.18)", onUpdate: () => drawEdge(e, s.v) });
    }
  };
  const choose = (id: string) => {
    if (id === active) pluck((e) => e.from === id, 26);
    else setActive(id);
  };

  const linked = new Set(edges[active ?? ""] ?? []);

  return (
    <div className={cn(styles.map, className)}>
      <div ref={boxRef} className={styles.mapGrid}>
        <svg ref={svgRef} className={styles.mapSvg} aria-hidden>
          {edgeList.map((e) => (
            <path
              key={e.key}
              ref={(el) => {
                if (el) pathRefs.current.set(e.key, el);
                else pathRefs.current.delete(e.key);
              }}
              className={styles.mapPath}
              data-on={e.from === active ? "1" : "0"}
            />
          ))}
        </svg>

        <div className={styles.mapCol}>
          <p className={cn("t-note", styles.mapCaption)}>{leftCaption}</p>
          <div role="group" aria-label={label} className={styles.mapLeft}>
            {left.map((it) => (
              <button
                key={it.id}
                type="button"
                ref={(el) => {
                  if (el) leftRefs.current.set(it.id, el);
                  else leftRefs.current.delete(it.id);
                }}
                aria-pressed={it.id === active}
                aria-controls={details ? panelId : undefined}
                className={styles.mapLeftItem}
                data-cursor="pluck"
                onClick={() => choose(it.id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && pluck((x) => x.from === it.id)}
              >
                <span className={cn("t-display", styles.mapLeftLabel)}>{it.label}</span>
                {it.meta && <span className={cn("t-note", styles.mapMeta)}>{it.meta}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className={cn(styles.mapCol, styles.mapRightCol)}>
          <p className={cn("t-note", styles.mapCaption)}>{rightCaption}</p>
          <ul className={styles.mapRight}>
            {right.map((it) => (
              <li
                key={it.id}
                ref={(el) => {
                  if (el) rightRefs.current.set(it.id, el);
                  else rightRefs.current.delete(it.id);
                }}
                className={cn("t-note", styles.mapRightItem)}
                data-cursor="pluck"
                data-on={linked.has(it.id) ? "1" : "0"}
                onPointerEnter={(e) => e.pointerType === "mouse" && pluck((x) => x.to === it.id)}
                onPointerDown={() => pluck((x) => x.to === it.id, 18)}
              >
                {it.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {details && active && (
        <div id={panelId} className={styles.mapDetail} aria-live="polite">
          {details[active]}
        </div>
      )}
    </div>
  );
}
