import { keepTail } from "@/lib/typeset";
import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";
import { CastType } from "@/components/motion/CastType";
import { cn } from "@/lib/cn";

type Props = {
  title: ReactNode;
  intro?: ReactNode;
  /** A short kicker, only when it carries information the heading does not. */
  kicker?: string;
  as?: "h1" | "h2";
  size?: "l" | "m";
  /** Set false for a heading that can sit in the first viewport, so it never waits on the reveal. */
  reveal?: boolean;
  /** The page's one cast-type headline (see components/motion/CastType). */
  cast?: boolean;
  className?: string;
  /** Id for the heading element itself (for aria-labelledby). Put it here, not on a span inside the title: the line split clones inner elements, ids and all. */
  id?: string;
  /** One of the few headings that shiver when touched (components/motion/Rattle). */
  rattle?: boolean;
  /** How the heading arrives below the first screen (docs/TYPOGRAPHY_SYSTEM.md, §3). Default: line masks. */
  voice?: "words" | "chars" | "weight" | "ink" | "read";
};

/**
 * A section heading: the title carries the hierarchy on its own, with an
 * optional introduction. No label column, no numbering, no ornament.
 */
export function SectionHeading({ title, intro, kicker, as: Tag = "h2", size = "l", reveal = true, cast = false, className, id, rattle = false, voice }: Props) {
  const r = reveal ? "" : undefined;
  return (
    <header className={cn("grid-page gap-y-6", className)}>
      <div className="col-span-full lg:col-span-10">
        {kicker && (
          <div className="mb-5" data-reveal={r}>
            <Eyebrow>{kicker}</Eyebrow>
          </div>
        )}
        <Tag id={id} data-rattle={rattle ? "" : undefined} data-voice={voice} className={cn("t-display", size === "l" ? "text-display-l" : "text-display-m")} data-reveal={cast ? undefined : r}>
          {cast ? <CastType>{title}</CastType> : typeof title === "string" ? keepTail(title) : title}
        </Tag>
        {intro && (
          <div className="mt-6 text-lead text-[var(--on-surface-2)] measure-lead" data-reveal={r} style={{ ["--reveal-delay" as string]: 120 }}>
            {intro}
          </div>
        )}
      </div>
    </header>
  );
}
