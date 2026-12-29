import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContextScene } from "@/components/three/ContextScene";
import { ButtonLink } from "@/components/ui/Button";
import { TeamMoment } from "@/components/media/TeamMoment";
import { Pairs } from "@/components/pages/more/blocks";
import { Roles } from "@/components/pages/more/Roles";
import styles from "@/components/pages/more/careers.module.css";
import { careers } from "@/content/pagesMore";
import { spaceMedia } from "@/content/ourSpace";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Careers at CodeNicely",
  description: "Join CodeNicely’s team of AI-powered builders. Open positions in engineering, design, and product development.",
  alternates: { canonical: "/careers" },
};

const resumeHref = `mailto:${careers.email}?subject=${encodeURIComponent(careers.generalSubject)}`;

function Photo({
  m,
  sizes,
  className,
  eager,
  delay = 0,
}: {
  m: (typeof spaceMedia)["amphitheatre"];
  sizes: string;
  className?: string;
  eager?: boolean;
  delay?: number;
}) {
  if (m.kind !== "photo") return null;
  return (
    <figure className={className}>
      <div data-reveal="media" style={{ ["--reveal-delay" as string]: delay }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={m.src}
          srcSet={m.sm !== m.src ? `${m.sm} 640w, ${m.src} ${m.width}w` : undefined}
          sizes={sizes}
          alt={m.alt}
          width={m.width}
          height={m.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <figcaption className={`t-note ${styles.caption}`}>{m.caption}</figcaption>
    </figure>
  );
}

export default function CareersPage() {
  const { amphitheatre, workshopSteps, fiveYears } = spaceMedia;
  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title={
          <>
            Build the Future of <span className="mark" data-draw>Startup Technology</span>
          </>
        }
        intro={careers.intro}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#open-roles">See open roles</ButtonLink>
          <ButtonLink href={resumeHref} variant="secondary">
            {careers.resume.action}
          </ButtonLink>
        </div>
      </PageHeader>

      {/* 01 — The team, in the room they work in */}
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page">
          <div className={styles.life}>
            <Photo m={amphitheatre} sizes="(min-width: 64rem) 58vw, 100vw" className={styles.lifeMain} eager />
            <div className={styles.lifeSide}>
              <Photo m={workshopSteps} sizes="(min-width: 64rem) 40vw, 50vw" delay={140} />
              <Photo m={fiveYears} sizes="(min-width: 64rem) 40vw, 50vw" delay={260} />
            </div>
          </div>
          <div className="mt-14 grid-page gap-y-6">
            <h2 className="t-display col-span-full text-display-m lg:col-span-5" data-reveal>
              {careers.life.title}
            </h2>
            <div className="col-span-full lg:col-span-6 lg:col-start-7" data-reveal>
              <p className="text-lead text-[var(--on-surface-2)]">{careers.life.body}</p>
              <address className="t-note mt-6 not-italic text-[var(--on-surface-2)]">
                {site.address.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <ButtonLink href="/our-space" variant="quiet" className="mt-5">
                See Our Space
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Why join */}
      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading title={careers.why.title} intro={careers.why.intro} />
          <div className="mt-14">
            <Pairs items={careers.why.perks} />
          </div>
        </div>
      </section>

      {/* 03 — Values, set large */}
      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <div className="grid-page items-end gap-y-10">
            <div className="col-span-full lg:col-span-7">
              <SectionHeading voice="chars" title={careers.values.title} intro={careers.values.intro} />
            </div>
            <div className="col-span-full sm:col-span-6 lg:col-span-4 lg:col-start-9" data-reveal>
              <TeamMoment caption="The team, a few seconds at a time." />
            </div>
          </div>
          <ul className={`mt-14 ${styles.values}`}>
            {careers.values.items.map((v, i) => (
              <li key={v.title} className={styles.value} data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                <h3 className={`t-display ${styles.valueTitle}`}>{v.title}</h3>
                <p className="text-[var(--on-surface-2)]">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — Open roles */}
      <section id="open-roles" data-surface="bone" className="section-y scroll-mt-20">
        <div className="container-page">
          <div className="grid-page items-end gap-y-8">
            <div className="col-span-full lg:col-span-6">
              <SectionHeading voice="words" title={careers.roles.title} intro={careers.roles.intro} />
              <p className="t-note mt-6 text-[var(--on-surface-2)]">
                {careers.roles.note} Applications go to{" "}
                <a className="link-u" href={resumeHref}>
                  {careers.email}
                </a>
                .
              </p>
            </div>
            {/* Ujjwal at the team bench, with a seat kept free. */}
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <ContextScene variant="cameo-careers" dark={false} className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
            </div>
          </div>
          <div className="mt-12">
            <Roles roles={careers.roles.items} email={careers.email} />
          </div>
        </div>
      </section>

      <ClosingCta
        title={careers.resume.title}
        body={careers.resume.body}
        rule="Join the team"
        actions={
          <>
            <ButtonLink href={resumeHref}>{careers.resume.action}</ButtonLink>
            <ButtonLink href="/our-space" variant="secondary">
              Meet the team
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
