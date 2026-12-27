# 8 · Synthesis: concepts, directions, shortlist and open questions

Everything in this document is **[Proposed]** unless tagged otherwise. Nothing here is a final decision on visual direction, typography or colour. These are options for you to choose from.

## Inputs this document uses

- **Repositories:** docs 01–05.
- **References:** docs 06–07.
- **`vite-project/claude.md`:**
  - EDITORIAL ENGINEERING (line 884).
  - The hero must be "expressive, immersive and typographically dominant" (line 1050), with a headline, supporting description, two CTAs and a visual centrepiece (lines 200–208).
  - 3D "must serve a creative purpose" (line 1064).
  - "Do not hijack scrolling" (line 1185).
  - Respect reduced motion (line 584).
  - Horizontal portfolios are allowed (line 424), but there should be no unnecessary horizontal scrolling on mobile (line 580).
- **Your direction so far:**
  - The founders' company video.
  - Company logos and team photos.
  - Possibly real product screenshots.
  - "WE CODE NICELY." as a selective signature or watermark.
  - An original architectural 3D hero.
  - A lightweight branded loader.
  - Palette: cobalt `#1125A1`, signal green `#5EFA54`, cream `#F4F3EF`, ink `#101820`.
- **Verified company facts only** (from the live site):
  - Founded in 2017 in Raipur, by Meghal Agrawal.
  - Markets: US, UK, Australia, UAE and India.
  - Scale: 5M+ users, 50+ products, 25K+ SMBs.
  - Own products: RecruitNicely, PerformNicely and OutPilot.
  - Clients include GimBooks, Vahak, HealthPotli and KarroFin.

---

## 8.1 Three CodeNicely interaction concepts (from the repositories)

### Concept 1 · "The Drawing Set": architectural hero + loader handoff

- **What:**
  - The loader draws a few plan lines while assets load, then those lines become the first lines of the hero's 3D structure (Portfolio_storyline's name handoff, translated).
  - The hero is DOM typography in front of an R3F line-drawn building or system. It has edges, not shading: a technical drawing that has depth.
  - The pointer gives a small parallax (Axiom).
  - A few hotspots label layers of the structure, such as "Interface", "Services" and "Data" (Pre-Stealth). Each label is mirrored as a DOM list.
- **Sources:**
  - Portfolio `loader.ts` handoff, quality tiers and the single ticker.
  - Pre-Stealth hotspots.
  - Axiom pointer parallax.
  - Brunello's "art direction over polygons" lesson.
- **Why it fits:**
  - It meets `claude.md`'s visual-centrepiece requirement while the headline stays dominant.
  - "Architecture" is a metaphor for software engineering, so the 3D serves a purpose.
- **Not:** a camera journey through the building. The scroll stays native, and the scene only eases back as you leave the hero.

### Concept 2 · "Tensioned Index": strings as the editorial system

- **What:**
  - Services, process and the case list are typeset as an editorial index separated by rules.
  - The rules are Cuberto strings, rebuilt (doc 02, evolution A). They bend at the pointer's x and position, catch and ring out.
  - In one chapter, the strings become **integration strings** (evolution B): product nodes such as RecruitNicely, PerformNicely and OutPilot are joined by Verlet ropes to the capabilities that built them. The nodes are real `<button>`s.
  - In the client list, a Vine-style connector draws from the heading to the hovered or focused name.
- **Sources:**
  - Cuberto string.
  - Vine branch-to-name.
  - Spylt's one-marked-phrase rule.
- **Why it fits:**
  - It's cheap: SVG only, no WebGL.
  - It's tactile, and it is distinctively *engineering-flavoured*: tension, load, connection.
- **Guardrail:** an integration string is only drawn where it represents a real relationship. **Nothing invented.**

### Concept 3 · "The Founders' Aperture": the video as the turning point of the story

- **What:**
  - After the proof chapter, a small framed still of the founders' video sits in the text column.
  - As the section arrives, a Spylt-style aperture grows the frame to full width over about one viewport. It's a short pin, not 2+ viewports.
  - It then **stops**, with a real play button, a poster, and captions on by default (TitanX).
  - Founders' names and roles are set alongside (Meridian "Meet the founders"), then client voices follow.
- **Sources:**
  - Spylt `VideoPinSection`.
  - TitanX manifesto video.
  - Meridian founders section.
- **Why it fits:** you have the material, and it gives the site a human centre.
- **Accessibility:**
  - No autoplay with sound.
  - Under reduced motion, the aperture appears already open.

---

## 8.2 What each reference contributes (synthesis)

