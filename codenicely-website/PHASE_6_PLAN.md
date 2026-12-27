# Phase 6 — 3D art direction, homepage identity, Our Space

Audit and plan written before building (2026-12-24). Statuses are updated as the work lands.
Status key: TODO · DONE · KEPT (deliberately unchanged) · NEEDS YOU.

## 1. Audit: reused scenes found

| Scene | Used on | Problem |
|---|---|---|
| `rings` (gyroscope, light variant) | /why-codenicely, /founder-experience, /manifesto | One figure for three unrelated pages |
| `earth` | /global-impact, /clients, /contact | One globe for three pages |
| `pipeline` | /ai-studio, /case-studies/cashpo | Lending case study shows the AI Studio scene |
| `logistics` | /industries/logistics-trucking, /case-studies/vahak | Marketplace case study shows the warehouse dock |
| `systems model` (hero/sceneRuntime) | home "What we do" | Sits off to the right, cropped; abstract blocks, not prominent |

Cropping (measured at 1440×900): /offerings desk cut on the left; /case-studies/vahak truck, /case-studies/gimbooks
shelf, /case-studies/healthpotli counter, /industries/metals-distribution crane and /enterprises racks all cut at the box.
**Cause:** every stage scene frames a hand-set sphere radius (`frame.radius`) that is smaller than the subject
(the desk is 0.82 × 0.5 m, half-diagonal 0.48 m, framed as a 0.40 m sphere), and the page header box is tall and
narrow (41 % of the width, header to bottom), so the horizontal field of view is the limiting one and the sides
of the subject fall outside it. **Fix:** frame the subject's real bounding box: project its corners for the
current yaw/pitch/aspect and solve for the distance at which all of them fit with a margin. Scale is not reduced
— a box fit is tighter than a sphere fit, so subjects generally get *larger*, not smaller.

## 2. Page-by-page 3D mapping (27 routes)

| Route | What the page says | Environment | Objects / details | Interaction | Mobile |
|---|---|---|---|---|---|
| / | Digital transformation for growing businesses; what we do; where it runs | **The living city** (new, centrepiece of "What we do") | Residential, commercial, industrial and logistics districts; a steel yard, freight depot, pharmacy, shops, homes (the industries and clients the site names); roads, crossings, signals, streetlights, trees, benches; buses, cars, trucks, pedestrians, birds | Builds from a drawn street plan as it scrolls in (sketch → structure); districts are hotspots linking to the industry/case-study pages; pointer orbits; traffic and people move continuously, birds occasionally | Camera re-aimed to keep the centre districts; fewer instances, no shadows on tier 1; districts listed as links under the scene |
| /why-codenicely (About) | Who CodeNicely is, mission, leadership, story | **The studio, in section** (new) | An architectural section model of a studio building that rises storey by storey: the office's wooden amphitheatre steps (as in the team photos), desks, a stair, scale figures (abstract, unnamed), a roof terrace | Storeys rise with scroll (the company's evolution); pointer orbits | Taller framing, same model |
| /founder-experience | The Fx framework; founders deserve a technical co-founder | **The first desk** (new) | Two plastic chairs side by side at one small table, a laptop, a desk lamp, a binder — the beginning; night light turning to day | Lamp light and dawn follow the scroll; pointer orbits | Same scene, closer framing |
| /manifesto | Built with AI, perfected by humans; speed without sacrifice | **The block and the plumb line** (new) | A photoscanned rock on a plinth, carved by a moving plane into a precise form; a brass plumb bob on a fine line marks true vertical | Carving follows the scroll; the plumb bob swings with the pointer | Same, narrower framing |
| /global-impact | 1000×1000 mission; where we work | **Earth, connected** (upgraded) | Day/night Earth, clouds, atmosphere, arcs from Raipur to the markets the site lists, pulses travelling along them | Turns towards the pointer; arcs draw in on view | Same |
| /clients | The systems behind other people's businesses | **Client turntable** (new) | A round diorama divided into the clients' real contexts: steel (Tirupati, BigMint), freight (Vahak), medicine delivery (MedX/HealthPotli), laundry (The Dhobi App), lending (KarroFin), bookkeeping (GimBooks), community homes (CMA) | Turns with the scroll; pointer orbits | Same |
| /contact | Let's build something | **The open door** (new) | A studio entrance with warm light inside, a door that opens, a planter, a doormat | The door opens as the page scrolls/pointer nears | Same |
| /case-studies | Selected work | `cards` (KEPT — only used here) | Fan of application screens | — | — |
| /case-studies/gimbooks | Bookkeeping for small shops | `shop` (KEPT) | Shop counter, shelves | — | — |
| /case-studies/healthpotli | E-pharmacy | `pharmacy` (KEPT) | Pharmacy counter | — | — |
| /case-studies/vahak | Freight marketplace | **Load board** (new) | Highway network diorama: depots, loads appearing, trucks routed to them, matched routes lighting up | Matching runs continuously; pointer orbits | Same |
| /case-studies/cashpo | Paperless digital lending | **Paperless loan** (new) | A phone on a stand; ID, statement and selfie cards fly into it; approval, then disbursal | Loop; pointer orbits | Same |
| /industries | Four industries | Photos (KEPT) | — | — | — |
| /industries/metals-distribution | Steel service centres | `steel` (KEPT, crop fixed) | | | |
| /industries/metal-fabrication | Fabrication shops | `fabrication` (KEPT) | | | |
| /industries/logistics-trucking | Trucking | `logistics` (KEPT, now unique) | | | |
| /industries/property-community-management | Community management | `property` (KEPT) | | | |
| /offerings | Services | `assembly` desk (KEPT, crop fixed) | | | |
| /digital-transformation | Modernise how you run | `migration` (KEPT) | | | |
| /enterprises | Enterprise teams | `enterprise` (KEPT, crop fixed) | | | |
| /ai-studio | AI products | `pipeline` (KEPT, now unique) | | | |
| /our-products | Our products | `devices` (KEPT) | | | |
| /our-space | People, rooms, rituals | **Reworked** (see §4) | | | |
| /faq | Questions | Tension rules, no 3D (KEPT) | | | |
| /privacy, /terms, 404 | Legal / not found | No 3D (by design) | | | |

