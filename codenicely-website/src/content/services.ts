/** Capabilities and services, as published on /digital-transformation and /offerings. */

export type Pillar = { code: string; title: string; description: string; outcomes: string[] };

/** The six pillars of transformation (official /digital-transformation). */
export const pillars: Pillar[] = [
  {
    code: "01",
    title: "Legacy Modernization",
    description:
      "Replace brittle, outdated systems with modern, maintainable platforms — migrated incrementally with zero-downtime strategies so the business keeps running.",
    outcomes: ["Re-architected core systems", "Modern UI/UX", "Phased, low-risk migration"],
  },
  {
    code: "02",
    title: "Custom Software Development",
    description:
      "Build software that fits how your business actually works, instead of bending your operations around off-the-shelf tools — and you own all of it.",
    outcomes: ["Web & mobile applications", "Internal tools & portals", "Full IP ownership"],
  },
  {
    code: "03",
    title: "AI Integration & Automation",
    description:
      "Embed AI where it moves the numbers — copilots, document processing, intelligent support, and decisioning wired into your existing software.",
    outcomes: ["LLM copilots & agents", "Automated document processing", "Smart customer support"],
  },
  {
    code: "04",
    title: "Process Digitization",
    description:
      "Turn manual, spreadsheet-and-email workflows into automated, auditable digital processes that save hours every week.",
    outcomes: ["Workflow automation", "Approvals & audit trails", "Fewer manual errors"],
  },
  {
    code: "05",
    title: "Data Platforms & Analytics",
    description:
      "Unify siloed data into a single source of truth, with dashboards and predictive insight your team can actually act on.",
    outcomes: ["Unified data pipelines", "BI dashboards", "Predictive analytics"],
  },
  {
    code: "06",
    title: "Cloud Migration",
    description:
      "Move to AWS, Google Cloud, or Azure with optimized architecture, security hardening, and cost control built in from day one.",
    outcomes: ["Cloud-native architecture", "Security hardening", "Lower run-rate costs"],
  },
];

/** How a transformation runs (official /digital-transformation). */
export const transformationSteps = [
  {
    step: "01",
    title: "Transformation Assessment",
    description:
      "We map your systems, processes, and data — and identify where modernization and AI deliver the fastest, highest-value wins.",
  },
  {
    step: "02",
    title: "Roadmap & Architecture",
    description:
      "A prioritized, incremental roadmap with clear milestones, target architecture, and a business case for each phase.",
  },
  {
    step: "03",
    title: "Build & Modernize",
    description:
      "Senior engineers ship working software in focused sprints — modernizing piece by piece without disrupting operations.",
  },
  {
    step: "04",
    title: "Adopt & Scale",
    description:
      "Rollout, training, and continuous improvement — so the change sticks and keeps compounding after go-live.",
  },
];

export const guarantees = [
  "Full IP & source code ownership",
  "NDA-first engagement",
  "Security & compliance-ready",
  "No vendor lock-in",
];

/** How a first project runs (official industry pages). */
export const firstProject = [
  { title: "Scoping call", body: "We learn how the work runs today. Then we pick one problem worth solving first." },
  { title: "Fixed quote", body: "You get a written scope, a timeline and a fixed price. No hourly billing." },
  { title: "Weekly demos", body: "You see working software every week. You steer while it is still cheap to change." },
  { title: "Handover or monthly team", body: "You get the code, data and docs. Or we stay on as your dedicated monthly team." },
];

export const youOwn = [
  "All source code, in your own repository",
  "Your data, in accounts you control",
  "Documentation and a recorded handover",
];

export type Offering = {
  code: string;
  title: string;
  description: string;
  features: string[];
  example?: string;
  perks?: string;
};

