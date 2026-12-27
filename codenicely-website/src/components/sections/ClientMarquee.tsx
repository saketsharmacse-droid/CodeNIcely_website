import styles from "./ClientMarquee.module.css";

/**
 * Client names run past as one continuous line of type. The first copy is the
 * real list; the second only completes the loop and is hidden from assistive
 * tech. Hovering (or focusing inside) holds it still; under reduced motion it
 * is a plain wrapped list.
 */
export function ClientMarquee({ names, label = "Clients" }: { names: readonly string[]; label?: string }) {
  const row = (hidden: boolean) => (
    <ul className={styles.row} aria-label={hidden ? undefined : label} aria-hidden={hidden || undefined}>
      {names.map((n) => (
        <li key={n} className={styles.item}>
          <span className="t-display">{n}</span>
          <span aria-hidden className={styles.sep} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={styles.marquee}>
      <div className={styles.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
