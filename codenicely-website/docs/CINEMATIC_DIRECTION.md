# Cinematic rebuild: Phase 1 direction (draft, 29 Dec 2026)

**Status: draft.** Nothing on the site has changed. The direction is locked only after the owner's design schemas and reference sites have been studied, as the brief asks. Anything here can move when they arrive.

Contents: 1 the idea, 2 what exists, 3 the page overview, 4 what the 14 technologies cost, 5 assets, 6 architecture, 7 performance, 8 order of work, 9 decisions needed, 10 every page in detail.

## 1. The idea: one country, one day

Every page is a place in one imagined country, visited at its own hour and in its own weather. That gives each page a separate world while one sun, one set of materials and one brand hold them together.

Three rules connect them:

1. **Every story moves from before to after.** A page opens on the problem its visitor has and ends with it solved. That is what CodeNicely sells, so it is what the scroll does.
2. **One ember thread runs through every world.** It is the approved string, seen as a rope, a road line, a belt, a tether or a beam. It shows where the story goes next.
3. **One camera idea per page.** No two moving cameras share a main move. On Why CodeNicely the camera never moves, and time does. Quiet pages stay still.

The words stay real page text, readable without the scene. Headlines, services, figures, client names and claims are not rewritten.

## 2. What exists today

The site has **39 pages, not 34**: 31 fixed pages, 4 case studies and 4 industries. Earlier test sweeps used a list of 34 that left out GimBooks, HealthPotli, metal fabrication, logistics and property. Those five have now been checked as well.

| Area | Today |
|---|---|
| 3D | About 11,000 lines of three.js and 32 scene builds, 25 models (12 MB), 5 HDR lighting files |
| Used as | Mostly one object beside the headline, with ordinary sections below it |
| Pages with a scene in their header or as their main chapter | Home, digital transformation, offerings, AI Studio, products, case studies (index and all 4), clients, why CodeNicely, founder experience, manifesto, global impact, Our Space, contact, scaleups, SMB, non-tech founders, enterprises, what it's like, industries (index and all 4) |
| Pages without one | Careers header, startups, the four location pages, founder circle, podcast, resources, FAQ, privacy, terms |
| Scroll | GSAP and ScrollTrigger, Lenis on desktop, seven text patterns, six heading voices |

The brief's diagnosis is right: the scenes are good, but they sit beside the story instead of carrying it. The rebuild is mainly about the camera, the scroll and what happens between sections. Many of the existing subjects can be kept.

The home city is the exception, and the best evidence that this can work: it already draws itself as a plan, rises, runs instanced traffic and people, travels the waterfront and ends at moonrise.

## 3. Page overview

> Superseded on 29 December by [WORLD_MATRIX.md](WORLD_MATRIX.md), which widens the range of worlds. Section 10 still applies where the two agree.

Levels say how much 3D a page gets. More is not better: legal text and a contact form are worse with a world around them.

- **A: full world.** The scene carries the whole page (13 pages).
- **B: one sustained scene.** It leads the main chapters and then steps back for the detail (18 pages).
- **C: typographic or 2D-led**, with at most one small scene (8 pages).

| Page | World | Time and weather | Camera | Level |
|---|---|---|---|---|
| `/` | The sketch becomes the city | Dawn to moonrise | Crane rise off the paper | A |
| `/digital-transformation` | The building that never closed | Office hours | Vertical lift ride | A |
| `/offerings` | The line | Mid-morning | Sideways ride on the conveyor | A |
| `/ai-studio` | Murmuration | After dark | Inside the flock | A |
| `/our-products` | The showroom after hours | Late evening | Slow walk past four bays | B |
| `/case-studies` | Beneath the surface | Overcast noon | Vertical dive | A |
| `/case-studies/gimbooks` | Opening time | 7 am, shutters rising | Street-level dolly | B |
| `/case-studies/vahak` | One load, one lorry | Night highway | Chase behind a truck | A |
| `/case-studies/healthpotli` | The right drawer | Shop hours | Macro rail along the cabinet | B |
| `/case-studies/cashpo` | The last sheet of paper | Neutral studio | Orbit around one sheet | B |
| `/clients` | Backstage | Before curtain-up | Through the curtain to the back | B |
| `/why-codenicely` | One room, since 2017 | Years passing | Locked off; time moves instead | B |
| `/founder-experience` | Roped together | Clear high altitude | Climb along the ridge | A |
| `/manifesto` | Cut in stone | Raking light, all day | Almost still, very close | C |
| `/global-impact` | The terminator line | Orbit | Orbit with the sunrise | B |
| `/our-space` | Our Space | As approved | As approved | B |
| `/careers` | A bench with your name on it | Early morning | Handheld walk-in | B |
| `/startups` | First flight | Fresh, windy morning | Mounted on the wing | A |
| `/smb` | Both sides of the counter | One working day | 180° turn from front to back | B |
| `/scaleups` | Changing parts at full speed | Engine room | Through the machine | A |
| `/enterprises` | The city at night | 2 am, after rain | Aerial dive between towers | A |
| `/non-tech-founders` | A way through the trees | First light in a forest | Walking path between trunks | A |
| `/what-its-like` | Seven bends in the river | One full day | Drifting with a boat | A |
| `/founder-circle` | Seats by the fire | Dusk | Still | C |
| `/industries` | The survey flight | High noon | Map height, one continuous flight | A |
| `/industries/metals-distribution` | From the crane | Morning shift | Overhead gantry | B |
| `/industries/metal-fabrication` | Piece mark by piece mark | Night shift | Follows one part | B |
| `/industries/logistics-trucking` | Follow the pallet | Rain at blue hour | Top-down, then descends to the dock | B |
| `/industries/property-community-management` | A year on one street | Four seasons | Slow circle of a cul-de-sac | B |
| `/ai-development-company-india` | After the rain | Monsoon clearing | Rooftop rise | B |
| `/ai-development-company-usa` | Handover at dusk | Sunset there, sunrise here | Through one window into another | B |
| `/software-development-company-uk` | The reading room | Foggy afternoon | Along the shelves | C |
| `/software-development-company-dubai` | Lines in the sand | Golden hour | Low skim over dunes | B |
| `/contact` | The door | Evening | One step forward | B |
| `/faq` | The card index | Desk lamp | None | C |
| `/podcast` | Shapes of a voice | Studio dark | Slow top-down | C |
| `/resources` | The seed drawers | Greenhouse morning | Still | C |
| `/privacy` | What we keep, and where | Flat light | None | C |
| `/terms` | Signed | Flat light | None | C |

