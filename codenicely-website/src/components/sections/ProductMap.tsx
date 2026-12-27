import { ButtonLink } from "@/components/ui/Button";
import { StringMap } from "@/components/strings/StringMap";
import { productCapabilities, products } from "@/content/products";

/** Products ↔ what they cover, drawn as strings. */
export function ProductMap() {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <StringMap
      label="Choose a product"
      leftCaption="Product"
      rightCaption="What it covers"
      left={products.map((p) => ({ id: p.slug, label: p.name, meta: p.relationship }))}
      right={productCapabilities.map((c) => ({ id: slug(c), label: c }))}
      edges={Object.fromEntries(products.map((p) => [p.slug, p.covers.map(slug)]))}
      details={Object.fromEntries(
        products.map((p) => [
          p.slug,
          <div key={p.slug} className="grid-page gap-y-6">
            <div className="col-span-full lg:col-span-5">
              <p className="t-display text-display-s">{p.tagline}</p>
              <p className="mt-3 text-[var(--on-surface-2)] measure">{p.description}</p>
            </div>
            <div className="col-span-full lg:col-span-4 lg:col-start-7">
              <p className="t-note mb-3 text-[var(--on-surface-2)]">Key features</p>
              <ul className="space-y-1.5 text-small">
                {p.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex gap-3">
                    <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-[var(--rule-strong)]" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-full lg:col-span-2 lg:col-start-11 lg:justify-self-end">
              <ButtonLink href={p.url} variant="quiet">
                {p.domain}
              </ButtonLink>
            </div>
          </div>,
        ]),
      )}
    />
  );
}
