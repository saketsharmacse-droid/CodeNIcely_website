import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { site } from "@/content/site";
import { anchors } from "./drawingSet";
import { DrawingPoster } from "./DrawingPoster";
import { HeroScene } from "./HeroScene";
import styles from "./Hero.module.css";

/**
 * Home opening. Headline and supporting line are the official ones from
 * codenicelystudio.com. The headline is plain DOM text and visible from the
 * first paint (it is the LCP element); only the smaller pieces around it
 * rise in once the loader opens.
 */
export function Hero() {
  return (
    <section data-surface="forge" className={styles.hero} aria-labelledby="hero-title">
      <HeroScene poster={<DrawingPoster wideClass={styles.posterWide} squareClass={styles.posterSquare} />} />

      <div className={`container-page ${styles.inner}`}>
        <div className={styles.copy} data-cursor-quiet>
          <div className={styles.rise} style={{ ["--d" as string]: 0 }}>
            <Eyebrow>Software studio · Building since {site.founded}</Eyebrow>
          </div>
          <h1 id="hero-title" className={`t-display ${styles.title}`}>
            Digital Transformation for{" "}
            <span className="mark" data-draw data-inview>
              Growing Businesses
            </span>
          </h1>
          <p className={`${styles.lead} ${styles.rise}`} style={{ ["--d" as string]: 1 }}>
            The systems behind your business, rebuilt for what comes next. We modernize what slows you down,
            build what&rsquo;s missing and put AI where it earns its keep — in weeks, and every line of it yours.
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

        <div className={`${styles.foot} ${styles.rise}`} style={{ ["--d" as string]: 3 }}>
          <p className={`t-note ${styles.scrollCue}`}>
            <span aria-hidden className={styles.cueLine} />
            Scroll
          </p>
        </div>
      </div>

      {/* What the drawing shows, as text: the legend on small screens, and for screen readers everywhere. */}
      <ol className={`container-page ${styles.legend}`} aria-label="The drawing, explained">
        {anchors.map((a) => (
          <li key={a.id}>
            <span className={styles.legendIndex}>{a.index}</span> {a.label}
          </li>
        ))}
      </ol>
    </section>
  );
}