## 4. The 14 technologies, measured

Costs were measured on 29 December on this development laptop (AMD Radeon 840M integrated graphics, Edge, three.js r188), using a test grove of 600 instanced trees and 378,000 triangles. A 60 fps page has 16.7 ms per frame for everything.

| Test at 1440 × 900 | Time per frame | Added |
|---|---|---|
| Grove alone | 2.8 ms | |
| 3,000 trees instead of 600 | 6.3 ms | +3.5 |
| Sun shadows (2048 map) | 4.3 ms | +1.5 |
| Planar reflection, half size | 4.1 ms | +1.3 |
| Water shader | 3.4 ms | +0.6 |
| Physical sky | 2.8 ms | about 0 |
| 20,000 dust particles | 2.9 ms | +0.1 |
| Post-processing switched on, no effects | 5.4 ms | +2.6 |
| ...with colour grading | 7.3 ms | +4.5 |
| ...with bloom | 7.2 ms | +4.4 |
| ...with light shafts | 8.3 ms | +5.5 |
| **Shadows, water, dust, shafts, bloom and grading together** | **14.9 ms** | +12.1 |

At phone size (390 × 844) the same laptop needs 5.3 ms for everything. That says nothing about real phones, which are slower and have to be tested by hand.

What this means:

- **The full stack only just fits** at 1440 × 900, with nothing left for text, scrolling or a larger screen. No page gets every effect.
- **Post-processing is the expensive part**, not geometry. Grading, vignette and shafts should be one combined pass.
- **Effects do not make a scene beautiful.** With everything on, the test grove still looked like simple shapes in fog. Quality will come from models, textures and light.

| Technology | In the site today | Plan |
|---|---|---|
| Procedural modelling | Yes, in most scenes | Terrain, city, machine, dunes, river and seedlings |
| Instancing | Yes, 10 files | Trees, buildings, traffic, fish, shutters, houses |
| PBR textures | Partly: standard materials everywhere, few surface maps | Shared material library: stone, bark, steel, plaster, sand, timber |
| Planar reflections | No | Products floor; enterprise street; at most one reflecting surface per page |
| Emissive bloom | Emissive yes, bloom no | AI Studio, enterprises, Vahak; windows, lamps and points only |
| Volumetric light | No | Screen-space shafts in the forest, dive and reading room. An approximation, not true volumetrics |
| Colour grading | Tone mapping only | One small grade per page, in the combined pass |
| Water shader | Simple rippled surface in the home city | River and dive. Caustics are an animated texture, an approximation |
| Physical sky | No | All open-air pages |
| Camera path | Yes in the home city, small moves elsewhere | The core of the rebuild: one authored path per page |
| Particle system | Yes, 5 files | Only where section 10 names a reason |
| Global illumination | No | Baked in Blender for fixed scenes, light probes for moving parts. Real-time GI is unsuitable here |
| Blender MCP | Not installed; Blender is not on this machine either | Use it once installed (section 5) |
| ChatGPT | Not connected; Claude cannot call it from this project | The owner can run prompts there and paste ideas in for assessment |

three.js also ships screen-space GI, ambient occlusion and god rays, but in this version only for its newer WebGPU renderer. Moving 11,000 lines of scenes to it now would be a risk without a visible gain, so the plan stays on WebGL.

## 5. Assets

Assets will decide how this looks. Simple geometry is fine for a miniature, but not for a forest seen at eye level.

| Source | For | Notes |
|---|---|---|
| Procedural code | City, terrain, dunes, river, machine, seedlings, flock | No download cost |
| CC0 libraries such as Poly Haven | Trees, bark, rocks, stone, props, HDR skies | Already the source of current models; each one logged in `public/CREDITS.md` |
| Blender, driven through its MCP server | Combining, reducing, baking light, animation, export | Needs installing by the owner |
| Existing models | Workshop, steel yard, crane, furniture | 25 already optimised |

Blender Lab, part of the Blender project, publishes its own MCP server, and there is a separate community one. The official one is the better choice. Either lets Claude run code inside Blender on this computer, so it should only be switched on while in use. Sources differ on the minimum Blender version (4.2 or 5.1), so check the official page when installing.

Founder photographs and video stay on this computer. They are never sent to ChatGPT, image-to-3D services or any other outside tool without separate approval, as the signed consent requires.

## 6. Architecture

Keep three.js, GSAP and Lenis, and add no new library. React Three Fiber was considered: it would mean a second way of running scenes beside 32 existing ones, for no visual gain.

| Part | Job |
|---|---|
| **World** (one per page) | A page's scene, camera path, light, weather and grade, in its own file, loaded only on that page |
| **Director** | One GSAP timeline per page turns scroll into chapter and progress. Scenes read it; they never listen to scroll themselves |
| **Camera path** | Authored positions, targets and lens per chapter, with separate desktop, tablet and phone versions |
| **Weather kit** | Sky, water, rain, snow, dust, shafts and wind, used by name |
| **Finish** | One combined pass for grade, vignette and shafts, with bloom optional |
| **Text patterns** | The existing patterns and voices, plus text timed to camera arrivals |
| **Doorways** | Page transitions that match the last frame of one world to the first of the next |

