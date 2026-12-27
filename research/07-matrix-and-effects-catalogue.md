# 7 · Comparative matrix and effects catalogue

## 7.1 Comparative matrix

There are no numeric scores here. Each cell gives a judgement and its reason, based on the inspections in docs 01 and 06. "Fit" means fit with `CLAUDE.md`'s EDITORIAL ENGINEERING direction and CodeNicely's business: a software studio that sells to companies and founders.

| Site | Fit for CodeNicely | Narrative | Technical craft | Performance discipline | Mobile | Accessibility observations | Take | Leave |
|---|---|---|---|---|---|---|---|---|
| **Brunello "Journey of Wonder"** | **Low–medium.** A luxury consumer campaign: one scene, no scroll. | Choice-driven, with a single task | High. The WebGPU scene is art-directed. | Weak: ~8.3 MB for one screen | Same scene; works | Audio is off by default (good). The scene has no text alternative. | Interaction that *responds to choices*; art direction over polygons | The weight; spectacle with no information |
| **TitanX** | **Medium.** B2B, the closest *business model* (selling to companies). | **Strong argument structure** | Modest: Webflow and GSAP | Poor: about 25 trackers, 227–250 requests | Cookie sheet covers ~40%; 21 errors on mobile | Captioned video (good) | Manifesto video with captions; proof ordering; footer wordmark | Tracker load; consent UX |
| **The Meridian Bureau** | **High.** An agency like CodeNicely: founders, work and process. | **Human and specific**: founders, real work, a clear way to start | High and *restrained*: small vanilla modules | Good habits: video posters, `preload="none"`, pre-blurred glass. Still ~7.9 MB of video. | **Excellent**, with a sticky call bar | 66–67 empty `alt` attributes (decorative, by intent?) | Overlap chapters, seam fades, reveal tiers, founders section, footer curtain | Volume of autoplay video |
| **Pre-Stealth** | **Medium–high** as an *explanation* model | **Disciplined "explain the machine"** | High: hand-built canvas, dithering | **Very good**: ~1.4 MB | Good; "Tap anyone" | Hover information is mirrored by tap. Canvas content isn't exposed to assistive tech. | Inspectable hero; definition card; metric-over-time | Pixel-art style (not your brand) |
| **Vine Ventures** | **Medium.** The cream/green palette is close to yours, and the restraint is relevant. | Minimal | Medium, applied tastefully | **Excellent**: ~650 KB | Good | Clean, simple DOM | Branch-to-name list; city clocks; lightness | A thin story; 3D globe for little gain |
| **Intergest Canada** | **Medium–high.** Services B2B with a patient, problem-led story. | **Strong**: problem built word by word, then resolved | High: three canvases, unified image treatment | Poor: ~12.8 MB and 36k px long | Works but long | 48 empty `alt` | Consistent photo treatment; stepwise argument; map story | Length; image weight |
| **Axiom Power** | **Medium** for *type system* only (fictional template) | Conventional | Medium: standard GSAP and Lenis stack | Couldn't be measured (cross-origin timing) | Works | — | Mono datasheet labels | Anything recognisably "template" |
| **WeEvolveIT** | **Medium.** IT consultancy, the same category. | Conventional, with a method | Medium–high: four three.js canvases | Good: ~1.0 MB | **Giant titles break mid-word** | — | Progress-dot track; problem-prompt input | Globe-as-hero cliché; mono-everything |

**Overall.** For CodeNicely, the most useful references are **Meridian** (structure and humanity), **Pre-Stealth** (explaining a system and keeping it light), and **Intergest** (one consistent visual treatment plus a patient argument). **TitanX** sets the bar for the founders'-video pattern. The others contribute one idea each.

## 7.2 Effects catalogue

**Sources.** Each entry names where the effect comes from: **R** (repos: S = Spylt, C = Cuberto, P = Portfolio) or one of the eight reference sites.

**Columns:**
- **Complexity:** S, M or L, as in doc 05.
- **Performance:** runtime cost.
- **Suitable section:** a [Proposed] placement.

### Three.js / WebGL