| Reference | Contribution to CodeNicely |
|---|---|
| Meridian Bureau | **Page structure and humanity.** Overlap chapters, seam colour fades, a three-tier reveal vocabulary, the founders section, the footer curtain, an excellent mobile layout. |
| Pre-Stealth | **Explaining a system visually** while staying light (~1.4 MB). An inspectable hero. A definition card ("nicely, *adverb*"). |
| Intergest Canada | **One consistent image treatment** (team and office photos). A patient, problem-built argument. A map story for markets. |
| TitanX | **Proof ordering** for B2B. A manifesto video with captions. The giant wordmark sign-off. |
| Vine Ventures | **Restraint and weight discipline** (~650 KB). Branch-to-name connector. City clocks. |
| Axiom Power | **Mono "datasheet" labels**, key to an EDITORIAL ENGINEERING voice. |
| WeEvolveIT | Progress-dot track for process. A problem-prompt input. **A warning** about giant type on mobile. |
| Brunello | Art-directed 3D that looks *drawn*. A choice-driven flow (a scoping questionnaire). **A warning** about weight. |
| Spylt (repo) | Reading-speed text reveals, the marked-phrase device, the aperture video, overlap transitions. |
| Cuberto (repo) | The string, as a whole interaction system. A sticky stage with a scrolling list. |
| Portfolio_storyline (repo) | Loader handoff, captions at rest, quality tiers, the single ticker, the `sr-only` story copy, the case-study template. |

---

## 8.3 Three creative-direction combinations

Each direction is a **combination**, not a final choice. All three keep the hero typographically dominant and the scroll native.

### Direction I · "Blueprint Editorial"

- **Influences:** Meridian (structure), Axiom (mono labels), Intergest (stepwise argument, image treatment), Cuberto (strings), Portfolio (loader handoff).
- **Techniques:**
  - Lenis at a short settle, GSAP ScrollTrigger and SplitText.
  - R3F line drawing in the hero only, lazy-loaded with a poster fallback.
  - SVG strings.
  - Pre-processed duotone photos.
- **Interactions:**
  - Concepts 1 + 2.
  - Overlap chapters and seam fades.
  - A "WE CODE NICELY." footer curtain with Raipur and US clocks and click-to-copy email.
- **Colour and type:**
  - Cream ground with ink type. Cobalt as the *drawing line* and marked-phrase field. Signal green used only as a *signal*: status dots, the active state, one highlight.
  - Type: a serif or grotesk display with a mono label face. Pairings **A** and **C** from the specimen are both compatible; the choice is yours.
- **Founders:** a "Meet the founders" chapter with photos and the aperture video (Concept 3).
- **Products:** sticky plates with real screenshots (if authorised), each with a mono spec strip: `PRODUCT · RECRUITNICELY · HR`.
- **Distinctiveness:** high. Engineering drawing plus editorial typography is rare among software-studio sites, which mostly use dark gradients and globes.
- **Risks:**
  - The line-drawn 3D can look thin if it isn't art-directed. It needs a careful reference drawing.
  - Cream-dominant pages need contrast checks for green (see 8.6).

### Direction II · "Systems, Explained"

- **Influences:** Pre-Stealth (explaining the machine), Vine (connectors), WeEvolveIT (method and progress track), Cuberto (integration strings), Intergest (map story).
- **Techniques:**
  - A mostly SVG and 2D-canvas hero diagram that you can inspect (hotspots).
  - Little or no WebGL. Optionally a light R3F accent.
  - Sticky stages for the method.
- **Interactions:**
  - Concept 2 as the lead.
  - The hero is an inspectable system diagram behind the headline.
  - A "What are you building?" scoping prompt (Brunello's choice flow + WeEvolveIT's input) that prefills the contact form.
- **Colour and type:**
  - Ink-dominant with cream type. Cobalt fields for chapters. Signal green for live and connected states, where it reads at 13:1 on ink.
  - Type: mono-forward labels with a precise grotesk display.
- **Founders:** the video placed after the method, framed as "the people behind the process".
- **Products:** shown *as nodes* in the system diagram, opening into product chapters.
- **Distinctiveness:** medium–high. Very "software", very explanatory.
- **Risks:**
  - It drifts towards dark-mode SaaS clichés if the illustration language isn't distinctive.
  - It is harder to keep "editorial".
  - Diagram labels must map only to real capabilities.

### Direction III · "Cinematic Chapters"

