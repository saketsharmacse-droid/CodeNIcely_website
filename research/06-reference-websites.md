# 6 · Reference website research

## How these sites were inspected

**Browser setup:**
- Headless Microsoft Edge driven by Playwright, rendering on the real GPU (`ANGLE (AMD Radeon 840M) D3D11`).
- **Desktop:** 1440 × 900, wheel scrolling.
- **Mobile:** 390 × 844 at DPR 2, with touch and an iPhone user agent. This is emulation, so real-device behaviour (iOS Safari toolbars, actual GPU limits) is **not** verified.

**Per-site evidence** (in `evidence/references/`):
- `sheet-<site>-d.png` and `sheet-<site>-m.png`: scroll-sequence contact sheets.
- `probe-<site>.png`: interaction probes, such as pointer sweeps and hovers.
- `<site>-d.json` and `<site>-m.json`: logs and metrics.

**Limits on what was done:**
- Only the eight URLs provided were opened, and no other pages on those sites.
- The only clicks were cookie "Reject/Decline" and the Brunello CTA, needed to see the gift finder.
- No forms were submitted.

**Weights are lower bounds.** The transferred sizes come from the Resource Timing API. Cross-origin files without `Timing-Allow-Origin` report 0 bytes. That is why Axiom shows "0 KB" and why TitanX's figure is probably low.

**Tags:**
- **[Inspected]:** seen in a capture, the DOM, globals, or a public script.
- **[Inferred]:** a likely technique, deduced from behaviour or library fingerprints but not confirmed in source.
- **[Proposed]:** an adaptation for CodeNicely.

**Interaction fields.** Each interaction lists *what · trigger · why it's interesting · likely technique · difficulty (S/M/L) · CodeNicely adaptation*.

---

## 6.1 "God Elements": URL served Brunello Cucinelli, *A Journey of Wonder*

> ⚠ The URL provided (`d3m0q7z5oju837.cloudfront.net/#/`) serves Brunello Cucinelli's gift-guide experience. Nothing on the page is labelled "God Elements". If you meant a different site, please send its link; everything below describes what this URL actually serves.

**Identity** [Inspected]
- A luxury-brand seasonal campaign micro-site.
- Built with three.js r186 using the WebGPU renderer (WebGL fallback inferred).
- Font: GT Eesti Display.
- Weight: ~8.3 MB on desktop, ~4.7 MB on mobile.
- The document is exactly one viewport tall (900 px). It doesn't scroll.

**Hero** [Inspected]
- A brand loader, then a single watercolour-and-gold illustrated scene: a train, a castle, a moon.
- Birds are animated, and a griffin (a `webm`/`mov` video with alpha) flies across.
- An audio toggle and one CTA, "Find the perfect gift".

**Interactions**

1. **Painterly 3D scene with layered motion**
   - *Trigger:* time.
   - *Why it's interesting:* it reads as illustration, not as "3D".
   - *Likely technique:* textured planes or meshes with painted textures, plus alpha video [Inferred].
   - *Difficulty:* L (mostly art cost).
   - *Adaptation:* the lesson is that **art direction beats polygon count**. An architectural hero should look *drawn*, like a technical drawing, not rendered.
2. **CTA → guided 4-step finder**
   - *Trigger:* click.
   - *Behaviour:* "1/4 I'm looking for a gift for… For her / For him / For the home". The scene transitions to a village as you choose.
   - *Why it's interesting:* the 3D world responds to choices, not to scrolling.
   - *Difficulty:* M.
   - *Adaptation:* a "What are you building?" scoping flow (Product type → Stage → Timeline → Contact) whose answers prefill the contact form [Proposed].
3. **Audio toggle**
   - *Trigger:* click.
   - *Adaptation:* not recommended for CodeNicely.

**Storytelling.** One world and one task. The story progresses through *choices*, not through scrolling.

**Mobile** [Inspected]
- The same scene, reframed. It works.
- The download is still heavy (~4.7 MB).

---

## 6.2 TitanX

**Identity** [Inspected]
- A B2B sales-dialer SaaS.
- Built with Webflow, GSAP + ScrollTrigger and jQuery.
- Fonts: Aspekta and Artex. Dark with a red accent.
- About 25 third-party tracker hosts.
- 227–250 requests.

**Hero** [Inspected]
- Headline: "The Precision Dialer That Knows Who Answers Before You Call".
- A product UI mock-up beside it.

**Interactions**

