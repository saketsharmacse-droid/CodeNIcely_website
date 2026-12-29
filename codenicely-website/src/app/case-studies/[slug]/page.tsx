import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StudyPage } from "@/components/pages/worlds/StudyPage";
import { caseStudies, getCaseStudy } from "@/content/caseStudies";
import { site } from "@/content/site";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) return {};
  return {
    title: `${c.client} Case Study`,
    description: `${c.summary} ${c.headline}`,
    alternates: { canonical: `/case-studies/${c.slug}` },
  };
}

/**
 * The four published studies are prerendered (generateStaticParams). With
 * Partial Prefetching on, params are awaited inside <Suspense> so any other
 * path gets an instant shell and then a 404, per the Next 16 guidance.
 */
export default function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  return (
    <Suspense fallback={<div data-surface="bone" className="min-h-[80svh]" aria-busy="true" />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/case-studies/[slug]">["params"] }) {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) notFound();

  const i = caseStudies.findIndex((s) => s.slug === c.slug);
  const next = caseStudies[(i + 1) % caseStudies.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: "Case Studies", item: `${site.url}/case-studies` },
      { "@type": "ListItem", position: 3, name: c.client, item: `${site.url}/case-studies/${c.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StudyPage c={c} next={next} />
    </>
  );
}