GSAP keeps the scroll and Lenis stays desktop-only. Phones keep native scrolling.

**Pinning.** The brief now asks for pinned sequences, which replaces the earlier "avoid pins" rule. Limits: at most two per page, none on phones where a plain layout tells the same story, and each one must show new content for its whole length.

**Character-by-character text.** Splitting Fraunces into boxes made lines 3.1% narrower in earlier measurements. Characters will be revealed inside the line, so spacing is kept.

## 7. Performance and access

The site is already heavy: on this laptop the home page keeps the main thread about 50% busy while scrolling, and offerings about 60%. The rebuild has to reduce that while showing more.

| Budget | Limit |
|---|---|
| Live 3D canvases | One per page. Home, Offerings and several others run more than one today |
| GPU time at 1440 × 900 on this laptop | 10 ms |
| Reflecting surfaces, shadow lights, post passes | 1, 1 and 2 |
| Scene download | 3 MB before the first scene shows, 8 MB for a whole page |
| Main thread while scrolling | Under 40% busy |
| Layout shift | 0.01 or less |

- The headline and first text show before any 3D loads.
- Sharpness drops automatically when frames run long, then effects switch off one at a time.
- Phones get their own camera framing, fewer objects and no post-processing by default.
- Reduced motion, Save-Data and no-WebGL visitors get art-directed still images of each chapter, with all text in place.
- Leaving a page frees its scene. This is checked with repeated navigation, as it was in the last phase.
- No scrollbar is shown, as decided on 27 December.

## 8. Order of work

1. **References.** Study the schemas and sites, revise this document, lock it.
2. **Three pilot pages**, chosen to test the hardest parts. These decide the quality bar for everything else.
   - `/case-studies`, the dive: water, depth, long vertical camera.
   - `/non-tech-founders`, the forest: natural assets, light, walking camera.
   - `/industries/metal-fabrication`, the shop: assembly on scroll, existing models.
3. **Shared parts**, taken from what the pilots needed, not designed in advance.
4. **Batches**, each reviewed before the next:
   - Home, digital transformation, offerings, AI Studio, products.
   - The four case studies and clients.
   - The industries index and the other three industries.
   - Startups, scaleups, SMB, enterprises, founder experience, what it's like.
   - Why CodeNicely, manifesto, global impact, careers, Our Space, contact.
   - Location pages, coming-soon pages, FAQ, legal.
5. **Final review** of every page against the ten questions in the brief.

Each page is finished only when it has been checked at six widths, with reduced motion and without WebGL, measured against section 7, and tried on at least one real phone by the owner.

## 9. Decisions needed

1. **References**: the schemas and sample sites.
2. **What stays protected.** Proposed: logo, headline copy, Foundry colours, Fraunces and Switzer, both founder models, Our Space, the loader, the menu and the six rattle headings. Everything else, including page openings and header scenes, is open to change.
3. **Blender**: whether to install Blender and its official MCP server on this computer.
4. **Founder experience**: whether the two climbing figures may be the founders or should stay anonymous. Proposed: anonymous.

## 10. Every page

### Home and services

#### `/`: The sketch becomes the city

Level A. Extends: city, desk, strings. No founders in this city.

| Element | Direction |
|---|---|
| Page identity | Every visitor; says what CodeNicely does and who it has done it for |
| Creative concept | A drawing on a desk becomes the working miniature city, in one unbroken move. The city already rises from its own street plan; today the hero and sketch chapters are separate from it |
| Environment | Drafting table, then the approved harbour city standing on the same sheet |
| Opening | Macro on the pencil line; the H1 is already set and readable |
| Camera | Starts 2 cm above the paper, cranes up until the drawing is the street plan, then joins the existing waterfront journey |
| Scroll | One camera timeline runs hero, sketch and city; the "Six ways" list is a calm unpinned chapter between moves |
| Typography | H1 kept as is; district names sit on the ground plane like survey lettering |
| Interaction | Choose a district to send the camera there; the strings and rattle headings stay |
| Lighting | Low dawn sun over the desk, full day in the streets, the existing moonrise at the end |
| Materials | Paper grain, pencil graphite, painted model wood, brushed metal |
| Particles | Eraser dust on the sheet, chimney haze over the city |
| Transitions | The paper's edge becomes the horizon; no cut between hero and city |
| Ending | The existing pull-back across the water, held behind the closing invitation |

#### `/digital-transformation`: The building that never closed

Level A. Extends: migration scene.

| Element | Direction |
|---|---|
| Page identity | SMBs and enterprises replacing old systems without stopping work |
| Creative concept | A cutaway office block is modernised floor by floor while people keep working in it |
| Environment | Six-storey section model, one floor per pillar |
| Opening | Street level: the old building, tired lights, the H1 beside it |
| Camera | Rises like a goods lift, stopping level with each floor |
| Scroll | Each floor converts as it reaches eye level: cabinets out, clean desks in; the lift never stops the page |
| Typography | Floor titles set large in the stairwell, one per level |
| Interaction | Tap a floor to compare it before and after |
| Lighting | Flat fluorescent green-grey turning to daylight, floor by floor |
| Materials | Linoleum, enamelled steel, then oak and glass |
| Particles | Paper dust shaken loose as cabinets leave |
| Transitions | The lift shaft carries you between sections |
| Ending | Roof level: the whole building lit, street still busy below |

#### `/offerings`: The line

