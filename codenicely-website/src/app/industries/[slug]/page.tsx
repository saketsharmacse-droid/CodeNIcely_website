import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import type { Variant } from "@/components/three/ContextScene";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { FabricationPage } from "@/components/pages/worlds/FabricationPage";
import { IndustryPage as WorldPage, type Staging } from "@/components/pages/worlds/IndustryPage";
import { Bullets } from "@/components/pages/services/Bullets";
import { getIndustry, industries, industryFaq, proofOf } from "@/content/industries";
import { firstProject, youOwn } from "@/content/services";

/** Each industry page opens on a diorama of its own floor. */
const sceneFor: Record<string, Variant> = {
  "metals-distribution": "steel",
  "logistics-trucking": "logistics",
  "property-community-management": "property",
};

/** Where each industry's words stand in its world. */
const staging: Record<string, Staging> = {
  "metals-distribution": {
    world: "coilhall",
    pains: [["gut", "left"], ["landed", "right"], ["certs", "left"]],
    plan: ["plan", "left"],
    scope: [["cost", "right"], ["margin", "left"], ["remnants", "right"], ["filed", "left"]],
    how: ["how", "left"],
    dark: ["arrival", "gut", "landed", "certs", "plan"],
    set: 7,
  },
  "logistics-trucking": {
    world: "freight",
    pains: [["phones", "left"], ["nostatus", "right"], ["paper", "left"]],
    plan: ["plan", "left"],
    scope: [["board", "right"], ["driver", "left"], ["live", "right"], ["delivered", "left"]],
    how: ["how", "wide"],
    dark: ["arrival", "phones", "nostatus", "paper", "plan", "board", "driver"],
    set: 12,
  },
};

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) return {};
  return {
    title: ind.metaTitle,
    description: ind.metaDescription,
    alternates: { canonical: `/industries/${ind.slug}` },
  };
}

/**
 * The page reads `params` inside a Suspense boundary so a client navigation
 * can show the page frame at once (Next 16 instant navigation). Every slug
 * is prerendered by generateStaticParams, so a page load gets the full page.
 */
export default function IndustryPage({ params }: PageProps<"/industries/[slug]">) {
  return (
    <Suspense fallback={<div data-surface="bone" className="min-h-[80svh]" aria-busy="true" />}>
      <IndustryBody params={params} />
    </Suspense>
  );
}

async function IndustryBody({ params }: { params: PageProps<"/industries/[slug]">["params"] }) {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) notFound();
  if (ind.slug === "metal-fabrication") return <FabricationPage ind={ind} />;
  if (staging[ind.slug]) return <WorldPage ind={ind} at={staging[ind.slug]} />;

  const proof = proofOf(ind);
  const faq = industryFaq(ind);

  return (
    <>
      <PageHeader
        scene={sceneFor[ind.slug] ?? "stack"}
        eyebrow={ind.badge}
        title={ind.heading}
        intro={ind.intro}
      >
        <ul className="t-note mb-8 flex flex-wrap gap-x-8 gap-y-2">
          {ind.highlights.map((h) => (
            <li key={h}>
              {h}
            </li>
          ))}
        </ul>
        <CtaPair primary="Book a Free Consultation" />
      </PageHeader>

      {/* 01 — What goes wrong today */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title="Where the work gets stuck today" size="m" />
          <ol data-motion="cascade" className="mt-14 grid gap-x-[var(--gutter)] gap-y-10 md:grid-cols-3">
            {ind.pains.map((p, i) => (
              <li key={p.title} className="border-t border-[var(--rule-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                <h3 className="t-display text-display-s">{p.title}</h3>
                <p className="mt-3 text-small text-[var(--on-surface-2)]">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 — The first project */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title={ind.firstProject.title} intro={ind.firstProject.summary} />
          <div className="mt-14 grid-page gap-y-10">
            <div className="col-span-full lg:col-span-3" data-reveal>
              <p className="t-note text-[var(--on-surface-2)]">Timeline</p>
              <p className="t-display mt-2 text-display-s">{ind.firstProject.timeline}</p>
            </div>
            <div className="col-span-full lg:col-span-8 lg:col-start-5" data-reveal>
              <p className="t-note mb-4 text-[var(--on-surface-2)]">Scope</p>
              <ol className="border-t border-[var(--rule-strong)]">
                {ind.firstProject.scope.map((s) => (
                  <li key={s} className="flex gap-5 border-b border-[var(--rule)] py-4">
                    <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-[var(--rule-strong)]" />
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 03 — How it runs */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title="Fixed price, weekly demos, and you own it." size="m" />
          <ol data-steps className="mt-14 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {firstProject.map((s, i) => (
              <li key={s.title} className="border-t border-[var(--rule-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: i * 80, ["--i" as string]: i }}>
                <p data-step-no className="t-label t-tabular text-[var(--on-surface-2)]">0{i + 1}</p>
                <h3 className="t-display mt-5 text-display-s">{s.title}</h3>
                <p className="mt-2 text-small text-[var(--on-surface-2)]">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 grid-page gap-y-6">
            <p className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3">You own</p>
            <Bullets className="col-span-full lg:col-span-9" items={youOwn} small={false} />
          </div>

          <div aria-hidden className="mt-20 h-px bg-[var(--rule)]" />
          <ul className="mt-6 border-t border-[var(--rule-strong)]">
            {proof.map((c) => (
              <li key={c.name} className="grid-page gap-y-2 border-b border-[var(--rule)] py-6" data-reveal>
                <p className="t-display col-span-full text-display-s lg:col-span-4">{c.name}</p>
                <p className="t-note col-span-full pt-1 text-[var(--on-surface-2)] lg:col-span-3">{c.sector}</p>
                <p className="col-span-full lg:col-span-4">{c.built}</p>
                <p className="col-span-full lg:col-span-1 lg:justify-self-end">
                  {c.study ? (
                    <Link href={`/case-studies/${c.study}`} className="link-u font-medium whitespace-nowrap">
                      Case study
                    </Link>
                  ) : c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u font-medium inline-flex items-center gap-1 whitespace-nowrap">
                      Site <ArrowUpRight size={14} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — Questions */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page grid-page gap-y-10">
          <div className="col-span-full lg:col-span-4">
            <div data-reveal>
              <Eyebrow>Questions</Eyebrow>
            </div>
            <h2 data-voice="words" className="t-display mt-6 text-display-m" data-reveal>
              Before you call
            </h2>
          </div>
          <div className="col-span-full lg:col-span-8">
            {faq.map((f) => (
              <details key={f.q} className="group border-b border-[var(--rule-strong)] first:border-t">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="t-label text-[var(--on-surface-2)] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-6 text-[var(--on-surface-2)] measure">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="col-span-full">
            <Link href="/industries" className="link-u inline-flex items-center gap-2 font-medium">
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden /> All industries
            </Link>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
