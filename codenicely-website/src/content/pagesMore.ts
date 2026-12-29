/**
 * Pages that used to send visitors to the old site, rebuilt here. Copy is
 * transcribed from the live pages (/careers, /startups, /scaleups, /smb,
 * /non-tech-founders, /what-its-like, /founder-circle, /resources, /podcast
 * and the four location pages), read from the site's own published bundle.
 *
 * The official pages are the source of truth (owner's rule, 29 Dec 2026): their
 * claims and figures stand here as published. Where a page asks for examples of
 * our work, each page names different clients (content/clients.ts).
 * Roles are listed as the careers page lists them; whether each is still open
 * is for the company to confirm.
 */

export type Role = {
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  description: string;
  skills: string[];
};

export const careers = {
  email: "careers@codenicelystudio.com",
  generalSubject: "General Application - Resume Submission",
  title: "Build the Future of Startup Technology",
  intro:
    "Join a global team of builders who are reshaping how founders bring ideas to life. Work with AI, impact startups, shape the future.",
  why: {
    title: "Why Join CodeNicely?",
    intro: "More than just a job — it’s a mission.",
    perks: [
      { title: "Modern Office Space", body: "Work from our office in Shankar Nagar, Raipur, Chhattisgarh." },
      { title: "AI-First Learning", body: "Work with modern AI tools and shape the future of development." },
      { title: "Founder Exposure", body: "Work directly with startup founders and understand real business challenges." },
      { title: "Modern Tech Stack", body: "Use the latest technologies and tools to build world-class products." },
    ],
  },
  values: {
    title: "Our Values",
    intro: "What drives us every day.",
    items: [
      { title: "Founder-First Mindset", body: "We think like founders, not just developers. Every decision considers the startup journey." },
      { title: "AI + Human Excellence", body: "We leverage AI to amplify human creativity, not replace it. The best results come from both." },
      { title: "Ship Fast, Learn Faster", body: "We believe in rapid iteration, quick feedback cycles, and continuous improvement." },
      { title: "Global Impact", body: "Our work helps founders across continents turn ideas into funded companies." },
    ],
  },
  life: {
    title: "Life at CodeNicely",
    body: "Office-based team located in Raipur, Chhattisgarh. We believe great work happens when talented people collaborate together in person.",
    intro: "Meet our amazing team building the future.",
    building: {
      title: "We’re Building Something Special",
      body: "Our diverse team of builders, designers, and innovators comes together in our Raipur office to create AI-powered solutions that empower founders. We believe in close collaboration, continuous learning, and making a real impact on the startup ecosystem.",
      points: [
        "Collaborative team based in Raipur, Chhattisgarh",
        "Cutting-edge tech stack and AI tools",
        "Continuous learning and growth opportunities",
        "Direct impact on global startup ecosystem",
      ],
    },
    culture: {
      title: "Culture & Celebrations",
      intro: "We celebrate diversity, achievements, and special moments together.",
      items: [
        { title: "Women’s Day Celebration", body: "Honoring our amazing women." },
        { title: "Team Collaboration", body: "Working together on solutions." },
        { title: "Innovation Sessions", body: "Brainstorming the next big idea." },
        { title: "Collaborative Spirit", body: "We believe in the power of teamwork and celebrate every milestone together." },
        { title: "Innovation Focus", body: "Constant learning and pushing boundaries to create breakthrough solutions." },
        { title: "Global Impact", body: "Making a difference for founders and startups around the world." },
      ],
    },
    numbers: [
      { value: "60+", label: "Team Members" },
      { value: "1", label: "Office Location" },
      { value: "50+", label: "Products Built" },
    ],
    visit: { title: "Visit Our Office", body: "Come meet our team in person and see where the magic happens." },
  },
  roles: {
    title: "Open Roles",
    intro: "Join our team in Raipur, Chhattisgarh.",
    note: "As listed on CodeNicely’s careers page. Write to us to check that a role is still open.",
    items: [
      {
        title: "Senior Full-Stack Developer",
        department: "Engineering",
        location: "Raipur, Chhattisgarh",
        type: "Full-time",
        experience: "3–5 years",
        description: "Lead development of products using React, Node.js, and Python. Work directly with founders on challenging projects.",
        skills: ["React", "Node.js", "Python", "PostgreSQL", "AI/ML"],
      },
      {
        title: "AI Product Designer",
        department: "Design",
        location: "Raipur, Chhattisgarh",
        type: "Full-time",
        experience: "2–4 years",
        description: "Design intuitive interfaces for AI-powered tools. Shape the future of how founders interact with technology.",
        skills: ["Figma", "Design Systems", "AI/UX", "Prototyping"],
      },
      {
        title: "Startup Success Manager",
        department: "Client Success",
        location: "Raipur, Chhattisgarh",
        type: "Full-time",
        experience: "1–3 years",
        description: "Guide founders through their product journey. Be the bridge between vision and execution.",
        skills: ["Client Management", "Startup Knowledge", "Communication"],
      },
      {
        title: "AI Engineer",
        department: "AI Research",
        location: "Raipur, Chhattisgarh",
        type: "Full-time",
        experience: "2–5 years",
        description: "Build and improve our AI tools that power project scoping, development, and testing processes.",
        skills: ["Python", "TensorFlow", "LLMs", "ML Ops"],
      },
      {
        title: "Project Manager",
        department: "Operations",
        location: "Raipur, Chhattisgarh",
        type: "Full-time",
        experience: "2+ years",
        description:
          "Own end-to-end delivery of client projects — from kickoff to launch. Coordinate across engineering, design, and client teams to keep timelines on track, surface blockers early, and ensure every product ships with quality. You will be the single point of contact for founders during their build journey.",
        skills: ["Agile/Scrum", "JIRA", "Stakeholder Management", "Risk Management", "Communication", "Product Thinking"],
      },
    ] satisfies Role[],
  },
  resume: {
    title: "Don’t See Your Role?",
    body: "We’re always looking for exceptional talent. If you’re passionate about AI, startups, and building the future, we’d love to hear from you.",
    action: "Send Us Your Resume",
  },
};

/* ------------------------------------------------------------------------ */

export type Phase = { name: string; when: string; body: string; items: string[]; feel?: string; tags?: string[] };
/** `facts`: how this page itself tells the client's story; `time` stands beside the name. */
export type AudienceProof = { slug: string; time?: string; facts?: { t: string; d: string | string[] }[]; quote?: { text: string; name: string; role: string } };
export type Figure = { value: string; label: string; note?: string };

