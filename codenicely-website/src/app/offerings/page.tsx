import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContextScene } from "@/components/three/ContextScene";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Bullets } from "@/components/pages/services/Bullets";
import { StackList } from "@/components/pages/services/StackList";
import { ProcessTrack } from "@/components/pages/services/ProcessTrack";
import { offerings, buildProcess, techStack, whoWeBuildFor } from "@/content/services";
import { testimonials } from "@/content/company";
import { offeringsPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: offeringsPage.metaTitle,
  description: offeringsPage.metaDescription,
  alternates: { canonical: "/offerings" },
};

// The official /offerings page quotes these two clients.
const voices = testimonials.filter((t) => t.company === "GimBooks" || t.company === "Racketlon");

export default function OfferingsPage() {
  return (
    <>
      <PageHeader
        scene="assembly"
        title={
          <>
            Building Future-Ready Products with <span className="mark" data-draw>AI at the Core</span>
          </>
        }
        intro={
          <>
            <p>{offeringsPage.intro}</p>
            <p className="mt-4 text-[var(--on-surface)]">{offeringsPage.line}</p>
          </>
        }
      >
        <CtaPair />
      </PageHeader>

      {/* 01 — Offerings A–G */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading
            title={offeringsPage.offeringsTitle}
            intro={offeringsPage.offeringsIntro}
          />
          <ol data-rules data-motion="focus" className="mt-14 border-t border-[var(--rule-strong)]">
            {offerings.map((o) => (
              <li
                key={o.code}
                id={`offering-${o.code.toLowerCase()}`}
                className="grid-page scroll-mt-28 gap-y-6 border-b border-[var(--rule)] py-10 lg:py-14"
                data-reveal
              >
                <div className="col-span-full md:col-span-8 lg:col-span-6">
                  <h3 data-focus-title className="t-display text-display-m">
                    {o.title}
                  </h3>
                  <p className="mt-3 text-lead text-[var(--on-surface-2)]">{o.description}</p>
                </div>
                <div className="col-span-full md:col-span-8 lg:col-span-5 lg:col-start-8">
                  <Bullets items={o.features} small={false} />
                  {(o.example || o.perks) && (
                    <dl className="mt-6 space-y-3 border-t border-[var(--rule)] pt-5 text-small">
                      {o.example && (
                        <div>
                          <dt className="t-note text-[var(--on-surface-2)]">Use case</dt>
                          <dd className="mt-1">{o.example}</dd>
                        </div>
                      )}
                      {o.perks && (
                        <div>
                          <dt className="t-note text-[var(--on-surface-2)]">Perks</dt>
                          <dd className="mt-1">{o.perks}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 — Process */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <ProcessTrack heading={<SectionHeading title={offeringsPage.processTitle} size="m" cast />} steps={buildProcess} />
        </div>
      </section>

      {/* 03 — Stack and tools */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <div className="grid-page items-end gap-y-8">
            <div className="col-span-full lg:col-span-6">
              <SectionHeading title={offeringsPage.stackTitle} size="m" />
            </div>
            {/* Ujjwal slides the AI/ML layer into the rack: the stack below, as one machine. */}
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <ContextScene variant="cameo-stack" dark={false} className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
            </div>
          </div>
          <StackList groups={techStack} />
          <div className="mt-16 grid-page gap-y-6">
            <h3 className="t-note col-span-full text-[var(--on-surface-2)] lg:col-span-3" data-reveal>
              {offeringsPage.aiToolsTitle}
            </h3>
            <ul data-motion="run" className="col-span-full flex flex-wrap gap-2 lg:col-span-9" data-reveal>
              {offeringsPage.aiTools.map((t) => (
                <li key={t} className="t-note rounded-[var(--radius-control)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--rule-strong)]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 04 — Who and why */}
      <section data-surface="bone" className="section-y">
        <div className="container-page grid-page gap-y-14">
          <div className="col-span-full lg:col-span-5">
            <div data-reveal>
              <Eyebrow>Who</Eyebrow>
            </div>
            <h2 data-voice="chars" className="t-display mt-6 text-display-m" data-reveal>
              {offeringsPage.whoTitle}
            </h2>
            <ul data-motion="run" className="mt-8 border-t border-[var(--rule-strong)]">
              {whoWeBuildFor.map((w) => (
                <li key={w} className="t-display border-b border-[var(--rule)] py-4 text-display-s" data-reveal>
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7">
            <div data-reveal>
              <Eyebrow>Why</Eyebrow>
            </div>
            <h2 className="t-display mt-6 text-display-m" data-reveal>
              {offeringsPage.whyTitle}
            </h2>
            <ol className="mt-8 border-t border-[var(--rule-strong)]">
              {offeringsPage.why.map((w) => (
                <li key={w} className="flex gap-5 border-b border-[var(--rule)] py-4" data-reveal>
                  <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-[var(--rule-strong)]" />
                  <span className="font-medium">{w}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 05 — Client voices */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title={offeringsPage.voicesTitle} intro={offeringsPage.voicesIntro} size="m" />
          <div className="mt-14">
            <ClientVoices items={voices} />
          </div>
        </div>
      </section>

      <ClosingCta title={offeringsPage.closingTitle} body={offeringsPage.closingBody} />
    </>
  );
}
