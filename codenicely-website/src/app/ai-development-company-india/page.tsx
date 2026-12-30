import type { Metadata } from "next";
import { PlacePage } from "@/components/pages/worlds/PlacePage";
import { locations } from "@/content/pagesMore";

const l = locations.india;

export const metadata: Metadata = {
  title: l.metaTitle,
  description: l.metaDescription,
  alternates: { canonical: l.path },
};

export default function Page() {
  return <PlacePage k="india" />;
}
