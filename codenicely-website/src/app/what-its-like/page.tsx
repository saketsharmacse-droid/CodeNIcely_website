import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaPair } from "@/components/pages/services/CtaPair";
import { Pairs, WeekTrack } from "@/components/pages/more/blocks";
import { DayLine } from "@/components/pages/more/DayLine";
import { whatItsLike as w } from "@/content/pagesMore";

export const metadata: Metadata = {
  title: "What It’s Like to Build With CodeNicely",
  description:
    "See what it’s really like to work with CodeNicely — from first call to product launch and beyond: a 7-week journey, a day in your founder life, and the support around you.",
  alternates: { canonical: "/what-its-like" },
};

export default function WhatItsLikePage() {
  return (
    <>
      <PageHeader
        eyebrow="Working with us"
        title={
          <>
            {w.title[0]} <span className="mark" data-draw>{w.title[1]}</span>
          </>
        }
        intro={w.intro}
        scene="fig-planning"
      >
        <CtaPair />
      </PageHeader>

      <section data-surface="bone" className="section-y">
        <div className="container-page">
          <SectionHeading title={w.journey.title} intro={w.journey.intro} />
          <div className="mt-14">
            <WeekTrack phases={w.journey.phases} itemsLabel="What happens" />
          </div>
        </div>
      </section>

      <section data-handoff data-surface="carbon" className="section-y">
        <div className="container-page">
          <SectionHeading title={w.day.title} intro={w.day.intro} />
          <div className="mt-14">
            <DayLine moments={w.day.moments} />
          </div>
        </div>
      </section>

      <section data-surface="bone-2" className="section-y">
        <div className="container-page">
          <SectionHeading voice="chars" title={w.support.title} intro={w.support.intro} />
          <div className="mt-14">
            <Pairs items={w.support.items.map((s) => ({ title: s.title, body: s.body, answer: s.when }))} answerLabel="When" />
          </div>
        </div>
      </section>

      <ClosingCta title={w.closing.title} />
    </>
  );
}