1. **Manifesto video with captions**
   - A man on a chair, with captions such as "They sold you a dialer and they called it strategy", and a "Click to unmute" prompt.
   - *Trigger:* in view (muted autoplay), click to unmute.
   - *Why it's interesting:* it states the brand's argument in human form, captioned so it works with the sound off.
   - *Difficulty:* S (technically), with production cost on top.
   - *Adaptation:* **the closest pattern to the founders' video.** Captions on by default, muted until clicked, and a real control [Proposed].
2. **"25x Connect Rate" statistic**
   - *Trigger:* scroll in.
   - *Technique:* a GSAP count-up [Inferred].
   - *Difficulty:* S.
   - *Adaptation:* a figures band using only verified numbers.
3. **Giant footer wordmark**
   - "TITANX" across the whole width.
   - *Adaptation:* "WE CODE NICELY." as the footer signature.

**Storytelling** [Inspected order]

Promise → manifesto (problem framing) → logos → proof stat → features → customer stories → compliance (GDPR, SOC 2) → "The Last Sales Dialer You Will Ever Need" → wordmark.

It is a classic, effective B2B argument structure.

**Mobile** [Inspected]
- A cookie sheet covers about 40% of the screen on arrival.
- 21 console errors on mobile.

---

## 6.3 The Meridian Bureau

**Identity** [Inspected]
- A small digital agency (Miami).
- Lenis plus custom vanilla JS, with the modules readable in public scripts.
- Font: Mona Sans.
- 18 videos, all with `poster` and `preload="none"`.
- Weight: ~7.9 MB desktop, ~5.0 MB mobile, mostly video.

**Hero** [Inspected]
- "We get you more [bookings / mentions / visits / leads / views]": a rotating word with a matching icon chip.

**Interactions** [Inspected in public scripts]

1. **`scroll-feel.js`**
   - Lenis glide 0.10. `.sf-slide` sections lag by 30 vh so the next one slides *over* the previous.
   - *Trigger:* scroll.
   - *Why it's interesting:* chapters overlap without pinning or hijacking.
   - *Difficulty:* S–M.
   - *Adaptation:* the main chapter-transition candidate for CodeNicely.
2. **`seam-fade.js`**
   - Background colour crossfades at section seams over a fixed 900 ms, independent of scroll speed.
   - *Why it's interesting:* colour changes feel calm even on fast flicks.
   - *Difficulty:* S.
   - *Adaptation:* cream ↔ ink ↔ cobalt chapter grounds.
3. **`reveal.js` tiers**
   - Headlines focus in from blur, images unveil, stats count up.
   - *Trigger:* IntersectionObserver.
   - *Why it's interesting:* one small, consistent vocabulary.
   - *Difficulty:* S.
   - *Adaptation:* define the same three tiers as tokens.
4. **`footer-curtain.js`**
   - The "MERIDIAN" letters rise.
   - Links are aligned over the letters.
   - A live Miami clock.
   - Click to copy the email.
   - *Difficulty:* M.
   - *Adaptation:* a "WE CODE NICELY." footer with Raipur and US time, and click to copy `hello@codenicelystudio.com` [Proposed].
5. **`glass-backdrops.js`**
   - The background is blurred once into an image instead of using live `backdrop-filter`.
   - *Why it's interesting:* a performance-conscious way to get glass.
   - *Adaptation:* use it if a frosted nav is wanted.
6. **`home-work.js`**
   - A "Sites we built" tour inside a browser-window frame, paired with an iPhone, on a timed loop.
   - *Adaptation:* if product screenshots are authorised, a device-frame tour of RecruitNicely, PerformNicely and OutPilot [Proposed].
7. **"Meet the founders"**
   - Large photographs of Evan Miller and Oniel Alvarez, with a scroll overlap.
   - *Adaptation:* **direct relevance.** A founders chapter with real photos and real roles, beside the founders' video.

**Storytelling** [Inspected order]

Benefit → work → founders → reviews (Google, Awwwards nominee) → service demos (ads dashboard, apps, a free "Does ChatGPT recommend your business?" check) → search-pill marquee "Right now, someone is searching…" → How you start (3 steps) → FAQ "Straight answers" → contact.

It is human, specific and easy to act on.

**Mobile** [Inspected]
- Excellent: layout and type adapted, not just stacked.
- A sticky "Book a call / Call" bar.

---

## 6.4 Pre-Stealth (Specter)

**Identity** [Inspected]
- A venture-sourcing model ("find founders before they found").
- Vanilla JS and 2D canvas, in public scripts `spot.js`, `park.js` and `model.js`.
- Fonts: Instrument Serif and Inter.
- Weight: ~1.4 MB.

