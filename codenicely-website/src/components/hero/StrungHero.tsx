import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { StrungLineText } from "@/components/wire/StrungText";
import { site } from "@/content/site";
import { HeroWires } from "./HeroWires";
import styles from "./StrungHero.module.css";

/**
 * The home opening: the official headline, set very large, each line hung on
 * its own wire. The loader's wire becomes the first of them. Pull the pointer
 * across a wire and it catches, stretches and rings; on a touch screen, tap
 * a wire or let the scroll swing them. As the next chapter slides over the
 * opening, the wires lose their tension and the lines sag away.
 *
 * `em` is each line's measured width in Big Shoulders 800 capitals (em), so
 * on narrow and portrait screens every line can be sized to fill the measure
 * in CSS alone, with no measuring or reflow at run time.
 */
const LINES: { text: string; hot?: string; em: number; cls: string }[] = [
  { text: "Digital", em: 2.603, cls: styles.l1 },
  { text: "Transformation", em: 6.344, cls: styles.l2 },
  { text: "for Growing", hot: "Growing", em: 4.879, cls: styles.l3 },
  { text: "Businesses", em: 4.225, cls: styles.l4 },
];

export function StrungHero() {
  return (
    <section data-surface="forge" className={styles.hero} aria-labelledby="hero-title" data-hero>
      <div className={styles.atmos} aria-hidden />
      <HeroWires />
      <div className={styles.inner}>
        <div className={`${styles.meta} ${styles.rise}`} style={{ ["--d" as string]: 0 }}>
          <Eyebrow>
            Software studio · {site.address.city}, India · Since {site.founded}
          </Eyebrow>
          <p className={`t-note ${styles.hint}`} aria-hidden>
            <span className={styles.hintIcon} />
            <span className={styles.hintPointer}>Pull a wire</span>
            <span className={styles.hintTouch}>Tap a wire</span>
          </p>
        </div>

        <h1 id="hero-title" className={`t-claim ${styles.title}`} data-strung data-cursor="pluck">
          <span className="sr-only">Digital Transformation for Growing Businesses</span>
          {LINES.map((l) => (
            <StrungLineText key={l.text} text={l.text} hot={l.hot} className={l.cls} style={{ ["--em" as string]: l.em } as CSSProperties} />
          ))}
        </h1>

        <div className={styles.foot} data-cursor-quiet>
          <p className={`${styles.lead} ${styles.rise}`} style={{ ["--d" as string]: 1 }}>
            The systems behind your business, rebuilt for what comes next. We modernize what slows you down, build
            what&rsquo;s missing and put AI where it earns its keep — in weeks, and every line of it yours.
          </p>
          <div className={`${styles.actions} ${styles.rise}`} style={{ ["--d" as string]: 2 }}>
            <ButtonLink href={site.booking} variant="primary">
              Book a Free Consultation
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Get in Touch
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
