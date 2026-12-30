import type { Metadata } from "next";
import { MetropolisPage } from "@/components/pages/worlds/MetropolisPage";
import { enterprisePage as ep } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: ep.metaTitle,
  description: ep.metaDescription,
  alternates: { canonical: "/enterprises" },
};

export default function EnterprisesPage() {
  return <MetropolisPage />;
}
