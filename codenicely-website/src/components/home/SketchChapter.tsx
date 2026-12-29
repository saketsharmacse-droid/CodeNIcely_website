import { WorldPhoto } from "@/components/media/WorldPhoto";
import { transformationSteps } from "@/content/services";
import styles from "./home.module.css";

/**
 * How the work starts: one line of large type, a photograph of the first
 * drawing, and the four steps of a transformation (official copy). The plan
 * drawn here is the one the city in the next chapter rises from.
 */
export function SketchChapter() {
  return (
    <section data-surface="carbon" className={styles.sketch} aria-labelledby="sketch-title">
      <div className="container-page section-y">
        <h2 data-voice="ink" id="sketch-title" data-rattle className={`t-display text-display-xl ${styles.bigLine}`}>
          <span className="block">Every system</span>
          <span className={`block ${styles.indent}`}>
            starts as a <span className="mark" data-draw>sketch</span>.
          </span>
        </h2>
        <div className="grid-page mt-14 gap-y-12 lg:mt-20">
          <figure className="col-span-full lg:col-span-7">
            <div className={styles.sketchFrame} data-parallax>
              <WorldPhoto
                name="sketch"
                alt="A hand sketching screen layouts in a spiral notebook."
                sizes="(min-width: 64rem) 58vw, 100vw"
                className={styles.cover}
              />
            </div>
            <figcaption className={`t-note ${styles.credit}`}>Photograph: Kit, Unsplash</figcaption>
          </figure>
          <ol className={`col-span-full lg:col-span-4 lg:col-start-9 ${styles.steps}`}>
            {transformationSteps.map((s, i) => (
              <li key={s.title} data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                <h3 className="t-display text-display-s">{s.title}</h3>
                <p className="mt-2 text-[var(--on-surface-2)]">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
