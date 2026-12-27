import type { CSSProperties } from "react";
import { lettersOf } from "@/lib/wire/strung";
import { cn } from "@/lib/cn";
import styles from "./wire.module.css";

/**
 * One line of strung type, rendered on the server: every letter is its own
 * box (so the wire can carry it), followed by a zero-size baseline marker.
 * The line is hidden from assistive tech; the heading that contains it
 * carries the full sentence once, as real text (see the hero).
 */
export function StrungLineText({
  text,
  hot,
  className,
  style,
}: {
  text: string;
  hot?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span data-line aria-hidden className={cn(styles.line, className)} style={style}>
      {lettersOf(text, hot).map((l, i) =>
        l.space ? (
          <span key={i} data-ch className={styles.sp}>
            {"\u00a0"}
          </span>
        ) : (
          <span key={i} data-ch data-hot={l.hot ? "" : undefined} className={styles.ch}>
            {l.ch}
          </span>
        ),
      )}
      <span data-baseline className={styles.baseline} />
    </span>
  );
}
