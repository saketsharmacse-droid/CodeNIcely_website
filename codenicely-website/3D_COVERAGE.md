# 3D coverage map (Phase 7)

Audit of every route and its main sections: what 3D each has today and what is
proposed. Every proposed model is tied to the section's own subject; nothing is
reused as decoration. "Founder" rows use the two caricature figures (one shared
model each, posed and framed per page).

Legend: **Refine**: existing purpose-built scene, improve composition, materials,
lighting, scale. **New**: purpose-built model for a genuine gap. **Keep**: 3D
would add little; the 2D design stays.

| Page / section | Current 3D | Proposed action |
|---|---|---|
| **Home** · opening | None by design: the headline on wires | Keep (the approved typographic opening) |
| Home · "The systems behind a working city" | City (CityChapter, the main 3D) | **Refine (C1, first priority):** composition, distinctive buildings, street life, light |
| Home · the studio inside the city | None | **New, founders:** the CodeNicely studio building in the city; both founders at its door, revealed when the studio district is chosen |
| Home · sketch / build / world / products / work / clients / people / voices | 2D chapters, wires, photos | Keep (each already has its own visual device) |
| **About** (`/why-codenicely`) · opening | Studio (workshop) | Refine |
| About · Leadership | Photos / founder reel | **New, founders:** both standing, introduced; Meghal explains, Ujjwal answers with a nod; framed beside the text |
| About · team, philosophy, compare | Photo, text | Keep |
| **Founder Experience** · opening | Desk room, both founders seated (faces ~25 px tall) | **Refine, founders:** tighter framing so the faces read; desk lighting; faces rebuilt |
| Founder Experience · framework, pillars, journey | 2D | Keep |
| **Manifesto** · opening | Plumb line | Refine |
| Manifesto · closing statement | None | **New, founders (Meghal):** seated, signing the page the manifesto is written on |
| **Services** (`/offerings`) · opening | Assembly | Refine |
| Services · technology stack | 2D stack diagram | **New, founders (Ujjwal, CTO):** a rack whose modules are the stack's layers; he slides one into place; the diagram stays as the readable layer |
| Services · process | 2D steps on a dark plate | Keep |
| **AI Studio** · opening | Pipeline | Refine |
| **Digital Transformation** · opening | Migration | Refine |
| **Enterprises** · opening | Connected systems | Refine |
| Enterprises · security & compliance | None | **New:** an access-controlled server room: a door with layered keys, audited light states |
| **Our Products** · opening | Devices | Refine |
| **Clients** · opening | Turntable | Refine |
| **Case studies** · index opening | "cards" (generic light object) | **New:** the four case studies as four small dioramas on a shelf (load board, paperless office, shop counter, pharmacy), each from its own case-study scene |
| Case study pages (4) · opening | Load board, paperless, shop, pharmacy | Refine |
| **Industries** · index opening | None | **New:** four plinths, one per industry, each carrying that industry's object (steel coils, welding bench, truck, housing block) from its page scene |
| Industry pages (4) · opening | Steel, fabrication, logistics, property | Refine |
| **Global Impact** · opening | Earth | Refine |
| **Contact** · opening | Door | **Refine, founders (Meghal):** standing at the open door; looks up as the visitor reaches the form; waves only when a message is actually sent |
| **Careers** · opening / life | Photos (no 3D) | **New, founders (Ujjwal):** a team workbench (laptops, a board of tasks, chairs pulled up), Ujjwal waving the visitor in at the roles section |
| **Our Space** · planet opening | Planet (done) | Keep |
| Our Space · "Come and meet us" | None | **New, founders:** both seated on the amphitheatre steps seen in the office photos |
| **What it's like** | Week track, day line (2D data) | Keep: data reads better flat |
| **Startups / Scaleups / SMB** | None (week tracks, proof) | Keep |
| **Non-tech founders** · opening | None | **New, founders (Meghal):** at a whiteboard turning a sketch into screens, the page's subject |
| **Location pages** (4) | Time bridge (2D) | Keep (a globe here would repeat Global Impact) |
| **Founder Circle / Resources / Podcast** | None | Keep (unlaunched; no invented visuals) |
| **FAQ / Privacy / Terms / 404** | None (404 has a drawing) | Keep |

## Founder appearances, at a glance

