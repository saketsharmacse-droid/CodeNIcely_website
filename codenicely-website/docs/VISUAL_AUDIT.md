# Visual art-direction audit, static state (27 Dec 2026)

The question behind this audit is whether the site still looks art-directed with every animation switched off. Every capture below was taken from the **production build** (`next start`) in Edge through Playwright. The browser ran with `prefers-reduced-motion: reduce`, so reveals, voices and handoffs are in their final static state.

- **Full pages:** all 34 routes at 1440 × 900 and at 390 × 844 (mobile emulation, touch).
- **Section captures:** taken wherever a change is proposed.
- **No physical devices were used.**

Evidence: `docs/visual-audit/*.png` (existing on the left, final on the right, both from production).

## 1. What already holds up without motion

These areas pass the static test. They are deliberately **left untouched**.

- **Opening scenes:** the 3D or photograph plus display headline give a strong first screen on most routes.
- **Rhythm:** bone, bone-2, carbon and forge alternate, so pages have a cadence without motion.
- **Figure rows:** the case-study figures row and the home and why-codenicely stats rows use real figures, display-size type and rules.
- **Index-style blocks:**
  - the home "Six ways" list, with its tags and arrows;
  - audience `Groups` (an index with a run of examples);
  - the FAQ page;
  - the legal pages (TOC plus long-form measure).
- **Location Q&A:** the long-answer `Pairs` on the location pages ("Working with us from the UK and Europe"). The title-left / answer-right Q&A reads as editorial. Setting the answers larger would only add about 500 px per page.
- **The close:** the CTA plus the "WE CODE NICELY." signature. It is loud, but it is the approved signature moment and every page earns it.

## 2. Problems found, in priority order

| # | Problem | Where | Why it is weak | Status |
|---|---|---|---|---|
| P1 | "What it took, and what it did." sets the business outcomes as 15 px bullets in two lists pushed right (cols 4–7 and 9–12) | 4 case studies | The proof of the whole story reads as small print. Two equal lists give cause and effect the same weight. Columns 1–3 sit empty under a full-width heading. | **Implemented** |
| P2 | Challenge and Solution: heading and intro on the left, then the list indented to col 4, *below* the intro | 4 case studies | The left half under the list and the right half beside the intro are both empty. The section is 917 px tall for about 6 short lines. The grid reads as broken. | **Implemented** |
| P3 | `Pairs` with one-line answers: an 84 px heading, a 30 px row title, then 16 px grey text | careers "Why Join", non-tech-founders, podcast | No middle tier: the answer looks like a footnote to its own title, and the row is mostly empty space. | **Implemented** (short-answer lists only) |
| P4 | The same "Products we have built" carbon block (4 case-study cards) repeats on 7 routes: 4 locations plus startups, scaleups, smb | location and audience pages | Repetition flattens the rhythm. The visitor sees an identical section on page after page. | Proposed, **not implemented**: a page-specific lead-in or a compact two-study variant would need a content decision on which studies each audience sees. Removing cards would remove content. |
| P5 | On mobile, the footer link columns run 1,100–1,400 px below the CTA on every page | all routes, 390 | The close is longer than most sections. | **Leave untouched:** the footer is protected ("keep the footer"), and every link in it is content. Documented only. |
| P6 | `/offerings` service lists and `/our-products` spec tables are long runs of the same row pattern | offerings, our-products | Dense information without a primary/secondary split. | Proposed, **not implemented**: restructuring these touches the approved sticky process, the stack hover and the handoffs on those pages, and the risk outweighs a clear gain. |
| P7 | The "coming soon" pages (founder-circle, podcast, resources) are sparse | 3 routes | Empty by nature: nothing is published yet. | Leave: adding content would mean inventing it. |

## 3. Page-by-page (three weakest areas each)

**How to read the labels:**
- **(i)** = implemented in this pass;
- **(p)** = proposed and not implemented, with the reason given above or inline;
- **(l)** = left untouched on purpose.

