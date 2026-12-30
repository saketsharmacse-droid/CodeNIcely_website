import type { Metadata } from "next";
import { PlanetPage } from "@/components/pages/worlds/PlanetPage";
import { industriesIntro } from "@/content/industries";
import { industriesPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: industriesIntro.title,
  description: industriesPage.metaDescription,
  alternates: { canonical: "/industries" },
};

export default function IndustriesPage() {
  return <PlanetPage />;
}
