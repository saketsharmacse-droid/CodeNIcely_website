# CodeNicely website — project notes

Working notes for whoever runs, reviews or continues this build. They cover how
to run it, the decisions behind it, where every piece of content came from, what
still needs approval, and what has and has not been tested.

---

## 1. Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (Next.js 16, Turbopack)
npm run start        # serve the production build
npm run lint
```

Requires Node 20+. No database, no CMS, no client-side analytics.

### Environment variables (contact form delivery)

The form at `/contact` posts to `/api/contact` (the same path the current site
uses). The route sends mail through the Resend HTTP API with `fetch`; there is
no SDK dependency. Set these on the server only — none is exposed to the browser.

| Variable | Example | Purpose |
|---|---|---|
| `RESEND_API_KEY` | `re_…` | API key from resend.com |
| `CONTACT_TO_EMAIL` | `hello@codenicelystudio.com` | Inbox(es) that receive enquiries (comma-separated) |
| `CONTACT_FROM_EMAIL` | `CodeNicely Website <website@codenicelystudio.com>` | Sender on a domain verified in Resend |

**Without them the form does not pretend.** The API answers `503 not_configured`,
and the visitor is told plainly that the message was *not* sent, with a
pre-filled email to hello@codenicelystudio.com as the alternative.

Protections in the route: same-origin check, JSON-only, 20 KB body cap, server
validation (shared rules in `src/lib/contact.ts`), honeypot field, and a
best-effort in-memory rate limit (5 per 10 minutes per IP, per server instance —
use a shared store such as Upstash if deployed across many instances).

### Environment variables (assistant)

The "Ask" assistant (`/api/assistant`) uses the official `@anthropic-ai/sdk` with
`claude-sonnet-5-5`. Set these on the server only.

| Variable | Example | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | `sk-ant-…` | Key from console.anthropic.com |
| `ASSISTANT_DAILY_CAP` | `400` (default) | Maximum assistant requests per server instance per day |

**Without the key the assistant does not pretend.** The route answers `503 not_configured`.
The chat then shows the email address, the phone number and a link to the form instead.
The assistant can draft a project brief, but nothing reaches the team until the
visitor checks the card and presses "Send to the team". That button posts to
`/api/contact`, so the Resend variables above must also be set.

To use another provider (SES, Postmark, SMTP relay), replace the single `fetch`
in `src/app/api/contact/route.ts`; the form and validation do not change.

---

## 2. What was built

### Routes (all preserve the official URLs)

| Route | Notes |
|---|---|
| `/` | Promise → stance → what we do → products ↔ capabilities → selected work → why CodeNicely → founders' video → client voices → close |
| `/digital-transformation` | Six pillars (`#pillar-01`…`#pillar-06`), steps, guarantees |
| `/offerings` | Services A–G (`#offering-a`…) |
| `/ai-studio` | Applied AI and the AI products |
| `/our-products` | Product ↔ capability string map and full product sheets |
| `/case-studies`, `/case-studies/[slug]` | GimBooks, Vahak, HealthPotli, KarroFin (`/case-studies/cashpo`, the live slug) |
| `/clients` | What was built for whom, typeset client names, client voices |
| `/enterprises` | Enterprise challenges, solutions, AI, work |
| `/industries`, `/industries/[slug]` | Four US industry pages |
| `/why-codenicely` | About, figures, founders (`#leadership`), founders' video, team photo and clip |
| `/founder-experience`, `/global-impact`, `/manifesto`, `/faq` | Company pages |
| `/contact`, `/api/contact` | Enquiry form with real delivery or an honest fallback |
| `/privacy`, `/terms` | Verbatim legal text |
| 404 | `app/not-found.tsx`; unknown case-study/industry slugs return a real 404 via `src/proxy.ts` |
| `sitemap.xml`, `robots.txt` | Generated |
| `/about`, `/about-us` → `/why-codenicely`; `/leadership`, `/team` → `/why-codenicely#leadership` | Permanent redirects (`next.config.ts`); the official About page lives at `/why-codenicely` |

Modules not rebuilt keep linking to the current site (see `legacy` in
`src/content/site.ts`): Careers, Blog, Resources Hub, Founder Circle, Podcast,
What it's like, For Startups / Scaleups / SMBs, Non-tech founders. The four
"Where we work" country pages are listed in the footer as plain text, not links,
until they are rebuilt.

### Stack

Next.js 16.5 (App Router, Turbopack, Cache Components), React 19.3, TypeScript,
Tailwind CSS 4, GSAP 3.15 with ScrollTrigger (loaded on demand, never in the
first-load bundle), Three.js 0.188 (lazy chunk), Motion 15 for two small UI
transitions (mobile menu, client voices; its animation features load
asynchronously), Lucide icons, **Lenis 1.3** (wheel smoothing, lazy) and
**saketjs 0.6.1** (magnetic buttons only, lazy). Fonts are self-hosted through
`next/font` (Geist, Geist Mono, Instrument Serif italic — all SIL OFL).
React Three Fiber was tried and removed: plain Three.js gives tighter
lifecycle control (route Activity, disposal) with one less dependency. No
scroll-jacking and no pinning. Lenis was added at the client's request in
revision 2 (see section 4b); it only smooths the wheel.

### Folder map

```
src/app/            routes, metadata, api/contact, sitemap, robots, template (page transition)
src/proxy.ts        real 404 for unknown dynamic slugs
src/content/        all copy and data, transcribed from the official site (sources in file headers)
src/components/
  brand/            Logo, LogoLoader (intro), Signature ("WE CODE NICELY.")
  hero/             Drawing Set: shared geometry, SVG poster, WebGL runtime, hero section
  strings/          TensionRule, StringMap (SVG + GSAP)
  media/            FoundersAperture, TeamMoment
  motion/           RevealObserver, WordFill, Counter, SmoothScroll (Lenis), ScrollStory,
                    PageTransition, Cursor (+ saketjs magnet)
  three/            ContextScene + contextRuntime (per-page 3D: globe, network, stack, cards, rings)
  sections/         PageHeader, SectionHeading parts, ProductMap, WorkMap, Figures, ClientVoices, ClosingCta
  layout/           Header, Footer, clocks, copy-email
  contact/, legal/, ui/, pages/{services,company}/
src/lib/            on-demand gsap loader, async motion features, motion helpers, contact schema
```

---

## 3. Design system

**Direction:** Blueprint Editorial (primary), Systems, Explained (secondary),
Cinematic Chapters (selective). "Editorial structure. Systems thinking.
Cinematic moments."

- **Surfaces, not colours of text.** `data-surface="paper | paper-2 | ink | cobalt"`
  sets background and the semantic roles (`--on-surface`, `--on-surface-2`,
  `--rule`, `--mark`, `--focus`). Cobalt = the drawing plate (hero, closing,
  404); paper = the editorial page; ink = cinematic moments and the footer.
- **Text is only ever ink, paper, stone or mist.** Cobalt and signal green are
  surfaces, lines and marks — never type. Signal green never appears on paper.
  The primary button label is forced to ink on cobalt for this reason.
- **Measured contrast (WCAG):** ink/paper 16.1 · stone/paper 6.0 ·
  stone/paper-2 5.4 · mist/ink 8.9 · mist/cobalt 5.8 · paper/cobalt 10.5 ·
  form error #a1221a/paper 6.9. Input borders and secondary-button outlines use
  the secondary text colour so component boundaries meet 3:1.
- **Type:** Geist 500 for display (tight per-size tracking), Geist for text,
  Geist Mono for labels, Instrument Serif italic as the single accent for
  emphasised words in headings. Fluid scale in `globals.css` (`--text-display-*`).
- **Grid:** 4 / 8 / 12 columns (`.grid-page`), page max 1520 px, fluid margins.
  Breakpoints 40 / 48 / 64 / 80 / 96 rem.
- **Marks:** one drawn underline (`.mark[data-draw]`) per statement.
- **Title blocks and § indices** frame each page as a sheet in one drawing set.
- **Motion rules:** content is visible without JS; reveals only hide content
  when JS runs *and* motion is allowed; one global reduced-motion switch;
  scroll-linked effects are scrubbed, never pinned; nothing autoplays with
  sound. Since revision 2 the two videos loop silently and the client names
  run as a marquee; all three stop under reduced motion.

**Implementation note.** CSS-module rules are unlayered, so they beat
Tailwind's layered utilities. Put responsive visibility (`hidden sm:block`…) on
a wrapper element, not on an element that also carries a module class with a
`display` rule.

---

## 4. Signature systems

### Logo loader → hero
- Built from the real badge (`media/logo1.webp`), its geometry measured from the
  file: the C ring, the N stems and the rule are traced as construction strokes,
  then the actual badge image is revealed through a circle at the C's centre.
  "WE CODE NICELY." rises beneath it.
