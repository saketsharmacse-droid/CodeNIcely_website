/**
 * Company content: founders, testimonials, clients, manifesto, Fx, FAQ.
 * Transcribed from the official site's /why-codenicely, home, /manifesto,
 * /founder-experience, /faq, /global-impact and /clients pages. Founder
 * names and titles also appear as lower thirds in the founders' video.
 */

export const founders = [
  {
    name: "Meghal Agrawal",
    role: "Founder & CEO",
    location: "Raipur, India",
    education: "B.Tech, Computer Science — NIT Raipur (2018)",
    bio: "Meghal is a product-first founder on a mission to help 1,000 companies become ₹1000 Cr businesses by 2030. A passionate builder and bootstrapped entrepreneur, he started CodeNicely straight out of college and scaled it into one of India’s most loved AI-first product studios. His focus on founder empathy, AI-led execution, and building with purpose defines CodeNicely’s DNA.",
    focus: ["Founder Experience (Fx)", "Product vision", "Business design", "AI-led innovation", "Global expansion"],
  },
  {
    name: "Ujjwal Agrawal",
    role: "Co-founder & CTO",
    location: "Also CTO, GimBooks",
    education: "B.Tech — IIT Dhanbad (2019) · Ex-Walmart · 2× Google Summer of Code",
    bio: "Ujjwal drives engineering excellence at CodeNicely and GimBooks. With experience at Walmart and two stints at Google Summer of Code, he blends deep technical leadership with startup execution speed — whether architecting scalable products or integrating AI into business systems.",
    focus: ["Engineering architecture", "AI/ML integrations", "Product scalability", "Tech leadership"],
  },
] as const;

export const foundersVideo = {
  src: "/media/founders-message.mp4",
  poster: "/media/founders-poster.webp",
  posterFallback: "/media/founders-poster.jpg",
  /** Measured from the file: 205.25 s, 1138 × 640, H.264 with an audio track. */
  duration: 205,
  width: 1138,
  height: 640,
  /** No captions or transcript have been supplied yet. Add a WebVTT file here. */
  captions: null as null | { src: string; srclang: string; label: string },
};

/**
 * Two short vertical reels in which Meghal Agrawal, Founder & CEO, talks about
 * CodeNicely, supplied with the site's media (media/Video-20520.mp4 and
 * media/Video-96533.mp4). The speaker is named by each reel's own on-screen
 * title. Each reel was produced by, and carries the mark of, a third party,
 * credited beside it. Measured from the files: 720 x 1280, with sound.
 * Captions are burned into the picture; no transcript has been supplied.
 */
export type FounderReel = { src: string; poster: string; duration: number; width: number; height: number; credit: string; label: string };

export const founderReels = {
  tieRaipur: {
    src: "/media/founder-reel-tie-raipur.mp4",
    poster: "/media/founder-reel-tie-raipur-poster.webp",
    duration: 64,
    width: 720,
    height: 1280,
    credit: "TiE Raipur",
    label: "Meghal Agrawal, Founder & CEO, talks about CodeNicely (a reel by TiE Raipur)",
  },
  businessGarh: {
    src: "/media/founder-reel-businessgarh.mp4",
    poster: "/media/founder-reel-businessgarh-poster.webp",
    duration: 75,
    width: 720,
    height: 1280,
    credit: "BusinessGarh",
    label: "Meghal Agrawal, Founder & CEO, talks about CodeNicely (a reel by BusinessGarh)",
  },
} satisfies Record<string, FounderReel>;

export const teamMoment = {
  src: "/media/team-moment.mp4",
  poster: "/media/team-moment-poster.webp",
  /** Measured: 2.33 s, 1280 × 720. Plays once, muted; it is never looped or stretched. */
  width: 1280,
  height: 720,
};

export const teamPhoto = {
  src: "/media/team-five-years.webp",
  width: 1360,
  height: 908,
  alt: "The CodeNicely team seated together on wooden steps, celebrating five years beneath gold balloons spelling CodeNicely.",
};

export type Testimonial = { quote: string; name: string; role: string; company: string; context?: string };

