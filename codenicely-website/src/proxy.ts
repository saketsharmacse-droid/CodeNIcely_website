import { NextResponse, type NextRequest } from "next/server";

/**
 * Real 404s for unknown case-study and industry slugs.
 *
 * With Cache Components, a page's own notFound() runs after the prerendered
 * shell has started streaming, so the status stays 200 (the not-found UI is
 * still shown, with a noindex tag). Checking the slug here, before rendering,
 * returns a proper 404 — the approach the Next.js docs recommend. Proxy
 * should not depend on app modules, so the slugs are listed here: keep them
 * in step with src/content/caseStudies.ts and src/content/industries.ts.
 */
const known: Record<string, Set<string>> = {
  "case-studies": new Set(["gimbooks", "vahak", "healthpotli", "cashpo"]),
  industries: new Set(["metals-distribution", "metal-fabrication", "logistics-trucking", "property-community-management"]),
};

export function proxy(request: NextRequest) {
  const [, section, slug, ...rest] = request.nextUrl.pathname.split("/");
  if (rest.filter(Boolean).length === 0 && known[section]?.has(slug)) return;
  // No route matches this path, so Next renders app/not-found.tsx with a 404 status.
  return NextResponse.rewrite(new URL("/_unknown", request.url));
}

export const config = {
  matcher: ["/case-studies/:slug+", "/industries/:slug+"],
};
