import { Fragment, type CSSProperties } from "react";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { getCaseStudy } from "@/content/caseStudies";
import { audiences, type Audience } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import { Facts, High, Stop, Tally } from "./parts";
import styles from "./engine.module.css";

const a = audiences.scaleups;
type Of<K extends Audience["sections"][number]["kind"]> = Extract<Audience["sections"][number], { kind: K }>;
const strengthen = a.sections.find((s) => s.kind === "pairs") as Of<"pairs">;
const results = a.sections.find((s) => s.kind === "results") as Of<"results">;
const pods = a.sections.find((s) => s.kind === "groups") as Of<"groups">;
const proof = a.sections.find((s) => s.kind === "proof") as Of<"proof">;

/** Hyphenated words stay in one piece. */
const whole = (t: string) =>
  t.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="whitespace-nowrap">{w}</span>
    </Fragment>
  ));

/**
 * /scaleups, "The engine upgrade". One engine is rebuilt while it runs: each of
 * the four things we strengthen is one job done to it, the four pods are four
 * engines in step, and the stories are told walking back down the row.
 * World: world/worlds/engine.ts.
 */
export function EnginePage() {
  return (
    <World name="engine" stills={["arrival", "why", "pair-0", "pair-1", "pair-2", "pair-3", "results", "pods", "stories", "story-0", "story-1", "story-2", "close"]} className={styles.world}>
      <div data-beat="arrival" data-side="left">
        <PageHeader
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
          {a.badges && <High items={a.badges} />}
        </PageHeader>
      </div>

      <section data-surface="bone">
        <div data-beat="why" data-side="left" className={cn(stage.stop, styles.brief)}>
          <div data-hold className={stage.hold}>
            <div data-set="5" className={cn(styles.words, styles.title, styles.why)}>
              <h2 className={styles.claim}>{strengthen.title}</h2>
              {strengthen.intro && <p>{strengthen.intro}</p>}
              {a.figures && <Tally items={a.figures} className={styles.tally} />}
            </div>
          </div>
        </div>
        {strengthen.items.map((it, i) => (
          <article key={it.title} data-beat={`pair-${i}`} data-side={i % 2 ? "left" : "right"} className={stage.stop}>
            <div data-hold className={cn(stage.hold, i % 2 === 0 && styles.right)}>
              <div data-set="4.5" className={cn(styles.words, styles.pair)}>
                <h3 className={styles.claim}>{whole(it.title)}</h3>
                <p>{it.body}</p>
                {it.answer && (
                  <p className={styles.answer}>
                    <span>Our Solution</span> {it.answer}
                  </p>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section data-surface="bone">
        <Stop beat="results" side="left" set={5} words={styles.title}>
          <h2 className={styles.claim}>{results.title}</h2>
          {results.intro && <p>{results.intro}</p>}
          <Tally items={results.items} className={styles.tally} />
        </Stop>
      </section>

      <section data-surface="bone">
        <div data-beat="pods" data-side="wide" className={cn(stage.stop, stage.long)}>
          <div data-hold className={cn(stage.hold, styles.row)}>
            <div data-set="24" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>{pods.title}</h2>
              {pods.intro && <p>{pods.intro}</p>}
            </div>
            <div className={styles.four}>
              {pods.groups.map((g, i) => (
                <div key={g.title} data-pod data-set="22" style={{ "--i": i } as CSSProperties}>
                  <h3>{g.title}</h3>
                  {g.body && <p>{g.body}</p>}
                  <p className={styles.skills}>Key Skills</p>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-surface="bone">
        <div data-beat="stories" data-side="left" className={cn(stage.stop, styles.brief)}>
          <div data-hold className={stage.hold}>
            <div data-set="7" className={cn(styles.words, styles.title)}>
              <h2 className={styles.claim}>{proof.title}</h2>
              {proof.intro && <p>{proof.intro}</p>}
            </div>
          </div>
        </div>
        {proof.items.map((it, i) => {
          const c = getCaseStudy(it.slug);
          if (!c) return null;
          return (
            <article key={it.slug} data-beat={`story-${i}`} data-side={i % 2 ? "right" : "left"} className={stage.stop}>
              <div data-hold className={cn(stage.hold, i % 2 === 1 && styles.right)}>
                <div data-set="5" className={cn(styles.words, styles.story)}>
                  <p className={styles.sector}>{it.time ?? c.sector}</p>
                  <h3 className={styles.claim}>{c.client}</h3>
                  {it.facts && <Facts items={it.facts} />}
                  <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-4" aria-label={`Read the ${c.client} case study`}>
                    Read the case study
                  </ButtonLink>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <div data-surface="bone">
        <div data-beat="close" data-side="left" className={styles.close}>
          <ClosingCta title={a.closing.title} body={a.closing.body} badges={a.closing.badges} primary={a.primary} surface="bone" />
        </div>
      </div>
    </World>
  );
}
