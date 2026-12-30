import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { World } from "@/components/world/World";
import type { WorldName } from "@/components/world/runtime";
import type { CaseStudy } from "@/content/caseStudies";
import { client, host } from "@/content/clients";
import { cn } from "@/lib/cn";
import { High, Stop, Tally, whole, words } from "./parts";
import styles from "./study.module.css";

type Beat = "arrival" | "figures" | "context" | "challenge" | "needs" | "solution" | "features" | "engineering" | "impact" | "built" | "quote" | "close";
/** Where each study takes place, where its words stand, and which of its stops are after dark. */
const PLACE: Record<string, { world: WorldName; theme: string; right?: Beat[]; night: Beat[]; set: number }> = {
  vahak: { world: "ghat", theme: styles.ghat, right: ["needs", "features"], night: ["arrival", "figures", "context", "challenge", "needs", "solution", "features", "engineering", "impact", "close"], set: 14 },
  healthpotli: { world: "dispensary", theme: styles.dispensary, right: ["needs", "features"], night: ["features", "engineering", "impact", "quote", "close"], set: 3 },
  cashpo: { world: "files", theme: styles.files, right: ["needs", "features"], night: ["arrival", "figures", "context", "challenge"], set: 5 },
  gimbooks: { world: "ledger", theme: styles.ledger, right: ["needs", "features"], night: ["arrival", "figures", "context", "challenge", "needs", "solution", "features", "engineering", "impact", "built", "quote", "close"], set: 1.4 },
};
const BEATS: Beat[] = ["arrival", "figures", "context", "challenge", "needs", "solution", "features", "engineering", "impact", "built", "quote", "close"];

/** A leading published figure ("8 lakh+", "1M+", "#1", "100%") and the words after it. */
const FIGURE = /^(#?\d[\d,.]*(?:\s?(?:lakh|crore))?[MK]?\+?%?)\s+(.+)$/i;

/**
 * /case-studies/<slug>, "The journey of creation": one study, one place. The
 * same parts in the same order as the official page; the world and the side
 * the words stand on are the study's own.
 */
export function StudyPage({ c, next }: { c: CaseStudy; next: CaseStudy }) {
  const at = PLACE[c.slug] ?? PLACE.gimbooks;
  const who = client(c.client);
  const stop = (beat: Beat) => ({ beat, side: at.right?.includes(beat) ? ("right" as const) : ("left" as const), set: at.set });
  const ground = (beat: Beat) => (at.night.includes(beat) ? { "data-surface": "carbon", className: styles.night } : { "data-surface": "bone", className: styles.day });
  const list = (items: string[]) => (
    <ul className={cn(words.list, styles.list)}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <World name={at.world} stills={BEATS} className={cn(words.page, styles.world, at.theme)}>
      <section {...ground("arrival")}>
        <Stop {...stop("arrival")} words={styles.title}>
          <p className={words.tag}>Case study · {c.sector}</p>
          <h1 className={words.claim}>{whole(`${c.client} Case Study`)}</h1>
          <p className={styles.lead}>{c.headline}</p>
          <p className={styles.links}>
            <Link href="/case-studies" className="link-u inline-flex min-h-11 items-center gap-2 font-medium">
              <ArrowLeft size={15} strokeWidth={1.6} aria-hidden /> All case studies
            </Link>
            <a href={who.url} target="_blank" rel="noopener noreferrer" className="link-u inline-flex min-h-11 items-center font-medium">
              {c.client} website
              <span className="sr-only"> ({host(who.url)}, opens in a new tab)</span>
            </a>
          </p>
        </Stop>
      </section>
      <section {...ground("figures")} aria-label={`${c.client} in figures`}>
        <Stop {...stop("figures")}>
          <Tally items={c.metrics} className={styles.metrics} />
          <High items={c.tags} />
        </Stop>
      </section>
      <section {...ground("context")}>
        <Stop {...stop("context")} long words={styles.context}>
          <h2 className={words.tag}>Context</h2>
          <p className={styles.lead}>{c.context}</p>
          <p className={styles.where}>{[c.location, c.engagement].join(" · ")}</p>
        </Stop>
      </section>
      <section {...ground("challenge")}>
        <Stop {...stop("challenge")} long>
          <h2 className={words.claim}>The Challenge</h2>
          <p>{c.challenge}</p>
        </Stop>
      </section>
      <section {...ground("needs")}>
        <Stop {...stop("needs")} long>
          <h3 className={styles.head}>Requirements</h3>
          {list(c.requirements)}
        </Stop>
      </section>
      <section {...ground("solution")}>
        <Stop {...stop("solution")}>
          <h2 className={words.claim}>Our Solution</h2>
          <p>{c.solutionIntro}</p>
        </Stop>
      </section>
      <section {...ground("features")}>
        <Stop {...stop("features")} long>
          <h3 className={styles.head}>Core platform features</h3>
          {list(c.features)}
        </Stop>
      </section>
      <section {...ground("engineering")}>
        <Stop {...stop("engineering")} long>
          <h2 className={cn(words.claim, styles.took)}>What it took, and what it did.</h2>
          <h3 className={styles.sub}>Technical achievement</h3>
          {list(c.engineering)}
        </Stop>
      </section>
      <section {...ground("impact")}>
        <Stop {...stop("impact")} long>
          <h3 className={styles.head}>Business impact</h3>
          <ul className={styles.ledgerList}>
            {c.impact.map((t) => {
              const m = FIGURE.exec(t);
              return m ? (
                <li key={t}>
                  <strong>{m[1]}</strong>
                  <span>{m[2]}</span>
                </li>
              ) : (
                <li key={t} className={styles.plain}>
                  {t}
                </li>
              );
            })}
          </ul>
        </Stop>
      </section>
      <section {...ground("built")}>
        <Stop {...stop("built")} long>
          <h2 className={words.claim}>Built with</h2>
          <ul className={styles.stack}>
            {c.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <dl className={styles.facts}>
            {[
              { k: "Duration", v: c.engagement },
              { k: "Team size", v: c.teamSize },
              { k: "Team composition", v: c.team },
              { k: "Methodology", v: c.methodology },
              { k: "Our role", v: c.role },
            ].map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
        </Stop>
      </section>
      {c.quote && (
        <section {...ground("quote")}>
          <Stop {...stop("quote")} words={cn(styles.quote, c.quote.text.length > 220 && styles.longer)}>
            <h2 className={words.tag}>Client testimonial</h2>
            <blockquote>“{c.quote.text}”</blockquote>
            <p>— {c.quote.attribution}</p>
          </Stop>
        </section>
      )}
      <div {...ground("close")}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta surface={at.night.includes("close") ? "carbon" : "bone"} />
        </div>
      </div>
      <nav data-solid data-surface="carbon" aria-label="Next case study">
        <Link href={`/case-studies/${next.slug}`} className="container-page group grid-page gap-y-3 py-[clamp(3rem,7vw,6rem)]">
          <span className="t-label col-span-full text-[var(--on-surface-2)] lg:col-span-3">Next case study</span>
          <span className="col-span-full flex items-end justify-between gap-6 lg:col-span-9">
            <span>
              <span className="go-title t-display block text-display-l">{next.client}</span>
              <span className="t-note mt-3 block text-[var(--on-surface-2)]">{next.sector}</span>
            </span>
            <ArrowRight size={36} strokeWidth={1.25} aria-hidden className="mb-2 shrink-0 transition-transform group-hover:translate-x-2" />
          </span>
        </Link>
      </nav>
    </World>
  );
}
