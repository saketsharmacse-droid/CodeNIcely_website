import Link from "next/link";
import { CountText } from "@/components/motion/CountText";
import { PageHeader } from "@/components/sections/PageHeader";
import { WorkMap } from "@/components/sections/WorkMap";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { caseStudies } from "@/content/caseStudies";
import { caseStudiesPage } from "@/content/pagesCompany";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./dive.module.css";

/**
 * /case-studies, "Beneath the surface". What a product looks like from above is
 * a buoy; the work is underneath it. The page goes under, passes the four studies
 * at their depths, and reaches the stack they are all tied to on the seabed.
 * World: world/worlds/dive.ts.
 */
export function DivePage() {
  return (
    <World name="dive" stills={["surface", "study-0", "study-2", "foundation"]}>
      <div data-beat="surface" data-side="left">
        <PageHeader
          className={styles.head}
          title={
            <>
              Case Studies <span className="mark" data-draw>That Inspire</span>
            </>
          }
          intro={caseStudiesPage.intro}
        />
      </div>

      <section data-surface="carbon" aria-labelledby="index-title">
        <h2 id="index-title" className="sr-only">
          All case studies
        </h2>
        <div data-beat="plunge" className={styles.plunge} />
        <ol>
          {caseStudies.map((c, i) => (
            <li key={c.slug} data-beat={`study-${i}`} data-side={i % 2 ? "right" : "left"} className={stage.stop}>
              <div className={stage.hold}>
              <article data-place={`study-${i}`} data-px="620" className={styles.text}>
                <p className="t-label text-[var(--on-surface-2)]" data-say="surface">
                  {c.sector} · {c.location}
                </p>
                <h3 className={cn("t-display", styles.name)} data-say="surface">
                  <Link href={`/case-studies/${c.slug}`}>{c.client}</Link>
                </h3>
                <p className={cn("text-lead", styles.line)} data-say="surface">{c.headline}</p>
                <dl className={styles.figures}>
                  {c.metrics.map((m) => (
                    <div key={m.label}>
                      <dd className="t-display t-tabular"><CountText value={m.value} /></dd>
                      <dt>{m.label}</dt>
                    </div>
                  ))}
                </dl>
                <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-8" aria-label={`Read the ${c.client} case study`}>
                  Read the case study
                </ButtonLink>
              </article>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="carbon">
        <div data-beat="seabed" className={styles.seabed} />
        <div data-beat="foundation" data-side="wide" className={cn("container-page", styles.foundation)}>
          <h2 className={cn("t-display", styles.claim)} data-say="surface">Every product, and the stack beneath it.</h2>
          <div className="mt-14">
            <WorkMap />
          </div>
        </div>
      </section>

      <div data-surface="carbon">
        <div className={styles.ascent} />
        <div data-beat="ascent" data-side="left">
          <ClosingCta title={caseStudiesPage.closing.title} body={caseStudiesPage.closing.body} surface="carbon" />
        </div>
      </div>
    </World>
  );
}