| Where | Who | Pose and role | Interaction |
|---|---|---|---|
| Home, city studio | Both | Standing at the studio door | Turn to the camera when the district is chosen |
| About, leadership | Both | Standing; Meghal explaining | Gaze follows the pointer; one gesture each on entry |
| Founder Experience | Both | Seated at the desk, typing | Look up at the visitor; nod on hover |
| Manifesto, close | Meghal | Seated, signing | Pen moves as the closing line is reached |
| Services, stack | Ujjwal | Standing at the rack | Slides a module in as the section enters |
| Careers | Ujjwal | At the workbench | Waves once at the roles section |
| Contact | Meghal | At the door | Looks up at the form; waves when a message is sent |
| Our Space, close | Both | Seated on the steps | Wave when the section enters |
| Non-tech founders | Meghal | At the whiteboard | Draws as the page opens |

Never both founders in the same section twice in a row of the visit; never over
text; reduced motion shows the settled pose; low tier shows a rendered still.

Status (24 Dec 2026): every row except the home city studio is built.

- **Scenes:** `stage/cameos.ts`, `stage/desk.ts` and `stage/door.ts`.
- **Low-tier stills:** `/public/3d/stills`.
- **Contact wave:** fires only on a confirmed send (`cn:contact-sent`).
- **Our Space:** the cameo sits beside the chapter text.
- **Manifesto:** the cameo sits in the promise, the section that is actually signed.

## Order of work

1. City (C1).
2. Founder faces rebuilt; founder placements above.
3. Our Space close (amphitheatre founders).
4. Refinement of every existing scene (E1).
5. New gap scenes: case-studies shelf, industries plinths, careers workbench,
   services rack, enterprise security, non-tech whiteboard.
6. Regression and final report.

## Status after the final refinement pass (24 Dec 2026)

**New scenes (built):**

- **Case studies index:** an oak shelf of the four case-study dioramas, each with a brass name plate (`collection.ts` / `shelf`).
- **Industries index:** four plaster plinths, each carrying its industry's scene and a name plate (`plinths`). The low models stand in the front row so no plate is hidden.
- **Enterprises:** an access-controlled server room. It has a glass front, a sliding door with a badge reader that turns green while the door is open, CCTV and gas suppression (`systems.ts`).

**Refined, keeping each scene's identity:**

- **Clients turntable:** recomposed from the page scenes.
- **About studio:**
  - oak boarded floors and glazing bars
  - task chairs, pendants and a library wall
  - a meeting room with chairs and a screen
  - a sofa, stools and laptops
  - a roof terrace with decking, a rooflight and plant behind a glass balustrade
  - scale figures with heads
- **Services assembly:**
  - a wider oak desk
  - an arm lamp with a warm light pool
  - sticky notes, a steel rule and a cup of coffee
  - a swatch fan in the brand palette
- **KarroFin paperless:** an oak-veneer desk, a graphite phone with a glass front and side keys, an anodised stand with a rubber pad, minted coins and a plant for scale.
- **HealthPotli pharmacy:** walls, a lit sign, bottles, shelf strips and a glass display case.
- **Homepage city:** the composition stays in frame at every scroll position. The lowest sky band is now fog-coloured, so the far bank no longer shows flat silhouettes at dusk.

**Seating (all seated founder scenes):**

- The founder GLBs carried a ±38 cm export offset. It is now cleared at load time.
- Figures are seated by their joints on the chair's real seat height, using `seat()`, `seatOnChair()` and `placeChair()` in `founders.ts`.
- Chairs face the same way as the sitter, and the backrest sits behind the hips.

**Planets:**

| Page | Planet | Why |
|---|---|---|
| Home | The Moon | Rises over the city at dusk |
| Our Space | Jupiter | Already there; kept |
| Global Impact | Earth | Already there; kept |

No other page gets a planet; none would support its subject.

**Low tier (no WebGL: Save-Data, 2G, no WebGL support):**

- Every stage scene now shows a rendered still: `/public/3d/stills/{scene}.webp`, 28 files. Before this, only the founder cameos had stills and every other scene box stayed empty.
- The homepage city shows a still of the finished city above its district list. It was previously hidden.
- The city's intro says what the visitor sees. With the live city it reads "Keep scrolling and it builds itself". With the still image, or the single drawn frame under reduced motion, it reads "Together they make a working city" (a CSS swap on the track's `data-mode`, in `CityChapter.module.css`).
- No WebGL context is created on any route under Save-Data. This was audited on 25 Dec 2026 across 34 routes. The canvases that remain are 2D wire drawings: on the homepage `HeroWires`, `HangingWires` (client tags and prints) and `TensionRule`. They download nothing, draw only while a wire moves, and carry the strings the hero plates, tags and prints visibly hang from, so they stay. The team clip (`TeamMoment`) now preloads nothing until it is about to play, so Save-Data visitors fetch only its poster.

