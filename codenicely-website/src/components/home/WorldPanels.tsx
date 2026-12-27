import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { WorldPhoto } from "@/components/media/WorldPhoto";
import { worldPanels } from "@/content/world";
import { internationalClients } from "@/content/company";
import { StickyStack } from "./StickyStack";
import styles from "./home.module.css";

/** Photographers of the panel photographs (Unsplash; see public/world/CREDITS.md). */
const CREDIT: Record<string, string> = {
  "steel-coils": "Morteza Mohammadi",
  "freight-ghat": "Zoshua Colah",
  pharmacy: "Árpád Czapp",
  community: "Michael Tuszynski",
  shop: "Varsha Prakash",
};

/**
 * Where the software runs: one full-screen plate per industry, stacked, each
 * sliding over the last as the page scrolls (native scrolling, no capture),
 * then the clients far from Raipur. Each plate names real clients and what
 * was built for them.
 */
export function WorldPanels() {
  const count = worldPanels.length + 1;
  const scope = Array.from({ length: count }, (_, i) => `--world-${i}`).join(", ");
  // Each plate sinks back as the next one arrives (scroll-driven, where supported).
  const plate = (i: number): CSSProperties =>
    ({
      viewTimelineName: `--world-${i}`,
    }) as CSSProperties;
  const sinksWith = (i: number): CSSProperties | undefined =>
    i + 1 < count ? ({ animationTimeline: `--world-${i + 1}` } as CSSProperties) : undefined;

  return (
    <section data-surface="carbon" data-no-curtain className={styles.world} aria-labelledby="world-title">
      <div className="container-page section-y">
        <div className="grid-page gap-y-6">
          <div className="col-span-full lg:col-span-9 lg:col-start-4">
            <h2 id="world-title" className="t-display text-display-l" data-reveal>
              Built in Raipur. Running far beyond it.
            </h2>
            <p className="mt-6 max-w-[44ch] text-lead text-[var(--on-surface-2)]" data-reveal>
              Steel is close to home, and it is only the start. Here is some of what our software runs, and who it runs for.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.stack} style={{ ["timelineScope" as string]: scope } as CSSProperties}>
        <StickyStack />
        {worldPanels.map((p, i) => (
          <article key={p.id} data-stack data-surface="carbon" className={styles.panel} style={plate(i)} aria-labelledby={`world-${p.id}`}>
            <div className={styles.panelSink} style={sinksWith(i)} data-sinks={i + 1 < count ? "" : undefined}>
              <WorldPhoto name={p.photo} alt={p.alt} className={styles.panelPhoto} style={{ objectPosition: p.focus }} />
              <div className={styles.panelBody}>
                <p className={`t-label ${styles.panelKicker}`}>{p.kicker}</p>
                <h3
                  id={`world-${p.id}`}
                  className={`t-claim ${styles.panelTitle}`}
                  style={{ ["--em" as string]: p.em } as CSSProperties}
                >
                  {p.title}
                </h3>
                <div className={styles.panelCols}>
                  <div>
                    <p className={styles.panelText}>{p.body}</p>
                    {p.links.length > 0 && (
                      <ul className={styles.panelLinks}>
                        {p.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} className="link-u inline-flex items-center gap-2 font-medium">
                              {l.label} <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <ul className={styles.panelWork}>
                    {p.work.map((w) => (
                      <li key={w.client}>
                        {w.href ? (
                          <Link href={w.href} className={`link-u ${styles.workName}`}>
                            {w.client}
                          </Link>
                        ) : (
                          <span className={styles.workName}>{w.client}</span>
                        )}
                        <span className={styles.workWhat}>{w.built}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className={`t-note ${styles.panelCredit}`}>Photograph: {CREDIT[p.photo]}, Unsplash</p>
              </div>
            </div>
          </article>
        ))}

        <article data-stack data-surface="forge" className={`${styles.panel} ${styles.panelFar}`} style={plate(count - 1)} aria-labelledby="world-far">
          <div className={styles.panelSink}>
            <div className={styles.panelBody}>
              <p className={`t-label ${styles.panelKicker}`}>United States · Ireland · UAE · Singapore</p>
              <h3 id="world-far" className={`t-claim ${styles.panelTitle}`} style={{ ["--em" as string]: 6.232 } as CSSProperties}>
                Far from Raipur
              </h3>
              <ul className={styles.farList}>
                {internationalClients.map((c) => (
                  <li key={c.name}>
                    <span className={styles.farPlace}>{c.place}</span>
                    <span className={styles.workName}>{c.name}</span>
                    <span className={styles.workWhat}>{c.what}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link href="/global-impact" className="link-u inline-flex items-center gap-2 font-medium">
                  Our global impact <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