**Hero** [Inspected]
- A pixel-art street.
- Hovering a person shows a selection box and a card with a probability and a description, e.g. "91% Staff engineer, Series C fintech…", "12% Staff engineer at Stripe", "2% Courier".
- On mobile: "Tap anyone".

**Interactions**

1. **Hotspots on a pixel scene**
   - *Trigger:* hover or tap.
   - *Why it's interesting:* the product's *output* is the hero. You understand the model by poking it.
   - *Technique:* a coordinate list of hit areas over canvas [Inspected].
   - *Difficulty:* M.
   - *Adaptation:* an "inspectable" hero where hovering parts of an architectural drawing labels real systems ("Payments", "Auth", "Analytics"). Only include labels that map to work you've actually done [Proposed].
2. **Definition card**
   - "pre-stealth, *adjective, noun*": a dictionary entry as a section.
   - *Adaptation:* "nicely, *adverb*: in a careful, exact way". A natural vehicle for the "WE CODE NICELY." signature; the wording is yours to confirm.
3. **A score ticking up across a year**
   - "One career, read over a year", with a card counting 0 → 58 → 89 and a timeline bar.
   - *Technique:* scrubbed counters [Inferred].
   - *Difficulty:* S.
   - *Adaptation:* a case study's metrics changing across project milestones, using real data only.
4. **`model.js` pinned canvas**
   - Places of past founders collapse into a pixel "ghost" shape that scans a dot field of careers. Bayer dithering.
   - *Trigger:* scroll, pinned.
   - *Why it's interesting:* it explains an abstract system visually, in brand style.
   - *Difficulty:* L.
   - *Adaptation:* a "how we build" explainer drawn in one consistent visual language.

**Storytelling.** Definition → evidence over time → scale ("1bn careers in our model") → mechanism → outcome ("Each match is a likely future founder") → closing line over a pixel park.

A disciplined *explain the machine* narrative.

**Mobile** [Inspected]
- Works well. "Tap anyone" replaces hover.

---

## 6.5 Vine Ventures

**Identity** [Inspected]
- A venture capital firm.
- Built with Next.js. Font: Inter Tight. Cream with green.
- Weight: ~650 KB.
- A short page (4,161 px).

**Hero** [Inspected]
- Vines grow in from the corners on load, over a dappled leaf-shadow overlay.
- Office clocks: SF, NY, Boston, Tel Aviv.

**Interactions**

1. **Growing corner vines**
   - *Trigger:* load.
   - *Technique:* procedural canvas drawing [Inspected: canvas present; method Inferred].
   - *Difficulty:* M.
   - *Adaptation:* a branded line-growth motif, e.g. cobalt "circuit" lines drawing in.
2. **Portfolio branch-to-name**
   - A branch grows from the "Portfolio" heading to the name you hover.
   - *Trigger:* hover.
   - *Why it's interesting:* a list made spatial with almost no weight.
   - *Difficulty:* M.
   - *Adaptation:* a client list where an SVG connector draws from "Clients" to the hovered name, with the same idea as the Cuberto "integration strings" [Proposed].
3. **Globe with arcs between offices**
   - *Technique:* three.js [Inspected].
   - *Difficulty:* M.
   - *Adaptation:* a markets map (US, UK, Australia, UAE, India) drawn from Raipur, as a flat SVG map rather than a 3D globe.
4. **Multi-city clocks**
   - *Adaptation:* Raipur plus client time zones.

**Storytelling.** Minimal: identity → logos → portfolio → team (a plain name list) → offices.

**Mobile** [Inspected]
- Works. Light and fast.

---

## 6.6 Intergest Canada

**Identity** [Inspected]
- Accounting and finance services for companies entering Canada.
- Built with Svelte and three.js r186; three canvases.
- Font: Inter Variable. Orange `rgb(228,170,103)` with ink.
- Weight: ~12.8 MB, of which ~11.9 MB is images.
- Page length: 36,314 px on desktop, 26,878 px on mobile.

**Hero** [Inspected]
- "THE ART OF BEING LOCAL IN CANADA", with a CN Tower built from dots.
- A menu that highlights under the pointer.
- Stats: 1972 / 50+ / 1,700+.

**Interactions**