- Plays on every full page load since revision 2 (section 4b), never under
  reduced motion (decided by an inline script before first paint, so there is
  no flash). Drawn in CSS from the first frame; no 3D is loaded for it.
- Timing and sequence: see section 4b.
- Exit: the rule becomes a horizon line, the ink sheet splits, and the hero's
  drawing starts from that same horizon.
- Measured locally (production build, desktop): LCP = the H1 at ~0.4 s (it is
  painted under the loader); sheet opens at ~2.1 s; intro complete ~2.9 s.

### The Drawing Set (hero)
- One procedural structure (`hero/drawingSet.ts`) rendered two ways: a
  server-rendered SVG poster, and a WebGL line drawing (custom shader; each
  segment grows from its start point in draw order). Both share one projection,
  so they frame the structure identically.
- The camera travels once (edge-on horizon → plan view → through the frame →
  settled three-quarter view) and then holds still. **Callouts appear only when
  it is still.** They name what the official site says CodeNicely does:
  mapped operations, modernised legacy systems, custom software, embedded AI.
- **Quality tiers:** 0 = static SVG only (reduced motion, Save-Data, 2G, no
  WebGL — three.js is never downloaded); 1 = light (no antialias, DPR ≤ 1.15,
  no pulse; small screens, ≤4 cores, ≤4 GB, 3G); 2 = full (antialias,
  DPR ≤ 1.5, signal pulse along the links). A frame-rate watcher steps down
  after three slow seconds and, at the lowest tier, jumps to the settled frame.
- Renders only while on screen and the tab is visible; at tier 1 it stops
  rendering once settled. Disposed on unmount; WebGL context loss falls back
  to the poster.
- Mobile: the drawing sits below the headline in a square plate, with index-only
  callouts and a text legend (the legend is also the screen-reader description).

### Tensioned Index (SVG + GSAP, not Three.js)
- `TensionRule`: a divider the pointer can bend; it snaps back elastically; a
  tap plucks it. Decorative (`aria-hidden`); a straight static rule under
  reduced motion.
- `StringMap`: real relationships as strings — case studies ↔ the stack each one
  states (home, `/case-studies`), products ↔ what they cover (home,
  `/our-products`). Choosing an item pulls its strings taut and marks them;
  hovering plucks them. Items are buttons with `aria-pressed`; the same
  relationships are stated in text in the detail panel.
- Product "covers" tags are condensed from each product's own published feature
  list (`src/content/products.ts`).

### Founders' Aperture
- The frame opens from the badge's circle into the full picture as it scrolls
  into view (scrubbed, never pinned). A real play button, poster frame, native
  controls; sound only after the visitor asks for it. (Revision 2: it now
  loops silently while on screen — see section 4b.) Paused when the route is
  hidden. A captions track is wired in (`foundersVideo.captions`) and loads as
  soon as a WebVTT file is supplied.

### Team moment
- The 2.3 s team clip loops muted while on screen (revision 2), with a small
  pause control. Under reduced motion or Save-Data it waits for the visitor.

---

## 4b. Revision 2 — client feedback round

Requested by the client after the first review; everything below is in the
build and tested (section 8, "Revision 2").

- **Colour:** the cobalt theme is kept as a *surface* (plates, hero, marks).
  Type is still never blue or purple; the sweep audits every text node.
- **Fonts:** Geist / Geist Mono / Instrument Serif italic (section 3).
- **Loader on every full load** (first visit or refresh, any page; never on
  in-site navigation; never under reduced motion). Slower and calmer: line
  drawing → the real badge opens through an iris → "WE CODE NICELY." flips up
  letter by letter and tightens, the full stop pops in signal green, a rule
  sweeps under it → the sheet shifts slowly from ink to cobalt (2.4 s) → the
  sheet opens onto the hero. Leaves after ~4.3 s (fonts ready), capped at
  5.6 s, CSS safety net at 7 s; any key, wheel, touch or click skips it. The
  badge paints on the first frame, so it never delays LCP.
- **Hero 3D (Three.js):** an architectural model of a business's systems — a
  12×9 plan of rounded columns with landmark towers and open plots, a glowing
  signal-green AI tower, data packets moving along the streets, soft shadows
  and environment light at the top tier. It rises as the loader opens while the
  camera swings from plan view to three-quarter view. Interactive: columns
  rise and light up under the pointer; every click sends a ripple (clicks add
  up); scrolling tilts and lowers the model. Callouts appear once the camera is
  still and then track their anchors. Same tiers and fallbacks as before.
- **Contextual 3D on every inner page** (`PageHeader scene=`), lazy, paused
  off-screen, a still frame under reduced motion:
  globe (clients, contact, global impact — Raipur arcs to the markets the
  official site names), network (AI studio — signals through layers), stack
  (digital transformation, enterprises, industries, offerings — legacy layers
  under modern ones; opens on hover and scroll), cards (case studies, products
  — app screens in a fan), rings (about, FAQ, founder experience, manifesto).
- **Footer signature:** "WE CODE NICELY." as ~10–20k Three.js particles sampled
  from the real text. They assemble when the footer is reached; on hover the
  word tilts and particles near the pointer lift into depth and light up;
  every click bursts them out and they spring back. The live text stays in the
  DOM for assistive tech; tier 0 keeps the plain text.
- **Strings everywhere:** each numbered section opens with a pluckable string
  carrying its § number, page headers end with one, closing CTAs and the footer
  have one. The string is a mass–spring simulation: the pointer grabs and bends
  it, and *every* click adds another pluck. String maps re-pluck on every click.
- **Videos:** both loop silently and autoplay while on screen (browser policy
  allows autoplay only when muted), pause off-screen and in hidden tabs, and
  have a small pause control. The founders' film has a small "Sound on" pill
  (restarts it from the beginning with sound and controls). Reduced motion or
  Save-Data: no autoplay, a normal play button instead.
- **Scroll storyline (GSAP ScrollTrigger, `ScrollStory`):** below the first
  screen, blocks rise with the scroll position (scrubbed); display headings
  arrive line by line from behind masks (SplitText); ink and cobalt sections
  open from an inset card to full bleed; images drift in their frames; a
  hairline progress bar tracks the page. Nothing pins; content already on
  screen is left as rendered.
- **Smooth scrolling (Lenis):** wheel only, lerp 0.095, driven by GSAP's
  ticker so ScrollTrigger stays in sync; touch, keyboard and scrollbar keep
  native behaviour (PageDown/End verified); paused while the mobile menu is
  open; off under reduced motion; loaded after idle.
- **Cursor:** a dot and a trailing ring for a fine pointer only (never on touch,
  never under reduced motion; the system cursor is kept). The ring opens over
  links; over interactive zones it becomes a signal disc naming the gesture —
  Explore (3D), Pluck (strings), Touch (signature), Sound/Play (video),
  Open ↗ (external), Write (mailto/tel). Line colour follows the surface.
- **Magnetic buttons — saketjs.** `Saket.magnet('[data-magnetic]')` on solid
  and outlined buttons, re-bound after each route change, loaded lazily.
- **Page transitions:** a cobalt plate then an ink plate draw up with the
  destination's name, the route changes underneath (App Router `router.push`,
  so prefetching works and the loader never replays), then the plates lift
  away. Back/forward, modified clicks, new tabs, downloads, same-page anchors
  and reduced motion are left alone; a 5 s safety net always lifts the plates.
- **Why not saketjs's own `pageTransition` and `mouseFollower`:** audited in
  the package source. `pageTransition` navigates by full reload or by
  fetching and swapping HTML, which bypasses the Next.js router (it would
  replay the loader, drop prefetching and break React state). `mouseFollower`
  binds hover targets once at start (so it misses route changes) and hides the
  system cursor. Both were built natively in the same spirit; saketjs's
  `magnet` fitted as-is. Its `textStyle` loads Google Fonts, so it is not used.
- **Copy:** headings and intros rewritten to be plainer and more specific. The
  official H1s, service names, figures and client names are unchanged; no new
  claims, metrics or testimonials were added.
- **Footer:** three aligned columns (brand · conversation · offices), an
  "Index" string, a full-width navigation grid (Company in two columns), the
  particle signature, and one legal line.

---

## 4c. Phase 6: 3D art direction, homepage identity, Our Space

Plan, audit and statuses: `PHASE_6_PLAN.md`. Founding-history sources and gaps: `FOUNDING_HISTORY_SOURCES.md`.

- **One environment per page, no reskins.** New stage modules in `src/components/three/stage/`:
  `city/` (home: living city), `studio.ts` (/why-codenicely: section through a three-storey studio),
  `desk.ts` (/founder-experience: the first desk, night to dawn), `plumb.ts` (/manifesto: a block carved
  true beside a plumb line), `turntable.ts` (/clients: the clients' real business settings on one turning
  table), `door.ts` (/contact: an open studio door), `loadboard.ts` (/case-studies/vahak: loads matched to
  trucks on a highway network), `paperless.ts` (/case-studies/cashpo: documents into a phone, approval,
  disbursal; the screen is a schematic, not KarroFin's UI). The earth stays only on /global-impact.
- **Framing:** the stage runtime fits the camera to each scene's bounding box (optionally a function of the
  viewport), which fixed the cropped Services/fabrication scene at its cause instead of shrinking it.
