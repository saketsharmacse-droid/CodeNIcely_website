import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { TensionRule } from "@/components/strings/TensionRule";
import { site } from "@/content/site";

/**
 * The close of every page: one statement, two ways to start, and the last
 * wire, tied off with the ember full stop just above the footer, where the
 * signature takes over. Defaults are the official home page closing copy.
 */
export function ClosingCta({
  title = (
    <>
      Let&rsquo;s modernize <span className="mark" data-draw>what matters</span>.
    </>
  ),
  body = "No jargon. No fluff. Just a team that treats your business like its own — and knows how to ship software that moves the numbers.",
  actions,
  rule = "Start a project",
  surface = "forge",
}: {
  title?: ReactNode;
  body?: string;
  /** Replaces the two default ways to start (used where the page is not about a project, e.g. careers). */
  actions?: ReactNode;
  rule?: string;
  /** A page set in a world closes in that world's light. */
  surface?: "forge" | "bone" | "carbon";
}) {
  return (
    <section data-surface={surface} className="relative overflow-hidden">
      <div className="container-page relative grid-page gap-y-10 pt-[var(--section-y)]">
        <div className="col-span-full lg:col-span-10">
          <h2 className="t-display text-display-l" data-reveal data-voice="assemble">
            {title}
          </h2>
          <p className="mt-6 text-lead text-[var(--on-surface-2)] measure-lead" data-reveal>
            {body}
          </p>
          <div className="mt-10 flex flex-wrap gap-3" data-reveal>
            {actions ?? (
              <>
                <ButtonLink href={site.booking}>Book a Free Consultation</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  Tell Us What You Need
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="container-page mt-[clamp(3rem,8vw,6rem)] pb-4">
        <TensionRule label={rule} tie />
      </div>
    </section>
  );
}
