import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { TensionRule } from "@/components/strings/TensionRule";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Bullets } from "@/components/pages/services/Bullets";
import { industries, industriesIntro } from "@/content/industries";
import { firstProject, youOwn } from "@/content/services";
import { site } from "@/content/site";
import { industriesPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: industriesIntro.title,
  description: industriesPage.metaDescription,
  alternates: { canonical: "/industries" },
};

/**
 * The index shows the places themselves: licensed photographs already used on
 * the home page (credits in public/world/CREDITS.md). They show the kind of
 * place, not a client.
 */
const photoFor: Record<string, { id: string; alt: string; focus?: string }> = {
  "metals-distribution": { id: "steel-coils", alt: "Rows of rolled steel coils in a dim warehouse." },
  "metal-fabrication": { id: "fabrication", alt: "A steel beam being ground, sparks flying." },
  "logistics-trucking": { id: "freight-trucks", alt: "Two cargo trucks on a wet mountain road." },
  "property-community-management": { id: "community", alt: "An aerial view of a suburban neighbourhood of houses and curving streets." },
};

export default function IndustriesPage() {
  return (
    <>
      <PageHeader
        scene="plinths"
        eyebrow="Industries · United States"
        title={industriesIntro.heading}
        intro={industriesIntro.intro}
      />

      {/* 01 — Industry index */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <TensionRule label="Four industries, one way of working" />
          <ol>
            {industries.map((ind, i) => (
              <li key={ind.slug} data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <Link
                  href={`/industries/${ind.slug}`}
                  className="group grid-page gap-y-4 border-b border-[var(--rule)] py-9 transition-colors hover:bg-[var(--color-bone-2)] lg:py-12"
                >
                  {photoFor[ind.slug] && (
                    <span className="col-span-full block overflow-hidden md:col-span-4 lg:col-span-3">
                      <picture>
                        <source type="image/avif" srcSet={`/world/${photoFor[ind.slug].id}-960.avif`} />
                        <img
                          src={`/world/${photoFor[ind.slug].id}-960.webp`}
                          alt={photoFor[ind.slug].alt}
                          width={960}
                          height={640}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[3/2] w-full object-cover grayscale-[35%] transition-[filter,transform] duration-500 group-hover:scale-[1.02] group-hover:grayscale-0"
                        />
                      </picture>
                    </span>
                  )}
                  <span className="col-span-full md:col-span-8 lg:col-span-4">
                    <span className="go-title t-display block text-display-m">{ind.market}</span>
                    <span className="mt-2 block text-small text-[var(--on-surface-2)]">{ind.summary}</span>
                  </span>
                  <span className="col-span-full md:col-span-8 md:col-start-5 lg:col-span-4 lg:col-start-8">
                    <span className="t-display block text-display-s">{ind.heading}</span>
                    <span className="t-note mt-4 block text-[var(--on-surface-2)]">{ind.highlights.join(" · ")}</span>
                  </span>
                  <span className="col-span-full inline-flex items-center gap-2 font-medium lg:col-span-1 lg:col-start-12 lg:justify-self-end lg:pt-2">
                    <span className="lg:sr-only">{industriesPage.cardCta}</span>
                    <ArrowRight aria-hidden size={20} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid-page gap-y-6" data-reveal>
            <p className="t-display col-span-full text-display-s lg:col-span-4">{industriesPage.notListedTitle}</p>
            <p className="col-span-full text-[var(--on-surface-2)] lg:col-span-4">{industriesPage.notListedBody}</p>
            <div className="col-span-full lg:col-span-4 lg:justify-self-end">
              <ButtonLink href={site.booking} variant="secondary">
                {industriesPage.notListedCta}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — How a first project runs */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title="How a first project runs" size="m" />
          <ol data-steps className="mt-14 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {firstProject.map((s, i) => (
              <li key={s.title} className="border-t border-[var(--rule-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: i * 80, ["--i" as string]: i }}>
                <p data-step-no className="t-label t-tabular text-[var(--on-surface-2)]">0{i + 1}</p>
                <h3 className="t-display mt-5 text-display-s">{s.title}</h3>
                <p className="mt-2 text-small text-[var(--on-surface-2)]">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 grid-page gap-y-6 border-t border-[var(--rule)] pt-8">
            <p className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3">You own</p>
            <Bullets className="col-span-full lg:col-span-9" items={youOwn} small={false} />
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
