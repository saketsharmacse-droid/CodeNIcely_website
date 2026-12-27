import { ArrowUpRight } from "lucide-react";
import { products } from "@/content/products";
import styles from "./home.module.css";

/**
 * Our own products, shown as they are: the first screen of each product's
 * public website, captured on 23 December 2026 (not app screens, which need
 * the product teams' sign-off). Each plate links to the live site.
 */
export function ProductPlates() {
  return (
    <ul className={styles.plates}>
      {products.map((p, i) => (
        <li key={p.slug} className={styles.plate} data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className={styles.plateLink} data-cursor="card">
            <span className={styles.plateChrome} aria-hidden>
              <span className={styles.plateDots} />
              <span className={styles.plateUrl}>{p.domain}</span>
            </span>
            <span className={styles.plateShot}>
              <picture>
                <source
                  type="image/avif"
                  srcSet={`/products/${p.slug}-900.avif 900w, /products/${p.slug}-1600.avif 1600w`}
                  sizes="(min-width: 64rem) 44vw, 92vw"
                />
                <source
                  type="image/webp"
                  srcSet={`/products/${p.slug}-900.webp 900w, /products/${p.slug}-1600.webp 1600w`}
                  sizes="(min-width: 64rem) 44vw, 92vw"
                />
                <img
                  src={`/products/${p.slug}-900.webp`}
                  alt={`The ${p.name} website, ${p.domain}`}
                  width={900}
                  height={562}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </span>
            <span className={styles.plateMeta}>
              <span className="t-display text-display-s">{p.name}</span>
              <span className={styles.plateTag}>{p.tagline}</span>
              <span className={`t-note ${styles.plateVisit}`}>
                Visit {p.domain} <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
