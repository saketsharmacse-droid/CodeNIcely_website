import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Bullets } from "@/components/pages/services/Bullets";
import { getCaseStudy } from "@/content/caseStudies";
import type { AudienceProof, Phase } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import styles from "./more.module.css";
import { CountText } from "@/components/motion/CountText";

const delay = (i: number, step = 70) => ({ ["--reveal-delay" as string]: i * step });

/** "Week 1" → [1,1], "Weeks 3–6" → [3,6]; null when a phase is not measured in weeks. */
function weekSpan(when: string): [number, number] | null {
  const m = /^Weeks?\s+(\d+)(?:\s*[–-]\s*(\d+))?$/.exec(when.trim());
  if (!m) return null;
  const a = Number(m[1]);
  return [a, m[2] ? Number(m[2]) : a];
}

/**
 * A build plan drawn to scale: each phase occupies the weeks it takes on a
 * seven-week track, so "Weeks 3–6" reads as long as it is. Below the track,
 * what each phase delivers. On narrow screens the track turns vertical.
 */
export function WeekTrack({ phases, itemsLabel = "Deliverables" }: { phases: Phase[]; itemsLabel?: string }) {
  const spans = phases.map((p) => weekSpan(p.when) ?? ([1, 1] as [number, number]));
  const total = Math.max(...spans.map((s) => s[1]));
  return (
    <div className={styles.track} style={{ ["--weeks" as string]: total, ["--phases" as string]: phases.length }}>
      <div className={styles.trackChart} aria-hidden data-inview="">
        <div className={styles.trackScale}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="t-note t-tabular">
              Week {i + 1}
            </span>
          ))}
        </div>
        <div className={styles.trackBars}>
          {phases.map((p, i) => (
            <span
              key={p.name}
              className={styles.trackBar}
              style={{ gridColumn: `${spans[i][0]} / ${spans[i][1] + 1}`, ["--i" as string]: i }}
            >
              <span className="t-note">{p.name}</span>
            </span>
          ))}
        </div>
      </div>
      <ol className={styles.trackPhases}>
        {phases.map((p, i) => (
          <li key={p.name} className={styles.trackPhase} data-reveal style={delay(i, 110)}>
            <p className="t-label text-[var(--accent-text)]">{p.when}</p>
            <h3 className="t-display mt-2 text-display-s">{p.name}</h3>
            <p className="mt-3 text-small text-[var(--on-surface-2)]">{p.body}</p>
            {p.items.length > 0 && (
              <div className="mt-5">
                <p className="t-note mb-2 text-[var(--on-surface-2)]">{itemsLabel}</p>
                <Bullets items={p.items} />
              </div>
            )}
            {p.feel && <p className={cn("mt-5 text-small", styles.feel)}>{p.feel}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Steps whose lengths are not comparable (45 minutes, a week, ongoing): a numbered rail. */
export function StepRail({ phases }: { phases: Phase[] }) {
  return (
    <ol data-steps className={styles.rail}>
      {phases.map((p, i) => (
        <li key={p.name} className={styles.railStep} data-reveal style={{ ...delay(i, 90), ["--i" as string]: i }}>
          <span data-step-no="outline" className={cn("t-display t-tabular", styles.railNo)} aria-hidden>
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="t-label text-[var(--accent-text)]">{p.when}</p>
            <h3 className="t-display mt-2 text-display-s">{p.name}</h3>
            <p className="mt-3 max-w-[36rem] text-[var(--on-surface-2)]">{p.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A statement and, where the page gives one, the answer to it: ruled rows, not cards. */
export function Pairs({ items, answerLabel = "How we deliver it" }: { items: { title: string; body: string; answer?: string }[]; answerLabel?: string }) {
  /* One-line answers read as statements, not footnotes: set them a tier up, in
     the main ink, on the title's baseline. Long answers keep the reading size. */
  const short = items.every((it) => !it.answer && it.body.length <= 120);
  return (
    <ul data-rules data-motion="cascade" className="border-t border-[var(--rule-strong)]">
      {items.map((it, i) => (
        <li key={it.title} className={cn("grid-page gap-y-3 border-b border-[var(--rule)] py-8 lg:py-10", short && "lg:items-baseline")} data-reveal style={delay(i)}>
          <h3 data-title className="t-display col-span-full text-display-s md:col-span-8 lg:col-span-4">{it.title}</h3>
          <p data-body className={cn("col-span-full md:col-span-8", short ? "text-lead text-pretty lg:col-span-7 lg:col-start-6" : "text-[var(--on-surface-2)]", it.answer ? "lg:col-span-4 lg:col-start-5" : !short && "lg:col-span-6 lg:col-start-6")}>
            {it.body}
          </p>
          {it.answer && (
            <p data-body className="col-span-full md:col-span-8 lg:col-span-3 lg:col-start-10">
              <span className="t-note mb-2 block text-[var(--on-surface-2)]">{answerLabel}</span>
              <span className="font-medium">{it.answer}</span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

/** What gets built: an index, one group per row, the examples set as a run of text. */
export function Groups({ groups }: { groups: { title: string; body?: string; items: string[] }[] }) {
  return (
    <dl data-motion="cascade" className="border-t border-[var(--rule-strong)]">
      {groups.map((g, i) => (
        <div key={g.title} className="grid-page gap-y-2 border-b border-[var(--rule)] py-6" data-reveal style={delay(i, 50)}>
          <dt data-title className="col-span-full font-medium md:col-span-3 lg:col-span-4">
            <span className="t-display text-display-s">{g.title}</span>
          </dt>
          <dd className="col-span-full md:col-span-5 lg:col-span-8">
            {g.body && <p data-body className="text-[var(--on-surface-2)]">{g.body}</p>}
            <p data-body className={cn(styles.run, g.body && "mt-2")}>
              {g.items.map((it) => (
                <span key={it}>{it}</span>
              ))}
            </p>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Client proof: the figures come from the published case studies (never
 * the differing numbers on the older audience pages), with the client's
 * own words where the page quoted them.
 */
export function Proof({ items }: { items: AudienceProof[] }) {
  return (
    <ul className="border-t border-[var(--rule-strong)]">
      {items.map((it, i) => {
        const c = getCaseStudy(it.slug);
        if (!c) return null;
        return (
          <li key={it.slug} className="grid-page gap-y-6 border-b border-[var(--rule)] py-10 lg:py-14" data-reveal style={delay(i, 90)}>
            <div className="col-span-full lg:col-span-4">
              <p className="t-label text-[var(--on-surface-2)]">{c.sector}</p>
              <h3 className="t-display mt-3 text-display-m">{c.client}</h3>
              <p className="mt-4 text-[var(--on-surface-2)]">{c.summary}</p>
              <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-5" aria-label={`Read the ${c.client} case study`}>
                Read the case study
              </ButtonLink>
            </div>
            <div className="col-span-full lg:col-span-7 lg:col-start-6">
              <dl className={styles.metrics}>
                {c.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="t-note text-[var(--on-surface-2)]">{m.label}</dt>
                    <dd className="t-display t-tabular text-display-m"><CountText value={m.value} /></dd>
                  </div>
                ))}
              </dl>
              {it.quote && (
                <figure className={styles.quote}>
                  <blockquote className="text-lead">&ldquo;{it.quote.text}&rdquo;</blockquote>
                  <figcaption className="t-note mt-3 text-[var(--on-surface-2)]">
                    {it.quote.name}, {it.quote.role}
                  </figcaption>
                </figure>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div>
      {items.map((it) => (
        <details key={it.q} className="group border-b border-[var(--rule)] first:border-t">
          <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-5 text-lead [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <Plus size={20} strokeWidth={1.5} aria-hidden className="mt-1 shrink-0 transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <p className="pb-6 pr-10 text-[var(--on-surface-2)] measure">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
