# Typography system

> **29 Dec 2026, supersedes the faces below.** Headings, labels and figures: **Antonio** 700 in capitals (the face on the Spylt page), `--font-claim`, tracking `--track-claim`, line height 1.0 or more. Reading text, navigation, buttons, forms: **Switzer**. **Big Shoulders** only for the "WE CODE NICELY." signature. Fraunces is no longer used. The Spylt page sets paragraphs in Proxima Nova, a commercial face; it can replace Switzer once a web licence is bought. The motion rules below still hold.

Foundation, unchanged: three faces, each with one job (`src/app/layout.tsx`, `globals.css` "Typographic roles").

| Role | Face | Use |
|---|---|---|
| Claim | Big Shoulders 600–900, capitals | Hero, figures, the "WE CODE NICELY." signature |
| Statement | Fraunces variable (opsz 9–144, wght 100–900, SOFT 0–100, WONK 0–1), upright only | Every heading and display line |
| Text | Switzer variable | Body, leads, labels, interface |

The statement scale (`--text-display-xl` → `-s`) sets weight and tracking per size: the largest sizes are lighter and tighter. Emphasis inside a display line is a lighter cut (weight 300, SOFT 60), never italic. One marked phrase per statement gets the drawn rule (`.mark[data-draw]`).

## 1. Measured facts the system relies on

Measured in Edge on the production build, Fraunces at display-l, 1440 px:

| Change | Width effect | Consequence |
|---|---|---|
| SOFT 30 → 100 | +1.8% | Never animated on text that can wrap |
| WONK 0 → 1 | ±0.005% | Safe for hover on any title |
| Characters wrapped in inline spans | +0.02% | Safe: kerning is kept |
| Characters wrapped in inline-blocks (SplitText `chars`) | −3.1% | **Not used**: kerning lost, so lines would change width |

## 2. Hierarchy rules

- Display headings carry hierarchy alone. There are no labels, numbering columns or mono eyebrows: Phase 6 removed them site-wide, and this phase does not bring them back.
- The lead (`text-lead`, Switzer, `--measure-lead`) is the second voice. It now enters line by line behind its heading (lead lines), so the pair reads as one statement.
- The last two short words of a page title stay together on wide screens (`.rw-keep`).
- Body text never moves after it is readable.

## 3. Heading voices

Set with `data-voice` on the heading (or the `voice` prop of `SectionHeading`). With no voice, a display heading below the first screen keeps the approved line mask. GSAP owns all voices (`components/motion/ScrollStory.tsx`). All are scrubbed to the scroll, so they run backwards too and never hold content hostage.

| Voice | For | Motion | Layout safety |
|---|---|---|---|
| *(lines)* | Default, any length | Lines rise from masks, 0.12 stagger | SplitText line masks (approved) |
| `words` | Short statements (2–6 words) | Words rise from their own masks with a 4° tilt settling to 0, 0.1 stagger | Word boxes keep in-word kerning |
| `chars` | Label-length headings (1–3 words) | Lines rise; within them the characters print left to right (opacity 0.08 → 1, 0.02 stagger) | Characters are **inline spans**, so kerning is kept; lines are `nowrap` once split |
| `weight` | A thesis line about making or setting | Lines rise while Fraunces settles from wght 240 / SOFT 55 to the size's own weight / SOFT 30: the type "sets" | Lines split at final weight, then `nowrap`; the start state is always narrower |
| `ink` | One display-xl statement per site area | Words begin as outline (a 0.022em stroke, the blueprint) and fill with ink in reading order | Inline spans and colour only; no movement, so rattle is unaffected |
| `assemble` | The shared closing CTA | Words gather from a slight horizontal spread into the phrase as it arrives | Section clips overflow; words are boxes |

Choosing a voice follows these rules:
- No page has more than two voiced headings besides the CTA.
- `ink` is used once on the home page.
- `weight` is used at most once per page.
- Rattle headings keep their rattle. A voice only changes how they arrive.

## 4. Text interaction

- **Inline links (`.link-u`).** The resting rule stays, so a link is always identifiable. On hover an ink line draws over it from the left (420 ms, `--ease-out`) and retracts to the right on leave. Multi-line links draw across their lines in reading order. Under reduced motion the change is instant.
- **List links (`.link-h`, footer and menus)**: unchanged (approved).
- **Linked titles (D7 `.go-title`)** add WONK 1 to their lean on hover.
- **Ruled rows (`[data-rules]`)**: the title steps 0.25em forward and takes WONK; the row's rule fills ember from the left. Pointer devices only.
- **Rattle (six headings)**: unchanged.

## 5. Reduced motion, no JS, Save-Data

Every voice's start state is applied by script. Without scripts, or under reduced motion, headings are plain, solid, fully set text. `--fill` (ink) is a registered property whose initial value is 1, so even a stray `.st-ink` span renders solid.
