import type { Metadata } from "next";
import { LocationPage } from "@/components/pages/more/LocationPage";
import { locations } from "@/content/pagesMore";

const l = locations.dubai;

export const metadata: Metadata = {
  title: l.metaTitle,
  description: l.metaDescription,
  alternates: { canonical: l.path },
};

export default function Page() {
  return <LocationPage k="dubai" />;
}
