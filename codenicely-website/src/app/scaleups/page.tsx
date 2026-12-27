import type { Metadata } from "next";
import { AudiencePage } from "@/components/pages/more/AudiencePage";
import { audiences } from "@/content/pagesMore";

const a = audiences.scaleups;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  return <AudiencePage a={a} scene="fig-pod" />;
}
