import type { CSSProperties } from "react";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { site } from "@/content/site";
import { whatItsLike as w } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import { High, Roll, Stop, Tally, whole, words } from "./parts";
import styles from "./studio.module.css";

const SIDES = ["left", "right", "left", "right"] as const;

/**
 * /what-its-like, "A day inside the studio". Seven weeks pass like one day's
 * light round one table. World: world/worlds/studio.ts.
 */
export function StudioPage() {
  return (
    <World name="studio" stills={["arrival", "journey", ...w.journey.phases.map((_, i) => `phase-${i}`), "day", "clear", "support", "built", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          eyebrow="Working with us"
          title={
            <>
              {w.title[0]} <span className="mark" data-draw>{w.title[1]}</span>
            </>
          }
          intro={w.intro}
        >
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={site.booking}>Start Your Journey</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Talk to a Founder
            </ButtonLink>
          </div>
        </PageHeader>
      </div>

      <section data-surface="bone" className={styles.day}>
        <Stop beat="journey" side="right" set={6} brief words={styles.title}>
          <h2 className={words.claim}>{whole(w.journey.title)}</h2>
          <p>{w.journey.intro}</p>
        </Stop>
      </section>
      {w.journey.phases.map((p, i) => (
        <section key={p.name} data-surface={i === 3 ? "carbon" : "bone"} className={i === 3 ? styles.night : styles.day}>
          <Stop as="article" beat={`phase-${i}`} side={SIDES[i]} set={4} long words={styles.phase}>
            <p className={words.tag}>{p.when}</p>
            <h3 className={words.claim}>{p.name}</h3>
            <p className={styles.lede}>{p.body}</p>
            <High items={p.tags ?? []} className={styles.tags} />
            <h4>What we do</h4>
            <ul className={styles.does}>
              {p.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
            <h4>Your experience</h4>
            <p className={styles.feel}>{p.feel}</p>
          </Stop>
        </section>
      ))}

      <section data-surface="bone" className={styles.day}>
        <div data-beat="day" data-side="wide" className={cn(styles.hours, words.wide)}>
          <div data-hold className={styles.room}>
            <div data-set={8} className={cn(words.words, words.over)}>
              <h2 className={words.claim}>{w.day.title}</h2>
              <p>{w.day.intro}</p>
            </div>
            <ol className={words.cols}>
              {w.day.moments.map((m, i) => (
                <li key={m.title} data-set={8} style={{ "--i": i } as CSSProperties}>
                  <p className={styles.time}>{m.time}</p>
                  <h3>{m.title}</h3>
                  <p>{m.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Stop beat="clear" side="left" set={5} words={styles.clear}>
          <h2 className={words.claim}>{w.clear.title}</h2>
          <p>{w.clear.intro}</p>
          <Tally items={w.clear.figures} className={styles.three} />
          <ButtonLink href={site.booking} variant="secondary" className="mt-8">
            {w.clear.action}
          </ButtonLink>
        </Stop>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="support" ground="bone" side="right" set={5} long words={styles.support}>
          <h2 className={words.claim}>{w.support.title}</h2>
          <p>{w.support.intro}</p>
          <dl>
            {w.support.items.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd className={styles.when}>{s.when}</dd>
                <dd>{s.body}</dd>
              </div>
            ))}
          </dl>
        </Stop>
        <div data-beat="built" data-side="left" className={cn(words.flow, styles.built)}>
          <div>
            <h2 className={words.claim}>{w.built.title}</h2>
            <p className="mt-5 text-lead">{w.built.intro}</p>
            <Roll names={w.built.names} />
          </div>
        </div>
      </section>

      <div data-surface="carbon" className={styles.night}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta
            surface="carbon"
            title={w.closing.title}
            body={w.closing.body}
            actions={
              <>
                <ButtonLink href={site.booking}>{w.closing.primary}</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  {w.closing.secondary}
                </ButtonLink>
              </>
            }
          />
        </div>
      </div>
    </World>
  );
}
