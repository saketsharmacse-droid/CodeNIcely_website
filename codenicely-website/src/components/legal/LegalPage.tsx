import type { LegalDoc } from "@/content/legal";
import { PageHeader } from "@/components/sections/PageHeader";
import { LegalContents } from "./LegalContents";

/**
 * The verbatim titles carry their own numbers ("1. Introduction"). Show each
 * number once, in the padded note style, rather than "01" before "1.".
 */
const split = (title: string, i: number) => {
  const m = /^(\d+)\.\s+(.*)$/.exec(title);
  return { n: String(m ? +m[1] : i + 1).padStart(2, "0"), text: m ? m[2] : title };
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Legal text, verbatim, set for reading: a contents list and a single measure. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHeader title={doc.title} intro={`Last updated ${doc.updated}.`} />
      <section data-surface="bone" className="pb-[var(--section-y)]">
        <div className="container-page grid-page gap-y-12 border-t border-[var(--rule-strong)] pt-10">
          <nav className="col-span-full lg:col-span-3" aria-label="Sections">
            <LegalContents items={doc.sections.map((s, i) => ({ id: slug(s.title), ...split(s.title, i) }))} />
          </nav>
          <article className="col-span-full lg:col-span-7 lg:col-start-5">
            {doc.sections.map((s, i) => (
              <section key={s.title} id={slug(s.title)} className="scroll-mt-28 border-b border-[var(--rule)] py-8 first:pt-0">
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
                    ) : (
                      <ul key={k} className="space-y-2">
                        {b.items.map((it) => (
                          <li key={it} className="flex gap-3">
                            <span aria-hidden className="mt-[0.75em] h-px w-3 shrink-0 bg-[var(--rule-strong)]" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
