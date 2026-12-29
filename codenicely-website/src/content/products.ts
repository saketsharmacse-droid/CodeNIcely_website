/**
 * CodeNicely's own products, as listed in the official footer and on
 * /our-products (/ai-studio). In-app screenshots have not been supplied or
 * approved yet, so `screenshot` stays empty. The home page shows the first
 * screen of each product's own public website instead (/public/products,
 * captured 23 Dec 2026; see public/world/CREDITS.md).
 */

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  benefits: string[];
  /** Published beside the product on the official page. */
  stats?: string[];
  url: string;
  domain: string;
  relationship: string;
  /** What the product covers, condensed from its own feature list above (used by the string map). */
  covers: string[];
  screenshot?: { src: string; alt: string; width: number; height: number };
};

export const products: Product[] = [
  {
    slug: "steelos",
    name: "SteelOS",
    tagline: "The operating system for the steel business",
    description: "The operating system for the steel business. Steel trading and fabrication ERP.",
    features: ["Steel trading ERP", "Steel fabrication ERP"],
    benefits: ["Built for India and not offered in the US"],
    url: "https://thesteelos.com",
    domain: "thesteelos.com",
    relationship: "Our own product, India",
    covers: ["ERP & operations"],
  },
  {
    slug: "recruitnicely",
    name: "RecruitNicely",
    tagline: "AI-powered applicant tracking system",
    description:
      "Transform your hiring process with intelligent candidate matching, automated screening, and seamless workflow management.",
    features: [
      "AI-powered candidate matching",
      "Automated resume screening",
      "Interview scheduling automation",
      "Collaborative hiring workflows",
      "Advanced analytics dashboard",
      "Integration with popular ATS systems",
    ],
    benefits: ["Reduce hiring time by 60%", "Improve candidate quality", "Streamline team collaboration", "Data-driven hiring decisions"],
    stats: ["500+ users", "Rated 4.8"],
    url: "https://recruitnicely.com",
    domain: "recruitnicely.com",
    relationship: "CodeNicely product",
    covers: ["Applied AI", "Workflow automation", "Analytics & dashboards", "Hiring"],
  },
  {
    slug: "performnicely",
    name: "PerformNicely",
    tagline: "Outcome-based team performance platform",
    description:
      "Stop managing tasks and start driving outcomes. PerformNicely gives leaders real-time visibility into what’s actually moving the needle — weekly plans, goals, check-ins and meetings in one place.",
    features: [
      "Weekly planning with time tracking",
      "Hierarchical goals and key results",
      "Daily check-ins that surface blockers early",
      "Meeting notes and action items",
      "Weighted performance scorecards",
      "Real-time execution dashboards",
    ],
    benefits: [
      "Replace status meetings with live dashboards",
      "Spot blockers and burnout before they escalate",
      "Align individual tasks to company goals",
      "Measure outcomes, not activity",
    ],
    url: "https://performnicely.com",
    domain: "performnicely.com",
    relationship: "CodeNicely product",
    covers: ["Goals & performance", "Analytics & dashboards", "Workflow automation"],
  },
  {
    slug: "outpilot",
    name: "OutPilot by Banyan",
    tagline: "Cloud-native LinkedIn outreach platform",
    description:
      "Run your entire LinkedIn pipeline from any device. Campaigns run in isolated cloud browsers instead of Chrome extensions — safer for your account, and they keep working when your laptop is closed.",
    features: [
      "Multi-account campaigns with per-seat limits",
      "Automated multi-step sequences",
      "Unified inbox across all connected accounts",
      "Built-in CRM with automatic lead stages",
      "AI Copilot for campaign setup and audits",
      "REST API and MCP server for custom agents",
    ],
    benefits: [
      "No browser-extension injection — safer account posture",
      "Campaigns keep running 24/7 in the cloud",
      "One pipeline view across every seat",
      "INR pricing with GST invoicing",
    ],
    url: "https://getbanyan.co",
    domain: "getbanyan.co",
    relationship: "Listed in CodeNicely’s products as \u201cOutPilot by Banyan\u201d",
    covers: ["Applied AI", "Workflow automation", "CRM & pipeline", "APIs & agents"],
  },
];

/** The capability axis of the products string map, in display order. */
export const productCapabilities = [
  "ERP & operations",
  "Applied AI",
  "Workflow automation",
  "Analytics & dashboards",
  "Goals & performance",
  "Hiring",
  "CRM & pipeline",
  "APIs & agents",
];

/** Official /our-products introduction. */
export const productsIntro = {
  title: "Built for Real People, Real Problems",
  body: "We don’t just build products for clients – we create solutions that we’re proud to use ourselves. Each product is crafted with the same attention to detail and user experience that we bring to custom development.",
};
