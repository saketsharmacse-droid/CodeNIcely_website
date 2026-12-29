import { keepTail } from "@/lib/typeset";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { StackDiagram } from "@/components/pages/company/StackDiagram";
import { caseStudies, getCaseStudy } from "@/content/caseStudies";
import { site } from "@/content/site";
import type { Variant } from "@/components/three/ContextScene";
import { CountText } from "@/components/motion/CountText";

/** Each case study opens on the world its product serves (no product screens). */
const sceneFor: Record<string, Variant> = {
  vahak: "loadboard",
  cashpo: "paperless",
  gimbooks: "shop",
  healthpotli: "pharmacy",
};

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) return {};
  return {
    title: `${c.client} Case Study`,
    description: `${c.summary} ${c.headline}`,
    alternates: { canonical: `/case-studies/${c.slug}` },
  };
}

function Bullets({ items, small = false }: { items: string[]; small?: boolean }) {
  return (
    <ul className={`divide-y divide-[var(--rule)] border-y border-[var(--rule)] ${small ? "text-small text-[var(--on-surface-2)]" : ""}`}>
      {items.map((t) => (
        <li key={t} className="flex gap-4 py-3">
          <span aria-hidden className="mt-[0.75em] h-px w-4 shrink-0 bg-[var(--rule-strong)]" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** A leading published figure ("8 lakh+", "1M+", "#1", "100%") and the words after it. */
const FIGURE = /^(#?\d[\d,.]*(?:\s?(?:lakh|crore))?[MK]?\+?%?)\s+(.+)$/i;

/**
 * Business impact as a ledger: each published figure set in the display face
 * on a shared column, its caption beside it. Lines with no leading figure
 * ("VC backing from…") run across both columns. Wording is unchanged.
 */
function Ledger({ items }: { items: string[] }) {
  return (
    <ul data-motion="ledger" className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 border-t border-[var(--rule-strong)] sm:gap-x-10">
      {items.map((t) => {
        const m = FIGURE.exec(t);
        return (
          <li key={t} className="relative col-span-2 grid grid-cols-subgrid items-baseline py-4 lg:py-5">
            <span data-rule aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[var(--rule)]" />
            {m ? (
              <>
                <span className="ledger-fig-mask">
                  <span data-fig className="t-display t-tabular text-display-m leading-none whitespace-nowrap">{m[1]}</span>
                </span>
                <span data-cap>{m[2]}</span>
              </>
            ) : (
              <span data-cap className="col-span-2 font-medium">{t}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The four published studies are prerendered (generateStaticParams). With
 * Partial Prefetching on, params are awaited inside <Suspense> so any other
 * path gets an instant shell and then a 404, per the Next 16 guidance.
 */
export default function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  return (
    <Suspense fallback={<div data-surface="bone" className="min-h-[80svh]" aria-busy="true" />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/case-studies/[slug]">["params"] }) {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) notFound();

  const i = caseStudies.findIndex((s) => s.slug === c.slug);
  const next = caseStudies[(i + 1) % caseStudies.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: "Case Studies", item: `${site.url}/case-studies` },
      { "@type": "ListItem", position: 3, name: c.client, item: `${site.url}/case-studies/${c.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        scene={sceneFor[c.slug] ?? "cards"}
        eyebrow={`Case study · ${c.sector}`}
        title={`${c.client} Case Study`}
        intro={c.headline}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <Link href="/case-studies" className="link-u font-medium inline-flex min-h-11 items-center gap-2">
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> All case studies
          </Link>
          {c.website && (
            <ButtonLink href={c.website} variant="quiet">
              Visit {c.client}
            </ButtonLink>
          )}
        </div>
      </PageHeader>

      {/* Published figures */}
      <section data-surface="bone" aria-label={`${c.client} in figures`}>
        <div className="container-page pb-[clamp(3rem,6vw,5rem)]">
          <dl className="grid grid-cols-2 border-t border-[var(--rule-strong)] lg:grid-cols-4">
            {c.metrics.map((m, k) => (
              <div
                key={m.label}
                className={`flex flex-col-reverse gap-2 border-b border-[var(--rule)] py-6 pr-4 lg:border-b-0 ${k % 2 === 1 ? "border-l pl-4 lg:pl-6" : ""} ${k >= 2 ? "lg:border-l lg:pl-6" : ""}`}
                data-reveal
                style={{ ["--reveal-delay" as string]: k * 70 }}
              >
                <dt className="t-note text-[var(--on-surface-2)]">{m.label}</dt>
                <dd className="t-display t-tabular text-display-l leading-none"><CountText value={m.value} /></dd>
              </div>
            ))}
          </dl>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
            {c.tags.map((t) => (
              <li key={t} className="t-note rounded-[var(--radius-control)] px-2.5 py-1.5 shadow-[inset_0_0_0_1px_var(--rule-strong)]">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 01 Context */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <div aria-hidden className="h-px bg-[var(--rule)]" />
          <div className="grid-page mt-10 gap-y-6">
            <h2 className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3" data-reveal>
              Context
            </h2>
            <p data-voice="read" className="t-display col-span-full text-display-s lg:col-span-8 lg:col-start-4" data-reveal>
              {c.context}
            </p>
          </div>
        </div>
      </section>

      {/* 02 Challenge */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page grid-page gap-y-12">
          <div className="col-span-full lg:col-span-5">
            <SectionHeading voice="words" title="The Challenge" intro={c.challenge} size="m" className="lg:[&>div]:col-span-full" />
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7 lg:pt-4" data-reveal>
            <h3 className="t-note mb-4 text-[var(--on-surface-2)]">Requirements</h3>
            <Bullets items={c.requirements} />
          </div>
        </div>
      </section>

      {/* 03 Solution */}
      <section data-surface="bone" className="section-y">
        <div className="container-page grid-page gap-y-12">
          <div className="col-span-full lg:col-span-5">
            <SectionHeading title="Our Solution" intro={c.solutionIntro} size="m" className="lg:[&>div]:col-span-full" />
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7 lg:pt-4" data-reveal>
            <h3 className="t-note mb-4 text-[var(--on-surface-2)]">Core platform features</h3>
            <Bullets items={c.features} />
          </div>
        </div>
      </section>

      {/* 04 Engineering + impact */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="weight" title="What it took, and what it did." size="m" />
          <div className="grid-page mt-12 gap-y-14">
            <div className="col-span-full md:col-span-8 lg:col-span-6 lg:col-start-7 lg:row-start-1">
              <h3 className="t-note mb-4 text-[var(--on-surface-2)]" data-reveal>Business impact</h3>
              <Ledger items={c.impact} />
            </div>
            <div className="col-span-full md:col-span-8 lg:col-span-4 lg:row-start-1" data-reveal>
              <h3 className="t-note mb-4 text-[var(--on-surface-2)]">Technical achievement</h3>
              <Bullets items={c.engineering} small />
            </div>
          </div>
        </div>
      </section>

      {/* 05 Stack + team */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="chars" title="Built with" size="m" />
          <div className="grid-page mt-12 gap-y-12">
            <div className="col-span-full lg:col-span-6 lg:col-start-4" data-reveal>
              <StackDiagram client={c.client} stack={c.stack} />
            </div>
            <dl className="col-span-full grid content-start gap-5 lg:col-span-3 lg:col-start-10" data-reveal>
              {[
                { k: "Team composition", v: c.team },
                { k: "Methodology", v: c.methodology },
                { k: "Our role", v: c.role },
                ...(c.engagement ? [{ k: "Duration", v: c.engagement }] : []),
              ].map((r) => (
                <div key={r.k} className="border-t border-[var(--rule-strong)] pt-3">
                  <dt className="t-note text-[var(--on-surface-2)]">{r.k}</dt>
                  <dd className="mt-1">{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 06 Client testimonial */}
      {c.quote && (
        <section data-surface="bone" className="section-y">
          <div className="container-page grid-page gap-y-8">
            <p className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3" data-reveal>
              Client testimonial
            </p>
            <figure className="col-span-full lg:col-span-8 lg:col-start-4" data-reveal>
              <blockquote className="t-display text-display-m">
                <span aria-hidden>&ldquo;</span>
                {keepTail(c.quote.text, 14)}
                <span aria-hidden>&rdquo;</span>
              </blockquote>
              <figcaption className="t-note mt-8 text-[var(--on-surface-2)]">— {c.quote.attribution}</figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* Next study */}
      <nav data-surface="carbon" aria-label="Next case study">
        <Link
          href={`/case-studies/${next.slug}`}
          className="container-page group grid-page gap-y-3 py-[clamp(3rem,7vw,6rem)]"
        >
          <span className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3">Next case study</span>
          <span className="col-span-full flex items-end justify-between gap-6 lg:col-span-9">
            <span>
              <span className="go-title t-display block text-display-l">{next.client}</span>
              <span className="t-note mt-3 block text-[var(--on-surface-2)]">{next.sector}</span>
            </span>
            <ArrowRight
              size={36}
              strokeWidth={1.25}
              aria-hidden
              className="mb-2 shrink-0 transition-transform group-hover:translate-x-2"
            />
          </span>
        </Link>
      </nav>

      <ClosingCta />
    </>
  );
}
