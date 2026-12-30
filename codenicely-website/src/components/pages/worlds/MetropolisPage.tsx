import type { CSSProperties } from "react";
import Image from "next/image";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { Bullets } from "@/components/pages/services/Bullets";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { enterprise, teamPhoto } from "@/content/company";
import { enterprisePage as ep } from "@/content/pagesServices";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import { Stop, Tally } from "./parts";
import styles from "./metropolis.module.css";

/**
 * /enterprises, "The connected metropolis". A night flight down one avenue: over
 * the city, between its towers for the four needs, past the rooftops for what
 * gets built and how, down to the wet street for two real clients, and up again
 * once everything is connected. World: world/worlds/metropolis.ts.
 */
export function MetropolisPage() {
  return (
    <World name="metropolis" stills={["arrival", "numbers", "power", "need-0", "need-1", "need-2", "need-3", "build", "models", "stories", "story-0", "story-1", "mind", "leave", "close"]} className={styles.world}>
      <div data-beat="arrival" data-side="left">
        <PageHeader
          surface="carbon"
          className={styles.head}
          title={
            <>
              Expert Product Teams for <span className="mark" data-draw>Enterprise Innovation</span>
            </>
          }
          intro={ep.intro}
        >
          <CtaPair />
          <ul className="t-note mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[var(--on-surface-2)]">
            {ep.badges.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </PageHeader>
      </div>

      <section data-surface="carbon">
        <Stop beat="numbers" side="left" set={14} words={styles.numbers}>
          <h2 className="sr-only">In numbers</h2>
          <Tally items={ep.figures} />
        </Stop>
      </section>

      <section data-surface="carbon">
        <div data-beat="power" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="14" className={styles.words}>
              <h2 className={styles.claim}>{ep.challengesTitle}</h2>
              <p>{ep.challengesIntro}</p>
            </div>
          </div>
        </div>
        <ol>
          {enterprise.challenges.map((c, i) => (
            <li key={c.problem} data-beat={`need-${i}`} data-side={i % 2 ? "left" : "right"} className={stage.stop}>
              <div data-hold className={cn(stage.hold, i % 2 === 0 && styles.right)}>
                <div data-set="14" className={cn(styles.words, styles.need)}>
                  <h3 className={styles.claim}>{c.problem}</h3>
                  <p>{c.detail}</p>
                  <div className={styles.answer}>
                    <p className="t-note">Our approach</p>
                    <p>{c.answer}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="carbon">
        <div data-beat="build" data-side="wide" className={cn(stage.stop, stage.long)}>
          <div data-hold className={cn(stage.hold, styles.row)}>
            <div data-set="16" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>{ep.solutionsTitle}</h2>
              <p>{ep.solutionsIntro}</p>
            </div>
            <ul className={styles.four}>
              {enterprise.solutions.map((s, i) => (
                <li key={s.title} data-set={14 + i * 1.5} style={{ "--i": i } as CSSProperties}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <ul className={styles.kinds}>
                    {s.example.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-surface="carbon">
        <div data-beat="models" data-side="wide" className={cn(stage.stop, stage.long)}>
          <div data-hold className={cn(stage.hold, styles.row, styles.models)}>
            <div data-set="16" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>{ep.modelsTitle}</h2>
              <p>{ep.modelsIntro}</p>
            </div>
            <ul className={styles.three}>
              {ep.models.map((m, i) => (
                <li key={m.model} data-set={14 + i * 1.6} style={{ "--i": i } as CSSProperties}>
                  <p className={cn("t-tabular", styles.when)}>{m.duration}</p>
                  <h3>{m.model}</h3>
                  <p>Best for: {m.bestFor}</p>
                  <Bullets className={styles.list} items={m.features} />
                  <p className="t-note">{m.pricing}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-surface="carbon">
        <div data-beat="stories" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="12" className={styles.words}>
              <h2 className={styles.claim}>{ep.storiesTitle}</h2>
              <p>{ep.storiesIntro}</p>
            </div>
          </div>
        </div>
        {ep.stories.map((s, i) => {
          // A region in brackets is a qualifier: set small, and kept with the last word.
          const m = /^(.*?)(\S+)\s+\(([^)]+)\)$/.exec(s.client);
          return (
            <article key={s.client} data-beat={`story-${i}`} data-side={i % 2 ? "right" : "left"} className={cn(stage.stop, stage.long)}>
              <div data-hold className={cn(stage.hold, i % 2 === 1 && styles.right)}>
                <div data-set="7" className={cn(styles.words, styles.story)}>
                  <h3 className={styles.claim}>
                    {m ? (
                      <>
                        {m[1]}
                        <span className="whitespace-nowrap">
                          {m[2]} <span className={styles.region}>({m[3]})</span>
                        </span>
                      </>
                    ) : (
                      s.client
                    )}
                  </h3>
                  <p className={styles.when}>
                    {s.industry} · {s.duration}
                  </p>
                  <dl>
                    <div>
                      <dt>Challenge</dt>
                      <dd>{s.challenge}</dd>
                    </div>
                    <div>
                      <dt>Solution</dt>
                      <dd>{s.solution}</dd>
                    </div>
                    <div>
                      <dt>Enterprise Results</dt>
                      <dd>
                        <Bullets items={s.results} />
                      </dd>
                    </div>
                    <div>
                      <dt>Technology stack</dt>
                      <dd>{s.stack.join(" / ")}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section data-surface="carbon">
        <div data-beat="mind" data-side="wide" className={cn(stage.stop, stage.long)}>
          <div data-hold className={cn(stage.hold, styles.row)}>
            <div data-set="16" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>
                Enterprise Innovation with <span className="mark" data-draw>AI at the Core</span>
              </h2>
              <p>{ep.aiIntro}</p>
            </div>
            <ul className={styles.four}>
              {ep.aiCapabilities.map((c, i) => (
                <li key={c.capability} data-set={14 + i * 1.5} style={{ "--i": i } as CSSProperties}>
                  <h3>{c.capability}</h3>
                  <p>{c.description}</p>
                  <ul className={styles.kinds}>
                    {c.gains.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Flat on purpose: the commitments and the people, read closely. */}
      <section data-solid data-surface="carbon" className="section-y">
        <div className="container-page">
          <div className="mb-24 grid-page gap-y-6">
            <h2 className="t-display col-span-full text-display-m lg:col-span-6">{ep.aiClosing.title}</h2>
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <p className="mb-7 text-lead text-[var(--on-surface-2)]">{ep.aiClosing.body}</p>
              <CtaPair />
            </div>
          </div>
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
              <Image src={teamPhoto.src} alt={teamPhoto.alt} width={teamPhoto.width} height={teamPhoto.height} sizes="(min-width: 64rem) 60vw, 100vw" className="h-auto w-full" />
            </div>
            <figcaption className="col-span-full self-end lg:col-span-4" data-reveal>
              <p className="t-display text-display-s">{ep.teamTitle}</p>
              <p className="mt-3 text-small text-[var(--on-surface-2)]">{ep.teamBody}</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <div data-surface="carbon">
        <div data-beat="leave" className={styles.rise} />
        <div data-beat="close" data-side="left" className={styles.close}>
          <ClosingCta title={ep.closingTitle} body={ep.closingBody} badges={ep.closingBadges} primary="Schedule a Discovery Call" surface="carbon" />
        </div>
      </div>
    </World>
  );
}
