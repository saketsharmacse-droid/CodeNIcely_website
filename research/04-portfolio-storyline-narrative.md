# 4 · Portfolio_storyline: narrative breakdown

**Evidence:** `evidence/repos/sheet-portfolio-d-a.png`, `sheet-portfolio-d-b.png`, `sheet-portfolio-m.png` and `sheet-portfolio-pages.png`. Code references are to `Portfolio_storyline/src/`. The shipped project content is placeholder ("To be added"); only the *structure* is analysed here.

## 4.1 The structure: three acts in one scroll [Inspected]

`World.ts:181-196` measures the story as one continuous camera path, split into three acts by scroll length:

| Act | Scroll length | Story range | Setting | Light |
|---|---|---|---|---|
| I · Exterior | 337.5 vh | 0 – 0.27 | A keep on a hill. A paper note on the path. | golden → dusk → north side |
| II · Interior | 520 vh + 57 vh × exhibits | 0.27 – 0.71 | The great hall: work hung on alternating walls. Then up through the roof. | interior, then moonlight |
| III · Sky | 362.5 vh | 0.71 – 1 | Above a sea of clouds, at sunrise. A plane. | cloud layer → sunrise |

The measured document height was 13,232 px at 1440 × 900, about **14.7 viewports**. Act II grows with the amount of work, so the structure scales with content instead of padding it.

## 4.2 Chapters and holds [Inspected: `timeline.ts`, `HomeUI.ts`]

Each chapter is a **camera key** plus a **caption placard**. The order:

1. **THE KEEP:** the person's name, sized to the full width, over a wide establishing shot (`HERO_TALL` framing on portrait screens).
2. **THE NOTE** (t 0.13–0.31, `stop`): "Scroll, and let the wind take it". A gust carries the note, and the camera orbits to the dark side.
3. **THE NORTH WALL:** the positioning line, "I build the *systems* behind the products people use." A hand-drawn ring is drawn around the key word using `setDrawRange`.
4. **Blackout cut** (CUT 0.022) into the interior.
5. **THE ARRIVAL** (in 0.04, out 0.10): "Everything in here was built for someone."
6. **THE GREAT HALL:**
   - "Selected work", with a "01 / 04" counter.
   - Each exhibit is a `stop` with a hold of `clamp(0.24/count, 0.035, 0.07)` and a small push-in.
   - "Click/Tap to open the case study". Posters open as lightboxes.
7. **Look up:** the camera tilts through the roof to the moon and holds until t 0.955 of the act.
8. **Cloud-out** (0.018 in, 0.026 out) into the sky.
9. **THE CLOUD DECK:** "Next one's *yours*."
10. **OPEN SKY:**
    - "Let's take *off*", plus an availability line.
    - A WebGL button, "Tell me about yours →".
    - "Keep scrolling / About me ↓", with a charge bar.
    - Scrolling past the end navigates to `/about`.

**How the camera moves:**
- Paths use Catmull–Rom or Hermite interpolation.
- `stop` keys have zero tangent, so the camera *settles* on each chapter. `glide` keys pass through without settling.
- Interior yaw and pitch interpolate monotonically, so the camera never swings back the wrong way.

**How captions behave:**
- Each section has a four-value range: fade-in start, fully in, fade-out start, gone.
- Opacity follows smoothsteps and is paired with a 14 px slide.
- Text only appears while the camera is *stopped*, so you read when the image is still.

## 4.3 Loader → hero handoff [Inspected: `loader.ts`]

- The loader shows four staged lines tied to real loading progress: "Surveying the hills" → "Raising the keep" → "Fueling the plane" → "Clear for take-off".
- The name fills with colour, and the bar and percentage ease towards the true value; they don't jump.
- On completion:
  1. The loader chrome exits.
  2. The backdrop fades.
  3. The loader's name hands over to the name rendered in the scene, in the same place, so the loader *becomes* the hero.
- `renderer.compile()` runs before the reveal, so the first frame doesn't stutter.

**Interpretation:** the loader is the first chapter, not a waiting room. The copy belongs to the story world, and the continuity of the name makes the transition feel like one shot.

## 4.4 Page transitions [Inspected: Barba + `Post.ts` FinishEffect]

