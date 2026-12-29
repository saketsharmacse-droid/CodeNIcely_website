import type { Metadata } from "next";
import { CircuitPage } from "@/components/pages/worlds/CircuitPage";
import { dtPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: dtPage.metaTitle,
  description: dtPage.metaDescription,
  alternates: { canonical: "/digital-transformation" },
};

export default function DigitalTransformationPage() {
  return <CircuitPage />;
}
