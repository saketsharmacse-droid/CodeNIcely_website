import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { World } from "@/components/world/World";
import { manifesto } from "@/content/company";
import { aiStudioPage as a, enterprisePage, offeringsPage, productsPage } from "@/content/pagesServices";
import { products, productsIntro } from "@/content/products";
import { offerings, pillars, principles, techStack } from "@/content/services";
import { cn } from "@/lib/cn";
import { Cols, Stop, words } from "./parts";
import styles from "./swarm.module.css";

const pillar = pillars.find((p) => p.code === "03")!;
const aiOfferings = offerings.filter((q) => ["A", "E", "F"].includes(q.code));
const aiProducts = products.filter((p) => p.covers.includes("Applied AI"));
const belief = manifesto.beliefs[1];
const stack = techStack.find((g) => g.group === "AI / ML")!;

/** /ai-studio, "The intelligence laboratory": one swarm of lights learns a shape for each thing the page explains. World: world/worlds/swarm.ts. */
export function SwarmPage() {
  return (
    <World name="swarm" stills={["arrival", "pillar", "jobs", ...aiOfferings.map((q) => `offer-${q.code}`), "built", ...aiProducts.map((_, i) => `product-${i + 1}`), "belief", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles.night}>
        <PageHeader
          surface="carbon"
          className={words.head}
          title={
            <>
              AI <span className="mark" data-draw>Studio</span>
            </>
          }
          intro={a.metaDescription}
        >
          <CtaPair />
        </PageHeader>
      </div>
      <section data-surface="carbon" className={styles.night}>
        <Stop beat="pillar" side="right" set={6} long>
          <h2 className={words.claim}>{pillar.title}</h2>
          <p>{pillar.description}</p>
          <div className={styles.gap}>
            <p className={words.tag}>Outcomes</p>
            <ul className={words.list}>
              {pillar.outcomes.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </Stop>
        <Cols beat="jobs" set={9} title={<span className="sr-only">AI capabilities</span>} items={enterprisePage.aiCapabilities.map((c) => ({ title: c.capability, body: c.description }))} className={styles.jobs} />
        {aiOfferings.map((q, i) => (
          <Stop key={q.code} as="article" beat={`offer-${q.code}`} side={i % 2 ? "right" : "left"} set={6} long>
            {i === 0 && <h2 className={words.tag}>AI offerings</h2>}
            <h3 className={words.claim}>{q.title}</h3>
            <p>{q.description}</p>
            <ul className={words.list}>
              {q.features.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href={`/offerings#offering-${q.code.toLowerCase()}`} className={cn("link-u inline-flex items-center gap-2 font-medium", styles.gap)}>
              More on this offering <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
            </Link>
          </Stop>
        ))}
        <Stop beat="built" side="right" set={7} long>
          <h2 className={words.claim}>{productsIntro.title}</h2>
          <p>{productsIntro.body}</p>
          <div className={styles.gap}>
            <p className={words.tag}>AI-powered products</p>
            <p>Products from our portfolio with applied AI in their feature list.</p>
          </div>
        </Stop>
        {aiProducts.map((p, i) => (
          <Stop key={p.slug} as="article" beat={`product-${i + 1}`} side={i % 2 ? "right" : "left"} set={6} long words={styles.product}>
            <p className={words.tag}>{p.relationship}</p>
            <h3 className={words.claim}>{p.name}</h3>
            <p className={styles.line}>{p.tagline}</p>
            <p>{p.description}</p>
            {p.stats && <p className={styles.line}>{p.stats.join(", ")}</p>}
            <ul className={words.list}>
              {p.features
                .filter((q) => /AI|automat/i.test(q))
                .map((q) => (
                  <li key={q}>{q}</li>
                ))}
            </ul>
            <div className={cn("flex flex-wrap gap-3", styles.gap)}>
              <ButtonLink href={`/our-products#${p.slug}`} variant="secondary">
                Specification
              </ButtonLink>
              <ButtonLink href={p.url} variant="quiet">
                {p.domain}
              </ButtonLink>
            </div>
          </Stop>
        ))}
        <Stop beat="belief" set={8} long>
          <h2 className={words.claim}>{belief.title}</h2>
          <p>{belief.body}</p>
        </Stop>
      </section>

      <section data-solid data-surface="carbon" className="section-y">
        <div className="container-page">
          <p className={styles.team}>{principles[0].body}</p>
          <div className="mt-14 grid-page gap-y-6">
            <h2 className="t-display col-span-full text-display-m lg:col-span-4">{stack.group}</h2>
            <ul className={cn("col-span-full lg:col-span-8", styles.tools)}>
              {stack.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="mt-12 grid-page gap-y-6 border-t border-[var(--rule-strong)] pt-12">
            <h2 className="t-display col-span-full text-display-m lg:col-span-4">{offeringsPage.aiToolsTitle}</h2>
            <ul className={cn("col-span-full lg:col-span-8", styles.tools)}>
              {offeringsPage.aiTools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div data-beat="close" data-side="left" className={cn(styles.night, words.close)}>
        <ClosingCta title={a.closingTitle} body={productsPage.closingBody} />
      </div>
    </World>
  );
}
