import type { Metadata } from "next";
import { IslesPage } from "@/components/pages/worlds/IslesPage";
import { offeringsPage } from "@/content/pagesServices";

export const metadata: Metadata = {
  title: offeringsPage.metaTitle,
  description: offeringsPage.metaDescription,
  alternates: { canonical: "/offerings" },
};

export default function OfferingsPage() {
  return <IslesPage />;
}
