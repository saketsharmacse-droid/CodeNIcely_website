import type { Metadata } from "next";
import { SparkPage } from "@/components/pages/worlds/SparkPage";
import { audiences } from "@/content/pagesMore";

const a = audiences.startups;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  return <SparkPage />;
}
