import { Plus } from "lucide-react";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PageHeader } from "@/components/sections/PageHeader";
import { World } from "@/components/world/World";
import { faq } from "@/content/company";
import { faqPage as page } from "@/content/pagesCompany";
import { cn } from "@/lib/cn";
import { Stop, whole, words } from "./parts";
import styles from "./gallery.module.css";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const beats = faq.map((_, i) => `topic-${i + 1}`);

/**
 * /faq, "The question gallery": a room for each topic, a picture for each question. The
 * questions are ordinary details elements and work before, without and regardless of the
 * pictures. World: world/worlds/gallery.ts, which follows them through `data-ask`.
 */
export function GalleryPage() {
  return (
    <World name="gallery" stills={["arrival", ...beats, "close"]} className={cn(words.page, styles.world)}>
      <div data-beat="arrival" data-side="left">
        <PageHeader surface="carbon" className={words.head} title={page.title} intro={page.intro}>
          <nav aria-label="FAQ topics">
            <ul className={styles.topics}>
              {faq.map((g) => (
                <li key={g.group}>
                  <a href={`#${slug(g.group)}`}>{g.group}</a>
                </li>
              ))}
            </ul>
          </nav>
        </PageHeader>
      </div>

      {faq.map((g, i) => (
        <section key={g.group} id={slug(g.group)} data-surface="carbon" aria-labelledby={`${slug(g.group)}-title`}>
          <Stop beat={beats[i]} side="left" set={4} long>
            <h2 id={`${slug(g.group)}-title`} className={words.claim}>
              {whole(g.group)}
            </h2>
            <div className={styles.asks}>
              {g.items.map((it) => (
                <details key={it.q} data-ask>
                  <summary>
                    <span>{it.q}</span>
                    <Plus size={20} strokeWidth={1.75} aria-hidden />
                  </summary>
                  <p>{it.a}</p>
                </details>
              ))}
            </div>
          </Stop>
        </section>
      ))}

      <div data-beat="close" data-side="left" className={words.close}>
        <ClosingCta surface="carbon" title={page.closing.title} body={page.closing.body} primary="Schedule Free Call" />
      </div>
    </World>
  );
}
