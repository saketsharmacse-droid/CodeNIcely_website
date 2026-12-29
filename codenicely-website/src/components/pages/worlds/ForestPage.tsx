import { ButtonLink } from "@/components/ui/Button";
import { CountText } from "@/components/motion/CountText";
import { ContextScene } from "@/components/three/ContextScene";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { World } from "@/components/world/World";
import { getCaseStudy } from "@/content/caseStudies";
import type { Audience } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import { StepRail } from "@/components/pages/more/blocks";
import stage from "@/components/world/stage.module.css";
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
  return (
    <World name="forest" stills={["trailhead", "pair-1", "proof-1", "lookout"]}>
      <div data-beat="trailhead" data-side="left">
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
        </PageHeader>
      </div>

      <section data-surface="bone">
        <div data-beat="simple" data-side="right" className={cn("container-page", styles.turn, styles.short, styles.right)}>
          <div>
            <h2 className={cn("t-display", styles.claim)} data-say="mist">{pairs.title}</h2>
            {pairs.intro && <p className={cn("text-lead", styles.answer)} data-say="mist">{pairs.intro}</p>}
          </div>
        </div>
        <ol>
          {pairs.items.map((it, i) => (
            <li key={it.title} data-beat={`pair-${i}`} data-side={i % 2 ? "right" : "left"} className={stage.stop}>
              <div className={stage.hold}>
              <div data-place={`pair-${i}`} data-px="700" className={styles.stop}>
                <h3 className="t-display text-display-l" data-say="mist">{it.title}</h3>
                <p className={cn("text-lead", styles.answer)} data-say="mist">{it.body}</p>
              </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="bone">
        <div data-beat="results" data-side="left" className={cn("container-page", styles.turn, styles.short)}>
          <div>
            <h2 className={cn("t-display", styles.claim)} data-say="mist">{proof.title}</h2>
            {proof.intro && <p className={cn("text-lead", styles.answer)} data-say="mist">{proof.intro}</p>}
          </div>
        </div>
        <ul className="container-page">
          {proof.items.map((it, i) => {
            const c = getCaseStudy(it.slug);
            if (!c) return null;
            return (
              <li key={it.slug} data-beat={`proof-${i}`} data-side={i % 2 ? "left" : "right"} className={cn(styles.turn, styles.tall, i % 2 === 0 ? styles.right : "")}>
                <div className={styles.mark}>
                  <p className="t-label text-[var(--on-surface-2)]" data-say="mist">{c.sector}</p>
                  <h3 className={cn("t-display", styles.name)} data-say="mist">{c.client}</h3>
                  <dl className={styles.figures}>
                    {c.metrics.map((m) => (
                      <div key={m.label}>
                        <dd className="t-display t-tabular"><CountText value={m.value} /></dd>
                        <dt>{m.label}</dt>
                      </div>
                    ))}
                  </dl>
                  {it.quote && (
                    <figure className={styles.quote}>
                      <blockquote className="t-display text-display-s" data-say="mist">&ldquo;{it.quote.text}&rdquo;</blockquote>
                      <figcaption className="t-note mt-3 text-[var(--on-surface-2)]">
                        {it.quote.name}, {it.quote.role}
                      </figcaption>
                    </figure>
                  )}
                  {!it.quote && <p className="mt-6 text-lead" data-say="mist">{c.summary}</p>}
                  <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-6" aria-label={`Read the ${c.client} case study`}>
                    Read the case study
                  </ButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-surface="bone" data-beat="plan" data-side="wide" className={styles.plan}>
        <div className="container-page grid-page gap-y-12">
          <div className="col-span-full lg:col-span-9">
            <h2 className={cn("t-display", styles.claim)} data-say="mist">{plan.title}</h2>
            {plan.intro && <p className={cn("text-lead", styles.answer)} data-say="mist">{plan.intro}</p>}
          </div>
          <div className="col-span-full lg:col-span-7">
            <StepRail phases={plan.phases} />
          </div>
          <ContextScene variant="cameo-whiteboard" dark={false} className={cn("col-span-full lg:col-span-5", styles.board)} />
        </div>
      </section>

      <div data-surface="bone">
        <div data-beat="lookout" className={styles.lookout} />
        <div data-beat="vision" data-side="left">
          <ClosingCta title={a.closing.title} body={a.closing.body} surface="bone" />
        </div>
      </div>
    </World>
  );
}
