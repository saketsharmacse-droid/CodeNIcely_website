import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaPair } from "@/components/pages/services/CtaPair";
import type { Audience } from "@/content/pagesMore";
import type { Variant } from "@/components/three/ContextScene";
import { Groups, Pairs, Proof, StepRail, WeekTrack } from "./blocks";

const SURFACES = ["bone", "carbon", "bone-2"] as const;

/**
 * The audience pages (startups, scaleups, SMBs, non-tech founders) share one
 * frame; each section takes the form its content asks for: a plan measured
 * in weeks is drawn to scale, unequal steps sit on a rail, problems are set
 * against their answers, and client proof carries the case-study figures.
 */
export function AudiencePage({ a, scene }: { a: Audience; scene?: Variant }) {
  return (
    <>
      <PageHeader
        eyebrow={a.kicker}
        scene={scene}
        title={
          <>
            {a.title[0]} <span className="mark" data-draw>{a.title[1]}</span>
          </>
        }
        intro={
          <>
            <p>{a.intro}</p>
            {a.aside && <p className="mt-4 font-medium text-[var(--on-surface)]">{a.aside}</p>}
          </>
        }
      >
        <CtaPair primary={a.primary} />
      </PageHeader>

      {a.sections.map((s, i) => {
        const surface = SURFACES[i % SURFACES.length];
        return (
          <section key={s.title} data-surface={surface} data-handoff={surface === "carbon" ? "" : undefined} className="section-y">
            <div className="container-page">
              <SectionHeading title={s.title} intro={"intro" in s ? s.intro : undefined} voice={i === a.sections.length - 1 ? "words" : undefined} />
              <div className="mt-14">
                {s.kind === "phases" &&
                  (s.phases.every((p) => /^Weeks?\s/.test(p.when)) ? <WeekTrack phases={s.phases} /> : <StepRail phases={s.phases} />)}
                {s.kind === "pairs" && <Pairs items={s.items} />}
                {s.kind === "groups" && <Groups groups={s.groups} />}
                {s.kind === "proof" && <Proof items={s.items} />}
              </div>
            </div>
          </section>
        );
      })}

      <ClosingCta title={a.closing.title} body={a.closing.body} />
    </>
  );
}
