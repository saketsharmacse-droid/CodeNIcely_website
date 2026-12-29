import localFont from "next/font/local";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Bullets } from "@/components/pages/services/Bullets";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { World } from "@/components/world/World";
import { clientWork } from "@/content/company";
import { type Industry, industryFaq } from "@/content/industries";
import { firstProject, youOwn } from "@/content/services";
import { cn } from "@/lib/cn";
import stage from "@/components/world/stage.module.css";
import styles from "./fabrication.module.css";

/** The stencil cut of the site's own claim face (SIL OFL), for this shop only. */
const stencil = localFont({
  src: "../../../fonts/BigShouldersStencil-Variable-latin.woff2",
  weight: "600 900",
  variable: "--font-stencil",
  display: "swap",
  preload: false,
  fallback: ["Arial Narrow", "sans-serif"],
});

/** What the shop does while each part of the scope is read. */
const steps = ["Cut", "Drill", "Weld", "Raise"];
const beats = ["cut", "drill", "weld", "lift"];

/**
 * /industries/metal-fabrication, "Piece mark by piece mark": one beam from the
 * rack to the frame. On wide screens the words are fixed to the things in the
 * shop that would carry them (`data-place`); on small ones each stop has a plate
 * under its picture. World: world/worlds/fabrication.ts.
 */
export function FabricationPage({ ind }: { ind: Industry }) {
  const proof = ind.proof.map((name) => clientWork.find((c) => c.name === name) ?? { name, sector: "", built: "" });
  const [gap, offcuts, board] = ind.pains;
  return (
    <World name="fabrication" stills={["mark", "offcuts", "plan", "weld", "frame"]} className={cn(stencil.variable, styles.shop)}>
      <div data-beat="mark" data-side="left">
        <PageHeader className={styles.head} surface="carbon" eyebrow={ind.badge} title={ind.heading} intro={ind.intro}>
          <ul className="t-note mb-8 flex flex-wrap gap-x-8 gap-y-2">
            {ind.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <CtaPair primary="Book a Free Consultation" />
        </PageHeader>
      </div>

      <section data-surface="carbon" aria-labelledby="stuck">
        <div data-beat="gap" className={stage.stop}>
          <div className={stage.hold}>
            <div data-place="gap" data-px="1000" className={cn(styles.plate, styles.gap)}>
              <h2 id="stuck" className={styles.kicker}>Where the work gets stuck today</h2>
              <h3>{gap.title}</h3>
              <p>{gap.body}</p>
            </div>
          </div>
        </div>
        <div data-beat="offcuts" className={stage.stop}>
          <div className={stage.hold}>
            <div data-place="chalk" data-px="800" className={cn(styles.plate, styles.chalk)}>
              <h3>{offcuts.title}</h3>
              <p>{offcuts.body}</p>
            </div>
          </div>
        </div>
        <div data-beat="board" className={stage.stop}>
          <div className={stage.hold}>
            <div data-place="white" data-px="800" className={cn(styles.plate, styles.white)}>
              <h3>{board.title}</h3>
              <p>{board.body}</p>
            </div>
          </div>
        </div>
      </section>

      <section data-surface="carbon" aria-labelledby="project">
        <div data-beat="plan" className={cn(stage.stop, stage.long)}>
          <div className={stage.hold}>
            <div data-place="sign" data-px="1040" className={cn(styles.plate, styles.sign)}>
              <h2 id="project">{ind.firstProject.title}</h2>
              <p>{ind.firstProject.summary}</p>
              <dl>
                <dt>Timeline</dt>
                <dd>{ind.firstProject.timeline}</dd>
              </dl>
            </div>
          </div>
        </div>
        <h3 className="sr-only">Scope</h3>
        <ol>
          {ind.firstProject.scope.map((s, i) => (
            <li key={s} data-beat={beats[i]} className={cn(stage.stop, stage.long)}>
              <div className={stage.hold}>
                <div data-place={beats[i]} data-px="680" className={cn(styles.plate, styles.screen)}>
                  <p aria-hidden className={styles.step}>{steps[i]}</p>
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
            <h2 id="terms" data-place="fascia" data-px="1240" className={styles.fascia}>
              Fixed price, weekly demos, and you own it.
            </h2>
            <ol className={styles.bays}>
              {firstProject.map((s, i) => (
                <li key={s.title} data-place={`bay-${i}`} data-px="280" className={styles.bay}>
                  <span aria-hidden className={styles.no}>{i + 1}</span>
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
            <h2 className={cn("col-span-full lg:col-span-4", styles.claim)}>You own</h2>
            <Bullets className="col-span-full lg:col-span-8" items={youOwn} small={false} />
          </div>
          <ul className="mt-20 border-t border-[var(--rule-strong)]">
            {proof.map((c) => (
              <li key={c.name} className="grid-page gap-y-2 border-b border-[var(--rule)] py-6">
                <p className="t-display col-span-full text-display-s lg:col-span-4">{c.name}</p>
                <p className="t-note col-span-full pt-1 text-[var(--on-surface-2)] lg:col-span-3">{c.sector}</p>
                <p className="col-span-full lg:col-span-4">{c.built}</p>
                <p className="col-span-full lg:col-span-1 lg:justify-self-end">
                  {"caseStudy" in c && c.caseStudy ? (
                    <Link href={c.caseStudy} className="link-u font-medium whitespace-nowrap">Case study</Link>
                  ) : "url" in c && c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1 font-medium whitespace-nowrap">
                      Site <ArrowUpRight size={14} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
          <div className="grid-page mt-24 gap-y-10">
            <h2 className={cn("col-span-full lg:col-span-4", styles.claim)}>Before you call</h2>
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
        <div data-beat="close" data-side="left">
          <ClosingCta surface="bone" />
        </div>
      </div>
    </World>
  );
}
