/**
 * Case studies, transcribed from the official case-study pages
 * (/case-studies/gimbooks, /vahak, /healthpotli, /cashpo).
 *
 * Figures are the client results as CodeNicely publishes them. For two of them
 * the official site disagrees with itself: GimBooks downloads (50L+/5M+ at the
 * top of its case study and on eight other pages, 30 lakh+ further down) and
 * HealthPotli orders (10L+/1M+, and 5 lakh+). The owner confirmed
 * 50L+ and 10L+ on 29 Dec 2026; those are used everywhere.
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
  /** Head count, as the official page states it beside the composition. */
  teamSize: string;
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
    headline: "India’s Smartest Bookkeeping App",
    summary:
      "How CodeNicely built India’s smartest bookkeeping app, serving millions of SMBs with Y Combinator backing.",
    location: "Raipur, India",
    engagement: "Ongoing since 2019",
    metrics: [
      { value: "50L+", label: "App downloads" },
      { value: "1Cr+", label: "Invoices generated" },
      { value: "2L+", label: "E-way bills issued" },
      { value: "YC", label: "Backed" },
    ],
    context:
      "GimBooks was built to make accounting accessible to India’s micro, small, and medium-sized businesses. With a focus on vernacular design and simplicity, the product aimed to provide an easy-to-use mobile-first alternative to Tally for millions of business owners.",
    challenge:
      "GimBooks needed a complete technology partner to build their accounting platform from the ground up. The challenge was to create a mobile-first GST compliance platform that could rival desktop solutions while being accessible to non-technical business owners.",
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
      "Comprehensive inventory, payment, and ledger tracking",
      "Tally synchronization & custom reporting formats",
      "Vernacular UI supporting multiple Indian languages",
      "Modular microservices architecture for scale",
    ],
    engineering: [
      "Microservices architecture handling millions of transactions",
      "Real-time GST compliance automation",
      "Multi-language support for regional markets",
      "Seamless Tally integration",
      "Advanced reporting and analytics engine",
    ],
    impact: [
      "Y Combinator & Upekkha backed",
      "50 lakh+ mobile app downloads",
      "1 crore+ invoices generated on platform",
      "2 lakh+ e-way bills issued",
      "30+ types of business reports supported",
    ],
    stack: ["Android", "Django", "PostgreSQL", "Firebase", "Razorpay", "AWS", "React"],
    teamSize: "6 members",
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
    headline: "India’s Largest Online Transport Marketplace",
    summary:
      "How CodeNicely built India’s largest online transport marketplace from idea to product-market fit.",
    location: "Bengaluru, India",
    engagement: "2.5 years partnership",
    metrics: [
      { value: "10K+", label: "Cities covered" },
      { value: "8L+", label: "Trucks registered" },
      { value: "1M+", label: "App downloads" },
      { value: "1L+", label: "Freight bookings" },
    ],
    context:
      "Vahak aimed to empower India’s fragmented transport sector with a digital backbone — giving thousands of truck owners and freight companies a way to find, post, and manage loads in real time. Their vision was to become the largest open marketplace for B2B transport in India.",
    challenge:
      "Vahak partnered with CodeNicely at the idea stage, needing to build a comprehensive transport marketplace from scratch. The challenge was to create a platform that could handle the complexity of India’s logistics sector while being accessible to truck drivers and freight companies.",
    requirements: [
      "Build MVP from idea stage to market launch",
      "Multi-language support for diverse user base",
      "Real-time load and lorry matching system",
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
      "Advanced filters by destination, city, and truck type",
      "Secure onboarding with Aadhaar & GST verification",
      "GPS tracking, bidding, and insurance workflows",
    ],
    engineering: [
      "Scalable architecture handling millions of transactions",
      "Real-time matching algorithms",
      "8+ Indian languages integration",
      "GPS tracking and route optimization",
      "In-app bidding and insurance systems",
    ],
    impact: [
      "10,000+ cities covered across India",
      "8 lakh+ trucks registered on platform",
      "20,000+ daily active loads",
      "1M+ mobile app downloads",
      "1 lakh+ successful freight bookings",
      "VC backing from Leo Capital, Nexus, RTP Global",
    ],
    stack: ["Android", "Java/Kotlin", "Node.js", "MongoDB", "Firebase", "REST APIs"],
    teamSize: "5 members",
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
    headline: "Chhattisgarh’s Top-Rated Online Pharmacy",
    summary:
      "How CodeNicely transformed Chhattisgarh’s healthcare landscape by building India’s top-rated online pharmacy platform.",
    location: "Raipur, India",
    engagement: "Ongoing since 2020",
    metrics: [
      { value: "10L+", label: "Orders delivered" },
      { value: "50K+", label: "App downloads" },
      { value: "10+", label: "Cities served" },
      { value: "#1", label: "Rated pharmacy app in Chhattisgarh" },
    ],
    context:
      "HealthPotli set out to revolutionize medicine access in tier-2 and tier-3 Indian cities. Their mission: ensure fast, affordable, and genuine medicine delivery to people’s doorsteps, becoming the region’s most trusted pharmacy tech brand.",
    challenge:
      "HealthPotli needed a complete technology partner to build their pharmacy platform from scratch. They required everything from user-facing applications to complex backend systems for inventory management, prescription verification, and delivery logistics.",
    requirements: [
      "Mobile-first platform for tier-2/tier-3 cities",
      "Real-time inventory and order management",
      "Prescription upload and verification system",
      "Multi-city delivery logistics",
      "Payment gateway integration",
      "Scalable architecture for rapid expansion",
    ],
    solutionIntro:
      "CodeNicely delivered a comprehensive full-stack pharmacy tech solution that positioned HealthPotli as the region’s leading online pharmacy.",
    features: [
      "Mobile-first website with location-based medicine discovery",
      "Android & iOS apps for prescription uploads and browsing",
      "Real-time order management dashboard for pharmacists",
      "Advanced discount logic, coupon system, and referral tracking",
      "Live delivery status with push notifications",
      "Scalable backend architecture for multi-city operations",
    ],
    engineering: [
      "Zero-downtime deployment architecture",
      "Real-time inventory synchronization",
      "Automated prescription verification workflows",
      "Multi-payment gateway integration",
      "Advanced analytics and reporting dashboard",
    ],
    impact: [
      "10 lakh+ successful orders delivered",
      "50,000+ mobile app downloads",
      "Serving 10+ cities across Chhattisgarh and neighboring states",
      "Achieved #1 rating among pharmacy apps in Chhattisgarh",
      "Scalable backend ready for 25+ city expansion",
    ],
    stack: ["Flutter", "Django", "PostgreSQL", "Firebase", "Razorpay", "Google Maps API"],
    teamSize: "6 members",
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
    headline: "Instant Personal Loan Platform",
    summary:
      "How CodeNicely built a complete digital lending platform with 100% paperless loan processing.",
    location: "India",
    engagement: "Ongoing since 2021",
    metrics: [
      { value: "2.5L+", label: "Onboarded users" },
      { value: "3K+", label: "Loans disbursed" },
      { value: "100%", label: "Paperless flow" },
      { value: "3.5+", label: "Years of partnership" },
    ],
    context:
      "KarroFin was founded to simplify access to personal loans for underserved yet creditworthy individuals in India. Their vision was to create a completely digital, transparent, and paperless process — from eligibility checks to loan disbursement.",
    challenge:
      "KarroFin needed a comprehensive technology partner to build their lending platform with financial-grade security and compliance. The challenge was to create a seamless digital lending experience while maintaining strict regulatory compliance and risk management.",
    requirements: [
      "Build secure Loan Origination System (LOS)",
      "Develop comprehensive Loan Management System (LMS)",
      "Implement automated KYC and credit scoring",
      "Create real-time eligibility assessment engine",
      "Ensure regulatory compliance and audit trails",
      "Build scalable architecture for loan processing",
    ],
    solutionIntro:
      "CodeNicely developed a secure and scalable finance platform that handles the complete loan lifecycle from application to repayment, ensuring 100% digital and paperless operations.",
    features: [
      "Seamless KYC onboarding with PAN verification",
      "AI-powered eligibility engine based on credit scores",
      "Complete loan application flow with real-time status updates",
      "Comprehensive admin dashboards for loan management",
      "EMI calculators, repayment schedules, and automated alerts",
      "Full compliance workflows for underwriting and reporting",
    ],
    engineering: [
      "Financial-grade security architecture",
      "Automated credit scoring and risk assessment",
      "Real-time loan processing workflows",
      "Comprehensive audit trails and reporting",
      "Scalable microservices architecture",
    ],
    impact: [
      "2.5 lakh+ users successfully onboarded",
      "3,000+ loans disbursed through platform",
      "100% paperless application and approval flow",
      "Fully functional LOS & LMS systems in production",
      "Regulatory compliance across all operations",
    ],
    stack: ["Android", "Django", "PostgreSQL", "Razorpay", "Firebase", "AWS"],
    teamSize: "5 members",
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
