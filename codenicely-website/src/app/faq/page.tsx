import type { Metadata } from "next";
import { GalleryPage } from "@/components/pages/worlds/GalleryPage";
import { faq } from "@/content/company";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Common questions about working with CodeNicely: pricing, process, timelines, technologies, NDAs, and more.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.flatMap((g) =>
      g.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
    ),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GalleryPage />
    </>
  );
}
