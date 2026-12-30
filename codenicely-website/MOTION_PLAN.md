# Motion, typography and 3D expansion: page-by-page plan (25 Dec 2026)

This phase adds to the approved design; it does not replace it. The loader, page transition, header entrances, the menu, the six rattle headings, the curtain, the city and the founder scenes stay as they are.

## 1. What already moves (inventory)

Every page already has:
- the generic `data-reveal` rise;
- scrubbed line masks on display h2s (ScrollStory);
- the dark-plate curtain;
- the PageHeader word rise.

The distinctive devices are concentrated on `/`, `/why-codenicely`, `/manifesto`, `/offerings` and `/our-space`. The rest are almost entirely generic. Nothing at all moves in:
- the contact form and its aside;
- the legal pages;
- every FAQ `<details>`;
- the case-study next-study link;
- the city's district list;
- the stack diagram;
- the Our Space opening text.

Figures written as text (case-study metrics, global goals, Proof values) never count.

## 2. New devices (built once, used selectively)

Each device has a reason tied to the content it sits on. No floating shapes, particles or decorative gradients.

| # | Device | Reason | Where | Mobile | Reduced motion |
|---|---|---|---|---|---|
| D1 | **Rules that draw**: a ruled list's hairline extends left to right as its row arrives; the row's index ticks in | The rows already are a ruled list; the rule becomes the reading guide | Ruled lists only (offerings A–G, the six DT pillars, enterprise challenges, FE pillars) | Same | Rules drawn |
| D2 | **Step track**: a line beside numbered steps fills with scroll; an ember marker travels it; each number turns from outline to solid when the marker reaches it | Sequences are processes; progress should read as progress | Process and steps sections (offerings process, DT steps, industry first project, non-tech StepRail, industry "how it runs") | Vertical track, same behaviour | Solid numbers, full line |
| D3 | **Figures that count, from text**: the number inside "40%", "3x" or "₹1,000 crore" counts up; width is reserved so nothing moves | Published figures deserve the same weight as the home page's | Case-study metrics (index and detail), global goals, audience Proof | Same | Final value |
| D4 | **Answers that open**: `<details>` animates its height (`::details-content`, `interpolate-size`) and the answer settles in | Accordions currently snap | FAQ, industry FAQ, location FAQ, careers roles | Same | Instant |
| D5 | **Contents marker**: the legal contents list marks the section being read with a sliding ember bar | Long legal text needs orientation; motion stays quiet | `/privacy`, `/terms` | List hidden (single column) | Marker without the slide |
| D6 | **Drawn field lines**: a field's rule draws from the left on focus; the aside enters | The form is the page's purpose; focus should be unmistakable | `/contact` | Same | Instant colour change |
| D7 | **Directional hover**: the title moves a few pixels towards its arrow and the arrow's shaft extends | Rows and cards that link should say where they go | Case-study index rows, the next-study link, industry rows, Already-here links | Touch: none (tap navigates) | No movement; colour only |
| D8 | **Name sweep**: each client name brightens from secondary to primary ink as it crosses the middle of the screen | "Every name" is a roll call; reading it should feel like one | `/clients` "Every name" | Same | Primary ink |
| D9 | **Leader to the model**: on wide screens a hairline extends from the page kicker towards the 3D scene, ending at the ember stop | Ties the page's label to its model once the camera settles | Pages whose opening carries a 3D scene | Not shown (scene sits below the text) | Drawn |
| D10 | **Opening words**: the Our Space title and intro rise word by word like every other page title | It is the only page title that doesn't | `/our-space` | Same | Static |

Devices are switched on per section, never site-wide. D1 and D2 never share a section, and expressive sections are separated by quiet ones.

The implementation stays on existing infrastructure:
- the RevealObserver `data-in` hook;
- CSS scroll-driven timelines (already used by WorldPanels), guarded by `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`;
- GSAP only where one is already loaded.

No new dependencies. Nothing pins the scroll; long sequences use `position: sticky`.

## 3. Page by page

Rhythm marks: **Q** = quiet section, **E** = expressive section.

