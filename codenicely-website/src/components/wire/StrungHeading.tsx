import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { StrungLineText } from "./StrungText";
import styles from "./wire.module.css";

export type StrungLineSpec = { text: string; em: number; hot?: string; indent?: boolean };

/**
 * A heading set in the claim face, one line per wire (StrungWires draws the
 * wires; place it in the same section). Each line carries its measured width
 * (em, Big Shoulders 800 capitals) so the type can be sized to the measure in
 * CSS alone: on wide screens every line shares the size that fits the
 * longest; on narrow ones each line fills the measure. Never clipped.
 */
export function StrungHeading({
  as: Tag = "h2",
  id,
  text,
  lines,
  className,
  cap = "11rem",
}: {
  as?: "h1" | "h2";
  id?: string;
  /** The heading as one sentence, for assistive tech. */
  text: string;
  lines: StrungLineSpec[];
  className?: string;
  /** Largest size on wide screens. */
  cap?: string;
}) {
  const longest = Math.max(...lines.map((l) => l.em + (l.indent ? 0.6 : 0)));
  return (
    <div className={styles.fit}>
      <Tag
        id={id}
        className={cn("t-claim", styles.strung, className)}
        data-strung
        data-cursor="pluck"
        style={{ ["--em-max" as string]: longest, ["--cap" as string]: cap } as CSSProperties}
      >
        <span className="sr-only">{text}</span>
        {lines.map((l) => (
          <StrungLineText
            key={l.text}
            text={l.text}
            hot={l.hot}
            className={l.indent ? styles.indent : undefined}
            style={{ ["--em" as string]: l.em } as CSSProperties}
          />
        ))}
      </Tag>
    </div>
  );
}
