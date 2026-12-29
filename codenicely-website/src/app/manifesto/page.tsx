import { CastType } from "@/components/motion/CastType";
import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ContextScene } from "@/components/three/ContextScene";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { WordFill } from "@/components/motion/WordFill";
import { manifesto } from "@/content/company";
import { manifestoPage } from "@/content/pagesCompany";

export const metadata: Metadata = {
  title: "Our Manifesto",
  description:
    "CodeNicely’s product philosophy: built with AI, perfected by humans. Read our principles for building world-class digital products.",
  alternates: { canonical: "/manifesto" },
};

export default function ManifestoPage() {
  return (
    <>
      <PageHeader
        scene="plumb"
        title={manifestoPage.title}
        intro={manifestoPage.intro}
      />

      {/* 01 Core beliefs: a numbered sequence */}
      <section data-surface="bone" className="pb-[var(--section-y)]" aria-labelledby="beliefs-title">
        <div className="container-page">
          <div aria-hidden className="h-px bg-[var(--rule)]" />
          <h2 id="beliefs-title" className="sr-only">
            Our Core Beliefs
          </h2>
          <ol className="mt-6">
            {manifesto.beliefs.map((b, i) => (
              <li key={b.title} className="grid-page gap-y-5 border-b border-[var(--rule)] py-12 lg:py-16">
                <span className="t-display t-tabular col-span-1 text-display-m text-[var(--on-surface-2)] lg:col-span-2" aria-hidden>
                  {i + 1}.
                </span>
                <div className="col-span-3 md:col-span-7 lg:col-span-9 lg:col-start-4">
                  <h3 className="t-display text-display-l" data-reveal>
                    <span className="sr-only">{i + 1}. </span>
                    {b.title}
                  </h3>
                  {i === 0 ? (
                    <WordFill className="mt-6 text-lead measure" text={b.body} />
                  ) : (
                    <p className="mt-6 text-lead text-[var(--on-surface-2)] measure" data-reveal>
                      {b.body}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 Promise: the site's one patina ground */}
      <section data-handoff data-surface="patina" className="section-y">
        <div className="container-page grid-page gap-y-8">
          <h2 className="col-span-full lg:col-span-3" data-reveal>
            <span className="t-label text-[var(--on-surface-2)]">Our promise</span>
          </h2>
          <div className="col-span-full lg:col-span-5 lg:col-start-4">
            <p className="text-lead text-[var(--on-surface-2)] measure" data-reveal>
              {manifesto.promise[0]}
            </p>
            <p className="t-display mt-10 text-display-m">
              <CastType>{manifesto.promise[1]}</CastType>
            </p>
          </div>
          {/* Meghal signs the promise. */}
          <div className="col-span-full self-end lg:col-span-4 lg:col-start-9">
            <ContextScene variant="cameo-manifesto" dark className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
          </div>
        </div>
      </section>

      {/* 03 Mission */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page grid-page gap-y-6">
          <p className="col-span-full lg:col-span-3" data-reveal>
            <span className="t-label text-[var(--on-surface-2)]">Our mission</span>
          </p>
          <div className="col-span-full lg:col-span-9">
            <h2 data-voice="weight" className="t-display text-display-xl" data-reveal data-rattle>
              {manifesto.mission}
            </h2>
            <p className="t-label mt-8 text-[var(--on-surface-2)]" data-reveal>
              {manifesto.missionLine}
            </p>
          </div>
        </div>
      </section>

      <ClosingCta title={manifestoPage.closing.title} body={manifestoPage.closing.body} />
    </>
  );
}
