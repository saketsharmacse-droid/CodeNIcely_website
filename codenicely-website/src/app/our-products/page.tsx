import type { Metadata } from "next";
import { ConstellationPage } from "@/components/pages/worlds/ConstellationPage";
import { productsPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: productsPage.metaTitle,
  description: productsPage.metaDescription,
  alternates: { canonical: "/our-products" },
};

export default function OurProductsPage() {
  return <ConstellationPage />;
}
