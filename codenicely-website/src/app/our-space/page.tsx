import type { Metadata } from "next";
import { OurSpace } from "@/components/space/OurSpace";
import { ourSpace } from "@/content/ourSpace";

export const metadata: Metadata = {
  title: "Our Space",
  description: "The people, rooms and rituals behind CodeNicely: the team on the amphitheatre steps, workshops, an earlier office, yoga, and the beliefs we work by.",
  alternates: { canonical: "/our-space" },
};

export default function OurSpacePage() {
  return <OurSpace title={ourSpace.title} intro={ourSpace.intro} chapters={ourSpace.chapters} />;
}
