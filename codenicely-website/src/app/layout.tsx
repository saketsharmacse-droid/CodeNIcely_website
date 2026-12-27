import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LogoLoader } from "@/components/brand/LogoLoader";
import { AssistantSheet } from "@/components/assistant/AssistantSheet";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { ScrollStory } from "@/components/motion/ScrollStory";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { PageTransition } from "@/components/motion/PageTransition";
import { Cursor } from "@/components/motion/Cursor";
import { Rattle } from "@/components/motion/Rattle";
import { site } from "@/content/site";

/* Three faces, each with one job (the roles are set out in globals.css,
   "Typographic roles"): Big Shoulders for claims, Fraunces for statements,
   Switzer for text and interface. All self-hosted, upright only (no italic
   styles are loaded at all), preloaded, and each paired with a fallback
   whose metrics next/font adjusts to the real face, so a late font changes
   no line breaks and moves nothing. Fraunces (SIL OFL): its optical size
   axis follows the font size. Switzer (Fontshare FFL). */
const fraunces = localFont({
  src: "../fonts/Fraunces-Variable-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

const switzer = localFont({
  src: "../fonts/Switzer-Variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-switzer",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/* Big Shoulders (SIL OFL): the claim face. Condensed, heavy, upright, set in
   capitals at very large sizes: the hero, chapter claims, figures and the
   signature. Instanced to its display optical size and weights 600–900. */
const bigShoulders = localFont({
  src: "../fonts/BigShoulders-Variable-latin.woff2",
  weight: "600 900",
  style: "normal",
  variable: "--font-big-shoulders",
  display: "swap",
  fallback: ["Arial Narrow", "Roboto Condensed", "sans-serif"],
});


export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "CodeNicely — Digital Transformation & Product Engineering Studio",
    template: "%s · CodeNicely",
  },
  description:
    "CodeNicely modernizes legacy systems, builds custom software, and embeds AI into how businesses run — shipped fast, owned fully by you. Building since 2017.",
  openGraph: {
    type: "website",
    siteName: "CodeNicely",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#14110e",
  colorScheme: "light",
};

/**
 * Runs before first paint. It marks JS as available (so reveal animations may
 * hide content until it enters view) and decides whether the brand intro
 * plays: on every full page load (a first visit or a refresh, on any page),
 * never on in-site navigation (the loader only exists in the first HTML), and
 * never under reduced motion.
 *
 * While the intro runs, it also measures real progress until React takes over
 * (see lib/readiness.ts): the share of the page's scripts that have finished
 * downloading, from Resource Timing. That estimate fills the first 60%; the
 * loader itself reports the rest. Progress is never shown as a number: it only
 * limits how far the logo's build may go. --ld-p is the build's position, which
 * moves at the designed pace (2.6 s for the whole build) but never passes the
 * real progress, so a fast page sees the full sequence and a slow page sees
 * the build wait at the step the loading has reached.
 *
 * Failsafe: entrances held under the loader wait for html.intro-open (added
 * by LogoLoader as its signature lifts). If the app's scripts never run, this
 * inline script adds it at 11 s, when the loader also leaves on its own
 * (LogoLoader.module.css), so nothing on the page can stay hidden.
 */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');var run=false;try{run=!window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}d.classList.add(run?'intro-run':'intro-skip');if(!run)return;setTimeout(function(){if(d.classList.contains('intro-run'))d.classList.add('intro-open')},11000);var L=window.__cnLd={target:0,shown:0,own:false,fast:false,stop:false},last=0;function tick(now){if(!L.own){var s=document.querySelectorAll('script[src]'),n=s.length,k=0,seen={};try{var r=performance.getEntriesByType('resource');for(var i=0;i<r.length;i++)seen[r[i].name]=1}catch(e){}for(var j=0;j<n;j++)if(seen[s[j].src])k++;var f=document.readyState==='complete'?1:(n?k/n:0);L.target=Math.max(L.target,f*0.6)}var dt=last?Math.min((now-last)/1000,0.05):0;last=now;L.shown=Math.min(L.target,L.shown+dt/2.6*(L.fast?4:1));d.style.setProperty('--ld-p',L.shown.toFixed(4));if(!L.stop)requestAnimationFrame(tick)}requestAnimationFrame(tick)})();`;

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/brand/codenicely-badge.png`,
  foundingDate: String(site.founded),
  email: site.email,
  telephone: site.phones[0].display,
  address: {
    "@type": "PostalAddress",
    streetAddress: "2nd Floor, 106/3, Avanti Vihar Rd, Shankar Nagar",
    addressLocality: "Raipur",
    addressRegion: "Chhattisgarh",
    postalCode: "492004",
    addressCountry: "IN",
  },
  sameAs: site.social.map((s) => s.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${switzer.variable} ${bigShoulders.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <LogoLoader />
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <AssistantSheet />
        <RevealObserver />
        <SmoothScroll />
        <ScrollStory />
        <PageTransition />
        <Cursor />
        <Rattle />
      </body>
    </html>
  );
}
