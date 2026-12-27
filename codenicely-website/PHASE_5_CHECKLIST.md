# Phase 5 checklist: 3D world, Our Space, remaining features

Audit date: 2026-12-23. Sources read:
- `REVISION_3_PLAN.md`
- `research/08-synthesis.md`
- `PROJECT_NOTES.md` §9
- every route in `src/app`
- `components/three/*`
- `media/`

Status key:
- **BUILD**: can be built now, honestly, from assets we have or can license as CC0 or public domain.
- **NEEDS YOU**: blocked on something only CodeNicely can provide or approve. Nothing will be invented in its place.
- **DONE**: built and checked in the browser. Section H records what was verified and how.

## A. What exists today (kept)

- Drawn Wire identity, the loader and its real-progress behaviour, the strung hero, Foundry palette and type, the homepage chapters, the 22 client logos, the product map, Caliper, page transitions and footer particles. **None of this is rewritten.**
- Inner pages use one shared header scene (`ContextScene`) with five generic variants. Some are reused across unrelated pages:

  | Variant | Used on |
  |---|---|
  | `stack` | digital-transformation, enterprises, industries, every industry page, offerings |
  | `globe` | clients, contact, global-impact |
  | `cards` | our-products, case studies |
  | `rings` | faq, founder-experience, manifesto |
  | `network` | ai-studio |

  The brief says not to reuse a generic model across unrelated sections, so these are replaced page by page (section C).

## B. Brand: the loader

| # | Item | Status |
|---|---|---|
| B1 | Wire traces the real CodeNicely badge (C ring, N, rule, outline) in step with real loading progress. The untouched raster logo (`media/logo.png`, 2917×1507) is revealed under the trace: the trace is an overlay, the artwork is never redrawn or distorted. Hands off to "WE CODE NICELY." and the hero exactly as now; no added wait. The finished badge then flies into the header logo's place. | DONE |
| B2 | A vector (SVG) master of the logo would let the trace follow the exact letterforms of CODE / NICELY. Without it the trace follows the geometric parts (ring, N, rule, outline) measured from the raster. | NEEDS YOU (optional) |

## C. Purpose-built 3D, by page

Every external model, HDRI and texture is recorded, with author and licence, in `public/CREDITS.md`. All models are Poly Haven CC0. The planet maps are Solar System Scope, CC BY 4.0, credited on the pages that show them.

| # | Page | Scene and purpose | Assets | Status |
|---|---|---|---|---|
| C1 | `/our-space` (new) | Full immersive page. See section D. | Solar System Scope textures, Poly Haven rocks, procedural print frames, team media | DONE |
| C2 | `/industries/metals-distribution` | A steel yard bay: an overhead crane carrying a coil over stacked coils and I-beams. The crane answers the scroll. | Poly Haven crane (CC0); procedural PBR coils and beams | DONE |
| C3 | `/industries/metal-fabrication` | A fabrication bench: drill press, welding cart, vice, cut plates and a short weld-spark burst on interaction. | Poly Haven (CC0) | DONE |
| C4 | `/industries/logistics-trucking` | A loading dock: roller-shutter door, trailer backed in, pallets and cartons moving in on scroll. | Poly Haven door, crates and hand truck (CC0); procedural trailer. A realistic truck tractor needs a CC-BY or paid model (see G4). | DONE (dock); truck NEEDS YOU |
| C5 | `/industries/property-community-management` | An apartment block whose units light up as residents, dues and requests come in. | Procedural block at real proportions (3 m floors, 3.6 m bays); Poly Haven yard HDRI. No external facade model is used. | DONE |
| C6 | `/industries` (index) | No 3D. The real industry photographs say it better: each row carries its photo, and a tension rule opens the list. | Existing Unsplash photos | DONE |
| C7 | `/clients`, `/global-impact`, `/contact` | An accurate, lit Earth with day map, night lights, clouds, ocean glint and a 23.4° tilt, plus arcs from Raipur to the named markets. | Solar System Scope (CC BY 4.0, NASA-derived), credited under the globe | DONE |
| C8 | `/our-products` | The actual products on devices: laptop and phone rigs showing the public-site captures of SteelOS, RecruitNicely, PerformNicely and OutPilot. Turn on hover or drag. | An oak desk with an unbranded display and a laptop whose lid opens; the screens cycle through the four public captures, and a tap advances them. Poly Haven plant, notepads and stationery. | DONE (in-app screens NEEDS YOU) |
| C9 | `/ai-studio` | Document processing as a physical line: documents ride a roller conveyor through a scanning gate, their fields (Vendor, Date, Total, Terms) lift off, and each page is routed to Approved, Needs review or Routed. This shows what the studio builds better than an abstract model diagram would. | Procedural | DONE |
| C10 | `/offerings`, `/digital-transformation`, `/enterprises` | Digital architecture, with a different composition per page: services assembling (a wireframe drawn in pencil, then built on a phone), legacy-to-modern migration (a card-index drawer and an old TV feeding a server rack along a brass wire), enterprise systems joined (racks, badge readers and an overhead fibre tray). | Procedural; Poly Haven drawer, TV and stationery | DONE |
| C11 | `/case-studies` and detail pages | An art-directed hero per study, built from that study's own industry; never another client's. Vahak: the loading dock. CashPo: the document pipeline. GimBooks: a kirana counter with a bahi-khata ledger and a receipt printer. HealthPotli: a pharmacy counter packing an order. | C4, C9 and two new counter scenes (procedural, plus Poly Haven cartons and crate) | DONE |
| C12 | `/founder-experience` | Keeps its gyroscope (the Fx framework). | Existing | keep |
| C13 | `/faq`, `/manifesto`, legal pages | Quiet pages, as planned. The manifesto keeps a slow, still rings scene; FAQ drops the 3D in favour of the strings: a pluckable tension rule above each topic. | Existing | DONE |