export const testimonials: Testimonial[] = [
  {
    quote:
      "We have been working with CodeNicely for the past year and it has been a very positive experience for us and our startup. They are timely, efficient, and use best practices in their development work. We are constantly impressed by their services and their dedication towards our projects. I appreciate their work and would recommend them to anyone.",
    name: "Yash Agrawal",
    role: "Founder",
    company: "GimBooks",
    context: "Bookkeeping & GST platform · partner since 2019",
  },
  {
    quote:
      "CodeNicely is one of those rare companies that creates genuine value for every stakeholder — customers, employees, vendors, partners, and the broader community. The curiosity and ability to adapt fast to new methods and technologies are skills the founding team possesses. These skills are a cornerstone for problem-solving success in the digital sector.",
    name: "Divya Pritwani",
    role: "Incubation Manager",
    company: "Mobile 10x, Raipur",
  },
  {
    quote:
      "Right from the first meeting, things were always kept clear and straightforward by the CodeNicely team. There was never any resistance regarding the types of modules I asked them to do, which was a major factor for me to go ahead with them. Since they always had a 'We will definitely do it' attitude and delivered within the timeline even if they were held up by something, I highly recommend CodeNicely for implementation of any startup’s software product needs.",
    name: "Abhishek Artwani",
    role: "Founder",
    company: "Racketlon",
  },
  {
    quote:
      "I would highly recommend Team CodeNicely’s services to any school PTA or other organization that needs help achieving its fundraising goals. The team at CodeNicely worked diligently to create a website that has all of the features we needed to run a successful online fundraiser.",
    name: "Linda Arnold",
    role: "Co-President, 2016–2018",
    company: "Creekside PTSA",
  },
];

/** Client names as shown on the official home page ("Trusted by"). Shown as type, not logos. */
export const clientNames = [
  "GimBooks",
  "Vahak",
  "HealthPotli",
  "KarroFin",
  "Community Management Associates",
  "BigMint",
  "Tirupati Structures",
  "The Dhobi App",
  "MedX",
  "Harlem Wizards",
  "Pygmalion",
  "LensWorks",
  "Furhour",
  "Creekside PTSA",
  "Racketlon",
  "Mind Power Education",
  "BodSquad",
  "Eblity",
  "Advice Bazaar",
  "Kārya",
  "Chikoo Kids",
  "Finavenue",
  "Touchstone",
  "Hira Group",
  "EarthMet",
  "Orrish Finance",
  "VNR Seeds",
];

/** Clients with what was built for each (official /clients and industry pages). */
export const clientWork = [
  {
    name: "Tirupati Structures",
    sector: "Steel distribution, India",
    built: "Their steel trading ERP, the Karya platform and their website.",
    url: "https://www.tirupati.one/",
  },
  { name: "BigMint", sector: "Steel and commodities market intelligence, India", built: "Internal tools, in an ongoing partnership.", url: "https://www.bigmint.co/" },
  { name: "Vahak", sector: "Road freight marketplace, India", built: "Product development services across their marketplace.", url: "https://www.vahak.in/", caseStudy: "/case-studies/vahak" },
  { name: "MedX", sector: "Medicine delivery, India", built: "The software running their delivery operations.", url: "https://themedx.in/" },
  { name: "The Dhobi App", sector: "Laundry pickup and delivery, India", built: "Their end-to-end platform, from booking to delivery.", url: "https://thedhobiapp.com/" },
  {
    name: "Community Management Associates",
    sector: "Community association management, US",
    built: "Internal tools for the teams running their communities.",
    url: "https://www.cmacommunities.com/",
  },
  { name: "GimBooks", sector: "Bookkeeping & GST, India", built: "Their accounting platform, from the ground up.", caseStudy: "/case-studies/gimbooks" },
  { name: "HealthPotli", sector: "E-pharmacy, India", built: "Their full-stack pharmacy platform.", caseStudy: "/case-studies/healthpotli" },
  { name: "KarroFin", sector: "Digital lending, India", built: "Their loan origination and management systems.", caseStudy: "/case-studies/cashpo" },
  { name: "SteelOS", sector: "Our own product, India", built: "Our steel trading and fabrication ERP, live at thesteelos.com.", url: "https://thesteelos.com" },
];

