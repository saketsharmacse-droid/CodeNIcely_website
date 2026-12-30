import Link from "next/link";
import { CountText } from "@/components/motion/CountText";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Faq } from "@/components/pages/more/blocks";
import { TimeBridge } from "@/components/pages/more/TimeBridge";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import type { WorldName } from "@/components/world/runtime";
import { getCaseStudy } from "@/content/caseStudies";
import { client, host } from "@/content/clients";
import { industries } from "@/content/industries";
import { type Location, locations } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import { High, Roll, Stop, words } from "./parts";
import styles from "./place.module.css";

type Key = keyof typeof locations;
type Side = "left" | "right";
type Tone = "carbon" | "bone";

const ZONES: Partial<Record<Key, { tz: string; city: string }>> = {
  usa: { tz: "America/New_York", city: "New York" },
  uk: { tz: "Europe/London", city: "London" },
  dubai: { tz: "Asia/Dubai", city: "Dubai" },
};
const NAMES: Record<Key, string> = { usa: "United States", uk: "UK & Europe", dubai: "Dubai & UAE", india: "India" };
const HEADINGS: Record<Key, string> = {
  usa: "Why US companies choose CodeNicely",
  uk: "Why UK companies choose CodeNicely",
  dubai: "Why Dubai companies choose CodeNicely",
  india: "Why India companies choose CodeNicely",
};
/** Four places, four worlds: which one, how its light falls on each part, and where the words stand. */
const ART: Record<Key, { world: WorldName; look: string; tones: { head: Tone; points: Tone; work: Tone; end: Tone }; but?: Record<string, Tone>; points: Side[]; work: Side[]; set: number; deep: number }> = {
  usa: { world: "highway", look: styles.usa, tones: { head: "carbon", points: "carbon", work: "carbon", end: "bone" }, but: { "work-3": "bone" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 9, deep: 40 },
  uk: { world: "london", look: styles.uk, tones: { head: "carbon", points: "carbon", work: "carbon", end: "carbon" }, but: { clock: "bone" }, points: ["right", "left", "right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 6, deep: 6 },
  dubai: { world: "coast", look: styles.dubai, tones: { head: "bone", points: "bone", work: "bone", end: "carbon" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 8, deep: 20 },
  india: { world: "bazaar", look: styles.india, tones: { head: "bone", points: "bone", work: "carbon", end: "bone" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 7, deep: 14 },
};

/** A market page: one journey through that place, with its own answers along the way. */
export function PlacePage({ k }: { k: Key }) {
  const l: Location = locations[k], zone = ZONES[k], art = ART[k], tone = (t: Tone) => (t === "bone" ? styles.bone : styles.carbon);
  /** A stop whose light differs from the part it belongs to. */
  const ground = (beat: string) => art.but?.[beat];
  const stills = ["arrival", ...(zone ? ["clock"] : []), "points", ...l.points.map((_, i) => `point-${i}`), "work", ...l.work.map((_, i) => `work-${i}`), "clients", "questions", "close"];
  return (
    <World name={art.world} stills={stills} className={cn(words.page, art.look)}>
      <div data-beat="arrival" data-side="left" className={tone(art.tones.head)}>
        <PageHeader className={words.head} surface={art.tones.head} eyebrow={l.kicker} title={l.title} intro={l.intro}>
          <CtaPair primary="Book a Free Strategy Call" />
          <High items={l.highlights} />
        </PageHeader>
      </div>

      {zone && (
        <section data-surface={art.tones.points} className={tone(art.tones.points)}>
          <Stop beat="clock" ground={ground("clock")} side="wide" set={art.set} at="low" words={styles.clock}>
            <TimeBridge tz={zone.tz} city={zone.city} />
          </Stop>
        </section>
      )}

      <section data-surface={art.tones.points} className={tone(art.tones.points)}>
        <Stop beat="points" side="left" set={art.set} brief words={styles.title}>
          <h2 className={words.claim}>{HEADINGS[k]}</h2>
        </Stop>
        {l.points.map((p, i) => (
          <Stop key={p.title} as="article" beat={`point-${i}`} ground={ground(`point-${i}`)} side={art.points[i]} set={art.set} words={cn(styles.point, p.body.length > 420 && styles.long)}>
            <h3 className={words.claim}>{p.title}</h3>
            <p>{p.body}</p>
          </Stop>
        ))}
      </section>

      <section data-surface={art.tones.work} className={tone(art.tones.work)}>
        <Stop beat="work" side="left" set={art.deep} brief words={styles.title}>
          <h2 className={words.claim}>Proven results</h2>
          <ButtonLink href="/case-studies" variant="quiet" className="mt-5">
            See all case studies
          </ButtonLink>
        </Stop>
        {l.work.map((w, i) => {
          const c = client(w.name), study = c.study ? getCaseStudy(c.study) : undefined;
          return (
            <Stop key={w.name} as="article" beat={`work-${i}`} ground={ground(`work-${i}`)} side={art.work[i]} set={art.deep} words={styles.story}>
              <p className={words.tag}>{c.sector}</p>
              <h3 className={cn(words.claim, c.name.length > 14 && styles.longname)}>{c.name}</h3>
              {w.line && <p>{w.line}</p>}
              {study ? (
                <>
                  <ButtonLink href={`/case-studies/${study.slug}`} variant="quiet" className="mt-4" aria-label={`Read the ${c.name} case study`}>
                    Read the case study
                  </ButtonLink>
                  <dl className={words.figures}>
                    {study.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd className="t-tabular">
                          <CountText value={m.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <>
                  <p className={styles.built}>
                    <span>What we built</span>
                    {c.built}
                  </p>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className={cn("link-u", styles.site)}>
                    {host(c.url)}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </>
              )}
            </Stop>
          );
        })}
      </section>

      <section data-surface={art.tones.end} data-beat="clients" data-side="left" className={cn(words.flow, tone(art.tones.end))}>
        <div>
          <h2 className={words.claim}>Companies we build for</h2>
          <p className="mt-5 text-lead">Every one is a real client with a website you can check. We list what we built, not adjectives.</p>
          <Roll names={l.also} />
          {k === "usa" && (
            <>
              <h2 className={cn(words.claim, "mt-20")}>Software for your industry</h2>
              <ul className={cn(words.list, "mt-8")}>
                {industries.map((ind) => (
                  <li key={ind.slug}>
                    <Link href={`/industries/${ind.slug}`} className={styles.ind}>
                      <strong>{ind.market}</strong>
                      <span>{ind.heading}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section data-surface={art.tones.end} data-beat="questions" data-side="left" className={cn(words.flow, tone(art.tones.end))}>
        <div>
          <h2 className={words.claim}>Frequently asked questions</h2>
          <div className="mt-10">
            <Faq items={l.faq} />
          </div>
          <nav aria-label="Other markets we serve" className="mt-14">
            <p className="text-[var(--on-surface-2)]">We also work with</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-medium">
              {(Object.keys(locations) as Key[])
                .filter((x) => x !== k)
                .map((x) => (
                  <li key={x}>
                    <Link className="link-u" href={locations[x].path}>
                      {NAMES[x]}
                    </Link>
                  </li>
                ))}
              <li>
                <Link className="link-u" href="/global-impact">
                  Global Impact
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      <div data-surface={art.tones.end} className={tone(art.tones.end)}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta surface={art.tones.end} title="Ready to build with a partner who ships?" body={l.promise} badges={l.badges} primary="Book a Free Strategy Call" />
        </div>
      </div>
    </World>
  );
}
