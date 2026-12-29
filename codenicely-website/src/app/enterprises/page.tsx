import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Bullets } from "@/components/pages/services/Bullets";
import { enterprise, teamPhoto } from "@/content/company";
import { enterprisePage as ep } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: ep.metaTitle,
  description: ep.metaDescription,
  alternates: { canonical: "/enterprises" },
};

export default function EnterprisesPage() {
  return (
    <>
      <PageHeader
        scene="enterprise"
        title={
          <>
            Expert Product Teams for <span className="mark" data-draw>Enterprise Innovation</span>
          </>
        }
        intro={ep.intro}
      >
        <CtaPair />
        <ul className="t-note mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[var(--on-surface-2)] lg:hidden">
          {ep.badges.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </PageHeader>

      {/* 01 — Challenges and our approach */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title={ep.challengesTitle} intro={ep.challengesIntro} />
          <ol data-rules data-motion="cascade" className="mt-14 border-t border-[var(--rule-strong)]">
            {enterprise.challenges.map((c, i) => (
              <li key={c.problem} className="grid-page gap-y-4 border-b border-[var(--rule)] py-8" data-reveal style={{ ["--reveal-delay" as string]: i * 50 }}>
                <div className="col-span-full md:col-span-8 lg:col-span-6">
                  <h3 className="t-display text-display-s">{c.problem}</h3>
                  <p className="mt-2 text-small text-[var(--on-surface-2)]">{c.detail}</p>
                </div>
                <div className="col-span-full md:col-span-8 lg:col-span-5 lg:col-start-8">
                  <p className="t-note text-[var(--on-surface-2)]">Our approach</p>
                  <p className="mt-2 font-medium">{c.answer}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 — Solutions */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={ep.solutionsTitle} intro={ep.solutionsIntro} size="m" />
          <ul className="mt-14 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {enterprise.solutions.map((s, i) => (
              <li key={s.title} className="flex flex-col border-t border-[var(--rule-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
                <h3 className="t-display text-display-s">{s.title}</h3>
                <p className="mt-2 text-small text-[var(--on-surface-2)]">{s.body}</p>
                <p className="t-note mt-auto pt-5">e.g. {s.example}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 — Engagement models */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title={ep.modelsTitle} intro={ep.modelsIntro} />
          <ul className="mt-14 grid gap-px bg-[var(--rule)] md:grid-cols-3" data-reveal>
            {ep.models.map((m) => (
              <li key={m.model} className="flex flex-col bg-[var(--color-ink)] py-8 md:px-6 md:first:pl-0">
                <p className="t-note t-tabular text-[var(--on-surface-2)]">{m.duration}</p>
                <h3 className="t-display mt-4 text-display-m">{m.model}</h3>
                <p className="mt-2 text-[var(--on-surface-2)]">Best for: {m.bestFor}</p>
                <Bullets className="mt-6" items={m.features} />
                <p className="t-note mt-auto pt-8">{m.pricing}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — Success stories */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={ep.storiesTitle} intro={ep.storiesIntro} />
          <div className="mt-14 space-y-16">
            {ep.stories.map((s) => (
              <article key={s.client} className="grid-page gap-y-8 border-t border-[var(--rule-strong)] pt-8" data-reveal>
                <header className="col-span-full lg:col-span-4">
                  <h3 className="t-display text-display-m">
                    {/* A region in brackets is a qualifier: set small, and kept with the last word. */}
                    {(() => {
                      const m = /^(.*?)(\S+)\s+\(([^)]+)\)$/.exec(s.client);
                      if (!m) return s.client;
                      return (
                        <>
                          {m[1]}
                          <span className="whitespace-nowrap">
                            {m[2]} <span className="t-note align-[0.35em] text-[var(--on-surface-2)]">({m[3]})</span>
                          </span>
                        </>
                      );
                    })()}
                  </h3>
                  <p className="t-note mt-3 text-[var(--on-surface-2)]">
                    {s.industry} · {s.duration}
                  </p>
                </header>
                <dl className="col-span-full grid gap-6 text-small sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
                  <div>
                    <dt className="t-note text-[var(--on-surface-2)]">Challenge</dt>
                    <dd className="mt-2">{s.challenge}</dd>
                  </div>
                  <div>
                    <dt className="t-note text-[var(--on-surface-2)]">Solution</dt>
                    <dd className="mt-2">{s.solution}</dd>
                  </div>
                  <div>
                    <dt className="t-note text-[var(--on-surface-2)]">Delivered</dt>
                    <dd className="mt-2">
                      <Bullets items={s.results} />
                    </dd>
                  </div>
                  <div>
                    <dt className="t-note text-[var(--on-surface-2)]">Technology stack</dt>
                    <dd className="t-note mt-2">{s.stack.join(" / ")}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — AI at the core */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading
            title={
              <>
                Enterprise Innovation with <span className="mark" data-draw>AI at the Core</span>
              </>
            }
            intro={ep.aiIntro}
          />
          <ul className="mt-14 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {ep.aiCapabilities.map((c, i) => (
              <li key={c.capability} className="border-t border-[var(--rule-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
                <h3 className="t-display text-display-s">{c.capability}</h3>
                <p className="mt-2 text-small text-[var(--on-surface-2)]">{c.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 06 — Security and the team */}
      <section data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title={ep.securityTitle} intro={ep.securityIntro} size="m" />
          <ul className="mt-12 grid grid-cols-2 gap-px bg-[var(--rule)] lg:grid-cols-4" data-reveal>
            {ep.security.map((f) => (
              <li key={f} className="bg-[var(--color-carbon)] px-4 py-5 font-medium">
                {f}
              </li>
            ))}
          </ul>
          <div aria-hidden className="mt-20 h-px bg-[var(--rule)]" />
          <figure className="mt-8 grid-page gap-y-6">
            <div className="col-span-full overflow-hidden lg:col-span-8" data-reveal="media" data-parallax>
              <Image
                src={teamPhoto.src}
                alt={teamPhoto.alt}
                width={teamPhoto.width}
                height={teamPhoto.height}
                sizes="(min-width: 64rem) 60vw, 100vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="col-span-full self-end lg:col-span-4" data-reveal>
              <p className="t-display text-display-s">{ep.teamTitle}</p>
              <p className="mt-3 text-small text-[var(--on-surface-2)]">{ep.teamBody}</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <ClosingCta title={ep.closingTitle} body={ep.closingBody} />
    </>
  );
}
