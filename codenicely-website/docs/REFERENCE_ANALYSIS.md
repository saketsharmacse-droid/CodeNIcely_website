# Reference analysis: techniques, not identities

## Sources

- **Primary research** (December 2026, browser-inspected on desktop and mobile, with evidence sheets): `../../research/`. This covers Spylt, Cuberto, Portfolio Storyline and the eight reference sites: Brunello Cucinelli (served at the "God Elements" URL), TitanX, Meridian Bureau, Pre-Stealth, Vine Ventures, Intergest, Axiom Power and WeEvolveIT. That folder is not modified.
- **27 Dec re-inspection:**
  - The three personal repositories, re-read from source (shallow clones in a scratch folder).
  - A computed-style probe (Edge, 1440 × 900) of linear.app, vercel.com, stripe.com, framer.com, spylt.com and cuberto.com. The probe recorded:
    - heading faces, sizes, weights, tracking and line-height;
    - sticky elements and scroll timelines;
    - clip-paths;
    - the most common transition durations and easings.
  - A plain HTML fetch of the same six sites returned no CSS or scripts (client-rendered). Only the browser probe produced design data.

Labels: **[Source]** seen in code; **[Measured]** computed in a running browser; **[Research]** from the December research folder; **[Inferred]** a reading of behaviour.

## 1. Technique table

| # | Reference | Technique | How it works | Why it works | Fit for CodeNicely | Translation (implemented?) |
|---|---|---|---|---|---|---|
| 1 | Spylt (repo `HeroSection.jsx`) | Hero sinks under the next section | Scrubbed `rotate: 7, scale: 0.9, yPercent: 30` on the hero container as it scrolls out [Source] | The page never "cuts"; the next chapter is laid over the last | Yes, without the tilt (too playful for an engineering firm) | **Handoff**: A sinks (lags the scroll), scales to 0.94 and dims; B rises over it. Implemented |
| 2 | Meridian Bureau (`scroll-feel.js`) | Chapters overlap without pinning | `.sf-slide` sections lag by 30 vh so the next slides over [Research] | Overlap with natural scroll speed: no hijacking | Yes: the closest match to the brief | Handoff sink of 45% of the screen (30% on phones), clamped inside B. Implemented |
| 3 | Spylt (repo `TestimonialSection.jsx`) | Section pulled up 140vh over a pinned one | Negative margin plus a pin [Source] | Dramatic overlap | No: needs a pin and extra scroll distance | Rejected |
| 4 | Spylt (repo `MessageSection.jsx`) | Words fill as you scroll | SplitText words, `stagger: 1`, scrubbed between "top center" and "bottom center" [Source] | Reading speed becomes animation speed | Already in use (WordFill, approved) | Extended as **ink**: outline → solid ink, word by word (blueprint metaphor). Implemented on the home sketch line |
| 5 | Spylt (repo `HeroSection.jsx`) | Title characters rise from below their line | SplitText `chars`, `yPercent: 200`, stagger 0.02 [Source] | Strong signature | Partly: inline-block characters lose kerning (measured −3.1% width in Fraunces) | **chars** voice: lines rise and the characters *print* as inline spans, so kerning is kept. Implemented |
| 6 | Spylt (repo `MessageSection.jsx`, `BenefitSection.jsx`) | Paragraph lines rise; key phrase wipes in on a band | `clipPath` polygon wipe; paragraph words through `overflow: hidden` lines [Source] | Description gets the same care as the headline | Lines yes; tilted bands no (approved mark is a drawn rule) | **Lead lines**: intro paragraphs rise line by line behind their heading. The marked phrase keeps its drawn rule. Implemented |
| 7 | Vercel | Split-line typography | 391 elements with line classes on the home page; Geist 56–64 px at −6% tracking, weight 400–450 [Measured] | Large, tight, calm display set line by line | Yes; already our approach (line masks) | Kept as the default voice |
| 8 | Stripe | Light display weight | sohne-var at weight 300 for display, −2% tracking; 94 clip-path elements; transitions 0.3 s / 0.8 s on `cubic-bezier(0.25…)` [Measured] | Lightness reads as precision; clip reveals | Yes, via Fraunces' own axes | **weight** voice: lines arrive light (wght 240, SOFT 55) and settle to the size's weight. Implemented |
| 9 | Framer | Variable-font axes in UI type | `font-variation-settings: "opsz" 32, "wght" 600` on Inter [Measured]; display at −4% tracking, line-height 1.0 | Type tuned per size | Yes: Fraunces' opsz follows size already | Weight/SOFT in the weight voice; WONK on hover |
| 10 | Linear | Short, uniform interaction timing | Transitions 150 ms (216 elements), `cubic-bezier(0.25…)`; Inter 590 at line-height 1.0 [Measured] | Interface feels immediate | Yes for UI answers | Underline 420 ms, leans 520 ms: slower than Linear because ours draw lines, but one curve (`--ease-out`) |
| 11 | Cuberto (repo `services.js`) | String that follows the pointer and springs back | Path `d` tweened on mousemove; `bounce.out` on leave [Source] | Physical, playful response | Already adopted (approved string) | Unchanged |
| 12 | Cuberto | Huge headline vs. tiny section labels | Suisse Intl 81/81 headline; a 14.4 px "What we do" label [Measured]; transitions 0.4–1.2 s on `cubic-bezier(0.16…)` [Measured] | Extreme scale contrast is the hierarchy | Partly: labels were removed in Phase 6 by the owner | Not reintroduced. Contrast comes from display vs. lead instead |
| 13 | Pre-Stealth | Inspectable people with probability cards | Hover/tap shows a card [Research] | Explains a system by letting you poke it | Already echoed by the stack rows and scene cues | Unchanged |
| 14 | Vine Ventures | Branch draws from heading to hovered name | SVG connector on hover [Research] | Spatial list | Echoed by the stack diagram strings | Unchanged |
| 15 | Portfolio Storyline (repo `global.css:190`) | Clip by progress variable | `clip-path: inset(calc((1 - var(--p)) * 100%) …)` [Source] | One variable drives a reveal from anywhere | Yes: the same pattern as our `--cover` and the new `--fill` / `--rise` | Registered custom properties drive ink and handoff surfaces. Implemented |
| 16 | Meridian (`seam-fade.js`) | Fixed-time colour crossfade at seams | 900 ms background fade, independent of scroll speed [Research] | Calm on fast flicks | Not needed: our seams are surfaces sliding over each other | Not adopted |
| 17 | Brunello Cucinelli (served at "God Elements") | Narrative-driven, immersive chapters | Long scroll journey with set pieces [Research] | Immersion | Partly: our set pieces are the 3D scenes | Unchanged |
| 18 | Underline drawing (common practice; seen on several references) | Background-size line | A `linear-gradient` line whose `background-size` transitions [Inferred] | No layout shift; directional | Yes | **Drawn underline** on `.link-u`: in from the left, out to the right. Implemented |

## 2. What was deliberately not taken

- Tilted stickers and bands (Spylt): consumer energy, wrong for an engineering firm.
- Long pins and horizontal scroll chapters: they hold the scroll.
- Hover-only video: excludes touch and keyboard.
- Glass, gradients, floating shapes and custom-cursor theatre: excluded by the brief.
- Mono uppercase eyebrows: removed by the owner in Phase 6.
- Any layout, palette, face or wording from a reference.
