import { cn } from "@/lib/cn";

/** A plain list with drawn dash markers. */
export function Bullets({ items, className, small = true }: { items: readonly string[]; className?: string; small?: boolean }) {
  return (
    <ul className={cn("space-y-2", small && "text-small", className)}>
      {items.map((f) => (
        <li key={f} className="flex gap-3">
          <span aria-hidden className="mt-[0.72em] h-px w-3 shrink-0 bg-[var(--rule-strong)]" />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}
