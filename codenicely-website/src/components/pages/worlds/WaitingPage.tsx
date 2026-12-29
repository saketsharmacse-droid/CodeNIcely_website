import type { CSSProperties } from "react";
import { InterestForm } from "@/components/pages/more/InterestForm";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import type { WorldName } from "@/components/world/runtime";
import type { Preparing } from "@/content/pagesMore";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Stop, Tally, words } from "./parts";
import styles from "./waiting.module.css";

type Side = "left" | "right";
/** What a waiting page's world gives it: the side of each stop, which of them are dark, and whether the figures come before the plans. */
export type WaitingAt = { world: WorldName; look?: string; soon: Side; plans: Side[]; figuresFirst?: boolean; dark: string[]; set: number };

/**
 * The three things the company has announced but not opened (Founder Circle, Resources
 * Hub, The Build Podcast). Each has a place of its own that is ready and still empty:
 * the page says so plainly, keeps the waitlist working and points to what already exists.
 */
export function WaitingPage({ p, at, meanwhile }: { p: Preparing; at: WaitingAt; meanwhile: { label: string; href: string; body: string }[] }) {
  const tone = (beat: string) => (at.dark.includes(beat) ? { "data-surface": "carbon", className: styles.night } : { "data-surface": "bone", className: styles.day });
  const plans = p.plans.map((_, i) => `plan-${i + 1}`), figures = p.figures ? ["figures"] : [], open = tone("arrival"), end = tone("close");
  const beats = ["arrival", ...(at.figuresFirst ? figures : []), "soon", ...plans, ...(at.figuresFirst ? [] : figures), "close"];
  const why = p.figures && (
    <section {...tone("figures")} aria-label={p.figures.title ?? p.title}>
      <Stop beat="figures" side="wide" set={at.set} at="low" long words={styles.why}>
        {p.figures.title && <h2 className={words.claim}>{p.figures.title}</h2>}
        <div style={{ "--n": p.figures.items.length } as CSSProperties}>
          <Tally items={p.figures.items} className={styles.tally} />
        </div>
      </Stop>
    </section>
  );
  const other = (
    <ButtonLink href={p.other.href ?? site.booking} variant="secondary">
      {p.other.label}
    </ButtonLink>
  );
  return (
    <World name={at.world} stills={beats} className={cn(words.page, styles.world, at.look)}>
      <div data-beat="arrival" data-side="left" className={open.className}>
        <PageHeader surface={at.dark.includes("arrival") ? "carbon" : "bone"} className={words.head} eyebrow="In preparation" title={p.title} intro={p.lede}>
          <div className={styles.buttons}>
            <ButtonLink href="#join">{p.join}</ButtonLink>
            {other}
          </div>
        </PageHeader>
      </div>

      {at.figuresFirst && why}
      <section {...tone("soon")}>
        <Stop beat="soon" side={at.soon} set={at.set} long>
          <h2 className={words.claim}>Coming soon</h2>
          <p>{p.intro}</p>
        </Stop>
      </section>
      <section aria-labelledby="plans-title">
        {p.plans.map((q, i) => (
          <div key={q.title} {...tone(plans[i])}>
            <Stop beat={plans[i]} side={at.plans[i]} set={at.set} long={i === 0}>
              {i === 0 && (
                <h2 id="plans-title" className={styles.kicker}>
                  {p.plansTitle}
                </h2>
              )}
              {i === 0 && <p className={styles.under}>{p.plansIntro}</p>}
              <h3 className={words.claim}>{q.title}</h3>
              <p>{q.body}</p>
            </Stop>
          </div>
        ))}
      </section>
      {!at.figuresFirst && why}

      <section data-solid data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title="Already here" intro="While this is being prepared, these pages cover the same ground." size="m" />
          <ul className="mt-12 border-t border-[var(--rule-strong)]">
            {meanwhile.map((m) => (
              <li key={m.href} className="grid-page items-baseline gap-y-3 border-b border-[var(--rule)] py-6">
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

      <section id="join" {...end}>
        <Stop beat="close" side="left" set={at.set} long>
          <h2 className={words.claim}>{p.closing.title}</h2>
          <p>{p.closing.body}</p>
          <div className={styles.form}>
            <InterestForm list={p.list} name={p.title} />
          </div>
          <div className={styles.buttons}>
            <ButtonLink href={site.booking} variant="secondary">
              Schedule a Discovery Call
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Tell Us What You Need
            </ButtonLink>
          </div>
        </Stop>
      </section>
    </World>
  );
}
