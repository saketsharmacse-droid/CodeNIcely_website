import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { World } from "@/components/world/World";
import { type Client, clients, host } from "@/content/clients";
import { clientNames, testimonials } from "@/content/company";
import { clientsPage as c } from "@/content/pagesCompany";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Stop, words } from "./parts";
import styles from "./viaduct.module.css";

/** The official order, a few at a time: each group stands on its own stretch of the bridge. */
const cuts = [3, 6, 10, 14, 18, 21, 24, 27];
const groups = cuts.map((end, i) => clients.slice(i ? cuts[i - 1] : 0, end));
const countries = (g: Client[]) => [...new Set(g.map((q) => q.country))].join(", ");

/** /clients, "The bridge of connections": every client is a pier. World: world/worlds/viaduct.ts. */
export function ViaductPage() {
  return (
    <World name="viaduct" stills={["arrival", "who", ...groups.map((_, i) => `group-${i + 1}`), "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.day}>
        <PageHeader rattle surface="bone" className={words.head} title={c.title} intro={c.intro}>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={site.booking}>Book a free strategy call</ButtonLink>
            <ButtonLink href="/case-studies" variant="secondary">
              Read the case studies
            </ButtonLink>
          </div>
        </PageHeader>
      </div>
      <section data-surface="bone" className={styles.day}>
        <Stop beat="who" set={40}>
          <h2 className={words.claim}>Who trusted us with it, and exactly what we built.</h2>
          <p>{c.markets.join(", ")}</p>
        </Stop>
        {groups.map((g, i) => (
          <Stop key={g[0].name} beat={`group-${i + 1}`} side={i % 2 ? "right" : "left"} set={26} long words={styles.group}>
            <h3 className={styles.country}>{countries(g)}</h3>
            <ul className={cn(words.roll, styles.roll)}>
              {g.map((w) => (
                <li key={w.name}>
                  <h4>{w.name}</h4>
                  <p>{w.sector}</p>
                  <p>{w.built}</p>
                  <div className={styles.links}>
                    <a href={w.url} target="_blank" rel="noopener noreferrer" className="link-u">
                      {host(w.url)}
                      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    {w.study && (
                      <Link href={`/case-studies/${w.study}`} className="link-u">
                        Read the case study <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Stop>
        ))}
      </section>

      <section data-solid data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title="Every name below is a client we shipped for." size="m" />
          <ul className={cn("mt-12", styles.names)} aria-label="Clients">
            {clientNames.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>
      <section data-solid data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title="Built entirely on word-of-mouth." size="m" />
          <div className="mt-14">
            <ClientVoices items={testimonials} />
          </div>
        </div>
      </section>

      <div data-beat="close" data-side="left" data-surface="carbon" className={words.close}>
        <ClosingCta surface="carbon" title={c.closing.title} body={c.closing.body} />
      </div>
    </World>
  );
}
