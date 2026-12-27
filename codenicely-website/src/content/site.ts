/**
 * Site-wide facts. Every value here is taken from the current official
 * website (codenicelystudio.com): its navigation, footer, JSON-LD, contact
 * and legal pages. See PROJECT_NOTES.md for the source of each figure.
 */

export const site = {
  name: "CodeNicely",
  legalName: "CodeNicely Technologies",
  url: "https://codenicelystudio.com",
  descriptor: "Product development studio. Helping founders ship since 2017.",
  signature: "WE CODE NICELY.",
  founded: 2017,
  email: "hello@codenicelystudio.com",
  phones: [
    {
      label: "US",
      display: "+1 (682) 710-7376",
      href: "tel:+16827107376",
      note: "Answered live during US East Coast business hours",
    },
    { label: "IN", display: "+91 62639 71724", href: "tel:+916263971724", note: "India office" },
  ],
  address: {
    lines: [
      "CodeNicely Office, 2nd Floor, 106/3, Avanti Vihar Rd",
      "Geetanjali Nagar, Sector 3, Shankar Nagar",
      "Raipur, Chhattisgarh 492004, India",
    ],
    city: "Raipur",
  },
  booking: "https://cal.com/codenicely/30min",
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/codenicely/" },
    { label: "GitHub", href: "https://github.com/codenicely" },
  ],
} as const;

/** Figures shown on the official site. Counted as the company counts them. */
export const figures = [
  { value: 5, suffix: "M+", label: "End users worldwide" },
  { value: 50, suffix: "+", label: "Products built" },
  { value: 25, suffix: "K+", label: "SMBs served" },
  { value: 2017, suffix: "", label: "Building since", plain: true },
] as const;

export const markets = ["United States", "United Kingdom & Europe", "Dubai & UAE", "Singapore", "India"] as const;

import { industries } from "./industries";

export type NavLink = { label: string; href: string; description?: string; external?: boolean };
/** A column of a wide menu panel, with an optional closing link (an overview page). */
export type NavColumn = { label: string; items: NavLink[]; more?: NavLink };
/**
 * A menu. `items` is the flat list (the mobile menu, the active state);
 * `columns`, when present, lays the same links out side by side in the
 * desktop panel so a long menu fits one screen; `align` keeps a wide panel
 * on screen for menus near the right end of the bar.
 */
export type NavGroup = { label: string; items: NavLink[]; columns?: NavColumn[]; align?: "start" | "end" };

const forTeams: NavLink[] = [
  { label: "For SMBs", href: "/smb", description: "Digitize operations and modernize how your business runs" },
  { label: "For Enterprises", href: "/enterprises", description: "Digital transformation for modern enterprises" },
  { label: "For Scaleups", href: "/scaleups", description: "Upgrade systems, speed, and stability as you grow" },
  { label: "For Startups", href: "/startups", description: "From idea to launch with fast MVPs and hands-on support" },
  { label: "For Non-Tech Founders", href: "/non-tech-founders", description: "Build your product without writing a single line of code" },
];
const allIndustries: NavLink = { label: "All industries", href: "/industries", description: "Operations software for industries we have shipped in" };
/** Each industry page, described by its own summary (content/industries.ts). */
const byIndustry: NavLink[] = industries.map((i) => ({ label: i.market, href: `/industries/${i.slug}`, description: i.summary }));

const companyAbout: NavLink[] = [
  { label: "About Us", href: "/why-codenicely", description: "Our story, founders and team" },
  { label: "Our Space", href: "/our-space", description: "The team, the rooms and the rituals" },
  { label: "Founder Experience", href: "/founder-experience", description: "The Fx framework" },
  { label: "What It’s Like", href: "/what-its-like", description: "Building with us, week by week" },
  { label: "AI Studio", href: "/ai-studio", description: "Applied AI, explained" },
  { label: "Manifesto", href: "/manifesto", description: "Our beliefs" },
];
const companyMore: NavLink[] = [
  { label: "Global Impact", href: "/global-impact", description: "The 1000×1000 mission" },
  { label: "Our Clients", href: "/clients", description: "Who we have built for" },
  { label: "Careers", href: "/careers", description: "Join our team" },
  { label: "FAQ", href: "/faq", description: "Common questions" },
  { label: "Contact", href: "/contact", description: "Get in touch" },
];

/** Primary navigation, preserving the official site's structure and labels. */
export const primaryNav: (NavLink | NavGroup)[] = [
  { label: "Digital Transformation", href: "/digital-transformation" },
  { label: "Services", href: "/offerings" },
  { label: "Products", href: "/our-products" },
  { label: "Work", href: "/case-studies" },
  {
    label: "Who We Help",
    items: [...forTeams, allIndustries, ...byIndustry],
    columns: [
      { label: "By team", items: forTeams },
      { label: "By industry", items: byIndustry, more: allIndustries },
    ],
  },
  {
    label: "Company",
    items: [...companyAbout, ...companyMore],
    columns: [
      { label: "Who we are", items: companyAbout },
      { label: "Work with us", items: companyMore },
    ],
    align: "end",
  },
];

/**
 * Official modules that this redesign does not rebuild yet. Only the blog
 * still points at the current site (its posts are not part of this build;
 * see PROJECT_NOTES.md). Every other former redirect now has its own page.
 */
export const legacy = {
  blog: "https://codenicelystudio.com/blog",
} as const;

export const footerColumns: NavGroup[] = [
  {
    label: "Offerings",
    items: [
      { label: "Digital Transformation", href: "/digital-transformation" },
      { label: "Our Services", href: "/offerings" },
      { label: "AI Studio", href: "/ai-studio" },
      { label: "Case Studies", href: "/case-studies" },
    ],
  },
  {
    label: "For Teams",
    items: [
      { label: "For Enterprises", href: "/enterprises" },
      { label: "For Startups", href: "/startups" },
      { label: "For Scaleups", href: "/scaleups" },
      { label: "For SMBs", href: "/smb" },
      { label: "All industries", href: "/industries" },
    ],
  },
  {
    label: "Products",
    items: [
      { label: "Our Products", href: "/our-products" },
      { label: "SteelOS", href: "https://thesteelos.com", external: true },
      { label: "RecruitNicely", href: "https://recruitnicely.com", external: true },
      { label: "PerformNicely", href: "https://performnicely.com", external: true },
      { label: "OutPilot by Banyan", href: "https://getbanyan.co", external: true },
    ],
  },
  {
    label: "Company",
    items: [
      { label: "About Us", href: "/why-codenicely" },
      { label: "Our Space", href: "/our-space" },
      { label: "Founder Experience", href: "/founder-experience" },
      { label: "Manifesto", href: "/manifesto" },
      { label: "Global Impact", href: "/global-impact" },
      { label: "Our Clients", href: "/clients" },
      { label: "FAQ", href: "/faq" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: legacy.blog, external: true },
      { label: "Resources Hub", href: "/resources" },
      { label: "Founder Circle", href: "/founder-circle" },
      { label: "Podcast", href: "/podcast" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const whereWeWork = [
  "United States",
  "India",
  "United Kingdom & Europe",
  "Dubai & UAE",
] as const;

/** Each market's own page (the official footer links them the same way). */
export const marketPages: Record<(typeof whereWeWork)[number], string> = {
  "United States": "/ai-development-company-usa",
  India: "/ai-development-company-india",
  "United Kingdom & Europe": "/software-development-company-uk",
  "Dubai & UAE": "/software-development-company-dubai",
};

export const legalLinks: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];
