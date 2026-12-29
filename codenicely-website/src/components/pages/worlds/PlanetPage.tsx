import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { industries, industriesIntro, industryCopy } from "@/content/industries";
import { industriesPage as c } from "@/content/pagesServices";
import { firstProject, youOwn } from "@/content/services";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Cols, High, Stop, words } from "./parts";
import styles from "./planet.module.css";

/** Which quarter of the planet each industry is, in the order the page names them. */
const beats: Record<string, string> = { "metals-distribution": "metals", "metal-fabrication": "fabrication", "logistics-trucking": "logistics", "property-community-management": "community" };

/** /industries, "A planet of industries": one road, four kinds of work, a day long. World: world/worlds/planet.ts. */
export function PlanetPage() {
  return (
    <World name="planet" stills={["arrival", "metals", "fabrication", "logistics", "community", "unlisted", "how", "own", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader surface="carbon" className={words.head} eyebrow="Industries · United States" title={industriesIntro.heading} intro={industriesIntro.intro}>
          <p className={styles.way}>Four industries, one way of working</p>
        </PageHeader>
      </div>

      <ol>
        {industries.map((ind, i) => {
          const night = i > 1;
          return (
            <li key={ind.slug} data-surface={night ? "carbon" : "bone"} className={night ? styles.night : styles.day}>
              <Stop as="article" beat={beats[ind.slug]} side={i % 2 ? "right" : "left"} set={26} long>
                <h2 className={words.claim}>{ind.market}</h2>
                <p>{ind.summary}</p>
                <p className={styles.say}>{ind.heading}</p>
                <High items={ind.highlights} />
                <p>
                  <Link href={`/industries/${ind.slug}`} className="link-u inline-flex items-center gap-2 font-medium">
                    {c.cardCta}
                    <span className="sr-only">: {ind.market}</span> <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
                  </Link>
                </p>
              </Stop>
            </li>
          );
        })}
      </ol>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="unlisted" set={22}>
          <h2 className={words.claim}>{c.notListedTitle}</h2>
          <p>
            {c.notListedBody} {industryCopy.price}
          </p>
          <div className="mt-4">
            <ButtonLink href={site.booking} variant="secondary">
              {c.notListedCta}
            </ButtonLink>
          </div>
        </Stop>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Cols beat="how" set={120} title="How a first project runs" items={firstProject} />
      </section>
      <section data-surface="bone" className={styles.day}>
        <Stop beat="own" side="right" set={18}>
          <h2 className={words.claim}>You own</h2>
          <ul className={styles.own}>
            {youOwn.map((y) => (
              <li key={y}>{y}</li>
            ))}
          </ul>
        </Stop>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta surface="carbon" />
      </div>
    </World>
  );
}