| Route | Sections touched (device) | Rhythm |
|---|---|---|
| `/` | Already rich. City district list: D7 hover only. No new entrances. | unchanged |
| `/why-codenicely` | Philosophy grid: none (Q). Comparison table: rows rule in (D1). | E Q E |
| `/founder-experience` | Pillars: D1. Journey: D2 (four stages). | Q E Q |
| `/manifesto` | Belief numbers: D1 rules. | Q |
| `/offerings` | Offerings A–G: D1. Process (carbon): D2 with a sticky heading on wide screens. Stack: unchanged (Ujjwal scene). | E Q E |
| `/ai-studio` | Opening: D9. Capability grid: Q. AI products: D7. | E Q |
| `/digital-transformation` | Opening: D9. Pillars: D1. Steps: D2. Proof figures: already counting. | E Q E |
| `/enterprises` | Opening: D9. Challenges: D1. Engagement models: Q. Security photo: unchanged (mask and parallax). | E Q E |
| `/our-products` | Opening: D9. Spec plates: Q. | Q |
| `/clients` | Every name: D8. | E |
| `/case-studies` | Index rows: D3 metrics + D7. | E |
| `/case-studies/[slug]` | Figures: D3. Next-study link: D7. | E Q |
| `/industries` | Rows: D7 (photos keep their hover). First project: D2. | E Q |
| `/industries/[slug]` | How it runs: D2. FAQ: D4. | E Q |
| `/global-impact` | Goals: D3 (the three values count). | E |
| `/contact` | Form: D6. | E |
| `/careers` | Open roles: D4. | Q |
| `/our-space` | Opening title: D10. | Q |
| `/what-its-like` | Already rich (week track, day line). Add the illustrative figure (section 4). | unchanged |
| `/startups`, `/scaleups`, `/smb`, `/non-tech-founders` | Proof: D3. Non-tech StepRail: D2. Illustrative figures for scaleups and smb (section 4). | E Q E |
| Location pages (4) | FAQ: D4. Proof: D3. | Q E |
| Preparing pages (3) | Already-here links: D7. | Q |
| `/faq` | D4 on every answer. | Q |
| `/privacy`, `/terms` | D5. | Q |

## 4. 3D figure expansion

These are stylised, clearly illustrative figures in the existing low-poly vocabulary:
- no faces;
- not named;
- not presented as CodeNicely staff.

Founder scenes are unchanged. Each new scene:
- loads through `ContextScene` like the others;
- has a low-tier still in `public/3d/stills/`;
- shows a settled still under reduced motion;
- pauses when offscreen;
- sits in the PageHeader scene slot: the right 41% on wide screens, below the text on phones, never over text.

| Route | Figure and environment | Purpose | Pose and interaction |
|---|---|---|---|
| `/scaleups` | **An engineering pod**: three figures at a shared bench (two seated at screens, one standing at a board) | The page sells product engineering pods | The standing figure points at a board; the screens step through states as you scroll |
| `/smb` | **A business owner at the counter**: a figure with a tablet at a shop counter, shelves and a till behind | The page is for owners of small businesses running on paper and spreadsheets | Ledgers on the counter fold away as the tablet lights; the owner turns to the screen |
| `/what-its-like` | **A team member at a planning wall**: a figure moves a card across a week board | The page describes the working week with a client | The card travels from "this week" to "done" with the scroll |

Not every page gets a figure. The legal, FAQ, location and preparing pages stay text-led.

## 5. Validation for this phase

- Build, type check and lint.
- The responsive sweep: all routes × 320–2560.
- The orphan scan.
- Reduced motion, WebGL disabled, Save-Data.
- A performance trace on the heaviest pages.
- Before and after captures of each changed section.

Physical devices are not available; all checks are browser emulation.

## 6. Status after the first implementation pass (25 Dec 2026)

### Built

The device CSS is in `globals.css` under "Motion devices" (D1, D2, D4, D7, D8) and "Leader to the model" (D9).

| Device | Implementation | Where |
|---|---|---|
| D1 | `data-rules` | `/offerings`, `/digital-transformation`, `/enterprises`, `/founder-experience` |
| D2 | `data-steps` + `data-step-no` | `/offerings` process, `/digital-transformation` steps, the `/founder-experience` journey, the `/industries` and `/industries/[slug]` first project, the audience StepRail (`/non-tech-founders`) |
| D3 | `CountText` | Case-study index and detail, `/global-impact` goals, audience Proof (startups, scaleups, non-tech founders), location Proof |
| D4 | CSS | Every `<details>` in `main` (FAQ, industry FAQ, location FAQ, careers roles) |
| D5 | `LegalContents` | `/privacy`, `/terms` |
| D6 | Contact form CSS | `/contact` |
| D7 | `.go-title` | Case-study index rows, industry rows, the next-study link |
| D8 | `data-sweep` | `/clients` |
| D9 | `.ph-lead` | Every opening that has both a kicker and a 3D scene |
| D10 | `splitWords` + `.ph` | The `/our-space` title |

