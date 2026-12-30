import { ArrowRight, Check, Minus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FounderReel } from "@/components/media/FounderReel";
import { FoundersAperture } from "@/components/media/FoundersAperture";
import { TeamMoment } from "@/components/media/TeamMoment";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { founderReels, founders, teamPhoto } from "@/content/company";
import { history } from "@/content/history";
import { aboutPage as a } from "@/content/pagesCompany";
import { principles } from "@/content/services";
import { figures, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Cols, High, Stop, Tally, words } from "./parts";
import styles from "./years.module.css";

/** Which chapters fall in the dark: the nights of 2019 to 2021. */
const DARK = [3];

/**
 * /why-codenicely, "The moments that built us": one gate, one tree, one house,
 * and the years going by. World: world/worlds/years.ts.
 */
export function YearsPage() {
  return (
    <World name="years" stills={["arrival", "mission", "leadership", "founder-0", "founder-1", "belief", "story", ...history.chapters.map((_, i) => `year-${i}`), "team", "philosophy", "compare", "designed", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          title={
            <>
              Why <span className="mark" data-draw>CodeNicely</span>?
            </>
          }
          intro={a.intro}
        />
      </div>

      <section data-surface="bone" className={styles.day}>
        <Stop beat="mission" ground="carbon" side="left" set={12} long words={styles.mission}>
          <h2 className={words.tag}>{a.mission.title}</h2>
          <p className={words.claim}>{a.mission.body}</p>
          <Tally items={figures.map((f) => ({ value: `${f.value}${f.suffix}`, label: f.label }))} className={styles.four} />
          <blockquote>“{a.mission.quote}”</blockquote>
        </Stop>
      </section>

      <section id="leadership" data-surface="bone" className={cn(styles.day, "scroll-mt-[var(--header-h)]")}>
        <Stop beat="leadership" side="left" set={12} brief>
          <h2 className={words.claim}>{a.leadership.title}</h2>
          <p>{a.leadership.intro}</p>
        </Stop>
        {founders.map((f, i) => (
          <Stop key={f.name} as="article" beat={`founder-${i}`} side="left" set={9} long words={styles.person}>
            <h3 className={words.claim}>{f.name}</h3>
            <p className={styles.role}>{f.role}</p>
            <p className={styles.where}>
              {f.location && <>{f.location} · </>}
              {f.education}
            </p>
            <p>{f.bio}</p>
            <h4>Focus areas</h4>
            <High items={f.focus} className={styles.focus} />
          </Stop>
        ))}
        <Stop beat="belief" side="left" set={9} words={styles.belief}>
          <blockquote>“{a.leadership.quote}”</blockquote>
          <p>
            {founders.map((f, i) => (
              <span key={f.name} className={styles.sign}>
                <strong>{f.name}</strong>
                {i ? "Co-founder & CTO" : "Founder & CEO"}
              </span>
            ))}
          </p>
        </Stop>
      </section>
      <section data-solid data-surface="carbon" className={styles.film} aria-label="A message from the founders">
        <div className="container-page">
          <FoundersAperture />
        </div>
      </section>

      <section data-surface="bone" className={styles.day} aria-labelledby="story-title">
        <div data-beat="story" data-side="left" className={styles.story}>
          <div data-hold>
            <div data-set={12} className={words.words}>
              <h2 id="story-title" data-rattle className={words.claim}>
                {history.title}
              </h2>
              <p>{history.intro}</p>
            </div>
            <div data-solid className={styles.reel}>
              <FounderReel reel={founderReels.tieRaipur} caption="Meghal Agrawal, Founder & CEO, on CodeNicely." />
            </div>
          </div>
        </div>
      </section>
      {history.chapters.map((c, i) => (
        <section key={c.when} data-surface={DARK.includes(i) ? "carbon" : "bone"} className={DARK.includes(i) ? styles.night : styles.day}>
          <Stop as="article" beat={`year-${i}`} side="left" set={12} words={styles.year}>
            <p className={styles.when}>{c.when}</p>
            <h3 className={words.claim}>{c.title}</h3>
            <p>{c.body}</p>
          </Stop>
        </section>
      ))}

      <section data-surface="bone" className={styles.day}>
        <Stop beat="team" side="left" set={12}>
          <h2 className={words.claim}>{a.team.title}</h2>
          <p>{a.team.body}</p>
        </Stop>
      </section>
      <section data-solid data-surface="bone" className={styles.team}>
        <div className="container-page">
          <figure>
            <Image src={teamPhoto.src} alt={teamPhoto.alt} width={teamPhoto.width} height={teamPhoto.height} sizes="(min-width: 1520px) 1376px, calc(100vw - 2 * clamp(1.25rem, 4.2vw, 4.5rem))" className="h-auto w-full" />
            <figcaption className="t-note mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-[var(--on-surface-2)]">
              <span>The CodeNicely team, celebrating five years.</span>
              <Link href="/our-space" className="link-u inline-flex min-h-11 items-center gap-2 font-medium text-[var(--on-surface)]">
                Step into our space <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
              </Link>
            </figcaption>
          </figure>
          <div className="mt-16 grid-page items-center gap-y-10">
            <div className="col-span-full lg:col-span-6">
              <TeamMoment caption="Run by real humans who care." />
            </div>
            <ul className={cn("col-span-full lg:col-span-5 lg:col-start-8", styles.principles)}>
              {principles.map((p) => (
                <li key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-surface="bone" className={styles.day}>
        <Cols beat="philosophy" set={14} title={a.philosophy.title} intro={a.philosophy.subtitle} items={a.philosophy.items} className={styles.three} />
        <Stop beat="compare" ground="carbon" side="left" set={12} long words={styles.compare}>
          <h2 className={words.claim}>{a.compare.title}</h2>
          <p>{a.compare.subtitle}</p>
          <table>
            <caption className="sr-only">{a.compare.subtitle}</caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {a.compare.columns.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {a.compare.rows.map((r) => (
                <tr key={r.feature}>
                  <th scope="row">{r.feature}</th>
                  {r.values.map((v, k) => (
                    <td key={k}>
                      {v ? <Check size={22} strokeWidth={2.2} className="mx-auto" aria-hidden /> : <Minus size={20} strokeWidth={1.6} className="mx-auto" aria-hidden />}
                      <span className="sr-only">{v ? "Yes" : "No"}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Stop>
        <Stop beat="designed" ground="carbon" side="left" set={12} long words={styles.designed}>
          <h2 className={words.claim}>{a.designedFor.title}</h2>
          <p>{a.designedFor.subtitle}</p>
          <dl>
            {a.designedFor.items.map((it) => (
              <div key={it.title}>
                <dt>{it.title}</dt>
                <dd>{it.body}</dd>
              </div>
            ))}
          </dl>
        </Stop>
      </section>

      <div data-surface="carbon" className={styles.night}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta
            surface="carbon"
            title={a.closing.title}
            body={a.closing.body}
            actions={
              <>
                <ButtonLink href="/contact">Get Instant Quote</ButtonLink>
                <ButtonLink href={site.booking} variant="secondary">
                  Talk to a Strategist
                </ButtonLink>
              </>
            }
          />
        </div>
      </div>
    </World>
  );
}
