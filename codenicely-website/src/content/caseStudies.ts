/**
 * Case studies, transcribed from the official case-study pages
 * (/case-studies/gimbooks, /vahak, /healthpotli, /cashpo).
 *
 * Figures are the client results as CodeNicely publishes them. Where the
 * official page states two different values for the same figure, the
 * lower value from its detailed "Business Impact" list is used, and the
 * conflict is recorded in PROJECT_NOTES.md for the company to resolve.
 * The slug "cashpo" is kept because it is the live URL for KarroFin.
 */

export type Metric = { value: string; label: string };

export type CaseStudy = {
  slug: string;
  client: string;
  sector: string;
  tags: string[];
  headline: string;
  summary: string;
  location: string;
  engagement: string;
  metrics: Metric[];
  context: string;
  challenge: string;
  requirements: string[];
  solutionIntro: string;
  features: string[];
  engineering: string[];
  impact: string[];
  stack: string[];
  team: string;
  methodology: string;
  role: string;
  quote?: { text: string; attribution: string };
  website?: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "gimbooks",
    client: "GimBooks",
    sector: "FinTech / Accounting SaaS",
    tags: ["FinTech", "Accounting SaaS", "YC-funded"],
    headline: "India’s smartest bookkeeping app, built mobile-first for small businesses.",
    summary:
      "A Y Combinator-backed bookkeeping and GST compliance platform for India’s micro, small and medium businesses.",
    location: "Raipur, India",
    engagement: "Ongoing since 2019",
    metrics: [
      { value: "30L+", label: "App downloads" },
      { value: "1Cr+", label: "Invoices generated" },
      { value: "2L+", label: "E-way bills issued" },
      { value: "YC", label: "Backed" },
    ],
    context:
      "GimBooks was built to make accounting accessible to India’s micro, small, and medium-sized businesses. With a focus on vernacular design and simplicity, the product aimed to provide an easy-to-use mobile-first alternative to Tally for millions of business owners.",
    challenge:
      "GimBooks needed a complete technology partner to build their accounting platform from the ground up: a mobile-first GST compliance platform that could rival desktop solutions while being accessible to non-technical business owners.",
    requirements: [
      "Mobile-first accounting platform for SMBs",
      "GST compliance and filing automation",
      "E-invoicing and e-waybill generation",
      "Integration with existing accounting systems",
      "Vernacular UI for regional users",
      "Scalable architecture for millions of users",
    ],
    solutionIntro:
      "CodeNicely engineered a comprehensive bookkeeping and GST compliance platform that became India’s leading mobile accounting solution.",
    features: [
      "GSTR1, GSTR3B filing tools & returns dashboard",
      "E-invoicing and e-waybill generation workflows",
      "Inventory, payment, and ledger tracking",
      "Tally synchronization & custom reporting formats",
      "Vernacular UI supporting multiple Indian languages",
      "Modular microservices architecture for scale",
    ],
    engineering: [
      "Microservices architecture handling millions of transactions",
      "Real-time GST compliance automation",
      "Multi-language support for regional markets",
      "Tally integration",
      "Reporting and analytics engine",
    ],
    impact: [
      "Y Combinator & Upekkha backed",
      "30 lakh+ mobile app downloads",
      "1 crore+ invoices generated on the platform",
      "2 lakh+ e-way bills issued",
      "30+ types of business reports supported",
    ],
    stack: ["Android", "Django", "PostgreSQL", "Firebase", "Razorpay", "AWS", "React"],
    team: "2 Android, 2 Backend, 1 QA, 1 PM",
    methodology: "Modular Agile with feature pods",
    role: "Complete technology partner, from the ground up",
    quote: {
      text: "We have been working with CodeNicely for the past year and it has been a very positive experience for us and our startup. They are timely, efficient, and use best practices in their development work. We are constantly impressed by their services and their dedication towards our projects. I appreciate their work and would recommend them to anyone.",
      attribution: "Yash Agrawal, Founder of GimBooks",
    },
  },
  {
    slug: "vahak",
    client: "Vahak",
    sector: "Logistics / B2B SaaS",
    tags: ["Logistics", "B2B SaaS", "VC-backed"],
    headline: "India’s largest online transport marketplace, from idea to product-market fit.",
    summary:
      "A marketplace connecting truck owners and freight companies across India, built from the idea stage by CodeNicely as its core tech team.",
    location: "Bengaluru, India",
    engagement: "2.5 years",
    metrics: [
      { value: "10K+", label: "Cities covered" },
      { value: "8L+", label: "Trucks registered" },
      { value: "1M+", label: "App downloads" },
      { value: "1L+", label: "Freight bookings" },
    ],
    context:
      "Vahak aimed to empower India’s fragmented transport sector with a digital backbone — giving thousands of truck owners and freight companies a way to find, post, and manage loads in real time. Their vision was to become the largest open marketplace for B2B transport in India.",
    challenge:
      "Vahak partnered with CodeNicely at the idea stage, needing a comprehensive transport marketplace built from scratch: a platform that could handle the complexity of India’s logistics sector while being accessible to truck drivers and freight companies.",
    requirements: [
      "Build the MVP from idea stage to market launch",
      "Multi-language support for a diverse user base",
      "Real-time load and lorry matching",
      "GPS tracking and bidding workflows",
      "Secure verification and payment systems",
      "Scale across 10,000+ cities nationwide",
    ],
    solutionIntro:
      "CodeNicely served as Vahak’s core tech team for 2.5 years, building the foundational platform that took them from zero to product-market fit across India.",
    features: [
      "Load and lorry posting engine with verified listings",
      "WhatsApp-enabled sharing & real-time notifications",
      "Multilingual support for 8+ Indian languages",
      "Filters by destination, city, and truck type",
      "Secure onboarding with Aadhaar & GST verification",
      "GPS tracking, bidding, and insurance workflows",
    ],
    engineering: [
      "Scalable architecture handling millions of transactions",
      "Real-time matching algorithms",
      "8+ Indian languages integrated",
      "GPS tracking and route optimization",
      "In-app bidding and insurance systems",
    ],
    impact: [
      "10,000+ cities covered across India",
      "8 lakh+ trucks registered on the platform",
      "20,000+ daily active loads",
      "1M+ mobile app downloads",
      "1 lakh+ successful freight bookings",
      "VC backing from Leo Capital, Nexus, RTP Global",
    ],
    stack: ["Android", "Java/Kotlin", "Node.js", "MongoDB", "Firebase", "REST APIs"],
    team: "3 Engineers, 1 PM, 1 QA",
    methodology: "Lean Startup with weekly sprints",
    role: "Core tech team for 2.5 years",
    quote: {
      text: "CodeNicely was instrumental in our early journey. They didn’t just build features—they helped us shape the product and scale quickly.",
      attribution: "Vahak founding team",
    },
    website: "https://www.vahak.in/",
  },
  {
    slug: "healthpotli",
    client: "HealthPotli",
    sector: "Healthcare Technology",
    tags: ["E-pharmacy", "Healthcare tech", "Funded startup"],
    headline: "Chhattisgarh’s top-rated online pharmacy, engineered end to end.",
    summary:
      "A full-stack e-pharmacy platform bringing fast, affordable, genuine medicine delivery to tier-2 and tier-3 cities.",
    location: "Raipur, India",
    engagement: "Ongoing since 2020",
    metrics: [
      { value: "5L+", label: "Orders delivered" },
      { value: "50K+", label: "App downloads" },
      { value: "10+", label: "Cities served" },
      { value: "#1", label: "Rated pharmacy app in Chhattisgarh" },
    ],
    context:
      "HealthPotli set out to improve medicine access in tier-2 and tier-3 Indian cities: fast, affordable, and genuine medicine delivery to people’s doorsteps, from the region’s most trusted pharmacy tech brand.",
    challenge:
      "HealthPotli needed a complete technology partner to build their pharmacy platform from scratch — everything from user-facing applications to backend systems for inventory management, prescription verification, and delivery logistics.",
    requirements: [
      "Mobile-first platform for tier-2/tier-3 cities",
      "Real-time inventory and order management",
      "Prescription upload and verification",
      "Multi-city delivery logistics",
      "Payment gateway integration",
      "Scalable architecture for rapid expansion",
    ],
    solutionIntro:
      "CodeNicely delivered a full-stack pharmacy tech solution that positioned HealthPotli as the region’s leading online pharmacy.",
    features: [
      "Mobile-first website with location-based medicine discovery",
      "Android & iOS apps for prescription uploads and browsing",
      "Real-time order management dashboard for pharmacists",
      "Discount logic, coupon system, and referral tracking",
      "Live delivery status with push notifications",
      "Backend architecture for multi-city operations",
    ],
    engineering: [
      "Zero-downtime deployment architecture",
      "Real-time inventory synchronization",
      "Automated prescription verification workflows",
      "Multi-payment gateway integration",
      "Analytics and reporting dashboard",
    ],
    impact: [
      "5 lakh+ successful orders delivered",
      "50,000+ mobile app downloads",
      "Serving 10+ cities across Chhattisgarh and neighbouring states",
      "#1 rating among pharmacy apps in Chhattisgarh",
      "Backend ready for 25+ city expansion",
    ],
    stack: ["Flutter", "Django", "PostgreSQL", "Firebase", "Razorpay", "Google Maps API"],
    team: "2 Frontend, 2 Backend, 1 PM, 1 Designer",
    methodology: "Agile with weekly sprints",
    role: "Complete technology partner, from scratch",
    quote: {
      text: "CodeNicely built our entire tech from scratch. We couldn’t have scaled so fast without their ownership and clarity.",
      attribution: "HealthPotli founders",
    },
  },
  {
    slug: "cashpo",
    client: "KarroFin",
    sector: "FinTech / Lending",
    tags: ["FinTech", "Lending", "Digital platform"],
    headline: "A complete digital lending platform with a 100% paperless loan flow.",
    summary:
      "Loan origination and loan management systems for a lender serving underserved, creditworthy individuals in India.",
    location: "India",
    engagement: "Ongoing since 2021",
    metrics: [
      { value: "2.5L+", label: "Onboarded users" },
      { value: "3K+", label: "Loans disbursed" },
      { value: "100%", label: "Paperless flow" },
      { value: "3.5+", label: "Years of partnership" },
    ],
    context:
      "KarroFin was founded to simplify access to personal loans for underserved yet creditworthy individuals in India. Their vision was a completely digital, transparent, and paperless process — from eligibility checks to loan disbursement.",
    challenge:
      "KarroFin needed a technology partner to build their lending platform with financial-grade security and compliance: a seamless digital lending experience with strict regulatory compliance and risk management.",
    requirements: [
      "Secure Loan Origination System (LOS)",
      "Comprehensive Loan Management System (LMS)",
      "Automated KYC and credit scoring",
      "Real-time eligibility assessment engine",
      "Regulatory compliance and audit trails",
      "Scalable architecture for loan processing",
    ],
    solutionIntro:
      "CodeNicely developed a secure and scalable finance platform that handles the complete loan lifecycle from application to repayment, 100% digital and paperless.",
    features: [
      "KYC onboarding with PAN verification",
      "AI-powered eligibility engine based on credit scores",
      "Loan application flow with real-time status updates",
      "Admin dashboards for loan management",
      "EMI calculators, repayment schedules, and automated alerts",
      "Compliance workflows for underwriting and reporting",
    ],
    engineering: [
      "Financial-grade security architecture",
      "Automated credit scoring and risk assessment",
      "Real-time loan processing workflows",
      "Audit trails and reporting",
      "Scalable microservices architecture",
    ],
    impact: [
      "2.5 lakh+ users onboarded",
      "3,000+ loans disbursed through the platform",
      "100% paperless application and approval flow",
      "LOS & LMS systems in production",
      "Regulatory compliance across operations",
    ],
    stack: ["Android", "Django", "PostgreSQL", "Razorpay", "Firebase", "AWS"],
    team: "1 Android, 2 Backend, 1 PM, 1 QA",
    methodology: "Sprint-based, aligned with regulations",
    role: "Technology partner for LOS and LMS",
    quote: {
      text: "We needed a strong tech team to build financial-grade systems. CodeNicely’s clarity, speed, and control helped us go live with confidence.",
      attribution: "KarroFin founders",
    },
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
