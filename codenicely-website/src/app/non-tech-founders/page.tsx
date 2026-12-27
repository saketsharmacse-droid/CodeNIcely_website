import type { Metadata } from "next";
import { AudiencePage } from "@/components/pages/more/AudiencePage";
import { audiences } from "@/content/pagesMore";

const a = audiences.nonTech;

export const metadata: Metadata = {
  title: a.metaTitle,
  description: a.metaDescription,
  alternates: { canonical: a.path },
};

export default function Page() {
  // Meghal sketches the product on a whiteboard: no code, just the idea drawn out.
  return <AudiencePage a={a} scene="cameo-whiteboard" />;
}
