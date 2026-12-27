# 5 · Interaction catalogue: the three personal repositories

Every row describes **existing implementation** [Inspected]. Only the *Improvements* column is [Proposed].

**Scales used:**
- **Reusability:** High (lift the pattern almost as-is), Med (needs re-art-direction), Low (specific to that site).
- **Complexity:** S (under a day), M (1–3 days), L (a week or more).
- **Performance:** cost at runtime.

**Abbreviations:**
- **ST** = ScrollTrigger
- **SM** = ScrollSmoother
- **RM** = `prefers-reduced-motion`

## 5.1 Spylt-website-clone

| Interaction | Trigger | Implementation | Source location | Visual purpose | Reusability | Complexity | Performance | Mobile | Improvements |
|---|---|---|---|---|---|---|---|---|---|
| Smooth scroll wrapper | Page load | GSAP SM `smooth:3, effects:true` around every section | `App.jsx` | A heavy, cinematic glide | Med | S | Low CPU, high latency | Works on touch but feels laggy | Use Lenis at a shorter settle (about 1.0–1.2 s); disable under RM. Don't hide the scrollbar. |
| Hero intro | Load + `delay:1` | Timeline: content fades in → clip-path polygon opens from the centre (1 s `circ.out`) → SplitText chars rise from `yPercent:200`, stagger 0.02 | `HeroSection.jsx:16-46` | Presents the promise in sequence | High | S | Low | Same | Wait for `document.fonts.ready` before splitting; shorter delay; static under RM. |
| Hero exit tilt | Scroll, "1% top" → "bottom top", scrubbed | `rotate:7, scale:0.9, yPercent:30` on the hero container | `HeroSection.jsx:48-61` | The hero "falls away" under the next section | Med | S | Low (transform only) | Same | Drop the rotation for an engineering tone: scale plus translate, or a clip-path inset. |
| Word-fill manifesto | Scroll, scrubbed | Words split; colour from `#faeade10` to `#faeade` with `stagger:1` | `MessageSection.jsx` | Reading at scroll speed | High | S | Low | Same | Start at ≥35% opacity so it's legible without scrolling; full colour under RM. |
| Clip-wipe band | Enters at "top 60%" | `clip-path: polygon` from the left, 1 s `circ.inOut`, on a rotated colour band | `MessageSection.jsx`, `ClipPathTitle.jsx` | Marks the key phrase | High | S | Low | Same | Un-rotated band in cobalt or green; one per section at most. |
| Line-masked paragraph rise | Enters | Words come from `yPercent:300, rotate:3`, stagger 0.01, inside `overflow:hidden` lines | `MessageSection.jsx` | Body text arrives softly | High | S | Low | Same | Split by lines, not words, to avoid reflow; skip under RM. |
| Horizontal flavour pin | Scroll, desktop | Pin + `x: -(scrollWidth - innerWidth + 1500)` | `FlavorSlider.jsx` | Product range as a gallery | Med (`claude.md` permits horizontal portfolios on desktop, lines 299 and 424) | M | Medium (wide layer) | Disabled: stacked vertically (matches `claude.md` line 580) | Remove the +1500 px of extra travel; re-measure on resize (`invalidateOnRefresh`); keep a visible progress cue and keyboard-reachable items. |
| Parallax title rows | Scroll, scrubbed | Rows shift −30 / −22 / −10% | `FlavorTitle.jsx`, `FlavorSlider.jsx` | Depth while you browse the range | Med | S | Low | Same | Keep the offsets small (≤10%). |
| Nutrition chars + capsule | Enters | Char rise → word rise → band wipe; 3 of 5 items on mobile | `NutritionSection.jsx` | Facts after feeling | High (as a figures band) | S | Low | Reduced item count | Use tabular numerals and real `<dl>` markup. |
| Sequential sticker wipes | Scroll, `scrub:1.5` | Four `ClipPathTitle`s wipe in sequence | `BenefitSection.jsx` | Scannable reasons | Med | S | Low | Same | Make it an indexed list, `01–04`. |
| Circular video aperture | Pinned "-15% top" → "200% top" | `clip-path: circle(6% → 100%)` scrubbed over the video | `VideoPinSection.jsx` | A portal into experience | High | S–M | Medium (video decode while pinned) | No pin; full-size video | Shorter pin (≤1 viewport). Real `<button>` to play, poster, captions, no autoplay with sound. |
| Spinning circle text | Always | CSS rotation of SVG text on a circle | `VideoPinSection.jsx` | "Press play" affordance | Med | S | Low | Same | `aria-hidden`; pause under RM. |
| Giant sliding words | Scroll, scrubbed | Three 20.5vw words at xPercent 70 / 25 / −50 | `TestimonialSection.jsx` | Words as scenery | Med | S | Low | Overflow clipped | Keep for one moment at most, e.g. a "WE CODE NICELY." signature. |
| Rising card fan | Pinned "10% top" → "200% top" | Seven tilted cards from `yPercent:150`, stagger 0.2, with `marginTop:-140vh` overlap | `TestimonialSection.jsx` | Volume of social proof | Med | M | Medium–high (seven videos in the DOM) | Shown without the pin | Static quote cards; no video unless supplied. |
| Hover-to-play cards | `mouseenter` / `mouseleave` | `video.play()` / `pause()` | `TestimonialSection.jsx` | Previews | Low | S | High (24 MB of reels) | **Unreachable on touch and keyboard** | Click or focus to play; posters; `preload="none"`. |
| Shaped section edges | Static | PNG "drip" images | `slider-dip.png`, `footer-dip.png` | Soft hand-off between colours | Med | S | Low | Same | SVG or CSS `mask` instead of PNG; a straight rule for an editorial tone. |
| Footer splash video | Load | `mix-blend-lighten` video; still on mobile | `FooterSection.jsx` | A closing flourish | Low | S | Medium | Image | Lazy-load when in view; loop or end on a held frame. |