Level A. Extends: assembly scene, cameo stack, process track.

| Element | Direction |
|---|---|
| Page identity | Buyers comparing services |
| Creative concept | You ride a production line; each station adds what that service adds |
| Environment | A long, calm factory hall with one belt and seven stations |
| Opening | An empty tray enters the belt as the headline settles |
| Camera | Fixed distance, tracking sideways at belt speed |
| Scroll | One horizontal pinned stretch on desktop; a plain vertical station list on phones |
| Typography | Station names on hanging signs; details stay in the page beside them |
| Interaction | Stop at a station to open its list and use case |
| Lighting | High factory windows, warm pools at each station |
| Materials | Painted machinery, rubber belt, machined aluminium |
| Particles | A few sparks at one station only |
| Transitions | The belt runs under the process and stack sections |
| Ending | The finished crate is stamped and leaves through the shutter |

#### `/ai-studio`: Murmuration

Level A. New. The pipeline scene becomes one formation.

| Element | Direction |
|---|---|
| Page identity | Teams evaluating AI work |
| Creative concept | Thousands of points move as noise until a drawn human line gives them a shape: "AI amplifies human brilliance" |
| Environment | Black open space, no floor, no horizon |
| Opening | Unordered drift; one ember stroke is drawn through it |
| Camera | Flies within the flow, turning with it |
| Scroll | Scroll sets how ordered the flock is; each service is a formation |
| Typography | The decode labels stay; big statements assemble with the flock's rhythm |
| Interaction | Drag to lead the flock; it settles when you let go |
| Lighting | Self-lit points on carbon; restrained bloom on ember only |
| Materials | Matte points, no glass, no neon |
| Particles | The points are the subject: about 20,000, simulated on the GPU |
| Transitions | Formations dissolve into the next heading's baseline |
| Ending | The flock becomes a single underline beneath the closing line |

#### `/our-products`: The showroom after hours

Level B. Extends: devices scene. Uses planar reflections.

| Element | Direction |
|---|---|
| Page identity | Buyers of SteelOS, RecruitNicely, PerformNicely and OutPilot |
| Creative concept | A dark showroom; each product's bay lights as you reach it |
| Environment | Polished floor, four plinths, long reflections |
| Opening | One work light on; four covered shapes |
| Camera | Walking pace, eye height, always left to right |
| Scroll | One bay per product; unpinned, the lights follow the scroll |
| Typography | Product names as wall lettering, spec sheets as printed plates |
| Interaction | Lift the cover to see the product on its device |
| Lighting | Spotlights on carbon; each product has its own accent from the palette |
| Materials | Terrazzo, dust cloth, anodised metal |
| Particles | None |
| Transitions | Light spills from one bay into the next |
| Ending | All four bays lit together, seen from the door |

### Work

#### `/case-studies`: Beneath the surface

Level A. New world; the stack diagram's data is reused.

| Element | Direction |
|---|---|
| Page identity | Prospects looking for proof |
| Creative concept | The page says "Every product, and the stack beneath it": products float on the surface, their stacks hang below |
| Environment | Open water, then clear depth, then the seabed |
| Opening | Four buoys on a calm sea, one per study |
| Camera | Sinks through the surface and keeps descending |
| Scroll | Depth equals scroll; each stack layer passes at reading height |
| Typography | Titles float level with the waterline, then go still under water |
| Interaction | Pull a tether to raise that study |
| Lighting | Grey daylight, then light rays, then ember lamps on the seabed |
| Materials | Water surface, rope, weathered buoy paint |
| Particles | Suspended silt, denser with depth; one school of instanced fish |
| Transitions | The waterline wipes the page from bone to carbon |
| Ending | On the seabed the tethers join into one foundation |

#### `/case-studies/gimbooks`: Opening time

Level B. Extends: shop scene.

| Element | Direction |
|---|---|
| Page identity | Fintech and small-business founders |
| Creative concept | A street of small shops opens; paper bills become entries in one book |
| Environment | One Indian market street, shopfronts instanced and individually dressed |
| Opening | Shutters down; first shutter lifts with the headline |
| Camera | Low dolly along the shopfronts |
| Scroll | A shutter lifts for each requirement |
| Typography | Hand-painted sign treatment for the client name only |
| Interaction | Tap a shop to follow its bill into the ledger |
| Lighting | Cool blue shade turning to warm sun along the street |
| Materials | Corrugated steel, chalk, stamped paper |
| Particles | Bills carried on the air, countable, never a cloud |
| Transitions | A bill leaves the frame and lands in the next section |
| Ending | Every shutter open |

#### `/case-studies/vahak`: One load, one lorry

Level A. Extends: loadboard scene.

| Element | Direction |
|---|---|
| Page identity | Marketplace and logistics founders |
| Creative concept | An empty lorry and a waiting load find each other across a dark country |
| Environment | National highway, tolls, dhabas, distant towns |
| Opening | Headlights approach out of black |
| Camera | Follows one truck, then rises to show the network |
| Scroll | Loads and trucks pair up as the solution section passes |
| Typography | Mileposts carry the section names |
| Interaction | Choose a load; a truck answers |
| Lighting | Headlights, sodium lamps, faint pre-dawn at the end |
| Materials | Painted lorry panels, wet tarmac |
| Particles | Road haze in the beams |
| Transitions | The white line runs through every section |
| Ending | From above, the matched routes look like a constellation of roads |

#### `/case-studies/healthpotli`: The right drawer

Level B. Extends: pharmacy scene.

