"use client";

import { useEffect, type ReactNode } from "react";

let hydrated = false;

/**
 * A short settle between pages. The first page load never animates (the
 * server HTML is shown as-is, so the headline paints immediately); only
 * client-side navigations fade and lift in, using a CSS animation so no
 * animation library is needed on first load. Reduced motion keeps the fade
 * and drops the movement (see .page-enter in globals.css).
 */
export default function Template({ children }: { children: ReactNode }) {
  const animate = hydrated;
  useEffect(() => {
    hydrated = true;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
