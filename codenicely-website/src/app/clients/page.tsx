import type { Metadata } from "next";
import { ViaductPage } from "@/components/pages/worlds/ViaductPage";

export const metadata: Metadata = {
  title: "Our Clients",
  description:
    "The companies CodeNicely builds for — across the United States, Europe and India — and the systems we built for each. Loan origination, warehouse management, steel trading ERP, and more.",
  alternates: { canonical: "/clients" },
};

export default function ClientsPage() {
  return <ViaductPage />;
}
