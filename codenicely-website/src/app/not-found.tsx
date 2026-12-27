import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
};

/** 404. Copy follows the official 404. */
export default function NotFound() {
  return (
    <section data-surface="forge" className="relative overflow-hidden">
      <div className="container-page relative grid-page min-h-[80svh] content-center gap-y-12 pb-24 pt-[calc(var(--header-h)+4rem)]">
        <div className="col-span-full lg:col-span-7">
          <Eyebrow>Error 404</Eyebrow>
          <h1 className="t-display mt-6 text-display-xl">Page Not Found</h1>
          <p className="mt-6 text-lead text-[var(--on-surface-2)] measure-lead">
            The page you&rsquo;re looking for doesn&rsquo;t exist. It may have moved when the site was redrawn.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/">Back to home</ButtonLink>
            <ButtonLink href="/case-studies" variant="secondary">
              See the work
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact
            </ButtonLink>
          </div>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 400 300"
          className="col-span-full w-full max-w-md justify-self-end lg:col-span-4 lg:col-start-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <rect x="20" y="20" width="360" height="260" strokeOpacity="0.5" />
          <rect x="60" y="60" width="280" height="180" strokeDasharray="6 6" strokeOpacity="0.8" />
          <path d="M60 60 L340 240 M340 60 L60 240" strokeOpacity="0.3" />
          <rect x="250" y="250" width="130" height="30" strokeOpacity="0.5" />
          <text x="262" y="270" fill="currentColor" stroke="none" fontFamily="var(--font-sans)" fontSize="12" fontWeight="500">
            Sheet 404 · empty
          </text>
          <circle cx="200" cy="150" r="5" fill="var(--color-ember)" stroke="none" />
        </svg>
      </div>
    </section>
  );
}
