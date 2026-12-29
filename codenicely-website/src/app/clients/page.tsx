import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { clientNames, clientWork, testimonials } from "@/content/company";
import { clientsPage } from "@/content/pagesCompany";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Our Clients",
  description:
    "The companies CodeNicely builds for — across the United States, Europe and India — and the systems we built for each. Loan origination, warehouse management, steel trading ERP, and more.",
  alternates: { canonical: "/clients" },
};

export default function ClientsPage() {
  return (
    <>
      <PageHeader
        rattle
        scene="turntable"
        title={clientsPage.title}
        intro={clientsPage.intro}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={site.booking}>Book a free strategy call</ButtonLink>
          <ButtonLink href="/case-studies" variant="secondary">
            Read the case studies
          </ButtonLink>
        </div>
      </PageHeader>

      {/* 01 What we built, client by client */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading
            title="Who trusted us with it, and exactly what we built."
            intro={clientsPage.markets.join(" · ")}
            size="m"
          />
          <ul className="mt-14 border-t border-[var(--rule-strong)]">
            {clientWork.map((w, i) => (
              <li
                key={w.name}
                className="grid-page gap-y-3 border-b border-[var(--rule)] py-7"
                data-reveal
                style={{ ["--reveal-delay" as string]: (i % 4) * 50 }}
              >
                <div className="col-span-full md:col-span-8 lg:col-span-5">
                  <h3 className="t-display text-display-s">{w.name}</h3>
                  <p className="t-note mt-2 text-[var(--on-surface-2)]">{w.sector}</p>
                </div>
                <p className="col-span-full md:col-span-8 lg:col-span-4 lg:col-start-6">{w.built}</p>
                <div className="col-span-full flex flex-wrap gap-x-6 md:col-span-8 lg:col-span-3 lg:col-start-10 lg:flex-col lg:items-end">
                  {"caseStudy" in w && w.caseStudy && (
                    <Link href={w.caseStudy} className="link-u font-medium inline-flex min-h-11 items-center gap-1.5">
                      Read the case study <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                    </Link>
                  )}
                  {"url" in w && w.url && (
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-u font-medium inline-flex min-h-11 items-center gap-1.5"
                    >
                      {new URL(w.url).hostname.replace(/^www\./, "")}
                      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 02 Every client, typeset */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title="Every name below is a client we shipped for." size="m" />
          <ul data-sweep className="mt-14 grid grid-cols-1 border-t border-[var(--rule-strong)] sm:grid-cols-2 lg:grid-cols-3" aria-label="Clients">
            {clientNames.map((n) => (
              <li key={n} className="t-display border-b border-[var(--rule)] py-4 pr-4 text-display-s" data-reveal>
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 Client voices */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title="Built entirely on word-of-mouth." size="m" />
          <div className="mt-14">
            <ClientVoices items={testimonials} />
          </div>
        </div>
      </section>

      <ClosingCta title={clientsPage.closing.title} body={clientsPage.closing.body} />
    </>
  );
}