export type Audience = {
  path: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  title: [string, string];
  intro: string;
  aside?: string;
  /** Said before and after the title on the official page. */
  lead?: string;
  strap?: string;
  badges?: string[];
  figures?: Figure[];
  primary: string;
  sections: (
    | { kind: "phases"; title: string; intro?: string; phases: Phase[] }
    | { kind: "pairs"; title: string; intro?: string; items: { title: string; body: string; answer?: string }[] }
    | { kind: "groups"; title: string; intro?: string; groups: { title: string; body?: string; items: string[] }[] }
    | { kind: "proof"; title: string; intro?: string; items: AudienceProof[] }
    | { kind: "results"; title: string; intro?: string; items: Figure[] }
    | { kind: "faq"; title: string; items: { q: string; a: string }[] }
    | { kind: "note"; title: string; intro?: string; heading: string; body: string }
  )[];
  closing: { title: string; body?: string; badges?: string[] };
};

/** The official /startups page introduces the founders in these words. */
export const startupFounders = {
  title: "Built by founders, for founders",
  body: "Meghal and Ujjwal started CodeNicely in 2017, straight out of college and bootstrapped — the same position many of the founders we work with are in. Since then the team has helped launch 50+ products, including GimBooks (Y Combinator-backed) and Vahak.",
};

