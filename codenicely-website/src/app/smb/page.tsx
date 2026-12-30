import type { Metadata } from "next";
import { WorkshopPage } from "@/components/pages/worlds/WorkshopPage";
import { audiences } from "@/content/pagesMore";

const a = audiences.smb;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  return <WorkshopPage />;
}
