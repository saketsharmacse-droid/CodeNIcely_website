import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { StrungHero } from "@/components/hero/StrungHero";
import { ClientTags } from "@/components/home/ClientTags";
import { districts } from "@/components/home/districts";
import { PeopleChapter } from "@/components/home/PeopleChapter";
import { ProductPlates } from "@/components/home/ProductPlates";
import { FoundersAperture } from "@/components/media/FoundersAperture";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { ProductMap } from "@/components/sections/ProductMap";
import { WorkMap } from "@/components/sections/WorkMap";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { clients } from "@/content/clients";
import { founders, internationalClients, testimonials } from "@/content/company";
import { pillars, transformationSteps } from "@/content/services";
import { figures } from "@/content/site";
import { type WorldPanel, worldPanels } from "@/content/world";
import { cn } from "@/lib/cn";
import styles from "./origin.module.css";
import { Cols, Stop, Tally, words } from "./parts";

const More = ({ href, children }: { href: string; children: string }) => (
  <Link href={href} className="link-u inline-flex min-h-11 items-center gap-2 font-medium">
    {children} <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
  </Link>
);
const HEALTH = "health", STEEL = "steel", FREIGHT = "freight";
const SIDE: Record<string, "left" | "right"> = { [STEEL]: "left", [FREIGHT]: "left", [HEALTH]: "left" };

/** One industry, in the part of town where its software runs. */
const Panel = ({ p }: { p: WorldPanel }) => (
  <Stop as="article" beat={p.id} side={SIDE[p.id] ?? "left"} set={18} long words={styles.panel}>
    <p className={words.tag}>{p.kicker}</p>
    <h3 className={words.claim}>{p.title}</h3>
    <p>{p.body}</p>
    <ul className={styles.work}>
      {p.work.map((w) => (
        <li key={w.client}>
          {w.href ? (
            <Link href={w.href} className="link-u">
              {w.client}
            </Link>
          ) : (
            <strong>{w.client}</strong>
          )}
          <span>{w.built}</span>
        </li>
      ))}
    </ul>
    {p.links.length > 0 && (
      <p className={styles.links}>
        {p.links.map((l) => (
          <More key={l.href} href={l.href}>
            {l.label}
          </More>
        ))}
      </p>
    )}
  </Stop>
);
/** Three of the six pillars across the foot of the picture. */
const Three = ({ beat, from }: { beat: string; from: number }) => (
  <div data-beat={beat} data-side="wide" className={cn(styles.three, styles.stop)}>
    <div data-hold>
      <ol>
        {pillars.slice(from, from + 3).map((p, i) => (
          <li key={p.code} data-set={90} style={{ "--i": i } as React.CSSProperties}>
            <h3>
              <Link href={`/digital-transformation#pillar-${p.code}`} className="link-u">
                {p.title}
              </Link>
            </h3>
            <p>{p.description}</p>
            <p className={styles.out}>{p.outcomes.join(" · ")}</p>
          </li>
        ))}
      </ol>
    </div>
  </div>
);

/**
 * /, "The origin of everything": one ember, the drawing it makes, the town that
 * stands up out of the drawing, and everything that runs in it. World:
 * world/worlds/origin.ts.
 */
