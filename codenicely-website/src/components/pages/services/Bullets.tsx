import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * A plain list with drawn dash markers. As the list comes into view each
 * dash draws from the left and its item settles in after it, one after
 * another (globals.css, "Drawn lists"); finished state without scripts or
 * under reduced motion.
 */
export function Bullets({ items, className, small = true }: { items: readonly string[]; className?: string; small?: boolean }) {
  return (
    <ul className={cn("bullets space-y-2", small && "text-small", className)} data-inview="">
      {items.map((f, i) => (
        <li key={f} className="flex gap-3" style={{ "--i": i } as CSSProperties}>
          <span aria-hidden className="mt-[0.72em] h-px w-3 shrink-0 bg-[var(--rule-strong)]" />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}
