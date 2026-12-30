import type { CSSProperties } from "react";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { Bullets } from "@/components/pages/services/Bullets";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { getCaseStudy } from "@/content/caseStudies";
import { audiences, type Audience, startupFounders } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import { founders } from "@/content/company";
import { Facts, High, Stop, Tally } from "./parts";
import styles from "./spark.module.css";

const a = audiences.startups;
type Of<K extends Audience["sections"][number]["kind"]> = Extract<Audience["sections"][number], { kind: K }>;
const plan = a.sections.find((s) => s.kind === "phases") as Of<"phases">;
const build = a.sections.find((s) => s.kind === "groups") as Of<"groups">;
const proof = a.sections.find((s) => s.kind === "proof") as Of<"proof">;

/** "Weeks 3–6" → [3, 6]: how much of the seven-week rule each phase takes. */
const weeks = (when: string) => {
  const m = /(\d+)(?:\D+(\d+))?/.exec(when);
  return [Number(m?.[1] ?? 1), Number(m?.[2] ?? m?.[1] ?? 1)];
};

/**
 * /startups, "The first spark". An ember on a workbench lights a drawing; over
 * four phases the drawing becomes a fire balloon that leaves by the window, and
 * the valley beyond fills with others. World: world/worlds/spark.ts.
 */
export function SparkPage() {
  const last = Math.max(...plan.phases.map((p) => weeks(p.when)[1]));
  return (
    <World name="spark" stills={["arrival", "numbers", "process", "phase-0", "phase-1", "phase-2", "phase-3", "build", "stories", "story-0", "story-1", "founders", "leave", "close"]} className={styles.world}>
      <div data-beat="arrival" data-side="left">
        <PageHeader
          surface="carbon"
          className={styles.head}
          eyebrow={a.lead ?? a.kicker}
          title={
            <>
              {a.title[0]} <span className="mark" data-draw>{a.title[1]}</span>
            </>
          }
          intro={
            <>
              {a.strap && <p className={styles.strap}>{a.strap}</p>}
              <p>{a.intro}</p>
              {a.aside && <p className="mt-4 font-medium text-[var(--on-surface)]">{a.aside}</p>}
            </>
          }
        >
          <CtaPair primary={a.primary} />
          {a.badges && <High items={a.badges} />}
        </PageHeader>
      </div>

      {a.figures && (
        <section data-surface="carbon">
          <Stop beat="numbers" side="left" set={0.7} words={styles.numbers}>
            <h2 className="sr-only">In numbers</h2>
            <Tally items={a.figures} />
          </Stop>
        </section>
      )}

      <section data-surface="carbon">
        <div data-beat="process" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="0.7" className={cn(styles.words, styles.title)}>
              <h2 className={styles.claim}>{plan.title}</h2>
              {plan.intro && <p>{plan.intro}</p>}
              {/* The plan to scale: each phase takes the weeks it takes. */}
              <div className={styles.rule} style={{ "--weeks": last } as CSSProperties} aria-hidden>
                <div>
                  {Array.from({ length: last }, (_, i) => (
                    <span key={i}>Week {i + 1}</span>
                  ))}
                </div>
                <div>
                  {plan.phases.map((p) => {
                    const [x, y] = weeks(p.when);
                    return (
                      <span key={p.name} style={{ gridColumn: `${x} / ${y + 1}` }}>
                        {p.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
        <ol>
          {plan.phases.map((p, i) => (
            <li key={p.name} data-beat={`phase-${i}`} data-side={i % 2 ? "left" : "right"} className={cn(stage.stop, i === 2 && stage.long)}>
              <div data-hold className={cn(stage.hold, i % 2 === 0 && styles.right)}>
                <div data-set={i === 0 ? "0.5" : "0.8"} className={cn(styles.words, styles.phase)}>
                  <p className={cn("t-tabular", styles.when)}>{p.when}</p>
                  <h3 className={styles.claim}>{p.name}</h3>
                  <p>{p.body}</p>
                  <div className={styles.list}>
                    <p className="t-note">Deliverables</p>
                    <Bullets items={p.items} small={false} />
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
            <div data-set="60" className={cn(styles.words, styles.lead)}>
              <h2 className={styles.claim}>{build.title}</h2>
              {build.intro && <p>{build.intro}</p>}
            </div>
            <dl className={styles.six}>
              {build.groups.map((g, i) => (
                <div key={g.title} data-set={52 + (i % 3) * 6} style={{ "--i": i } as CSSProperties}>
                  <dt>{g.title}</dt>
                  {g.items.map((it) => (
                    <dd key={it}>{it}</dd>
                  ))}
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section data-surface="carbon">
        <div data-beat="stories" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="40" className={cn(styles.words, styles.title)}>
              <h2 className={styles.claim}>{proof.title}</h2>
              {proof.intro && <p>{proof.intro}</p>}
            </div>
          </div>
        </div>
        {proof.items.map((it, i) => {
          const c = getCaseStudy(it.slug);
          if (!c) return null;
          return (
            <article key={it.slug} data-beat={`story-${i}`} data-side={i % 2 ? "right" : "left"} className={cn(stage.stop, stage.long)}>
              <div data-hold className={cn(stage.hold, i % 2 === 1 && styles.right)}>
                <div data-set="36" className={cn(styles.words, styles.story)}>
                  <p className={styles.when}>{c.sector}</p>
                  <h3 className={styles.claim}>{c.client}</h3>
                  {it.facts && <Facts items={[...it.facts, ...(it.time ? [{ t: "Delivery Timeline", d: it.time }] : [])]} />}
                  {it.quote && (
                    <figure className={styles.quote}>
                      <blockquote>&ldquo;{it.quote.text}&rdquo;</blockquote>
                      <figcaption className="t-note">
                        {it.quote.name}, {it.quote.role}
                      </figcaption>
                    </figure>
                  )}
                  <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-4" aria-label={`Read the ${c.client} case study`}>
                    Read the case study
                  </ButtonLink>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Two people started this the way its readers are starting: said plainly before the last climb. */}
      <section data-surface="carbon">
        <Stop beat="founders" side="left" set={40} words={cn(styles.title, styles.before)}>
          <h2 className={styles.claim}>{startupFounders.title}</h2>
          <p>{startupFounders.body}</p>
          <ul className={styles.pair}>
            {founders.map((f) => (
              <li key={f.name}>
                <strong>{f.name}</strong>
                <span>{f.role}</span>
              </li>
            ))}
          </ul>
        </Stop>
      </section>

      <div data-surface="carbon">
        <div data-beat="leave" className={styles.rise} />
        <div data-beat="close" data-side="left" className={styles.close}>
          <ClosingCta title={a.closing.title} body={a.closing.body} badges={a.closing.badges} primary={a.primary} surface="carbon" />
        </div>
      </div>
    </World>
  );
}
