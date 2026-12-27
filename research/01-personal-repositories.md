# 1 · Personal repositories: individual analysis

Sources (cloned read-only, commit shown):

| Repo | Commit | Stack | Files |
|---|---|---|---|
| [Spylt-website-clone](https://github.com/saketsharmacse-droid/Spylt-website-clone) | `9e7eddd` · 2026-11-09 | Vite 6 + React 19 + Tailwind 4 + GSAP 3.13 (`@gsap/react`, ScrollTrigger, ScrollSmoother, SplitText) + `react-responsive` | 78 (36 MB, mostly video) |
| [Cuberto-frontend-clone](https://github.com/saketsharmacse-droid/Cuberto-frontend-clone) | `dedb639` · 2026-08-20 | Plain HTML/CSS/JS. CDN: Locomotive Scroll 3.5.4, GSAP 3.12.2 + ScrollTrigger, three.js r155 (UMD), Shery.js `1.0.0-beta.0.1.8`, Remix Icon | 14 (2.5 MB) |
| [Portfolio_storyline](https://github.com/saketsharmacse-droid/Portfolio_storyline) | `27989ae` · 2026-12-05 | Astro 7.4 + TypeScript, three 0.170, `postprocessing` 6.36, `troika-three-text`, GSAP 3.12, Lenis 1.1, Barba 2.10 | 201 (28 MB) |

File references below are relative to each repo's root.

---

## 1.1 Spylt-website-clone

### Structure [Inspected]
```
src/App.jsx                    ScrollSmoother wrapper + section order
src/sections/  HeroSection · MessageSection · FlavorSection · NutritionSection
               BenefitSection · TestimonialSection · FooterSection
src/components/ NavBar · FlavorTitle · FlavorSlider · ClipPathTitle · VideoPinSection
src/constants/index.js         flavours, nutrients, testimonial cards (data, not markup)
src/index.css                  Tailwind 4 @theme tokens + nested component classes
public/videos/                 hero-bg · pin-video · splash · f1–f7 (testimonial reels) ≈ 30 MB
public/images/                 per-flavour bg/drink/elements triplets, dips, hero
```
Content lives in data arrays (`constants/index.js`). Each section owns its own `useGSAP` block. One global ScrollSmoother is created in `App.jsx:16-21` (`smooth: 3, effects: true`).

### Animation inventory [Inspected]
| Where | What |
|---|---|
| `HeroSection.jsx:16-46` | Intro timeline with `delay: 1`. Content fades up. The "Protein + Caffeine" band opens from a centred zero-width `clip-path` polygon to full width (`circ.out`). The title, split with SplitText (`chars`), rises from `yPercent: 200` with a stagger of 0.02. |
| `HeroSection.jsx:48-61` | Scroll-scrubbed exit. The whole hero card rotates 7°, scales to 0.9 and drops 30% as the next section covers it. |
| `MessageSection.jsx:18-39` | Scroll-scrubbed word colouring. Words start at 6% opacity (`#faeade10`) and fill to cream one by one (`stagger: 1` across the scrub range). |
| `MessageSection.jsx:41-66` | The "Fuel Up" band wipes in left to right (clip-path). Paragraph words rise from `yPercent: 300` with a 3° rotate, inside overflow-hidden lines. |
| `FlavorTitle.jsx:14-41` | Three ScrollTriggers at 30%, 10% and 1% of the section: line 1 chars, the "freaking" band wipe, then line 2 chars. |
| `FlavorSlider.jsx:15-32` | Desktop only (`!isTablet`). The section is pinned and translated by `-(scrollWidth − innerWidth + 1500)px`, which makes a horizontal flavour track. |
| `FlavorSlider.jsx:34-63` | Parallax: the three title rows drift left at different rates (−30%, −22%, −10%). |
| `NutritionSection.jsx:32-64` | Title chars and paragraph words rise, then the "Body Good" band wipes. Mobile shows 3 of 5 nutrients (`useEffect` slice). |
| `BenefitSection.jsx:7-43` | Four tilted label "stickers" wipe in sequence on a scrub (1.5). |
| `VideoPinSection.jsx:10-26` | Pinned. A video grows from `circle(6%)` to `circle(100%)` over 215% of the viewport. On mobile it starts full-size with no pin. |
| `TestimonialSection.jsx:10-56` | The section is pulled up 140vh (`gsap.set marginTop`) so it overlaps the video. Three giant words slide in opposite directions. Seven tilted video cards rise from `yPercent: 150` with a 0.2 stagger, pinned. Videos play on `mouseenter` and pause on `mouseleave`. |
| `index.css:274-283` | CSS `spin` keyframes: a 20 s linear rotation of the circular "play video" text. |

### Assets and loading [Inspected]
- **Hero:** video on desktop, still images on tablet and phone (`HeroSection.jsx:67-88`). The same pattern is used in the footer (`FooterSection.jsx:23-36`). This is a good adaptive-asset pattern.
- **Video elements:** 10 in total, none with `poster`. The default `preload` is `metadata`. The seven testimonial reels (≈ 24 MB) are in the DOM from the start. During the scroll capture the browser aborted and re-requested `f1`–`f7` twelve times (`evidence/repos/spylt-d.json`).
- **Production build:** JS 347 KB (120 KB gzip), CSS 32.5 KB (6 KB gzip). The desktop scroll transferred ≈ 10.5 MB, of which 5.8 MB was video.
- **Fonts:** Antonio through a render-blocking Google Fonts `@import` (`index.css:1`). ProximaNova is declared with the family name `"ProximaNova, sans-serif"` as one quoted string (`index.css:5, 22`). It only works because the declaration and the usage happen to be identical. There is no `font-display`.
- **Console:** 16× `SplitText called before fonts loaded`. The text is split before Antonio arrives, so line and char measurements can be wrong on a cold load.

### Responsive behaviour [Inspected, screenshots in `evidence/repos/sheet-spylt-m.png`]
Breakpoints are driven by JS (`react-responsive` at 768 and 1024) and by Tailwind. The horizontal pin becomes a vertical stack below 1024, and the circular video reveal is removed on phones. Both are good decisions.

Issue: `useGSAP` runs with no dependencies. `isTablet` is read only on the first run, so a desktop window resized across 1024px keeps the wrong behaviour. `scrollAmount` is also measured once and never recalculated on refresh (`FlavorSlider.jsx:15`).

### Accessibility and quality issues [Inspected]
- No `prefers-reduced-motion` handling anywhere.
- The scrollbar is hidden site-wide (`index.css:35-41`).
- 17 `<h1>` elements on one page. No `<header>` or `<footer>` landmarks. Footer "links" are `<p>` elements. The newsletter `<input>` has no label. 26 images have `alt=""`, including the product cans, which carry meaning.
- Testimonial video only plays on mouse hover, so touch and keyboard users can't start it. There are no captions and no visible names (the `name` field in `constants` is never rendered).
- `delay: 1` on timelines that also have `scrub` (`BenefitSection.jsx:9`) is ignored. On `MessageSection.jsx:42` it adds a one-second dead pause after the trigger.
- `marginTop: -140vh` is applied by JS (`TestimonialSection.jsx:10-12`), so layout depends on the script having run.
- Copy typos: "Caffine", "Stawberry".

### What it does well
It is a tight, legible set of three or four repeated moves (char rise, band wipe, word fill, pinned reveal), applied to a clear sequence. Media is chosen per device, and each section's motion is isolated in its own component. Doc 3 covers the narrative.

---

## 1.2 Cuberto-frontend-clone

### Structure [Inspected]
```
index.html   home: nav, hero headings (.hvr), "what we do", featured projects (pinned, #fimages), resources cards, footer
script.js    Shery helpers + Locomotive ↔ ScrollTrigger bridge + pinned project scroller
services.html / services.js / services.css   services page: split-text intro, video, string dividers
style.css    shared styles, 1024 / 768 / 480 breakpoints
fonts/       Averta CY (Cuberto's typeface; licence status unknown)
0.mp4 2.mp4 3.mp4 main.mp4
```

### What each script does [Inspected]
| Where | What |
|---|---|
| `script.js:3-4` | `Shery.mouseFollower()` adds a dot cursor that follows with a GSAP ease. `Shery.makeMagnet(".magnet")` moves nav items up to ±20 px toward the pointer and scales the follower ×4. |
| `script.js:6` | `Shery.hoverWithMediaCircle(".hvr", {videos})`: hovering "Websites / Apps / Branding" opens a 20vw circle that follows the pointer and plays a different clip for each word (`mix-blend` class). |
| `script.js:9-36` | Locomotive Scroll smooth mode on `#main`, bridged to ScrollTrigger with `scrollerProxy`. This is the correct integration pattern. |
| `script.js:43-66` | `#fimages` is pinned. Left-column project texts translate `y: -300%` on a scrub. `onUpdate` feeds `progress × (n−1)` into Shery's image shader. |
| `script.js:68-76` | `Shery.imageEffect(".images", {style: 4, slideStyle})`: a WebGL plane per image, a vertex wave, and a noise-edged wipe between images, driven by the scroll progress above. |
| `script.js:80-97` | Re-measures on `refresh`, `load` and `document.fonts.ready`. Good defensive practice. |
| `services.js:55-101` | A hand-written char splitter that preserves `<br>`, then a GSAP timeline: h4 chars fade up, h1 chars flip in from `rotateX: -90` with `back.out(1.7)`. |
| `services.js:104-129` | **The string effect.** An SVG quadratic Bézier tweened with GSAP. Covered in [doc 2](02-cuberto-string-effect.md). |

### Where the "Three.js" actually is [Inspected in the Shery.js source, unpkg]
The repo writes no Three.js code itself. Three r155 is loaded only because Shery.js needs it. Shery's `imageEffect` creates one fixed, full-viewport `WebGLRenderer` (alpha, antialias, DPR capped at 2) and a `PerspectiveCamera` whose FOV is chosen so 1 unit equals 1 CSS pixel at z=10. It then puts one `PlaneGeometry` mesh over each matched `<img>`. Style 4 is:
- **Vertex shader:** 3D simplex noise displaces `z` (`uFrequency` 3.5, `uAmplitude` 1.5, `uSpeed` 0.6, 32×32 segments).
- **Fragment shader:** two textures. The cut between section *n* and *n+1* is `step(uScroll − uSection, sin(c) + uv.y)`, where `c` is a noise term, which gives an organic, wavy wipe line. `uScroll` is lerped toward the target at 0.07 per frame.
- **Loop:** a never-cancelled `requestAnimationFrame`. On every frame it calls `getBoundingClientRect()` three times per element to position the mesh, which forces layout every frame.

Frames 03 and 07 of `evidence/repos/sheet-cuberto-d.png` show that wipe mid-transition.

### Assets and loading [Inspected]
- Desktop transfer is ≈ 1.5 MB. Video is 385 KB at first paint; `main.mp4` (1.3 MB) loads on the services page.
- **External hot-links:** the Cuberto logo comes from searchvectorlogo.com, project images from Unsplash, and resource cards from `cdn.cuberto.com`. That last host **no longer resolves** (`ERR_NAME_NOT_RESOLVED`), which is why the cards render as yellow bars (frames 09–10).
- **GSAP loads twice:** Shery.js bundles its own GSAP core alongside the CDN GSAP.
- **Console on `services.html`:** `GSAP target .fleftelem not found`, `Element not found: #fimages`, and `.last` ×6. `script.js` assumes home-page markup but is included on both pages.

### Responsive behaviour [Inspected, partly unverified]
The CSS breakpoints at 1024, 768 and 480 restack the layout. In mobile emulation Locomotive still applied `has-scroll-smooth` and `overflow: hidden` to `html` and `body`. Native scrolling moved the content, but the ScrollTrigger pin did not follow, and the transform stayed at `matrix(1,0,0,1,0,0)`. **This needs a check on a real phone before it is called a bug.**

The hover media circle also appears on touch, because a tap fires `mouseenter`, and it stays stuck over "Branding" (`sheet-cuberto-m.png`).

### Accessibility [Inspected]
- 16 `<h1>` on the home page.
- No landmarks (`header`, `nav`, `main` and `footer` are all absent).
- Nav "links" with `href=""`. The menu icon is an `<i>`, not a button.
- No reduced-motion handling.
- The custom cursor is always on.

### What it does well
It is a faithful reproduction of a studio-grade pointer vocabulary (follower, magnet, media circle). It uses the correct Locomotive↔ScrollTrigger bridge. A scroll-scrubbed WebGL image sequencer is driven by the same progress value as the text column, so text and image change in sync.

---

## 1.3 Portfolio_storyline

### Structure [Inspected]
```
src/layouts/Base.astro      head/SEO/JSON-LD, <canvas id="gl">, loader markup, nav + phone menu, Barba wrapper
src/pages/index.astro       home: scroll spacer + sr-only copy of the story + social layer + favourites dialog
src/pages/about.astro       "Start a project / Hire me" two-mode profile page
src/pages/work/index.astro  liquid-glass carousel gallery
src/pages/work/[slug].astro case study template (content collection)
src/content/projects/*.md   6 sample projects (placeholders: "To be added.")
src/site.ts                 all personal data, TODOs, hallWork order
src/scripts/app.ts          Lenis + one GSAP ticker; Barba "fog" transitions; widget mount/unmount; lazy World
src/scripts/loader.ts       staged loader
src/scripts/cursor.ts       Figma-style cursor + action tag + selection box
src/scripts/gl/World.ts     renderer, scene, quality tiers, scroll→story mapping, picking, tick
src/scripts/gl/timeline.ts  3 acts, camera keyframes, Catmull–Rom sampling, light states, blackout/cloudout
src/scripts/gl/HomeUI.ts    every readable line on home, drawn in WebGL (troika) on camera-parented groups
src/scripts/gl/Post.ts      postprocessing: bloom, custom FinishEffect (fog wipe, dim, cloud), vignette, noise, CA
src/scripts/gl/{Ruin,Hall,Flight,Sky,Clouds,Birds,Petals,Garden,Note,WorkPanels,Favourites,...}.ts  set pieces
public/models/*.glb         7 GLB (meshopt + WebP textures) ≈ 8 MB, public/env/hills.hdr
scripts/                    gltf-transform optimisation pipeline
```

### Architecture [Inspected]
- **One clock** (`app.ts:22-30`). `gsap.ticker` drives `lenis.raf()`, then `world.setScroll(scroll/limit, velocity)`, then `world.tick(dt)`. `lagSmoothing(0)` is set and `dt` is clamped to 1/20 s.
- **Scroll becomes story progress** (`World.ts:181-196`). Raw scroll is remapped so the three acts always land on fixed story ranges (exterior 0–0.27, hall 0.27–0.71, sky 0.71–1) whatever the number of exhibits. The page height is a spacer (`.home-scroll`, ≈ 1,450vh). The hall's share grows by 57vh per exhibit.
- **Camera** (`timeline.ts`). Hand-placed keyframes per act. Hermite/Catmull–Rom interpolation, where keys flagged `stop` get zero tangents so the camera *comes to rest* while text is read. In the hall the heading is interpolated as yaw/pitch with monotone tangents, so turns between walls feel like a head turning rather than a whip. The camera refits for portrait screens (`HERO_TALL`, FOV 52° vs 38°).
- **Readable layer** (`HomeUI.ts`). Each section has a 4-number range `[fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd]` in story progress. Opacity is the product of two smoothsteps and slides 14 px. Text is laid out in CSS pixels on a camera-parented plane at a fixed depth, so it is responsive.
- **Transitions** (`app.ts:405-437`, `Post.ts:15-60`). A Barba "fog" transition. The DOM container fades while a fullscreen shader wipe (value noise and a vertical gradient) covers the canvas, then reverses on enter. Scene boundaries inside home use either a fade to black (`blackout`) or a procedural cloud layer the camera rises through (`cloudout`).
- **Lazy 3D** (`app.ts:306-330`). The World chunk is only imported on the first visit to home. Other pages are plain DOM, and the canvas is hidden and not rendered.

### Performance engineering [Inspected]
- Quality tiers (`World.ts:19-24, 306-358`) are chosen from the GPU string: software renderers get *low*, Intel, Mali and older Adreno get *medium*. A frame-time watcher drops one tier after three slow two-second windows (under 40 fps). It never climbs back, to avoid flicker.
- DPR is capped at 1–1.5. Shadows are off on mobile. `renderer.compile()` runs before reveal. Grass is skipped in the pond mirror through camera layers.
- **Production build:** app shell 155 KB (55 KB gzip); `World` chunk 974 KB (273 KB gzip), loaded on home only; CSS 45 KB. Models ≈ 8 MB plus the HDR. The dev-server capture transferred 16.8 MB, but that number is inflated by unbundled dev modules.
- **Console:** one ANGLE/D3D compile warning, `use of potentially uninitialized variable (f_motif)` in the HomeUI panel shader. It's harmless here, but worth initialising.

### Accessibility [Inspected]
- **Strong points:**
  - A full **sr-only DOM copy** of the WebGL story (`index.astro:33-49`), shown as normal DOM under `html.no-webgl`.
  - `prefers-reduced-motion` handled throughout: Lenis lerp becomes 1, the camera intro becomes instant, the cursor is off, reveals are static.
  - The menu has `aria-expanded`, Escape and focus return. The canvas has `aria-hidden`.
- **Gaps:**
  - Exhibits, the CTA button and stars on home are WebGL-only targets. A sighted keyboard user can't reach them, because the DOM links that exist are visually hidden.
  - The finale "keep scrolling to take off" charge (`World.ts:161-171`, `app.ts:369-384`) navigates to /about when you scroll past the end. That is a form of scroll-driven navigation that CodeNicely's `CLAUDE.md` would treat as scroll hijacking.

### Licensing flag [Inspected]
The Season Sans and Season Mix fonts are **TRIAL** files under a Befonts *"Personal Use Only"* licence (`font/season-font-family/Befonts-License.txt`). They can't be used in a commercial build. That doesn't affect CodeNicely directly, but it matters if any part of this repo is ever reused.

### What it does well
This is the most sophisticated of the three repos by a wide margin. It treats a scroll page as **one directed camera move with timed captions**, and pairs it with real engineering discipline (adaptive quality, lazy chunks, a DOM fallback, reduced motion). Doc 4 covers the narrative.
