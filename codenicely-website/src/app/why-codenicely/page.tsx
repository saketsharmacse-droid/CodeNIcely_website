import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { Figures } from "@/components/sections/Figures";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContextScene } from "@/components/three/ContextScene";
import { FoundersAperture } from "@/components/media/FoundersAperture";
import { TeamMoment } from "@/components/media/TeamMoment";
import { FoundingStory } from "@/components/sections/FoundingStory";
import { founders, teamPhoto } from "@/content/company";
import { principles } from "@/content/services";
import { aboutPage } from "@/content/pagesCompany";

export const metadata: Metadata = {
  title: "About Us — Why CodeNicely",
  description:
    "Why CodeNicely: a product development studio building since 2017. Meet the founders, Meghal Agrawal and Ujjwal Agrawal, the team, and how we work.",
  alternates: { canonical: "/why-codenicely" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        scene="studio"
        title={
          <>
            Why <span className="mark" data-draw>CodeNicely</span>?
          </>
        }
        intro={aboutPage.intro}
      />

      {/* 01 Mission + figures */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading kicker={aboutPage.mission.title} title={aboutPage.mission.body} size="m" reveal={false} />
          <Figures className="mt-16" />
        </div>
      </section>

      {/* 02 Founders & leadership */}
      <section id="leadership" data-surface="carbon" className="section-y scroll-mt-[var(--header-h)]">
        <div className="container-page">
          <div className="grid-page items-end gap-y-8">
            <div className="col-span-full lg:col-span-6">
              <SectionHeading title={aboutPage.leadership.title} intro={aboutPage.leadership.intro} cast />
            </div>
            {/* The two founders together, in conversation. */}
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <ContextScene variant="cameo-leaders" dark className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
            </div>
          </div>
          <div className="mt-14">
            <FoundersAperture />
          </div>
          <div className="mt-16 grid gap-x-[var(--gutter)] gap-y-16 lg:grid-cols-2">
            {founders.map((f) => (
              <article key={f.name} className="border-t border-[var(--rule-strong)] pt-6" data-reveal>
                <h3 className="t-display text-display-m">{f.name}</h3>
                <p className="t-note mt-3">{f.role}</p>
                <p className="t-note mt-2 text-[var(--on-surface-2)]">
                  {f.location} · {f.education}
                </p>
                <p className="mt-6 text-[var(--on-surface-2)] measure">{f.bio}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${f.name}'s focus areas`}>
                  {f.focus.map((t) => (
                    <li key={t} className="t-note rounded-[var(--radius-control)] px-2.5 py-1.5 shadow-[inset_0_0_0_1px_var(--rule-strong)]">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 The story so far, with the founder's reel */}
      <FoundingStory />

      {/* 04 Team */}
      <section data-handoff data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={aboutPage.team.title} intro={aboutPage.team.body} />
          <figure className="mt-14">
            <div className="overflow-hidden" data-reveal="media" data-parallax>
              <Image
                src={teamPhoto.src}
                alt={teamPhoto.alt}
                width={teamPhoto.width}
                height={teamPhoto.height}
                sizes="(min-width: 1520px) 1376px, calc(100vw - 2 * clamp(1.25rem, 4.2vw, 4.5rem))"
                className="h-auto w-full"
              />
            </div>
            <figcaption
              className="t-note mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-[var(--on-surface-2)]"
              data-reveal="fade"
              style={{ ["--reveal-delay" as string]: 320 }}
            >
              <span>The CodeNicely team, celebrating five years.</span>
              <Link href="/our-space" className="link-u inline-flex min-h-11 items-center gap-2 font-medium text-[var(--on-surface)]">
                Step into our space <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
              </Link>
            </figcaption>
          </figure>
          <div className="mt-16 grid-page gap-y-10">
            <div className="col-span-full lg:col-span-6" data-reveal>
              <TeamMoment caption="Run by real humans who care." />
            </div>
            <ul className="col-span-full flex flex-col lg:col-span-5 lg:col-start-8">
              {principles.map((p, i) => (
                <li key={p.title} className="border-t border-[var(--rule-strong)] py-5" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                  <h3 className="font-medium">{p.title}</h3>
                  <p className="mt-2 text-[var(--on-surface-2)]">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 05 Philosophy */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="chars" title={aboutPage.philosophy.title} intro={aboutPage.philosophy.subtitle} />
          <ol className="mt-14 grid gap-px border-y border-[var(--rule)] bg-[var(--rule)] md:grid-cols-3">
            {aboutPage.philosophy.items.map((it, i) => (
              <li key={it.title} className="flex flex-col gap-4 bg-[var(--color-bone-2)] py-8 md:px-6 md:first:pl-0" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                <h3 className="t-display text-display-s">{it.title}</h3>
                <p className="text-[var(--on-surface-2)]">{it.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 06 Comparison */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={aboutPage.compare.title} intro={aboutPage.compare.subtitle} size="m" />
          <div className="cmp mt-12" data-reveal>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{aboutPage.compare.subtitle}</caption>
              <thead>
                <tr className="border-b border-[var(--rule-strong)]">
                  <th scope="col" className="t-note py-3 pr-3 font-normal text-[var(--on-surface-2)]">
                    Feature
                  </th>
                  {aboutPage.compare.columns.map((col, k) => (
                    <th key={col} scope="col" className={`t-note px-1 py-3 text-center sm:px-2 font-normal ${k === 0 ? "text-[var(--on-surface)]" : "text-[var(--on-surface-2)]"}`}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {aboutPage.compare.rows.map((r, ri) => (
                  <tr key={r.feature} className="border-b border-[var(--rule)]">
                    <th scope="row" className="py-4 pr-2 font-normal [overflow-wrap:anywhere] sm:pr-3">
                      {r.feature}
                    </th>
                    {r.values.map((v, k) => (
                      <td
                        key={k}
                        className={`px-1 py-4 text-center sm:px-2 ${k === 0 ? "cmp-us" : ""}`}
                        style={k === 0 ? { ["--r" as string]: ri } : undefined}
                      >
                        {v ? (
                          <>
                            <Check size={18} strokeWidth={1.75} className="mx-auto" aria-hidden />
                            <span className="sr-only">Yes</span>
                          </>
                        ) : (
                          <>
                            <Minus size={18} strokeWidth={1.5} className="mx-auto text-[var(--on-surface-2)]" aria-hidden />
                            <span className="sr-only">No</span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 07 Designed for */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title={aboutPage.designedFor.title} intro={aboutPage.designedFor.subtitle} />
          <ul className="mt-14 grid gap-x-[var(--gutter)] md:grid-cols-2">
            {aboutPage.designedFor.items.map((it, i) => (
              <li key={it.title} className="border-t border-[var(--rule-strong)] py-6" data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <h3 className="t-display text-display-s">{it.title}</h3>
                <p className="mt-2 text-[var(--on-surface-2)]">{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta title={aboutPage.closing.title} body={aboutPage.closing.body} />
    </>
  );
}