| Effect | Source | Behaviour | Technique | Complexity | Performance | Mobile fallback | Accessibility | Suitable section |
|---|---|---|---|---|---|---|---|---|
| Scroll-driven camera path with holds | R-P | The camera settles on chapters; captions appear while it's still | Catmull–Rom keys, `stop`/`glide`, a single ticker | L | High (tiered) | `HERO_TALL` framing; static poster at the lowest tier | `sr-only` story copy; DOM captions | Hero only (if a 3D hero is approved), kept short |
| Architectural "drawn" scene | Brunello (style), Intergest (dots) | A structure built from lines or dots, not shaded realism | `LineSegments`/`EdgesGeometry` or `Points` with custom materials [Inferred approach] | M–L | Medium | Pre-rendered image or video loop | `aria-hidden` canvas; the headline stays DOM | Hero background *behind* the typography |
| Dot-built landmark | Intergest | A landmark (CN Tower) made from points | three.js `Points` sampled from geometry [Inferred] | M | Medium | Static image | Decorative | Hero accent, or the "Raipur" origin moment |
| Draggable globe with arcs | Vine, WeEvolveIT | A rotating globe with links between places | three.js sphere and arc curves | M | Medium | Flat SVG map | The map needs a text list of markets | Markets (as **flat SVG**, recommended) |
| Particle text assembly | WeEvolveIT | Points gather into a phrase | Text → sampled points → tween | M | Medium | DOM text | Real DOM text must be present | "WE CODE NICELY." once, at most |
| Quality tiers + fps watcher | R-P | Steps down on slow frames | GPU string + frame-time windows | M | Positive | It *is* the fallback | — | Any WebGL piece (mandatory) |

### Shaders

| Effect | Source | Behaviour | Technique | Complexity | Performance | Mobile fallback | Accessibility | Suitable section |
|---|---|---|---|---|---|---|---|---|
| Noise-wipe image transition | R-C (Shery style 4) | Images dissolve into one another | `step(uScroll - uSection, sin(c) + uv.y)` plus simplex wave | M | **High** (full-viewport canvas) | Crossfade | Respect RM | Not recommended |
| Fog page transition | R-P | Fog wipes between pages | FinishEffect shader + Barba | M | Medium | CSS fade | Respect RM | Not recommended (use the View Transitions API) |
| Bayer dither scan | Pre-Stealth | Shapes dithered to a dot pattern | Ordered dither on 2D canvas [Inspected `model.js`] | M–L | Low–medium | Static frame | Text explanation alongside | A "How we build" explainer, if you want a distinctive visual |
| Halftone/duotone images | Intergest | Photos rendered as brand-coloured dots | Pre-processed `webp` [Inferred] | S (at build time) | Low | Same file | Normal `alt` text | Team and office photos |
| Bloom/grain post stack | R-P | A filmic finish | postprocessing passes | M | High | Off | — | Not recommended; at most CSS grain |

### Typography

| Effect | Source | Behaviour | Technique | Complexity | Performance | Mobile fallback | Accessibility | Suitable section |
|---|---|---|---|---|---|---|---|---|
| Char/line rise through a mask | R-S, R-C, Axiom | Characters rise from below their line | SplitText + `overflow:hidden` lines | S | Low | Same | `aria-label` on the parent; wait for `fonts.ready` | Hero headline; section titles |
| Word fill at reading speed | R-S | Words light up as you scroll | Scrubbed colour stagger | S | Low | Same | Start ≥35% opacity; full under RM | Manifesto |
| Key phrase band/mark | R-S (band), R-P (ring) | One phrase marked per statement | `clip-path` wipe or SVG stroke draw | S | Low | Same | Never meaning-only colour | Hero and titles (*the signature device*) |
| Rotating benefit word | Meridian | "We get you more [bookings / …]" | Word swap with an icon chip | S | Low | Same | `aria-live="off"`; pause control or a slow cycle (WCAG 2.2.2) | Services, rather than the hero: a cycling headline weakens the single positioning line the hero needs |
| Blur-to-focus headline | Meridian | Headings come into focus | `filter: blur` → 0 with opacity | S | Low–medium (blur cost) | Opacity only | RM: none | Section headings |
| Footer wordmark curtain | Meridian, TitanX, Axiom, R-P (glow) | A giant wordmark rises; links sit over it; the glow follows the cursor | Letter rise + radial mask | M | Low | Static | Real link text | Footer: "WE CODE NICELY." |
| Stepwise argument | Intergest | One word or phrase per step builds a problem | Sticky stage + step swaps | S–M | Low | Stacked | All steps in the DOM | "Why CodeNicely" |
| Mono datasheet labels | Axiom | Small mono metadata around headings | Type system | S | — | Same | — | Everywhere (system) |
| Definition card | Pre-Stealth | A dictionary entry as a section | Layout | S | — | Same | — | Manifesto or "WE CODE NICELY." |