export function OriginPage() {
  return (
    <World name="origin" stills={["arrival", "stance", "sketch", "steps", "city", "world", ...worldPanels.map((p) => (p.id === "business" ? "business" : p.id)), "far", "build", "pillars-a", "pillars-b", "products", "work", "people", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="wide" className={styles.night}>
        <StrungHero />
      </div>

      <section data-surface="carbon" className={styles.night}>
        <Stop beat="stance" side="left" set={6} long words={styles.stance}>
          <h2 className={words.claim}>Your business has grown up. Your software should too.</h2>
          <p className={styles.lead}>You’ve built a real business. You have customers, revenue, and a team. The next chapter is making your systems as strong as your ambition.</p>
          <p>
            Growth compounds when your systems keep pace. We map how your business actually runs, modernize it one piece at a time and show measurable wins early — building on everything that already works.
          </p>
          <Tally items={figures.map((f) => ({ value: `${f.value}${f.suffix}`, label: f.label }))} className={styles.four} />
          <p>
            <More href="/manifesto">Read the manifesto</More>
          </p>
        </Stop>
      </section>

      <section data-surface="bone" className={styles.day} aria-labelledby="sketch-title">
        <Stop beat="sketch" side="left" set={70} brief words={styles.big}>
          <h2 id="sketch-title" data-rattle className={words.claim}>
            Every system starts as a <span className="mark" data-draw>sketch</span>.
          </h2>
        </Stop>
        <Cols beat="steps" set={120} title={<span className="sr-only">How a transformation runs</span>} items={transformationSteps.map((s) => ({ title: s.title, body: s.description }))} className={styles.steps} />
      </section>

      <section data-surface="bone" className={styles.day} aria-labelledby="city-title">
        <div data-beat="city" data-side="left" className={cn(styles.city, styles.stop)}>
          <div data-hold>
            <div data-set={90} className={words.words}>
              <h2 id="city-title" className={words.claim}>
                The systems behind a working city.
              </h2>
              <p>
                Steel yards and fabrication shops, freight and trucking, housing communities, lenders, pharmacies and the shops on the high street: the kinds of businesses we build software for. <span className={styles.live}>Keep scrolling and it builds itself;</span> <span className={styles.still}>Together they make a working city;</span> choose a district to see the work.
              </p>
              <ul className={styles.districts} aria-label="Districts in the city">
                {districts.map((d) => (
                  <li key={d.id}>
                    <Link href={d.href}>
                      <strong>{d.name}</strong>
                      <span>{d.what}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section data-surface="bone" className={styles.day} aria-labelledby="world-title">
        <Stop beat="world" side="left" set={90} brief>
          <h2 id="world-title" className={words.claim}>
            Built in Raipur. Running far beyond it.
          </h2>
          <p>Steel is close to home, and it is only the start. Here is some of what our software runs, and who it runs for.</p>
        </Stop>
        {worldPanels.map((p) => (
          <Panel key={p.id} p={p} />
        ))}
      </section>
      <section data-surface="carbon" className={styles.night}>
        <Stop as="article" beat="far" side="left" set={160} long words={styles.far}>
          <p className={words.tag}>United States · Ireland · UAE · Singapore</p>
          <h3 className={words.claim}>Far from Raipur</h3>
          <ul className={styles.work}>
            {internationalClients.map((c) => (
              <li key={c.name}>
                <strong>{c.name}</strong>
                <span>
                  {c.place}. {c.what}
                </span>
              </li>
            ))}
          </ul>
          <p>
            <More href="/global-impact">Our global impact</More>
          </p>
        </Stop>
      </section>

      <section data-surface="carbon" className={styles.night} aria-labelledby="build-title">
        <Stop beat="build" side="left" set={90}>
          <h2 id="build-title" className={words.claim}>
            Six ways we make a business run better.
          </h2>
          <p>Senior engineers, accelerated by AI. Working software in weeks, not quarters — and nothing that already works gets ripped out.</p>
          <div className={styles.actions}>
            <ButtonLink href="/digital-transformation">Explore digital transformation</ButtonLink>
            <ButtonLink href="/offerings" variant="secondary">
              See every service
            </ButtonLink>
          </div>
        </Stop>
        <Three beat="pillars-a" from={0} />
        <Three beat="pillars-b" from={3} />
      </section>

      <section data-surface="carbon" className={styles.night} aria-labelledby="products-title">
        <Stop beat="products" side="left" set={24} words={styles.launch}>
          <p className={words.tag}>Now Launching, PerformNicely — AI-Powered Performance Tracking for high-growth companies.</p>
          <h2 id="products-title" className={words.claim}>
            Software we’re proud to use ourselves.
          </h2>
          <p>We don’t just build for clients. Every product here gets the same attention to detail and user experience we bring to custom work.</p>
        </Stop>
      </section>
      <section data-solid data-surface="carbon" className="section-y" aria-label="Our products">
        <div className="container-page">
          <ProductPlates />
          <p className="mt-20 max-w-[52ch] text-[var(--on-surface-2)]">What each one covers. Choose a product to see its capabilities — click again to pluck its strings.</p>
          <div className="mt-8">
            <ProductMap />
          </div>
          <div className="mt-12">
            <ButtonLink href="/our-products" variant="secondary">
              All products
            </ButtonLink>
          </div>
        </div>
      </section>

      <section data-surface="carbon" className={styles.night} aria-labelledby="work-title">
        <Stop beat="work" side="left" set={30}>
          <h2 id="work-title" className={words.claim}>
            Work that runs <span className="mark" data-draw>real businesses</span>.
          </h2>
          <p>From legacy systems to modern platforms. Choose a client to see what we built — and the stack it runs on.</p>
        </Stop>
      </section>
      <section data-solid data-surface="bone" className="section-y" aria-label="Case studies and clients">
        <div className="container-page">
          <WorkMap />
          <h2 className={cn(styles.trusted, "mt-28")}>Trusted by teams across the US, Europe, Singapore, the UAE and India</h2>
        </div>
        <ClientTags />
        <div className="container-page">
          <dl className={styles.clients}>
            {clients.map((c) => (
              <div key={c.name}>
                <dt>{c.name}</dt>
                <dd>{c.built}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/case-studies">Read the case studies</ButtonLink>
            <ButtonLink href="/clients" variant="secondary">
              Our clients
            </ButtonLink>
          </div>
        </div>
      </section>

      <section data-surface="carbon" className={styles.night} aria-labelledby="people-title">
        <Stop beat="people" side="left" set={22} words={styles.big}>
          <h2 id="people-title" data-rattle className={words.claim}>
            Built by people you can <span className="mark" data-draw>meet</span>.
          </h2>
          <p className={styles.lead}>AI speed. Senior judgement. A partner who stays.</p>
          <p>
            <More href="/our-space">Step into our space</More>
          </p>
        </Stop>
      </section>
      <PeopleChapter />

      <section data-solid data-surface="carbon" className="section-y" aria-labelledby="founders-title">
        <div className="container-page">
          <SectionHeading id="founders-title" title="Meghal and Ujjwal, in their own words." />
          <div className="mt-14">
            <FoundersAperture />
          </div>
          <ul className="mt-10 grid gap-8 md:grid-cols-2">
            {founders.map((f) => (
              <li key={f.name} className="border-t border-[var(--rule-strong)] pt-5" data-reveal>
                <p className="t-display text-display-s">{f.name}</p>
                <p className="t-note mt-2 text-[var(--on-surface-2)]">
                  {f.role} · {f.education}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-8">
            <More href="/why-codenicely#leadership">Meet the leadership</More>
          </p>
        </div>
      </section>

      <section data-solid data-surface="bone" className="section-y" aria-label="Client voices">
        <div className="container-page">
          <SectionHeading voice="words" title="Built entirely on word-of-mouth." size="m" />
          <figure className={styles.said}>
            <blockquote>“CodeNicely has been a reliable and efficient tech partner for our business. Their dedication and quality of work have truly impressed us.”</blockquote>
            <figcaption>Mr. Yash Agrawal, Founder - GimBooks</figcaption>
          </figure>
          <div className="mt-14">
            <ClientVoices items={testimonials} />
          </div>
        </div>
      </section>

      <div data-surface="carbon" className={styles.night}>
        <div data-beat="close" data-side="left" className={words.close}>
          <ClosingCta surface="carbon" />
        </div>
      </div>
    </World>
  );
}
