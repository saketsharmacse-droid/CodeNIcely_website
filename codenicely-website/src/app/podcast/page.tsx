import type { Metadata } from "next";
import { WaitingPage } from "@/components/pages/worlds/WaitingPage";
import { preparing } from "@/content/pagesMore";

const p = preparing.podcast;

export const metadata: Metadata = {
  title: "The Build Podcast",
  description: "Real founder conversations from our 1000×1000 journey. The first season is in preparation.",
  alternates: { canonical: p.path },
};

export default function Page() {
  return (
    <WaitingPage
      p={p}
      at={{ world: "podcast", soon: "right", plans: ["left", "right", "left", "right"], dark: ["arrival", "soon", "plan-1", "plan-2", "plan-3", "plan-4", "figures", "close"], set: 2.4 }}
      meanwhile={[
        { label: "About Us", href: "/why-codenicely", body: "Our founders, in their own words, on why CodeNicely exists." },
        { label: "Non-Tech Founders", href: "/non-tech-founders", body: "How founders without a technical background have built with us." },
        { label: "Global Impact", href: "/global-impact", body: "The 1000×1000 mission behind the podcast." },
      ]}
    />
  );
}
