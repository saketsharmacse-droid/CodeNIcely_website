import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import type { Preparing } from "@/content/pagesMore";
import { InterestForm } from "./InterestForm";
import { Pairs } from "./blocks";

/**
 * Projects the company has announced but not launched (Founder Circle,
 * Resources Hub, The Build Podcast). The page says so plainly, keeps the
 * waitlist working, and points to what already exists on the site instead of
 * describing features that do not exist yet.
 */
export function PreparingPage({ p, meanwhile }: { p: Preparing; meanwhile: { label: string; href: string; body: string }[] }) {
  return (
    <>
      <PageHeader eyebrow="In preparation" title={p.title} intro={<p>{p.lede}</p>} />

      <section data-surface="bone-2" className="section-y">
        <div className="container-page grid-page gap-y-10">
          <div className="col-span-full lg:col-span-5">
            <h2 className="t-display text-display-m" data-reveal>
              Coming soon
            </h2>
            <p className="mt-6 text-lead text-[var(--on-surface-2)]" data-reveal>
              {p.intro}
            </p>
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7" data-reveal>
            <InterestForm list={p.list} name={p.title} />
          </div>
        </div>
      </section>

      {p.plans && (
        <section data-surface="bone" className="section-y">
          <div className="container-page">
            <SectionHeading title={p.plansTitle} intro="The topics the first season is being planned around." />
            <div className="mt-14">
              <Pairs items={p.plans} />
            </div>
          </div>
        </section>
      )}

      <section data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title="Already here" intro="While this is being prepared, these pages cover the same ground." size="m" />
          <ul className="mt-12 border-t border-[var(--rule-strong)]">
            {meanwhile.map((m, i) => (
              <li key={m.href} className="grid-page items-baseline gap-y-3 border-b border-[var(--rule)] py-6" data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <p className="t-display col-span-full text-display-s md:col-span-4">{m.label}</p>
                <p className="col-span-full text-[var(--on-surface-2)] md:col-span-5">{m.body}</p>
                <div className="col-span-full md:col-span-3 md:justify-self-end">
                  <ButtonLink href={m.href} variant="quiet" aria-label={`Go to ${m.label}`}>
                    Open
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
