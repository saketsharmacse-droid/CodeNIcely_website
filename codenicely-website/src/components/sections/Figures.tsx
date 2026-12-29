import { Counter } from "@/components/motion/Counter";
import { figures } from "@/content/site";
import { cn } from "@/lib/cn";

/** The published figures, as the company counts them. */
export function Figures({ className }: { className?: string }) {
  return (
    <dl data-motion="figures" className={cn("grid grid-cols-2 border-t border-[var(--rule-strong)] lg:grid-cols-4", className)}>
      {figures.map((f, i) => (
        <div
          key={f.label}
          className={cn(
            "flex flex-col-reverse gap-2 border-b border-[var(--rule)] py-6 pr-4 lg:border-b-0",
            i % 2 === 1 && "pl-4 border-l border-[var(--rule)] lg:pl-6",
            i >= 2 && "lg:border-l lg:pl-6",
          )}
          data-reveal
          style={{ ["--reveal-delay" as string]: i * 80 }}
        >
          <dt className="t-note text-[var(--on-surface-2)]">{f.label}</dt>
          <dd className="t-display text-display-l leading-none">
            <Counter value={f.value} suffix={f.suffix} plain={"plain" in f && f.plain} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