export const manifesto = {
  beliefs: [
    {
      title: "Ideas don’t wait for perfect conditions",
      body: "The best time to build was yesterday. The second best time is now. Great products aren’t born from endless planning — they emerge from bold action, rapid iteration, and the courage to ship before you feel ready.",
    },
    {
      title: "AI amplifies human brilliance",
      body: "We don’t believe AI replaces human creativity — it amplifies it. Every line of AI-generated code is reviewed by humans. Every design decision considers real user needs. Every strategy balances automation with empathy.",
    },
    {
      title: "Founders deserve technical co-founders",
      body: "Every founder deserves a technical co-founder who understands startup velocity, speaks human language, and cares about the outcome. That’s what we become for our clients — not just vendors, but true partners in the journey.",
    },
    {
      title: "Speed without sacrifice",
      body: "Fast doesn’t mean sloppy. We’ve proven you can build production-ready MVPs in 6 weeks without compromising quality, security, or scalability. The secret is smart architecture, proven patterns, and AI-assisted development.",
    },
    {
      title: "Bootstrapped and proud",
      body: "We’re proudly bootstrapped because we believe in sustainable growth over artificial scaling. This means we’re aligned with founders who build real businesses, not just pitch decks. Our success comes from client success, not investor theatrics.",
    },
  ],
  promise: [
    "We promise to treat your vision with the respect it deserves. To translate your ideas into products that users love. To move at the speed of opportunity, not bureaucracy. To be honest about what’s possible, passionate about what’s potential, and relentless about what’s practical.",
    "Most importantly, we promise to help you build not just a product, but a company that matters.",
  ],
  mission: "Help 1,000 teams build ₹1,000 crore companies",
  missionLine: "Powered by AI. Accelerated by human insight. Built for scale.",
};

export const fx = {
  pillars: [
    { title: "Outcome-first communication", body: "We eliminate noise. Founders get real progress, real numbers, real clarity. No fluff." },
    { title: "Momentum as a service", body: "Our execution rhythm is built to match the founder’s ambition. From MVPs to scale-up sprints." },
    { title: "Radical clarity", body: "Every decision, tradeoff, and plan is simplified for founders to act quickly and decisively." },
    { title: "Co-creation culture", body: "We don’t deliver projects to founders. We build with them. Side by side." },
  ],
  provides: [
    { title: "Progress", body: "Through structured execution" },
    { title: "Control", body: "Through radical clarity" },
    { title: "Support", body: "Through human + AI co-building" },
  ],
  juggles: [
    "Managing runway and finances",
    "Investor conversations and board meetings",
    "Hiring and team building",
    "Product-market fit experiments",
    "Wearing many hats at once",
  ],
  journey: [
    { when: "Week 1", title: "Understanding your vision and market", detail: "Founder onboarding call" },
    { when: "Week 2", title: "Smart scoping and milestone definition", detail: "Feature prioritization with AI" },
    { when: "Weeks 3–6", title: "AI-powered development with human oversight", detail: "Daily development with AI acceleration" },
    { when: "Week 7", title: "Go-live preparation and deployment", detail: "Final testing and QA" },
  ],
  support: [
    { title: "Dedicated founder success manager", body: "Your single point of contact who knows your project inside out." },
    { title: "Weekly Founder Circle", body: "Connect with other founders building with us — share challenges and wins." },
    { title: "Progress tracking", body: "A dashboard showing exactly what’s being built and what’s next." },
    { title: "Expert technical reviews", body: "Senior architects review all critical decisions before implementation." },
  ],
};

export const globalImpact = {
  goals: [
    { value: "1,000", label: "Products — our long-term goal", note: "The mission we are building towards, not a number we have reached" },
    { value: "1,000", label: "Founder stories", note: "The other half of the 1000×1000 mission" },
    { value: "5", label: "Countries served", note: "The US, Europe, the UAE, Singapore and India" },
  ],
  themes: [
    { title: "AI-first development", body: "Pioneering the future of product development with AI-human collaboration." },
    { title: "Democratized innovation", body: "Making world-class product development accessible to every founder." },
    { title: "Global startup ecosystem", body: "Building bridges between ideas and reality across borders." },
    { title: "Future of work", body: "Redefining how creative and technical work gets done." },
  ],
};

export type FaqGroup = { group: string; items: { q: string; a: string }[] };