- **Home:** `CityChapter` (pinned, built by scroll, district labels link to the matching industry or case
  study); editorial headings replace the strung headings in the sketch and people chapters.
- **Our Space:** a slow gallery: the team's prints and screens hang on brass wires and lower into place as
  each chapter arrives; planets are small, distant backdrops placed up-right of each group so they never
  cover a picture; Saturn added; damped spring camera with a speed cap; separate portrait layouts. Eyebrows
  removed; no new people, photos or categories.
- **Founding story:** `FoundingStory` on /why-codenicely with the TiE Raipur founder reel; the BusinessGarh
  reel on /founder-experience (both added at the owner's direction; confirm republishing with the producers).
- **Loader:** the wire is gone; the badge is built from its own artwork layers on real progress.
- **Footer:** particles removed; "WE CODE NICELY." rises from the bottom in type.
- **Markings:** eyebrows are plain sentence case and only where informative; `.t-label` is sentence-case
  sans (no mono uppercase); markers removed. Process-step numbers are kept because they state order.
- **Founder caricatures (G1):** waiting on photos, consent and a modelling route (see the plan, section 7).
- **Phase 6 tests run (24 Dec 2026, production build, Edge with real GPU via Playwright):** tsc and eslint
  clean; `next build` clean; 27 routes × 9 widths (320, 375, 390, 430, 768, 1024, 1440, 1920, 2560), each
  scrolled end to end: no horizontal overflow, no clipped headings, no text off-screen, no console or page
  errors (re-run at 320 and 1440 after the label restyle: clean). Reduced motion: every new scene draws its
  still frame; Our Space uses its static star field. Loader: ~2.1 s to interactive unthrottled, ~3.3 s at
  400 KB/s with 150 ms latency, progress driven by real loading. Leak test: three cycles of client-side
  navigation through ten 3D routes: heap steady at 18–19 MB after warm-up, canvas count flat. Touch was
  emulated only (no physical devices); city frame rate 60 fps at 1440 and 1920 on this machine's GPU.


## 4d. Phase 7: pages that used to redirect to the old site

Every route that sent visitors to codenicelystudio.com now has its own page in the new design, except the
blog (posts are not part of this build; the footer link still opens the current blog). Copy is transcribed
from the live pages' own published bundle into `src/content/pagesMore.ts`.

| Route | What it carries over | Functionality |
|---|---|---|
| /careers | Heading, intro, perks, values, office-based note, the five roles exactly as listed (title, team, experience, description, skills) | Each role opens; "Apply by email" opens a mail to careers@codenicelystudio.com with "Application - {role}" as the subject; general resume mail with the official subject "General Application - Resume Submission" |
| /startups | 4-step MVP process (drawn to scale on a 7-week track), what we build, two client quotes | Booking + contact |
| /scaleups | 4 strengths with answers, 4 engineering pods | Booking + contact |
| /smb | Vision items with solutions, what we build, why SMBs choose us | Booking + contact |
| /non-tech-founders | 4 help items, 4-step process (on a rail: the steps are not comparable lengths), three client quotes | Booking + contact |
| /what-its-like | 7-week journey, a founder's day (drawn to the clock), support items | Booking + contact |
| /founder-circle, /resources, /podcast | The announcement copy; the podcast's planned topics | Waitlist form → `/api/interest` → Resend to CONTACT_TO_EMAIL; 503 + honest message + mailto when not configured |
| /ai-development-company-usa, -uk, -india, -dubai | Heading, intro, highlights, all Q&A sections and FAQs | Live time difference to Raipur (US/UK/Dubai), links between markets |

Navigation: "Who We Help" now lists the five audiences in the official order with the official
descriptions; "Company" gains "What It's Like" and "Careers" (both in the official menu). The footer links
Careers, Resources Hub, Founder Circle, Podcast and every "Where we work" market internally.

Left out on purpose, for the company to confirm:
- Client figures on the older audience/location pages that contradict the case studies (GimBooks "5M+
  downloads" vs 30L+; HealthPotli "10L+ orders" vs 5L+; Vahak "50K+ transporters", "$15M+ VC funding").
  Wherever a client appears, the case-study figures are shown instead.
- Unsourced claims: "95% client success rate", scaleup benchmarks ("0.8s page load, 75% faster", "~30%
  fewer empty miles"), "40+ non-tech founders", "hundreds of founders".
- The tool names attached to each phase on /what-its-like ("AI Scoping", "AI TestPilot", …) and the
  "Complete Transparency" section, whose content is not in the published page.
- Feature lists and counters on Founder Circle / Resources / Podcast (they describe things not yet built).

Needs the company:
- Are the five careers roles still open? Should LinkedIn's "Marketing & Growth Executive (Raipur)" be added?
- /what-its-like promises a "Weekly Founder Circle, every Thursday" while /founder-circle says "coming soon".
- Blog: URL of the blog to keep linking, or posts to migrate.
- For the waitlist to deliver, the same Resend variables as the contact form must be set.

## 4e. Phase 7: loader hand-off, entrances, typography

### Loader → page (no black gap)
- Cause of the old gap: the loader root carries `data-surface="forge"`, and the global
  `[data-surface]` rule painted the root itself in forge for its whole life, so after the
  sheet faded the page stayed covered until the loader unmounted (~1.3 s of dark, then
  everything at once). `.root[data-surface] { background: transparent }` fixes it. The
  root has `pointer-events: none` in its last phases, so hit-testing never showed it.
- The page is mounted and laid out under the loader from the first paint. As the
  signature lifts (`lift`), LogoLoader adds `html.intro-open` and fires
  `cn:intro-opening`; the sheet starts dissolving 120 ms later (`glide`), so the page is
  already moving when it appears.
- Home order (StrungHero.module.css, "Entrances"): the light comes up (`.atmos`, a low warm
  light behind the headline) → the wires draw in one after another, each line rising onto
  its wire (HeroWires) → studio line (760 ms) → paragraph (980 ms) → actions (1200 ms) →
  header navigation and tools (Header.module.css, last).
- Held entrances wait on `html.intro-run:not(.intro-open)` or `html.pt-covered` (a
  transition plate); RevealObserver, the stage scenes and the page openings use the same test.

### Never hidden on failure
- Reveal hiding is keyed to `html.rv`, added by RevealObserver when it mounts (it was
  `html.js`, which the inline boot script sets even if the app bundle never runs).
- The inline boot script adds `intro-open` at 11 s if the intro is still running, the
  same moment the loader leaves on its own (CSS). Hero and header have CSS failsafe
  animations at 11 s as well. Tested with every app script blocked: all content visible.

### Entrances (first appearance), by kind of content
- Page openings (PageHeader, used by every inner page): kicker slides in from the margin;
  the H1's words rise out of masks in reading order (`splitWords`, 55 ms apart, CSS only,
  works in server components); the marked phrase is underlined once they are up; intro and
  actions settle after. Paused while covered.
- Headings below the first screen: line masks tied to the scroll (ScrollStory).
- Photographs and video: `data-reveal="media"`, a mask opening from the lower edge while the
  picture rises a little into place (`--cover`, a registered property, so the CSS path and
  the GSAP scroll path share it). No scale: a scaled picture widens the page on phones.
- Text blocks: rise and settle; `fade` for things that must not move; `clip` for plates.
- 3D stage scenes: an arrival in stageRuntime: exposure lifts from a low key and the
  camera settles in by 7.5 % over 1.9 s, after the canvas fades in; waits while covered;
  none under reduced motion.
- Returning with the back button shows the page settled (no replay).

### Typography (roles)
- Three faces, one job each: **Big Shoulders 800** capitals for claims (hero, signature,
  chapter claims, figures); **Fraunces** for statements (H1, H2, quotes, item titles);
  **Switzer** for text and interface (body, lead, kickers, captions, nav, buttons).
  Geist Mono was removed (it survived in nine places: skip link, plate URLs, footer
  clocks, sound pill, stack diagram, 404 drawing); numerals use Switzer tabular figures.
- Fraunces is set per size: xl 380 / −0.03em, l 390 / −0.024em, m 420 / −0.017em,
  s 440 / −0.01em (largest lighter and tighter, smaller heavier and more open).
- Lead text −0.006em; nav 15 px; no text below 12 px in live components.
- Fallbacks: next/font generates metric-matched fallbacks (Fraunces against Times New
  Roman, the others against Arial) and preloads the faces; on first loads the fonts are
  in before the loader leaves (it waits on `document.fonts.ready`).

## 5. Content: sources and integrity

All copy lives in `src/content/`. Every file header cites the official page it
was transcribed from (codenicelystudio.com, as published in 2026). Nothing in
the site states a fact, figure, client, testimonial or outcome that is not on
the official site or in the supplied media.

**Conflicts on the official site, resolved conservatively (please confirm):**

| Item | Official site says | Used here |
|---|---|---|
| GimBooks downloads | 50L+ (case-study header) and 30L+ (Business Impact) | 30L+ |
| HealthPotli orders | 10L+ (header) and 5L+ (Business Impact) | 5L+ |
| Years in business | "7+ years" and "9+ years" | "Since 2017" |
| Inbound leads | "200+" (home) and "300+ in 2024" (offerings) | Not stated |
| Reply time | "within 24 hours" (form) and "within 48 hours" (meta) | Not stated |
| MVP speed | "2–4 week MVP" (comparison) and "6-week MVP" (FAQ, manifesto) | 6 weeks only, where the page states it |

**Deliberately not used:** "95% client success rate"; "₹100Cr+ value created";
an unattributed Founder Experience outcome ("a solo founder … in 21 days");
Founder Experience hero counters; product numeric claims ("60%", "500+ users",
ratings); the property-management industry's second proof item (a placeholder
on the live site).

**Composed pages and structural labels.** `/ai-studio` on the live site has
almost no copy of its own, so it is composed from official copy elsewhere: the
AI pillar ("AI Integration & Automation"), the AI offerings and the AI products.
A few section labels on the services and company pages are structural, not
official copy, and should be reviewed: "Where the work gets stuck today",
"Fixed price, weekly demos, and you own it.", "Before you call", "How a first
project runs", "AI offerings", "AI-powered products", "What each product
covers". Unverifiable percentages in the live bundles ("80% reduction", "95%
accuracy", "40% faster", "60% improvement", "40% reduction") are left out.
The enterprise steel engagement reads "12 months development", as in the live
`/enterprises` bundle.

**Ownership wording.** SteelOS is described with the official "Our own
product". RecruitNicely and PerformNicely as "CodeNicely product". OutPilot is
shown as it is listed ("OutPilot by Banyan", getbanyan.co) without claiming who
owns or operates it. **Please confirm the relationship wording for each product.**

---

## 6. Assets

| Asset | Source | Where used | Status |
|---|---|---|---|
| `public/brand/codenicely-badge.webp/png` | `media/logo1.webp`, background removed (geometry unchanged) | Header, footer, loader, JSON-LD | Supplied logo |
| `src/app/icon.png`, `apple-icon.png` | Official live favicon | Browser icons | Official |
| `src/app/opengraph-image.jpg` | Official live OG image | Social cards | Official |
| `public/media/founders-message.mp4` | `media/linkedin-video.mp4` (205 s) | Home, About | Supplied |
| `public/media/founders-poster.webp/jpg` | Frame at 19.2 s of the same video | Video poster | Derived |
| `public/media/team-moment.mp4` | `media/linkedin-video (1).mp4` (2.3 s) | Home, About | Supplied |
| `public/media/team-moment-poster.webp` | Frame at 2.25 s | Clip poster | Derived |
| `public/media/team-five-years.webp` | `media/cn.webp` | About | Supplied |
| `public/media/founder-reel-tie-raipur.mp4` (+ poster) | `media/Video-20520.mp4` (64 s, 720 × 1280, reel by TiE Raipur) | About (founding story) | Supplied; confirm republishing with TiE Raipur |
| `public/media/founder-reel-businessgarh.mp4` (+ poster) | `media/Video-96533.mp4` (75 s, 720 × 1280, reel by BusinessGarh) | Founder Experience | Supplied; confirm republishing with BusinessGarh |

**Needs approval or supply before launch**
1. **Captions / transcript for the founders' video** (WCAG 1.2.2). Drop a
   WebVTT file in `public/media/` and set `foundersVideo.captions`.
2. **Product screenshots** — none supplied; products use typographic sheets.
   `Product.screenshot` is ready for them.
3. **Client logos** — none supplied or approved; client names are typeset.
4. **Testimonials** — the four quotes are verbatim from the live site; confirm
   consent still stands for the new site.
5. **Team photo and clips** — confirm everyone pictured is happy to appear.
6. **Privacy policy** — it names Google Analytics, Cal.com and Google Fonts. This
   build has no analytics, self-hosts its fonts, and (once configured) sends
   form mail through Resend. Legal should update the processor list before
   launch.
7. **Product relationship wording** (section 5).

---

## 7. Performance and accessibility measures

Budgets (from `research/08-synthesis.md`, proposed there, not invented here):
LCP ≤ 2.5 s on mid mobile/4G with the DOM headline as LCP; CLS < 0.1;
INP < 200 ms; initial JS ≤ ~180 KB gzip before the 3D chunk; 3D chunk lazy
(ceiling ~273 KB gzip); DPR ≤ 1.5; render only while visible; static poster on
the low tier and under reduced motion; video `preload="none"` with a poster.

- The H1 is static server-rendered text, painted with the first frame.
- three.js is a separate chunk, imported only after the tier check; never for
  tier 0 or the loader.
- Videos never preload their data until needed; posters are WebP.
- Fonts self-hosted with `display: swap`; images through `next/image`.
- Skip link; `main` focus target; visible focus rings (signal on dark surfaces);
  keyboard dropdowns (Escape returns focus); mobile menu is a modal dialog with
  a focus trap, scroll lock and focus return; reduced motion respected
  everywhere; decorative SVG/WebGL `aria-hidden` with text equivalents.
- Nothing above the fold waits on JavaScript: page-header text and any heading
  that can sit in the first viewport are rendered visible (no reveal), so the
  LCP element paints with the first frame.
- GSAP (≈27 KB core + 17.5 KB ScrollTrigger, gzip) is fetched on demand by the
  effects that use it; until it arrives, string maps draw their resting state.
- Form: real labels, `aria-invalid` + `aria-describedby`, an error summary
  that takes focus on submit, status announced, no layout shift under the
  submit button while fixing fields.

(Section 8 records what was actually measured.)

---

## 8. Testing performed

All results below are from the **production build** (`next build` + `next
start`) on one Windows 11 machine, in Microsoft Edge (Chromium) driven by
Playwright. Scripts lived outside the repository. Nothing here was run on a
physical phone or tablet, or in Firefox or Safari.

**Build and static checks**
- `npm run build`: passes; 35 static pages, `/api/contact` dynamic, proxy present.
- `npx eslint .` and `npx tsc --noEmit`: no errors.

**Route sweep:** 26 routes × desktop 1440 / tablet 834 / mobile 390 = 78 page
loads, then the same 78 again with `prefers-reduced-motion: reduce`. Every load
had:
- the expected status (404 for an unknown URL);
- exactly one `h1`;
- no horizontal overflow;
- no console errors or page errors;
- no images without `alt`;
- no text in blue/purple or signal-green-on-paper (computed colours; the audit
  was self-tested against planted violations).

**Links:** all 37 internal links return 200, and all 12 in-page anchors exist.
Unknown slugs (`/case-studies/nope`, `/industries/nope`, deeper paths) return
404. `/about`, `/about-us`, `/leadership` and `/team` return 308 to the right
place.

**Performance:** CDP throttling with 4× CPU and 9 Mbps / 60 ms RTT.

| Page | LCP (element) | CLS | Worst interaction |
|---|---|---|---|
| Home, mobile | 896 ms (hero H1) | 0 | — |
| Home, desktop | 808 ms (hero H1) | 0 | 64 ms (string-map click) |
| Contact, mobile | 652 ms (H1) | 0 | — |
| Case study, mobile | 720 ms (H1) | 0 | — |
| About, mobile | 328 ms (mission heading) | 0 | — |

- **Every route, both viewports, throttled:** worst LCP 804 ms (mobile) and
  688 ms (desktop); no LCP element waits on a reveal.
- **First-load JavaScript (gzip):** 208.5 KB on `/` and about 205 KB elsewhere.
  That is **over the ~180 KB target**. About 170 KB of it is the framework
  itself (React DOM, the Next.js router and runtime); the app's own share is
  about 38 KB. Before this round it was 281 KB: GSAP was moved to on-demand
  loading, SplitText was removed, Motion's features were made async, and the
  page transition became CSS.
- **3D chunk:** 134 KB gzip, lazy, not referenced by the initial HTML.
- **Earlier measurement before fixes:** contact and case-study LCP were about
  3.3–3.5 s because the page-header H1 waited on the reveal system. That is
  fixed, and the numbers above are after the fix.

**Interaction tests**
- **Keyboard:**
  - Tab order runs skip link → logo → nav → dropdowns → "Talk to us".
  - Dropdowns open with Enter; Escape closes them and returns focus.
  - The skip link focuses `main`.
  - The mobile menu is a dialog: focus stays inside across 30 tabs, and Escape
    closes it and returns focus to "Open menu".
- **Contact form:**
  - An empty submit moves focus to the error summary and marks the 5 required
    fields.
  - A corrected submit POSTs, gets `503 not_configured` (no credentials here),
    and shows the honest "not sent" notice with a pre-filled email link.
  - API checks by curl: 422 invalid, 415 wrong content type, 403 cross-origin,
    200 for a filled honeypot (silently dropped), 503 unconfigured.
  - **Real delivery through Resend was not tested** (no credentials).
- **Fallbacks:**
  - With WebGL disabled the hero shows the SVG poster, three.js is never
    downloaded, and there are no errors.
  - (Revision 2) The loader runs on every full load and reload, on any page,
    and never on client navigation.
  - Under reduced motion the sweep passes with the static poster.
- **Motion and strings:**
  - String maps re-tension on click (mouse and keyboard) and update
    `aria-pressed` and the detail panel.
  - WordFill scrubs word colours.
  - The founders' aperture opens from `circle(22%)` to `circle(75%)` on scroll.
  - Client voices change on Next.
  - Client-side navigation runs the CSS page settle; the first load does not.
- **Founders' video** (desktop and mobile):
  - No video bytes are requested before play.
  - Play starts it with sound, shows native controls and moves focus to the
    video.
  - After navigating away and back it is stopped.
- **Visual review** (screenshots, desktop and mobile): home, reduced-motion
  poster, a case study, About, footer signature at 1440 and 390, team clip.

### Revision 2 (production build, `next start`, Edge via Playwright)

- `tsc --noEmit` and ESLint: clean. `next build`: passes, 35 static pages.
- **Route sweep:** 26 routes × desktop / tablet / mobile = 78 loads, all OK
  (status, one H1, no images without alt, no forced horizontal scroll, no
  blue/purple text, no signal green on cream). Same 78 under reduced motion:
  all OK. 37 internal links + 12 anchors: no problems.
- **Loader:** runs on full load and reload of `/` and `/contact`, not on
  client navigation. Frame capture (timestamps from `performance.now()`):
  drawing at 1.2 s, signature flip 1.5–2.5 s, dot and rule ~2.8 s, the ink →
  cobalt shift visible from ~3 s to ~4.7 s, then the sheet opens.
- **LCP** (unthrottled repeat runs on the pages that were slow on a cold
  server): desktop 140–724 ms, mobile 128–164 ms. The first cold pass showed
  outliers up to 4.2 s on first hits after a restart; they did not reproduce.
- **Initial JS** on `/`: 214.8 KB gzip in 11 scripts (was 208.5 KB).
- **Strings:** 13 strings on home; 4 of 4 consecutive plucks respond; string
  map re-plucks on 3 of 3 repeated clicks.
- **Videos:** both play muted and looped on screen; the team clip pauses when
  scrolled away; "Sound on" unmutes, restarts and shows controls.
- **Lenis:** PageDown and End scroll natively with Lenis active (0 → 710 →
  bottom).
- **Page transition:** traced frame by frame: plates cover in ~0.7 s, route
  changes underneath, plates lift; the overlay ends hidden and inactive.
- **Keyboard, form (honest 503 notice), no-WebGL fallback:** pass as before.
- **Visual review:** loader frames; hero at 1440 and 390; scrubbed reveals,
  line masks and plate curtains while scrolling; client marquee; context
  scenes on AI studio, clients, offerings, about; footer particles at rest,
  on hover and on click; transition frames.
- Fixed during this round: the header read the page colour while the loader
  covered it (light text on light pages) — it now re-reads as the intro opens
  and ends; GSAP misread the plates' CSS translate (now set by GSAP only).

---

### Revision 3, Phase 1 (2026-12-23)

The plan is in `REVISION_3_PLAN.md`. One fix shipped in this phase:

- **Header colours after page transitions.** The header sampled the surface under itself while the transition plate
  covered the page, and never re-read it, so it showed cream text on light pages after any client-side navigation.
  It now looks through elements marked `data-overlay` (loader, plates, cursor, mobile menu) and re-reads on
  `cn:transition-end`. Checked on the production build:
  - 13 routes, direct load and client transition, at 1440 px and 390 px: 50/50 correct, against 22/24 wrong before;
  - scrolling through `/`, `/clients` and `/why-codenicely`: 60 samples, 0 mismatches.

### Revision 3, Phase 2: identity (2026-12-23)

Approved direction: **Foundry**, with oxidised green (patina) kept as a rare accent.

- **Palette** (`app/globals.css`): ink, bone, carbon, forge, ember, brass, patina. Surfaces are now `bone`, `bone-2`,
  `carbon`, `forge` and `patina`; the old `paper`/`ink`/`cobalt` names are gone. Buttons take per-surface variables
  (`--btn-bg`, `--btn-fg`, `--btn-wipe`, `--btn-wipe-fg`), so nested surfaces never pick the wrong colours. Measured
  contrast is listed in the header comment of `globals.css`. Ember is never used for small text on bone; text uses
  `ember-text` (5.4:1) there.
- **Type:** Fraunces (variable, upright only; no italic file is loaded and `em`/`i` render upright) for display,
  Switzer for text, Geist Mono for the few remaining labels. Captions (`.t-note`) are Switzer in sentence case;
  mono uppercase is kept for section eyebrows and footer column labels only. Straight apostrophes in copy were
  replaced with typographic ones (100 places; wording unchanged).
- **Prototype markings removed:** sheet title blocks, section numbers, catalogue numbers on lists (services,
  industries, clients, case studies, pillars, offerings A–G, FAQ §), "Sheet 00" in the loader, "Next sheet" in the
  transition. Numbers stay only where they are a real sequence: process steps, the manifesto's numbered beliefs,
  legal clauses and the testimonial counter.
- **Cast type** (`components/motion/CastType.tsx`): the one typographic signature, used at most once per page
  (home products heading, offerings process heading, leadership heading, manifesto promise). The line enters as
  an outline and an ember band rises from each line's baseline, cooling to ink. Pure CSS (`@property` + the shared
  RevealObserver); filled by default without JS, under reduced motion and in forced colours.
