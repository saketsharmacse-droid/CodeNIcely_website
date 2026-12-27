# 3 · Spylt: storytelling, text and video breakdown

**Evidence:** `evidence/repos/sheet-spylt-d-a.png`, `sheet-spylt-d-b.png` (desktop, 26 frames in scroll order) and `sheet-spylt-m.png`. Code references are to `Spylt-website-clone/src/`.

## 3.1 The narrative, beat by beat [Inspected sequence · Interpretation of purpose]

| # | Section (file) | Frames | What the visitor sees | Story job |
|---|---|---|---|---|
| 1 | Hero (`HeroSection.jsx`) | d-00 | Product name as a claim ("Freaking Delicious"). One key phrase on a tilted colour band ("Protein + Caffeine"). One line of pitch, one CTA. Cans float on a light ground (video on desktop). | **Promise.** What it is and why you'd care, in under five seconds. |
| 2 | Hero exit → Message (`HeroSection.jsx:48-61`, `MessageSection.jsx`) | d-01–02 | The hero card tilts 7°, shrinks and sinks *under* a brown slab. A giant statement fills in word by word as you scroll; "Fuel Up" wipes in on its own band. | **Manifesto.** The emotional reason, read at the visitor's own scroll speed. |
| 3 | Flavours (`FlavorTitle.jsx`, `FlavorSlider.jsx`) | d-03–11 | "We have 6 *freaking* delicious flavors", then the page turns sideways. Six tilted product cards pass, each with its own colour world, while the title drifts in parallax. | **Range.** Show the whole family, one at a time, so each gets a moment. |
| 4 | Nutrition (`NutritionSection.jsx`) | d-11–12 | A cream "drip" edge pours into a soft gradient. "It still does / *Body Good*". One plain sentence. A capsule of five nutrient figures. | **Substance.** Facts after feelings: numbers earn the earlier claims. |
| 5 | Benefits (`BenefitSection.jsx`) | d-13–14 | On dark ground, four short benefits stack as tilted coloured stickers, wiping in one after another. | **Reasons to believe**, scannable in two seconds. |
| 6 | Video pin (`VideoPinSection.jsx`) | d-14–16 | A small circle with a spinning "play video" ring grows until the video fills the screen. | **The product in use.** A portal from claims into lived experience. |
| 7 | Testimonials (`TestimonialSection.jsx`) | d-17–21 | Giant words "What's / Everyone / Talking" slide apart. Seven tilted phone-style video cards rise into a fanned stack, and play on hover. | **Social proof.** Many real-looking faces, not one quote. |
| 8 | Footer (`FooterSection.jsx`) | d-21–24 | A dark "drip" edge. The hashtag line as the sign-off, a splash video behind it, socials, a newsletter field, links. | **Close.** A memorable line and ways to stay connected. |

The order is **Promise → Manifesto → Range → Substance → Reasons → Experience → Proof → Close**. Every beat changes *one* thing: the claim, the evidence type, or the medium. Colour alternates almost every section (light → brown → light → gradient → dark → light → dark), so you always know a new chapter has started.

## 3.2 How the text works [Inspected]

1. **Two voices.**
   - **Claims:** condensed uppercase display (Antonio, bold, `tracking-[-.35vw]`, `leading-[9vw]`).
   - **Explanations:** small, plain body text (ProximaNova).
   - There is nothing in between, so hierarchy is never ambiguous.
2. **The key word gets a band.** In every major title, one phrase sits on a coloured rectangle, rotated −3° to +3°: "Protein + Caffeine", "Fuel Up", "freaking", "Body Good", the four benefits. It is the site's verbal-visual signature, and the same `clip-path` wipe reveals it each time, so you learn to read it.
3. **Reveal follows reading.**
   - Message words go from 6% opacity to full in order as you scroll (`stagger: 1` across the scrub). Your scroll speed *is* your reading speed.
   - Body paragraphs rise word by word through `overflow: hidden` lines (`paragraph-line`).
   - Title chars rise from below their own line box (`yPercent: 200`).
4. **Words as scenery.** In Testimonials the words are 20.5vw tall and slide in opposite directions. They are background architecture for the cards, not text to read.

## 3.3 How the video works [Inspected containers, triggers and loading · I cannot watch video content]

