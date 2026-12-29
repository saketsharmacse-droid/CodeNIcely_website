import { ContextScene } from "@/components/three/ContextScene";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { StackList } from "@/components/pages/services/StackList";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { testimonials } from "@/content/company";
import { offeringsPage as o } from "@/content/pagesServices";
import { buildProcess, offerings, techStack, whoWeBuildFor } from "@/content/services";
import { cn } from "@/lib/cn";
import { Cols, Stop, Tally, words } from "./parts";
import styles from "./isles.module.css";

/** The official page quotes these two clients. */
const voices = testimonials.filter((t) => t.company === "GimBooks" || t.company === "Racketlon");
const RIGHT = ["B", "E", "G"];

/** /offerings, "The seven worlds": one island for each offering, one causeway through them all. World: world/worlds/isles.ts. */
export function IslesPage() {
  return (
    <World name="isles" stills={["arrival", "numbers", "core", ...offerings.map((q) => `offer-${q.code}`), "process", "who", "why", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          title={
            <>
              Building Future-Ready Products with <span className="mark" data-draw>AI at the Core</span>
            </>
          }
          intro={
            <>
              <p>{o.intro}</p>
              <p className="mt-4 text-[var(--on-surface)]">{o.line}</p>
            </>
          }
        >
          <CtaPair />
        </PageHeader>
      </div>
      <section data-surface="carbon" className={styles.night}>
        <Stop beat="numbers" set={12}>
          <h2 className={words.claim}>{o.numbersTitle}</h2>
          <Tally items={o.numbers} />
          <p>{o.method}</p>
        </Stop>
        <Stop beat="core" set={10}>
          <h2 className={words.claim}>{o.offeringsTitle}</h2>
          <p>{o.offeringsIntro}</p>
        </Stop>
      </section>
      {offerings.map((q, i) => (
        <section key={q.code} data-surface={i ? "bone" : "carbon"} className={i ? styles.day : styles.night}>
          <Stop as="article" beat={`offer-${q.code}`} side={RIGHT.includes(q.code) ? "right" : "left"} set={10} long words={styles.offer}>
            <h3 id={`offering-${q.code.toLowerCase()}`} className={words.claim}>
              {q.title}
            </h3>
            <p>{q.description}</p>
            <ul className={words.list}>
              {q.features.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <dl className={styles.case}>
              {q.example && (
                <div>
                  <dt>Use case</dt>
                  <dd>{q.example}</dd>
                </div>
              )}
              {q.perks && (
                <div>
                  <dt>Perks</dt>
                  <dd>{q.perks}</dd>
                </div>
              )}
            </dl>
          </Stop>
        </section>
      ))}
      <section data-surface="bone" className={styles.day}>
        <Cols beat="process" set={60} title={o.processTitle} items={buildProcess.map((b) => ({ title: b.title, body: b.description }))} className={styles.five} />
      </section>

      <section data-solid data-surface="bone" className="section-y">
        <div className="container-page">
          <div className="grid-page items-end gap-y-8">
            <div className="col-span-full lg:col-span-6">
              <SectionHeading title={o.stackTitle} size="m" />
            </div>
            {/* Ujjwal slides the AI/ML layer into the rack: the stack below, as one machine. */}
            <div className="col-span-full lg:col-span-5 lg:col-start-8">
              <ContextScene variant="cameo-stack" dark={false} className="h-[18rem] w-full sm:h-[22rem] lg:h-[24rem]" />
            </div>
          </div>
          <StackList groups={techStack} />
          <div className="mt-16 grid-page gap-y-6">
            <h3 className="t-display col-span-full text-display-s lg:col-span-4">{o.aiToolsTitle}</h3>
            <ul className={cn("col-span-full lg:col-span-8", styles.tools)}>
              {o.aiTools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="who" set={12} long words={styles.who}>
          <h2 className={words.claim}>{o.whoTitle}</h2>
          <ul className={words.list}>
            {whoWeBuildFor.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Stop>
        <Stop beat="why" side="right" set={12} long words={styles.who}>
          <h2 className={words.claim}>{o.whyTitle}</h2>
          <ul className={words.list}>
            {o.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Stop>
      </section>

      <section data-solid data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title={o.voicesTitle} intro={o.voicesIntro} size="m" />
          <div className="mt-14">
            <ClientVoices items={voices} />
          </div>
        </div>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta title={o.closingTitle} body={o.closingBody} />
      </div>
    </World>
  );
}
