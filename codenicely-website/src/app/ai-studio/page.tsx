import type { Metadata } from "next";
import { SwarmPage } from "@/components/pages/worlds/SwarmPage";
import { aiStudioPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: aiStudioPage.metaTitle,
  description: aiStudioPage.metaDescription,
  alternates: { canonical: "/ai-studio" },
};

export default function AiStudioPage() {
  return <SwarmPage />;
}
