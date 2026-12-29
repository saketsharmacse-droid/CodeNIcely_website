import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { FounderReel } from "@/components/media/FounderReel";
import { founderReels, fx } from "@/content/company";
import { fxPage } from "@/content/pagesCompany";

export const metadata: Metadata = {
  title: "The Founder Experience",
  description:
    "CodeNicely’s Founder Experience framework: transparent communication, milestone-based delivery, and founder-first product development.",
  alternates: { canonical: "/founder-experience" },
};

export default function FounderExperiencePage() {
  // Published order: four pillars, with Founder-Led Thinking fourth of five.
  const pillars = [...fx.pillars.slice(0, 3), fxPage.founderLed, ...fx.pillars.slice(3)];

  return (
    <>
      <PageHeader
        scene="desk"
        eyebrow={fxPage.badge}
        title={
          <>
            The World&rsquo;s First <span className="mark" data-draw>Founder Experience</span> Framework
          </>
        }
        intro={fxPage.intro}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact">Book Free Fx Starter Call</ButtonLink>
          <ButtonLink href="/case-studies" variant="secondary">
            See Fx in Action
          </ButtonLink>
        </div>
      </PageHeader>

      {/* 01 The founder deserves support */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading rattle title={fxPage.supported.title} intro={fxPage.supported.body} />
          <div className="grid-page mt-14 gap-y-12">
            <div className="col-span-full md:col-span-3 md:row-span-2 lg:row-span-1" data-reveal>
              <FounderReel reel={founderReels.businessGarh} caption="Meghal Agrawal, Founder & CEO, on CodeNicely." />
            </div>
            <div className="col-span-full md:col-span-5 lg:col-span-4 lg:col-start-5" data-reveal>
              <h3 className="t-note mb-4 text-[var(--on-surface-2)]">{fxPage.supported.jugglesTitle}</h3>
              <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                {fx.juggles.map((j) => (
                  <li key={j} className="py-3">
                    {j}
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-full md:col-span-5 md:col-start-4 lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--reveal-delay" as string]: 100 }}>
              <h3 className="t-note mb-4 text-[var(--on-surface-2)]">{fxPage.supported.comeInTitle}</h3>
              <div className="space-y-4">
                <p className="t-display text-display-s">{fxPage.supported.comeIn[0]}</p>
                {fxPage.supported.comeIn.slice(1).map((p) => (
                  <p key={p} className="text-[var(--on-surface-2)]">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 The framework */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="weight" title={fxPage.framework.title} />
          <div className="grid-page mt-10 gap-y-6">
            <div className="col-span-full space-y-4 text-lead text-[var(--on-surface-2)] lg:col-span-7 lg:col-start-4" data-reveal>
              {fxPage.framework.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <h3 className="t-note mt-16 text-[var(--on-surface-2)]">{fxPage.framework.providesTitle}</h3>
          <dl className="mt-4 grid border-t border-[var(--rule-strong)] md:grid-cols-3">
            {fx.provides.map((p, i) => (
              <div
                key={p.title}
                className="border-b border-[var(--rule)] py-6 md:border-b-0 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0"
                data-reveal
                style={{ ["--reveal-delay" as string]: i * 80 }}
              >
                <dt className="t-display text-display-m">{p.title}</dt>
                <dd className="t-note mt-2 text-[var(--on-surface-2)]">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 03 Pillars */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={fxPage.pillarsTitle} />
          <ol data-rules data-motion="focus" className="mt-14 border-t border-[var(--rule-strong)]">
            {pillars.map((p, i) => (
              <li key={p.title} className="grid-page gap-y-3 border-b border-[var(--rule)] py-7" data-reveal style={{ ["--reveal-delay" as string]: i * 50 }}>
                <h3 data-focus-title className="t-display col-span-full text-display-s md:col-span-8 lg:col-span-5">{p.title}</h3>
                <p className="col-span-full text-[var(--on-surface-2)] md:col-span-8 lg:col-span-6 lg:col-start-7">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 04 Journey + support */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title={fxPage.journeyTitle} />
          <ol data-steps className="mt-14 grid gap-px border-y border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
            {fx.journey.map((j, i) => (
              <li key={j.when} className="flex flex-col gap-3 bg-[var(--color-bone-2)] py-8 sm:px-6 sm:[&:nth-child(odd)]:pl-0 lg:[&:nth-child(odd)]:pl-6 lg:first:pl-0" data-reveal style={{ ["--reveal-delay" as string]: i * 70, ["--i" as string]: i }}>
                <span className="t-note">{j.when}</span>
                <h3 className="t-display text-display-s">{j.title}</h3>
                <p className="t-note mt-auto pt-2 text-[var(--on-surface-2)]">{j.detail}</p>
              </li>
            ))}
          </ol>

          <h3 className="t-display mt-20 text-display-m" data-reveal>
            {fxPage.supportTitle}
          </h3>
          <ul className="mt-8 grid gap-x-[var(--gutter)] md:grid-cols-2">
            {fx.support.map((s, i) => (
              <li key={s.title} className="border-t border-[var(--rule-strong)] py-6" data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <h4 className="font-medium">{s.title}</h4>
                <p className="mt-2 text-[var(--on-surface-2)]">{s.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 05 Bootstrapped + movement */}
      <section data-surface="bone" className="section-y">
        <div className="container-page grid-page gap-y-16">
          <div className="col-span-full lg:col-span-5" data-reveal>
            <h2 className="t-display text-display-m">{fxPage.bootstrapped.title}</h2>
            <p className="mt-4 text-lead">{fxPage.bootstrapped.lead}</p>
            <div className="mt-6 space-y-3 text-[var(--on-surface-2)]">
              {fxPage.bootstrapped.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7" data-reveal style={{ ["--reveal-delay" as string]: 100 }}>
            <h2 className="t-display text-display-m">{fxPage.movement.title}</h2>
            <ul className="mt-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {fxPage.movement.lines.map((l) => (
                <li key={l.strong} className="py-4 text-lead">
                  <strong className="font-medium">{l.strong}</strong>
                  <span className="text-[var(--on-surface-2)]"> — {l.rest}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ClosingCta
        title={fxPage.movement.close}
        body="Welcome to CodeNicely. Welcome to Fx."
      />
    </>
  );
}
