import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { TensionRule } from "@/components/strings/TensionRule";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { faq } from "@/content/company";
import { faqPage } from "@/content/pagesCompany";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Common questions about working with CodeNicely: pricing, process, timelines, technologies, NDAs, and more.",
  alternates: { canonical: "/faq" },
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.flatMap((g) =>
      g.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
    ),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        title={faqPage.title}
        intro={faqPage.intro}
      >
        <nav aria-label="FAQ topics">
          <ul className="flex flex-wrap gap-2">
            {faq.map((g) => (
              <li key={g.group}>
                <a
                  href={`#${slug(g.group)}`}
                  className="t-note inline-flex min-h-11 items-center rounded-[var(--radius-control)] px-3 shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-colors hover:bg-[var(--on-surface)] hover:text-[var(--surface)]"
                >
                  {g.group}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          {faq.map((g) => (
            <div key={g.group} id={slug(g.group)} className="scroll-mt-[calc(var(--header-h)+1rem)]">
            {/* Each topic hangs from a wire: pluck it, or just read on. */}
            <TensionRule />
            <div className="grid-page gap-y-6 py-10">
              <h2 className="col-span-full lg:col-span-3" data-reveal>
                <span className="t-display block text-display-s">{g.group}</span>
              </h2>
              <div className="col-span-full lg:col-span-8 lg:col-start-5">
                {g.items.map((it) => (
                  <details key={it.q} className="group border-b border-[var(--rule)] first:border-t">
                    <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-5 text-lead [&::-webkit-details-marker]:hidden">
                      <span>{it.q}</span>
                      <Plus
                        size={20}
                        strokeWidth={1.5}
                        aria-hidden
                        className="mt-1 shrink-0 transition-transform duration-300 group-open:rotate-45"
                      />
                    </summary>
                    <p className="pb-6 pr-10 text-[var(--on-surface-2)] measure">{it.a}</p>
                  </details>
                ))}
              </div>
            </div>
            </div>
          ))}
        </div>
      </section>

      <ClosingCta title={faqPage.closing.title} body={faqPage.closing.body} />
    </>
  );
}
