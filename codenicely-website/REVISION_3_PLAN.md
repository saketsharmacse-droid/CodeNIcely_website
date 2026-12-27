# Revision 3 — Audit and implementation plan

Written 2026-12-23, answering the "Next-level visual transformation" directive (sections 1–21).
This is the Phase 1 deliverable: what exists, what is wrong, what I propose, what I need from you.
Nothing below Phase 1 has been built yet. Two things were done in this phase:
the navigation bug was fixed and verified (§2), and an isolated colour study was made (§4).

---

## 1. What exists today (audit)

**Stack.** Next.js 16.5 (App Router, Turbopack, cacheComponents), React 19.3, TypeScript, Tailwind 4,
GSAP 3.15 (ScrollTrigger, SplitText), three 0.188 (vanilla, no R3F), motion 15, Lenis 1.3, saketjs 0.6 (magnet only), lucide.
26 routes, 35 generated pages. Initial JS on `/` is 214.8 KB gzip; every 3D scene, GSAP, Lenis and saketjs load on demand.

**Global layer (`app/layout.tsx`).** `LogoLoader` → `Header` → page → `Footer`, then `RevealObserver`, `SmoothScroll` (Lenis),
`ScrollStory` (ScrollTrigger reveals, line masks, curtains, parallax, progress bar), `PageTransition` (plates), `Cursor`.

**Design tokens (`app/globals.css`).** Every colour is a CSS variable, and sections declare `data-surface`
(paper, paper-2, ink, cobalt), so a palette change is mostly a token change. The exceptions are the hard-coded colours
inside the Three.js runtimes, the loader and the transition plates, which must be changed by hand.

**3D today.**
| Where | File | What it is | Verdict |
|---|---|---|---|
| Home hero | `hero/sceneRuntime.ts` | A city of columns with one AI tower and data pulses | Keep the engine; replace the scene in the new homepage story |
| Inner pages | `three/contextRuntime.ts` | 5 generic scenes: globe, network, stack, cards, rings | Replace. "cards" and "rings" are exactly the decorative geometry section 8 rules out |
| Footer | `brand/signatureRuntime.ts` | Particle "WE CODE NICELY." | Keep and refine (section 5); it becomes the particle language (section 21) |

**Content layer (`src/content/*.ts`).** All copy comes from the live site and company material: services, 4 industries
(metals distribution, metal fabrication, logistics & trucking, property management), founders, clients, testimonials, FAQ.
There is **no** Careers / Join Us page, **no** Company Journey page and **no** Our Space page, and no verified content for them yet.

### Problems found

1. **Navigation colours (section 2): fixed in this phase. See §2.**
2. **Footer over-sensitivity (section 5).** In `signatureRuntime.ts` any pointer movement anywhere over the footer
   wrapper sets `uHover = 1`. That sends a depth wave through *every* particle, so the whole word moves even when the
   pointer is in empty space beside it.
3. **Prototype markings (section 13).**
   - 17 "Sheet" title blocks: `TitleBlock`, the hero and `PageHeader`.
   - 69 `§ 01` style section numbers (`SectionHeading index`, mirrored on `TensionRule` labels).
   - Numbered mobile-menu items (01, 02, …).
   - "Next sheet" on the page transition.
   - Sheet and drawing captions in the loader.
   - `SpecPlate` and `Eyebrow` indices.
4. **Italic accent (section 18).** There are 9 uses of the Instrument Serif italic accent. All of them go.
5. **The look of the current design system.** Cobalt and signal green, and a "drawing set" annotation style.
   Sections 1 and 18 ask for both to be retired.
6. **The generic 3D noted above.**

---

## 2. Navigation bug: fixed and verified

**Cause.** The header chose its colours by sampling the element 2 px under itself, once 60 ms after each route change.
During a page transition the element on top was the transition plate (marked `ink`), and nothing re-read the surface
after the plates lifted. Every client-side navigation onto a light page left the header in its ink state, with cream
text (`rgb(244,243,239)`) on cream paper. Direct loads were correct, which is why it looked intermittent.

