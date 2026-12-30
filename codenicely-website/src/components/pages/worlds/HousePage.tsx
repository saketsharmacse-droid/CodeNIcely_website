import { TeamMoment } from "@/components/media/TeamMoment";
import { Pairs } from "@/components/pages/more/blocks";
import more from "@/components/pages/more/careers.module.css";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ContextScene } from "@/components/three/ContextScene";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { spaceMedia } from "@/content/ourSpace";
import { careers as c, type Role } from "@/content/pagesMore";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Cols, Facts, Stop, Tally, whole, words } from "./parts";
import styles from "./house.module.css";

const resumeHref = `mailto:${c.email}?subject=${encodeURIComponent(c.generalSubject)}`;
/** Applying opens the visitor's own email with the role in the subject, as the official page does. */
const apply = (role: Role) =>
  `mailto:${c.email}?subject=${encodeURIComponent(`Application - ${role.title}`)}&body=${encodeURIComponent(
    `Hello CodeNicely team,\n\nI'd like to apply for the ${role.title} role (${role.department}, ${role.location}).\n\nName:\nPhone:\nLinkedIn / portfolio:\nYears of experience:\n\nPlease find my resume attached.\n`,
  )}`;

function Photo({ m, sizes, className }: { m: (typeof spaceMedia)["amphitheatre"]; sizes: string; className?: string }) {
  if (m.kind !== "photo") return null;
  return (
    <figure className={className}>
      <div data-reveal="media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.src} srcSet={m.sm !== m.src ? `${m.sm} 640w, ${m.src} ${m.width}w` : undefined} sizes={sizes} alt={m.alt} width={m.width} height={m.height} loading="lazy" decoding="async" />
      </div>
      <figcaption className={`t-note ${more.caption}`}>{m.caption}</figcaption>
    </figure>
  );
}

/** /careers, "The human engine": a house of workshops, and a chair left free in five of them. World: world/worlds/house.ts. */
export function HousePage() {
  const { amphitheatre, workshopSteps, fiveYears } = spaceMedia, { building, culture } = c.life;
  return (
    <World name="house" stills={["arrival", "why", "values", "roles", ...c.roles.items.map((_, i) => `role-${i + 1}`), "office", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          title={
            <>
              Build the Future of <span className="mark" data-draw>Startup Technology</span>
            </>
          }
          intro={c.intro}
        >
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="#open-roles">See open roles</ButtonLink>
            <ButtonLink href={resumeHref} variant="secondary">
              {c.resume.action}
            </ButtonLink>
          </div>
        </PageHeader>
      </div>
      <section data-surface="carbon" className={styles.night}>
        <Cols beat="why" set={30} title={c.why.title} intro={c.why.intro} items={c.why.perks} long />
      </section>

      {/* The real office and the people in it. */}
      <section data-solid data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={c.life.title} intro={c.life.intro} size="m" />
          <div className={cn("mt-12", more.life)}>
            <Photo m={amphitheatre} sizes="(min-width: 64rem) 58vw, 100vw" className={more.lifeMain} />
            <div className={more.lifeSide}>
              <Photo m={workshopSteps} sizes="(min-width: 64rem) 40vw, 50vw" />
              <Photo m={fiveYears} sizes="(min-width: 64rem) 40vw, 50vw" />
            </div>
          </div>
          <div className="mt-16 grid-page gap-y-10">
            <div className="col-span-full lg:col-span-6">
              <h3 className="t-display text-display-m">{building.title}</h3>
              <p className="mt-6 text-lead text-[var(--on-surface-2)]">{building.body}</p>
              <ul className={cn("mt-8", styles.points)}>
                {building.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <ButtonLink href="/our-space" variant="quiet" className="mt-8">
                See Our Space
              </ButtonLink>
            </div>
            <div className="col-span-full sm:col-span-6 lg:col-span-5 lg:col-start-8">
              <TeamMoment caption="The team, a few seconds at a time." />
            </div>
          </div>
          <div className="mt-20 grid-page items-end gap-y-8">
            <div className="col-span-full lg:col-span-6">
              <SectionHeading title={culture.title} intro={culture.intro} size="m" />
            </div>
            {/* Ujjwal at the team bench, with a seat kept free. */}
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <ContextScene variant="cameo-careers" dark={false} className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
            </div>
          </div>
          <div className="mt-10">
            <Pairs items={culture.items} />
          </div>
        </div>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="values" side="right" set={8} long words={styles.values}>
          <h2 className={words.claim}>{c.values.title}</h2>
          <p>{c.values.intro}</p>
          <Facts items={c.values.items.map((v) => ({ t: v.title, d: v.body }))} />
        </Stop>
        <Stop beat="roles" set={10} long>
          <h2 id="open-roles" className={cn(words.claim, "scroll-mt-28 lg:scroll-mt-[-20svh]")}>
            {c.roles.title}
          </h2>
          <p>{c.roles.intro}</p>
          <p>
            {c.roles.note} Applications go to{" "}
            <a className="link-u" href={resumeHref}>
              {c.email}
            </a>
            .
          </p>
        </Stop>
        {c.roles.items.map((r, i) => (
          <Stop key={r.title} as="article" beat={`role-${i + 1}`} side={i % 2 ? "left" : "right"} set={5} long words={styles.role}>
            <h3 className={words.claim}>{whole(r.title)}</h3>
            <p className={styles.meta}>
              {r.department}, {r.type}, {r.experience}
            </p>
            <p>{r.description}</p>
            <ul className={styles.skills} aria-label="Skills">
              {r.skills.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <p>{r.location}, office-based</p>
            <div className={styles.apply}>
              <ButtonLink href={apply(r)} aria-label={`Apply for ${r.title} by email`}>
                Apply by email
              </ButtonLink>
            </div>
          </Stop>
        ))}
        <Stop beat="office" set={7} long>
          <h2 className={words.claim}>{c.life.visit.title}</h2>
          <p>{c.life.visit.body}</p>
          <p>{c.life.body}</p>
          <Tally items={c.life.numbers} className={styles.three} />
          <address className={styles.address}>
            {site.address.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </Stop>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta
          title={c.resume.title}
          body={c.resume.body}
          rule="Join the team"
          actions={
            <>
              <ButtonLink href={resumeHref}>{c.resume.action}</ButtonLink>
              <ButtonLink href="/our-space" variant="secondary">
                Meet the team
              </ButtonLink>
            </>
          }
        />
      </div>
    </World>
  );
}
