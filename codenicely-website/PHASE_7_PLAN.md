# Phase 7: creative refinement, founder characters, Our Space, complete website

Written 2026-12-24 after the audit below, before building. Statuses are updated as the work lands.
Status key: TODO · DOING · DONE · NEEDS YOU.

## 1. Audit

### 1.1 Founder references available (nothing uploaded anywhere)

| Source | What it shows | Name from the media itself |
|---|---|---|
| `media/WhatsApp Image 2026-12-24 at 10.44.47.jpeg` | Birthday post, front view, arms crossed, dark checked blazer | "Ujjwal Agrawal, Co-founder & CTO" (in the post) |
| `media/WhatsApp Image 2026-12-24 at 10.20.37.jpeg` | Magazine post, three-quarter, smiling, light-blue blazer | "the story of Ujjwal" (in the caption) |
| `media/WhatsApp Image 2026-12-24 at 10.20.36.jpeg` | LinkedIn #Hiring frame, front, suit and tie, full beard | none in the image: **confirm who this is** |
| `media/WhatsApp Image 2026-12-24 at 10.44.48.jpeg` | Moonshot hackathon, both standing, full length | none: **confirm left/right** |
| `media/Video-20520.mp4` (TiE Raipur reel, 64 s) | Close and medium shots, black polo | "Meghal Agrawal, Founder and CEO of CodeNicely" (on screen) |
| `media/Video-96533.mp4` (BusinessGarh reel, 75 s) | Seated, white shirt, glasses | "Meghal Agrawal, Founder & CEO, Code Nicely" (on screen) |
| `media/linkedin-video.mp4` (founders' video, 205 s) | Both seated at one table, white shirts; solo close-ups of each | none on screen: grouped by matching the labelled sources above, **to confirm** |

Rule kept: names come only from text in the media; a person is never named from their face alone. The grouping
of unlabelled frames is offered for the owner to confirm. Extracted frames live in `references/founders/`
(not served by the site); originals in `media/` are untouched.

### 1.2 Routes that still send visitors to the old site

From the footer, the Digital Transformation page and Our Space (`legacy` in `src/content/site.ts`), checked
against the live site's router (`codenicelystudio.com`, 24 Dec 2026):

| Old route | Live content | Plan |
|---|---|---|
| /careers ("Hire") | 5 listed roles, values, perks, apply by email to careers@codenicelystudio.com | **Build** /careers fully |
| /startups, /scaleups, /smb, /non-tech-founders | Full audience pages | **Build** four audience pages on one template |
| /what-its-like | The working-with-us journey (4 stages, a day, support) | **Build** |
| /founder-circle, /resources, /podcast | "Coming soon" waitlist pages | **Build** honest "in preparation" pages that route to contact; no invented content |
| /ai-development-company-india, -usa, /software-development-company-dubai, -uk | Location landing pages | **Build** on one template with their verified copy |
| Blog | No /blog route on the live router | Footer link kept but **NEEDS YOU**: the blog's real address |

### 1.3 3D inventory (27 routes)

Stage scenes (lit, model-based): city (home), studio (/why-codenicely), desk (/founder-experience),
plumb (/manifesto), turntable (/clients), door (/contact), loadboard (vahak), paperless (cashpo), shop (gimbooks),
pharmacy (healthpotli), pipeline (/ai-studio), assembly (/offerings), migration (/digital-transformation),
enterprise (/enterprises), devices (/our-products), earth (/global-impact), steel, fabrication, logistics,
property (four industries). Light variants: cards (/case-studies), stack (/industries index). Our Space has its
own runtime. FAQ, privacy, terms, 404: no 3D (kept that way).

## 2. Approach

### 2.1 Founder caricatures: local pipeline, no uploads
1. Frames: extract from the three videos with OpenCV, crop faces (detection only), keep the sharpest per
   head angle. Store in `references/founders/<name>/`.
2. Landmarks: MediaPipe Face Landmarker (Apache-2.0) run locally in Edge, giving 478 3D landmarks and head
   pose per frame. Frames are normalised to canonical pose and averaged per founder (front and three-quarter).
3. Caricature: exaggerate each founder's deviation from the mean face (k ≈ 1.4–1.6), then build a full head
   around the face surface (cranium, ears, neck), sculpted hair and beard shells from the references'
   silhouettes, stylised skin and eye materials, and a simple body in each founder's usual clothing.
4. Export to GLB (meshopt), with bones/morphs for head turn, eye look, blink, breathing.
5. An honest check: render beside the references. If they are not recognisable, say so and propose the next
   step (an artist, or an approved service) instead of shipping a generic figure.

### 2.2 Loader: logo only
Only the logo and "WE CODE NICELY.". No percentage, bar, status or captions. Sequence: the disc is drawn, the
C sweeps on, the N strokes in, the key bar slides through, the symbol settles exactly; then the wordmark,
then the signature. Progress stays internal (real asset readiness). If the page is ready early, the sequence
finishes at its designed pace (about 2.6 s) and never waits beyond it; if loading is slower, the sequence
holds on the finished symbol until ready. Reduced motion: the finished logo, then a fade.

### 2.3 Our Space
Opening: a single large, detailed planet in black space with a restrained star field and a few distant
objects. The scroll draws the camera in; the planet's atmosphere fills the frame and becomes the dark field of
the showcase. Showcase: straight, composed layouts (no floating photos) in chapters taken from the media:
the team, the workshops, the earlier office, celebrations, reels, yoga. Depth comes from parallax, light and
the space behind, not from tilting photos. Mobile has its own stacked composition.

### 2.4 City
Keep the plan and systems; replace the box language: building archetypes with balconies, setbacks, roof
plant, water tanks, signage; lane markings and medians; varied vehicles with lights; pedestrians with gait;
benches, bus stops, signs; birds; better light (sun, sky, AO, evening windows) and a stronger composition.

### 2.5 Environments
Per scene: what it says, what is weak, what to add. Done scene by scene with screenshots.

### 2.6 Variety
The wire stays in the hero and a few chosen places. Elsewhere: photography and video, editorial type, 3D,
image sequences. Remove repeated card grids where a better form exists.

## 3. Order of work
1. Loader (logo only) · 2. Founder references and modelling · 3. Our Space · 4. Missing pages (careers first)
· 5. City · 6. Environments · 7. Variety pass · 8. Regression and report.

## 4. Checklist
- [ ] L1 Loader: logo-only sequence
- [x] F1 Founder reference frames extracted and organised
- [x] F2 Founder models (or an honest stop with the next step)
- [ ] F3 Founder placements and interactions
- [x] S1 Our Space: planet opening and transition
- [x] S2 Our Space: structured showcase, mobile layout
- [x] P1 /careers
- [x] P2 Audience pages (/startups, /scaleups, /smb, /non-tech-founders)
- [x] P3 /what-its-like
- [x] P4 In-preparation pages (/founder-circle, /resources, /podcast)
- [x] P5 Location pages (4)
- [x] P6 All internal links point inside the new site
- [ ] C1 City refinement
- [ ] E1 Environment refinements (each scene)
- [ ] V1 Variety pass
- [ ] R1 Regression: build, routes × widths, reduced motion, touch (emulated), memory, perf
- [x] T1 Loader → homepage: no black gap; page mounted behind the loader; hero choreography (atmosphere → city → headline → supporting → controls)
- [x] A1 First-appearance entrances for every section, varied by content (masks for images, line reveals for headings, light/camera for 3D); no replay annoyance; reduced motion; no hidden-on-failure
- [x] Y1 Typography system across all routes: roles for display / text / note faces, heading compositions, measures, rhythm; no overflow, no font-swap shift