| Route | Weakest areas, why, and proposal |
|---|---|
| `/` | 1) Long dark stretch on mobile from the figure scenes to the CTA (l: approved scenes). 2) The "Six ways" list is long at 390 (l: tags and arrows already give hierarchy). 3) Close: CTA plus footer (P5, l). |
| `/ai-development-company-india` | 1) Repeated "Products we have built" block (P4, p). 2) Text-only first viewport, with the right half held only by the time strip (l: no new 3D without justification). 3) Mobile footer length (P5, l). |
| `/ai-development-company-usa` | Same three as India: P4 (p), text-led first screen (l), P5 (l). |
| `/software-development-company-dubai` | Same as India: P4 (p), long Q&A is fine (l), P5 (l). |
| `/software-development-company-uk` | Same as India. The long-answer `Pairs` were checked at section level and are good editorial (l). |
| `/ai-studio` | 1) "AI offerings" three columns of small lists, the densest block on the page (p: would need a primary/secondary split of the offerings; deferred). 2) The stack chips under "AI amplifies human brilliance" are small (l). 3) P5 (l). |
| `/careers` | 1) "Why Join" `Pairs` (P3, **i**). 2) The values list on carbon relies on its photos (l). 3) Open-roles table is fine; P5 (l). |
| `/case-studies` | 1) The stack diagram is strong (l). 2) Study rows repeat the figures style of the detail pages (l: consistent). 3) P5 (l). |
| `/case-studies/[slug]` (×4) | 1) Outcomes (P1, **i**). 2) Challenge and Solution grid (P2, **i**). 3) The testimonial section is quiet next to the outcomes (l: no clear static gain found). |
| `/clients` | 1) The roll-call table is long at 390 (l: it is the content). 2) The word-of-mouth quote is good (l). 3) P5 (l). |
| `/contact` | 1) A working page: form and contact details carry it (l). 2) The assistant block is visually quiet (l). 3) P5 (l). |
| `/digital-transformation` | 1) The pillars list is long (p, same as P6). 2) Steps with handoff hold up (l). 3) P5 (l). |
| `/enterprises` | 1) Very long page with five list sections in a row (p, P6 family). 2) The engagement models are good (l). 3) P5 (l). |
| `/faq` | Holds up: grouped TOC and answers (l). Only P5. |
| `/founder-circle` | 1) Sparse by nature (P7, l). 2) The waitlist field is small on desktop (l). 3) P5 (l). |
| `/founder-experience` | 1) Long: framework, pillars, 7-week track and bootstrapped section (l: each block is distinct). 2) The pillars list is grey small text (p: could take the P3 treatment, but those items are not `Pairs`; deferred). 3) P5 (l). |
| `/global-impact` | 1) The 1,000 / 1,000 / 5 figure stack is strong (l). 2) The client-markets list is plain (l). 3) P5 (l). |
| `/industries` | 1) Strong photo index (l). 2) The "first project" steps are fine (l). 3) P5 (l). |
| `/industries/metals-distribution` | 1) Dense middle (quote-and-margin, ERP); acceptable for its audience (l). 2) "Before you call" list (l). 3) P5 (l). |
| `/manifesto` | 1) Numbered beliefs are strong typographically (l). 2) The mission statement is good (l). 3) P5 (l). |
| `/non-tech-founders` | 1) "Build without barriers" `Pairs` (P3, **i**). 2) Process steps are fine (l). 3) P5 (l). |
| `/offerings` | 1) Service lists (P6, p). 2) Tech stack hover is approved (l). 3) P5 (l). |
| `/our-products` | 1) Four identical spec tables (P6, p). 2) Product headers are good (l). 3) P5 (l). |
| `/our-space` | 1) Photos sit inside sections, not floating, per the owner's rule (l). 2) The values list is fine (l). 3) P5 (l). |
| `/podcast` | 1) Sparse (P7, l). 2) Topic list `Pairs` (P3, **i**). 3) P5 (l). |
| `/privacy`, `/terms` | Hold up: TOC plus long-form measure (l). Only P5. |
| `/resources` | Sparse (P7, l). P5 (l). |
| `/scaleups`, `/smb`, `/startups` | 1) Repeated "Products we have built" block (P4, p). 2) `Groups` hold up (l). 3) P5 (l). |
| `/what-its-like` | 1) The week track is strong (l). 2) The "Never alone" `Pairs` have a "When" answer column, so three tiers already (l). 3) P5 (l). |
| `/why-codenicely` | 1) Long: founders, timeline, philosophy, comparison, team (l: all approved blocks). 2) The comparison table is small at 390 (l: it fits without overflow in the sweep). 3) P5 (l). |

## 4. What changed (code)

