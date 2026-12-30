import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CountText } from "@/components/motion/CountText";
import { PageHeader } from "@/components/sections/PageHeader";
import { WorkMap } from "@/components/sections/WorkMap";
import { ClosingCta } from "@/components/sections/ClosingCta";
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
    <World name="dive" stills={["surface", "plunge", "study-0", "study-1", "study-2", "study-3", "seabed", "foundation", "ascent"]}>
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
              <div data-hold className={cn(stage.hold, i % 2 ? styles.right : "")}>
                {/* The whole study is one link, as it always was. */}
                <Link href={`/case-studies/${c.slug}`} data-set="4.8" className={styles.study}>
                  <span className={styles.name}>{c.client}</span>
                  <span className={styles.where}>
                    {c.sector} · {c.location}
                  </span>
                  <span className={styles.line}>{c.headline}</span>
                  <dl className={styles.figures}>
                    {c.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd className="t-tabular"><CountText value={m.value} /></dd>
                      </div>
                    ))}
                  </dl>
                  <span className={styles.go} aria-hidden>
                    <ArrowRight strokeWidth={1.75} />
                  </span>
                  <span className="sr-only">Read the {c.client} case study</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="carbon">
        <div data-beat="seabed" className={styles.seabed} />
        <div data-beat="foundation" data-side="wide" className={cn("container-page", styles.foundation)}>
          <h2 className={styles.claim} data-say="surface">Every product, and the stack beneath it.</h2>
          <p className={styles.how} data-say="surface">
            Choose a client to pull its strings taut — click again to pluck them. Each string is a technology named in that case study.
          </p>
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
