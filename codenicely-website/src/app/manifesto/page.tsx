import type { Metadata } from "next";
import { BlueprintPage } from "@/components/pages/worlds/BlueprintPage";

export const metadata: Metadata = {
  title: "Our Manifesto",
  description:
    "CodeNicely’s product philosophy: built with AI, perfected by humans. Read our principles for building world-class digital products.",
  alternates: { canonical: "/manifesto" },
};

export default function ManifestoPage() {
  return <BlueprintPage />;
}
