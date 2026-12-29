import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FabricationPage } from "@/components/pages/worlds/FabricationPage";
import { IndustryPage as WorldPage, type Staging } from "@/components/pages/worlds/IndustryPage";
import { getIndustry, industries } from "@/content/industries";

/** Where each industry's words stand in its world. */
const staging: Record<string, Staging> = {
  "metals-distribution": {
    world: "coilhall",
    pains: [["gut", "left"], ["landed", "right"], ["certs", "left"]],
    plan: ["plan", "left"],
    scope: [["cost", "right"], ["margin", "left"], ["remnants", "right"], ["filed", "left"]],
    how: ["how", "left"],
    dark: ["arrival", "gut", "landed", "certs", "plan"],
    set: 7,
  },
  "logistics-trucking": {
    world: "freight",
    pains: [["phones", "left"], ["nostatus", "right"], ["paper", "left"]],
    plan: ["plan", "left"],
    scope: [["board", "right"], ["driver", "left"], ["live", "right"], ["delivered", "left"]],
    how: ["how", "wide"],
    dark: ["arrival", "phones", "nostatus", "paper", "plan", "board", "driver"],
    set: 12,
  },
  "property-community-management": {
    world: "river",
    pains: [["letters", "left"], ["fence", "right"], ["gate", "left"]],
    plan: ["plan", "left"],
    scope: [["intake", "right"], ["visits", "left"], ["orders", "right"], ["report", "left"]],
    how: ["how", "right"],
    dark: ["gate", "orders", "report"],
    set: 8,
  },
};

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) return {};
  return {
    title: ind.metaTitle,
    description: ind.metaDescription,
    alternates: { canonical: `/industries/${ind.slug}` },
  };
}

/**
 * The page reads `params` inside a Suspense boundary so a client navigation
 * can show the page frame at once (Next 16 instant navigation). Every slug
 * is prerendered by generateStaticParams, so a page load gets the full page.
 */
export default function IndustryPage({ params }: PageProps<"/industries/[slug]">) {
  return (
    <Suspense fallback={<div data-surface="bone" className="min-h-[80svh]" aria-busy="true" />}>
      <IndustryBody params={params} />
    </Suspense>
  );
}

async function IndustryBody({ params }: { params: PageProps<"/industries/[slug]">["params"] }) {
  const { slug } = await params;
  const ind = getIndustry(slug);
  if (!ind) notFound();
  if (ind.slug === "metal-fabrication") return <FabricationPage ind={ind} />;
  return <WorldPage ind={ind} at={staging[ind.slug]} />;
}
