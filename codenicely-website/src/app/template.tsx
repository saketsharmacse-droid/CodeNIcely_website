"use client";

import { useEffect, useState, type ReactNode } from "react";

let hydrated = false;

/**
 * A short settle between pages. The first page load never animates (the
 * server HTML is shown as-is, so the headline paints immediately); only
 * client-side navigations fade and lift in, using a CSS animation so no
 * animation library is needed on first load. Reduced motion keeps the fade
 * and drops the movement (see .page-enter in globals.css).
 */
export default function Template({ children }: { children: ReactNode }) {
  // Under the transition plates the page is moved by the transition itself.
  const [animate] = useState(() => hydrated && !document.documentElement.classList.contains("pt-moving"));
  useEffect(() => {
    hydrated = true;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
