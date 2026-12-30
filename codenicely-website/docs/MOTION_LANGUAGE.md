# Motion language

One vocabulary for the whole site. A movement exists because it explains something:
- an order (steps, reading);
- a relation (text ↔ scene, link ↔ destination);
- a change of chapter.

Inventory of earlier devices: `../MOTION_PLAN.md` (D1–D10 and the second pass). This document sets the principles and adds the 27 Dec treatments.

## 1. Five kinds of motion

| Kind | What it is | Owner | Character |
|---|---|---|---|
| **Entrance** | How headings, leads, lists, media and scenes appear | RevealObserver (`data-reveal` / `data-inview` → `data-in`, CSS); ScrollStory (GSAP) below the first screen | Rise from a mask; never a fade from nothing for text that must be read |
| **Scroll** | Content that tracks reading position | ScrollStory (GSAP ScrollTrigger, `scrub`); CSS `animation-timeline: view()` for a few self-contained devices (D8, WorldPanels) | Reversible, never holds the scroll, never pins |
| **Transition** | How one chapter hands over to the next | ScrollStory: plates (inset card → full bleed, approved) and **handoffs** | Physical: the arriving surface lies *over* the last |
| **Interaction** | Answers to pointer, touch and focus | CSS (`:hover`, `:focus-visible`), Rattle (WAAPI), Cursor | Short, local, never shifts layout |
| **Ambient** | Life that runs without input | The 3D scenes only (paused off screen, throttled when settled) | No looping decoration on type or layout |

### Ownership rules

- **One owner per property per element.**
  - GSAP owns elements it has marked `data-scrub`; the CSS transition steps aside (`[data-reveal][data-scrub] { transition: none }`).
  - Rattle uses the individual `translate` and `rotate` properties, so it never fights GSAP's `transform`.
- **Framer Motion (`motion`)** is in the dependencies for UI-level pieces (the menu and the assistant sheet). It never drives scroll.
- **Lenis** is the only scroll smoother. ScrollTrigger reads its scroll position, and no second scroll system exists.

## 2. Tokens

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 160 ms | Colour changes, focus |
| `--dur-base` | 280 ms | Small UI movement |
| Interaction | 420–700 ms | Underline draw (420), title lean (520), row fill (700) |
| `--dur-slow` | 640 ms | Block rise (CSS reveal) |
| `--dur-draw` | 1100 ms | Drawn rules and marks |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Arrivals and answers |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Page-transition plates |
| `--ease-draw` | `cubic-bezier(0.45, 0, 0.15, 1)` | Lines that draw |
| Scrub lag | 0.8–0.9 s (text), `true` (handoffs, parallax) | A heading trails the scroll slightly; surfaces track it exactly |
| Stagger | Lines 0.12, words 0.10, characters spread over 0.7 of the tween, list items 70 ms | The reading order is the stagger order |
| Distance | Text rises from its own mask (100–112%), never more than 64 px for blocks | Nothing travels further than it needs to be noticed |

## 3. The 27 Dec treatments

### 3.1 Heading voices and lead lines

See TYPOGRAPHY_SYSTEM.md §3.

- **Scrub windows.** A heading's voice plays between its top reaching 94% and 58% of the screen (48% for `weight`; 88% → its centre at 45% for `ink`). A lead plays from 96% to 70%.
- **Coordination.** The heading always resolves before the reader reaches its lead, and the lead before the content below it.

### 3.2 Handoff (layered section transition)

Markup: `data-handoff` on the arriving section (B). The section before it (A) is found as its previous sibling.

| Scroll window | B's top from the bottom of the screen to the top (exactly one screen of travel) |
|---|---|
| A | Sinks by `min(45% of the screen, 80% of B's height)` (30% on phones), so it lags the scroll rather than stopping. It also scales to 0.94 (0.975 on phones) about the middle of its visible part, and a single carbon shade over it rises to 55% opacity. Its layer is promoted only while the handoff plays |
| B | Bone surfaces cast a soft shadow strip up onto A that fades as B takes the screen (`--rise` 1 → 0, opacity only). Carbon and forge plates keep their approved inset-card opening, so A shows behind the card's margins |
| Short A | A section shorter than 90% of the screen only scales and dims: sinking it would open a gap above it |

Guarantees:
- no pin, no sticky, no added scroll distance;
- A's travel is clamped inside B, so it never shows past B;
- B is opaque and stacked above A (`z-index` 1 over 0);
- when B reaches the top, A is fully covered and the reader has already passed it.

