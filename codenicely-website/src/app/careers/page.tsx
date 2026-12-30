import type { Metadata } from "next";
import { HousePage } from "@/components/pages/worlds/HousePage";

export const metadata: Metadata = {
  title: "Careers at CodeNicely",
  description: "Join CodeNicely’s team of AI-powered builders. Open positions in engineering, design, and product development.",
  alternates: { canonical: "/careers" },
};

export default function CareersPage() {
  return <HousePage />;
}