| Element | Direction |
|---|---|
| Page identity | Health and commerce founders |
| Creative concept | Inside a pharmacy cabinet, one order finds its medicine and leaves for a small town |
| Environment | Wall of labelled drawers at macro scale |
| Opening | One drawer slides toward you with the headline inside |
| Camera | Precise macro slides, stop to stop |
| Scroll | A drawer opens for each part of the solution |
| Typography | Label-maker lettering on drawer fronts |
| Interaction | Open any drawer |
| Lighting | Clean white counter light with a patina tint |
| Materials | Lacquered wood, foil, card |
| Particles | None |
| Transitions | The parcel carries you from drawer to doorstep |
| Ending | A lit doorstep, parcel down |

#### `/case-studies/cashpo`: The last sheet of paper

Level B. Extends: paperless scene.

| Element | Direction |
|---|---|
| Page identity | Lenders |
| Creative concept | A thick loan file loses its pages until one signature remains |
| Environment | Empty studio, one stack of paper |
| Opening | The file lands with weight |
| Camera | Slow half-orbit, closing in |
| Scroll | Sheets peel off with each step that went digital |
| Typography | Context statement keeps its word-by-word reading |
| Interaction | Drag a sheet to see the step that replaced it |
| Lighting | Soft top light, bone on bone |
| Materials | Paper with real thickness and translucency |
| Particles | None; the sheets are the motion |
| Transitions | A falling sheet wipes to the next section |
| Ending | One line of ink, signed |

#### `/clients`: Backstage

Level B. New set; reuses the turntable and roll call.

| Element | Direction |
|---|---|
| Page identity | Prospects checking references |
| Creative concept | "The systems behind other people's businesses": you walk behind the scenery and see what holds it up |
| Environment | Theatre stage, flats, ropes and rigging |
| Opening | A finished stage set, seen from the seats |
| Camera | Forward through the curtain, then up to the fly loft |
| Scroll | Each client's scenery turns to show its working side |
| Typography | The roll call stays as type, large and still |
| Interaction | Turn a flat round |
| Lighting | Warm stage front, cool working light behind |
| Materials | Canvas, rope, raw timber |
| Particles | Dust in one follow-spot |
| Transitions | The curtain is the section change |
| Ending | An empty mark on the stage floor: "the next one on this page" |

### Company

#### `/why-codenicely`: One room, since 2017

Level B. Extends: studio scene, thread pattern, approved leaders cameo.

| Element | Direction |
|---|---|
| Page identity | Buyers judging the team |
| Creative concept | A camera that never moves watches one studio change from 2017 to now |
| Environment | The Raipur studio, stylised |
| Opening | A nearly empty room, two desks |
| Camera | Fixed frame: the only page with no camera travel |
| Scroll | Scroll is the calendar: furniture, light and people's things change |
| Typography | The timeline spine and outlined years stay |
| Interaction | Hold a year to compare it with today |
| Lighting | Daylight crossing the same floor again and again |
| Materials | Plaster, plywood, then oak |
| Particles | None |
| Transitions | The window's light patch leads into each section |
| Ending | The room as it is now, chairs pulled out |

#### `/founder-experience`: Roped together

Level A. New world, procedural terrain. Any founder figure needs your approval first.

| Element | Direction |
|---|---|
| Page identity | Founders |
| Creative concept | A climb where the rope never goes slack: supported, not carried |
| Environment | Snow ridge with five camps, one per Fx pillar |
| Opening | Base camp in shade, the summit far off |
| Camera | Follows the rope upward, looking back at each camp |
| Scroll | Height equals progress; the seven-week journey is the last ridge |
| Typography | Altitude marks carry the section names |
| Interaction | Pull the rope to look down at how far you have come |
| Lighting | Cold shade to full sun above the cloud |
| Materials | Snow, granite, woven rope |
| Particles | Wind-blown snow at the crest only |
| Transitions | Cloud layers part between sections |
| Ending | Two figures at the summit, one ember rope |

#### `/manifesto`: Cut in stone

Level C. Extends: plumb scene and its approved cameo.

| Element | Direction |
|---|---|
| Page identity | Anyone asking what CodeNicely believes |
| Creative concept | Beliefs are carved, so the only thing that moves is the light |
| Environment | One stone face |
| Opening | A blank slab; the first belief appears as the sun reaches it |
| Camera | A slow drift of a few centimetres |
| Scroll | The sun's angle is the scroll; words become legible by their shadows |
| Typography | The page is the typography: real text, lit as if carved |
| Interaction | The plumb line answers the pointer |
| Lighting | A single low sun crossing from left to right |
| Materials | Limestone, one patina inlay for the promise |
| Particles | None |
| Transitions | Shadow crosses the seam |
| Ending | The plumb line comes to rest dead straight |

#### `/global-impact`: The terminator line

Level B. Extends: earth scene.

| Element | Direction |
|---|---|
| Page identity | Partners and founders |
| Creative concept | Five markets, seen as dawn reaches each one |
| Environment | Earth from orbit |
| Opening | The night side, city lights only |
| Camera | One continuous orbit, once around |
| Scroll | Each market is named as daylight arrives |
| Typography | The 1,000s stay as published goals, not achievements |
| Interaction | Turn the globe |
| Lighting | Hard sun, deep shadow |
| Materials | Existing Earth maps |
| Particles | None |
| Transitions | The horizon curve becomes the next section's edge |
| Ending | Raipur, seen from above, at sunrise |

#### `/our-space`: Our Space

Level B. Approved work. Photographs never float in space.

| Element | Direction |
|---|---|
| Page identity | Candidates and visitors |
| Creative concept | The approved planet page stays the concept |
| Environment | Existing planet; photographs stay as photographs |
| Opening | Unchanged |
| Camera | Existing move, retimed to the new scroll system |
| Scroll | Unchanged order |
| Typography | Existing |
| Interaction | Existing |
| Lighting | Existing |
| Materials | Existing |
| Particles | Existing |
| Transitions | Only its arrival and exit are redesigned |
| Ending | Existing "Come and meet us" |

