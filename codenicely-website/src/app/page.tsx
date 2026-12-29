import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StrungHero } from "@/components/hero/StrungHero";
import { WordFill } from "@/components/motion/WordFill";
import { Figures } from "@/components/sections/Figures";
import { ProductMap } from "@/components/sections/ProductMap";
import { WorkMap } from "@/components/sections/WorkMap";
import { ClientVoices } from "@/components/sections/ClientVoices";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { FoundersAperture } from "@/components/media/FoundersAperture";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { SketchChapter } from "@/components/home/SketchChapter";
import { BuildChapter } from "@/components/home/BuildChapter";
import { CityChapter } from "@/components/home/CityChapter";
import { WorldPanels } from "@/components/home/WorldPanels";
import { ProductPlates } from "@/components/home/ProductPlates";
import { ClientTags } from "@/components/home/ClientTags";
import { PeopleChapter } from "@/components/home/PeopleChapter";
import { founders, testimonials } from "@/content/company";
import home from "@/components/home/home.module.css";

/*
  The home page as one wire, in chapters:
    the opening (the headline strung on wires; the stance slides over it),
    how it starts (a sketch), the city it becomes (the businesses we build
    for), what we build (the six pillars), where it runs (industries, and far from Raipur), our products,
    the proof (work, clients, figures), the people, the founders, client
    voices, and the close, whose wire is tied off above the footer.
*/
export default function HomePage() {
  return (
    <>
      <div className={home.opening}>
        <StrungHero />

        <section data-surface="bone" className={`section-y ${home.stance}`}>
          <div className="container-page">
            <SectionHeading title="Your business has grown up. Your software should too." size="m" />
            <div className="grid-page mt-12 gap-y-10 lg:mt-16">
              <WordFill
                className="t-display col-span-full text-display-l lg:col-span-10 lg:col-start-4"
                text="You’ve built a real business. You have customers, revenue, and a team. The next chapter is making your systems as strong as your ambition."
              />
              <div className="col-span-full lg:col-span-6 lg:col-start-4" data-reveal>
                <p className="text-lead text-[var(--on-surface-2)]">
                  Growth compounds when your systems keep pace. We map how your business actually runs, modernize it one
                  piece at a time and show measurable wins early — building on everything that already works.
                </p>
                <Link href="/manifesto" className="link-u mt-6 inline-flex items-center gap-2 font-medium">
                  Read the manifesto <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                </Link>
              </div>
            </div>
            <Figures className="mt-20 lg:mt-28" />
          </div>
        </section>
      </div>

      <SketchChapter />

      <CityChapter />

      <BuildChapter />

      <WorldPanels />

      {/* Our products: the page's one cast-type headline. */}
      <section data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading
            title="Software we’re proud to use ourselves."
            cast
            intro="We don’t just build for clients. Every product here gets the same attention to detail and user experience we bring to custom work."
          />
          <div className="mt-14">
            <ProductPlates />
          </div>
          <p className="mt-20 max-w-[52ch] text-[var(--on-surface-2)]">
            What each one covers. Choose a product to see its capabilities — click again to pluck its strings.
          </p>
          <div className="mt-8">
            <ProductMap />
          </div>
          <div className="mt-12">
            <ButtonLink href="/our-products" variant="secondary">
              All products
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* The proof: selected work and the clients behind it. */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading
            title={
              <>
                Work that runs <span className="mark" data-draw>real businesses</span>.
              </>
            }
            intro="From legacy systems to modern platforms. Choose a client to see what we built — and the stack it runs on."
          />
          <div className="mt-14">
            <WorkMap />
          </div>
          <p className="t-label mt-20 text-[var(--on-surface-2)]">Teams that trusted us with their systems</p>
        </div>
        <ClientTags />
        <div className="container-page">
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/case-studies">Read the case studies</ButtonLink>
            <ButtonLink href="/clients" variant="secondary">
              Our clients
            </ButtonLink>
          </div>
        </div>
      </section>

      <PeopleChapter />

      {/* The founders, in their own words */}
      <section data-surface="carbon" className="section-y" aria-labelledby="founders-title">
        <div className="container-page">
          <SectionHeading
            id="founders-title"
            title="Meghal and Ujjwal, in their own words."
          />
          <div className="mt-14">
            <FoundersAperture />
          </div>
          <ul className="mt-10 grid gap-8 md:grid-cols-2">
            {founders.map((f) => (
              <li key={f.name} className="border-t border-[var(--rule-strong)] pt-5" data-reveal>
                <p className="t-display text-display-s">{f.name}</p>
                <p className="t-note mt-2 text-[var(--on-surface-2)]">
                  {f.role} · {f.education}
                </p>
              </li>
            ))}
          </ul>
          <Link href="/why-codenicely#leadership" className="link-u mt-8 inline-flex items-center gap-2 font-medium">
            Meet the leadership <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
      </section>

      {/* Client voices */}
      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading voice="words" title="Built entirely on word-of-mouth." size="m" />
          <div className="mt-14">
            <ClientVoices items={testimonials} />
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