**Not built:** the home-city studio with both founders at its door. The owner decided against it on 24 Dec 2026: the founders' larger appearances across the site are more valuable and more recognisable.

## Founder interactions (final phase, 24 Dec 2026)

Each founder scene now tells a short story. Most are paced by the visitor's scroll through the scene's own box (`through` in `stageRuntime.ts`: 0 as the box enters at the bottom of the screen, about 0.5 when centred, 1 as it leaves the top). The rest run on a clock that starts as the scene comes into view. No two scenes use the same action.

| Scene | Page | Story |
|---|---|---|
| Founder Experience desk | /founder-experience | Night. Meghal switches the desk lamp on, wakes the laptop and types. Ujjwal passes him a sketch as the visitor scrolls, and they discuss it. Dawn fills the room and the lamp goes off. Scrolling back up brings the night back. |
| Careers bench | /careers | Ujjwal walks in behind the bench to his pulled-out chair, sits, draws it in, opens his laptop (a modelled hinge; the screen lights) and types. When the roles come into view he looks up and waves. |
| Stack rack | /offerings | Ujjwal slides the AI / ML module home. As the visitor scrolls, the other layers come up bottom to top while he points each one out. When the last is up he nods. |
| Leaders plinth | /why-codenicely | The visitor arrives mid-conversation: the founders face each other, Meghal explaining and Ujjwal agreeing. Further down they turn, open up to the visitor and acknowledge them, Meghal with a nod and Ujjwal with an open hand. Scrolling back returns them to the conversation. |
| Manifesto table | /manifesto | Meghal reads down the page, then signs it at a hand's pace, never faster than the scroll and never backwards. He lifts his hand, sits back and nods. |
| Whiteboard | /non-tech-founders | Meghal draws the three screens with the scroll, steps back to review with a hand at his chin, then turns to the visitor and explains. |
| Our Space steps | /our-space | Ujjwal turns and holds his phone up to Meghal, who leans down to look. They agree, the phone goes away and Meghal waves as the scene leaves. Our Space's layout and planet-to-team transition are unchanged. |
| Enterprise server room | /enterprises | New: Ujjwal (CTO) walks up outside the glass and badges in. The reader turns green and the door slides open. He walks to the third rack, runs a check along the row and turns to the visitor. The door now opens only for him, or when the visitor taps. |
| Contact door | /contact | Unchanged: it responds to the form and to a confirmed send. |

Each scene is self-contained:

- Every action is eased, and figures stay on their chairs, desks and floor.
- Nothing listens to the wheel or blocks scrolling, and touch works as before.
- Rendering stops while a scene is off screen.
- No story starts until its scene is on screen and the intro loader or page transition has lifted. Before this fix, the runtime's first measuring frame started every story at build time.

Under reduced motion each scene draws one composed still frame: the finished state, with the figures facing the visitor. The low-tier stills for the eight changed scenes were regenerated from the production build.

The homepage city still has no founders, as the owner decided.

## Model refinement pass (25 Dec 2026)

This pass changed geometry and materials, not cameras or post-processing. Founder meshes and faces are untouched.

| Scene | Route | What changed in the model |
| --- | --- | --- |
| Enterprise server room | /enterprises | Rebuilt in `stage/hardware.ts`. Racks are now built from U-height units: compute, storage, switch, patch panel, cable manager, blanking plates and a UPS. Their faces come from a cached canvas atlas, used as both map and bump: vents, drive caddies, RJ45 ports, SFP cages and a UPS display. One instanced mesh draws every status LED. Patch cords run as tubes from the patch panels to the switches. Each rack has a frame, a plinth, levelling feet, side panels and a smoked-glass door with a handle. The room adds a raised floor (tile texture, perforated cold-aisle tiles, pedestals and an under-floor cable tray), a cooling unit, linear ceiling lights and a red suppression pipe with nozzles. |
| About studio | /why-codenicely | Desks stand on steel trestles with cable trays. Each desk has one wide monitor or two on stands, with lit faces, plus a keyboard, mouse and notebook. Chairs have star bases and casters, gas lifts, padded backs on steel spines, and armrests. The desk floor has a sprint pinboard. The meeting-room glass is framed in aluminium, with a frosted band and a door pull. The ground floor gains a kitchen counter and a media unit under the screen. Plants have tapered pots and clumped foliage. Card figures are proportioned (legs, body, arms, head), and seated figures sit at desks, in the meeting room and on the amphitheatre steps. Materials are split by class: oak with grain and bump, brushed steel, woven fabric, matte card and lit screens. |
| Homepage city | / | Pedestrians have legs, shoes, hips, shoulders, arms and a rounded head; they were two boxes. Benches have slats on cast-iron ends with arms. New street furniture, all instanced: litter baskets, bike stands (one with a bicycle) and tree-pit guards. There are still no founders. |
| Contact door | /contact | Added: a stone base course and coping, and a timber window frame with a transom, glazing bars, an inner reveal and a blind. Hinges, a brass letter plate, kick plate and lever handle are on the door. The wall lantern has a backplate, a bracket and a glass body. There is a coir doormat with a border. Inside are an oak floor with grain, a four-legged table, chairs and shelves of files. The plaster has a trowel bump. |
| Our Space steps | /our-space | Birch plywood risers with grain running along each riser, laminations on the nosings, and looped carpet on the treads (map and bump). |