## 5.2 Cuberto-frontend-clone

| Interaction | Trigger | Implementation | Source location | Visual purpose | Reusability | Complexity | Performance | Mobile | Improvements |
|---|---|---|---|---|---|---|---|---|---|
| **String divider** | `mousemove` / `mouseleave` over the box | SVG `<path>` `Q` curve; GSAP sets the control y; release with `elastic`/`bounce.out` back to the rest line | `index.html`, `script.js` (see `02-cuberto-string-effect.md`) | Tactile, playful divider | High (as a pattern) | S | Very low | **No touch support** | Track pointer x as well as y, add a "catch and snap", use `quickTo`, a `viewBox`, `aria-hidden` and RM handling. |
| Locomotive smooth scroll | Load | Locomotive Scroll + ST `scrollerProxy`; refreshes on `load` and `fonts.ready` | `script.js` | Smooth scrolling | Low (Lenis replaces it) | M | Medium | In emulation it blocked native scrolling (`overflow:hidden`; **unverified on a real device**) | Use Lenis instead; no proxy needed. |
| Media-circle hover | `mouseenter` on `.hvr` words | A circle follows the cursor and plays a video inside it (Shery `hoverWithMediaCircle`, 20vw) | `index.html`, Shery.js | Reveals each service as you hover its word | Med | S (with lib) / M (custom) | Medium (videos) | **Sticks on touch** | Hover devices only (`@media (hover:hover)`); image instead of video; never the only route to the content. |
| Mouse follower + magnet | `mousemove`; hover on magnet targets | Shery `mouseFollower`; `makeMagnet` ±20 px, follower scales ×4 | Shery.js | Interactive cursor feel | Med | S | Low–medium (rAF never stops) | Disabled in practice | Custom, ≤60 lines; off on touch and under RM; never hide the native cursor. |
| WebGL image deformation | Scroll | Shery `imageEffect` style 4: simplex-noise vertex wave; noise-wipe transition between images (`step(uScroll - uSection, sin(c) + uv.y)`) | Shery.js (modules 850 and 924) | Liquid project transitions | Med | M (custom shader) | **High:** full-viewport canvas; 3 × `getBoundingClientRect` per element per frame | Runs, but costly | If used, render only while visible, cache rects, DPR ≤1.5, poster fallback. |
| Pinned featured projects | Scroll | `#fimages` pinned; `.fleftelem` `y:-300%` scrubbed; `onUpdate` → `setImageScroll(progress*(n-1))` | `script.js`, `index.html` | Text list scrolls past one image stage | High | M | Medium (with the shader) | Pin didn't follow native scroll in emulation (unverified) | Sticky CSS stage plus an IntersectionObserver to swap images; no shader required. |
| Char-split title (3D flip) | Load | Custom splitter that keeps `<br>`; h4 chars `y:15`, stagger 0.02; h1 chars `rotateX:-90` `back.out(1.7)` at "-=0.2" | `services.js` | Energetic title entrance | High | S | Low | Same | `aria-label` on the parent; `aria-hidden` on the chars. |
| Footer parallax | Scroll | `data-scroll-speed=4` | `index.html` | Footer rises faster | Med | S | Low | — | CSS `position: sticky` reveal instead. |

## 5.3 Portfolio_storyline

