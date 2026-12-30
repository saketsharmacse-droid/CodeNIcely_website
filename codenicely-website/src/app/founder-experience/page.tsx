import type { Metadata } from "next";
import { JourneyPage } from "@/components/pages/worlds/JourneyPage";

export const metadata: Metadata = {
  title: "The Founder Experience",
  description:
    "CodeNicely’s Founder Experience framework: transparent communication, milestone-based delivery, and founder-first product development.",
  alternates: { canonical: "/founder-experience" },
};

export default function FounderExperiencePage() {
  return <JourneyPage />;
}
