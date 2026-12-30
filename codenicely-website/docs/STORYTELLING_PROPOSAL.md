# Information storytelling: audit and motion proposal (Stage 1, 27 Dec 2026)

## 1. What exists today

All 34 routes were inspected on the production build (Edge and Playwright, 1440 and 390). Every `main section` was classified by surface, height, list and paragraph count, word count and the motion already attached (`scratchpad p14/classify.json`).

| Owner | What it drives now |
|---|---|
| **GSAP + ScrollTrigger** (`ScrollStory.tsx`, the only GSAP user) | Heading voices (lines, words, chars, weight, ink, assemble), lead lines, handoffs, plates, media parallax, the progress bar. Every other below-fold `[data-reveal]` element gets the same generic "rise 64 px and fade" scrub |
| **CSS scroll timelines** | Step track (D2: rule fill, marker, outline numbers to solid), name sweep (D8, clients), WeekTrack bars |
| **CSS + RevealObserver** | Drawn rules on `[data-rules]` rows (D1), drawn lists (`Bullets`), answering rows on hover, drawn underline |
| **Components** | `WordFill` (home, AI Studio belief, manifesto bodies), `Counter` / `CountText` (published figures), `ProcessTrack` (approved sticky process), `StackDiagram`, `Rattle`, `CastType` |
| **Framer Motion** | Menu and assistant only |
| **Lenis** | Desktop smoothing only; ScrollTrigger reads it |

**Finding.** Headings are well treated. The *information under them* is not. Ruled rows, Q&A pairs, figure ledgers, groups of examples, timelines and spec tables all arrive the same way: as one block rising 64 px. On a long page (offerings 2,800 px, why-codenicely timeline 2,450 px, enterprises five list sections) the visitor sees the same entrance a dozen times. Hierarchy *inside* a row (title vs. body, figure vs. caption) plays no part in the motion.

## 2. Principles for this phase

1. **Motion follows the information's own structure.** A figure rises, then its caption answers it. A row's title arrives before its explanation. A sequence is connected by a line that is drawn as you read it.
2. **One pattern per kind of information,** chosen for the content, never applied blanket-wide.
3. **Nothing new is pinned, nothing changes scroll speed,** and there is no horizontal hijack. The approved sticky process and stack stay as they are.
4. **Transforms, opacity and registered custom properties only** in anything scrubbed; no layout properties tweened.
5. **Phones:** shorter distances, the same order, native touch scrolling. Reduced motion: the finished state, nothing hidden.
6. **One lifecycle.** Patterns are separate modules (`src/components/motion/patterns/*`), each small, independently enabled by a `data-motion` attribute and configured by `data-motion-*` options. They run inside `ScrollStory`'s single GSAP context, so they are cleaned up on route change with everything else. They **claim** their elements, so the generic block rise never doubles them.

## 3. Pattern library

