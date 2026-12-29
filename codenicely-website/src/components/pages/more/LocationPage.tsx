import Link from "next/link";
import { Roll } from "@/components/pages/worlds/parts";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { locations, type Location } from "@/content/pagesMore";
import { Faq, Pairs, } from "./blocks";
import { TimeBridge } from "./TimeBridge";

const ZONES: Partial<Record<keyof typeof locations, { tz: string; city: string }>> = {
  usa: { tz: "America/New_York", city: "New York" },
  uk: { tz: "Europe/London", city: "London" },
  dubai: { tz: "Asia/Dubai", city: "Dubai" },
};

const NAMES: Record<keyof typeof locations, string> = {
  usa: "United States",
  uk: "UK & Europe",
  dubai: "Dubai & UAE",
  india: "India",
};

const HEADINGS: Record<keyof typeof locations, string> = {
  usa: "Working with us from the United States",
  uk: "Working with us from the UK and Europe",
  dubai: "Working with us from Dubai and the UAE",
  india: "Building with us in India",
};

/** The market pages: same frame, each with its own answers, FAQ and the time difference that matters there. */
export function LocationPage({ k }: { k: keyof typeof locations }) {
  const l: Location = locations[k];
  const zone = ZONES[k];
  return (
    <>
      <PageHeader eyebrow={l.kicker} title={l.title} intro={l.intro}>
        <CtaPair primary="Book a Free Strategy Call" />
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--rule)] pt-5">
          {l.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-small font-medium">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--color-ember)]" />
              {h}
            </li>
          ))}
        </ul>
      </PageHeader>

      {zone && (
        <section data-surface="bone-2" className="py-[clamp(3rem,6vw,5rem)]">
          <div className="container-page">
            <TimeBridge tz={zone.tz} city={zone.city} />
          </div>
        </section>
      )}

      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={HEADINGS[k]} />
          <div className="mt-14">
            <Pairs items={l.points} />
          </div>
        </div>
      </section>

      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title="Products we have built" intro="Results as published in each case study." />
          <div className="mt-14">
            <Roll names={[...l.work.map((w) => w.name), ...l.also]} />
          </div>
        </div>
      </section>

      <section data-surface="bone" className="section-y">
        <div className="container-page grid-page gap-y-10">
          <div className="col-span-full lg:col-span-4">
            <h2 data-voice="chars" className="t-display text-display-m" data-reveal>
              Frequently asked questions
            </h2>
          </div>
          <div className="col-span-full lg:col-span-8">
            <Faq items={l.faq} />
          </div>
        </div>
        <nav aria-label="Other markets we serve" className="container-page mt-16">
          <p className="t-note text-[var(--on-surface-2)]">We also work with</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {(Object.keys(locations) as (keyof typeof locations)[])
              .filter((x) => x !== k)
              .map((x) => (
                <li key={x}>
                  <Link className="link-u" href={locations[x].path}>
                    {NAMES[x]}
                  </Link>
                </li>
              ))}
            <li>
              <Link className="link-u" href="/global-impact">
                Global Impact
              </Link>
            </li>
          </ul>
        </nav>
      </section>

      <ClosingCta />
    </>
  );
}