New scenes are in `stage/figures.ts`, with stills in `public/3d/stills/fig-*.webp`:
- `fig-pod` on `/scaleups`;
- `fig-owner` on `/smb`;
- `fig-planning` on `/what-its-like`.

### Changed from the plan

- **D1 draws the rule only.** The rows have no visible index to tick in, so none was added.
- **D7 is not on the preparing pages.** Their links are buttons, which already have their own hover.
- **D3 does not count a figure that is already on screen at load.** A case-study page's opening figures are an example. This follows the existing Counter rule, so a visitor never sees a number change under their eyes.

### Verified (browser emulation, Edge via Playwright; no physical devices)

| Check | Result |
|---|---|
| Layout shift while scrolling 20 changed routes at 1440 and 390 | 0.0000 on every route |
| Reduced motion | Finished state on every route: step numbers solid, rules drawn, figures final, no hidden content |
| WebGL disabled and Save-Data | All three new scenes fall back to their stills |
| Frame rate | 60 fps (the vsync cap) |
| Worst frame | 17–18 ms, apart from one 33 ms frame on `/offerings` at 1440 |
| Heap | 13–16 MB on the new scene pages |
| Rattle test (`rattle3`) | 24/24 on the final build |
| Device captures | Every device at 1440 and 390: no page errors |

## 7. Second pass (26 Dec 2026)

### Offerings process: the sticky heading

`components/pages/services/ProcessTrack.tsx`. On wide screens the heading, the workbench scene (`fig-process`) and a caption ("03 / 05 AI-assisted development") are `position: sticky` beside the five steps. One rAF-throttled measure gives each step its progress (`--step`, the existing step track), marks the active step, sets the caption and cues the scene, so the four can never disagree. Steps the visitor isn't reading step back to 58% ink. Nothing pins or holds the scroll: the list keeps its natural height plus `min(20vh, 11rem)` of air per step, about two screens in all. The sticky block is about 530 px, so it fits under the header at 1024×768. Below `lg` the steps stack with their own tracks and there is no scene (the page opening already has one). Reduced motion shows full tracks, and the scene shows the step being read as a still.

### Motion and 3D together

| Where | Text or interaction | Scene response |
|---|---|---|
| `/offerings` process | The step being read | The engineer moves to that step's station and does that work; the screens and checklist change |
| `/offerings` stack | Pointing at a stack row (the row's label takes the accent and its rule fills) | That rack module slides out and lights; Ujjwal points at it |
| `/careers` (existing) | Open roles come into view | Ujjwal waves the visitor over |

Considered and not done: tying the home city to its district list (the city is off screen while the list is read) and tying page-opening scenes to later sections (also off screen by then).

### Quieter pages: treatments specific to their content

| Route | Treatment |
|---|---|
| `/why-codenicely` comparison | The CodeNicely column band pours down the table row by row; each check draws once its cell fills. The other columns stay still. |
| `/case-studies/[slug]` "Built with" | The stack diagram's strings draw out from the product to each technology in turn; the names follow. |
| Location pages (4) | The time bridge sweeps a faint "day so far" band from midnight to now in the visitor's city; the now-marker drops in where it stops. |

All three are CSS only and run on the existing `data-inview` / `data-in` hook. Under reduced motion each shows its finished state.

Intentionally restrained: `/our-products` (spec plates), `/faq`, `/privacy`, `/terms`, the preparing pages, `/podcast`, `/resources`, `/founder-circle`, `/global-impact`, `/our-space` and `/manifesto`. They keep the first pass's devices and nothing more.

## 8. Typography and motion upgrade (27 Dec 2026)

Documented in `docs/`:
- `CREATIVE_DIRECTION.md`: audit and page-by-page blueprint;
- `TYPOGRAPHY_SYSTEM.md`: heading voices and measured font facts;
- `MOTION_LANGUAGE.md`: tokens, ownership and the handoff;
- `REFERENCE_ANALYSIS.md`.

New treatments:
- heading voices (`data-voice`: words, chars, weight, ink, assemble);
- lead lines;
- layered handoffs (`data-handoff`);
- drawn underlines on `.link-u`;
- answering rows on `[data-rules]`;
- WONK on D7 titles;
- drawn lists in `Bullets`.

All approved devices above are unchanged.