#### `/careers`: A bench with your name on it

Level B. Extends: careers cameo and workshop models.

| Element | Direction |
|---|---|
| Page identity | Candidates |
| Creative concept | A workshop before anyone arrives; each open role is a bench set up and waiting |
| Environment | Workshop interior, five benches for the five roles |
| Opening | A key turns; lights come on row by row |
| Camera | Gentle walking camera, the only one with human sway |
| Scroll | Benches light as roles are read |
| Typography | Role titles on bench plates; the page list stays the real one |
| Interaction | Sit at a bench to open the role |
| Lighting | Cold window light, then warm lamps |
| Materials | Worn timber, tools, enamel mugs |
| Particles | Sawdust in the first beam |
| Transitions | Lamp to lamp |
| Ending | One empty stool pulled out |

### For founders and businesses

#### `/startups`: First flight

Level A. New world. No rockets.

| Element | Direction |
|---|---|
| Page identity | Early founders |
| Creative concept | A folded idea becomes a glider in four steps, matching the 4-Step MVP Process |
| Environment | Workshop table, open hillside, sky |
| Opening | Hands-free folding of one sheet |
| Camera | Fixed to the wing once it flies |
| Scroll | Fold, test, mend, launch: one step each |
| Typography | Step names on the wing's underside as it banks |
| Interaction | Tilt the glider |
| Lighting | High sun, long hills, clear sky |
| Materials | Paper, balsa, linen tape |
| Particles | Grass seed at launch |
| Transitions | The hill drops away between sections |
| Ending | The glider passes over other gliders already up |

#### `/smb`: Both sides of the counter

Level B. Extends: owner figure scene.

| Element | Direction |
|---|---|
| Page identity | Owners of growing businesses |
| Creative concept | Customers see the front; the owner lives with the back. The camera shows both |
| Environment | One shop, front and back rooms |
| Opening | A tidy counter, a bell, then the chaos behind it |
| Camera | A single half-circle through the wall |
| Scroll | The back room clears as the counter speeds up |
| Typography | Notes on the wall become set type |
| Interaction | Swing between front and back |
| Lighting | Warm front, dim back, equal by the end |
| Materials | Tile, ledger paper, brass till |
| Particles | None |
| Transitions | The wall passes through frame |
| Ending | Owner locks up on time |

#### `/scaleups`: Changing parts at full speed

Level A. New machine. Existing pod figures kept.

| Element | Direction |
|---|---|
| Page identity | Funded companies with a live product |
| Creative concept | An engine is upgraded without stopping; each pod is a sub-assembly |
| Environment | A large, precise, procedurally built machine |
| Opening | The machine running, slightly wrong |
| Camera | Threads between moving parts, then pulls out |
| Scroll | Parts slide out, turn and slot back in time with the scroll |
| Typography | Set along shafts and rims, always horizontal when read |
| Interaction | Isolate one sub-assembly |
| Lighting | Dark hall, hard rims, ember on moving faces |
| Materials | Machined steel, oil film, brass |
| Particles | Fine oil mist in one light beam |
| Transitions | Gears wipe the frame |
| Ending | Steady rhythm, everything in time |

#### `/enterprises`: The city at night

Level A. New world; different scale and style from the home miniature.

| Element | Direction |
|---|---|
| Page identity | Enterprise buyers |
| Creative concept | A city of many departments whose systems finally speak to each other |
| Environment | A procedural city with several building families |
| Opening | A dark skyline with disconnected lights |
| Camera | Descends from altitude, banks between towers, ends at street level |
| Scroll | Each solution connects one district |
| Typography | Building-scale lettering used once; everything else in the page |
| Interaction | Select a tower to trace its connections |
| Lighting | Night, wet reflections, bloom on windows only |
| Materials | Glass, concrete, wet asphalt |
| Particles | Rain, stopping halfway |
| Transitions | Tower faces pass close and change the section |
| Ending | Street level: the lights change together |

#### `/non-tech-founders`: A way through the trees

Level A. New world. Whiteboard cameo moves to the results section.

| Element | Direction |
|---|---|
| Page identity | Founders without a technical background |
| Creative concept | Unknown ground feels different with someone who knows the way |
| Environment | Dense forest, a path, a clearing |
| Opening | Thick trees, no visible path, one ember lamp ahead |
| Camera | Eye height, winding, never faster than a walk |
| Scroll | Four turns in the path answer four worries, in plain words |
| Typography | Plain, large, short lines standing in the gaps between trees |
| Interaction | Hold the lamp: it lights where you point |
| Lighting | Shafts through canopy, brightening to a clearing |
| Materials | Bark, moss, leaf litter |
| Particles | Pollen in the shafts, a few falling leaves |
| Transitions | Trunks pass close and wipe the view |
| Ending | The clearing, the path visible behind you |

#### `/what-its-like`: Seven bends in the river

Level A. New world. Planning figures kept.

| Element | Direction |
|---|---|
| Page identity | Founders about to start |
| Creative concept | Seven weeks are seven bends; the day in a founder's life runs dawn to dusk |
| Environment | River valley with reeds, bridges and villages |
| Opening | Untying the boat |
| Camera | Floats at water level, the current sets the speed |
| Scroll | One bend per week; the week track stays as the map |
| Typography | Week names reflected once in the water, with the readable text in the page |
| Interaction | Trail a hand: ripples |
| Lighting | Dawn mist to evening gold |
| Materials | Water, reeds, varnished timber |
| Particles | Mist at dawn, insects at dusk |
| Transitions | Bridges pass overhead between sections |
| Ending | Lanterns from other boats: "You're never alone" |