- **Patina** is used once: the manifesto's promise section.
- **Fixes found while inspecting the rendered pages:** an italic on the active string-map item (now heavier
  upright with an ember underline); the static hero drawing had lost its line colours in the token rewrite
  (`--scene-line`/`--scene-accent` restored); the footer signature overflowed at 390 px because Fraunces' optical
  size widens small text (now pinned to `opsz 144`); a stray space after the testimonials' opening quote.
- **Checks run on the production build** (`next build` + `next start`, Edge via Playwright):
  - `tsc --noEmit` clean, ESLint clean, build OK (35 pages);
  - all 19 routes at 1440 px and 390 px, captured and read: no page errors and no horizontal scroll;
  - header colour regression (same 13 routes, direct load and client transition, both widths): 50/50 correct;
    scroll sampling on `/`, `/clients` and `/why-codenicely`: 55 samples, 0 mismatches;
  - cast type captured mid-pour with motion on (outline, then the pour, then settled ink);
  - loader and page-transition frames: carbon ground, unaltered logo, ember accents;
  - footer signature: width/size ratio now 7.58 at 1440 px and 7.60 at 390 px (it was 8.37 at 390 px before
    the fix, so it overflowed).
  Not rerun in this phase: the contrast sweep script (it still encodes the Revision 2 colour rules and needs
  rewriting for Foundry), plus the keyboard, form-fallback and gzip-budget checks. They're scheduled for Phase 8 QA.