1. **Dot and halftone duotone imagery**
   - *Technique:* three.js point canvases plus pre-duotoned `webp` photos [Inferred; chunks load dynamically, so no shader source was read].
   - *Why it's interesting:* all the imagery shares one treatment and looks unmistakably on-brand.
   - *Difficulty:* M.
   - *Adaptation:* a single photo treatment for team and office photos, e.g. a cobalt duotone or fine halftone, applied at build time and not live [Proposed].
2. **Pinned "From setup to scale 1/4–4/4"**
   - *Trigger:* scroll.
   - *Difficulty:* M.
   - *Adaptation:* a process chapter (Discover → Design → Build → Scale), *only* using real CodeNicely process wording.
3. **Map story, "6,000 KM Frankfurt to Toronto"**
   - The figures (6,333 km, 6 hours, local times) arrive alongside an arc.
   - *Adaptation:* "Raipur → US/UK/AU/UAE": a distributed-delivery story, if that matches how you actually work.
4. **Stepwise argument**
   - "Operating reality → Adviser / Lawyer / CPA / Specialist → But who sees the entire company? → Hire / Payroll / Tax / Cash → Backbone → … → Control".
   - *Why it's interesting:* it builds a problem one word at a time, then resolves it.
   - *Difficulty:* S–M.
   - *Adaptation:* "Designers / Developers / QA / PMs → But who owns the whole product? → CodeNicely" [Proposed copy; needs your approval].

**Storytelling.** Problem-led and patient, ending on "We build the foundation" over an office photo, with the CTA "Plan your operation".

**Mobile** [Inspected]
- Works, but the page is very long and image-heavy.

---

## 6.7 Axiom Power (Webflow template)

**Identity** [Inspected]
- A **template demo** for a fictional company. The page shows "Customize", "Figma" and "Buy Now" badges and a "W." sidebar.
- GSAP + ScrollTrigger + SplitText + Lenis.
- Fonts: Archivo variable and IBM Plex Mono. Dark with orange.

**Hero** [Inspected]
- "Power that holds under load."
- The hardware render responds to the pointer.

**Interactions**

1. **Pointer-reactive hero object**
   - *Technique:* parallax on transform [Inferred].
   - *Difficulty:* S.
   - *Adaptation:* a subtle parallax for the architectural hero.
2. **Mono spec labels**
   - A specs grid with mono labels.
   - *Why it's interesting:* an engineering "datasheet" voice.
   - *Adaptation:* **highly relevant to EDITORIAL ENGINEERING.** Small mono labels (`01 · SYSTEMS`, `EST. 2017`, `RAIPUR · IN`) frame editorial headlines.
3. **Light streaks**
   - Under "Performance proven at scale".
   - *Technique:* CSS gradients or video [Inferred].
   - *Adaptation:* low priority.
4. **Stats and giant footer wordmark**
   - Stats: 3.00 GW / 99.98%.
   - An orange footer with a giant "Axiom Power" wordmark.

**Storytelling.** A conventional industrial B2B structure. Useful mainly as a *type-system* reference.

**Mobile** [Inspected]
- Works.

**Caution:** because it's a purchasable template, close imitation would make the result look templated. Take only the principle of mono labels.

---

## 6.8 WeEvolveIT

**Identity** [Inspected]
- An IT consultancy.
- Built with Next.js and three.js r184; four canvases.
- Fonts: JetBrains Mono and Geist Mono. Dark with magenta.
- Weight: ~1.0 MB.

**Hero** [Inspected]
- A draggable dotted globe.
- "Your tech partner. Evolved."

**Interactions**

1. **Particle text forming "The 5 method."**
   - *Trigger:* scroll.
   - *Technique:* three.js points sampled from text [Inferred].
   - *Difficulty:* M.
   - *Adaptation:* the "WE CODE NICELY." signature could *assemble* once, though DOM type with a mask is cheaper and more legible.
2. **Pinned five-step method**
   - Discover / Diagnose / Design / Deliver / Evolve, with giant background numbers and a progress-dot track.
   - *Difficulty:* M.
   - *Adaptation:* the progress-dot track is a good indicator for any process chapter.
3. **"What's slowing you down?" input**
   - *Why it's interesting:* invites the visitor to state their problem immediately.
   - *Adaptation:* the first field of the contact flow.

**Storytelling.** Promise → proof (reviews, stats) → method → problem prompt → marquee → close.

**Mobile** [Inspected]
- **Giant mono titles break mid-word:** "Discove r.", "Diagnos e.", "Desig n.".
- A large cookie banner.

A lesson for any giant-type signature: use fluid `clamp()` sizes tested at 320–390 px, and avoid `word-break: break-all` on display type.