export const faq: FaqGroup[] = [
  {
    group: "Getting started",
    items: [
      {
        q: "How quickly can you start my project?",
        a: "We can begin within 48 hours of finalising your project scope. We keep capacity free for urgent launches, and our scoping process is AI-accelerated so you get a clear plan and estimate quickly.",
      },
      {
        q: "Do I need technical knowledge to work with CodeNicely?",
        a: "Not at all. We specialize in working with non-technical founders. We translate your vision into technical reality while keeping communication simple and founder-friendly.",
      },
      {
        q: "What’s included in the 6-week MVP delivery?",
        a: "A fully functional product with core features, responsive design, user authentication, database setup, hosting, and deployment. You’ll receive source code, documentation, and 2 weeks of post-launch support.",
      },
    ],
  },
  {
    group: "Pricing & process",
    items: [
      {
        q: "How does milestone-based pricing work?",
        a: "Instead of hourly rates, we price by deliverables. You pay when we complete specific milestones: design approval, MVP completion, testing phase, and launch. This gives you predictable costs and clear progress markers.",
      },
      {
        q: "Can I make changes during development?",
        a: "Yes, within scope. Minor adjustments are included. Major feature changes are quoted separately through our change request process to maintain timeline and budget clarity.",
      },
      {
        q: "What if I’m not satisfied with the result?",
        a: "We offer unlimited revisions within the agreed scope until you’re satisfied. Our milestone-based approach ensures you approve each phase before we proceed.",
      },
    ],
  },
  {
    group: "Technology & AI",
    items: [
      {
        q: "How do you use AI in development?",
        a: "AI accelerates our code generation, testing, and optimization processes. However, all AI output is reviewed and refined by senior developers to ensure quality, security, and maintainability.",
      },
      {
        q: "Do you own the code or do I?",
        a: "You own 100% of the code and intellectual property. We provide full source code, documentation, and can transfer repositories to your accounts upon project completion.",
      },
      {
        q: "Which technologies do you work with?",
        a: "We specialize in modern web technologies: React, Node.js, Python, PostgreSQL, MongoDB, AWS, and mobile development with React Native. We choose the best tech stack for your specific needs.",
      },
    ],
  },
  {
    group: "Ongoing support",
    items: [
      {
        q: "What happens after launch?",
        a: "Every project includes 2 weeks of free post-launch support. After that, you can choose our SmartCare Lifecycle service for ongoing maintenance, updates, and feature additions.",
      },
      {
        q: "Can you help with scaling and new features?",
        a: "Absolutely. Many clients return for additional features, performance optimization, and scaling support. We maintain long-term relationships and understand your product’s evolution.",
      },
      {
        q: "Do you provide training for my team?",
        a: "Yes, we offer handover sessions to train your team on using and maintaining the product. We also provide comprehensive documentation and video tutorials.",
      },
    ],
  },
  {
    group: "For non-tech founders",
    items: [
      {
        q: "I have an idea but no technical specifications. Can you help?",
        a: "This is our specialty. We help founders turn an idea into a detailed technical specification through a structured, AI-accelerated discovery process, then build from there.",
      },
      {
        q: "How do I know if my idea is technically feasible?",
        a: "During our free strategy call, we assess technical feasibility and suggest alternative approaches if needed. We’ve seen most challenges before and can guide you toward viable solutions.",
      },
      {
        q: "Will you sign an NDA?",
        a: "Yes, we sign NDAs before any detailed discussions. We understand the sensitivity of startup ideas and maintain strict confidentiality.",
      },
    ],
  },
];

