import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { audiences, type Audience } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import { Cols, Stop, words } from "./parts";
import styles from "./workshop.module.css";

const a = audiences.smb;
type Of<K extends Audience["sections"][number]["kind"]> = Extract<Audience["sections"][number], { kind: K }>;
const [great, why] = a.sections.filter((s) => s.kind === "pairs") as Of<"pairs">[];
const build = a.sections.find((s) => s.kind === "groups") as Of<"groups">;

/**
 * /smb, "The growing workshop". Each lamp that comes on is the next room of the
 * business. World: world/worlds/workshop.ts.
 */
export function WorkshopPage() {
  return (
    <World name="workshop" stills={["arrival", "great", ...great.items.map((_, i) => `pair-${i}`), "build", "why", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          eyebrow={a.kicker}
          title={
            <>
              {a.title[0]} <span className="mark" data-draw>{a.title[1]}</span>
            </>
          }
          intro={a.intro}
        >
          <CtaPair primary={a.primary} />
        </PageHeader>
      </div>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="great" side="left" set={7} words={styles.title}>
          <h2 className={words.claim}>{great.title}</h2>
          <p>{great.intro}</p>
        </Stop>
        {great.items.map((p, i) => (
          <Stop key={p.title} as="article" beat={`pair-${i}`} side={i % 2 ? "left" : "right"} set={5}>
            <h3 className={words.claim}>{p.title}</h3>
            <p>{p.body}</p>
            <p className={styles.approach}>
              <span>Our approach</span>
              {p.answer}
            </p>
          </Stop>
        ))}
      </section>

      <section data-surface="carbon" className={styles.night}>
        <Cols beat="build" set={44} title={build.title} intro={build.intro} items={build.groups} />
      </section>

      <section data-surface="bone" className={styles.morning}>
        <Stop beat="why" side="left" set={6} long words={styles.why}>
          <h2 className={words.claim}>{why.title}</h2>
          <p>{why.intro}</p>
          <dl>
            {why.items.map((p) => (
              <div key={p.title}>
                <dt>{p.title}</dt>
                <dd>{p.body}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href="/digital-transformation" variant="quiet" className="mt-5">
            Explore Our Full Transformation Approach
          </ButtonLink>
        </Stop>
      </section>

      <div data-surface="bone" className={styles.morning}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta surface="bone" title={a.closing.title} body={a.closing.body} primary={a.primary} />
        </div>
      </div>
    </World>
  );
}
