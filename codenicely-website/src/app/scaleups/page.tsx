import type { Metadata } from "next";
import { EnginePage } from "@/components/pages/worlds/EnginePage";
import { audiences } from "@/content/pagesMore";

const a = audiences.scaleups;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  return <EnginePage />;
}
