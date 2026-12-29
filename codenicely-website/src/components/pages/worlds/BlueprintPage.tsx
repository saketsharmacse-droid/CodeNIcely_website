import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ContextScene } from "@/components/three/ContextScene";
import { World } from "@/components/world/World";
import { manifesto as m } from "@/content/company";
import { manifestoPage as p } from "@/content/pagesCompany";
import { cn } from "@/lib/cn";
import { Stop, words } from "./parts";
import styles from "./blueprint.module.css";

const beats = [["ideas", "left"], ["ai", "right"], ["partners", "left"], ["speed", "right"], ["proud", "left"]] as const;

/** /manifesto, "The blueprint of belief": each belief is a part of one building. World: world/worlds/blueprint.ts. */
export function BlueprintPage() {
  return (
    <World name="blueprint" stills={["arrival", ...beats.map((b) => b[0]), "promise", "mission", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.day}>
        <PageHeader surface="bone" className={words.head} title={p.title} intro={p.quote}>
          <p className={styles.philosophy}>{p.intro}</p>
        </PageHeader>
      </div>

      <section data-surface="bone" className={styles.day} aria-labelledby="beliefs-title">
        <ol>
          {m.beliefs.map((b, i) => (
            <Stop key={b.title} as="li" beat={beats[i][0]} side={beats[i][1]} set={14} long>
              {i === 0 && (
                <h2 id="beliefs-title" className={styles.kicker}>
                  {p.beliefs}
                </h2>
              )}
              <h3 className={words.claim}>
                <span className="sr-only">{i + 1}. </span>
                {b.title}
              </h3>
              <p>{b.body}</p>
            </Stop>
          ))}
        </ol>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="promise" side="left" set={9} long>
          <h2 className={words.claim}>{p.promise}</h2>
          <p>{m.promise[0]}</p>
        </Stop>
      </section>
      {/* Meghal signs the promise. */}
      <section data-solid data-surface="patina" className="section-y">
        <div className="container-page grid-page items-end gap-y-10">
          <p className={cn("col-span-full lg:col-span-7", styles.vow)}>{m.promise[1]}</p>
          <div className="col-span-full lg:col-span-4 lg:col-start-9">
            <ContextScene variant="cameo-manifesto" dark className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
          </div>
        </div>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="mission" side="wide" set={40} at="low" long words={styles.mission}>
          <p className={styles.kicker}>{p.mission}</p>
          <h2 className={words.claim} data-rattle>
            {m.mission}
          </h2>
          <p>{m.missionLine}</p>
        </Stop>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta surface="carbon" title={p.closing.title} body={p.closing.body} primary={p.closing.cta} />
      </div>
    </World>
  );
}
