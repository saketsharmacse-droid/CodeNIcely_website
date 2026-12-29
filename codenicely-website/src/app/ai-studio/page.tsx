import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { WordFill } from "@/components/motion/WordFill";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Bullets } from "@/components/pages/services/Bullets";
import { pillars, offerings, techStack, principles } from "@/content/services";
import { products } from "@/content/products";
import { manifesto } from "@/content/company";
import { aiStudioPage, enterprisePage, offeringsPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: aiStudioPage.metaTitle,
  description: aiStudioPage.metaDescription,
  alternates: { canonical: "/ai-studio" },
};

const aiPillar = pillars.find((p) => p.code === "03")!;
const aiOfferings = offerings.filter((o) => ["A", "E", "F"].includes(o.code));
const aiProducts = products.filter((p) => p.covers.includes("Applied AI"));
const belief = manifesto.beliefs[1];
const aiEnabled = principles[0];
const aiStack = techStack.find((g) => g.group === "AI / ML");

export default function AiStudioPage() {
  return (
    <>
      <PageHeader
        scene="pipeline"
        surface="forge"
        title={
          <>
            AI <span className="mark" data-draw>Studio</span>
          </>
        }
        intro={aiStudioPage.metaDescription}
      >
        <CtaPair />
      </PageHeader>

      {/* 01 — Where AI goes to work */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={aiPillar.title} intro={aiPillar.description} reveal={false} />
          <div className="mt-14 grid-page gap-y-10">
            <div className="col-span-full lg:col-span-3" data-reveal>
              <p className="t-note mb-3 text-[var(--on-surface-2)]">Outcomes</p>
              <Bullets items={aiPillar.outcomes} />
            </div>
            <ul data-motion="decode" className="col-span-full grid gap-px bg-[var(--rule)] sm:grid-cols-2 lg:col-span-9" data-reveal>
              {enterprisePage.aiCapabilities.map((c) => (
                <li key={c.capability} className="bg-[var(--color-bone)] py-6 sm:px-6 sm:odd:pl-0">
                  <h3 data-decode className="t-display text-display-s">{c.capability}</h3>
                  <p className="mt-2 text-small text-[var(--on-surface-2)]">{c.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 02 — Ways to work with us */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="chars" title="AI offerings" size="m" />
          <ul data-motion="decode" className="mt-14 grid gap-x-[var(--gutter)] gap-y-12 lg:grid-cols-3">
            {aiOfferings.map((o, i) => (
              <li key={o.code} className="flex flex-col border-t border-[var(--rule-strong)] pt-6" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                <h3 data-decode className="t-display text-display-s">{o.title}</h3>
                <p className="mt-2 text-[var(--on-surface-2)]">{o.description}</p>
                <Bullets className="mt-5" items={o.features} />
                <Link href={`/offerings#offering-${o.code.toLowerCase()}`} className="link-u mt-6 inline-flex items-center gap-2 font-medium">
                  More on this offering <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 — AI in our own products */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading
            title="AI-powered products"
            intro="Products from our portfolio with applied AI in their feature list."
            size="m"
          />
          <ul className="mt-14 grid gap-x-[var(--gutter)] gap-y-14 md:grid-cols-2">
            {aiProducts.map((p) => (
              <li key={p.slug} className="border-t border-[var(--rule-strong)] pt-6" data-reveal>
                <p className="t-note text-[var(--on-surface-2)]">{p.relationship}</p>
                <h3 className="t-display mt-3 text-display-m">{p.name}</h3>
                <p className="t-display mt-2 text-display-s text-[var(--on-surface-2)]">{p.tagline}</p>
                <p className="mt-4 measure">{p.description}</p>
                <Bullets className="mt-6" items={p.features.filter((f) => /AI|automat/i.test(f))} />
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href={`/our-products#${p.slug}`} variant="secondary">
                    Specification
                  </ButtonLink>
                  <ButtonLink href={p.url} variant="quiet">
                    {p.domain}
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — Belief and tools */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading voice="weight" title={belief.title} size="m" />
          <div className="grid-page mt-10">
            <WordFill className="t-display col-span-full text-display-m lg:col-span-9 lg:col-start-4" text={belief.body} />
          </div>
          <div aria-hidden className="mt-20 h-px bg-[var(--rule)]" />
          <div className="mt-8 grid-page gap-y-8">
            <p className="col-span-full text-[var(--on-surface-2)] lg:col-span-3" data-reveal>
              {aiEnabled.body}
            </p>
            <div className="col-span-full lg:col-span-9" data-reveal>
              {aiStack && (
                <p className="t-display text-display-s">
                  <span className="t-note mr-3 align-middle text-[var(--on-surface-2)]">{aiStack.group}</span>
                  {aiStack.items.join(" / ")}
                </p>
              )}
              <h3 className="t-label mt-10 text-[var(--on-surface-2)]">{offeringsPage.aiToolsTitle}</h3>
              <ul data-motion="run" className="mt-4 flex flex-wrap gap-2">
                {offeringsPage.aiTools.map((t) => (
                  <li key={t} className="t-note rounded-[var(--radius-control)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--rule-strong)]">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta title={aiStudioPage.closingTitle} />
    </>
  );
}
