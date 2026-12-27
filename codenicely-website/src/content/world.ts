/**
 * "Where it runs": the industries the work actually runs in, each told
 * through clients and what was built for them (official /clients, industry
 * and case-study pages; see company.ts). Photographs are licensed from
 * Unsplash and graded to the Foundry palette; credits in
 * public/world/CREDITS.md. They show the kind of place, not the client.
 */

export type WorldPanel = {
  id: string;
  photo: string;
  /** What the photograph shows, for screen readers. */
  alt: string;
  /** Focal point of the photograph (object-position). */
  focus?: string;
  title: string;
  /** Measured width of the title in Big Shoulders 800 capitals (em). */
  em: number;
  kicker: string;
  body: string;
  work: { client: string; built: string; href?: string }[];
  links: { label: string; href: string }[];
};

export const worldPanels: WorldPanel[] = [
  {
    id: "steel",
    photo: "steel-coils",
    alt: "Rows of rolled steel coils in a dim warehouse.",
    title: "Steel",
    em: 2.001,
    kicker: "Trading, distribution, fabrication",
    body: "Close to home in Raipur: the ERPs, internal tools and market platforms the steel business runs on, and SteelOS, our own.",
    work: [
      { client: "Tirupati Structures", built: "Steel trading ERP, the Karya platform and their website" },
      { client: "BigMint", built: "Internal tools for commodity market intelligence" },
      { client: "EarthMet", built: "An internal ERP for recycling tyre-derived steel wire" },
      { client: "Hira Group", built: "A task management system for an industrial group" },
    ],
    links: [
      { label: "Metals distribution", href: "/industries/metals-distribution" },
      { label: "Metal fabrication", href: "/industries/metal-fabrication" },
    ],
  },
  {
    id: "freight",
    photo: "freight-ghat",
    alt: "A truck with its lights on, coming down a misty hillside road.",
    focus: "50% 60%",
    title: "Freight",
    em: 2.769,
    kicker: "Road transport and warehousing",
    body: "Marketplaces that match loads to trucks, and the platforms that keep a warehouse moving.",
    work: [
      { client: "Vahak", built: "Product development across their road transport marketplace", href: "/case-studies/vahak" },
      { client: "VNR Seeds", built: "NexSeed, a warehouse operations platform" },
    ],
    links: [{ label: "Logistics & trucking", href: "/industries/logistics-trucking" }],
  },
  {
    id: "health",
    photo: "pharmacy",
    alt: "Pharmacy shelves stocked with boxes of medicine.",
    title: "Health",
    em: 2.542,
    kicker: "Pharmacy and medicine delivery",
    body: "An online pharmacy, and the delivery operations that bring medicine to the door.",
    work: [
      { client: "HealthPotli", built: "Their full-stack pharmacy platform", href: "/case-studies/healthpotli" },
      { client: "MedX", built: "The software running their delivery operations" },
    ],
    links: [],
  },
  {
    id: "communities",
    photo: "community",
    alt: "An aerial view of a suburban neighbourhood of houses and curving streets.",
    title: "Communities",
    em: 5.002,
    kicker: "Associations, schools and clubs",
    body: "Tools for the people who run neighbourhoods, schools and teams, most of them in the United States.",
    work: [
      { client: "Community Management Associates", built: "Internal tools across six US states" },
      { client: "Harlem Wizards", built: "The WizFit Challenge platform" },
      { client: "Creekside PTSA", built: "Their online fundraising website" },
    ],
    links: [{ label: "Property & community management", href: "/industries/property-community-management" }],
  },
  {
    id: "business",
    photo: "shop",
    alt: "A small variety store with goods hanging at its front and a scooter passing.",
    title: "Small business",
    em: 5.977,
    kicker: "Billing, lending and everyday services",
    body: "Billing for small shops, lending platforms and everyday services, built for the businesses that use them.",
    work: [
      { client: "GimBooks", built: "Their billing and accounting platform, from the ground up", href: "/case-studies/gimbooks" },
      { client: "KarroFin", built: "Loan origination and management systems", href: "/case-studies/cashpo" },
      { client: "Orrish Finance", built: "An NBFC lending platform" },
      { client: "The Dhobi App", built: "Their platform, from booking to delivery" },
    ],
    links: [],
  },
];