#### `/founder-circle`: Seats by the fire

Level C. New small scene, shared trees with the forest.

| Element | Direction |
|---|---|
| Page identity | Founders joining a waitlist |
| Creative concept | Coming soon: a circle of empty seats around a small fire |
| Environment | Clearing at dusk, one frame |
| Opening | The fire catches |
| Camera | Fixed; only the firelight moves |
| Scroll | A short page kept short |
| Typography | One line, generously set |
| Interaction | Joining the list adds a light to the circle, on your screen only |
| Lighting | Firelight against blue dusk |
| Materials | Bark, ember, wool |
| Particles | Embers rising, few |
| Transitions | Smoke thins into the next section |
| Ending | One seat turned toward you |

### Industries

#### `/industries`: The survey flight

Level A. Extends: plinths. Page-to-page landing is a prototype item.

| Element | Direction |
|---|---|
| Page identity | US operations buyers |
| Creative concept | One landscape holds all four industries; you fly over and land at yours |
| Environment | A survey map that turns into terrain |
| Opening | A flat printed map, then the land rises from it |
| Camera | High and level, dropping toward each site |
| Scroll | Four sites on one flight path |
| Typography | Map lettering and place names |
| Interaction | Pick a site: its page opens from that view |
| Lighting | Noon sun, short shadows |
| Materials | Printed paper, then soil, steel roofs, roads |
| Particles | None |
| Transitions | The site you choose fills the frame and becomes its own page |
| Ending | The whole territory, four lit sites |

#### `/industries/metals-distribution`: From the crane

Level B. Extends: steel scene.

| Element | Direction |
|---|---|
| Page identity | US steel service centres |
| Creative concept | The crane operator sees every coil; the software gives sales the same view |
| Environment | Steel yard and coil racks |
| Opening | A coil lifted off the stack |
| Camera | Looks down from the gantry, moving in straight lines |
| Scroll | Each lift reveals the real cost of one lot |
| Typography | Stencilled lot numbers for headings only |
| Interaction | Lift a coil to see its cost build up |
| Lighting | Sodium bay lights, daylight at the doors |
| Materials | Mill scale, coil steel, painted hooks |
| Particles | None |
| Transitions | The hook crosses the frame |
| Ending | A quote slip pinned to the right coil |

#### `/industries/metal-fabrication`: Piece mark by piece mark

Level B. Extends: fabrication scene.

| Element | Direction |
|---|---|
| Page identity | US fabricators |
| Creative concept | One beam's journey from cut list to standing frame |
| Environment | Fabrication shop |
| Opening | A stencilled mark on raw steel |
| Camera | Locked to a single part as the shop moves round it |
| Scroll | Cut, drill, weld, raise: the frame assembles |
| Typography | Piece-mark stencil for step names |
| Interaction | Scrub the assembly by hand |
| Lighting | Welding arcs against dark steel |
| Materials | Raw and primed steel, chalk |
| Particles | Sparks at the weld, only during the weld |
| Transitions | A swinging beam changes the section |
| Ending | The finished frame at dawn |

#### `/industries/logistics-trucking`: Follow the pallet

Level B. Extends: logistics scene.

| Element | Direction |
|---|---|
| Page identity | US carriers and brokers |
| Creative concept | Everyone calls to ask where the load is; here you simply watch it |
| Environment | Distribution yard seen from directly above |
| Opening | A yard like a circuit drawing |
| Camera | Straight down, slowly tilting to the dock door |
| Scroll | One pallet stays centred as status changes around it |
| Typography | Dock numbers painted on the ground |
| Interaction | Ask any truck for its status |
| Lighting | Blue hour, dock lamps, wet ground |
| Materials | Wet concrete, tarpaulin, road paint |
| Particles | Rain, seen from above |
| Transitions | The dock door opens into the next section |
| Ending | Delivery signed, rain over |

#### `/industries/property-community-management`: A year on one street

Level B. Extends: property scene.

| Element | Direction |
|---|---|
| Page identity | US community managers |
| Creative concept | Requests come in every season; the street shows each one handled |
| Environment | A residential loop with instanced houses and trees |
| Opening | Spring morning, one porch light out |
| Camera | Circles the street once per year |
| Scroll | Season changes with each problem solved |
| Typography | Letterbox and notice-board lettering |
| Interaction | Knock on a door to see its request |
| Lighting | Four grades: spring, summer, autumn, winter |
| Materials | Clapboard, lawn, brick, snow |
| Particles | Petals, then leaves, then snow |
| Transitions | The season is the transition |
| Ending | The same porch, light fixed |

### Locations

#### `/ai-development-company-india`: After the rain

Level B. New small scene; shares rain with logistics.

| Element | Direction |
|---|---|
| Page identity | Founders and enterprises in India |
| Creative concept | Building in the same place, in the same weather: rain lifts over the city |
| Environment | Rooftops of an Indian city, stylised |
| Opening | Rain on a terrace |
| Camera | Rises from the terrace as the cloud lifts |
| Scroll | Rain eases as questions are answered |
| Typography | Large lead statement, then clear questions and answers |
| Interaction | Wipe the wet glass |
| Lighting | Grey monsoon to washed gold |
| Materials | Wet concrete, painted walls, brass |
| Particles | Rain, stopping |
| Transitions | Steam off the roofs |
| Ending | Clear evening over the rooftops |

#### `/ai-development-company-usa`: Handover at dusk

Level B. Extends: time bridge.

