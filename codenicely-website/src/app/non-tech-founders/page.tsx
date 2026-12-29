import type { Metadata } from "next";
import { ForestPage } from "@/components/pages/worlds/ForestPage";
import { audiences } from "@/content/pagesMore";

const a = audiences.nonTech;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  return <ForestPage a={a} />;
}
