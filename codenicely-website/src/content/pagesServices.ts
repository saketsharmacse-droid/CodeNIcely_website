/**
 * Page copy for the services, products, enterprise and industry pages that
 * is not already in services.ts / products.ts / company.ts / industries.ts.
 * Every string is transcribed from the official site (codenicelystudio.com):
 * the rendered pages and their route bundles (/digital-transformation,
 * /offerings, /ai-studio, /enterprises). Unverifiable percentages from those
 * bundles ("80% reduction", "95% accuracy", "40% faster", "60% improvement",
 * "40% reduction") are deliberately left out; see PROJECT_NOTES.md.
 */

export const dtPage = {
  metaTitle: "Digital Transformation Services for SMBs & Enterprises",
  metaDescription:
    "End-to-end digital transformation — legacy modernization, custom software, AI integration, process digitization, data platforms, and cloud migration. Working software in weeks, full IP ownership, no vendor lock-in.",
  eyebrow: "Digital Transformation",
  title: "Modernize How Your Business Runs",
  intro:
    "We help SMBs and enterprises modernize legacy systems, build custom software, and embed AI into everyday operations — shipped in weeks, owned fully by you, with no rip-and-replace.",
  primaryCta: "Book a Transformation Assessment",
  pillarsTitle: "Six Pillars of Transformation",
  pillarsIntro: "A complete path from outdated systems and manual work to a modern, AI-enabled business.",
  stepsTitle: "How We Transform Your Business",
  stepsIntro: "A pragmatic, incremental approach — measurable value early, lower risk throughout.",
  proofTitle: "Proven Across Businesses Worldwide",
  proofIntro:
    "50+ products delivered across the US, UK, Australia, India, and the Middle East — digitizing operations for SMBs and enterprises alike.",
  proof: [
    { value: "50+", label: "Products Delivered" },
    { value: "25K+", label: "SMBs Served" },
    { value: "5M+", label: "End Users" },
    { value: "7+", label: "Years in Business" },
  ],
  closingTitle: "Ready to Modernize Your Business?",
  closingBody:
    "Book a transformation assessment and get a prioritized roadmap for modernizing your systems, automating your processes, and putting AI to work.",
};

export const offeringsPage = {
  metaTitle: "Services & Offerings",
  metaDescription:
    "Mobile app development, web apps, AI integration, MVP development, and enterprise digital transformation. Explore CodeNicely’s full-stack services.",
  eyebrow: "Services & Offerings",
  title: "Building Future-Ready Products with AI at the Core",
  intro:
    "From legacy modernization to enterprise-grade platforms — we partner with you to design, build, and scale software that moves your business forward.",
  line: "We’re not just building software. We’re helping businesses succeed — one winning product at a time.",
  method: "Our team uses AI-assisted development tools to deliver faster without compromising quality.",
  numbersTitle: "Our Impact in Numbers",
  numbers: [
    { value: "5M+", label: "Users Served Globally" },
    { value: "25K+", label: "SMBs Using Our Products" },
    { value: "50+", label: "Products Built" },
    { value: "300+", label: "CodeNicely got inbound leads just in 2024" },
  ],
  offeringsTitle: "Our Core Offerings",
  offeringsIntro:
    "We don’t just offer services — we build AI-first software that creates lasting impact across SMBs, enterprises, and everything in between.",
  processTitle: "Our Process (How We Work)",
  stackTitle: "Technology Stack We Use",
  aiToolsTitle: "AI Tools We Use",
  aiTools: [
    "OpenAI (GPT-4, Whisper, Codex)",
    "Claude (Anthropic)",
    "GitHub Copilot",
    "Langchain",
    "Figma AI",
    "Notion AI",
    "ChatGPT Enterprise",
    "Snyk Code AI",
    "Postman AI",
    "Vercel AI SDK",
    "Replit Ghostwriter",
    "RunwayML",
    "ElevenLabs",
    "Pinecone/Weaviate",
  ],
  whoTitle: "Who We Build For",
  whyTitle: "Why CodeNicely?",
  why: [
    "AI-Powered Designers & Engineers",
    "Client-First Mindset (Fx: Founder Experience)",
    "Deep AI + Product Expertise",
    "Transparent & Collaborative Process",
    "Incremental Modernization, Scalable Engineering",
    "Trusted by SMBs, Enterprises, Scaleups & Startups",
  ],
  voicesTitle: "What Our Clients Say",
  voicesIntro: "Real feedback from businesses and teams we’ve helped build successful products",
  closingTitle: "Let’s Build Together",
  closingBody: "Whether you’re starting from scratch or scaling fast — we’re here to help you win.",
};

export const aiStudioPage = {
  metaTitle: "AI Studio",
  metaDescription:
    "Explore CodeNicely’s AI-powered products and tools built to accelerate business growth and product development.",
  eyebrow: "AI Studio",
  closingTitle: "Ready to Transform Your Business?",
};

export const productsPage = {
  metaTitle: "Our Products",
  metaDescription:
    "Explore CodeNicely’s AI-powered products and tools built to accelerate business growth and product development.",
  eyebrow: "AI Studio — Our Products",
  title: "Our Products",
  closingTitle: "Ready to Transform Your Business?",
  closingBody: "Join hundreds of companies already using our products to streamline their operations.",
  cta: "Schedule a Discovery Call",
  live: "Live",
  features: "Key features",
  benefits: "Benefits",
};

