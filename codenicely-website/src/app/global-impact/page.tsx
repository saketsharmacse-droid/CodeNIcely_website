import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { globalImpact, manifesto } from "@/content/company";
import { globalImpactPage } from "@/content/pagesCompany";
import { markets } from "@/content/site";
import { CountText } from "@/components/motion/CountText";

export const metadata: Metadata = {
  title: "Global Impact — The 1000×1000 Mission",
  description:
    "1000 products, 1000 founder stories, one transformative decade. CodeNicely’s long-term mission, and the markets we serve today.",
  alternates: { canonical: "/global-impact" },
};

export default function GlobalImpactPage() {
  return (
    <>
      <PageHeader
        scene="earth"
        surface="forge"
        title={globalImpactPage.title}
        intro={globalImpactPage.intro}
      />

      {/* 01 The goals, stated honestly as goals */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={manifesto.mission} intro={manifesto.missionLine} size="m" />
          <dl data-motion="figures" className="mt-16 grid border-t border-[var(--rule-strong)] md:grid-cols-3">
            {globalImpact.goals.map((g, i) => (
              <div
                key={g.label}
                className="flex flex-col gap-3 border-b border-[var(--rule)] py-8 md:border-b-0 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0"
                data-reveal
                style={{ ["--reveal-delay" as string]: i * 80 }}
              >
                <dt className="flex flex-col-reverse gap-2">
                  <span className="t-note">{g.label}</span>
                  <span data-fig className="t-display t-tabular text-display-xl leading-none"><CountText value={g.value} /></span>
                </dt>
                <dd data-cap className="t-note text-[var(--on-surface-2)]">{g.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 02 Where we work */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title="Clients you can check, across five markets." size="m" />
          <ol data-motion="run" className="mt-14 border-t border-[var(--rule-strong)]">
            {markets.map((m, i) => (
              <li key={m} className="grid-page border-b border-[var(--rule)] py-5" data-reveal style={{ ["--reveal-delay" as string]: i * 50 }}>
                <span className="t-display col-span-full text-display-m">{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 Themes */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title="The future of how products get built." size="m" />
          <ul data-motion="cascade" className="mt-14 grid gap-px border-y border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
            {globalImpact.themes.map((t, i) => (
              <li key={t.title} className="flex flex-col gap-3 bg-[var(--color-bone-2)] py-8 sm:px-6 sm:[&:nth-child(odd)]:pl-0 lg:[&:nth-child(odd)]:pl-6 lg:first:pl-0" data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
                <h3 className="t-display text-display-s">{t.title}</h3>
                <p className="text-[var(--on-surface-2)]">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta title={globalImpactPage.closing.title} body={globalImpactPage.closing.body} />
    </>
  );
}