### Pointer

| Effect | Source | Behaviour | Technique | Complexity | Performance | Mobile fallback | Accessibility | Suitable section |
|---|---|---|---|---|---|---|---|---|
| String / tension rule | R-C | A line bends toward the pointer and springs back | SVG `Q` path + GSAP (see doc 02) | S | Very low | Static rule | `aria-hidden`; RM: static | Dividers; "integration strings" diagram |
| Branch to hovered name | Vine | A connector grows to the hovered item | SVG path draw | M | Low | Tap or no connector | Works with focus too | Clients list |
| Inspectable hotspots | Pre-Stealth | Hover or tap parts of an image to get labels | Hit areas over canvas or SVG | M | Low | Tap | Mirror as a DOM list / buttons | Hero drawing or systems diagram |
| Media circle | R-C | A circle with media follows the cursor over words | Shery `hoverWithMediaCircle` | S–M | Medium | None | Never the sole route to content | Services words (optional) |
| Magnetic buttons | R-C | Buttons pull towards the cursor | Offset ±20 px with GSAP `quickTo` | S | Low | None | Hit area unchanged | Primary CTA |
| Selection-box cursor tag | R-P, Pre-Stealth | A box and label around interactive targets | Cursor overlay | S | Low | None | Native cursor kept | Work grid |
| Pointer parallax | Axiom | Hero object tilts towards the pointer | Transform lerp | S | Low | Device tilt off; static | RM: off | Hero 3D (small amplitude) |

### Scroll

| Effect | Source | Behaviour | Technique | Complexity | Performance | Mobile fallback | Accessibility | Suitable section |
|---|---|---|---|---|---|---|---|---|
| Overlap chapters | Meridian, R-S | The next section slides over the last | Lag on `.sf-slide` / sticky + transform | S–M | Low | Native sticky | No hijack | Chapter transitions |
| Seam colour fade | Meridian | Background crossfades over a fixed 900 ms | Observer + CSS transition | S | Low | Same | Contrast checked for every ground | Cream/ink/cobalt chapters |
| Circular aperture to video | R-S | A circle grows to a full-bleed video | `clip-path: circle()` scrub | S–M | Medium | Plain video block | Real play button, captions | Founders' video |
| Pinned image stage + scrolling list | R-C | A list scrolls past a fixed image that swaps | Sticky + observer | M | Low | Stacked | Images have `alt`; list is real links | Work / case studies |
| Sticky stacking plates | R-P (holds), Meridian | Each case gets a moment, then the next stacks on it | `position: sticky` + scale | S–M | Low | Stacked | — | Products (RecruitNicely, PerformNicely, OutPilot) |
| Progress-dot track | WeEvolveIT | Shows the step within a chapter | Scroll progress | S | Low | Same | `aria-hidden` (headings carry structure) | Process |
| Horizontal pin | R-S | Sideways gallery | Pin + x translate | M | Medium | Stacked (required: `claude.md` line 580) | Items must be focusable; scroll position follows focus | Work or products on desktop only (permitted by `claude.md` lines 299 and 424); one chapter at most |
| Scroll-to-navigate | R-P | Overscroll changes page | Overscroll detection | M | — | — | Disorienting | **Avoid** |
