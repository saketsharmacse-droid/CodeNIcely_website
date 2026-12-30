/** Industry pages, transcribed from the official /industries section (US market). */

export type Industry = {
  slug: string;
  market: string;
  summary: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  heading: string;
  intro: string;
  highlights: string[];
  pains: { title: string; body: string }[];
  firstProject: { title: string; summary: string; scope: string[]; timeline: string };
  proof: string[];
  coreSystem: string;
  extraFaq: { q: string; a: string };
};

export const industriesIntro = {
  title: "Operations Software for US Industries",
  heading: "Operations software for industries we have shipped in",
  intro:
    "We build the tools your ERP doesn’t cover: quoting, job tracking, dispatch and service requests. Pick your industry to see a first project.",
};

export const industries: Industry[] = [
  {
    slug: "metals-distribution",
    market: "Metals distribution",
    summary: "Steel service centers, metal distributors and stockholders.",
    metaTitle: "Metal Distributor & Service Center Software",
    metaDescription:
      "Quote on real margin, see landed cost per lot and file MTRs automatically, on top of your ERP. First project in 4–8 weeks.",
    badge: "For US steel service centers and metal distributors",
    heading: "Quote steel on the real margin, not a gut feel.",
    intro:
      "We build the software layer US service centers are missing: lot-level landed cost, margin checks and MTRs filed automatically. It sits on top of the ERP you already run, and the first project ships in about six weeks.",
    highlights: ["Works on top of your current ERP", "First project in 4–8 weeks", "You own the code"],
    pains: [
      {
        title: "Quotes go out on gut feel",
        body: "Inside sales prices $/cwt from memory and the last invoice. Freight, processing and extras get guessed. You see the margin a month later.",
      },
      {
        title: "Landed cost per lot is unknown",
        body: "Mill price, freight, duty and processing sit in different places. Remnants carry no cost at all. So nobody knows which orders really make money.",
      },
      {
        title: "MTRs are filed by hand",
        body: "Someone matches each mill test report to a heat number and a PO. When a customer asks for certs, the hunt starts again.",
      },
    ],
    firstProject: {
      title: "A quote-and-margin desk on top of your ERP",
      summary:
        "We start with the decision that costs you most: the price on each quote. Or we start with MTRs, if paperwork is the bigger drain.",
      scope: [
        "Landed cost per lot: mill price, freight, duty, processing and extras",
        "A margin check on every quote before it goes out, in $/cwt or $/lb",
        "Remnants priced from their real cost, not written off",
        "Or: an MTR reader that pulls heat numbers from PDFs and files them by lot",
      ],
      timeline: "4–8 weeks, with a working demo every week",
    },
    proof: ["Tirupati Structures", "BigMint", "SteelOS"],
    coreSystem: "ERP",
    extraFaq: {
      q: "Can it read MTRs from every mill?",
      a: "It reads the PDF and scanned MTRs you receive. During scoping we test it on samples from your mills. Anything it cannot read goes to a person.",
    },
  },
  {
    slug: "metal-fabrication",
    market: "Metal fabrication",
    summary: "Structural and miscellaneous metals fabricators, and PEB builders.",
    metaTitle: "Job Tracking Software for Steel Fabricators",
    metaDescription:
      "Catch BOM vs. stock shortfalls early, cut from tracked offcuts and see status by piece mark. Built around your current systems in 4–8 weeks.",
    badge: "For US structural and misc. metals fabricators",
    heading: "Find the steel shortfall before the job reaches the saw.",
    intro:
      "We build job trackers for fabricators: BOM against stock, offcut-aware cut lists and status by piece mark. It runs alongside your current tools, and the first version ships in 4–8 weeks.",
    highlights: ["Works with your current tools", "First project in 4–8 weeks", "You own the code"],
    pains: [
      {
        title: "Shortfalls show up on the shop floor",
        body: "The BOM calls for a W12x26 the rack doesn’t have. You find out when the fitter goes looking. The job waits on a PO.",
      },
      {
        title: "Offcuts go missing",
        body: "Drops go back on the rack with a chalk mark, or not at all. Next job, you buy new stock you already own.",
      },
      {
        title: "No status by piece mark",
        body: "The PM calls the shop to ask what’s cut, fit, welded and painted. The answer lives on a whiteboard.",
      },
    ],
    firstProject: {
      title: "A job tracker: BOM vs. stock, cut lists and stage tracking",
      summary: "One place that knows what each job needs, what you have, and where every piece mark is.",
      scope: [
        "Import each BOM and check every line against stock on hand and on order",
        "Cut lists that use tracked offcuts before new lengths",
        "Stage tracking by piece mark, from a tablet on the shop floor",
        "A daily job view for PMs and the front office",
      ],
      timeline: "4–8 weeks, with a working demo every week",
    },
    proof: ["Tirupati Structures", "SteelOS"],
    coreSystem: "ERP",
    extraFaq: {
      q: "Does it work with our detailing and estimating software?",
      a: "We start from the BOMs and cut lists you already export, usually CSV or Excel. Deeper links are scoped with you.",
    },
  },
  {
    slug: "logistics-trucking",
    market: "Logistics and trucking",
    summary: "Regional carriers, freight brokers and last-mile fleets.",
    metaTitle: "Dispatch & Load Board Software for Carriers",
    metaDescription:
      "Move dispatch off phone and group text: one load board, live status, digital PODs and billing at delivery. First project in 4–8 weeks.",
    badge: "For US regional carriers, freight brokers and last-mile fleets",
    heading: "Stop dispatching loads by phone and group text.",
    intro:
      "We build dispatch portals and load boards that put every load, driver and POD in one place. It connects to your accounting and current systems, and the first version ships in 4–8 weeks.",
    highlights: ["Works with your current systems", "First project in 4–8 weeks", "You own the code"],
    pains: [
      {
        title: "Loads matched by phone and text",
        body: "Dispatchers cover loads through calls, group texts and WhatsApp. The real board is in one person’s head.",
      },
      {
        title: "No live status without a call",
        body: "The shipper calls to ask where the truck is. Dispatch calls the driver. Everyone waits.",
      },
      {
        title: "PODs and billing on paper",
        body: "Signed PODs arrive as phone photos days later. Invoices wait on them, and cash waits on invoices.",
      },
    ],
    firstProject: {
      title: "A dispatch portal with live load tracking",
      summary: "One board for every load, a simple app for drivers, and billing that starts when the load is delivered.",
      scope: [
        "A load board for dispatch, with assignment and status",
        "A driver app for status updates, photos and signed PODs",
        "Live status links you can send to shippers",
        "Invoices drafted at delivery and sent to QuickBooks",
      ],
      timeline: "4–8 weeks, with a working demo every week",
    },
    proof: ["Vahak", "MedX", "The Dhobi App"],
    coreSystem: "TMS",
    extraFaq: {
      q: "Can it pull truck locations from our ELDs?",
      a: "If your ELD or telematics provider has an API, we can read locations from it. If not, the driver app shares location during a load.",
    },
  },
  {
    slug: "property-community-management",
    market: "Property and community management",
    summary: "HOA and community association managers, and property managers.",
    metaTitle: "Software for HOA & Community Managers",
    metaDescription:
      "Resident requests, violations and work orders in one place, with board reports built from the same data. First project in 4–8 weeks.",
    badge: "For US community association and property managers",
    heading: "Get resident requests and violations out of the inbox.",
    intro:
      "We build ops tools for community managers: resident requests, violations and work orders in one place. Board reports come from the same data, and the first version ships in 4–8 weeks.",
    highlights: ["Works with your current software", "First project in 4–8 weeks", "You own the code"],
    pains: [
      {
        title: "Requests live in email",
        body: "Residents email, call and stop by the office. Each manager keeps their own list. Nobody sees what’s open across the portfolio.",
      },
      {
        title: "Violations are tracked by hand",
        body: "Inspection notes and photos sit on someone’s phone. Letters, follow-ups and fines live in a spreadsheet.",
      },
      {
        title: "Board reports eat a weekend",
        body: "Each month someone copies numbers from three systems into a report. The board still asks about the pool gate.",
      },
    ],
    firstProject: {
      title: "An ops tool for requests, work orders and board reports",
      summary: "One intake for everything residents ask for, and a monthly board report your team doesn’t have to assemble.",
      scope: [
        "One intake for resident requests from email, web form and phone",
        "Violation tracking with photos, letters and follow-up dates",
        "Work orders assigned to staff and vendors, with status",
        "Monthly board reports built from that data",
      ],
      timeline: "4–8 weeks, with a working demo every week",
    },
    proof: ["Community Management Associates"],
    coreSystem: "management software",
    extraFaq: {
      q: "Can board members and residents log in?",
      a: "They can if you want them to. Most first projects start with your staff, then add a board or resident view.",
    },
  },
];

