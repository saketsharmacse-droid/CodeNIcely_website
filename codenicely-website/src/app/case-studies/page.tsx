import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { WorkMap } from "@/components/sections/WorkMap";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { caseStudies } from "@/content/caseStudies";
import { caseStudiesPage } from "@/content/pagesCompany";
import { CountText } from "@/components/motion/CountText";

export const metadata: Metadata = {
  title: "Case Studies — Client Success Stories",
  description:
    "Real results from real clients: GimBooks, Vahak, HealthPotli and KarroFin. What CodeNicely built for each, the stack it runs on, and the published outcomes.",
  alternates: { canonical: "/case-studies" },
};

export default function CaseStudiesPage() {
  return (
    <>
      <PageHeader
        scene="shelf"
        title={
          <>
            Case Studies <span className="mark" data-draw>That Inspire</span>
          </>
        }
        intro={caseStudiesPage.intro}
      />

      {/* The index: one row per study, with its published figures. */}
      <section data-surface="bone" className="pb-[var(--section-y)]" aria-labelledby="index-title">
        <div className="container-page">
          <h2 id="index-title" className="sr-only">
            All case studies
          </h2>
          <ol className="border-t border-[var(--rule-strong)]">
            {caseStudies.map((c, i) => (
              <li key={c.slug} data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <Link
                  href={`/case-studies/${c.slug}`}
                  className="group grid-page gap-y-5 border-b border-[var(--rule)] py-8 transition-colors hover:bg-[var(--color-bone-2)] lg:py-10"
                >
                  <span className="col-span-full md:col-span-8 lg:col-span-5">
                    <span className="go-title t-display block text-display-m">{c.client}</span>
                    <span className="t-note mt-2 block text-[var(--on-surface-2)]">
                      {c.sector} · {c.location}
                    </span>
                    <span className="mt-4 block text-[var(--on-surface-2)] measure">{c.headline}</span>
                  </span>
                  <dl className="col-span-full grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 md:col-span-8 lg:col-span-6 lg:col-start-6">
                    {c.metrics.map((m) => (
                      <div key={m.label} className="flex flex-col-reverse gap-1 border-l border-[var(--rule)] pl-3">
                        <dt className="t-note text-[var(--on-surface-2)]">{m.label}</dt>
                        <dd className="t-display t-tabular text-display-s"><CountText value={m.value} /></dd>
                      </div>
                    ))}
                  </dl>
                  <span className="hidden justify-self-end pt-2 lg:col-span-1 lg:col-start-12 lg:block" aria-hidden>
                    <ArrowRight size={20} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="sr-only">Read the {c.client} case study</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The same four studies, tied to what they run on. */}
      <section data-handoff data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="weight"
            title="Every product, and the stack beneath it."
            intro="Choose a client to pull its strings taut — click again to pluck them. Each string is a technology named in that case study."
          />
          <div className="mt-14">
            <WorkMap />
          </div>
        </div>
      </section>

      <ClosingCta
        title={caseStudiesPage.closing.title}
        body={caseStudiesPage.closing.body}
      />
    </>
  );
}
