import { Fragment, type CSSProperties, type ReactNode } from "react";
import { clientsNamed, host } from "@/content/clients";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./words.module.css";

export { stage, styles as words };

/**
 * One stop of a world: a stretch of page during which the camera stands
 * somewhere and these words stand there with it. `set`: how many metres away.
 * `ground`: whether the picture is dark or light here, where that differs from the
 * section around it.
 */
export function Stop({ beat, side = "left", set = 6, long, brief, as: As = "div", at, ground, className, words, children, style }: { beat: string; side?: "left" | "right" | "wide"; set?: number; long?: boolean; brief?: boolean; as?: "div" | "article" | "li" | "section"; at?: "top" | "low" | "mid"; ground?: "carbon" | "bone"; className?: string; words?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <As data-beat={beat} data-side={side} data-surface={ground} className={cn(stage.stop, long && stage.long, brief && styles.brief, className)} style={style}>
      <div data-hold className={cn(stage.hold, side === "right" && styles.right, side === "wide" && styles.wide)}>
        <div data-set={set} className={cn(styles.words, at === "low" && styles.low, at === "mid" && styles.mid, words)}>
          {children}
        </div>
      </div>
    </As>
  );
}

/** A client's story as the page tells it: what was needed, what was built, what came of it. */
export const Facts = ({ items }: { items: { t: string; d: string | string[] }[] }) => (
  <dl className={styles.facts}>
    {items.map((f) => (
      <div key={f.t}>
        <dt>{f.t}</dt>
        {(Array.isArray(f.d) ? f.d : [f.d]).map((d) => (
          <dd key={d}>{d}</dd>
        ))}
      </div>
    ))}
  </dl>
);
/** Clients by name, each with what was built for it and where to look it up. */
export const Roll = ({ names, className }: { names: readonly string[]; className?: string }) => (
  <ul className={cn(styles.roll, className)}>
    {clientsNamed(names).map((c) => (
      <li key={c.name}>
        <h3>{c.name}</h3>
        <p>{c.sector}</p>
        <p>
          <span className="sr-only">What we built: </span>
          {c.built}
        </p>
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u">
          {host(c.url)}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
    ))}
  </ul>
);
/** Short promises in a row. */
export const High = ({ items, className }: { items: readonly string[]; className?: string }) => (
  <ul className={cn(styles.high, className)}>
    {items.map((h) => (
      <li key={h} className="flex items-center gap-2">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-ember)]" />
        {h}
      </li>
    ))}
  </ul>
);
/** A few large figures with what each one means. */
export const Tally = ({ items, className }: { items: readonly { value: string; label: string; note?: string }[]; className?: string }) => (
  <dl className={cn(styles.tally, className)}>
    {items.map((f, i) => (
      <div key={f.label} style={{ "--i": i } as CSSProperties}>
        <dt>{f.label}</dt>
        <dd className="t-tabular">{f.value}</dd>
        {f.note && <dd>{f.note}</dd>}
      </div>
    ))}
  </dl>
);

/** Hyphenated words stay in one piece. */
export const whole = (t: string) =>
  t.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="whitespace-nowrap">{w}</span>
    </Fragment>
  ));

/** A wide stop: a title above the scene and several short columns below it. */
export function Cols({ beat, set, title, intro, items, long = true, className }: { beat: string; set: number; title: ReactNode; intro?: string; items: readonly { title: string; body?: string; items?: readonly string[] }[]; long?: boolean; className?: string }) {
  return (
    <div data-beat={beat} data-side="wide" className={cn(stage.stop, long && stage.long, className)}>
      <div data-hold className={cn(stage.hold, styles.row)}>
        <div data-set={set} className={cn(styles.words, styles.over)}>
          <h2 className={styles.claim}>{title}</h2>
          {intro && <p>{intro}</p>}
        </div>
        <dl className={styles.cols} style={{ "--n": Math.min(items.length, 4) } as CSSProperties}>
          {items.map((g, i) => (
            <div key={g.title} data-set={set} style={{ "--i": i } as CSSProperties}>
              <dt>{g.title}</dt>
              {g.body && <dd>{g.body}</dd>}
              {g.items && (
                <dd>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
