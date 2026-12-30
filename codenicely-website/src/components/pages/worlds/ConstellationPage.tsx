import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ProductMap } from "@/components/sections/ProductMap";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { productsPage as page } from "@/content/pagesServices";
import { products, productsIntro as intro } from "@/content/products";
import { cn } from "@/lib/cn";
import { High, Stop, words } from "./parts";
import styles from "./constellation.module.css";

/** /our-products, "The product constellation": four products, four installations. World: world/worlds/constellation.ts. */
export function ConstellationPage() {
  return (
    <World name="constellation" stills={["arrival", ...products.flatMap((p) => [p.slug, `${p.slug}-what`]), "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          title={page.title}
          intro={
            <>
              <p className={styles.promise}>{intro.title}</p>
              <p className="mt-4">{intro.body}</p>
            </>
          }
        >
          <nav aria-label="Products on this page">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {products.map((p) => (
                <li key={p.slug}>
                  <a href={`#${p.slug}`} className="link-u font-medium">
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </PageHeader>
      </div>

      {products.map((p) => (
        <section key={p.slug} id={p.slug} data-surface="carbon" className={styles.night} aria-labelledby={`${p.slug}-name`}>
          <Stop beat={p.slug} side="left" set={14} long>
            <h2 id={`${p.slug}-name`} className={words.claim}>
              {p.name}
            </h2>
            <p className={styles.tagline}>{p.tagline}</p>
            <p>{p.description}</p>
            <High items={[page.live, ...(p.stats ?? [])]} className={styles.stats} />
            <div className={styles.go}>
              <ButtonLink href={p.url} variant="secondary">
                Visit {p.domain}
              </ButtonLink>
            </div>
          </Stop>
          <Stop beat={`${p.slug}-what`} side="right" set={12} long>
            <div className={styles.sheet}>
              {[
                { t: page.features, items: p.features },
                { t: page.benefits, items: p.benefits },
              ].map((g) => (
                <div key={g.t}>
                  <h3>{g.t}</h3>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Stop>
        </section>
      ))}

      {/* The strings that show what each product covers. */}
      <section data-solid data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title="What each product covers" intro="Choose a product to pull its strings taut — click again to pluck them. Each capability comes from the product’s own feature list." size="m" />
          <div className="mt-14">
            <ProductMap />
          </div>
        </div>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta surface="carbon" title={page.closingTitle} body={page.closingBody} primary={page.cta} />
      </div>
    </World>
  );
}