- A "fog" transition. The outgoing container fades with `y: -24` while a shader noise-wipe fills to 1. On the new page the reverse plays.
- The home scroll position is remembered, so returning from a case study puts you back at the same exhibit.
- `[data-continue]` on inner pages: scrolling past the end goes to the next page.

## 4.5 Inner pages [Inspected: `sheet-portfolio-pages.png`]

**About**
- A two-mode switch: "Start a project / Hire me".
- Sections in order: What I build → Recent work → How a project runs → Ways to work together → CTA.
- A footer mark, "Engineering with intent", glows around the cursor.

**Work index:** a liquid-glass carousel.

**Case study:**
- Hero → media → Problem / What I built / Outcome → Built with → Next project.
- A tight, repeatable template.

## 4.6 Engineering worth learning from [Inspected]

1. **One clock.** The GSAP ticker drives both Lenis and the render loop (`app.ts:22-30`, `lagSmoothing(0)`), so scroll position and frame are never out of step.
2. **Quality tiers:**
   - Tiers (low, medium, high) are chosen from the GPU string.
   - A frame-time watcher steps down after three slow windows below 40 fps.
   - DPR is clamped to 1–1.5. Mobile gets no shadows. Lite mode drops chromatic aberration.
3. **Lazy 3D.** The World chunk (273 KB gzip) loads only on the home page. The other pages ship the 55 KB base script.
4. **Accessibility:**
   - An `sr-only` DOM copy carries the whole story text.
   - There is a no-WebGL fallback.
   - Reduced motion is honoured everywhere, including the cursor and transitions.
   - **Gap:** targets that exist only in WebGL (exhibit posters, the finale button) can't be reached by sighted keyboard users.

## 4.7 Risks and issues [Inspected]

- **Scroll-to-navigate.** The finale charge and `[data-continue]` turn the end of scroll into navigation. Visitors who scroll a bit too far land on a different page. This conflicts with `claude.md`'s "Do not hijack scrolling" and "Do not make essential navigation dependent on animation" (lines 1185–1187), so **don't carry it over**.
- **Length.** About 15 viewports before the contact CTA. That suits a personal portfolio people choose to explore; it's too long for a company homepage whose visitors are evaluating a vendor.
- **Licensing.** The Season fonts are TRIAL files under a "Personal Use Only" licence, so they can't be used or referenced commercially.
- **Console:** one shader warning (`f_motif` is uninitialised).

## 4.8 What could influence CodeNicely [Proposed]

**Homepage:**

| Idea from Portfolio_storyline | CodeNicely adaptation | Notes |
|---|---|---|
| Acts sized to content | Size the homepage in chapters (Promise → Proof → Work → People → Contact) and let the Work chapter grow with the number of cases you approve. | Keep it to roughly 6–8 viewports. |
| Text appears when the image is still | If an architectural 3D hero exists, caption it only at camera rest, and keep the copy in real DOM text so it can be selected and translated, not troika. | The DOM-over-canvas pattern also closes the keyboard gap. |
| Loader that becomes the hero | A brief branded loader: the CodeNicely mark or "WE CODE NICELY." assembles, then settles into its hero position. Only while real assets are loading, and only on a first visit. | Skip on repeat visits (session flag) and under reduced motion. |
| One clock for scroll and render | If GSAP + Lenis + R3F are approved, drive them from a single ticker. | An engineering choice, invisible to users. |
| Quality tiers + frame-time watcher | Adopt it for any WebGL piece, with a static poster as the lowest tier. | Essential on mid-range Android. |
| Positioning line with one marked word | Matches the Spylt "band" principle: one phrase per statement gets a precise mark (an underline, ring or cobalt field). | Same idea, quieter tone. |

**Case studies:**
- **Template.** Use the Problem / What we built / Outcome / Built with / Next case structure. It's honest and scannable. Fill it only with facts you supply.
- **Memory.** Returning to the homepage should restore the scroll position at the case you came from.
- **Transition.** Use a short, non-shader one: a cobalt panel or a View Transitions API crossfade at 300–450 ms. A noise-shader fog is overkill for a company site, and it costs a WebGL context on every page.
- **Next case.** Use a clear "Next case →" link at the end. *Don't* navigate on scroll.