export const audiences: Record<"startups" | "scaleups" | "smb" | "nonTech", Audience> = {
  startups: {
    path: "/startups",
    metaTitle: "For Startups: MVP Development in 4–6 Weeks",
    metaDescription:
      "Launch your startup MVP in 4–6 weeks with milestone-based pricing. CodeNicely specializes in rapid product development for early-stage founders.",
    kicker: "For Startups",
    title: ["Turn Your Idea Into a", "Revenue-Ready Product"],
    intro: "We’re your technical partners — helping you build, launch, and grow your MVP in just weeks, not months.",
    aside: "Bootstrapped? Perfect. So were the best companies in the world.",
    lead: "Built for Founders Who Don’t Wait for Funding to Start",
    strap: "(Even Without a Tech Co-Founder)",
    badges: ["Build lean.", "Launch smart.", "Grow without chasing VCs."],
    figures: [
      { value: "50+", label: "MVPs Launched", note: "Startups across India, US, and beyond" },
      { value: "6 weeks", label: "Avg. Build Time", note: "From idea to launch-ready product" },
      { value: "Zero to Paying", label: "Users Success", note: "GimBooks, KarroFin & AdviceBazaar grew without funding" },
    ],
    primary: "Book Your Discovery Call",
    sections: [
      {
        kind: "phases",
        title: "Our 4-Step MVP Process",
        intro: "From market validation to deployment, we apply modern tools at every step for faster, smarter product development.",
        phases: [
          { name: "Discovery", when: "Week 1", body: "Market analysis, competitor intelligence, and data-backed validation.", items: ["Market insights", "User personas", "Feature prioritization", "Technical roadmap"] },
          { name: "Design", when: "Week 2", body: "UI/UX design informed by user behavior analysis.", items: ["Wireframes", "UI mockups", "User journeys", "Design system"] },
          { name: "Development", when: "Weeks 3–6", body: "Modern development with automated testing and performance optimization.", items: ["Production-ready MVP", "Automated testing", "Performance optimization", "Documentation"] },
          { name: "Launch", when: "Week 7", body: "Launch strategy with analytics and automated monitoring.", items: ["Deployment", "Analytics setup", "Launch strategy", "Ongoing support"] },
        ],
      },
      {
        kind: "groups",
        title: "What We Build for Startups",
        intro: "From simple MVPs to complex platforms, we’ve got you covered.",
        groups: [
          { title: "Mobile Apps", items: ["Native iOS & Android apps"] },
          { title: "Web Platforms", items: ["Responsive web applications"] },
          { title: "Marketplaces", items: ["Two-sided platform solutions"] },
          { title: "SaaS Products", items: ["Subscription-based platforms"] },
          { title: "E-commerce", items: ["Online stores & payment systems"] },
          { title: "Dashboards", items: ["Analytics & admin panels"] },
          { title: "AI Agents/ChatBots", items: ["Intelligent conversational interfaces"] },
          { title: "AI Powered ERPs", items: ["Enterprise resource planning"] },
          { title: "Business AI Automation", items: ["Workflow automation tools"] },
        ],
      },
      {
        kind: "proof",
        title: "Startup Success Stories",
        intro: "Real founders, real results. See how we helped turn ideas into funded companies.",
        items: [
          { slug: "vahak", time: "MVP in 8 weeks", facts: [{ t: "Challenge", d: "First-time founder needed to build a transportation marketplace from scratch" }, { t: "Our Solution", d: "Built MVP connecting transporters with cargo owners" }, { t: "Results Achieved", d: ["50K+ transporters onboarded", "$15M+ VC funding raised", "Expanded to 100+ cities"] }], quote: { text: "CodeNicely understood our vision and built exactly what we needed to validate our market.", name: "Karan Shaha", role: "Vahak" } },
          { slug: "gimbooks", time: "5+ year partnership", facts: [{ t: "Challenge", d: "Solo founder wanted to digitize bookkeeping for Indian SMBs" }, { t: "Our Solution", d: "Built mobile-first GST invoicing and accounting platform" }, { t: "Results Achieved", d: ["5M+ app downloads", "YC-backed startup", "Multi-million dollar acquisition offer"] }], quote: { text: "They became our technical co-founders and helped us scale from idea to Y Combinator.", name: "Yash Agrawal", role: "GimBooks" } },
        ],
      },
    ],
    closing: { title: "Ready to Build Your Revenue-Ready Product?", body: "Join 50+ founders who’ve successfully launched their MVPs with us. Book your discovery call and let’s turn your idea into reality — no funding required.", badges: ["No Hidden Costs", "Dedicated Team", "3-6 Months Support"] },
  },
  scaleups: {
    path: "/scaleups",
    metaTitle: "For Scaleups: Scale Your Technology",
    metaDescription:
      "Scale your product with confidence. CodeNicely helps growing companies optimize architecture, add AI capabilities, and handle millions of users.",
    kicker: "For Fast-Growing Startups",
    title: ["Scale Your Startup With", "Battle-Tested Engineering"],
    intro:
      "From MVP to millions of users. We help funded startups build scalable, resilient tech that grows with your business without breaking.",
    badges: ["1M+ Orders Scaled", "99.9% Uptime", "Dedicated Pods"],
    figures: [
      { value: "75%", label: "Performance Boost" },
      { value: "20x", label: "User Capacity" },
      { value: "99.9%", label: "Uptime" },
      { value: "1M+", label: "Orders Scaled" },
    ],
    primary: "Schedule a Discovery Call",
    sections: [
      {
        kind: "pairs",
        title: "Where We Strengthen Your Product as You Scale",
        intro: "Growing fast brings new technical demands. Here’s where we make your product faster, sturdier, and ready for the next 10x.",
        items: [
          { title: "High-Performance Under Load", body: "Fast, responsive experiences that hold up under peak traffic and heavy usage.", answer: "Performance optimization, database tuning, caching strategies" },
          { title: "Clean, Maintainable Code", body: "An MVP codebase evolved into a well-structured platform that’s easy to extend.", answer: "Code refactoring, modular architecture, scalable design patterns" },
          { title: "Resilient Infrastructure", body: "Smooth, automated releases and elastic capacity that scales with demand.", answer: "DevOps automation, CI/CD pipelines, cloud-native architecture" },
          { title: "Aligned, High-Velocity Teams", body: "Smooth coordination across growing development teams with clear ownership.", answer: "Dedicated pods, clear processes, project management systems" },
        ],
      },
      {
        kind: "results",
        title: "Results with CodeNicely",
        intro: "Real performance benchmarks from our scaling projects",
        items: [
          { value: "0.8s", label: "Page Load Time", note: "75% faster" },
          { value: "120ms", label: "Server Response", note: "86% faster" },
          { value: "10,000", label: "Concurrent Users", note: "20x capacity" },
          { value: "99.9%", label: "Uptime", note: "Always-on reliability" },
        ],
      },
      {
        kind: "groups",
        title: "Our Product Engineering Pods",
        intro: "Dedicated teams that work like your in-house engineering team, but with startup speed and efficiency.",
        groups: [
          { title: "Frontend Pod", body: "User experience optimization and responsive design.", items: ["React/Vue/Angular", "Mobile Development", "UI/UX Implementation"] },
          { title: "Backend Pod", body: "Scalable architecture and performance optimization.", items: ["Node.js/Python/Java", "API Development", "Database Design"] },
          { title: "DevOps Pod", body: "Infrastructure automation and deployment.", items: ["AWS/Azure/GCP", "Docker/Kubernetes", "CI/CD Pipelines"] },
          { title: "QA Pod", body: "Quality assurance and reliability.", items: ["Automated Testing", "Performance Testing", "Security Audits"] },
        ],
      },
      {
        kind: "proof",
        title: "Scaling Success Stories",
        intro: "How we helped fast-growing startups scale with confidence.",
        items: [
          { slug: "healthpotli", time: "6 months scaling", facts: [{ t: "Scaling Challenge", d: "Scaling from 1K to 1M+ orders" }, { t: "Our Solution", d: "Built scalable microservices architecture with automated inventory management" }, { t: "Tech Stack", d: "React Native / Node.js / MongoDB / AWS" }, { t: "Scaling Results", d: ["1M+ orders processed seamlessly", "50K+ active customers", "99.9% uptime during peak seasons", "Expanded to 10+ cities"] }] },
          { slug: "gimbooks", time: "5+ year evolution", facts: [{ t: "Scaling Challenge", d: "Supporting 5M+ app downloads" }, { t: "Our Solution", d: "Evolved from simple invoicing to full SaaS suite with real-time synchronization" }, { t: "Tech Stack", d: "Django / VueJS / PostgreSQL / Redis" }, { t: "Scaling Results", d: ["5M+ app downloads", "25K+ MSMEs onboarded", "Real-time GST compliance", "Y Combinator acceptance"] }] },
          { slug: "cashpo", time: "3.5+ years partnership", facts: [{ t: "Scaling Challenge", d: "Building secure digital lending platform with 100% paperless loan processing" }, { t: "Our Solution", d: "Developed comprehensive Loan Origination System (LOS) and Loan Management System (LMS)" }, { t: "Tech Stack", d: "Android / Django / PostgreSQL / Razorpay" }, { t: "Scaling Results", d: ["2.5L+ users onboarded", "3K+ loans disbursed", "100% paperless flow", "Financial-grade security"] }] },
        ],
      },
    ],
    closing: { title: "Ready to Scale With Confidence?", body: "Get a free technical audit and see how we can help you scale from thousands to millions of users with strong performance and reliability.", badges: ["Enterprise Security", "Dedicated Pods", "Proven Scaling Record"] },
  },
  smb: {
    path: "/smb",
    metaTitle: "Software & Digital Transformation for SMBs",
    metaDescription:
      "Help your small or mid-sized business go digital — custom operations software, automation, AI, and modern apps that replace spreadsheets and disconnected tools. Affordable, phased delivery with full IP ownership.",
    kicker: "For Small & Medium Businesses",
    title: ["Take Your Business", "Digital"],
    intro:
      "Replace spreadsheets and disconnected tools with custom software, automation, and AI built around how your business actually works — delivered affordably, in phases, and owned by you.",
    primary: "Book a Free Consultation",
    sections: [
      {
        kind: "pairs",
        title: "What Great Looks Like for Your Business",
        intro: "The everyday experience of a growing business that runs on modern software.",
        items: [
          { title: "Operations in One System", body: "Picture your core operations running in one reliable system instead of scattered spreadsheets, email threads, and WhatsApp — accurate and built to scale.", answer: "Custom software that digitizes your core workflows end to end." },
          { title: "Tools That Work Together", body: "Imagine every app sharing the same data — one source of truth, no double entry, and a clear view across your whole business.", answer: "Integrated systems with your data unified in one place." },
          { title: "Time Back for Your Team", body: "Picture the hours your team wins back each week when routine tasks run automatically — capacity you can redirect to growth.", answer: "Workflow automation and AI that hand time back to your team." },
          { title: "Software Built Around You", body: "Imagine software that fits exactly how you work, grows with you, and stays yours — no forced workflows, no climbing per-seat costs.", answer: "Software built around your business — that you own outright." },
        ],
      },
      {
        kind: "groups",
        title: "What We Build for SMBs",
        intro: "From back-office operations to customer-facing apps.",
        groups: [
          { title: "Operations Software", body: "Digitize the workflows that run your business day to day.", items: ["Inventory & orders", "Scheduling & dispatch", "Billing & invoicing", "Admin dashboards"] },
          { title: "Customer-Facing Apps", body: "Web and mobile apps that make it easier for customers to buy and stay.", items: ["Customer portals", "Booking & ordering", "Mobile apps", "Self-service tools"] },
          { title: "Automation & AI", body: "Put repetitive work and routine decisions on autopilot.", items: ["Workflow automation", "AI assistants", "Document processing", "Smart notifications"] },
          { title: "Reporting & Insight", body: "See what’s actually happening across your business in real time.", items: ["Live dashboards", "Sales & ops reports", "Data unification", "Forecasting"] },
        ],
      },
      {
        kind: "pairs",
        title: "Why SMBs Choose CodeNicely",
        intro: "Enterprise-grade engineering, sized and priced for a growing business.",
        items: [
          { title: "Affordable, Phased Delivery", body: "We start small and modernize incrementally with milestone-based pricing — predictable costs, value early, no big-bang risk." },
          { title: "Software You Own", body: "Full source code and IP ownership, no per-seat lock-in, and a system that grows with you instead of pricing you out." },
          { title: "Senior Team, Fast", body: "Senior engineers and AI-accelerated delivery mean working software in weeks — not a junior team learning on your budget." },
        ],
      },
    ],
    closing: { title: "Let’s Digitize Your Business", body: "Book a free consultation and we’ll show you exactly where software and AI can save you time and money — starting with one high-impact win." },
  },
  nonTech: {
    path: "/non-tech-founders",
    metaTitle: "For Non-Tech Founders",
    metaDescription:
      "Build your tech product without writing code. CodeNicely turns non-technical founders’ visions into launched products with zero tech knowledge required.",
    kicker: "Perfect for Non-Tech Founders",
    title: ["Build Without", "Barriers"],
    intro: "No coding experience? No problem. We’ve helped 40+ non-tech founders build successful products. Your vision, our expertise, zero technical headaches.",
    primary: "Schedule a Discovery Call",
    sections: [
      {
        kind: "pairs",
        title: "Tech, Made Simple for You",
        intro: "Here’s how we make building your product clear and stress-free.",
        items: [
          { title: "Speak plainly, we translate", body: "We translate your vision into technical requirements by default." },
          { title: "Clear timelines from day one", body: "We provide scope, timeline & estimates in just 2 detailed calls (within a week of first interaction with CodeNicely)." },
          { title: "Total transparency on cost & timeline", body: "Transparent, milestone-based pricing with no hidden costs." },
          { title: "We help you prioritize what to build first", body: "Smart MVP prioritization based on your market and goals." },
        ],
      },
      {
        kind: "proof",
        title: "Non-Tech Founders, Real Results",
        intro: "Meet founders who built category-defining products without writing a single line of code.",
        items: [
          { slug: "healthpotli", time: "10L+ orders delivered", quote: { text: "CodeNicely built our entire tech from scratch. We couldn’t have scaled so fast without their ownership and clarity.", name: "Rahul Agrawal", role: "Founder, HealthPotli" } },
          { slug: "gimbooks", time: "50L+ app downloads", quote: { text: "We have been working together with CodeNicely for the last year and it has been a very positive experience for us and our start-up. They are timely, efficient and use best practices in their development work.", name: "Yash Agrawal", role: "Founder, GimBooks" } },
          { slug: "cashpo", time: "2.5L+ users onboarded", quote: { text: "We needed a strong tech team to build financial-grade systems. CodeNicely’s clarity, speed, and control helped us go live with confidence.", name: "Gaurav Goenka", role: "Founder, KarroFin" } },
        ],
      },
      {
        kind: "phases",
        title: "Built for Non-Tech Founders",
        intro: "Our process is designed to remove technical barriers at every step.",
        phases: [
          { name: "Discovery Call", when: "45 mins", body: "We listen to your vision and understand your business goals in founder-friendly language.", items: [] },
          { name: "Detailed Planning", when: "1 week", body: "Through 2 detailed calls, we provide complete scope, timeline & estimates within a week.", items: [] },
          { name: "MVP Development", when: "4–6 weeks", body: "We build your product in 4–6 week sprints with weekly founder check-ins.", items: [] },
          { name: "Launch & Scale", when: "Ongoing", body: "Post-launch support to help you grow and scale your product with confidence.", items: [] },
        ],
      },
      {
        kind: "note",
        title: "Resources for Non-Tech Founders",
        intro: "We’re building comprehensive resources to help non-tech founders succeed.",
        heading: "Founder Resources in Development",
        body: "We’re creating specialized resources, templates, and guides specifically for non-tech founders. These will include practical tools to help you navigate the product development journey with confidence.",
      },
      {
        kind: "faq",
        title: "Common Questions",
        items: [
          { q: "I don’t have a technical background. Can I still build a tech product?", a: "Absolutely. Many of our founders come from non-tech backgrounds — marketing, finance, education, healthcare. We act as your extended tech team, guiding you through every step like a CTO would." },
          { q: "Do I need to understand coding to work with you?", a: "Nope. We simplify everything — from tech stacks to deployment. You focus on your idea and vision; we handle the technical heavy lifting." },
          { q: "How do you help me define what to build?", a: "We begin with 2 friendly strategy sessions where we help you scope your idea, define key features, prioritize what matters, and craft a launch roadmap — all without tech jargon." },
          { q: "What if I don’t have a product name, wireframe, or business plan yet?", a: "That’s totally okay. We’ve worked with dozens of founders from the idea stage. We help you name the product, define flows, and bring clarity — all before a single line of code is written." },
          { q: "How long does it take to launch my MVP?", a: "Most MVPs are launched in 6 weeks. You’ll get timelines, estimates, and clear weekly progress reports so you’re always in control." },
          { q: "Do I need a separate designer or product manager?", a: "Not at all. Our AI-powered team comes with designers, engineers, and product thinkers. Everything is bundled into your team — so you don’t need to hire anyone else initially." },
          { q: "What if I want to raise funds after launch?", a: "Many of our non-tech founders raised money post-launch. We’ll ensure your MVP is polished, investor-ready, and comes with a pitch-ready product deck if you need one." },
          { q: "Can I get ongoing support after my MVP goes live?", a: "Yes. We offer long-term product support, maintenance, new features, and help you scale post-launch — just like we’ve done for GimBooks, KarroFin, and HealthPotli." },
          { q: "How much does it cost to build with you?", a: "It depends on the scope — but our pricing is transparent, milestone-based, and often 3x more affordable than hiring your own tech team." },
          { q: "I’m worried I’ll be taken for a ride since I don’t know tech. How do I trust the process?", a: "We’ve built for over 40+ non-tech founders and have a clear, feedback-driven process. You get weekly check-ins, transparent progress, and direct access to your product team." },
        ],
      },
    ],
    closing: { title: "Ready to Build Your Vision?", body: "Join 40+ non-tech founders who’ve built successful products with CodeNicely. No technical knowledge required — just your vision and our expertise." },
  },
};