## 3. Assets (researched; all recorded in public/CREDITS.md)

- City, studio section, turntable, load board, paperless loan, open door, carving: procedural geometry (no external
  models) — built in the Foundry palette so the whole site reads as one world, instanced for performance.
- New CC0 models from Poly Haven (optimised to meshopt GLB, WebP textures): classic_laptop (Arrangemonk),
  desk_lamp_arm_01 (Yann Kervran, Kuutti Siitonen), plastic_monobloc_chair_01 (Kuutti Siitonen), binder_notebook
  (DaDrood), small_wooden_table_01 (Ulan Cabanilla), rock_07 (Jenelle van Heerden), stone_01 (Dario Barresi, Rico
  Cilliers), planter_box_01 (James Ray Cock).
- Solar System Scope (CC BY 4.0): Saturn surface and ring maps for Our Space. **`public/3d/tex/ring.png` traced:**
  pixel-identical to Solar System Scope's `2k_saturn_ring_alpha.png`.

## 4. Our Space rework

Too fast and too big: bodies were 4–9 units at 30–200 units apart and the camera flew planet to planet with a
fast lerp. New composition: a slow dolly down a gallery of the team's real prints and screens hung on fine wires
at different depths; planets become a distant, layered backdrop (smaller, further, slower parallax) with a star
field, a far nebula band and a Saturn. Camera motion is critically damped with a velocity cap so fast scrolling
never flings the view. Portrait screens get their own layout (prints stacked along the path, planets above).
Only the supplied media; no directory, no categories.

## 5. Loader and footer

- Loader: remove the canvas wire, the CSS wire and the die. The real badge is built from its own artwork on real
  progress: the disc wipes open, the panel slides from behind it, the C sweeps, the N strokes in, the rule draws,
  CODE and NICELY letters rise in turn, then a light passes across it. WE CODE NICELY. rises letter by letter on
  the same progress. Nothing waits on the animation.
- Footer: remove SignatureParticles and its runtime. WE CODE NICELY. rises from the bottom edge of the page,
  masked, word by word, scrubbed by the scroll, settling with a small overshoot as the page ends.

## 6. Markings cleanup

Remove the square marker from every label; make section eyebrows optional and drop them where they only repeat
the heading; drop the active-link dot in the header; drop arbitrary numbering in the home model legend. Keep
labels that carry information (case-study sector, industry, form field labels, footer group headings).

## 7. Founder caricatures (added 2026-12-24, additive)

Status: NEEDS YOU. No founder photographs are in `media/` yet (newest files there date from 23 Dec).

Approach, decided before modelling:
- A recognisable, art-directed caricature cannot be sculpted procedurally in three.js from boxes and lathes;
  doing so would produce a generic avatar labelled with a real person's name. It is not attempted.
- Modelling route, in order of preference:
  1. A character artist sculpts both founders from the photos (one artist, one style, one material set),
     delivers rigged GLB: head, neck, spine, arm bones; blink and a few mouth/brow morph targets; under
     ~25k triangles and two 1k textures each.
  2. An image-to-3D service (e.g. Meshy, Tripo, Rodin) used by the owner, or by me only with explicit
     approval, since it means uploading the founders' photographs to a third party. Output is then
     retopologised, rigged and stylised consistently before use.
- Integration (mine, once a GLB exists): meshopt + webp textures; a shared `figure` module in the stage
  runtime: idle breathing, blinks, slow head and eye turns towards the pointer or the content they "look at",
  eased entrances; still pose under reduced motion; not loaded on tier 0 or on phones below a size budget.
- Placements, chosen by content, not everywhere: /founder-experience (the first desk: the two at the
  table at dawn); /why-codenicely founding story (beside the chapters where dates are verified); Our Space
  only if it reads naturally (e.g. on the amphitheatre steps print chapter). Not on the home city.
- Needed from the owner: 3–5 photos per founder (front, three-quarter, profile; neutral light; head and
  shoulders plus one full-length for clothing), each founder's consent to a caricature, and a choice of route.

## 8. Checklist

- [x] A1 Box-fit framing in stageRuntime (fixes every crop)
- [x] A2 Markings cleanup
- [x] A3 Footer signature emergence; particles removed
- [x] A4 Loader: wire removed, logo built from its artwork
- [x] B1 Living city (home)
- [x] B2 Homepage rhythm: fewer strings, editorial pacing, city as centrepiece (the hero keeps its strung claim: the Drawn Wire identity)
- [x] C1 Studio section (/why-codenicely)
- [x] C2 First desk (/founder-experience)
- [x] C3 Block and plumb line (/manifesto)
- [x] C4 Earth, connected (/global-impact): KEPT, now only on this page
- [x] C5 Client turntable (/clients)
- [x] C6 Open door (/contact)
- [x] C7 Load board (/case-studies/vahak)
- [x] C8 Paperless loan (/case-studies/cashpo)
- [x] D1 Our Space rework
- [x] E1 Founding history researched and written as an editorial chapter
- [x] F1 Regression: build, sweep 27 routes × 9 widths, leak test, reduced motion, loader timing (touch emulated only)
- [ ] G1 Founder caricatures: NEEDS YOU (photos, consent, modelling route)
