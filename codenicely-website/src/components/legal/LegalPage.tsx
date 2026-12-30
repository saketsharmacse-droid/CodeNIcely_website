import { Stop, words } from "@/components/pages/worlds/parts";
import { World } from "@/components/world/World";
import { type LegalDoc, legalContact } from "@/content/legal";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/sections/PageHeader";
import { LegalContents } from "./LegalContents";
import styles from "./legal.module.css";

/**
 * The verbatim titles carry their own numbers ("1. Introduction"). Show each
 * number once, in the padded note style, rather than "01" before "1.".
 */
const split = (title: string, i: number) => {
  const m = /^(\d+)\.\s+(.*)$/.exec(title);
  return { n: String(m ? +m[1] : i + 1).padStart(2, "0"), text: m ? m[2] : title };
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * Legal text, verbatim, set for reading: a contents list and a single measure on a plain
 * ground. It opens on one picture and its last section, how to reach the company, returns
 * to it; nothing moves behind the clauses in between.
 */
export function LegalPage({ doc, world, tone }: { doc: LegalDoc; world: "vault" | "clock"; tone: "night" | "day" }) {
  const body = doc.sections.slice(0, -1), last = doc.sections[doc.sections.length - 1], surface = tone === "night" ? "carbon" : "bone";
  return (
    <World name={world} stills={["arrival", "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left" className={styles[tone]}>
        <PageHeader surface={surface} className={words.head} title={doc.title} intro={`Last updated: ${doc.updated}`} />
      </div>
      <section data-solid data-surface="bone" className="section-y">
        <div className="container-page grid-page gap-y-12">
          <nav className="col-span-full lg:col-span-3" aria-label="Sections">
            <LegalContents items={doc.sections.map((s, i) => ({ id: slug(s.title), ...split(s.title, i) }))} />
          </nav>
          <article className="col-span-full lg:col-span-7 lg:col-start-5">
            {body.map((s, i) => (
              <section key={s.title} id={slug(s.title)} className="scroll-mt-28 border-b border-[var(--rule)] py-8 first:pt-0 last:border-b-0 last:pb-0">
                <h2 className="t-display text-display-s">
                  <span className="t-note t-tabular mr-3 align-middle text-[var(--on-surface-2)]">{split(s.title, i).n}</span>
                  {split(s.title, i).text}
                </h2>
                <div className="mt-4 space-y-4 text-[var(--on-surface)] measure">
                  {s.blocks.map((b, k) =>
                    b.type === "p" ? (
                      <p key={k}>{b.text}</p>
                    ) : b.type === "h3" ? (
                      <h3 key={k} className="t-label pt-2">
                        {b.text}
                      </h3>
                    ) : b.type === "ul" ? (
                      <ul key={k} className="space-y-2">
                        {b.items.map((it) => (
                          <li key={it} className="flex gap-3">
                            <span aria-hidden className="mt-[0.75em] h-px w-3 shrink-0 bg-[var(--rule-strong)]" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null,
                  )}
                </div>
              </section>
            ))}
          </article>
        </div>
      </section>
      <section id={slug(last.title)} data-surface={surface} className={styles[tone]}>
        <Stop beat="close" side="left" set={3} long>
          <h2 className={words.claim}>{split(last.title, doc.sections.length - 1).text}</h2>
          {last.blocks.map((b, k) =>
            b.type === "p" ? (
              <p key={k}>{b.text}</p>
            ) : b.type === "contact" ? (
              <dl key={k} className={styles.contact}>
                {legalContact.map((c) => (
                  <div key={c.label}>
                    <dt>{c.label}</dt>
                    <dd>
                      {c.href ? (
                        <a href={c.href} className="link-u">
                          {c.value}
                        </a>
                      ) : (
                        c.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null,
          )}
        </Stop>
      </section>
    </World>
  );
}
