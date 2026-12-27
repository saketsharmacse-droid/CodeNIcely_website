import { industries } from "@/content/industries";
export { footerColumns, legalLinks, marketPages, site, whereWeWork } from "@/content/site";

export const industriesFooter = [
  ...industries.map((i) => ({ label: i.market, href: `/industries/${i.slug}` })),
  { label: "All industries", href: "/industries" },
];
