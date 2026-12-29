import type { Metadata } from "next";
import { DivePage } from "@/components/pages/worlds/DivePage";

export const metadata: Metadata = {
  title: "Case Studies — Client Success Stories",
  description:
    "Real results from real clients: GimBooks, Vahak, HealthPotli and KarroFin. What CodeNicely built for each, the stack it runs on, and the published outcomes.",
  alternates: { canonical: "/case-studies" },
};

export default function CaseStudiesPage() {
  return <DivePage />;
}
