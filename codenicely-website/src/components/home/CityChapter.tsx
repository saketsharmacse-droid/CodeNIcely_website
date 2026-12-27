import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CityScene } from "@/components/three/CityScene";
import { districts } from "./districts";
import styles from "./CityChapter.module.css";

/**
 * From sketch to city: the plan drawn in the previous chapter becomes a
 * working city as it scrolls past, held in place while it builds. Its
 * districts are the businesses we build for; each label links to the work.
 * The same links follow as a plain list, for touch, keyboards and screen
 * readers (the 3D itself is decorative).
 */
export function CityChapter() {
  return (
    <section data-surface="bone" className={styles.city} aria-labelledby="city-title">
      <div className="container-page pt-[var(--section-y)]">
        <SectionHeading
          id="city-title"
          title="The systems behind a working city."
          intro={
            <>
              Steel yards and fabrication shops, freight and trucking, housing communities, lenders, pharmacies and the shops on the high street: the
              kinds of businesses we build software for.{" "}
              {/* Only the live city builds as it scrolls; a still or a picture says what it shows (see CityChapter.module.css). */}
              <span className={styles.introLive}>Keep scrolling and it builds itself;</span>
              <span className={styles.introStill}>Together they make a working city;</span> choose a district to see the work.
            </>
          }
        />
      </div>
      <CityScene />
      <div className="container-page pb-[var(--section-y)]">
        <ul className={styles.list} aria-label="Districts in the city">
          {districts.map((d) => (
            <li key={d.id}>
              <Link href={d.href} className={`group ${styles.item}`}>
                <span className="font-medium">{d.name}</span>
                <span className="t-note text-[var(--on-surface-2)]">{d.what}</span>
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden className={styles.arrow} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