**Fix** (`Header.tsx`, `PageTransition.tsx`, `LogoLoader.tsx`, `Cursor.tsx`, `lib/motion.ts`):
- Full-screen overlays (loader, transition plates, cursor, mobile menu) are marked `data-overlay`.
- The header now looks *through* overlays and itself (`elementsFromPoint`) to the page content.
- The header re-reads its surface at 60 ms, at 420 ms and on a new `cn:transition-end` event.

Because the header sits under the plates, it changes colour while still hidden. There is no flicker, and the existing
`color` transition keeps the change smooth while scrolling.

**Verified on the production build.**
- 13 routes × (direct load + client transition) × (1440 px desktop + 390 px mobile): **50 of 50 correct**. Before the
  fix, 22 of 24 light-page transitions were wrong.
- Scrolling through light and dark sections on `/`, `/clients` and `/why-codenicely`: **60 samples, 0 mismatches**.
- Typecheck, lint and build are clean.
- First attempt, noted for honesty: the first version excluded every `<header>` element and so also skipped the page
  heading, which is a `<header>` too. The test caught it, and the fix now excludes only the site header itself.

The mobile menu already uses the ink surface and needs no change. In the new design system the same mechanism carries
over unchanged; only the surface names change.

---

## 3. Decisions I need from you

These change what gets built, so I have not guessed them.

1. **Colour direction.** Pick one of the three in `../palette-study/index.html` (Foundry is recommended), or mix them.
2. **The logo.** The official badge is a green-to-teal mark on a white plate. Any new palette sits *beside* it.
   - (a) Keep the badge exactly as supplied. This is the current approach and works on every ground.
   - (b) Ask the company for, or approve, a single-colour version for the header and footer.

   I will not recolour the logo myself.
3. **The loader: your two instructions now conflict.**
   - Revision 2: show the loader on every refresh.
   - Revision 3 (section 12): never make visitors wait once the page is ready.

   My proposal: show it on every full load, but let it last only as long as real loading takes, with a short brand beat
   of about 0.9 s and a hard cap. Repeat visits and fast connections see a brief, elegant mark, not a 5 s film.
4. **The assistant's model and hosting.** See §7. The default is `claude-opus-5-5` at low effort; `claude-sonnet-5-5` is
   the cheaper alternative. I recommend running it as our own API route rather than a hosted Managed Agent. Please confirm.
5. **Founder 3D (section 7).** This needs the founders' written consent to a 3D likeness, and a choice of workflow (§6.5).
6. **Paid 3D models.** A convincing truck, and possibly industrial machinery, are best bought or used under a CC-BY
   licence with attribution. Free CC0 models of that quality are rare. Is there a small budget, and is visible attribution acceptable?
7. **Strings.** The tension strings were a Revision 2 signature. Section 18 lists "unnecessary decorative lines", and
   their `§` labels are prototype markings. I propose keeping them only where they *do* something (footer, closing
   call to action, one per page at most) and removing them from section headings.

---

## 4. Phase 2: visual identity

### 4.1 Colour (pending your choice)
`../palette-study/index.html` shows three complete systems. Each is rendered on:
- swatches with contrast measured live;
- a light page with button and link states (hover, focus, pressed, disabled);
- a dark industry section;
- a secondary ground;
- the Our Space night ground with a real photograph;
- the people section with the signature;
- the docked assistant.

All three keep the official badge unaltered. None uses blue, purple, neon green, gradients or italics.

**Foundry (recommended): "an idea forged into a product."**
- Grounds: bone `#EEE8DD` and carbon `#14110E`.
- Text: ink `#17130F`, with graphite `#5B5248` for secondary text.
- Accent: ember `#D2552B` on dark grounds, and a text-safe ember `#A23B17` on light ones.
- Metal: brass `#B4925A`.
- Secondary ground: patina `#2F4A42`.
- Space: `#07070A`.

Why it fits:
- It belongs to the steel, fabrication and trucking work.
- It shares the warmth of Spylt and the ember dusk of Storyline.
- Patina is the one cool note, and it quietly answers the green-teal badge.
- Every text pair passes WCAG AA. Ember on bone (3.39 : 1) is therefore used only for large display text, marks and
  rules, never body text.

