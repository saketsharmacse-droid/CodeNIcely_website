import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { CountText } from "@/components/motion/CountText";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { World } from "@/components/world/World";
import { getCaseStudy } from "@/content/caseStudies";
import type { Audience } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import { Faq } from "@/components/pages/more/blocks";
import { words } from "./parts";
import styles from "./forest.module.css";

type Of<K> = Extract<Audience["sections"][number], { kind: K }>;

/**
 * /non-tech-founders, "A way through the trees". A founder with no technical
 * background is in unfamiliar woods: the page is the walk through them. Four
 * stops answer four worries, then the clients who have already walked it, the
 * plan, and a lookout with nothing in the way. World: world/worlds/forest.ts.
 */
export function ForestPage({ a }: { a: Audience }) {
  const pairs = a.sections.find((s) => s.kind === "pairs") as Of<"pairs">;
  const proof = a.sections.find((s) => s.kind === "proof") as Of<"proof">;
  const plan = a.sections.find((s) => s.kind === "phases") as Of<"phases">;
  const faq = a.sections.find((s) => s.kind === "faq") as Of<"faq">;
  const note = a.sections.find((s) => s.kind === "note") as Of<"note">;
  return (
    <World name="forest" stills={["trailhead", "simple", "pair-0", "pair-1", "pair-2", "pair-3", "results", "proof-0", "proof-1", "proof-2", "plan", "questions", "lookout", "vision"]} className={styles.world}>
      <div data-beat="trailhead" data-side="left">
        <PageHeader
          surface="patina"
          className={styles.head}
          eyebrow={a.kicker}
          title={
            <>
              {a.title[0]} <span className="mark" data-draw>{a.title[1]}</span>
            </>
          }
          intro={<p>{a.intro}</p>}
        >
          <CtaPair primary={a.primary} />
        </PageHeader>
      </div>

      <section data-surface="patina">
        <div data-beat="simple" data-side="right" className={stage.stop}>
          <div data-hold className={cn(stage.hold, styles.right)}>
            <div data-set="4.6" className={styles.words}>
              <h2 className={styles.claim}>{pairs.title}</h2>
              {pairs.intro && <p>{pairs.intro}</p>}
            </div>
          </div>
        </div>
        <ol>
          {pairs.items.map((it, i) => (
            <li key={it.title} data-beat={`pair-${i}`} data-side={i % 2 ? "right" : "left"} className={stage.stop}>
              <div data-hold className={cn(stage.hold, i % 2 ? styles.right : "")}>
                <div data-set="4.6" className={styles.words}>
                  <h3 className={cn(styles.claim, it.title.length > 32 && styles.long)}>{it.title}</h3>
                  <p>
                    <span className={styles.how}>How we help</span> {it.body}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="patina">
        <div data-beat="results" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="4.6" className={styles.words}>
              <h2 className={styles.claim}>{proof.title}</h2>
              {proof.intro && <p>{proof.intro}</p>}
            </div>
          </div>
        </div>
        <ul>
          {proof.items.map((it, i) => {
            const c = getCaseStudy(it.slug);
            if (!c) return null;
            return (
              <li key={it.slug} data-beat={`proof-${i}`} data-side={i % 2 ? "left" : "right"} className={cn(stage.stop, stage.long)}>
                <div data-hold className={cn(stage.hold, styles.client, i % 2 === 0 && styles.right)}>
                  <div data-set="4.4" className={cn(styles.words, styles.who)}>
                    <p className={styles.kicker}>{it.time ?? c.sector}</p>
                    <h3 className={styles.claim}>{c.client}</h3>
                    <p>{c.summary}</p>
                    <dl className={styles.figures}>
                      {c.metrics.map((m) => (
                        <div key={m.label}>
                          <dt>{m.label}</dt>
                          <dd className="t-tabular"><CountText value={m.value} /></dd>
                        </div>
                      ))}
                    </dl>
                    {it.quote && (
                      <figure className={styles.quote}>
                        <blockquote>&ldquo;{it.quote.text}&rdquo;</blockquote>
                        <figcaption>
                          {it.quote.name}, {it.quote.role}
                        </figcaption>
                      </figure>
                    )}
                    <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className={styles.more} aria-label={`Read the ${c.client} case study`}>
                      Read the case study
                    </ButtonLink>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-surface="patina">
        <div data-beat="plan" data-surface="bone" data-side="wide" className={cn(stage.stop, stage.long, styles.plan)}>
          <div data-hold className={cn(stage.hold, styles.steps)}>
            <div data-set="4.2" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>{plan.title}</h2>
              {plan.intro && <p>{plan.intro}</p>}
            </div>
            {/* The four steps stand one behind the other along the last of the trail. */}
            <ol>
              {plan.phases.map((p, i) => (
                <li key={p.name} data-set={[3.6, 4.6, 5.8, 7.2][i]} style={{ "--i": i } as CSSProperties}>
                  <span className={cn("t-tabular", styles.no)} aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <p className={styles.when}>{p.when}</p>
                  <h3>{p.name}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* At the edge of the wood: what is still being made, and the questions everybody asks. */}
      <section data-surface="bone" data-beat="questions" data-side="left" className={cn(words.flow, styles.ask)}>
        <div>
          <h2 className={styles.claim}>{faq.title}</h2>
          <div className="mt-10">
            <Faq items={faq.items} />
          </div>
          <h2 className={cn("mt-20", styles.claim)}>{note.title}</h2>
          {note.intro && <p className="mt-5 text-lead">{note.intro}</p>}
          <h3 className="mt-8 font-semibold">{note.heading}</h3>
          <p className="mt-2">{note.body}</p>
          <ButtonLink href="/resources" variant="quiet" className="mt-5">
            Subscribe for Updates
          </ButtonLink>
        </div>
      </section>

      <div data-surface="bone">
        <div data-beat="lookout" className={styles.lookout} />
        <div data-beat="vision" data-side="left">
          <ClosingCta title={a.closing.title} body={a.closing.body} primary={a.primary} surface="bone" />
        </div>
      </div>
    </World>
  );
}