### Revision 3, Phase 3: interaction foundations (2026-12-23)

Changes:
- **Loader driven by real readiness.**
  - Files: `app/layout.tsx` boot script, `components/brand/LogoLoader.tsx` and `.module.css`, `lib/readiness.ts`.
  - Before hydration, the boot script moves `--ld-p` from scripts loaded and `readyState`, up to 0.6.
  - After hydration, the loader owns the rest: fonts, the first viewport's eager images, and anything a
    component registers with `trackReady()`. The hero scene registers itself, capped at 900 ms.
  - It leaves as soon as everything has settled. Every visual step is a function of `--ld-p`; there is no
    minimum time.
  - Ceiling: 8 s from navigation start. Any key, wheel, touch or click skips it.
  - Client navigations never replay it.
- **Page transitions ("sheet change").** Files: `components/motion/PageTransition.tsx`, `.module.css`.
  - Two plates (forge, then carbon) rise beneath the header, at z 45 under the header's 50, carrying the
    destination's name.
  - `router.push` fires once the page is covered (~0.6 s). The plates lift after the new route has painted.
  - The header takes the plate's colours while the plate's edge is past its middle (measured each frame,
    not timed).
  - New entrances are held while the page is covered and released on `cn:transition-lift`
    (`RevealObserver`).
  - The desktop dropdown now closes on click.
- **Hydration safety.**
  - `lib/hydrated.ts` is shared.
  - `ScrollStory` splits headings only after they have hydrated. This fixes a production-only React #418 on
    throttled loads of `/`.
