import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { Figures } from "@/components/sections/Figures";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Bullets } from "@/components/pages/services/Bullets";
import { pillars, transformationSteps, guarantees } from "@/content/services";
import { dtPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: dtPage.metaTitle,
  description: dtPage.metaDescription,
  alternates: { canonical: "/digital-transformation" },
};

export default function DigitalTransformationPage() {
  return (
    <>
      <PageHeader
        scene="migration"
        surface="forge"
        title={
          <>
            Modernize How Your <span className="mark" data-draw>Business Runs</span>
          </>
        }
        intro={dtPage.intro}
      >
        <CtaPair primary={dtPage.primaryCta} />
      </PageHeader>

      {/* 01 — Six pillars */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={dtPage.pillarsTitle} intro={dtPage.pillarsIntro} />
          <ol data-rules data-motion="focus" className="mt-14 border-t border-[var(--rule-strong)]">
            {pillars.map((p, i) => (
              <li
                key={p.code}
                id={`pillar-${p.code}`}
                className="grid-page scroll-mt-28 gap-y-4 border-b border-[var(--rule)] py-9 lg:py-12"
                data-reveal
                style={{ ["--reveal-delay" as string]: i * 40 }}
              >
                <h3 data-focus-title className="t-display col-span-full text-display-m md:col-span-8 lg:col-span-5">{p.title}</h3>
                <p className="col-span-full text-[var(--on-surface-2)] md:col-span-8 lg:col-span-4 lg:col-start-6">
                  {p.description}
                </p>
                <div className="col-span-full md:col-span-8 lg:col-span-3 lg:col-start-10">
                  <p className="t-note mb-3 text-[var(--on-surface-2)]">Outcomes</p>
                  <Bullets items={p.outcomes} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 — How we transform */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title={dtPage.stepsTitle} intro={dtPage.stepsIntro} />
          <ol data-steps className="mt-16 grid gap-x-[var(--gutter)] gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {transformationSteps.map((s, i) => (
              <li
                key={s.step}
                className="relative border-t border-[var(--rule-strong)] pt-6"
                data-reveal
                style={{ ["--reveal-delay" as string]: i * 90, ["--i" as string]: i }}
              >
                <p data-step-no="outline" className="t-display t-tabular text-display-l leading-none text-[var(--on-surface-2)]">{s.step}</p>
                <h3 className="t-display mt-6 text-display-s">{s.title}</h3>
                <p className="mt-3 text-small text-[var(--on-surface-2)]">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 — Proof */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="weight"
            title={dtPage.proofTitle}
            intro="50+ products delivered across the US, UK, Australia, India, and the Middle East — digitizing operations for SMBs and enterprises alike."
          />
          <Figures className="mt-14" />
          <div className="mt-16 grid-page gap-y-8">
            <div className="col-span-full lg:col-span-3" data-reveal>
              <p className="t-label text-[var(--on-surface-2)]">Every engagement</p>
            </div>
            <ul className="col-span-full grid gap-px bg-[var(--rule)] sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4" data-reveal>
              {guarantees.map((g) => (
                <li key={g} className="bg-[var(--color-bone-2)] py-4 pr-4 font-medium sm:px-4 sm:first:pl-0">
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden className="mt-16 h-px bg-[var(--rule)]" />
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/smb" variant="secondary">
              For SMBs
            </ButtonLink>
            <ButtonLink href="/enterprises" variant="secondary">
              For Enterprises
            </ButtonLink>
            <ButtonLink href="/case-studies">See Case Studies</ButtonLink>
          </div>
        </div>
      </section>

      <ClosingCta
        title={dtPage.closingTitle}
        body={dtPage.closingBody}
      />
    </>
  );
}
