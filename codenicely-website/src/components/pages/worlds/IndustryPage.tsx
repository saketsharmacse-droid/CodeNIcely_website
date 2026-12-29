import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Bullets } from "@/components/pages/services/Bullets";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { World } from "@/components/world/World";
import type { WorldName } from "@/components/world/runtime";
import { host } from "@/content/clients";
import { type Industry, industryCopy as copy, industryFaq, proofIntro, proofOf } from "@/content/industries";
import { firstProject, youOwn } from "@/content/services";
import { cn } from "@/lib/cn";
import { Cols, Facts, High, Stop, words } from "./parts";
import styles from "./industry.module.css";

type Side = "left" | "right";
/** What an industry's world gives the page: where each part of its text stands, on which side, and whether that place is dark. */
export type Staging = {
  world: WorldName;
  /** A class with this world's own measure and colours. */
  look?: string;
  /** Three stops for what goes wrong, four for what gets built. */
  pains: [string, Side][];
  plan: [string, Side];
  scope: [string, Side][];
  how: [string, Side | "wide"];
  /** Stops where the picture, and so the ground of the words, is dark. */
  dark: string[];
  /** Metres from the camera to the words. */
  set: number;
};

/** An industry page in its own world. The words and their order are those of the official industry pages. */
export function IndustryPage({ ind, at }: { ind: Industry; at: Staging }) {
  const tone = (beat: string) => (at.dark.includes(beat) ? { "data-surface": "carbon", className: styles.night } : { "data-surface": "bone", className: styles.day });
  const beats = ["arrival", ...at.pains.map((p) => p[0]), at.plan[0], ...at.scope.map((p) => p[0]), at.how[0], "close"];
  const open = tone("arrival"), end = tone("close");
  return (
    <World name={at.world} stills={beats} className={cn(words.page, styles.world, at.look)}>
      <div data-beat="arrival" data-side="left" className={open.className}>
        <PageHeader surface={at.dark.includes("arrival") ? "carbon" : "bone"} className={cn(words.head, styles.head)} eyebrow={ind.badge} title={ind.heading} intro={ind.intro}>
          <High items={ind.highlights} className={styles.high} />
          <CtaPair primary={copy.cta} />
        </PageHeader>
      </div>

      <section aria-label={copy.pains}>
        {ind.pains.map((p, i) => (
          <div key={p.title} {...tone(at.pains[i][0])}>
            <Stop beat={at.pains[i][0]} side={at.pains[i][1]} set={at.set}>
              {i === 0 && <h2 className={styles.kicker}>{copy.pains}</h2>}
              <h3 className={words.claim}>{p.title}</h3>
              <p>{p.body}</p>
            </Stop>
          </div>
        ))}
      </section>

      <section aria-label={copy.project}>
        <div {...tone(at.plan[0])}>
          <Stop beat={at.plan[0]} side={at.plan[1]} set={at.set} long words={styles.plan}>
            <p className={styles.kicker}>{copy.project}</p>
            <h2 className={words.claim}>{ind.firstProject.title}</h2>
            <p>{ind.firstProject.summary}</p>
            <Facts items={[{ t: copy.timeline, d: ind.firstProject.timeline }]} />
          </Stop>
        </div>
        <ol>
          {ind.firstProject.scope.map((s, i) => (
            <li key={s} {...tone(at.scope[i][0])}>
              <Stop beat={at.scope[i][0]} side={at.scope[i][1]} set={at.set}>
                {i === 0 && <h3 className={styles.kicker}>{copy.scope}</h3>}
                <p className={styles.scope}>{s}</p>
              </Stop>
            </li>
          ))}
        </ol>
      </section>

      <section {...tone(at.how[0])}>
        {at.how[1] === "wide" ? (
          <Cols beat={at.how[0]} set={at.set} title={copy.how} items={firstProject} />
        ) : (
          <Stop beat={at.how[0]} side={at.how[1]} set={at.set} long words={styles.how}>
            <h2 className={words.claim}>{copy.how}</h2>
            <ol className={styles.steps}>
              {firstProject.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </Stop>
        )}
      </section>

      {/* Flat on purpose: the part that is read closely. */}
      <section data-solid data-surface="bone" className="section-y">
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
            {proofOf(ind).map((c) => (
              <li key={c.name} className="grid-page gap-y-2 border-b border-[var(--rule)] py-6">
                <p className="t-display col-span-full text-display-s lg:col-span-4">{c.name}</p>
                <p className="t-note col-span-full pt-1 text-[var(--on-surface-2)] lg:col-span-3">{c.sector}</p>
                <p className="col-span-full lg:col-span-3">{c.built}</p>
                <p className="col-span-full flex flex-col items-start gap-2 lg:col-span-2 lg:items-end">
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1 font-medium whitespace-nowrap">
                    {host(c.url)} <ArrowUpRight size={14} aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {c.study && (
                    <Link href={`/case-studies/${c.study}`} className="link-u font-medium whitespace-nowrap">
                      Case study
                    </Link>
                  )}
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
                    <span aria-hidden className="text-2xl leading-none text-[var(--on-surface-2)] transition-transform group-open:rotate-45">
                      +
                    </span>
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

      <div data-beat="close" data-side="left" className={cn(end.className, words.close)}>
        <ClosingCta surface={at.dark.includes("close") ? "carbon" : "bone"} title={copy.closing.title} body={copy.closing.body} badges={copy.closing.badges} primary={copy.cta} />
      </div>
    </World>
  );
}