- **Footer particles** (`components/brand/signatureRuntime.ts`; same shader, colours and burst):
  - Engagement comes from distance to the actual ink, using an 8 px occupancy grid of the sampled glyphs.
    `reach` is 0.15 × font size, so word gaps and the empty line box do nothing.
  - 110 ms hover intent, so sweeping across the letters doesn't fire.
  - Presses burst only on the letters. The scroll listener re-tests a still pointer.
  - Smaller, local depth ripple.
- **Cursor: Caliper** (chosen by the user from `../cursor-study/`). Files: `components/motion/Cursor.tsx`,
  `.module.css`.
  - At rest: four 7 px corner marks (18 px frame, 72% strength) around a 4 px ember point.
  - Links and buttons up to 520×140: the marks snap to the element's bounds +6 px each side, in ember. They
    follow the saketjs magnet.
  - Larger linked cards: a 44 px ember frame at the pointer, labelled "View" if the card has a picture.
  - Photographs and silent video (≥160×120): a 64 px bone viewfinder with a hairline shadow, no label.
  - The founders' fallback play button: a play triangle with "Play".
  - 3D scenes: a 40 px frame turned 45°, "Explore". Strings: 36×12 jaws, "Pluck". Footer signature: small
    ember marks.
  - Hidden over text fields and videos with native controls.
  - Text layered over a scene (`data-cursor-quiet`, the hero copy) keeps the quiet marks, so no label covers
    it.
  - Press closes the marks in by 12%.
  - One rAF loop with frame-rate-independent smoothing, which stops when settled. Scroll and route changes
    re-read what is under a still pointer.
  - The system cursor is kept; the follower takes no pointer events. It is off for touch, reduced motion and
    forced colours.

Checks (production build, Edge via Playwright, 2026-12-23):
- `tsc`, ESLint and `next build` are clean.
- **19 routes at 1440 and 390:** no console errors, no horizontal scroll.
- **Nav surface regression:** 50/50 correct. Scroll sampling: 55 samples, 0 mismatches.
- **Transitions (/→/manifesto, /contact→/, /manifesto→/offerings, mobile /→/contact, /contact→/industries):**
  - Route changes at 600–625 ms; lift at 610–810 ms; end at 1.36–1.57 s. No errors.
  - The header switches with the plate edge, both on cover and on lift.
  - Mobile menu → link: the menu closes, the transition plays, and `intro-done` is kept (no loader replay).
  - Back/forward: no transition.
  - Reduced motion: no loader, no plates.
- **Loader timings:**
  - Unthrottled: `/contact` ready at 811 ms, done at 1.74 s; `/` ready at 668 ms, done at 1.89 s.
  - Throttled (150 ms, 1.6 Mbps, 4× CPU, no cache): ready follows hydration (5.5 s on `/`, 3.8 s on
    `/contact`).
  - Frames at progress 0.15 / 0.4 / 0.7 / 0.9 / 1 were inspected.
- **React #418:** 0 occurrences in 5 throttled loads of `/` after the fix.
- **Footer particles** (mean pixel change in the signature crop; noise floor 5.4):

  | Pointer position or action | Change |
  |---|---|
  | Outside the wrap | 6.3 |
  | Word gap | 6.9 |
  | Fast sweep, then resting in a gap | 4.4 |
  | Press in a gap | 1.7 |
  | Within 10–14 px of a stroke | ~15.5 |
  | On a letter | 16.1 |
  | Press on a letter | 18.3 |

### Revision 3, Phase 4: Drawn Wire (2026-12-23)

Direction approved from the local study (`direction-study/`):
- Type system A, Mill: Big Shoulders for claims, with Fraunces and Switzer.
- Both new headlines.
- Steel and the Raipur region as the grounding.
- Sound available but off by default.

**One wire engine** (`src/lib/wire/`) drives every string on the site.
- `wire.ts` simulates a damped 1-D wave equation. Each wire rings at the same pitch whatever its length on screen, high modes die first, and it rests exactly on the line once settled.
- `stage.ts` manages the canvas, pointer, touch and scroll.
  - Mouse and pen: the wire catches, stretches and slips off.
  - Touch: a tap plucks the nearest wire; changes in scroll speed swing the wires.
  - Reduced motion: wires are drawn still.
  - The loop sleeps when nothing moves or the stage is off screen.
- `strung.ts` carries letters on a wire. Each letter is its own server-rendered box, and a zero-size baseline marker puts the wire exactly on the type's baseline.
- `sound.ts` is a Karplus–Strong pluck. It is off by default; the header's sound toggle (`SoundToggle`) turns it on, and the choice is remembered (`cn-sound` in localStorage).

**Loader** (`LogoLoader`), still driven only by real loading progress:
- A die draws a wire across the screen at that progress, and WE CODE NICELY. (Big Shoulders) lights letter by letter as the die passes.
- The badge opens through the old iris, at the spot the header logo will occupy.
- Captions list the real tasks as they finish: Loading the page, Setting the type, Stringing the wires, and Developing the photographs where the first screen has images.
- CSS draws everything from the first paint; after hydration a canvas wire takes over.
- On ready, the wire rings, the signature lifts away, and the wire glides to the hero's first wire (on other pages, to under the header, where it fades). Then the page opens.
- Kept from before: skip by key, wheel, touch or click; the 8 s ceiling; the 9 s CSS safety net.

**Home** (`src/app/page.tsx`, chapters in `src/components/home/`):
- **Opening:** `StrungHero` sets the official headline in four lines, each on its own wire, sized to fit the screen. The stance section slides over the sticky hero while the wires go slack.
- **How it starts:** "Every system starts as a sketch.", strung, with a photograph and the official four transformation steps.
- **What we do:** the existing 3D systems model, moved out of the first screen. It now builds with the scroll (`HeroScene build="scroll"`, `scrub()`), followed by the six pillars.
- **Where it runs:** five full-screen photo plates (steel, freight, health, communities, small business) and a "Far from Raipur" plate.
  - The plates stack natively, each holding before the next slides over and sinks it (scroll-driven CSS where supported).
  - Every client named, and what was built for it, comes from the official site.
- **Products:** the cast heading is kept. Plates show each product's public site, and the string map follows.
- **Proof:** the work map, and the 22 client logos hung as tags on wires. Clients without a logo are listed by name. The logo tags replace the home-only name marquee.
- **People:** "Built by people you can meet.", strung, with the team photo and team clip hung as prints, then the reasons and principles.
- **Founders, client voices and close:** unchanged. The closing wire now sits at the bottom of the close, tied off with the ember full stop above the footer particles.

**Shared:** `TensionRule` now runs on the wire engine. `StrungHeading` and `StrungWires` serve strung headlines, `HangingWires` serves tags and prints, and `WorldPhoto` serves the photographs.

**Assets and content:**
- The 12 photographs are credited in `public/world/CREDITS.md`, which also covers the client logos and product captures.
- Client records added to `content/company.ts`: `clientLogos`, `internationalClients`.
- Industry plates are in `content/world.ts`.

**Tested** on the production build (`next start`) in Edge, driven by Playwright:

- **Sweep:** 21 routes at 10 sizes (320×640, 375×667, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440), checked at the top of the page and again after scrolling through it.
  - Results: no horizontal overflow, no console or page errors, no text past either edge.
  - Flags that are not defects: a label that is hidden from view on large screens by design, and photographs scaled for parallax inside frames that clip them.
- **Fixed during testing:**
  - The why-codenicely comparison table overflowed by 11 px at 320 px (this predated Phase 4). The cells are tighter on narrow screens now.
  - The hero's letters were never re-rendered after the entrance.
  - The industry plates had no hold.
  - A three.js deprecation warning: PCFSoftShadowMap is now PCFShadowMap.
- **Hero:** checked at 320×568, 768×1024, 1024×768, 1366×768, 2560×1440 and 844×390 (a phone in landscape). Every line is inside both edges. On short screens the opening is taller than the screen and scrolls until its bottom is in view before the next chapter covers it.
- **Interaction and motion:**
  - Loader-to-hero handoff: checked at 1440 and 390, frame by frame.
  - Page transition into home: the entrance plays as the plates lift.
  - Reduced motion: no loader, and every strung line is visible and still.
  - Touch: a tap on a hero wire sets the letters swinging.
  - Sound toggle: off by default, on when clicked, and the choice is stored.
- **Frame timing** while scrolling the whole home page (60 px per frame, a deliberately harsh scroll):

  | Device | CPU throttle | Median | p95 | Frames over 50 ms |
  |---|---|---|---|---|
  | Desktop | 1× | 16.7 ms | 17.3 ms | 4 |
  | Desktop | 4× | 16.7 ms | 33.5 ms | 6 |
  | Phone (390) | 4× | 16.7 ms | 33.4 ms | 3 |

