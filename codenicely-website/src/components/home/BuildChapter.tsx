import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { pillars } from "@/content/services";
import styles from "./home.module.css";

/**
 * After the city: the six things we do, as a ruled list that links into
 * digital transformation. (The 3D systems model that stood here gave way to
 * the city in the chapter before.)
 */
export function BuildChapter() {
  return (
    <section data-surface="forge" className={styles.build} aria-labelledby="build-title">
      <div className="container-page pt-[var(--section-y)]">
        <SectionHeading
          id="build-title"
          title="Six ways we make a business run better."
          intro="Senior engineers, accelerated by AI. Working software in weeks, not quarters — and nothing that already works gets ripped out."
        />
      </div>

      <div className="container-page pb-[var(--section-y)]">
        <ol data-motion="focus" className="mt-14 border-t border-[var(--rule-strong)] lg:mt-16">
          {pillars.map((p, i) => (
            <li key={p.code} data-reveal style={{ ["--reveal-delay" as string]: i * 50 }}>
              <Link href={`/digital-transformation#pillar-${p.code}`} className={`group grid-page gap-y-3 py-7 lg:py-8 ${styles.pillar}`}>
                <span data-focus-title className="t-display col-span-full text-display-s md:col-span-8 lg:col-span-5">{p.title}</span>
                <span className="col-span-full text-[var(--on-surface-2)] md:col-span-8 lg:col-span-5 lg:col-start-7">
                  {p.description}
                  <span className="t-note mt-3 block text-[var(--on-surface)]">{p.outcomes.join(" · ")}</span>
                </span>
                <span className="hidden justify-self-end pt-2 lg:col-span-1 lg:col-start-12 lg:block" aria-hidden>
                  <ArrowRight size={20} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/digital-transformation">Explore digital transformation</ButtonLink>
          <ButtonLink href="/offerings" variant="secondary">
            See every service
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