/** What the official industry pages say around each industry's own part. */
export const industryCopy = {
  cta: "Book a 20-minute call",
  pains: "Sound familiar?",
  project: "Your first project",
  scope: "What we build",
  timeline: "Timeline",
  own: "What you own at the end",
  price: "Fixed price, quoted after a free scoping call.",
  how: "How it works",
  built: "What we have built",
  tools: "Works with what you run",
  toolsBody: "We can integrate with the tools you already use. We read from them first, and write back only where you want us to.",
  toolsList: (ind: Industry) => ["QuickBooks", "Excel and Google Sheets", `Your existing ${ind.coreSystem}`],
  questions: "Questions owners ask us",
  closing: { title: "Tell us one problem that costs your team time every week.", body: "We will tell you whether a first project can fix it.", badges: ["20 minutes, no slide deck", "Fixed price, quoted after a free scoping call.", "First project in 4–8 weeks", "You own the code"] },
} as const;

type Proof = { name: string; sector: string; built: string; url: string; study?: string };
/** Shown on the industry pages, in the words those pages use. */
const PROOF: Proof[] = [
  { name: "Tirupati Structures", sector: "Steel distribution, India", built: "Their steel trading ERP, the Karya platform and their website.", url: "https://www.tirupati.one/" },
  { name: "BigMint", sector: "Steel and commodities market intelligence, India", built: "Internal tools, in an ongoing partnership.", url: "https://www.bigmint.co/" },
  { name: "SteelOS", sector: "Our own product, India", built: "Our steel trading and fabrication ERP, live at thesteelos.com. We built it. It is built for India and not offered in the US.", url: "https://thesteelos.com" },
  { name: "Vahak", sector: "Road freight marketplace, India", built: "Product development services across their marketplace.", url: "https://www.vahak.in/", study: "vahak" },
  { name: "MedX", sector: "Medicine delivery, India", built: "The software running their delivery operations.", url: "https://themedx.in/" },
  { name: "The Dhobi App", sector: "Laundry pickup and delivery, India", built: "Their end-to-end platform, from booking to delivery.", url: "https://thedhobiapp.com/" },
  { name: "Community Management Associates", sector: "Community association management, US", built: "Internal tools for the teams running their communities.", url: "https://www.cmacommunities.com/" },
];
export const proofOf = (ind: Industry) => PROOF.filter((p) => ind.proof.includes(p.name)).sort((a, b) => ind.proof.indexOf(a.name) - ind.proof.indexOf(b.name));
export const proofIntro = (ind: Industry) => (ind.proof.length > 1 ? "Real clients you can look up. Most are outside the US. The operations problems are the same." : "A real client you can look up.");

export function industryFaq(ind: Industry) {
  const sys = ind.coreSystem;
  return [
    {
      q: "What does a first project cost?",
      a: "It is a fixed price, quoted after a free scoping call. We agree the scope in writing first. You never pay by the hour.",
    },
    {
      q: "How long does a first project take?",
      a: "Most first projects take 4 to 8 weeks. You see a working demo every week, so nothing surprises you at the end.",
    },
    { q: "Who owns the code?", a: "You do. The code, the data and the accounts are yours. We hand over everything, with documentation." },
    {
      q: "Do you work US hours?",
      a: "Our engineering team is in India. We keep a daily overlap with US business hours for calls, demos and quick decisions.",
    },
    {
      q: `Do you replace our ${sys}?`,
      a: `No. We build around the ${sys} you already run first. It stays your system of record, and we read from it.`,
    },
    ind.extraFaq,
  ];
}

export function getIndustry(slug: string) {
  return industries.find((i) => i.slug === slug);
}
