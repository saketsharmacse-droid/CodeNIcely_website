import { CtaPair } from "@/components/pages/services/CtaPair";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { dtPage as d } from "@/content/pagesServices";
import { guarantees, pillars, transformationSteps } from "@/content/services";
import { cn } from "@/lib/cn";
import { Cols, Stop, Tally, words } from "./parts";
import styles from "./circuit.module.css";

/** /digital-transformation, "The evolution machine": six machines are put right and joined into one. World: world/worlds/circuit.ts. */
export function CircuitPage() {
  return (
    <World name="circuit" stills={["arrival", "six", ...pillars.map((_, i) => `p${i + 1}`), "steps", "proof", "own", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.day}>
        <PageHeader
          surface="bone"
          className={words.head}
          title={
            <>
              Modernize How Your <span className="mark" data-draw>Business Runs</span>
            </>
          }
          intro={d.intro}
        >
          <CtaPair primary={d.primaryCta} />
        </PageHeader>
      </div>
      <section data-surface="bone" className={styles.day}>
        <Stop beat="six" set={8}>
          <h2 className={words.claim}>{d.pillarsTitle}</h2>
          <p>{d.pillarsIntro}</p>
        </Stop>
        {pillars.map((p, i) => (
          <Stop key={p.code} as="article" beat={`p${i + 1}`} side={i % 2 ? "left" : "right"} set={6} long words={styles.pillar}>
            <h3 id={`pillar-${p.code}`} className={words.claim}>
              {p.title}
            </h3>
            <p>{p.description}</p>
            <div>
              <p className={words.tag}>Outcomes</p>
              <ul className={words.list}>
                {p.outcomes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </Stop>
        ))}
        <Cols beat="steps" set={30} title={d.stepsTitle} intro={d.stepsIntro} items={transformationSteps.map((q) => ({ title: q.title, body: q.description }))} long />
        <Stop beat="proof" set={8} long>
          <h2 className={words.claim}>{d.proofTitle}</h2>
          <p>{d.proofIntro}</p>
          <Tally items={d.proof} />
        </Stop>
        <Stop beat="own" set={8} long>
          <h2 className={words.claim}>Every engagement</h2>
          <ul className={words.list}>
            {guarantees.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          <div className={cn("flex flex-wrap gap-3", styles.links)}>
            <ButtonLink href="/smb" variant="secondary">
              For SMBs
            </ButtonLink>
            <ButtonLink href="/enterprises" variant="secondary">
              For Enterprises
            </ButtonLink>
            <ButtonLink href="/case-studies">See Case Studies</ButtonLink>
          </div>
        </Stop>
      </section>
      <div data-beat="close" data-side="left" className={cn(styles.day, words.close)}>
        <ClosingCta surface="bone" title={d.closingTitle} body={d.closingBody} />
      </div>
    </World>
  );
}
