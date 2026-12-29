import type { Metadata } from "next";
import { YearsPage } from "@/components/pages/worlds/YearsPage";

export const metadata: Metadata = {
  title: "About Us — Why CodeNicely",
  description:
    "Why CodeNicely: a product development studio building since 2017. Meet the founders, Meghal Agrawal and Ujjwal Agrawal, the team, and how we work.",
  alternates: { canonical: "/why-codenicely" },
};

export default function AboutPage() {
  return <YearsPage />;
}