Shared helpers in `stage/materials.ts`: `woodGrain()` and `weave()`. Both are greyscale and multiply the existing colours. Low-tier stills for enterprise, studio, door and cameo-space were regenerated from the production build.

Not changed in this pass: the founder GLBs, the desk and chair models they sit on, and the remaining dioramas. Those were already detailed, and changing them risked the approved founder scenes.

## Illustrative figures (25 Dec 2026)

These are stylised, faceless and unnamed card figures in the studio model's language, with muted clothing tones. They are not CodeNicely staff and the pages do not present them as such. Founder scenes are unchanged.

Every scene below is built in `src/components/three/stage/figures.ts`. Each one sits in the PageHeader scene slot: beside the text on wide screens, below it on phones. Reduced motion and the low tier (no WebGL, Save-Data) show its still from `public/3d/stills/`.

| Route | Kind | Figures and environment | What moves (paced by the scene's own passage, reversible) | Still shows |
|---|---|---|---|---|
| `/scaleups` | `fig-pod` | Two engineers at a shared bench with monitors and a laptop; a third at a kanban board | Cards cross from "to do" to "done"; the standing figure reaches after the card in motion; the screens step through states; the seated figures type and glance at each other | The middle of the story |
| `/smb` | `fig-owner` | An owner behind a shop counter with a tablet on a stand, stocked shelves behind; a customer with a bag at the counter's end | The ledgers close and fold away one by one; the tablet lights; the owner turns to it and reaches for it | The tablet lit |
| `/what-its-like` | `fig-planning` | A team member at a week board (Monday to Friday, then "done"); a colleague at a round table with a laptop | The ember card travels from this week to done in the walker's raised hand; the colleague looks up and follows it | The card mid-week |

## Second motion pass: scenes that answer the page (26 Dec 2026)

| Route | Kind | Change |
|---|---|---|
| `/offerings` process | `fig-process` (new) | An illustrative engineer at a workbench (cork board, paper sketch, monitor, phone in a dock, checklist, status light, lamp on a rail). The page's step measure drives it through `cn:cue` (`step`): pinning the flow, sketching wireframes, typing, checking the phone through a lens while the checklist ticks, then the dock with the status light green and the uptime line on the monitor. It walks between stations. The camera sits at a three-quarter angle and every station keeps its object in view. The still shows the finished bench. Wide screens only; phones get the stacked steps. |
| `/offerings` stack | `cameo-stack` | Pointing at a row of the Stack & tools list (`cue("layer", i)`): that rack module eases out, its lights come up, the others dim, and Ujjwal looks and points across to it. His model, identity and approved push-and-check sequence are unchanged; the cue only overrides his gaze and arm aim while a row is pointed at. Mouse only. |
| `/industries/logistics-trucking` | `logistics` | The hand truck no longer runs on its own. An illustrative dock hand in a safety-orange top walks it in loaded, leaning into the push, and back empty. |
| `/industries/metal-fabrication` | `fabrication` | The sparks now have a welder: an illustrative figure across the weld table, torch at the joint. The hood drops a beat before each run and tips up between runs, so no face is ever shown. |
| `/scaleups`, `/smb`, `/what-its-like` | `fig-*` | They share the upgraded card rig: tapered thighs and calves, shoes, a pelvis, shoulders, a hair cap, hands. Stills regenerated. |

The `cue(name, value)` channel is new in `stageRuntime.ts`. A page dispatches a `cn:cue` CustomEvent on the scene box. A cue sent before the scene is built is held and applied once the build is ready. A still render redraws on cue, so reduced motion shows the step being read.

Illustrative figures are faceless, unnamed and not presented as staff. No founder model was changed.

Audited and left as they are: `plumb` (the manifesto's carving, which is richer live than in its still), `assembly` (a dressed desk) and the founder cameos. `cameo-careers` already reacts to its page: Ujjwal waves as the open roles come into view.