- **Influences:** Portfolio_storyline (acts, holds, captions at rest), Spylt (reading-speed reveals, aperture), TitanX (manifesto video), Brunello (art-directed 3D).
- **Techniques:**
  - A longer R3F architectural scene whose camera moves through 2–3 stops *within the hero chapter only*.
  - Quality tiers.
  - DOM captions over the canvas.
  - Then a conventional editorial page below.
- **Interactions:**
  - Concept 1 at full scale, plus Concept 3.
  - Lighting shifts from day to dusk between the hero and the founders' chapter.
- **Colour and type:**
  - Moves from cream to ink across the page.
  - Cobalt as the night tone. Green as the "lights on" signal in the building.
  - Display serif headlines.
- **Founders:** the emotional climax, the moment where the lights come on.
- **Products:** shown inside the building as lit "rooms" (WebGL), mirrored as DOM cards.
- **Distinctiveness:** very high.
- **Risks:**
  - The highest cost and the most mobile risk.
  - The scroll-linked camera must not feel like hijacking.
  - The largest weight.
  - Hard to finish to a high standard on a competition timeline.
  - The most likely to bury the business message, which `claude.md` line 228 warns against.

**Comparison:**
- I is the balanced option.
- II is the lowest-risk option that still feels new.
- III is the most spectacular but the riskiest.

A hybrid is possible: Direction I's page with Direction II's integration-strings chapter.

---

## 8.4 Interaction shortlist

Ranked by value for effort, with a recommendation.

| # | Interaction | Source | Where | Effort | Recommend |
|---|---|---|---|---|---|
| 1 | Line-masked headline reveal (chars or lines) | Spylt, Cuberto, Axiom | Hero, section titles | S | **Yes** |
| 2 | Marked key phrase (band or ring) | Spylt, Portfolio | One per major statement | S | **Yes**: the signature device |
| 3 | Overlap chapter transitions + seam colour fade | Meridian | Between chapters | S–M | **Yes** |
| 4 | Founders' video aperture with real controls and captions | Spylt, TitanX | Founders chapter | S–M | **Yes** |
| 5 | Tensioned rules (string dividers) | Cuberto | Services and process index | S | **Yes** |
| 6 | "WE CODE NICELY." footer curtain + clocks + copy email | Meridian, TitanX, Portfolio | Footer | M | **Yes** |
| 7 | Branded loader, first visit only, with handoff | Portfolio | Load | S–M | **Yes**, if it stays under about 1.5 s |
| 8 | Sticky stacking product plates | Portfolio holds, Meridian | Products | S–M | **Yes** |
| 9 | Integration strings (Verlet) | Cuberto (evolved) | One chapter | M | Probably: it depends on real relationships |
| 10 | Architectural R3F hero (lines, parallax, hotspots) | Original + Pre-Stealth, Axiom | Hero | M–L | Depends on your decision on 3D |
| 11 | Duotone or halftone photo treatment | Intergest | Team and office photos | S | Optional |
| 12 | Stepwise problem argument | Intergest | "Why CodeNicely" | S–M | Optional: needs your copy |
| 13 | Scoping questionnaire → contact | Brunello, WeEvolveIT | Contact | M | Optional |
| 14 | Horizontal work pin, desktop only | Spylt, `claude.md` line 424 | Work | M | Optional: weigh against item 8 |
| — | Scroll-to-navigate, shader page transitions, heavy post FX, hover-only media, cursor replacement | Portfolio, Cuberto | — | — | **No** |

---

## 8.5 Feasibility

- **Stack fit.** Every recommended item fits the previously recommended (not yet approved) stack:
  - Next.js + TypeScript + Tailwind v4
  - GSAP (ScrollTrigger and SplitText, free since 3.13)
  - Lenis
  - Motion, for small UI
  - R3F + Drei, for the hero only
- **Code reuse.** **Nothing is copied from the repos or reference sites.** Every pattern is reimplemented from the behaviour described in these docs.
- **Asset dependencies.** These affect the schedule more than the code does:
  - The founders' video: length, captions file, and a poster frame.
  - Team and office photos, at consistent resolution.
  - Client logos as SVG, with permission to display them.
  - Product screenshots, if authorised.
  - The final copy.
- **Video tooling.** I can't watch video, and ffmpeg isn't installed. To pick a poster frame, choose crop safe-areas, or encode web versions, I'll need you to give timestamps, or approve installing ffmpeg in an isolated location.

## 8.6 Accessibility notes