**Unused after this phase, kept:** `components/hero/Hero.tsx` (the previous opening) and `ClientMarquee`.

### Revision 3, Phase 5: 3D world, Our Space, remaining features (2026-12-24)

Plan and statuses: `PHASE_5_CHECKLIST.md`. Credits for every external model, HDRI, texture and media file: `public/CREDITS.md`.

**Built:**

- **Loader.** The wire traces the real badge (outline, C ring, N, rule) in step with real progress, over the unchanged raster artwork. The finished badge then flies to the header logo's exact position and stays until the header has faded in beneath it. `cn:intro-done` fires at the same moment as before, so no wait is added. Measured: the hero's first line starts rising in the first frame of the hand-over.
- **Purpose-built scenes** (stage modules in `components/three/stage/`):
  - `devices`: Our Products. An oak desk, with the four public product captures on an unbranded display and laptop.
  - `pipeline`: AI Studio and CashPo. Document processing on a conveyor.
  - `assembly`, `migration` and `enterprise`: Offerings, Digital Transformation and Enterprises.
  - `shop` and `pharmacy`: GimBooks and HealthPotli.
  - The four industry scenes and the Earth come from earlier in the phase.
  - Industries index: photographs instead of 3D.
  - FAQ: the 3D is gone; a tension rule sits above each topic.
- **Our Space** (`/our-space`). A full-screen WebGL journey through CodeNicely's own photos and videos, with a still gallery for mobile and reduced motion. There is a viewer with arrow-key stepping, and the page is linked from the menu, footer, About page and home page.
- **Assistant.** `/api/assistant` plus the header "Ask" sheet and an inline chat on `/contact`. The environment variables are listed above. The flow is draft-only: nothing is sent until the visitor presses "Send to the team".
- **Attribution.** Solar System Scope's CC BY 4.0 maps are credited under every Earth, on /clients, /contact and /global-impact, and on the last chapter of Our Space.

**Found and fixed in the regression:**

- **WebGL contexts leaked across client-side navigation.**
  - Cause: with Cache Components, Next keeps visited routes mounted but hidden, so each disposed renderer kept its context until garbage collection. After one loop through the 3D pages, Edge logged "Too many active WebGL contexts" and began dropping the oldest. `chooseTier()` also left a probe context behind on every call.
  - Fix: scene components now render an empty host. Each mount gets a fresh canvas from `lib/webgl.ts` `mountCanvas` and removes it on cleanup. Runtimes free the context with `WEBGL_lose_context` the moment they are disposed. The probe now runs once and is freed straight away.
  - After: two loops through 16 routes left 0 orphaned contexts and produced no warnings. Going back to a route brings its scene back live, in both the production and dev (StrictMode) builds.
- **Our Space viewer.** The base reset had removed the modal's auto margins, so it sat top-left with the caption against the screen edge. It is now centred and sized from the media's aspect ratio. The caption matches the media width and stays inside the viewport from 320 × 640 upwards.
- **Our Space effect lint error.** A synchronous `setState` inside an effect is now deferred to the next frame.

**Verified on the production build** (`next build` + `next start`, Edge with the GPU enabled, via Playwright):

- `tsc`, `eslint src` and `next build`: clean.
- **Sweep.** 27 routes, including all case studies and industries, Our Space and a 404, at 10 sizes: 320×640, 360×780, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 and 2560×1440. That is 270 page loads, each through the loader and scrolled top to bottom.
  - 0 horizontal overflow, 0 text outside the viewport, 0 clipped headings, and 0 console or page errors. The only console line is the expected one on the 404 test.
  - Every route answered 200, and the 404 page answered 404.
  - Pages were ready after the loader in 1.8 s median and 5.8 s at most, with five browsers running in parallel.
- **Reduced motion.** At 1440 and 390 on nine routes, the loader was skipped (`intro-skip`), the home hero showed its poster and Our Space switched to its still mode, with no errors.
- **Viewer.** Opened from the keyboard; arrow keys step through the set; Escape closes it and returns focus to the print.
- **APIs.** `/api/assistant` without a key returns 503 `not_configured`. `/api/contact` with an empty body returns 422 with the field errors. The brief-confirmation flow was checked earlier in the phase with a mocked stream: 0 posts before "Send to the team" and 1 after.
- **Frame timing** while wheel-scrolling each 3D route:

  | Device | CPU | Median | p95 | Frames over 50 ms |
  |---|---|---|---|---|
  | Desktop | 1× | 16.7 ms on every route | ≤ 17.2 ms | 0–4 |
  | Desktop | 4× | 16.7 ms | 33.3–33.5 ms; home 50 ms | 5–7; home 15 |
  | Phone (390) | 4× | 16.7 ms | ≤ 33.4 ms | 0–3 |

  This method (a 120 px wheel step every 50 ms) differs from Phase 4's, so the numbers are not directly comparable. The home page is the heaviest at 4×, with its hero scene, Earth and strung type all active.

**Not verified:**

- Touch was emulated only. The sweep ran with touch enabled below 768 px, but no gestures were replayed.
- No real phones and no Safari or Firefox.
- The assistant was not tested against the live API, because there is no key.
- Contact delivery was not tested, because there are no Resend credentials.

### Rattle headings: the layout-shift test (2026-12-25)

One heading (Founder Experience, 1440 px) failed the earlier rattle test. We checked whether the animation or the measurement was at fault. The cause was the measurement; the effect was not changed.

- **The animation leaves nothing behind.** Rattle uses the Web Animations API on the individual `translate` and `rotate` properties, with no `fill`. When it ends, no inline style or animation stays on the words.
- **Why the first test failed.** It grouped `Range.getClientRects()` by line top. Those rects include the border boxes of the inline-block word wrappers (`.rt-w`), whose tops differ by about 10 px from the text runs inside them. In the failing case the wrappers were measured "after" but not "before", so the line counts disagreed even though the heading box was identical.
- **Second attempt (glyph test).** It compared text-node glyph rects and a pixel diff of the heading at rest. This test still flagged sub-pixel moves (≤ 0.06 px) and a few hundred anti-aliased edge pixels. Both came from two causes, and neither is motion:
  1. Its "before" snapshot was taken before the first hover. The first touch wraps each word in an inline-block once, and Chrome places inline boxes on a 1/64 px grid, so later words in a line move by 1/64 to 4/64 px.
  2. On /clients the "before" snapshot was taken while the heading's opening `rw-rise` reveal was still running.
- **A control run.** Two snapshots with no hover changed 0 pixels. Every hover cycle after the first one changed 0 pixels.
- **Corrected test (`rattle3`).** It waits until the heading's own animations have finished, wraps the words with one warm-up hover, then measures a clean cycle with exact checks:

  | Check | Result |
  |---|---|
  | Glyph rects | Within 0.25 px |
  | Next block position | Unchanged |
  | Page height | Unchanged |
  | Changed pixels at rest | 0 |

  It passes **24/24** cases: six headings × 390/1440 px × motion and reduced motion. The touch tap plays it once.
- **First-touch rounding.** The test reports the one-time wrap rounding separately: 0–0.062 px (well below what a screen can show). No change was made to Rattle.

## 9. Known limitations

- **No physical devices were available.** Mobile and tablet checks ran in
  Microsoft Edge (Chromium) device emulation via Playwright; touch, real GPU
  throttling and iOS Safari were not tested. Firefox and Safari were not tested.
- Founders' video has no captions yet (asset dependency, above).
- The rate limiter is in-memory, per instance.
- First-load JS is ~215 KB gzip on `/` against a ~180 KB target; the gap is the
  framework plus the small motion layer (section 8). GSAP, SplitText, Lenis,
  saketjs and Three.js all load on demand.
- saketjs bundles its own copy of GSAP (it is only fetched for the magnetic
  buttons, after idle, on fine-pointer devices).
- The 3D scenes and particles were checked in SwiftShader (software WebGL);
  real-GPU frame rates were not measured on devices.
- Contact-form delivery is built but untested end to end until Resend
  credentials and a verified sender domain exist.
- Founders' video was played for a few seconds per viewport, not watched end
  to end; it has no captions track until a WebVTT file is supplied.
- Next.js logs a CSS-preload warning on some client navigations (a framework
  message, not an app error). In development only, React may warn about
  hydration if a browser extension edits the DOM; the production sweep showed
  none.
- Under Cache Components a page's own `notFound()` streams with status 200 (with
  `noindex`); `src/proxy.ts` returns real 404s for the two dynamic route groups.
  Keep its slug lists in step with the content files.

## Performance pass and hidden scrollbar (27 Dec 2026)

- Scrollbars are hidden site-wide (`globals.css`, base layer); scrolling,
  keyboard and touch are unchanged. Owner's call.
- Production renderers skip `checkShaderErrors` (it forced a synchronous
  shader-log read per program).
