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
import { type Location, locations } from "@/content/pagesMore";
import { cn } from "@/lib/cn";
import { Stop, words } from "./parts";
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
  usa: "Working with us from the United States",
  uk: "Working with us from the UK and Europe",
  dubai: "Working with us from Dubai and the UAE",
  india: "Building with us in India",
};
/** Four places, four worlds: which one, how its light falls on each part, and where the words stand. */
const ART: Record<Key, { world: WorldName; look: string; tones: { head: Tone; points: Tone; work: Tone; end: Tone }; points: Side[]; work: Side[]; set: number; deep: number }> = {
  usa: { world: "highway", look: styles.usa, tones: { head: "carbon", points: "carbon", work: "carbon", end: "bone" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 9, deep: 40 },
  uk: { world: "highway", look: styles.uk, tones: { head: "carbon", points: "carbon", work: "carbon", end: "carbon" }, points: ["right", "left", "right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 6, deep: 6 },
  dubai: { world: "highway", look: styles.dubai, tones: { head: "bone", points: "bone", work: "bone", end: "carbon" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 8, deep: 20 },
  india: { world: "highway", look: styles.india, tones: { head: "bone", points: "bone", work: "bone", end: "bone" }, points: ["right", "left", "right", "left"], work: ["left", "right", "left", "right"], set: 7, deep: 14 },
};

/** A market page: one journey through that place, with its own answers along the way. */
export function PlacePage({ k }: { k: Key }) {
  const l: Location = locations[k], zone = ZONES[k], art = ART[k], tone = (t: Tone) => (t === "bone" ? styles.bone : styles.carbon);
  const stills = ["arrival", ...(zone ? ["clock"] : []), "points", ...l.points.map((_, i) => `point-${i}`), "work", ...l.work.map((_, i) => `work-${i}`), "questions", "close"];
  return (
    <World name={art.world} stills={stills} className={cn(words.page, art.look)}>
      <div data-beat="arrival" data-side="left" className={tone(art.tones.head)}>
        <PageHeader className={words.head} surface={art.tones.head} eyebrow={l.kicker} title={l.title} intro={l.intro}>
          <CtaPair primary="Book a Free Strategy Call" />
          <ul className={words.high}>
            {l.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--color-ember)]" />
                {h}
              </li>
            ))}
          </ul>
        </PageHeader>
      </div>

      {zone && (
        <section data-surface={art.tones.points} className={tone(art.tones.points)}>
          <Stop beat="clock" side="wide" set={art.set} at="low" words={styles.clock}>
            <TimeBridge tz={zone.tz} city={zone.city} />
          </Stop>
        </section>
      )}

      <section data-surface={art.tones.points} className={tone(art.tones.points)}>
        <Stop beat="points" side="left" set={art.set} brief words={styles.title}>
          <h2 className={words.claim}>{HEADINGS[k]}</h2>
        </Stop>
        {l.points.map((p, i) => (
          <Stop key={p.title} as="article" beat={`point-${i}`} side={art.points[i]} set={art.set} words={cn(styles.point, p.body.length > 420 && styles.long)}>
            <h3 className={words.claim}>{p.title}</h3>
            <p>{p.body}</p>
          </Stop>
        ))}
      </section>

      <section data-surface={art.tones.work} className={tone(art.tones.work)}>
        <Stop beat="work" side="left" set={art.deep} brief words={styles.title}>
          <h2 className={words.claim}>Products we have built</h2>
          <p>Results as published in each case study.</p>
        </Stop>
        {l.work.map((slug, i) => {
          const c = getCaseStudy(slug);
          if (!c) return null;
          return (
            <Stop key={slug} as="article" beat={`work-${i}`} side={art.work[i]} set={art.deep} words={styles.story}>
              <p className={words.tag}>{c.sector}</p>
              <h3 className={words.claim}>{c.client}</h3>
              <p>{c.summary}</p>
              <ButtonLink href={`/case-studies/${c.slug}`} variant="quiet" className="mt-4" aria-label={`Read the ${c.client} case study`}>
                Read the case study
              </ButtonLink>
              <dl className={words.figures}>
                {c.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd className="t-tabular">
                      <CountText value={m.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Stop>
          );
        })}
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
          <ClosingCta surface={art.tones.end} />
        </div>
      </div>
    </World>
  );
}
