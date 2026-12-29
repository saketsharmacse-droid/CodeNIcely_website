import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { ProductMap } from "@/components/sections/ProductMap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpecPlate } from "@/components/pages/services/SpecPlate";
import { products, productsIntro } from "@/content/products";
import { productsPage } from "@/content/pagesServices";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: productsPage.metaTitle,
  description: productsPage.metaDescription,
  alternates: { canonical: "/our-products" },
};

export default function OurProductsPage() {
  return (
    <>
      <PageHeader
        scene="devices"
        title={productsPage.title}
        intro={
          <>
            <p className="t-display text-display-s text-[var(--on-surface)]">{productsIntro.title}</p>
            <p className="mt-4">{productsIntro.body}</p>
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

      {/* 01 — Map */}
      <section data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words"
            title="What each product covers"
            intro="Choose a product to pull its strings taut — click again to pluck them. Each capability comes from the product’s own feature list."
            size="m"
          />
          <div className="mt-14">
            <ProductMap />
          </div>
        </div>
      </section>

      {/* 02 — Spec sheets */}
      {products.map((p, i) => (
        <section key={p.slug} data-surface={i % 2 ? "bone-2" : "bone"} className={cn("section-y")}>
          <div className="container-page">
            {i === 0 && <div aria-hidden className="mb-12 h-px bg-[var(--rule)]" />}
            <SpecPlate p={p} />
          </div>
        </section>
      ))}

      <ClosingCta title={productsPage.closingTitle} />
    </>
  );
}
