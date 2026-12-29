import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./words.module.css";

export { stage, styles as words };

/**
 * One stop of a world: a stretch of page during which the camera stands
 * somewhere and these words stand there with it. `set`: how many metres away.
 */
export function Stop({ beat, side = "left", set = 6, long, brief, as: As = "div", at, className, words, children, style }: { beat: string; side?: "left" | "right" | "wide"; set?: number; long?: boolean; brief?: boolean; as?: "div" | "article" | "li" | "section"; at?: "top" | "low" | "mid"; className?: string; words?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <As data-beat={beat} data-side={side} className={cn(stage.stop, long && stage.long, brief && styles.brief, className)} style={style}>
      <div data-hold className={cn(stage.hold, side === "right" && styles.right, side === "wide" && styles.wide)}>
        <div data-set={set} className={cn(styles.words, at === "low" && styles.low, at === "mid" && styles.mid, words)}>
          {children}
        </div>
      </div>
    </As>
  );
}

/** Hyphenated words stay in one piece. */
export const whole = (t: string) =>
  t.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="whitespace-nowrap">{w}</span>
    </Fragment>
  ));