- **Contrast** [computed, WCAG relative luminance]:

  | Pair | Ratio | Use |
  |---|---|---|
  | Ink on cream | 16.12:1 | Any text |
  | Cobalt on cream | 10.49:1 | Any text |
  | Green on ink | 13.02:1 | Any text |
  | Green on cobalt | 8.47:1 | Any text |
  | **Green on cream** | **1.24:1** | **Fails.** Never text, icons or essential UI. Decoration on dark grounds only. |
  | **Cobalt on ink** | **1.54:1** | **Fails.** Don't set cobalt text on ink. |

- **Motion:**
  - Every reveal needs a reduced-motion state that shows the content fully.
  - Lenis must be off under reduced motion.
  - Looping or auto-moving content longer than 5 s (marquees, clocks, rotating words) needs a pause control, or must stop (WCAG 2.2.2).
- **Video:**
  - Captions (1.2.2).
  - A real `<button>` to play.
  - No autoplay with sound.
  - Posters.
- **Split text:** the parent gets `aria-label`; the split chars get `aria-hidden`. Split only after `document.fonts.ready`.
- **Canvas and SVG decoration:**
  - Mark it `aria-hidden`.
  - Any hotspot or node must also be a focusable DOM control, which closes the gap found in Portfolio_storyline.
- **Hover:** every hover interaction needs a focus and touch equivalent (`claude.md` line 582).
- **Mobile display type:** use fluid `clamp()` sizes and test at 320 px, to avoid WeEvolveIT's mid-word breaks.

## 8.7 Performance notes

These are proposed budgets, to be confirmed later.

- **LCP** is the DOM headline, not the canvas: ≤ 2.5 s on mid-tier mobile over 4G.
- **CLS:** < 0.1. **INP:** < 200 ms.
- **Initial JS:** ≤ about 180 KB gzip before the 3D chunk. For comparison, the Spylt build is 120 KB gzip with GSAP.
- **3D:**
  - Lazy-load the chunk after first paint. Portfolio_storyline's world chunk is 273 KB gzip, a useful ceiling.
  - Quality tiers and an fps watcher.
  - DPR ≤ 1.5.
  - Render only while visible.
  - A static poster on low tiers and under reduced motion.
- **Video:**
  - `preload="none"` with a poster (the Meridian pattern).
  - Don't keep multiple videos in the DOM unless they're in view (Spylt re-requested its reels 12×).
- **Images:** AVIF/WebP at responsive sizes. Duotones pre-processed at build time.
- **Third-party scripts:** keep them minimal. TitanX shows what about 25 tracker hosts do to a page.

---

## 8.8 Inspected vs inferred: summary

- **[Inspected]:**
  - Everything quoted from repository source, with file and line.
  - Captured behaviour in the contact sheets and probes.
  - Libraries detected from globals and DOM fingerprints.
  - The Meridian and Pre-Stealth public scripts.
  - Measured weights (which are lower bounds; see the method note in doc 06).
- **[Inferred]:**
  - Brunello's scene construction.
  - Intergest's image and dot technique (its chunks load dynamically).
  - TitanX's count-up.
  - Axiom's parallax and light streaks.
  - WeEvolveIT's particle-text method.
  - Vine's vine-drawing method.
- **Not verified:**
  - Real-device mobile behaviour. Everything was emulated; this matters most for Cuberto's Locomotive scroll.
  - Video *content*, since I can't view video.

## 8.9 Questions for you

1. **"God Elements":** the URL you sent serves Brunello Cucinelli's gift guide. Is that the site you meant? If not, please send the correct link.
2. **Which direction or combination** (I, II, III, or a hybrid) should be developed further?
3. **3D hero:** should the architectural 3D hero go ahead, and at which scale: hero-only accent (I) or camera stops in the hero (III)?
4. **Founders' video:**
   - How long is it, and what language is it in?
   - Is there a captions or transcript file?
   - Is there preferred poster footage? Can you give a timestamp?
   - Who appears in it, with names and roles as they should be shown?
5. **Product screenshots:** are real screenshots of RecruitNicely, PerformNicely, OutPilot or client products authorised for public display?
6. **Client logos:** which clients have given permission to show their logo?
7. **"WE CODE NICELY.":** where should it appear? Options are the footer curtain only, a manifesto close, a definition card, or a hero watermark. Should it ever animate?
8. **Loader:** do you want one at all? If so, only on first visit, at no more than about 1.5 s?
9. **Integration strings:** can you list the real relationships, such as which capabilities or tools each product uses, so the diagram stays truthful?
10. **ffmpeg:** may I install ffmpeg in an isolated scratch location, only to inspect and prepare your video? This would not touch the project.
11. **Typography:** should the specimen comparison continue, A vs C, now that these interaction directions exist? (I'm not choosing for you.)
