import { FounderReel } from "@/components/media/FounderReel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { founderReels } from "@/content/company";
import { history } from "@/content/history";
import styles from "./FoundingStory.module.css";

/**
 * The story so far: the founder's reel held in view on one side while the
 * dated chapters pass on the other. Large years set the rhythm; each chapter
 * is a sentence or two of verified fact (src/content/history.ts).
 */
export function FoundingStory() {
  return (
    <section data-surface="bone-2" className="section-y" aria-labelledby="story-title">
      <div className="container-page">
        <SectionHeading id="story-title" rattle title={history.title} intro={history.intro} />
        <div className="grid-page mt-14 gap-y-14 lg:mt-20">
          <div className="col-span-full md:col-span-3 lg:col-span-4">
            <div className={styles.hold}>
              <FounderReel reel={founderReels.tieRaipur} caption="Meghal Agrawal, Founder & CEO, on CodeNicely." />
            </div>
          </div>
          <ol data-motion="thread" className="col-span-full md:col-span-5 lg:col-span-7 lg:col-start-6">
            {history.chapters.map((c) => (
              <li key={c.when} className={styles.chapter} data-reveal>
                <p data-when className={`t-display ${styles.when}`}>{c.when}</p>
                <h3 className="t-display text-display-s">{c.title}</h3>
                <p className="mt-3 text-[var(--on-surface-2)] measure">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
