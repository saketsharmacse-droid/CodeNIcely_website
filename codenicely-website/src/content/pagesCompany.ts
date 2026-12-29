/**
 * Page copy for the company and work pages, transcribed verbatim from the
 * official site (codenicelystudio.com) route bundles: /case-studies,
 * /case-studies/*, /clients, /why-codenicely, /founder-experience,
 * /what-its-like, /global-impact, /manifesto and /faq.
 *
 * Deliberately left out (see PROJECT_NOTES.md):
 * - "95% client success rate" (/why-codenicely meta): no published basis.
 * - "Speed (2–4 Week MVP)" comparison row: conflicts with the "6-week MVP"
 *   stated in the FAQ and manifesto.
 * - The anonymous Fx result ("a solo founder ... in 21 days ... first 100
 *   users by week 3"): an unattributed outcome that cannot be verified.
 * - Fx hero counters (Founders Helped, Marketing Budget): values not
 *   reliably recoverable from the bundle.
 * - "Value Created / Combined valuation" (/global-impact): excluded figure.
 */

export const caseStudiesPage = {
  title: "Case Studies That Inspire",
  intro:
    "From legacy systems to modern platforms. See how we’ve helped businesses digitize operations and scale with custom software, automation, and AI.",
  closing: {
    title: "Ready to Build Your Success Story?",
    body: "Join 50+ businesses who’ve turned their vision into reality with CodeNicely.",
  },
};

export const clientsPage = {
  eyebrow: "Clients",
  title: "The systems behind other people’s businesses",
  intro:
    "Most of what we build never carries our name — it is the loan origination system inside an NBFC, the warehouse floor at a seed company, the ERP a steel distributor runs on. Here is who trusted us with it, and exactly what we built. Every company below is a real client with a website you can check.",
  markets: ["United States", "Europe", "United Arab Emirates", "Singapore", "India"],
  closing: {
    title: "Your system could be the next one on this page",
    body: "Tell us what you are trying to build. We sign an NDA before any detailed discussion, and you own 100% of the IP on whatever we make.",
  },
};

export const aboutPage = {
  title: "Why CodeNicely?",
  intro: "We’re not just building software. We’re building engines of growth for ambitious businesses — from SMBs to enterprises.",
  mission: {
    title: "Mission First, Always",
    body: "Our mission is to help 1,000 teams build ₹1,000 crore companies — powered by AI, accelerated by human insight, and built for scale.",
    quote: "We believe founders shouldn’t need permission, capital, or code to build their vision.",
  },
  leadership: {
    title: "Founders & Leadership",
    intro: "Meet the visionaries driving CodeNicely’s mission forward",
    quote: "We started CodeNicely with a simple belief: every founder deserves world-class technical execution without the complexity. Today, we’re proud to be the technical co-founders for ambitious builders worldwide.",
  },
  philosophy: {
    title: "Our Philosophy",
    subtitle: "From Idea to Impact — Powered by AI, Delivered by Humans",
    items: [
      { title: "AI gives speed, suggestions, structure", body: "Intelligent automation accelerates every development phase" },
      { title: "Humans ensure empathy, quality, context", body: "Expert oversight guarantees real-world polish and usability" },
      { title: "Together, they unlock bold execution", body: "Reduced founder anxiety, increased shipping velocity" },
    ],
  },
  compare: {
    title: "What Makes Us Different",
    subtitle: "Compare us with traditional agencies and SaaS tools",
    columns: ["CodeNicely", "Traditional Agency", "SaaS Tools"],
    rows: [
      { feature: "AI-Driven Scoping", values: [true, false, true] },
      { feature: "Human Refinement", values: [true, true, false] },
      { feature: "End-to-End Execution", values: [true, true, false] },
      { feature: "Milestone-Based Pricing", values: [true, false, false] },
    ],
  },
  designedFor: {
    title: "Designed for Businesses That...",
    subtitle: "Our team becomes your team — but with AI superpowers",
    items: [
      { title: "Want clarity fast on scoping", body: "Get clear requirements in 30 minutes" },
      { title: "Want a dedicated tech team on demand", body: "We become your dedicated engineering partner" },
      { title: "Want to modernize and move fast", body: "Ship working software in weeks, not quarters" },
      { title: "Need polish + performance", body: "Production-ready quality from day one" },
    ],
  },
  team: {
    title: "Celebrating Success Together",
    body: "Every product launch is a milestone that brings our team together. From late-night debugging sessions to celebration moments like this, we’re building more than just software – we’re creating lasting impact for businesses worldwide.",
  },
  closing: { title: "Ready to Build Smart?", body: "Let’s scope your product in 30 minutes — no tech team required." },
};

