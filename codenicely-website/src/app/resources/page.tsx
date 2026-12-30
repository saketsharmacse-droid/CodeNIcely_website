import type { Metadata } from "next";
import { WaitingPage } from "@/components/pages/worlds/WaitingPage";
import { preparing } from "@/content/pagesMore";

const p = preparing.resources;

export const metadata: Metadata = {
  title: "Resources Hub",
  description: "Learning resources, tools and frameworks for founders, coming soon. Join the waitlist to be the first to know.",
  alternates: { canonical: p.path },
};

export default function Page() {
  return (
    <WaitingPage
      p={p}
      at={{ world: "archive", soon: "right", plans: ["left", "right", "left"], figuresFirst: true, dark: ["arrival", "figures", "soon", "plan-1", "plan-2", "plan-3", "close"], set: 2.4 }}
      meanwhile={[
        { label: "FAQ", href: "/faq", body: "Answers on process, pricing, ownership and timelines." },
        { label: "Case Studies", href: "/case-studies", body: "Real businesses, real results." },
        { label: "AI Studio", href: "/ai-studio", body: "Applied AI, explained without the jargon." },
      ]}
    />
  );
}