## D. Our Space (`/our-space`)

| # | Item | Status |
|---|---|---|
| D1 | A dark, cosmic scroll journey: native scroll with a sticky WebGL stage, the camera easing between stations as DOM chapters pass. Realistic planet textures, a star field, an instanced asteroid belt and atmospheric scattering on planets. | DONE |
| D2 | **Who we are**: the full-team photo (`Image-48146`) and the five-years photo, as physical prints floating in orbit. | DONE |
| D3 | **How we work**: workshop photos (`Image-98922`, `-99062`) and the office reels (`Video-2628`, `-83150`, `-79726`, `-80407`) on screens around a station. | DONE |
| D4 | **Where it started**: early-office photos (`Image-1748`, `-88409`). | DONE |
| D5 | **Culture**: the yoga session (`Video-84477`). | DONE |
| D6 | Click or tap any print to see it full size with its caption. Keyboard and screen-reader equivalents are provided (every print is also a DOM figure). | DONE |
| D7 | Mobile: one body per screen, no asteroid belt, smaller textures, DOM photos. Reduced motion: a still composition with all photos as a normal gallery. | DONE |
| D8 | Images `Image-21077` and `-39653` (Digital Detox Drawing Day?) and `Image-64839` (BusinessGarh, April 2024?) need you to confirm what they show before they're used. | NEEDS YOU |
| D9 | `Video-20520` and `-96533` show people I can't identify or confirm consent for. `Video-56824` is a film clip and is never used. | NEEDS YOU |
| D10 | Linked from the Company menu, the footer, the About page (under the team photo) and the homepage People chapter. | DONE |

## E. Assistant (`/api/assistant` + UI)

| # | Item | Status |
|---|---|---|
| E1 | A Node route using the official `@anthropic-ai/sdk` (the one new dependency) and `claude-sonnet-5-5` (your earlier approval). The key lives only in `ANTHROPIC_API_KEY` on the server. Streaming responses; refusal fallback enabled. | DONE |
| E2 | Knowledge generated from `src/content/*.ts` only (verified facts), with prompt caching. The assistant is told to say "I don't know, the team can tell you" rather than guess. | DONE |
| E3 | Tools: `link_to_page` (validated against real routes) and `draft_project_brief`, which only *drafts* a card. **Nothing is sent** until the visitor reviews it and presses "Send to the team", which posts through the existing `/api/contact`. | DONE |
| E4 | Limits: per-IP rate limit, daily cap, 2,000 characters per message, 20 turns, no chat storage. When there's no key, the route returns 503 and the UI says so honestly. | DONE |
| E5 | UI: an "Ask" control in the header opens a sheet (desktop 480px, mobile full height); the same assistant sits inline on `/contact`. The mobile menu has an "Ask CodeNicely" entry. | DONE |
| E6 | The API key and a Resend sender domain, for live use. | NEEDS YOU |

## F. Remaining interaction and storytelling

| # | Item | Status |
|---|---|---|
| F1 | Caliper cursor states and string interactions on every page that lacks them (strung page headings, tension rules between index sections, hanging items). Added: FAQ topics, the industries index and the assistant section on /contact. | DONE |
| F2 | 3D scene transitions: scenes fade in when ready and are disposed on route change; WebGL contexts are never leaked. | DONE |
| F3 | Founders' relief portraits (`/why-codenicely`): built from real portraits, but only with the founders' consent and supplied photos. | NEEDS YOU |
| F4 | Company Journey (`/journey`): only "Founded 2017, Raipur" is verified. Not built until dated milestones are supplied; no dates will be invented. | NEEDS YOU |
| F5 | Careers: stays linked to the current site until roles and information are supplied. | NEEDS YOU |
| F6 | Real product screenshots from inside the apps, when supplied. The device rigs (C8) are built to accept them. | NEEDS YOU |
| F7 | A captions (WebVTT) file for the founders' video. | NEEDS YOU |

## G. Asset sourcing and licences

| # | Item | Status |
|---|---|---|
| G1 | Poly Haven models, textures and HDRIs: CC0. Downloaded, optimised offline (gltf-transform, not added to the project), self-hosted. | DONE |
| G2 | NASA imagery: not used directly. The Earth and planet maps come through Solar System Scope (G3), which credits NASA. | n/a |
| G3 | Solar System Scope planet textures: CC BY 4.0, credited in `public/CREDITS.md`, under the Earth on /clients, /contact and /global-impact, and on the last chapter of /our-space. | DONE |
| G4 | A realistic truck tractor for the logistics scene: no CC0 realistic model found yet. It needs your approval for a CC-BY (attribution) or paid model. | NEEDS YOU |

## H. Verification (at the end)

Done on 2026-12-24 on the production build. Results, and what could not be verified, are in `PROJECT_NOTES.md` under "Revision 3, Phase 5". Two defects were found and fixed along the way: WebGL contexts leaking across client navigation, and the off-centre Our Space viewer.


- `tsc`, `eslint`, `next build`.
- Every route, including `/our-space`, at 10 sizes from 320px to 2560px.
- Console and page errors, horizontal overflow, clipped text.
- Reduced motion, touch, frame timing under CPU throttle, WebGL context and memory cleanup across navigations.
- Assistant offline (503) path, and the brief-confirmation flow with a mocked response.
- Credits updated; `PROJECT_NOTES.md` updated.