export const fxPage = {
  badge: "Introducing Fx Framework",
  title: "The World’s First Founder Experience Framework",
  intro: "Everyone talks about UX and CX. We believe it’s time the world talks about Fx — Founder Experience.",
  figures: [
    { value: "100%", label: "Founder-Focused" },
    { value: "21 days", label: "MVP Launch" },
    { value: "200+", label: "Founders Helped" },
    { value: "0", label: "Marketing Budget" },
  ],
  supported: {
    title: "The Founder Deserves to Be Supported",
    body: "Behind every product, every launch, and every milestone is a founder carrying the vision forward.",
    jugglesTitle: "What Founders Juggle",
    comeInTitle: "Where We Come In",
    comeIn: [
      "Everyone talks about the user. We also champion the one who started it all — the founder.",
      "Great founders thrive with clarity, alignment, and execution velocity on their side. Fx gives you a partner who brings exactly that — so you can focus on building what matters.",
      "At CodeNicely, we’ve made it our mission to support founders every step of the way.",
    ],
  },
  framework: {
    title: "Introducing Fx: A Formal Framework for Founders",
    body: [
      "Fx is more than a mindset — it’s a structured framework to ensure every founder receives the clarity, support, and momentum they need to succeed.",
      "Just like UX changed how we design products and PLG transformed go-to-market strategies, Fx aims to redefine how the world builds with and for founders.",
    ],
    providesTitle: "What Fx Provides",
  },
  pillarsTitle: "The 5 Core Pillars of Fx",
  /** The fifth pillar; the other four live in company.ts (fx.pillars). Order as published. */
  founderLed: {
    title: "Founder-Led Thinking",
    body: 'Every PM, engineer, designer, and strategist asks: "What does this mean for the founder today?"',
  },
  journeyTitle: "Your 7-Week Journey",
  supportTitle: "You’re Never Alone",
  bootstrapped: {
    title: "For Bootstrapped Founders",
    lead: "We know the hustle — zero funding, high stakes, and infinite grit.",
    body: [
      "Fx is your silent co-founder. Whether you’re solo, small, or scaling with sweat, we bring the execution engine you can rely on.",
      "We build lean, fast, and founder-first — just like you.",
    ],
  },
  movement: {
    title: "Join the Fx Movement",
    lines: [
      { strong: "If you’re a founder", rest: "this is your home." },
      { strong: "If you’re building something bold", rest: "we’ll match your energy." },
      { strong: "If you’ve got fire", rest: "we’ll bring fuel." },
    ],
    close: "Let’s reimagine the founder journey — together.",
  },
};

export const globalImpactPage = {
  kicker: "Our Mission",
  title: "Global Impact: The 1000×1000 Mission",
  intro:
    "We’re not just building products — we’re building the future of how products get built. Our mission: 1000 products, 1000 founder stories, one transformative decade.",
  closing: {
    title: "Join the 1000×1000 Movement",
    body: "Every product we build makes the world a little more innovative, accessible, and human-centered. Be part of the movement that’s redefining what’s possible for founders everywhere.",
    primary: "Start Your Journey",
    second: "Learn About 1000×1000",
  },
};

export const manifestoPage = {
  title: "The CodeNicely Manifesto",
  quote: "“We believe founders shouldn’t need permission, capital, or code to build their vision.”",
  intro: "CodeNicely’s product philosophy: built with AI, perfected by humans.",
  beliefs: "Our Core Beliefs",
  promise: "Our Promise",
  mission: "Our Mission",
  closing: { title: "Join the Movement", body: "Ready to turn your vision into velocity? Let’s build something remarkable together.", cta: "Start Your Journey" },
};

export const faqPage = {
  title: "Frequently Asked Questions",
  intro: "Everything you need to know about working with CodeNicely",
  closing: { title: "Still have questions?", body: "Book a free 30-minute strategy call and get personalized answers" },
};