| Video | Container and trigger | Role in the story | Notes |
|---|---|---|---|
| `hero-bg.mp4` (515 KB) | Full-bleed behind the hero; `autoPlay muted playsInline`. **Desktop only.** Images replace it below 1024 px. | Ambient life under the promise | No poster, so the first paint is blank until data arrives. |
| `pin-video.mp4` (1.5 MB) | Inside a pinned section. `clip-path: circle()` scrubs from 6% to 100% over about 2.15 viewports. A spinning text ring and a glass play button sit on top. | The "portal" from claims to experience | The play button is decorative: it isn't a `<button>`, and clicking it does nothing. On mobile the video is simply full size. |
| `f1`–`f7.mp4` (≈ 24 MB) | Tilted cards; `onMouseEnter` plays and `onMouseLeave` pauses. Muted, looped. | Social proof as faces | Touch and keyboard users can't play them. No captions. Names exist in data but aren't shown. All seven are in the DOM from first load. |
| `splash.mp4` (1.6 MB) | Footer, `mix-blend-lighten` over dark. Desktop only; a still on mobile. | A final flourish behind the sign-off | Plays once on load (no `loop`), so it has probably finished before anyone scrolls there. |

## 3.4 Section continuity [Inspected]

How one chapter hands over to the next:
- **Overlap instead of cut.** The hero tilts *under* the next section, and Testimonials is pulled up 140vh *over* the pinned video. Neither "ends"; each is covered.
- **Shaped edges.** Image "drips" (`slider-dip.png`, `footer-dip.png`) replace straight section borders.
- **Repetition.** The band wipe and the char rise recur in every section, so new content feels like the same voice.
- **Pins as chapters.** The three pinned moments (flavours, video, testimonials) are where the page slows down. Everything between them flows.

## 3.5 Translating the principles to CodeNicely [Proposed]

CodeNicely is a software product studio, not a drink. The *principles* transfer; the tone, tilt and sticker energy mostly don't. `claude.md` asks for EDITORIAL ENGINEERING, a typographically dominant hero, and no scroll hijacking. It *permits* horizontal scrolling portfolios (lines 299 and 424) but rules out unnecessary horizontal scrolling on mobile (line 580). Facts below come only from the verified data in our earlier audit. Anything else is marked as something you'd need to supply.

| Spylt principle | CodeNicely equivalent | Content source |
|---|---|---|
| **Promise** in one screen: claim + key phrase on a band + one line + one CTA | A typography-dominant hero. The band becomes a precise, *un-tilted* cobalt or signal-green field set behind one phrase: a "highlight" in the editorial sense, like a marker on a proof. | Your final hero copy (pending) |
| **Manifesto read at scroll speed** (word fill) | One short statement on *how* CodeNicely builds, read word by word. Start at about 35% opacity, not 6%, so it is legible without scrolling, and show it fully under reduced motion. | Your copy. "WE CODE NICELY." could close it as the signature. |
| **Range**, one product at a time | Own products (RecruitNicely, PerformNicely, OutPilot) and selected client products (GimBooks, Vahak, HealthPotli, KarroFin), each with its own moment. Two options: vertical sticky "plates" that stack, or, since `claude.md` allows it on desktop, a Spylt-style horizontal pin kept to one short chapter, stacked on mobile as Spylt already does. The choice depends on how many items you approve. | Verified names. Screenshots only if authorised. |
| **Substance after feeling** (nutrition capsule) | A figures band: founded 2017, 5M+ end users, 50+ products, 25K+ SMBs, five markets. Tabular figures with a source note. | Verified on the live site; still confirm how each figure is counted. |
| **Reasons to believe** (four stickers) | Four capabilities or engagement principles as an indexed list with rules (`01–04`), revealed in sequence. Structure instead of stickers. | Your services copy |
| **The portal into experience** (circle → full video) | The founders' video: an aperture grows from a framed still into the full-width player as you arrive. It **stops there**: a real play button with a poster and captions, no autoplay with sound. The scroll only opens the frame; it never controls playback. | The founders' video you will provide |
| **Social proof as people** | The four verified testimonials as typeset quotes with name, role and company, plus client marks. No fake video cards and no invented faces. | Verified: Yash Agrawal (GimBooks), Divya Pritwani (Mobile 10x), Abhishek Artwani (Racketlon), Linda Arnold (Creekside PTSA) |
| **A memorable close** | "WE CODE NICELY." as a footer-scale wordmark, used once as the signature, plus contact details. | Verified contacts |

**What to drop:**
- Rotated stickers and cards (playful consumer tone).
- `ScrollSmoother smooth: 3`, which is too floaty for an engineering firm; Lenis at a short settle is closer.
- Hover-only playback and the hidden scrollbar.
- A horizontal pin that runs long (Spylt adds +1500 px of travel) or that persists on mobile.

**What to keep:** one key phrase per title set apart, reading-paced reveals, overlap transitions between chapters, and a few deliberate slow-downs instead of animating everything equally.
