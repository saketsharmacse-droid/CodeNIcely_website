import type { CSSProperties, ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ContextScene, type Variant } from "@/components/three/ContextScene";
import { splitWords } from "@/components/motion/splitWords";
import { cn } from "@/lib/cn";

/**
 * Every inner page opens the same way: the page's official heading as the H1
 * and an introduction, with a kicker above only where it informs (who the
 * page is for, a case study's sector). Pages can add a contextual 3D object
 * (`scene`): beside the text on large screens (clear of the text column and
 * the header bar), below it on small ones.
 *
 * The opening arrives in order (globals.css, "Opening"): the kicker slides in
 * from the margin, the heading's words rise out of their masks one after
 * another, the marked phrase is underlined once they are up, then the
 * introduction and any actions settle. The 3D object lights up as it loads
 * (stageRuntime, "arrival"). All of it waits while the page is covered by the
 * loader or a transition plate, so it is seen.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  surface = "bone",
  scene,
  children,
  className,
  rattle = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  surface?: "bone" | "forge" | "carbon" | "patina";
  scene?: Variant;
  children?: ReactNode;
  className?: string;
  /** One of the few titles that shiver when touched (components/motion/Rattle). */
  rattle?: boolean;
}) {
  const words = splitWords(title);
  return (
    <header
      data-surface={surface}
      className={cn("ph relative overflow-hidden", className)}
      style={{ "--wc": Math.min(words.count, 14) } as CSSProperties}
    >
      <div className="container-page relative pb-[clamp(3.5rem,7vw,6rem)] pt-[calc(var(--header-h)+clamp(3rem,7vw,6.5rem))]">
        <div className="grid-page gap-y-8">
          <div className={cn("relative z-10 col-span-full", scene ? "lg:col-span-7" : "lg:col-span-9")}>
            {eyebrow && <Eyebrow className={cn("ph-kicker mb-6", scene && "ph-lead")}>{eyebrow}</Eyebrow>}
            <h1 data-rattle={rattle ? "" : undefined} className={cn("t-display", scene ? "text-display-l" : "text-display-xl")}>{words.node}</h1>
            {intro && <div className="ph-intro mt-8 text-lead text-[var(--on-surface-2)] measure-lead">{intro}</div>}
            {children && <div className="ph-more mt-10">{children}</div>}
          </div>
        </div>
        {scene && (
          <ContextScene
            variant={scene}
            dark={surface !== "bone"}
            className="mt-10 aspect-[4/3] max-h-[24rem] w-full lg:absolute lg:bottom-0 lg:right-0 lg:top-[var(--header-h)] lg:mt-0 lg:aspect-auto lg:max-h-none lg:w-[41%]"
          />
        )}
        {scene === "earth" && (
          // The Earth maps are CC BY 4.0: credit them wherever the globe shows.
          <p className="t-note relative z-10 mt-3 text-right text-[var(--on-surface-2)] lg:absolute lg:bottom-4 lg:right-[var(--margin)] lg:mt-0">
            Earth maps:{" "}
            <a className="link-u" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">
              Solar System Scope
            </a>
            , NASA-based,{" "}
            <a className="link-u" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
              CC BY 4.0
            </a>
          </p>
        )}
      </div>
    </header>
  );
}