- Stage scenes: shader compile covers hidden parts too, uniform/attribute
  lookups run in idle slices, HDR decode and PMREM are split into separate
  idle tasks, decoded HDRs are shared, and a settled scene drops to ~30 fps
  until the pointer, scroll or a cue wakes it.
- The low-FPS watchdog now updates shadows every 4th frame instead of
  recompiling every material.
- The header's surface check under the logo is throttled to ~11 reads/s.
- Our Space planet compiles its shaders and uploads the texture before it is
  shown; context scenes start loading 60% of a viewport ahead.
- Measured in Edge on this laptop (AMD Radeon 840M), production build, 1440 px:
  worst frame on /why-codenicely 450 → 67 ms; /offerings jank frames 11 → 4;
  script time down about a quarter on every page. With a warm browser cache the
  worst frames are ~470 ms on `/`, ~220 ms on /offerings and ~320 ms on
  /our-space; what remains is the per-scene environment prefilter (PMREM) and
  first-visit shader compile on Windows/D3D. Not measured on physical phones.

## Typography and motion upgrade (27 Dec 2026)

See `docs/CREATIVE_DIRECTION.md` (page-by-page blueprint), `docs/TYPOGRAPHY_SYSTEM.md`, `docs/MOTION_LANGUAGE.md` and `docs/REFERENCE_ANALYSIS.md`.

**Where the code is:**
- `components/motion/ScrollStory.tsx`: heading voices, lead lines, handoffs.
- `globals.css`: "Heading voices, handoffs", "Drawn lists", "Answering rows", `.link-u`.

**Font facts (measured in Edge):**
- Fraunces SOFT 100 widens a line by 1.8%, so it is never animated on text that can wrap.
- WONK is width-neutral.
- SplitText `chars` (inline-blocks) loses kerning: −3.1% width. Character effects therefore use inline spans.

**Behaviour:**
- Voices never apply to a heading that is on screen at load (the existing ScrollStory rule).
- Handoffs are one per page at most. They are transforms and opacity only: no pin, no sticky.

## Static art-direction review (27 Dec 2026)

Full report: docs/VISUAL_AUDIT.md (34 routes, three weakest areas each, priorities, before/after images in docs/visual-audit/).

- Case studies: Challenge and Solution as a cols 1–5 / 7–12 split; business impact as a figure-led `Ledger` (leading published figure in display-m on a subgrid column; wording parsed, not edited); technical achievement as a quieter list.
- `Pairs`: one-line answer lists (careers, non-tech-founders, podcast) set at text-lead in the main ink on the title baseline. Long-answer lists unchanged.
- Proposed, not implemented: page-specific variant of the repeated "Products we have built" block (7 routes); primary/secondary split for offerings and our-products lists. Mobile footer length documented only.

## Information storytelling (27 Dec 2026)

Brief: "Awwwards-Level Motion, Typography & Interactive Storytelling". The audit, proposal, implemented status, deviations and verification are in `docs/STORYTELLING_PROPOSAL.md`. The pattern reference is in `docs/MOTION_LANGUAGE.md` §3.4, and before/after sheets are in `docs/storytelling/`.

- New modular pattern system in `src/components/motion/patterns/`: `ledger`, `focus`, `cascade`, `thread`, `figures`, `run`, `decode`, plus a new heading voice `read`. Markup opts in with `data-motion="…"`. It runs inside ScrollStory's existing `gsap.context`, so there is no new owner or dependency. Patterns claim their elements (`data-scrub`), so the generic block rise skips them, and anything on screen at load is left alone.
- Applied to the information sections of 22 routes. The approved scenes, loader, transitions, rattle headings, sticky process and stack, WordFill, CastType and the counters are unchanged, and so are our-space, clients, contact, faq, legal and coming-soon.
- Rule found while measuring: never transition `font-variation-settings` on scroll-driven states. It forces text layout every frame (/offerings jank went from 9.5 to 30). The focus pattern dropped the WONK lean for this reason, and the WONK stays on hover only.
- Thread rows: don't use `onToggle` with `end: "max"`, because it reads inactive at progress 1 (the very bottom of the page). Set the state per callback instead.
- `cacheComponents` keeps visited routes mounted but hidden inside the same `<main>`, so DOM checks must filter to rendered elements (`getClientRects().length`).

## Cinematic rebuild, Phase 1 (29 Dec 2026)

The owner authorised a full creative rebuild of every page ("34 worlds"; the site really has 39 pages). `docs/CINEMATIC_DIRECTION.md` is the draft direction: a concept for every page, measured cost of the requested graphics techniques, assets, architecture, budgets and order of work. **No site code has changed.** The direction is not locked until the owner's schemas and reference sites arrive. The brief allows pinned sequences, which replaces the earlier rule against them.

## Cinematic worlds, pilots (29 Dec 2026)

Three pages rebuilt as places: `/non-tech-founders` (forest), `/case-studies` (dive), `/industries/metal-fabrication` (shop). All 39 pages are planned in `docs/WORLD_MATRIX.md`. The other 36 wait for the owner's approval of the pilots.

- **Runtime:** `src/components/world/`. `World` puts one sticky canvas behind ordinary HTML sections. A section's `data-beat` ties it to a stop on the world's timeline (`keys`). One scrubbed ScrollTrigger is the only link to the scroll.
- **Words on things:** `data-place="name"` lays an element on a surface the world lists in `places`, as a `matrix3d` worked out from the camera every frame. Only on wide, landscape screens (`data-wide` on the root); elsewhere it is normal flow on a plate. `data-px` is the element's own width in CSS pixels. `stage.module.css` has the stop/hold layout.
- **Picture:** `finish.ts` draws the scene below full size with jitter and gathers it over time (this replaced 4x multisampling, which cost 11 ms), then light in the air, bloom and grade. `air.ts` is fog, or water for the dive.
- **Assets:** `tools/worlds/*.py` run headless in Blender 5.3; `pack.mjs` and `pack_tex.py` compress into `public/3d/worlds`.
- **Traps:** glTF flips V on every UV set, so a value stored in uv.y is read as `1.0 - uv.y`. Blender's `PLACEHOLDER` material export drops names; bare `~name` materials keep them. three r188 shadow maps are hardware-compare depth textures.


**Shared world tools added while finishing the pilots:** `world/mirror.ts` (planar reflection, blurred by roughness), `world/sky.ts` (Rayleigh and Mie sky from the sun's position), `tools/worlds/stills.py` (wide and upright stills for each world; needs the dev server). On small screens a stop belongs to the moment its plate is in view (`runtime.ts`, `measure`). Every stop is drawn once before the reveal. The whiteboard object left `/non-tech-founders`: one live scene per page.

## 29 Dec 2026: the official text is the source of truth

The owner asked for the original site's content to stand as published, and for more variety than GimBooks and
Vahak on every page. All 38 official pages were compared with ours sentence by sentence. This replaces the
"Left out on purpose" list in Phase 7.

- Restored: the audience pages' headline figures, benchmarks, client stories, questions and closing lines; the
  enterprise solution lists, results and AI gains; the industry pages' own headings, "Works with what you run"
  and closing invitation; the market pages' headings, client lists, extra questions, closing promise and (USA)
  "Software for your industry"; case-study wording.
- `src/content/clients.ts` holds all 27 official clients with what was built. Market pages show different ones:
  USA: Community Management Associates, Harlem Wizards, Creekside PTSA, KarroFin. UK: Pygmalion, HealthPotli,
  Eblity, Furhour. Dubai: Furhour, LensWorks, Racketlon, BigMint. India: GimBooks, Tirupati Structures,
  HealthPotli, VNR Seeds.
- Two figures on which the official site disagrees with itself were settled by the owner on 29 Dec: GimBooks
  50L+ downloads, HealthPotli 10L+ (orders delivered, as the official pages label it).
- Every page was compared with its official original when its world was built.

## 29 Dec 2026: all 39 pages built

Every page now has its own world; `/our-space` stays as approved, untouched. The list of page, world and
concept is `docs/WORLD_MATRIX.md`, sections 2 and 2a.

- **How a page is made:** a component in `src/components/pages/worlds/` holds the real text as sections with
  `data-beat`; a world in `src/components/world/worlds/` holds the place; `tools/worlds/<name>.py` models its
  parts in Blender (headless) and `pack.mjs` compresses them. `world/set.ts` is the shared toolkit.
- **Runtime additions:** `World.drift` sets how far the camera keeps moving while words are read (small when
  the way to the next stop is long); links to a section land where its stop is.
- **Small screens:** each stop's words stand on a panel under the picture that fades out at both ends.
- **Global Impact** needs the Earth maps' credit (Solar System Scope, CC BY 4.0). It stands under the closing.
- **Removed:** the components no page used after the rebuild, and Fraunces. The tag `pre-cinematic` has them.
- **Checks per page** (tools kept outside the repository): text contrast against the drawn pixels on wide and
  phone screens, no sideways scroll at 360 px, GPU time per stop, and the text lock in `tools/content/lock.py`.
