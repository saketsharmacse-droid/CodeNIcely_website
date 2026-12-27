import { ButtonLink } from "@/components/ui/Button";
import type { Product } from "@/content/products";
import { Bullets } from "./Bullets";

/**
 * A product described in type. Product screenshots have not been supplied or
 * approved yet, so the plate describes rather than shows.
 */
export function SpecPlate({ p }: { p: Product }) {
  return (
    <article id={p.slug} className="grid-page gap-y-10 scroll-mt-28" aria-labelledby={`${p.slug}-name`}>
      <div className="col-span-full lg:col-span-5" data-reveal>
        <h3 id={`${p.slug}-name`} className="t-display text-display-l">
          {p.name}
        </h3>
        <p className="t-display mt-3 text-display-s text-[var(--on-surface-2)]">{p.tagline}</p>
        <p className="mt-6 measure">{p.description}</p>
        <div className="mt-8">
          <ButtonLink href={p.url} variant="secondary">
            Visit {p.domain}
          </ButtonLink>
        </div>
      </div>
      <div className="col-span-full lg:col-span-6 lg:col-start-7" data-reveal style={{ ["--reveal-delay" as string]: 120 }}>
        <dl className="grid grid-cols-[auto_1fr] border-y border-[var(--rule-strong)] text-small">
          {[
            ["Product", p.name],
            ["Domain", p.domain],
            ["Relationship", p.relationship],
            ["Covers", p.covers.join(" · ")],
          ].map(([k, v], i) => (
            <div key={k} className="contents">
              <dt className={`border-r border-[var(--rule)] px-3 py-2 text-[var(--on-surface-2)] ${i ? "border-t" : ""}`}>{k}</dt>
              <dd className={`px-3 py-2 ${i ? "border-t border-[var(--rule)]" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <p className="t-note mb-4 text-[var(--on-surface-2)]">Key features</p>
            <Bullets items={p.features} />
          </div>
          <div>
            <p className="t-note mb-4 text-[var(--on-surface-2)]">Benefits</p>
            <Bullets items={p.benefits} />
          </div>
        </div>
      </div>
    </article>
  );
}
