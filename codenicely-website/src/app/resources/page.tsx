import type { Metadata } from "next";
import { PreparingPage } from "@/components/pages/more/PreparingPage";
import { preparing } from "@/content/pagesMore";

const p = preparing.resources;

export const metadata: Metadata = {
  title: "Resources Hub",
  description: "Learning resources, tools and frameworks for founders, coming soon. Join the waitlist to be the first to know.",
  alternates: { canonical: p.path },
};

export default function Page() {
  return (
    <PreparingPage
      p={p}
      meanwhile={[
        { label: "FAQ", href: "/faq", body: "Answers on process, pricing, ownership and timelines." },
        { label: "Case Studies", href: "/case-studies", body: "What we built for GimBooks, Vahak, HealthPotli and KarroFin, and how." },
        { label: "AI Studio", href: "/ai-studio", body: "Applied AI, explained without the jargon." },
      ]}
    />
  );
}