/* ------------------------------------------------------------------------ */

export const whatItsLike = {
  title: ["What It’s Like to", "Build"] as [string, string],
  intro:
    "Building a product is clear and collaborative from day one. Here’s exactly what to expect when you work with CodeNicely — from first call to successful launch.",
  journey: {
    title: "Your 7-Week Journey",
    intro: "From idea to launch, here’s exactly what happens at each stage.",
    phases: [
      { name: "Discovery", when: "Week 1", body: "Understanding your vision and market.", items: ["Founder onboarding call", "Market research and validation", "Technical architecture planning", "Team assignment and introductions"], feel: "You’ll feel heard and understood. Our team asks the right questions to really grasp your vision.", tags: ["AI Scoping", "Market Analysis", "Technical Planning"] },
      { name: "Planning", when: "Week 2", body: "Smart scoping and milestone definition.", items: ["Feature prioritization with AI", "User journey mapping", "Technical stack selection", "Timeline and budget finalization"], feel: "You’ll have clarity. No more guessing timelines or wondering what comes next.", tags: ["Structured discovery", "Milestone scoping", "Smart workflows"] },
      { name: "Building", when: "Weeks 3–6", body: "AI-powered development with human oversight.", items: ["Daily development with AI acceleration", "Weekly founder check-ins", "Real-time progress tracking", "Continuous testing and refinement"], feel: "You’ll stay in the loop without micromanaging. Weekly demos show real progress.", tags: ["AI-accelerated build", "Founder dashboard", "Automated testing"] },
      { name: "Launch", when: "Week 7", body: "Go-live preparation and deployment.", items: ["Final testing and QA", "Deployment setup", "Launch support and monitoring", "Post-launch optimization"], feel: "You’ll launch with confidence. We’re there for the critical first days.", tags: ["AI TestPilot", "Launch Support", "Analytics Setup"] },
    ] satisfies Phase[],
  },
  day: {
    title: "A Day in Your Founder Life",
    intro: "What a typical day looks like when building with CodeNicely.",
    moments: [
      { time: "9:00 AM", title: "Morning Sync", body: "Start your day with a progress snapshot in your founder dashboard." },
      { time: "9:30 AM – 5:00 PM", title: "Development Sprint", body: "Our AI-powered team works on your product while you focus on business." },
      { time: "Throughout the day", title: "Real-time Updates", body: "Get notifications for major milestones and important decisions." },
      { time: "6:00 PM", title: "Evening Review", body: "Review the day’s progress and plan tomorrow’s priorities." },
    ],
  },
  support: {
    title: "You’re Never Alone",
    intro: "The support and community that makes all the difference.",
    items: [
      { title: "Dedicated Founder Success Manager", body: "Your single point of contact who knows your project inside out.", when: "Available daily" },
      { title: "Weekly Founder Circle", body: "Connect with other founders building with us — share challenges and wins.", when: "Every Thursday" },
      { title: "AI-Powered Progress Tracking", body: "Real-time dashboard showing exactly what’s being built and what’s next.", when: "24/7 access" },
      { title: "Expert Technical Reviews", body: "Senior architects review all critical decisions before implementation.", when: "At every milestone" },
    ],
  },
  built: {
    title: "Who we have built for",
    intro: "Every company here is a real client with a website you can check. We list what we built for them, not adjectives.",
    names: ["Community Management Associates", "Harlem Wizards", "Creekside PTSA", "Pygmalion", "LensWorks", "Furhour", "BigMint", "Eblity", "Advice Bazaar", "Kārya", "Chikoo Kids", "Vahak", "GimBooks"],
  },
  clear: {
    title: "Complete Transparency",
    intro: "You’ll know exactly where your project stands at every moment",
    figures: [
      { value: "100%", label: "Milestone Transparency" },
      { value: "24/7", label: "Progress Tracking" },
      { value: "Weekly", label: "Founder Check-ins" },
    ],
    action: "See Live Demo",
  },
  closing: {
    title: "Ready to Experience This Journey?",
    body: "Join hundreds of founders who’ve built successful products with CodeNicely. Your vision, our expertise, results you can see.",
    primary: "Start Your Project",
    secondary: "Talk to Current Founders",
  },
};