Reduced motion: none of this runs (ScrollStory is off), and sections stack normally.

### 3.3 Interaction

- **Drawn underline (`.link-u`):** draws over the resting rule from the left; retracts to the right.
- **Answering rows (`[data-rules] > li`):** the title leans 0.22em and takes WONK; the drawn rule fills ember from the left.
- **Linked titles (D7):** WONK added to the existing lean.
- **Drawn lists (`Bullets`):** the dashes draw and their items settle in, 70 ms apart, as the list comes into view.

### 3.4 Information patterns (27 Dec, second pass)

Separate modules in `src/components/motion/patterns/`. Each is switched on by `data-motion="<name>"` on the element holding the information. They run inside ScrollStory's single GSAP context, so one route change reverts them all. Each pattern **claims** the elements it animates (`data-scrub`), so the generic block rise never doubles them. Rationale and the route-by-route plan: `docs/STORYTELLING_PROPOSAL.md`.

| Pattern | Markup | Motion | Window |
|---|---|---|---|
| `ledger` | rows with `[data-rule]`, `[data-fig]` in `.ledger-fig-mask`, `[data-cap]` | Rule `scaleX` 0 → 1; figure `yPercent` 108 → 0; caption slides 28 px (10 on phones) out from the figure | Row top 95% → 62%, scrub 0.9 |
| `focus` | list rows with `[data-focus-title]` | Wide screens only. The row on the reading line (55%) gets `data-active`: the title leans 0.22em and the D1 rule fills ember. While inside the list (`data-focusing`), other titles step back to 58% ink. Attributes only; CSS owns colour and translate. **No axis change:** a WONK transition re-laid the text out every frame (measured 9% layout time on /offerings) | Toggles at 55% |
| `cascade` | rows with `[data-title]` and `[data-body]` (or h3/dt and p/dd) | Title lines rise from masks; body lines follow 0.28 later, 0.06 apart. The D1 rule draws on lists with `data-rules` | Row top 92% → 60% |
| `thread` | `ol` of dated rows with `[data-when]` | Ember spine (`--thread` 0 → 1, `scaleY`) with its head at the reading line (60%). Each row's node and date turn solid when reached (outline before) | Scrub true |
| `figures` | items with `dd` / `[data-fig]` and `dt` / `[data-cap]` | Number uncovered by a clip from its baseline; caption rises after it. Counting stays with Counter / CountText | Root top 95% → 62%, each item 24 px later |
| `run` | a list of short items | Items rise 16 px (10 on phones) and fade in, 0.08 apart | Top 94% → 64% |
| `decode` | `[data-decode]` titles (AI Studio only) | Time-based, once: the title resolves from its own letters left to right (360–900 ms) in an aria-hidden overlay over the transparent real text. Waits while the page is covered | At 88% |
| voice `read` | `data-voice="read"` on a statement | Words go from the secondary to the primary ink (`--fill`, colour only) | Top 86% → bottom 58% |

Where they are used: home "Six ways" (focus), Figures rows (figures), offerings A–G (focus), "Who we build for" and tool chips (run), AI Studio capability and offering titles (decode), case-study context (read) and outcomes (ledger), DT pillars and Fx pillars (focus), enterprise innovation rows, `Pairs`, `Groups`, global-impact themes and industry pains (cascade), global-impact goals (figures), markets (run), and the why-codenicely timeline (thread).

## 4. Responsive and reduced motion

- **Phones.** Phones keep every treatment with smaller distances:
  - handoff sink 30% and scale 0.975;
  - voices identical, because they are typographic, not spatial.

  Hover-only answers (rows, linked titles) do nothing on touch; tapping navigates.
- **Reduced motion.** Every treatment shows its finished state: solid headings, full rules, no handoff transforms, instant underline change. No information pattern runs: rows, figures, dates and titles are plain and solid.
- **No JavaScript.** Content is visible; start states are only applied by script (`html.rv`).
- **Save-Data / no WebGL.** Scenes fall back to their stills (unchanged); type and transitions are unaffected, being cheap transforms and opacity.

## 5. Performance rules

- No layout reads in scroll handlers. Measurements happen at ScrollTrigger refresh (`invalidateOnRefresh` function values) or in ResizeObservers.
- Only `transform`, `opacity`, CSS variables feeding colour, and `font-weight` / `font-variation-settings` on at most one split heading at a time.
- SplitText splits are created once per route and reverted on route change. The handoff attributes and ink spans are undone with the GSAP context.
- `will-change` is never set globally.
