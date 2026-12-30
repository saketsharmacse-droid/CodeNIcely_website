import type { Metadata } from "next";
import { DoorPage } from "@/components/pages/worlds/DoorPage";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with CodeNicely for a free strategy call. Email, phone, or book a meeting.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <DoorPage />;
}