Token plan:
- Surfaces become `bone`, `bone-2`, `carbon`, `carbon-2`, `patina` and `space`.
- Every page keeps a deliberate light/dark rhythm, and each page gets one "signature ground" so sections keep their own personality.
- Three.js materials read the same tokens from one module, so the 3D and the CSS can never drift apart.

### 4.2 Typography
Instrument Serif and its italic accent are retired. The proposal, shown in the study:
- **Fraunces**, upright only, at a soft optical size, for display. The live CodeNicely site already uses Fraunces, so
  this keeps continuity while losing the italic.
- **Switzer** for text and interface (Fontshare FFL licence, free for commercial use).
- A mono for small labels only.

Hierarchy comes from scale, weight and space rather than decoration. I will confirm the pairing on real pages before
committing it site-wide.

### 4.3 Interaction language (section 21)
There are exactly three recurring signatures, each with a rule for where it may appear.

1. **Particles: "assembly."** These descend from the footer.
   - Particles gather into something meaningful: the idea in the hero, a team photo in Our Space, a product screen in
     the journey, the signature in the footer.
   - They scatter only during a few chosen transitions between chapters.
   - At most one particle moment per page.
2. **Typography: "cast type."** This is a new technique and deliberately not particles.
   - A display line first appears as its own outline, which is real, selectable text drawn hollow.
   - As it scrolls into place it fills from the baseline up, like metal poured into a mould, cooling from ember to ink.
   - It is readable at every frame, because the outline *is* the text.
   - Under reduced motion it is simply filled.
   - Used for about one headline per page, never on paragraphs or buttons.
3. **Depth: "camera."** Real 3D scenes respond to scroll through camera moves and lighting changes, not through
   floating decoration.

Everything else is quiet: plain fades, no per-word animation, no animated buttons.

---

## 5. Phase 3: core interface