/** Core offerings (official /offerings). */
export const offerings: Offering[] = [
  {
    code: "A",
    title: "AI-Powered Product Development",
    description: "Build intelligent, scalable applications with practical AI integration.",
    features: [
      "Custom AI app development",
      "LLM & GPT integration into existing systems",
      "AI agent & bot development",
      "Conversational interfaces & chatbots",
    ],
    example: "Built a patient-facing AI assistant for a healthcare company to automate customer interactions.",
  },
  {
    code: "B",
    title: "Rapid MVP & New Product Development",
    description: "Validate and launch a new product or digital service in 4–6 weeks.",
    features: ["End-to-end MVP in 4–6 weeks", "Rapid AI-enabled prototyping", "LLM-backed user feedback loops"],
    example: "Helped launch products for GimBooks, Vahak, and KarroFin — now scaling across India.",
    perks: "Hands-on support, budget-friendly pricing, and fast feedback-driven launches.",
  },
  {
    code: "C",
    title: "Enterprise Tools & Internal Systems",
    description: "Custom tools for enterprise-grade teams to operate smarter and faster.",
    features: [
      "ERP systems",
      "Admin panels, dashboards, workflow engines",
      "Approval systems, custom CRMs, and integrations",
      "Legacy system integration support",
      "Compliance-ready architecture (GDPR, SOC2, ISO)",
    ],
    example: "CMA Communities' portal, HealthPotli’s full-stack OMS.",
  },
  {
    code: "D",
    title: "SaaS, Marketplaces & Commerce",
    description: "Launch and scale your platform the right way.",
    features: [
      "SaaS platforms (B2B/B2C)",
      "eCommerce sites & multi-vendor marketplaces",
      "Custom pricing engines & product configurators",
    ],
    example: "Built AI-first apps across industries — from finance to wellness — including AdviceBazaar, a global expert marketplace.",
    perks: "Modular, scalable architecture with integrated analytics.",
  },
  {
    code: "E",
    title: "AI Team on Retainer",
    description: "Your plug-and-play AI product team — on demand.",
    features: [
      "Dedicated AI-powered designers, engineers, and PMs",
      "Ideal for fast-moving startups, agencies, and enterprise innovation labs",
      "Full-stack, cross-functional, LLM-native squads",
      "Built-in DevOps and observability tooling",
    ],
    example: "Flexible bandwidth: scale your AI team up or down based on project needs — no overhead, no hassle.",
  },
  {
    code: "F",
    title: "AI for Business Automation",
    description: "We replace manual processes with AI flows.",
    features: [
      "CRM & sales automation",
      "WhatsApp/Slack bots & knowledge assistants",
      "Intelligent dashboards & task managers",
    ],
    example: "Saved 80+ hours/month for client ops through AI automation.",
  },
  {
    code: "G",
    title: "Long-Term Product Partnerships",
    description: "We scale with you — from MVP to growth to scale.",
    features: [
      "Continuous product strategy & execution",
      "AI-led innovation & experimentation",
      "Technical & operational scaling support",
    ],
    example: "Partners for 5+ years with GimBooks and others.",
  },
];

/** How every build runs (official /offerings, "Our Process"). */
export const buildProcess = [
  { title: "Product workflow development", description: "Strategic planning and architecture design" },
  { title: "UI/UX design", description: "Prototyping with modern design tools" },
  { title: "AI-assisted development", description: "Agile sprints with AI-enhanced coding" },
  { title: "Quality assurance", description: "AI-based testing and optimization" },
  { title: "Support & maintenance", description: "3–6 months included support" },
];

export const techStack: { group: string; items: string[] }[] = [
  { group: "Frontend", items: ["React", "Next.js", "VueJS", "TailwindCSS", "shadcn-ui"] },
  { group: "Backend", items: ["Node.js", "Django", "FastAPI"] },
  { group: "AI / ML", items: ["OpenAI", "Claude", "Langchain", "Pinecone / Weaviate"] },
  { group: "Infrastructure", items: ["AWS", "Google Cloud", "Docker", "Vercel"] },
  {
    group: "Integrations",
    items: ["Razorpay", "Stripe", "WhatsApp", "Slack", "SendGrid", "Webhooks", "Zoho", "QuickBooks"],
  },
];

export const whoWeBuildFor = [
  "SMBs going digital",
  "Global enterprises with tech needs",
  "Traditional businesses modernizing operations",
  "SaaS & fintech companies",
  "Scaleups & funded startups",
];

/** Differentiators (official home page, "Why Businesses Choose CodeNicely"). */
export const reasons = [
  {
    title: "Start right, start fast",
    body: "We align everything — scope, timeline, budget — in just 2 meetings. Get your detailed estimates within a week. You focus on the idea, we plan the rest.",
    note: "Streamlined project kickoff",
  },
  {
    title: "Senior engineering, no in-house team needed",
    body: "Production-grade code quality with modern development practices and senior oversight.",
    note: "Proven delivery track record",
  },
  {
    title: "Ship fast, modernize incrementally",
    body: "Working software in weeks, then rapid releases — without ripping out what already works.",
    note: "Faster than traditional development",
  },
  {
    title: "Business-first approach",
    body: "We speak outcomes, not tech jargon. Your goals, our execution.",
    note: "50+ products delivered",
  },
];

/** The three working principles (official home page). */
export const principles = [
  { title: "AI-enabled team", body: "Using the smartest tools to modernize and ship faster, without cutting corners on quality." },
  { title: "Human-crafted", body: "Senior engineers ensure quality, security, and real-world business context." },
  {
    title: "Globally trusted",
    body: "Products and platforms delivered across India, Dubai, Singapore, Europe, and USA.",
  },
];