| Pattern | For | What happens (scroll-linked, reversible) | Reference technique, reinterpreted |
|---|---|---|---|
| `ledger` | A figure and its caption, row by row (case-study outcomes) | The row's rule draws from the left. The figure rises out of its own line mask, and the caption slides out from the figure's edge. The figure and its words read as one statement | Spylt paragraph wipes, Stripe clip reveals; no counters on long-form figures (the top figures row already counts) |
| `focus` | Long capability sequences (offerings A–G, DT pillars, home "Six ways") | As each row crosses the reading line it becomes the active one: full ink and the WONK lean. Rows not being read step back to 58% ink on wide screens, in the approved `ProcessTrack` language. The drawn rule fills ember under the active row | Cuberto services list (active row leads), our own process emphasis |
| `cascade` | Ruled title / body rows (Q&A pairs, perks, groups, roles, spec rows) | The rule draws, the title rises from its mask, then the explanation's lines follow. Primary information leads secondary | Vercel line masks, Spylt line reveals |
| `thread` | Vertical sequences in time (the why-codenicely timeline, `StepRail`) | A 1 px spine is drawn down the sequence with the scroll. Each entry's year or number turns solid as the spine reaches it | Vine Ventures connectors, Cuberto SVG strings, Portfolio Storyline progress variable |
| `figures` | Rows of published figures (`Figures`, `Proof` metrics) | Separators draw. The caption rises after its number. The counting stays as it is | Editorial data rows |
| `run` | Runs of short items (stack chips, groups' examples, "who we build for") | Items arrive in reading order 40 ms apart, from slightly below their baseline | Typographic cascade |
| `decode` | AI Studio's short technical labels only | The label resolves from neighbouring glyphs into its text, left to right, once. Screen readers get the real text throughout | A precise, "machine" personality for one page only |
| voice `read` | Long statements set in Fraunces (case-study context, mission lines) | Words turn from the secondary to the primary ink as they are read. Colour only, inline spans, kerning kept | Spylt message fill, already approved as `WordFill`; generalised as a heading voice |

## 4. Page personalities

| Page type | Personality | Patterns |
|---|---|---|
| Home | Cinematic set pieces (approved scenes, string, figures) with one editorial list | `focus` on "Six ways"; the rest unchanged |
| Offerings | Sequential capability storytelling, joined to the approved process | `focus` on offerings A–G; `run` on "Who we build for" |
| AI Studio | Precise, experimental, technical | `decode` labels, `run` on the stack chips; WordFill belief kept |
| Case studies | Editorial data and narrative progression | `read` on Context, `ledger` on outcomes; Challenge and Solution lists keep their drawn dashes |
| Industries | Subject-led (approved photo index and scenes) | `cascade` on "Where the work gets stuck today" |
| Locations | Connected information: time bridge (existing), Q&A | `cascade` on Q&A pairs |
| Careers | Human | `cascade` on "Why Join"; `cascade` on role rows |
| Our Products | Structured product storytelling | `cascade` on spec rows |
| Manifesto | Deliberate pacing, big statements | `read` on the mission statement; beliefs keep `WordFill` |
| Company (why-codenicely, global-impact) | Founder-led narrative over time | `thread` on the timeline; `figures` on the figures row; `read` on the mission |
| Audience (startups, scaleups, smb, non-tech, founder-experience) | Practical, plan-shaped | `cascade` on pairs and groups; `figures` on proof metrics |

## 5. Route-by-route proposal

| Route | Static sections today | Proposed treatment |
|---|---|---|
| `/` | "Six ways" (6 rows, 232 words) | `focus`. Everything else is approved set pieces: unchanged |
| `/offerings` | Offerings A–G (2,804 px, 32 items); "Who we build for" | `focus`; `run` |
| `/ai-studio` | Integration list, AI offerings (14 items), products, stack chips | `decode` on the offering labels; `run` on chips; `cascade` on product rows |
| `/case-studies/[slug]` ×4 | Context statement, outcomes | `read`, `ledger` |
| `/case-studies` | Study list | `figures` on each study's metrics |
| `/digital-transformation` | Six pillars (24 items) | `focus` |
| `/enterprises` | Innovation rows, solutions, models, stories, AI, security | `focus` on innovation rows; `cascade` on solutions |
| `/founder-experience` | Five pillars, 7-week journey, bootstrapped | `focus` on pillars; WeekTrack unchanged |
| `/why-codenicely` | Mission, timeline (2,447 px), philosophy, "designed for" | `read`, `thread`, `cascade` |
| `/global-impact` | Mission figures, clients, future | `read` on the mission line; `cascade` on future |
| `/manifesto` | Beliefs (1,965 px), mission | `read` on the mission; beliefs unchanged (WordFill, approved) |
| `/careers` | Why Join, roles | `cascade`, `cascade` |
| `/what-its-like` | Week track, day, support | `cascade` on support |
| `/non-tech-founders`, `/startups`, `/scaleups`, `/smb` | Pairs, groups, proof | `cascade`; `figures` on proof metrics |
| 4 location routes | Q&A pairs, products, FAQ | `cascade` on the pairs; `figures` on proof metrics |
| `/industries`, `/industries/[slug]` | First-project list; "stuck today"; "Before you call" | `cascade` |
| `/our-products` | Four spec plates | `cascade` on spec rows |
| `/our-space` | Approved experience | Unchanged |
| `/clients` | Roll call (D8 sweep), word of mouth | Unchanged (already scroll-linked) |
| `/contact`, `/faq`, `/privacy`, `/terms`, 3 "coming soon" pages | Forms, answers, legal text, sparse | Unchanged: motion would slow reading or decorate emptiness |

## 6. Verification plan

- Before and after captures from production at 1440 and 390: mid-scroll frames of each changed section, plus reduced-motion finals.
- `tsc`, eslint and `next build`.
- All-route checks:
  - responsive sweep (6 widths), CLS, reduced motion, rattle, no-WebGL and Save-Data, handoff geometry, per-heading voices;
  - a new pattern check: every claimed element reaches its final state when scrolled past, and none is left hidden;
  - route-change cleanup: navigate across routes and confirm no ScrollTriggers leak.
- Controlled performance A/B with `prof.py` (same routes, same widths, two runs, with a control route) before and after each group.

## 7. Implemented (27 Dec 2026)

Code: `src/components/motion/patterns/` (one small module per pattern, plus `index.ts` as the registry and `text.ts` for the shared word wrapper). All of it runs inside ScrollStory's single `gsap.context`, so cleanup on route change, resize and reduced motion is the existing one. No new dependency and no new animation owner. Markup opts in with `data-motion="<name>"`; CSS lives under "Information patterns" at the end of `globals.css`. Full reference: `MOTION_LANGUAGE.md` §3.4.

What each route got, taken from the pattern check on the production build:

| Route | Patterns |
|---|---|
| `/` | `focus` (Six ways), `figures` |
| `/offerings` | `focus` (A–G), `run` ×2 (who we build for, AI tools) |
| `/ai-studio` | `decode` ×2 (capability and offering labels), `run` (stack chips) |
| `/case-studies/[slug]` ×4 | voice `read` (Context statement), `ledger` (business impact) |
| `/digital-transformation` | `focus` (six pillars), `figures` |
| `/founder-experience` | `focus` (five pillars) |
| `/enterprises` | `cascade` (innovation rows) |
| `/why-codenicely` | `thread` (timeline), `figures` |
| `/global-impact` | `figures` (goals), `run` (markets), `cascade` (themes) |
| `/careers`, `/what-its-like`, `/podcast`, `/non-tech-founders`, `/startups`, `/scaleups`, `/smb`, 4 location routes | `cascade` on Pairs and Groups (shared `blocks.tsx`) |
| `/industries/[slug]` | `cascade` ("Where the work gets stuck today") |
| All other routes | Unchanged |

Deviations from the proposal, and why:

- **Focus has no WONK lean.** Transitioning `font-variation-settings` makes the browser lay text out again on every frame. That was measured on /offerings at 1440: jank went from 9.5 to 30 and layout time from 0.7% to 9.2%. The active row now leads with ink, a 0.22em translate and the ember rule, and the WONK stays on hover only. After the change: jank 7, layout 0.9%.
- **Enterprise innovation uses `cascade`, not `focus`.** It has four short rows, so an active-row state had nothing to step through.
- **No `read` on the manifesto, why-codenicely or global-impact mission lines.** The manifesto mission is one of the six approved rattle headings and already has the `weight` voice. The others are short labels, and a third treatment would be decoration.
- **Not done:** `figures` on the case-studies index and the Proof metrics (each metric already rises with its list item, so a second animation would nest inside it); `cascade` on SpecPlate (a `details` element whose rows mount on open) and on the career Roles (a dt/dd grid that the block rise already handles cleanly); `cascade` on the ai-studio product rows and the why-codenicely philosophy. These can be added later through the same attribute.

> **Correction, 29 Dec:** the site has 39 pages, not 34. The "all 34 routes" checks below used a list that left out GimBooks, HealthPotli, metal fabrication, logistics and property. Those five were checked on 29 Dec: patterns settle at 1440 and 390, and there is no overflow or page error at six widths. The patterns therefore run on 27 of 39 pages.

## 8. Verification (production build, Edge via Playwright, browser emulation only, no physical devices)

- `tsc --noEmit` clean, eslint clean on `src/components/motion`, `next build` clean.
- Pattern check (all 34 routes, 1440 and 390): every claimed element reaches its final state with nothing left hidden, moved or unread, and no decode overlay is left behind. One failure was found and fixed. On /why-codenicely at 1440, thread rows read "unreached" at the very bottom of the page, because a trigger with `end: "max"` reports inactive at progress 1. Rows are now marked per callback; checked again OK at both widths.
- Responsive sweep (320, 390, 768, 1024, 1440 and 2560): no overflow, no masked text, no page errors. The only flag is the known `/our-space` clip false positive.
- CLS on 50 route/width pairs: all OK, max 0.0001. Reduced motion: every finished state is correct (steps solid, rules drawn, counts exact, nothing hidden).
- Rattle on the six approved headings: ALL OK, including touch. No-WebGL and Save-Data: every still loads. Per-heading voices: 68 of 68 correct at both widths. Handoffs: no failures (the known false flags in hv's voice column are unchanged).
- Route changes, through `p14/nav3.py`: 24 client navigations across 6 routes, 4 cycles. Every visible pattern settles, nothing stale is left (no decode overlays, no `data-focusing`) and there are no page errors. JS heap at `/` after forced GC: 35.6, 36.0, 36.5 and 36.9 MB. `cacheComponents` keeps visited routes mounted but hidden, so the checks only cover rendered elements.
- Performance (`prof.py`, 1440, before and after on otherwise identical builds): `/` busy 47.8 → 50.2%, jank 44.5 → 46; `/offerings` busy 59 → 59.8%, jank 9.5 → 7; `/ai-studio` 54.8 → 54.6%; `/case-studies/vahak` 49.9 → 52.2%; `/faq` control 41.1 → 39.8%. Batch 2 was within noise except `/careers` jank 19.5 → 26.5. A same-build A/B with the patterns stripped gave 27/24/22 with them, 26/28/18 without them, and 25/22/23 with rules stripped as well. So that change is session variance on a heavy route, not the patterns.

Before and after frames, taken mid-scroll at 1440 and 390 from the same build with `data-motion` switched off for "before": `docs/storytelling/{home,off,ai,vahak,dt,why,gi,careers}-{1440,390}.png` (Home Six ways, offerings A–G, AI Studio labels, Vahak outcomes, DT pillars, why-codenicely timeline, global-impact goals, careers Why Join). Each sheet shows the section entering and mid-read.