| Interaction | Trigger | Implementation | Source location | Visual purpose | Reusability | Complexity | Performance | Mobile | Improvements |
|---|---|---|---|---|---|---|---|---|---|
| Staged loader → hero handoff | Load progress | Four story lines; eased fill, bar and %; the name hands off to the 3D name; `compile()` before reveal | `scripts/loader.ts` | The loader as the first chapter | High | M | Low | Same | Skip on repeat visits; cap the time shown. |
| Unified ticker | Always | GSAP ticker drives Lenis and the World render; `lagSmoothing(0)` | `scripts/app.ts:22-30` | Scroll and frame in sync | High (pattern) | S | Positive | Same | — |
| Scroll-driven camera path | Scroll | Catmull–Rom or Hermite keys with `stop`/`glide`; monotone interior yaw and pitch | `gl/timeline.ts`, `gl/World.ts` | A cinematic walk through chapters | Med | L | High (but tiered) | `HERO_TALL` framing | Fewer keys; DOM captions. |
| Caption placards | Camera progress | Troika text on a camera-parented plane; four-value smoothstep range + 14 px slide | `gl/HomeUI.ts` | Text only when the camera is at rest | High (as a timing rule) | M | Medium | Stacked placards | Real DOM text over the canvas. |
| Hand-drawn ring | Caption enters | Line geometry drawn with `setDrawRange` | `gl/HomeUI.ts` | Marks the key word | High | S (SVG `stroke-dashoffset`) | Low | Same | SVG version in DOM; static under RM. |
| Blackout / cloud-out cuts | Story boundaries | Post FinishEffect: noise wipe and dim; CUT 0.022 / 0.018–0.026 | `gl/Post.ts`, `gl/timeline.ts` | Hides the jump between worlds | Med | M | Medium | Same | A simple CSS fade for a DOM site. |
| Post stack | Always | Bloom, vignette, noise, velocity chromatic aberration (dropped in lite mode) | `gl/Post.ts` | A filmic finish | Low–Med | M | High | Lite tier | At most a light grain, and only if a 3D hero exists. |
| Quality tiers + fps watcher | Startup / ongoing | GPU string → tier; three slow windows below 40 fps → step down; DPR 1–1.5 | `gl/World.ts:19-72, 306-356` | Keeps the frame rate | **High** | M | Positive | Essential | Adopt for any WebGL. |
| Exhibit hold + push-in | Scroll | `stop` keys with hold `clamp(0.24/count, 0.035, 0.07)` | `gl/timeline.ts` | Each project gets a moment | High (as a rule) | M | — | Same | In DOM: sticky plates with a minimum dwell. |
| Poster lightbox | Click or tap on a WebGL poster | Raycast → open lightbox → case study link | `gl/WorkPanels.ts`, `gl/Hall.ts`, `gl/HomeUI.ts` | Opens a case study | Med | M | Low | "Tap" | **Not reachable by keyboard.** Use mirrored DOM buttons. |
| Fog page transition | Navigation (Barba) | Container fade `y:-24` + shader wipe; home scroll position remembered | `app.ts:405-420` (Barba `fog`), `gl/Post.ts` | Continuous feeling between pages | Med | M | Medium | Same | View Transitions API or a CSS panel; keep the scroll memory. |
| Scroll-to-navigate | Overscroll at page end; finale charge | `[data-continue]`; thrust/charge bar → `/about` | `app.ts:245` (`[data-continue]`), `gl/HomeUI.ts` | "Keep going" momentum | **Low:** conflicts with `claude.md` lines 1185–1187 | M | — | Same | Replace with an explicit "Next →" link. |
| Figma-style cursor | `pointermove` | Arrow + action tag + selection box | `scripts/cursor.ts` | Designer-tool personality | Med (a "selection box" fits a software company) | S | Low | Off on touch and under RM | Keep the native cursor; show the tag on interactive targets only. |
| Glowing footer mark | `pointermove` near the footer | A radial mask follows the cursor over "Engineering with intent" | `components/Footer.astro` | Signature sign-off | High | S | Low | Static | Use as the "WE CODE NICELY." footer idea. |
| Liquid-glass carousel | Drag / scroll | Glass cards (flexCarousel 6.8 KB) | `scripts/flexCarousel.ts`, `pages/work/index.astro` | Browse the work | Med | M | Medium (`backdrop-filter`) | Swipe | Plain grid for a company with real case studies. |
| Mode switch (Start a project / Hire me) | Click | Toggles two About content sets | `pages/about.astro` | Two audiences on one page | High | S | Low | Same | Could become "Build with us / Join us" (hiring), only if you want a careers path. |
