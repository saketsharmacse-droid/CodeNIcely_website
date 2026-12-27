import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A small kicker above a heading, used only where it adds information (who a
 * page is for, a case study's sector, an error code). Plain sentence-case
 * text: no marker, no mono capitals.
 */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("t-kicker text-[var(--on-surface-2)]", className)}>{children}</p>;
}