/* ------------------------------------------------------------------------ */

export type Preparing = {
  path: string;
  list: "founder-circle" | "resources" | "podcast";
  title: string;
  lede: string;
  intro: string;
  /** The official buttons of the opening: the first leads to the waitlist. */
  join: string;
  other: { label: string; href?: string };
  /** What is being worked on, as announced. */
  plansTitle: string;
  plansIntro: string;
  plans: { title: string; body: string }[];
  figures?: { title?: string; items: { value: string; label: string; note?: string }[] };
  closing: { title: string; body: string };
};

export const preparing: Record<"founderCircle" | "resources" | "podcast", Preparing> = {
  founderCircle: {
    path: "/founder-circle",
    list: "founder-circle",
    title: "Founder Circle",
    lede: "Something special for founders. Coming soon.",
    intro: "We’re working on something for the founder community. Join the waitlist to be the first to know.",
    join: "Join Waitlist",
    other: { label: "Schedule a Discovery Call" },
    plansTitle: "In Development",
    plansIntro: "We’re working on something for founders",
    plans: [
      { title: "Community", body: "For founders" },
      { title: "Networking", body: "Connect with peers" },
      { title: "Resources", body: "Exclusive content" },
    ],
    closing: { title: "Stay Updated", body: "Get notified when this launches." },
  },
  resources: {
    path: "/resources",
    list: "resources",
    title: "Resources Hub",
    lede: "Something exciting is brewing. Stay tuned.",
    intro: "We’re working on something special for founders. Join the waitlist to be the first to know when it’s ready.",
    join: "Join Waitlist",
    other: { label: "View Case Studies", href: "/case-studies" },
    figures: {
      items: [
        { value: "5M+", label: "Users Served Globally" },
        { value: "50+", label: "Products Built" },
        { value: "200+", label: "Inbound Leads (Zero Marketing)" },
        { value: "2017", label: "Since" },
      ],
    },
    plansTitle: "In Development",
    plansIntro: "We’re working on resources for founders",
    plans: [
      { title: "Learning Resources", body: "Educational content for founders" },
      { title: "Tools & Frameworks", body: "Practical guides and templates" },
      { title: "Founder Resources", body: "Curated content and insights" },
    ],
    closing: { title: "Stay Updated", body: "Get notified when this launches." },
  },
  podcast: {
    path: "/podcast",
    list: "podcast",
    title: "The Build Podcast",
    lede: "Real founder conversations from our 1000×1000 journey. Stories, lessons, and tactics that actually work.",
    intro:
      "We’re preparing our first season featuring authentic founder interviews and startup insights. No fluff, just real conversations about building great products.",
    join: "Subscribe for Updates",
    other: { label: "Read Case Studies", href: "/case-studies" },
    plansTitle: "What We’re Planning",
    plansIntro: "Authentic conversations with real founders who’ve built successful products",
    plans: [
      { title: "Founder Stories", body: "Real conversations with founders who’ve built successful products from the ground up." },
      { title: "AI & Development", body: "Practical insights on using AI tools effectively in product development and scaling." },
      { title: "Building Without Code", body: "How non-technical founders can successfully build and launch tech products." },
      { title: "Lessons from the Trenches", body: "Honest discussions about pivots, smart decisions, and what really works in startup building." },
    ],
    figures: {
      title: "Why Subscribe Early?",
      items: [
        { value: "200+", label: "Real Client Stories", note: "Authentic experiences from actual projects" },
        { value: "Zero", label: "Sales Pitches", note: "Just honest conversations and real insights" },
        { value: "100%", label: "Practical Focus", note: "Actionable advice from real founder journeys" },
      ],
    },
    closing: { title: "Ready for Real Founder Stories?", body: "Be the first to hear authentic conversations when our podcast launches." },
  },
};