export const enterprise = {
  challenges: [
    {
      problem: "Internal teams overloaded",
      detail: "Your dev teams are focused on BAU operations and can’t handle new innovative projects.",
      answer: "Dedicated external pods that work seamlessly with your internal teams.",
    },
    {
      problem: "Slow IT vendors",
      detail: "Traditional vendors take months for simple changes and lack startup agility.",
      answer: "Startup speed with enterprise rigor — deliver in weeks, not months.",
    },
    {
      problem: "Legacy system burden",
      detail: "Outdated systems with poor UX holding back productivity and innovation.",
      answer: "Modern UI/UX with seamless migration from legacy systems.",
    },
    {
      problem: "Innovation without overhead",
      detail: "Need to experiment and build new products without expanding headcount.",
      answer: "Flexible engagement models that scale with your innovation needs.",
    },
  ],
  solutions: [
    { title: "Internal tools", body: "Dashboards, CRMs, and workflow automation with AI capabilities.", example: "Admin dashboards" },
    { title: "Enterprise applications", body: "Full-scale web and mobile applications with modern architecture.", example: "Customer portals" },
    { title: "System modernization", body: "Legacy system upgrades with cloud migration.", example: "UI/UX redesign" },
    { title: "Data solutions", body: "Business analytics with machine learning insights.", example: "BI dashboards" },
  ],
  ai: [
    "Automate complex business processes with intelligent decision-making",
    "Machine learning models for business forecasting and insights",
    "AI-powered document analysis and automated data extraction",
    "AI chatbots and intelligent routing for enhanced customer experience",
  ],
  work: [
    {
      client: "CMA Communities (US)",
      sector: "Property management",
      duration: "8+ months partnership",
      summary: "Built a comprehensive suite of web-based tools with modern UI/UX and seamless integrations.",
      highlight: "Automated bonus calculation system",
    },
    {
      client: "Steel trading enterprise",
      sector: "Manufacturing & trading",
      duration: "12 months development",
      summary: "Developed modular ERP extensions with a modern web interface and real-time data synchronization.",
      highlight: "Custom trading module integration",
    },
  ],
};

/**
 * Client logos exactly as the official site serves them
 * (codenicelystudio.com/client-logos/). All 22 were checked against the live
 * site on 23 Dec 2026: every file still returns 200 and is byte-identical to
 * the copy in /public/clients (rasters downscaled to at most 440 px).
 * Vahak's only published mark is a favicon, so it is set as a name instead.
 */
export const clientLogos: { name: string; src: string; w: number; h: number; dark?: boolean }[] = [
  { name: "GimBooks", src: "/clients/gimbooks.svg", w: 186, h: 42 },
  { name: "HealthPotli", src: "/clients/healthpotli.png", w: 393, h: 71 },
  { name: "KarroFin", src: "/clients/karrofin.svg", w: 513, h: 513 },
  { name: "Community Management Associates", src: "/clients/cma.jpg", w: 440, h: 440 },
  { name: "BigMint", src: "/clients/bigmint-white.png", w: 406, h: 76, dark: true },
  { name: "Tirupati Structures", src: "/clients/tirupati-structures.png", w: 440, h: 263 },
  { name: "The Dhobi App", src: "/clients/dhobi-app.png", w: 440, h: 440 },
  { name: "Harlem Wizards", src: "/clients/harlem-wizards.png", w: 440, h: 354 },
  { name: "Pygmalion", src: "/clients/pygmalion.png", w: 440, h: 439 },
  { name: "LensWorks", src: "/clients/lensworks.png", w: 192, h: 192 },
  { name: "Furhour", src: "/clients/furhour.svg", w: 105, h: 23 },
  { name: "Mind Power Education", src: "/clients/mindpower.png", w: 440, h: 139 },
  { name: "BodSquad", src: "/clients/bodsquad.svg", w: 222, h: 38 },
  { name: "Eblity", src: "/clients/eblity.png", w: 440, h: 287 },
  { name: "Kārya", src: "/clients/karya.png", w: 440, h: 133 },
  { name: "Chikoo Kids", src: "/clients/chikookids.png", w: 440, h: 293 },
  { name: "Finavenue", src: "/clients/finavenue.svg", w: 256, h: 256 },
  { name: "Touchstone", src: "/clients/touchstone.png", w: 440, h: 84 },
  { name: "Hira Group", src: "/clients/hira-group.png", w: 181, h: 74 },
  { name: "EarthMet", src: "/clients/earthmet.png", w: 180, h: 180 },
  { name: "Orrish Finance", src: "/clients/orrish-finance.png", w: 440, h: 121 },
  { name: "VNR Seeds", src: "/clients/vnr-seeds.png", w: 376, h: 141 },
];

/** Clients outside India, as the official site describes them. */
export const internationalClients = [
  { name: "Community Management Associates", place: "United States", what: "Internal tools for community association management across six US states" },
  { name: "Harlem Wizards", place: "United States", what: "The WizFit Challenge platform" },
  { name: "Creekside PTSA", place: "United States", what: "Their online fundraising website" },
  { name: "Pygmalion", place: "Ireland", what: "An inventory system for club operations" },
  { name: "Furhour", place: "United Arab Emirates", what: "A pet services platform" },
  { name: "Eblity", place: "Singapore", what: "Technology partner for edtech serving children with learning needs" },
] as const;
