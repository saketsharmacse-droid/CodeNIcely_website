import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Bullets } from "@/components/pages/services/Bullets";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { World } from "@/components/world/World";
import { host } from "@/content/clients";
import { type Industry, industryCopy as copy, industryFaq, proofIntro, proofOf } from "@/content/industries";
import { firstProject, youOwn } from "@/content/services";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./fabrication.module.css";

/** Which machine is at work while each part of the scope is read. */
const beats = ["cut", "drill", "weld", "lift"];

/**
 * /industries/metal-fabrication, "Piece mark by piece mark": one beam from the
 * rack to the frame. At every stop one half of the picture is the work and the
 * other is dark wall, and the words stand there at the size of shop lettering
 * (`data-set`); the terms are on the finished frame. World: world/worlds/fabrication.ts.
 */
export function FabricationPage({ ind }: { ind: Industry }) {
  const proof = proofOf(ind);
  const [gap, offcuts, board] = ind.pains;
  return (
    <World name="fabrication" stills={["mark", "gap", "offcuts", "board", "plan", "cut", "drill", "weld", "lift", "frame", "close"]} className={cn(styles.shop)}>
      <div data-beat="mark" data-side="left">
        <PageHeader className={styles.head} surface="carbon" eyebrow={ind.badge} title={ind.heading} intro={ind.intro}>
          <ul className="t-note mb-8 flex flex-wrap gap-x-8 gap-y-2">
            {ind.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <CtaPair primary={copy.cta} />
        </PageHeader>
      </div>

      <section data-surface="carbon" aria-labelledby="stuck">
        <div data-beat="gap" data-side="left" className={stage.stop}>
          <div data-hold className={cn(stage.hold, styles.gap)}>
            <h2 id="stuck" data-set="5.3" className={styles.kicker}>{copy.pains}</h2>
            <div data-set="5.3" className={styles.words}>
              <h3 className={styles.huge}>{gap.title}</h3>
              <p>{gap.body}</p>
            </div>
          </div>
        </div>
        <div data-beat="offcuts" data-side="left" className={stage.stop}>
          <div data-hold className={stage.hold}>
            <div data-set="6" className={styles.words}>
              <h3 className={styles.huge}>{offcuts.title}</h3>
              <p>{offcuts.body}</p>
            </div>
          </div>
        </div>
        <div data-beat="board" data-side="right" className={stage.stop}>
          <div data-hold className={cn(stage.hold, styles.right)}>
            <div data-set="6" className={styles.words}>
              <h3 className={styles.huge}>{board.title}</h3>
              <p>{board.body}</p>
            </div>
          </div>
        </div>
      </section>

      <section data-surface="carbon" aria-labelledby="project">
        <div data-beat="plan" data-side="left" className={cn(stage.stop, stage.long)}>
          <div data-hold className={stage.hold}>
            <div data-set="9" className={cn(styles.words, styles.sign)}>
              <h2 id="project" className={styles.huge}>{ind.firstProject.title}</h2>
              <p>{ind.firstProject.summary}</p>
              <dl>
                <dt>Timeline</dt>
                <dd>{ind.firstProject.timeline}</dd>
              </dl>
            </div>
          </div>
        </div>
        <ol>
          {ind.firstProject.scope.map((s, i) => (
            <li key={s} data-beat={beats[i]} data-side={i % 2 ? "right" : "left"} className={cn(stage.stop, stage.long)}>
              <div data-hold className={cn(stage.hold, i % 2 ? styles.right : "")}>
                <div data-set="6.5" className={cn(styles.words, styles.job)}>
                  {i === 0 && <h3 className={styles.kicker}>{copy.scope}</h3>}
                  <p className={styles.scope}>{s}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-surface="bone" aria-labelledby="terms">
        <div data-beat="frame" className={cn(stage.stop, stage.long, styles.yard)}>
          <div className={stage.hold}>
            <h2 id="terms" data-place="fascia" data-plain data-px="1240" data-surface="carbon" className={styles.fascia}>
              {copy.how}
            </h2>
            <ol className={styles.bays}>
              {firstProject.map((s, i) => (
                <li key={s.title} data-place={`bay-${i}`} data-px="280" className={styles.bay}>
                  <span className={styles.no}>0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* The drawing sheet: flat on purpose, for the part that is read closely. */}
      <section data-solid data-surface="bone" className={styles.sheet}>
        <div className="container-page">
          <div className="grid-page gap-y-6">
            <h2 className={cn("col-span-full lg:col-span-4", styles.claim)}>{copy.own}</h2>
            <div className="col-span-full lg:col-span-8">
              <Bullets items={youOwn} small={false} />
              <p className="mt-6 font-medium">{copy.price}</p>
            </div>
          </div>
          <h2 className={cn("mt-24", styles.claim)}>{copy.built}</h2>
          <p className="mt-4 text-lead text-[var(--on-surface-2)]">{proofIntro(ind)}</p>
          <ul className="mt-10 border-t border-[var(--rule-strong)]">
            {proof.map((c) => (
              <li key={c.name} className="grid-page gap-y-2 border-b border-[var(--rule)] py-6">
                <p className="t-display col-span-full text-display-s lg:col-span-4">{c.name}</p>
                <p className="t-note col-span-full pt-1 text-[var(--on-surface-2)] lg:col-span-3">{c.sector}</p>
                <p className="col-span-full lg:col-span-3">{c.built}</p>
                <p className="col-span-full lg:col-span-2 lg:justify-self-end">
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1 font-medium whitespace-nowrap">
                    {host(c.url)} <ArrowUpRight size={14} aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <div className="grid-page mt-24 gap-y-6">
            <h2 className={cn("col-span-full lg:col-span-4", styles.claim)}>{copy.tools}</h2>
            <div className="col-span-full lg:col-span-8">
              <p className="measure text-lead">{copy.toolsBody}</p>
              <Bullets className="mt-6" items={copy.toolsList(ind)} small={false} />
            </div>
          </div>
          <div className="grid-page mt-24 gap-y-10">
            <h2 className={cn("col-span-full lg:col-span-4", styles.claim)}>{copy.questions}</h2>
            <div className="col-span-full lg:col-span-8">
              {industryFaq(ind).map((f) => (
                <details key={f.q} className="group border-b border-[var(--rule-strong)] first:border-t">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="t-label text-[var(--on-surface-2)] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="measure pb-6 text-[var(--on-surface-2)]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <Link href="/industries" className="link-u mt-12 inline-flex items-center gap-2 font-medium">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden /> All industries
          </Link>
        </div>
      </section>

      <div data-surface="bone">
        <div className={styles.rise} />
        <div data-beat="close" data-side="left" className={styles.close}>
          <ClosingCta surface="bone" title={copy.closing.title} body={copy.closing.body} badges={copy.closing.badges} primary={copy.cta} />
        </div>
      </div>
    </World>
  );
}