- **`src/app/case-studies/[slug]/page.tsx`**
  - Challenge and Solution: heading and intro in cols 1–5, the list in cols 7–12, top-aligned (P2).
  - "What it took, and what it did.":
    - business impact becomes a `Ledger` in cols 7–12: each line's leading published figure ("8 lakh+", "1M+", "#1", "100%") is set in Fraunces `display-m` on a shared subgrid column, with its caption on the same baseline;
    - lines without a leading figure ("VC backing from…") span both columns;
    - technical achievement becomes a quieter `small` list in cols 1–4 (P1);
    - wording is unchanged and parsed from the existing strings.
- **`src/components/pages/more/blocks.tsx` (`Pairs`):** when every answer is one line (≤ 120 characters, no "answer" column), answers are set at `text-lead` in the main ink, on the title's baseline, with `text-wrap: pretty`. Long-answer lists are unchanged (P3).

Untouched: 3D scenes, founder models, the string animation, colours, fonts, voices and handoffs (the section elements and their order are unchanged, so `data-handoff` and the `previousElementSibling` pairing still hold), and all content.

## 5. Validation

Results of the run on the final build are in §6. Method:

- `resp` at 6 widths (320, 390, 768, 1024, 1440, 2560) × 34 routes;
- CLS and reduced-motion (`validate2`);
- rattle headings at 390 and 1440;
- no-WebGL and Save-Data stills;
- per-heading voice final state at 390 and 1440.

**Performance:** a controlled A/B on the same machine. Same `prof.py` scripted scroll, two runs each, before build vs after build, at 1440 and 390, on /case-studies/vahak, /case-studies/cashpo, /careers and /startups (control).

| Route @ width | busy % | fps | jank > 25 ms | layout % |
|---|---|---|---|---|
| vahak @1440 | 20.0 → 20.3 | 55.5 → 55.6 | 7.0 → 6.0 | 1.9 → 2.0 |
| cashpo @1440 | 21.9 → 21.5 | 59.4 → 59.5 | 1.0 → 0.5 | 2.0 → 2.1 |
| careers @1440 | 29.5 → 29.3 | 53.5 → 54.3 | 6.0 → 4.5 | 0.2 → 0.2 |
| startups @1440 (control) | 20.8 → 20.7 | 59.5 → 59.7 | 0 → 0 | 0.9 → 1.0 |
| vahak @390 | 17.9 → 18.1 | 56.1 → 56.0 | 7.0 → 7.0 | 1.4 → 1.5 |
| cashpo @390 | 19.5 → 19.7 | 59.2 → 59.5 | 1.0 → 1.0 | 1.8 → 1.8 |
| careers @390 | 28.1 → 26.9 | 54.4 → 54.2 | 5.5 → 5.5 | 0.2 → 0.2 |
| startups @390 (control) | 17.7 → 18.1 | 59.7 → 59.6 | 0 → 0 | 0.8 → 0.8 |

Every difference is within the run-to-run spread of the control route. This is "no measurable difference" on this machine, not a claim of zero cost.

## 6. Validation results

Run on the final production build after the changes:

- **tsc / eslint / `next build`:** clean.
- **Responsive sweep:** 34 routes × 6 widths, 320 to 2560 (204 loads).
  - Off-canvas 0, text-mask 0, page errors 0.
  - Only flag: `/our-space` clip=10–11 at every width. This is the known hover-zoom photo false positive, unchanged from earlier passes.
  - The sweep’s JSON file did not save (path error in the script); the printed log is complete.
- **CLS while scrolling with motion:** 50/50 OK, 49 at 0.0000 and one at 0.0001 (`/non-tech-founders` @390).
- **Reduced motion:** every route reports 0 hidden reveals, 0 wrong counters and 0 undrawn diagrams.
- **Rattle headings at 390 and 1440, both motion settings:** ALL OK. Layout identical, no glyph movement after leave, touch tap works.
- **No-WebGL and Save-Data:** every figure scene falls back to its still, and every still loaded.
- **Heading voices:** 66/66 correct at 390 and 66/66 at 1440. At 1440, `/our-products` “What each product covers” is on screen at load, so it is correctly left unsplit.
- **Handoff geometry (`hv.py`, 34 routes × 390 and 1440):** 68/68 with no section poking past the next one and no gap above the receding one, including the case-study carbon handoff after the shorter Solution section. The voice column of that script still shows its known false flags (it judges every voiced heading while scrolled to one); `vf.py` above is the per-heading check.
