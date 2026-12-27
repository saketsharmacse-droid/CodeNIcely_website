import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/content/site";

/** The two ways to start, used in page headers. */
export function CtaPair({ primary = "Schedule a Discovery Call" }: { primary?: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href={site.booking}>{primary}</ButtonLink>
      <ButtonLink href="/contact" variant="secondary">
        Tell Us What You Need
      </ButtonLink>
    </div>
  );
}
