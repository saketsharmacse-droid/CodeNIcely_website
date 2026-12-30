import { ButtonLink } from "@/components/ui/Button";
import { StringMap } from "@/components/strings/StringMap";
import { caseStudies } from "@/content/caseStudies";

/**
 * Selected work ↔ the stack each product actually runs on (as stated in
 * each official case study). Choosing a study pulls its strings taut.
 */
export function WorkMap() {
  const order: string[] = [];
  for (const c of caseStudies) for (const t of c.stack) if (!order.includes(t)) order.push(t);
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <StringMap
      label="Choose a case study"
      leftCaption="Client · sector"
      rightCaption="Built with"
      left={caseStudies.map((c) => ({ id: c.slug, label: c.client, meta: c.sector }))}
      right={order.map((t) => ({ id: slug(t), label: t }))}
      edges={Object.fromEntries(caseStudies.map((c) => [c.slug, c.stack.map(slug)]))}
      details={Object.fromEntries(
        caseStudies.map((c) => [
          c.slug,
          <div key={c.slug} className="grid-page gap-y-8">
            <div className="col-span-full lg:col-span-5">
              <p className="t-display text-display-s">{c.headline}</p>
              <p className="t-note mt-4 text-[var(--on-surface-2)]">
                {[c.location, c.engagement].filter(Boolean).join(" · ")}
              </p>
            </div>
            <dl className="col-span-full grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:col-span-5 lg:col-start-7">
              {c.metrics.map((m) => (
                <div key={m.label} className="flex flex-col-reverse gap-1 max-lg:justify-end border-l border-[var(--rule)] pl-3">
                  <dt className="t-note text-[var(--on-surface-2)]">{m.label}</dt>
                  <dd className="t-display t-tabular text-display-s">{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="col-span-full lg:col-span-1 lg:col-start-12 lg:justify-self-end">
              <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" aria-label={`Read the ${c.client} case study`}>
                Read
              </ButtonLink>
            </div>
          </div>,
        ]),
      )}
    />
  );
}