| Element | Direction |
|---|---|
| Page identity | US startups and enterprises |
| Creative concept | One desk hands over to the other: the time difference as a working day |
| Environment | Two rooms sharing one wall |
| Opening | A US office at sunset |
| Camera | Passes through the window into morning in Raipur |
| Scroll | The existing time bridge drives the light in both rooms |
| Typography | Two clocks, one line of type running across both |
| Interaction | Drag the hour |
| Lighting | Two suns, opposite sides |
| Materials | Oak, glass, blinds |
| Particles | None |
| Transitions | The window frame |
| Ending | Both rooms lit at once in the shared hours |

#### `/software-development-company-uk`: The reading room

Level C. New small still-led scene.

| Element | Direction |
|---|---|
| Page identity | UK and European companies |
| Creative concept | The longest questions and answers on the site, given a place made for reading |
| Environment | Quiet library, one lamp |
| Opening | A lamp is switched on over the desk |
| Camera | One short move along a shelf at the top, then still |
| Scroll | Mostly typographic: an open book layout with real notes |
| Typography | Book typography at its best; no kinetic effects on answers |
| Interaction | Mark a page |
| Lighting | Fog outside, one warm lamp |
| Materials | Cloth bindings, patina leather |
| Particles | A little dust in the lamplight |
| Transitions | Page turns |
| Ending | The book closes on a ribbon |

#### `/software-development-company-dubai`: Lines in the sand

Level B. New world, small in assets, shader-led.

| Element | Direction |
|---|---|
| Page identity | Companies in Dubai and the UAE |
| Creative concept | A plan drawn in sand rises into structure |
| Environment | Procedural dunes |
| Opening | Wind drawing a ripple across the dunes |
| Camera | Skims a metre above the sand |
| Scroll | The lines become a grid, then foundations |
| Typography | Long horizontal lines that follow the dune crest |
| Interaction | Draw in the sand |
| Lighting | Low gold sun, cool blue shade |
| Materials | Sand with sparkle, pale stone |
| Particles | Sand blown off the crests |
| Transitions | A dune crest passes and changes the section |
| Ending | The built outline against dusk |

### Useful pages

#### `/contact`: The door

Level B. Extends: door scene. The form never waits for it.

| Element | Direction |
|---|---|
| Page identity | People ready to talk |
| Creative concept | The door opens a little with each answered field |
| Environment | Existing door |
| Opening | Door ajar, light on the floor, the form ready to type in |
| Camera | A single step toward the door |
| Scroll | None that delays the form |
| Typography | Calm and plain |
| Interaction | The form is the interaction |
| Lighting | Warm light through the gap |
| Materials | Painted timber, brass |
| Particles | None |
| Transitions | Light reaches the "Ask first" section |
| Ending | Sent: the door is open |

#### `/faq`: The card index

Level C. 2D only, no WebGL.

| Element | Direction |
|---|---|
| Page identity | People with a quick question |
| Creative concept | A drawer of index cards; the answer is always one tap away |
| Environment | 2D: paper, type and one drawer drawing |
| Opening | Drawer slides open under the title |
| Camera | None |
| Scroll | Cards tab up as you pass |
| Typography | Index-card typography |
| Interaction | Open a card; the answer is there at once |
| Lighting | Flat paper tone |
| Materials | Card stock, drawn not modelled |
| Particles | None |
| Transitions | Card dividers |
| Ending | The last card is blank: ask yours |

#### `/podcast`: Shapes of a voice

Level C. New small shader scene.

| Element | Direction |
|---|---|
| Page identity | Future listeners |
| Creative concept | Coming soon: sound drawn as patterns in sand, as on a vibrating plate |
| Environment | One plate, fine sand |
| Opening | A flat plate, no pattern |
| Camera | Still, from above |
| Scroll | Each planned topic has its own pattern |
| Typography | Topic titles set along the pattern's axis |
| Interaction | Tap the plate to change the pattern; silent by default |
| Lighting | One hard side light |
| Materials | Black steel, white sand |
| Particles | The sand is the subject |
| Transitions | Pattern relaxes and re-forms |
| Ending | A pattern waiting for the first episode |

#### `/resources`: The seed drawers

Level C. New small procedural scene.

| Element | Direction |
|---|---|
| Page identity | Founders joining a waitlist |
| Creative concept | Coming soon: things planted, not yet up |
| Environment | Seed trays in a greenhouse |
| Opening | A labelled empty tray |
| Camera | Fixed |
| Scroll | Shoots rise with the scroll, procedurally grown |
| Typography | Plant-label lettering |
| Interaction | Water a tray |
| Lighting | Soft diffused daylight |
| Materials | Terracotta, soil, glass |
| Particles | None |
| Transitions | Leaf shadow |
| Ending | One shoot opens |

#### `/privacy`: What we keep, and where

Level C. 2D only, no WebGL.

| Element | Direction |
|---|---|
| Page identity | Anyone checking their data |
| Creative concept | A line drawing of a cabinet; the drawer for the section you are reading is marked |
| Environment | 2D line drawing in the margin |
| Opening | Title and date, straight away |
| Camera | None |
| Scroll | Only the margin drawing follows the reading |
| Typography | Best possible legal typography |
| Interaction | Contents list stays |
| Lighting | Flat |
| Materials | Ink on paper |
| Particles | None |
| Transitions | None |
| Ending | Contact details |

#### `/terms`: Signed

Level C. 2D only, no WebGL.

| Element | Direction |
|---|---|
| Page identity | Anyone checking terms |
| Creative concept | One ink line runs down the margin and becomes a signature stroke at the end |
| Environment | 2D line drawing in the margin |
| Opening | Title and date, straight away |
| Camera | None |
| Scroll | Only the margin line follows the reading |
| Typography | Best possible legal typography |
| Interaction | Contents list stays |
| Lighting | Flat |
| Materials | Ink on paper |
| Particles | None |
| Transitions | None |
| Ending | The line finishes as a flourish, not anyone's real signature |