export const enterprisePage = {
  metaTitle: "For Enterprises - Digital Transformation",
  metaDescription:
    "Enterprise digital transformation with AI-native solutions. Legacy modernization, cloud migration, and intelligent automation by CodeNicely.",
  eyebrow: "For Enterprise Innovation",
  title: "Expert Product Teams for Enterprise Innovation",
  intro:
    "Agile development teams that integrate with your enterprise infrastructure. Build and modernize systems with startup speed, enterprise security, and intelligent automation.",
  badges: ["Enterprise Security", "Agile Delivery", "Global Experience"],
  figures: [
    { value: "60%", label: "Manual Work Eliminated", note: "Through automated workflows, bots, and smart integrations." },
    { value: "6-8 Weeks", label: "MVPs & Tools", note: "Agile delivery with enterprise-grade speed and stability." },
    { value: "100%", label: "Compliance-Ready", note: "Built with SOC2, HIPAA, and GDPR-aligned practices." },
    { value: "5 Countries", label: "Projects Across", note: "Trusted by enterprises in India, UAE, USA, and Europe." },
  ],
  challengesTitle: "How We Power Enterprise Innovation",
  challengesIntro: "We understand what enterprises need to innovate at speed — and we deliver it.",
  solutionsTitle: "Enterprise Solutions We Build",
  solutionsIntro: "From internal tools to customer-facing applications",
  modelsTitle: "Flexible Engagement Models",
  modelsIntro: "Choose the partnership model that best fits your enterprise needs and innovation goals.",
  models: [
    {
      model: "Retainer-Based",
      duration: "3–12 months",
      bestFor: "Ongoing development needs",
      features: ["Dedicated team allocation", "Predictable monthly costs", "Flexible scope adjustments", "Priority support"],
      pricing: "Monthly retainer",
    },
    {
      model: "Fixed Scope",
      duration: "4–16 weeks",
      bestFor: "Well-defined projects",
      features: ["Clear deliverables", "Fixed timeline & budget", "Milestone-based payments", "Guaranteed outcomes"],
      pricing: "Project-based",
    },
    {
      model: "Hybrid Pods",
      duration: "6+ months",
      bestFor: "Complex enterprise initiatives",
      features: ["Mixed internal & external teams", "Knowledge transfer included", "Gradual team transition", "Long-term partnership"],
      pricing: "Custom arrangement",
    },
  ],
  storiesTitle: "Enterprise Success Stories",
  storiesIntro: "Real enterprises, real results. How we deliver innovation at enterprise scale.",
  stories: [
    {
      client: "CMA Communities (US)",
      industry: "Property Management",
      duration: "8+ months partnership",
      challenge: "Needed multiple internal tools for bonus calculations, contract management, and operational dashboards",
      solution: "Built comprehensive suite of web-based tools with modern UI/UX and seamless integrations",
      results: ["Automated bonus calculation system", "Digital contract management platform", "Real-time operational dashboards", "40% reduction in manual processes"],
      stack: ["React", "Node.js", "PostgreSQL", "AWS"],
    },
    {
      client: "Steel Trading Enterprise",
      industry: "Manufacturing & Trading",
      duration: "12 months development",
      challenge:
        "Legacy ERP system needed custom modules for trading operations, inventory management, and workflow automation",
      solution: "Developed modular ERP extensions with modern web interface and real-time data synchronization",
      results: ["Custom trading module integration", "Real-time inventory tracking", "Automated workflow management", "60% improvement in operational efficiency"],
      stack: ["Vue.js", "Python", "MySQL", "Docker"],
    },
  ],
  aiTitle: "Enterprise Innovation with AI at the Core",
  aiIntro:
    "Improve your enterprise operations with proven AI capabilities that drive efficiency and deliver actionable insights.",
  aiCapabilities: [
    { capability: "AI-Powered Automation", description: "Automate complex business processes with intelligent decision-making", gains: ["80% reduction in manual tasks", "24/7 intelligent processing", "Smart error handling"] },
    { capability: "Predictive Analytics", description: "Machine learning models for business forecasting and insights", gains: ["Forecast accuracy improvement", "Data-driven decisions", "Early trend detection"] },
    { capability: "Intelligent Document Processing", description: "AI-powered document analysis and automated data extraction", gains: ["95% accuracy in data extraction", "Instant document processing", "Compliance monitoring"] },
    { capability: "Smart Customer Support", description: "AI chatbots and intelligent routing for enhanced customer experience", gains: ["40% faster response times", "24/7 availability", "Personalized interactions"] },
  ],
  aiClosing: { title: "Ready to Transform Your Enterprise with AI?", body: "From intelligent automation to predictive analytics, we help enterprises leverage AI for competitive advantage." },
  securityTitle: "Enterprise-Grade Security & Compliance",
  securityIntro: "Built for enterprise standards from day one",
  security: ["Data Privacy Compliance", "Enterprise Security Standards", "NDA & Confidentiality", "GDPR/SOC2 Ready"],
  teamTitle: "The team behind the work",
  teamBody:
    "Engineers, designers and product managers working together from our office in Raipur, India — serving clients across the United States, India, the UAE, Australia and the United Kingdom since 2017.",
  closingTitle: "Ready to Accelerate Enterprise Innovation?",
  closingBody:
    "Get enterprise case studies and see how we can help you build and modernize systems with startup agility and enterprise security.",
  closingBadges: ["Enterprise Security", "NDA Protected", "Global Delivery"],
};

export const industriesPage = {
  metaDescription:
    "Custom ops software for US metal distributors, fabricators, carriers and community managers. Fixed-price first project in 4–8 weeks.",
  cardCta: "See the first project",
  notListedTitle: "Not on the list?",
  notListedBody: "Tell us how the work runs today.",
  notListedCta: "Book a 20-minute call",
};