| Item | Plan |
|---|---|
| Navigation | Done (§2). The new tokens bring a bone/carbon pair. Mobile-menu numbers are removed. |
| Cursor | **"Caliper."** A small precision reticle of two corner brackets. Over a link or button the brackets snap to the target's bounds and frame it. Over images they become a viewfinder frame, over video a play mark, over 3D a rotate mark. A mono label appears only when it adds meaning ("Open ↗", "Drag"). Movement is interpolated with GSAP `quickTo`. Off on touch, coarse pointers and reduced motion; the system cursor is never hidden over text inputs. *Option B, shown side by side before I build either:* a tiny machined 3D object (a miniature monitor) in a 64 px canvas that renders only while moving. I recommend A: it is more usable and costs nothing on the GPU. |
| Footer particles | Activate only over the glyphs themselves. The pointer is tested against the text mask used to build the particles, so empty space no longer triggers anything. A ~120 ms hover-intent delay prevents brush-past triggers. The global depth wave becomes local and scales with distance, and the push radius drops to about 60%. The concept (lift, tilt, click burst) is unchanged. |
| Loader | Rebuilt in the new palette. The real badge, a fine progress rule driven by **real** readiness (fonts, the hero poster, the hero's first 3D frame or its fallback), and "WE CODE NICELY." set once. It opens directly into the hero's first chapter, so the particles that end the loader are the particles that begin the story. Minimum ~0.9 s, cap ~3 s. See decision 3. |
| Prototype markings | Remove "Sheet" title blocks, `§` numbers, numbered eyebrows, "Next sheet", loader captions and `SpecPlate` indices. Keep breadcrumbs, real dates, real figures, and step counters in process lists where order is the information. |
| Page transitions | Replace the two plates with a **cast** transition. The destination title is cast in outline while the current page dims and recedes slightly. The new page's title then fills as the first frame of that page. On pages with a 3D scene, the camera starts its move during the reveal. Target: under 900 ms in total, interruptible, and navigation is never blocked (`router.push` fires once the cover is down, not after a fixed wait). Reduced motion keeps instant navigation. |

---

## 6. Phase 4: 3D and storytelling

### 6.1 Architecture (section 16)
- **One renderer, many scenes.** A single `Stage` module owns the `WebGLRenderer`. Scenes register by section, and only
  visible scenes render; an IntersectionObserver gates the render loop.
  - Browsers cap live WebGL contexts at about 8–16, so one shared renderer avoids context loss on long pages.
  - Each scene exports `mount`, `setProgress`, `resize` and `dispose`. Disposal traverses geometries, materials and textures.
- **Assets.**
  - Models: GLB, Meshopt- or Draco-compressed.
  - Textures: KTX2 (Basis), 2K on desktop and 1K on mobile.
  - Lighting: one HDRI from Poly Haven (CC0) per mood.
  - Loaders come from `three/examples` (GLTFLoader, KTX2Loader, MeshoptDecoder, RGBELoader), so there are **no new
    runtime dependencies**.
  - Compression runs offline with `npx @gltf-transform/cli`, which is not added to the project.
- **R3F and Drei.** Not adopted. Our three runtimes are already modular, lazy-loaded, tiered and disposed correctly.
  Adding R3F would mean a second rendering model, about 45 KB of extra gzip, and rewriting working code for no visual
  gain. Everything Drei would give us here (GLTF loading, environment maps, instancing) is available directly from
  `three/examples`. If you would still prefer R3F for maintainability, say so and I will port the runtimes in one pass
  rather than mixing the two.
- **Scrolling.** Lenis stays as the only scroll controller (Locomotive is not added). It already drives
  `ScrollTrigger.update` through the GSAP ticker. Story chapters use `position: sticky` stages with scrubbed progress:
  the page scrolls normally, with no hijacking.
- **Tiers.** `lib/quality.ts` decides per device.
  - Tier 2: full scenes.
  - Tier 1 (mobile and modest devices): the same scenes with fewer instances, a 1.25 DPR cap and no post-processing.
  - Tier 0 (reduced motion, Save-Data, no WebGL): designed stills rendered from the scenes, so each chapter still has an image.

### 6.2 Homepage storyline: "From a spark to a system that runs the business"
Seven chapters in one continuous world. The camera never cuts; it travels, and the light changes from ember dusk to
working daylight to night.

| # | Chapter | What you see | What it says | Real material |
|---|---|---|---|---|
| 1 | Spark | The loader's particles condense into one point of ember light. The headline is cast. | Every product starts as one founder's idea. | Copy from the live site |
| 2 | Blueprint | The point draws plan lines across a dark ground; the camera tilts down into the plan. | Discovery and scoping: the drawing before the build. | Week 1–2 process from `company.ts` |
| 3 | Assembly | The plan extrudes into modules (interface, services, data). Connections light up and packets travel between them. | Engineering: architecture, infrastructure, data movement. | Services from `services.ts` |
| 4 | Product | The modules fold into a device screen showing **real product screenshots**. | The idea is now a working product. | GimBooks, Vahak, SteelOS and others (screenshots needed) |
| 5 | Impact | The camera pulls back: the product sits in its world, a steel yard on one side and a truck route on the other. | Real industries, real operations. | Verified figures from the live site |
| 6 | People | Night falls. Team photographs hang as lit frames; the founders' video opens in the aperture. | The people who make it happen. | Team photos, founders' video |
| 7 | Signature | The particles gather into "WE CODE NICELY." and three routes appear (work, services, talk to us). | Identity and next step. | — |

Each chapter has one idea, one movement and one line of copy. On mobile the chapters stack as full-height panels with
the same scenes at tier 1, a portrait camera framing, and text that is never placed over busy 3D.

### 6.3 Our Space: a new page, plus a teaser in chapter 6
**The idea.** A small, real-looking solar system, where each body stands for one part of the company. It is never "a
sphere labelled culture"; each body is a place you visit:
- **Who we are** — the team as a constellation of portraits (amphitheatre photo, early-office photos).
- **How we work** — a station with screens playing the office reels (vertical video panels).
- **Culture** — a warm planet with the Digital Detox Drawing Day and yoga session.
- **Engineering mindset** — an asteroid field whose rocks resolve into code-review and whiteboard moments.
- **Values** — the manifesto beliefs from `company.ts`.

**Realism.**
- Planets: real equirectangular texture maps from NASA imagery (public domain) or Solar System Scope (CC BY 4.0, with
  attribution; I will verify the licence before use).
- Normal maps and an atmosphere shader.
- Asteroids built procedurally from displaced icospheres with PBR rock textures (Poly Haven CC0).
- An instanced debris belt, and a star field with real magnitude distribution.

**Interaction.** Scroll moves the camera from body to body; dragging orbits lightly. Photos are framed prints with
paper texture; the reels play muted on the station's screens.

**Mobile.** One body per screen, swipe-free (scroll only). Videos are posters that play on tap.

### 6.4 Industry scenes (section 8)
| Industry page | Scene | Build |
|---|---|---|
| Metals distribution | A steel service-centre yard: hot-rolled coils, I-beam stacks, plate bundles and an overhead gantry crane. The crane lifts a coil as you scroll, while the quote/margin "desk" overlays the lot data from the page. | Coils, beams and crane are procedural, with brushed and mill-scale PBR materials. Achievable at high quality without purchases. |
| Metal fabrication | A cutting line: plates feed through and cut parts and offcuts drop into labelled bins (piece marks), matching the page's "offcuts go missing" pain. | Procedural, plus one licensed CNC or plasma table model if you approve. |
| Logistics & trucking | **The truck sequence you described.** A tractor-trailer arrives at a dock, a container or pallets are loaded, and it drives out along a route that becomes the live-tracking line of the dispatch portal; then it loops. Scroll scrubs it; at rest it idles. | Needs a **licensed, detailed truck GLB** (decision 6). The dock, cargo and road are procedural. |
| Property & community management | A building section where units light up as requests are filed, assigned and resolved. | Procedural. |

### 6.5 Founder representations (section 7)
An honest assessment: a recognisable, premium 3D likeness of a real person cannot be produced convincingly in code from
two photographs, and an attempt that fails lands in the uncanny valley, which hurts the founders more than it helps.

| Option | Quality | Who does it | Notes |
|---|---|---|---|
| A. Commissioned stylised sculpt | Highest | A 3D character artist (Blender/ZBrush) from your reference photos; I integrate the GLB | Recommended if the budget exists. A good stylised likeness, a professional wardrobe and a light idle animation. |
| B. AI image-to-3D base mesh + artist clean-up | Variable | Generator + artist | Cheaper; check the generator's licence terms. |
| C. **Relief portraits** (I can build this now) | High, and honest | Me | The real photograph, depth-separated into layers and shown in 3D with parallax and lighting: an "extruded portrait" plate. It is recognisably *them* because it *is* their photo, with no invented body. |

I recommend C for the journey page now, with A as an upgrade. All options need the founders' consent.

### 6.6 Company journey and product building (section 10)
A new `/journey` page.
- Milestones are "rooms" along one camera path. Each room uses that year's real photograph: the early green-wall office
  (`Image-1748`, `Image-88409`) versus today's amphitheatre (`Image-48146`), plus the BusinessGarh stage moment.
- **Product building.** One product (your pick) is shown going from sketch → wireframe → screens → shipped app, using
  real artefacts. The particles "assemble" the shipped screen.
- **Needed:** dated milestones (see §10). I will not invent dates.

---

## 7. Phase 5: the AI assistant

**Placement.** No floating bubble.
- **Desktop.** An "Ask" entry in the header opens a right-hand sheet (480 px) that pushes nothing and covers no call
  to action. A one-line command bar is available on idle home and contact pages.
- **Mobile.** An item in the menu opens a full-height sheet with a safe area for the keyboard.
- **Contact page.** An inline instance: "Start with a conversation, or use the form."

**Backend** (`app/api/assistant/route.ts`, Node runtime):
- **SDK.** The official `@anthropic-ai/sdk`. This is the one new dependency, and it is justified: it handles streaming,
  retries and typed errors.
- **Model.** `ASSISTANT_MODEL` is set by environment variable:
  - default `claude-opus-5-5` with adaptive thinking at `effort: "low"`, appropriate for chat;
  - `claude-sonnet-5-5` is the cheaper alternative, your call.

  Server-side refusal fallbacks are enabled (`fallbacks: "default"`).
- **Knowledge.** The system prompt is generated at build time from the same `src/content/*.ts` files the pages use, so
  the assistant can never contradict the site. It is marked for prompt caching, so repeat questions read the cached
  prefix. It instructs the assistant to answer only from that knowledge, and to say "I don't know, here's how to ask the
  team" otherwise.
- **Streaming.** The SDK stream is piped to the client as text deltas. The UI renders text progressively and announces
  it politely to screen readers.
- **Tools** (strict schemas, `tool_choice: auto`; forced tool use is not available on current models):
  - `draft_project_brief`: name, email, company, enquiry type, requirements. It returns a **draft** the visitor sees as
    a card. Nothing is sent until the visitor presses "Send to the team", and that click goes through the *existing*
    `/api/contact` path (Resend), so there is one delivery route and one consent step.
  - `link_to_page`: suggests a site page (services, industries, case studies, careers) as a real link.
- **Safety and abuse.**
  - Per-IP rate limit and a daily cap.
  - 2,000-character input limit and a 20-turn limit.
  - Optional Cloudflare Turnstile.
  - No chat storage by default (the privacy page gets one paragraph).
  - The API key exists only server-side (`ANTHROPIC_API_KEY`).
  - If the key is missing, the route returns 503 and the UI says the assistant is offline and offers the form, the same
    honesty rule as the contact form.
  - The in-memory limiter is per server instance; on serverless hosting it needs a shared store (for example Upstash or
    Vercel KV).
- **Managed Agents.** Considered and not recommended here. This assistant needs no sandbox or file system; visitors are
  anonymous; and Managed Agents keeps session history until it is deleted, which is the wrong default for visitor
  personal data.

---

## 8. Phase 6: remaining pages (each with its own visual language)

| Page | Treatment |
|---|---|
| About / Why CodeNicely | Leadership with relief portraits (§6.5); the manifesto set as cast type over the patina ground |
| Services / Offerings / Digital transformation / Enterprises | The chapter-3 "assembly" architecture, reframed per service (legacy → modern for transformation; integration fabric for enterprises) |
| AI Studio | An inference pipeline: documents in, structured decisions out, rendered as material flowing through stations (no neural-net cliché) |
| Industries (index + 4) | The four industry scenes (§6.4), plus real industrial photography if you supply it |
| Products | Device scenes with real screenshots of RecruitNicely, PerformNicely, OutPilot and SteelOS |
| Case studies | One art-directed hero per study from that client's real screens |
| Clients / Global impact | Real geography: Raipur and the client markets on an accurate, lit globe with a night side, not the current generic globe |
| Our Space | §6.3 |
| Journey | §6.6 |
| **Join Us / Careers** (new) | "The workbench": an open studio table where several hands' work (sketch, code, review, ship) assembles one product, intercut with the team reels in portrait frames. Roles, process and perks come **only** from information you supply. |
| Contact / Communications | The assistant inline, the form, offices with live clocks (existing), and an honest delivery status |
| FAQ / Manifesto / Legal | Quiet typographic pages; one cast-type headline each; no 3D (restraint) |
| Footer | The particle signature (refined), a cleaner column grid, the badge |

---

## 9. Phases 7–8: responsiveness, performance, quality assurance

**Budgets.**
- Initial JS on any route: ≤ 230 KB gzip.
- Each scene chunk: ≤ 250 KB gzip.
- Hero GLBs: ≤ 1.5 MB on desktop, ≤ 600 KB on mobile.
- LCP: < 2.5 s on a mid-range phone, with text as the LCP element, never the canvas.
- No render loop runs while its scene is off-screen or the tab is hidden.

**Breakpoints designed, not squeezed:** 360, 390, 768, 1024, 1280, 1440 and 1920 px. Each scene has a portrait camera rig.

**Test suite.** The existing Playwright suite carries over (page sweep, links, keyboard, form, fallback, LCP, gzip,
navigation contrast). New checks:
- the assistant with no key, a stubbed stream and the brief hand-off;
- scene disposal (heap after 10 route changes);
- frame time per tier;
- the cursor on touch emulation.

Every claim in the final report will come from a run I actually did.

---

## 10. Assets

### Usable now
| File | What it shows | Planned use |
|---|---|---|
| `linkedin-video.mp4` (205 s) | Founders' message | Home chapter 6, Why CodeNicely (already in use) |
| `linkedin-video (1).mp4` (2.3 s) | Team moment | Our Space (already in use) |
| `Image-48146.jpg` | Full team in the amphitheatre | Our Space "who we are", journey "today", careers |
| `Image-98922.jpg`, `Image-99062.jpg` | Workshop in the amphitheatre | How we work, careers |
| `Image-1748.jpg`, `Image-88409.jpg` | Early office, green walls, old signage | Journey "early days" |
| `Image-21077.jpg`, `Image-39653.jpg` | Digital Detox Drawing Day | Our Space "culture" |
| `Image-64839.jpg` | BusinessGarh Entrepreneurs Meet 1.0, Raipur, April 2024 | Journey (needs a caption from you) |
| `Video-84477.mp4` (18 s, landscape) | Team yoga session | Our Space "culture" |
| `Video-2628.mp4`, `Video-83150.mp4`, `Video-79726.mp4`, `Video-80407.mp4` (vertical reels) | Office humour reels | Our Space station screens, careers |
| `logo.png`, `logo1.webp`, `cn.webp` | Official badge | Everywhere, unaltered |

### Needs your confirmation before use
- **`Video-56824.mp4` includes a clip from a feature film.** That is third-party copyrighted footage, so I will **not**
  use it on the company site.
- **`Video-20520.mp4` (TiE Raipur) and `Video-96533.mp4` (BusinessGarh)** are press interviews carrying third-party
  branding. Please tell me who is speaking in each and confirm the company may use them. I will not identify anyone
  from their face.
- **`Image-21077.jpg` and `Image-39653.jpg`** have hand-lettered graphics added on top, and `Image-21077` looks
  digitally enhanced. Please confirm they are genuine event photos the company is happy to publish.
- **`Image-64839.jpg`.** What was the award or recognition, and who should be named in the caption?

### Still needed
1. **Founders.** Individual portraits, high resolution, plain background, front and three-quarter views, plus consent
   for a 3D likeness.
2. **Journey.** Dated milestones (founding story, first office, first client, first product, moves, team-size
   milestones, awards), each with a photo where possible.
3. **Product screenshots** (desktop and mobile, high resolution) for:
   - our own products: RecruitNicely, PerformNicely, OutPilot, SteelOS;
   - client work you are allowed to show: GimBooks, Vahak, HealthPotli, KarroFin/Cashpo.

   Screen recordings would be even better.
4. **Careers.** Open roles (or "none currently"), hiring process, perks and policies, the careers email and location or
   remote policy.
5. **Office.** Wide shots of the current office, desks, meeting room and exterior, without people for the 3D
   backdrops, plus a few with people.
6. **Industry photography** you own or are licensed to use: steel yard, fabrication, trucking. Otherwise I will rely
   on the 3D alone. I will not use unrelated stock.
7. **3D licensing** (decision 6): approval for a paid or CC-BY truck model, and attribution placement (footer credits page).
8. **A Claude API key** for the assistant when you are ready; the interface is built and works offline without it.
9. **Logo.** A vector file (SVG/AI/PDF), and any approved single-colour version.

---

## 11. Order of work

Each phase ends with the build, the test suite, a visual review of the rendered pages, and a short report before the
next phase starts.

1. **Phase 2:** apply the chosen palette and type through the tokens; remove the prototype markings; cast-type component.
2. **Phase 3:** cursor (A/B study first), footer refinement, loader, transitions.
3. **Phase 4a:** Stage architecture and the homepage story (chapters 1–3 and 7 need no new assets; 4–6 use what we have
   and gain screenshots later).
4. **Phase 4b:** the metals and property industry scenes (procedural), and Our Space.
5. **Phase 5:** the assistant (interface, route, knowledge builder, brief hand-off).
6. **Phase 4c / 6:** the truck scene, journey, careers and founders, once their assets and decisions arrive; the remaining pages.
7. **Phases 7–8:** device matrix, budgets, full quality assurance and the final report.
