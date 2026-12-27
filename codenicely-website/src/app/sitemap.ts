import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { caseStudies } from "@/content/caseStudies";
import { industries } from "@/content/industries";

const routes = [
  "",
  "/digital-transformation",
  "/offerings",
  "/ai-studio",
  "/our-products",
  "/case-studies",
  "/clients",
  "/enterprises",
  "/industries",
  "/why-codenicely",
  "/our-space",
  "/founder-experience",
  "/global-impact",
  "/manifesto",
  "/faq",
  "/contact",
  "/careers",
  "/startups",
  "/scaleups",
  "/smb",
  "/non-tech-founders",
  "/what-its-like",
  "/founder-circle",
  "/resources",
  "/podcast",
  "/ai-development-company-usa",
  "/software-development-company-uk",
  "/ai-development-company-india",
  "/software-development-company-dubai",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...routes.map((r) => ({ url: `${site.url}${r}`, priority: r === "" ? 1 : 0.7 })),
    ...caseStudies.map((c) => ({ url: `${site.url}/case-studies/${c.slug}`, priority: 0.6 })),
    ...industries.map((i) => ({ url: `${site.url}/industries/${i.slug}`, priority: 0.6 })),
  ];
}
