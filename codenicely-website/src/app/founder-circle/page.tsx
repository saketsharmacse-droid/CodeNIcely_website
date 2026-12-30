import type { Metadata } from "next";
import { WaitingPage } from "@/components/pages/worlds/WaitingPage";
import { preparing } from "@/content/pagesMore";

const p = preparing.founderCircle;

export const metadata: Metadata = {
  title: "Founder Circle",
  description: "Something special for founders, coming soon. Join the waitlist to be the first to know.",
  alternates: { canonical: p.path },
};

export default function Page() {
  return (
    <WaitingPage
      p={p}
      at={{ world: "circle", soon: "right", plans: ["left", "right", "left"], dark: ["arrival", "soon", "plan-1", "plan-2", "plan-3", "close"], set: 2.4 }}
      meanwhile={[
        { label: "Founder Experience", href: "/founder-experience", body: "The Fx framework: how we work with founders from the first call." },
        { label: "What it’s like to build", href: "/what-its-like", body: "The seven-week journey and a day in your founder life." },
        { label: "Global Impact", href: "/global-impact", body: "The 1000×1000 mission." },
      ]}
    />
  );
}