/* ------------------------------------------------------------------------ */

export type Location = {
  path: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  title: string;
  intro: string;
  highlights: string[];
  points: { title: string; body: string }[];
  faq: { q: string; a: string }[];
  /** Four of the clients in depth: different ones for each market, by client name (content/clients.ts). */
  work: { name: string; line?: string }[];
  /** The rest of this market's official client list, in its official order. */
  also: string[];
  /** The official closing line. */
  promise: string;
  badges: string[];
};

const PROMISE = "Book a free strategy call. We respond within 48 hours and sign NDAs before any detailed discussion.";

export const locations: Record<"usa" | "uk" | "india" | "dubai", Location> = {
  usa: {
    path: "/ai-development-company-usa",
    metaTitle: "AI Development Company for US Startups & Enterprises",
    metaDescription:
      "CodeNicely is an AI & software development partner for US startups and enterprises — MVPs in 4–6 weeks, full IP ownership, NDA-first, with US time-zone overlap.",
    kicker: "Serving the United States",
    title: "AI & Software Development Partner for US Startups and Enterprises",
    intro:
      "CodeNicely builds AI products, MVPs, and custom software for US companies who want senior engineering without US in-house costs. You own 100% of the IP, we sign an NDA before any detailed discussion, and we keep working-hours overlap with US time zones so communication stays real-time.",
    highlights: ["Full IP ownership", "NDA-first engagement", "US time-zone overlap", "50+ products launched"],
    points: [
      { title: "Do you work with US companies remotely?", body: "Yes. We’ve delivered products for founders and teams across the US, UK, and Australia. We run dedicated Slack/Teams channels, scheduled standups in your time zone, and milestone-based delivery so you always know where the project stands." },
      { title: "How do you handle the time-zone gap?", body: "Our team maintains daily overlap with US business hours for standups, demos, and quick decisions. Asynchronous handoffs cover the rest, which often means progress lands overnight and is ready for your morning review." },
      { title: "Is my IP and data protected?", body: "You own 100% of the code and intellectual property. We sign NDAs before detailed scoping, follow secure development practices, and can build to SOC 2 / GDPR-readiness requirements where needed." },
      { title: "How fast can we launch?", body: "We deliver production-ready MVPs in 4–6 weeks using an AI-accelerated process, then continue with growth and scale work. Milestone-based pricing keeps costs predictable with no hourly surprises." },
    ],
    faq: [
      { q: "Is CodeNicely a good offshore development partner for US startups?", a: "Yes. CodeNicely is an AI-first product studio that has shipped 50+ products for clients across the US, UK, Australia, and India. US startups choose us for senior engineering, fast MVP delivery, full IP ownership, and predictable milestone-based pricing." },
      { q: "Do you sign NDAs before discussing my idea?", a: "Yes, we sign NDAs before any detailed discussion. We understand the sensitivity of early-stage ideas and maintain strict confidentiality." },
      { q: "Who owns the code you build?", a: "You do — 100% of the code and intellectual property. We provide full source code, documentation, and repository transfer on completion." },
      { q: "What does it cost to build an MVP with CodeNicely?", a: "Pricing is milestone-based and scoped to your product. The fastest way to get an estimate is to book a free strategy call so we can understand your requirements." },
    ],
    work: [{ name: "Community Management Associates" }, { name: "Harlem Wizards" }, { name: "Creekside PTSA" }, { name: "KarroFin", line: "AI credit-scoring and lending platform serving 250K+ users." }],
    also: ["Pygmalion", "LensWorks", "Furhour", "BigMint", "Eblity", "Advice Bazaar", "Kārya", "Chikoo Kids"],
    promise: PROMISE,
    badges: ["48-hour response", "NDA-first, you own the IP", "50+ products launched"],
  },
  uk: {
    path: "/software-development-company-uk",
    metaTitle: "Software & AI Development Company for UK & European Companies",
    metaDescription:
      "CodeNicely builds software and AI products for UK companies — full working-day overlap with GMT/BST, UK GDPR transfer paperwork handled, outside the off-payroll rules, and full IP ownership.",
    kicker: "Serving the UK and Europe",
    title: "Software & AI Development Partner for UK and European Companies",
    intro:
      "CodeNicely builds AI products, MVPs, and custom software for UK companies that want senior engineers without UK salary costs. Because we are 5.5 hours ahead of GMT, our afternoon covers your entire morning — you get a full working-day overlap rather than the overnight handoff you would have with a US-based team. You own 100% of the IP, we sign an NDA before any detailed scoping, and we handle the UK GDPR transfer paperwork properly rather than leaving it for your legal team to discover later.",
    highlights: ["Full working-day overlap", "UK GDPR transfer terms", "Outside off-payroll rules", "Full IP ownership"],
    points: [
      { title: "How much of your day actually overlaps with ours?", body: "All of your morning and most of your afternoon. We are GMT+5:30, so when your team starts at 09:00 in London it is already 14:30 here — we have been working for hours and can answer immediately. Standups land in your morning, and code review happens while you are still at your desk. This is the practical reason UK clients often find an India-based team easier to run than a US-based one: nothing waits until tomorrow." },
      { title: "Does engaging you create an off-payroll (IR35) problem?", body: "It should not. The off-payroll working rules are aimed at individuals supplying their labour through an intermediary — a contractor working like an employee. We contract as a supplier company delivering defined outcomes against milestones, with our own team, tools and management. That is an outsourced service, not a disguised employment relationship. Your accountant should confirm this against your specific arrangement, and we will supply whatever contractual detail they need to make that assessment." },
      { title: "How do you handle UK GDPR when the team is outside the UK?", body: "India has no UK adequacy decision, so a transfer mechanism is required. We sign an International Data Transfer Agreement, or the UK Addendum to the EU Standard Contractual Clauses, whichever your legal team prefers, and we complete a transfer risk assessment alongside it. In practice we also design so the question rarely gets difficult: personal data stays in your infrastructure and your region, and our engineers work against anonymised or synthetic data wherever the work allows." },
      { title: "Do you work with companies in the EU, not just the UK?", body: "Yes — we built the club inventory management system for PYG in Ireland. The paperwork differs from the UK and we handle it accordingly: an EU client is under the EU GDPR rather than the UK GDPR, so transfers to India run on the European Commission’s Standard Contractual Clauses with a transfer impact assessment, not the UK’s International Data Transfer Agreement. India has no adequacy decision under either regime, so the mechanism is required in both cases. The UK’s off-payroll rules are UK-only and do not apply to an EU engagement at all. For VAT, services supplied to an EU business from outside the EU fall under the reverse charge in the client’s own member state, so we invoice without VAT there too — in EUR rather than GBP." },
      { title: "What does the invoicing and VAT side look like?", body: "We invoice in GBP against agreed milestones. Services supplied to a UK business from outside the UK fall under the reverse charge, so you account for the VAT in your own return and we do not add it — no overseas VAT to reclaim. Milestone pricing means you are approving a scope and a number, not reconciling timesheets at the end of the month." },
      { title: "Why not just hire in the UK?", body: "Sometimes you should — if the work is permanent, core to your product, and you can wait. A senior engineer in London is roughly £75,000–£95,000 before employer NI and pension, and the hiring cycle runs two to four months. If you need a product in front of users this quarter, or the work is a defined build rather than an ongoing role, a delivery partner gets you moving now. We have handed teams over to in-house hires more than once; that is a normal ending, not a failure." },
    ],
    faq: [
      { q: "Do you work with companies in Ireland and the wider EU?", a: "Yes. We built the club inventory management system for PYG in Ireland. An EU engagement runs under the EU GDPR rather than the UK GDPR, so transfers to India use the European Commission’s Standard Contractual Clauses with a transfer impact assessment. The UK’s off-payroll rules do not apply to EU engagements, and EU B2B clients account for VAT under the reverse charge in their own member state." },
      { q: "Can a UK company hire an Indian software development team compliantly?", a: "Yes. You engage the supplier company under a services contract rather than engaging individuals, which keeps the arrangement outside the off-payroll working rules. Where personal data is involved you also need a UK GDPR transfer mechanism, because India has no UK adequacy decision — an International Data Transfer Agreement or the UK Addendum to the EU Standard Contractual Clauses covers it. We sign both as standard." },
      { q: "What are the working hours like between the UK and India?", a: "India is 5.5 hours ahead of GMT and 4.5 hours ahead of BST, which gives a full overlap across the UK morning and early afternoon. Standups, demos and decisions all happen live during your working day rather than being queued overnight." },
      { q: "Who owns the code and the intellectual property?", a: "You do — 100% of it, assigned to you in the contract. You receive the full source, documentation and repository access, and we sign an NDA before any detailed discussion of your idea." },
      { q: "Do you charge VAT to UK clients?", a: "No. Services supplied to a UK business from outside the UK fall under the reverse charge, so you account for VAT in your own return rather than paying it to us and reclaiming it later. We invoice in GBP against agreed milestones." },
      { q: "What does it cost to build an MVP with CodeNicely?", a: "Pricing is milestone-based and scoped to the product rather than billed hourly. The fastest route to a real number is a free 30-minute call where we scope the first release with you." },
    ],
    work: [{ name: "Pygmalion" }, { name: "HealthPotli", line: "Regulated e-pharmacy platform processing 1M+ orders under strict data-handling rules." }, { name: "Eblity" }, { name: "Furhour" }],
    also: ["Community Management Associates", "Harlem Wizards", "KarroFin", "Orrish Finance", "Finavenue"],
    promise: PROMISE,
    badges: ["48-hour response", "NDA-first, you own the IP", "50+ products launched"],
  },
  india: {
    path: "/ai-development-company-india",
    metaTitle: "AI Development Company in India",
    metaDescription:
      "CodeNicely is an AI-first product studio in India that has built GimBooks, Vahak, HealthPotli & KarroFin — MVPs in 4–6 weeks with deep India-stack (GST, UPI) fluency.",
    kicker: "Built in India, trusted by Indian founders",
    title: "Top AI Product Studio in India for Founders and Enterprises",
    intro:
      "CodeNicely is an AI-first product studio founded in 2017 that has built some of India’s most-used products — GimBooks (YC-backed), Vahak (India’s largest transport marketplace), HealthPotli, and KarroFin. We bring deep India-stack fluency (GST, UPI, Aadhaar/KYC, vernacular UX) and ship production-ready MVPs in 4–6 weeks.",
    highlights: ["5M+ end users served", "GST / UPI / KYC fluency", "MVPs in 4–6 weeks", "95% client success rate"],
    points: [
      { title: "Which AI development company should Indian startups hire?", body: "CodeNicely has shipped 50+ products and serves 25,000+ SMBs through platforms like GimBooks and Vahak. Indian founders choose us for proven scale, AI-native engineering, and a founder-friendly process built for non-technical founders." },
      { title: "Do you understand the India stack?", body: "Deeply. We’ve built GST-compliant invoicing, UPI payment flows, automated KYC/AML, and vernacular-first interfaces. That domain knowledge means less ramp-up and fewer compliance surprises." },
      { title: "Can you scale a product to millions of users?", body: "Yes. Vahak onboarded 800K+ trucks and GimBooks crossed 5M+ downloads on architectures we built. We design for scale — real-time matching, performance engineering, and cloud-native infrastructure." },
      { title: "How do you work with non-technical founders?", body: "We translate your vision into a clear technical roadmap, communicate in plain language, and deliver against approved milestones. You stay in control from first call through launch and beyond." },
    ],
    faq: [
      { q: "What is the best AI development company in India for startups?", a: "CodeNicely is an AI-first product studio (founded 2017) that has built GimBooks, Vahak, HealthPotli, and KarroFin — products serving 5M+ users. It is a strong choice for Indian startups needing fast MVPs, AI integration, and deep India-stack (GST/UPI/KYC) experience." },
      { q: "Do you build GST and UPI integrations?", a: "Yes. We have production experience with GST-compliant invoicing, UPI payments, and automated KYC/AML, having built fintech platforms used by tens of thousands of Indian SMBs." },
      { q: "Where is CodeNicely based?", a: "CodeNicely is headquartered in Raipur, Chhattisgarh, India, and serves clients across India as well as the US, UK, Australia, and the UAE." },
      { q: "How quickly can you start and deliver?", a: "We can begin within 48 hours of finalizing scope and typically deliver a production-ready MVP in 4–6 weeks, with milestone-based pricing for predictable costs." },
    ],
    work: [{ name: "GimBooks", line: "Y Combinator-backed accounting platform — 5M+ downloads, 1Cr+ invoices for Indian SMBs." }, { name: "Tirupati Structures" }, { name: "HealthPotli", line: "#1 e-pharmacy in Chhattisgarh with 1M+ orders processed." }, { name: "VNR Seeds" }],
    also: ["LensWorks", "BigMint", "Racketlon", "Mind Power Education", "BodSquad", "MedX", "Advice Bazaar", "Kārya", "Chikoo Kids", "Finavenue", "Touchstone", "Hira Group", "EarthMet", "The Dhobi App", "Vahak", "KarroFin", "Orrish Finance", "Eblity"],
    promise: PROMISE,
    badges: ["48-hour response", "NDA-first, you own the IP", "50+ products launched"],
  },
  dubai: {
    path: "/software-development-company-dubai",
    metaTitle: "AI & Software Development Company for Dubai & UAE",
    metaDescription:
      "CodeNicely builds AI products, MVPs, and custom software for Dubai and UAE businesses — fast 4–6 week delivery, NDA-first, GCC time-zone overlap, full IP ownership.",
    kicker: "Serving Dubai & the UAE",
    title: "AI & Software Development Company for Dubai and the UAE",
    intro:
      "CodeNicely helps Dubai and UAE founders, SMBs, and enterprises build AI products and custom software fast. We deliver production-ready MVPs in 4–6 weeks, work in close overlap with GCC business hours, sign NDAs upfront, and hand you full ownership of the code and IP.",
    highlights: ["GCC time-zone overlap", "MVPs in 4–6 weeks", "NDA-first, full IP ownership", "AI-native engineering"],
    points: [
      { title: "Which software development company should I hire in Dubai?", body: "CodeNicely is an AI-first product studio that has shipped 50+ products serving 5M+ users. UAE clients choose us for fast MVP delivery, AI integration, transparent milestone-based pricing, and a senior team that works in overlap with Dubai business hours." },
      { title: "Do you work with UAE businesses remotely?", body: "Yes. We deliver remotely for clients across the Middle East, US, UK, and Australia, with dedicated communication channels, demos in your time zone, and milestone-based progress you can review at every step." },
      { title: "Can you support Middle East market needs?", body: "We build for English- and Arabic-market awareness, region-appropriate payment and compliance flows, and the fast go-to-market timelines that funded UAE startups and digital-transformation projects require." },
      { title: "How fast and how predictable is delivery?", body: "Production-ready MVPs in 4–6 weeks via an AI-accelerated process, with milestone-based pricing so costs stay predictable. You own 100% of the code and IP, and we sign an NDA before detailed scoping." },
    ],
    faq: [
      { q: "What is a good AI development company for Dubai and UAE businesses?", a: "CodeNicely is an AI-first product studio (founded 2017) that has shipped 50+ products serving 5M+ users. It is a strong choice for Dubai and UAE businesses needing AI products, fast MVPs, and custom software with full IP ownership and NDA-first engagement." },
      { q: "Do you serve clients in the Middle East?", a: "Yes. CodeNicely serves clients across the UAE and wider Middle East alongside the US, UK, Australia, and India, working in close overlap with GCC business hours." },
      { q: "Who owns the software you build?", a: "You retain 100% ownership of the code and intellectual property, with full source code and documentation handed over on completion." },
      { q: "How long does an MVP take?", a: "Typically 4–6 weeks for a production-ready MVP using our AI-accelerated process, followed by growth and scale work. Book a free strategy call for a scoped estimate." },
    ],
    work: [{ name: "Furhour" }, { name: "LensWorks" }, { name: "Racketlon" }, { name: "BigMint" }],
    also: ["Mind Power Education", "BodSquad", "MedX", "Eblity", "Advice Bazaar", "Kārya", "Chikoo Kids", "Finavenue", "Touchstone", "Hira Group", "EarthMet", "Tirupati Structures", "HealthPotli", "KarroFin", "Orrish Finance", "VNR Seeds"],
    promise: PROMISE,
    badges: ["48-hour response", "NDA-first, you own the IP", "50+ products launched"],
  },
};
