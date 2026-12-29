import type { CSSProperties } from "react";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { globalImpact, manifesto } from "@/content/company";
import { globalImpactPage as page } from "@/content/pagesCompany";
import { markets, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Stop, Tally, whole, words } from "./parts";
import styles from "./observatory.module.css";

/** Which side of the planet each market's name stands on. */
const SIDE = ["right", "left", "right", "left", "right"] as const;

/**
 * /global-impact, "The observatory": in through the eyepiece on the Moon, once round the
 * Earth market by market, and home again. World: world/worlds/observatory.ts.
 */
export function ObservatoryPage() {
  return (
    <World name="observatory" stills={["arrival", "mission", "markets", ...markets.map((_, i) => `market-${i + 1}`), "future", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left">
        <PageHeader surface="carbon" className={words.head} title={page.title} intro={page.intro} />
      </div>

      <section data-surface="carbon" aria-labelledby="mission">
        <Stop beat="mission" side="left" set={2.4} long at="top" words={styles.mission}>
          <p className={words.tag}>{page.kicker}</p>
          <h2 id="mission" className={words.claim}>
            {manifesto.mission}
          </h2>
          <p>{manifesto.missionLine}</p>
          <Tally items={globalImpact.goals} className={styles.goals} />
        </Stop>
      </section>

      <section data-surface="carbon" aria-labelledby="markets">
        <Stop beat="markets" side="left" set={40} at="mid">
          <h2 id="markets" className={words.claim}>
            Clients you can check, across five markets.
          </h2>
        </Stop>
        <ol className={styles.markets}>
          {markets.map((m, i) => (
            <Stop key={m} as="li" beat={`market-${i + 1}`} side={SIDE[i]} set={40} brief at="mid" words={cn(styles.market, SIDE[i] === "right" && styles.end)}>
              <h3 className={words.claim}>{whole(m)}</h3>
            </Stop>
          ))}
        </ol>
      </section>

      <section data-surface="carbon" aria-labelledby="future">
        <Stop beat="future" side="left" set={30} long>
          <h2 id="future" className={words.claim}>
            The future of how products get built.
          </h2>
          <dl className={styles.themes}>
            {globalImpact.themes.map((t, i) => (
              <div key={t.title} style={{ "--i": i } as CSSProperties}>
                <dt>{t.title}</dt>
                <dd>{t.body}</dd>
              </div>
            ))}
          </dl>
        </Stop>
      </section>

      <div data-beat="close" data-side="left" className={words.close}>
        <ClosingCta
          surface="carbon"
          title={page.closing.title}
          body={page.closing.body}
          actions={
            <>
              <ButtonLink href={site.booking}>{page.closing.primary}</ButtonLink>
              <ButtonLink href="/manifesto" variant="secondary">
                {page.closing.second}
              </ButtonLink>
            </>
          }
        />
        {/* The Earth maps are CC BY 4.0: credit them wherever the globe shows. */}
        <p className={cn("container-page", styles.credit)}>
          Earth maps:{" "}
          <a className="link-u" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">
            Solar System Scope
          </a>
          , NASA-based,{" "}
          <a className="link-u" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
        </p>
      </div>
    </World>
  );
}
