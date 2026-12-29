import { FounderReel } from "@/components/media/FounderReel";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { founderReels, fx } from "@/content/company";
import { fxPage as p } from "@/content/pagesCompany";
import { cn } from "@/lib/cn";
import { Cols, Stop, Tally, whole, words } from "./parts";
import styles from "./journey.module.css";

// Published order: Founder-Led Thinking is the fourth of five.
const pillars = [...fx.pillars.slice(0, 3), p.founderLed, ...fx.pillars.slice(3)];

/**
 * /founder-experience, "The founder's journey": from one lit window up a line of
 * five pylons, which are the five pillars, to a working station above the cloud.
 * World: world/worlds/cableway.ts.
 */
export function JourneyPage() {
  return (
    <World name="cableway" stills={["arrival", "first", "supported", "comein", "framework", "pillars", ...pillars.map((_, i) => `pillar-${i}`), "journey", "support", "bootstrapped", "movement", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          eyebrow={p.badge}
          title={
            <>
              The World&rsquo;s First <span className="mark" data-draw>Founder Experience</span> Framework
            </>
          }
          intro={p.intro}
        >
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book Free Fx Starter Call</ButtonLink>
            <ButtonLink href="/case-studies" variant="secondary">
              See Fx in Action
            </ButtonLink>
          </div>
        </PageHeader>
      </div>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="first" side="right" set={9} brief words={styles.figures}>
          <h2 className="sr-only">Fx in figures</h2>
          <Tally items={p.figures} />
        </Stop>
        <Stop beat="supported" side="left" set={9} words={styles.supported}>
          <h2 data-rattle className={words.claim}>
            {p.supported.title}
          </h2>
          <p>{p.supported.body}</p>
          <h3 className={styles.note}>{p.supported.jugglesTitle}</h3>
          <ul className={words.list}>
            {fx.juggles.map((j) => (
              <li key={j}>{j}</li>
            ))}
          </ul>
        </Stop>
        <div data-beat="comein" data-side="right" className={styles.pair}>
          <div data-hold>
            <div data-solid className={styles.reel}>
              <FounderReel reel={founderReels.businessGarh} caption="Meghal Agrawal, Founder & CEO, on CodeNicely." />
            </div>
            <div data-set={9} className={cn(words.words, styles.comein)}>
              <p className={words.tag}>{p.supported.comeInTitle}</p>
              <h3 className={words.claim}>{p.supported.comeIn[0]}</h3>
              {p.supported.comeIn.slice(1).map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </div>
        <Stop beat="framework" side="right" set={14} long words={styles.framework}>
          <h2 className={words.claim}>{p.framework.title}</h2>
          {p.framework.body.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <h3 className={styles.note}>{p.framework.providesTitle}</h3>
          <dl className={styles.provides}>
            {fx.provides.map((x) => (
              <div key={x.title}>
                <dt>{x.title}</dt>
                <dd>{x.body}</dd>
              </div>
            ))}
          </dl>
        </Stop>
        <Stop beat="pillars" side="left" set={14} brief>
          <h2 className={words.claim}>{p.pillarsTitle}</h2>
        </Stop>
      </section>
      {pillars.map((x, i) => (
        <section key={x.title} data-surface={i < 2 ? "carbon" : "bone"} className={i < 2 ? styles.night : styles.day}>
          <Stop as="article" beat={`pillar-${i}`} side={i % 2 ? "left" : "right"} set={12}>
            <h3 className={words.claim}>{whole(x.title)}</h3>
            <p>{x.body}</p>
          </Stop>
        </section>
      ))}

      <section data-surface="bone" className={styles.day}>
        <Cols beat="journey" set={40} title={whole(p.journeyTitle)} items={fx.journey.map((j) => ({ title: j.when, body: `${j.title}.`, items: [j.detail] }))} />
        <Stop beat="support" side="left" set={14} long words={styles.support}>
          <h2 className={words.claim}>{p.supportTitle}</h2>
          <dl>
            {fx.support.map((x) => (
              <div key={x.title}>
                <dt>{x.title}</dt>
                <dd>{x.body}</dd>
              </div>
            ))}
          </dl>
        </Stop>
        <Stop beat="bootstrapped" side="right" set={12}>
          <h2 className={words.claim}>{p.bootstrapped.title}</h2>
          <p className={styles.lead}>{p.bootstrapped.lead}</p>
          {p.bootstrapped.body.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </Stop>
        <Stop beat="movement" side="left" set={12} words={styles.movement}>
          <h2 className={words.claim}>{p.movement.title}</h2>
          <ul className={words.list}>
            {p.movement.lines.map((l) => (
              <li key={l.strong}>
                <strong>{l.strong}</strong> — {l.rest}
              </li>
            ))}
          </ul>
        </Stop>
      </section>

      <div data-surface="bone" className={styles.day}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta surface="bone" title={p.movement.close} body="Welcome to CodeNicely. Welcome to Fx." />
        </div>
      </div>
    </World>
  );
}
