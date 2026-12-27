import { HangingWires } from "@/components/wire/HangingWires";
import { clientLogos, clientNames } from "@/content/company";
import styles from "./home.module.css";

/**
 * The clients, as tags on wires: each logo hangs on a thread and swings when
 * its wire is plucked, the scroll moves it, or the pointer brushes past. The
 * clients without a published logo follow as names, so none is left out.
 */
export function ClientTags() {
  const withLogo = new Set(clientLogos.map((l) => l.name));
  const others = clientNames.filter((n) => !withLogo.has(n));
  return (
    <div className={styles.tags}>
      <div className={styles.tagStage} data-hangers data-cursor="pluck">
        <HangingWires tone="light" />
        <ul className={styles.tagGrid} aria-label="Clients">
          {clientLogos.map((l) => (
            <li key={l.name} data-hang className={styles.tag}>
              <span className={styles.thread} aria-hidden />
              <span className={l.dark ? `${styles.card} ${styles.cardDark}` : styles.card}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.src} alt={l.name} width={l.w} height={l.h} loading="lazy" decoding="async" />
              </span>
            </li>
          ))}
        </ul>
      </div>
      {others.length > 0 && (
        <p className={`container-page ${styles.tagOthers}`}>
          <span className="t-label">Also</span> {others.join(" · ")}
        </p>
      )}
    </div>
  );
}
