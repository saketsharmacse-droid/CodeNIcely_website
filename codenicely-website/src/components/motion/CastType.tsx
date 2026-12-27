import type { ReactNode } from "react";
import styles from "./CastType.module.css";

/**
 * The site's one typographic signature: a headline cast in place (see
 * CastType.module.css). Use it on at most one heading per page. It is a
 * server component; the global RevealObserver triggers it via data-inview.
 */
export function CastType({ children }: { children: ReactNode }) {
  return (
    <span className={styles.cast} data-inview="">
      {children}
    </span>
  );
}
