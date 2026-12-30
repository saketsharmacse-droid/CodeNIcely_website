import type { Metadata } from "next";
import { StudioPage } from "@/components/pages/worlds/StudioPage";

export const metadata: Metadata = {
  title: "What It’s Like to Build With CodeNicely",
  description:
    "See what it’s really like to work with CodeNicely — from first call to product launch and beyond: a 7-week journey, a day in your founder life, and the support around you.",
  alternates: { canonical: "/what-its-like" },
};

export default function WhatItsLikePage() {
  return <StudioPage />;
}
