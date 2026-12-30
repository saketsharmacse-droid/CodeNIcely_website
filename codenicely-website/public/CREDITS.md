# Credits: 3D models, environments, textures and media

This file covers every external asset that ships with the site's 3D scenes and the Our Space page. Photographs in `/public/world` are covered separately in [`/public/world/CREDITS.md`](world/CREDITS.md). That file also covers client logos, product captures and type.

Every file listed is downloaded once and served from this repository. Nothing is hotlinked.

## How the files were prepared

- **Models** were converted with gltf-transform: meshopt geometry compression, WebP textures at 1024 px or less, and node names kept.
- **HDRIs** were downsampled to 512 × 256, which is enough for lighting and reflections.
- **Textures** were re-encoded to WebP.

## 3D models: Poly Haven (CC0)

Poly Haven assets are released under **CC0 1.0**: public domain, with no attribution required. We credit the authors anyway. Source pages follow the pattern `https://polyhaven.com/a/<asset id>`.

| File (`/public/3d/models`) | Asset | Author(s) | Used in |
|---|---|---|---|
| `overhead_crane.glb` | Overhead Crane | Timothy3D | Metals distribution (steel yard) |
| `drill_press_01.glb` | Drill Press 01 | Viktor | Metal fabrication |
| `bench_vice_01.glb` | Bench Vice 01 | Yann Kervran, Antanas Kep | Metal fabrication |
| `metal_tool_chest.glb` | Metal Tool Chest | Yann Kervran, John Hutcheson | Metal fabrication |
| `portable_welding_cart.glb` | Portable Welding Cart | Georgii Gorbunov | Metal fabrication |
| `hanging_industrial_lamp.glb` | Hanging Industrial Lamp | Kuutti Siitonen | Metal fabrication |
| `rollershutter_door.glb` | Rollershutter Door | MP | Logistics (loading dock) |
| `hand_truck.glb` | Hand Truck | Mutanzom3D | Logistics |
| `wooden_crate_01.glb` | Wooden Crate 01 | James Ray Cock | Logistics |
| `cardboard_box_01.glb` | Cardboard Box 01 | Rahul Chaudhary | Logistics; GimBooks case study (shop counter) |
| `plastic_crate_01.glb` | Plastic Crate 01 | PierreB3D | Logistics; HealthPotli case study (pharmacy) |
| `potted_plant_04.glb` | Potted Plant 04 | James Ray Cock | Our Products (desk) |
| `office_notepads.glb` | Office Notepads | Ulan Cabanilla | Our Products (desk) |
| `stationery_supplies.glb` | Stationery Supplies | Mateusz Sadek | Our Products (desk); Offerings (drafting desk) |
| `vintage_wooden_drawer_01.glb` | Vintage Wooden Drawer 01 | James Ray Cock | Digital Transformation (card-index migration) |
| `television_02.glb` | Television 02 | Benny Weimer | Digital Transformation |
| `classic_laptop.glb` | Classic Laptop | Arrangemonk | Founder Experience (the first desk) |
| `desk_lamp_arm_01.glb` | Desk Lamp Arm 01 | Yann Kervran, Kuutti Siitonen | Founder Experience |
| `plastic_monobloc_chair_01.glb` | Plastic Monobloc Chair 01 | Kuutti Siitonen | Founder Experience |
| `binder_notebook.glb` | Binder Notebook | DaDrood | Founder Experience |
| `small_wooden_table_01.glb` | Small Wooden Table 01 | Ulan Cabanilla | Founder Experience |
| `rock_07.glb` | Rock 07 | Jenelle van Heerden | Manifesto (the block being carved; its colour map and vertex colours are not used, only its shape and relief) |
| `planter_box_01.glb` | Planter Box 01 | James Ray Cock | Contact (the open door) |

## Environment maps: Poly Haven (CC0)

| File (`/public/3d/env`) | HDRI | Author(s) | Used in |
|---|---|---|---|
| `industrial_workshop_foundry.hdr` | Industrial Workshop Foundry | Dimitrios Savva, Jarod Guest | Metals distribution |
| `machine_shop_02.hdr` | Machine Shop 02 | Sergej Majboroda | Metal fabrication |
| `empty_warehouse_01.hdr` | Empty Warehouse 01 | Sergej Majboroda | Logistics |
| `factory_yard.hdr` | Factory Yard | Sergej Majboroda | Property and community management |
| `brown_photostudio_02.hdr` | Brown Photostudio 02 | Sergej Majboroda | Our Products, office scenes |

## Surface textures

| File (`/public/3d/tex`) | Source | Licence |
|---|---|---|
| `../worlds/door/plaster*.webp` | Poly Haven, Painted Plaster Wall | CC0 1.0 |
| `../worlds/spark/wood*.webp`, `../worlds/door/wood*.webp` | Poly Haven, Wood Table Worn | CC0 1.0 |
| `oak-veneer.webp`, `oak-veneer-rough.webp` | Poly Haven "Oak Veneer 01" by Jenelle van Heerden (diffuse and roughness maps) | CC0 |

## Planet and sky textures: Solar System Scope (CC BY 4.0, attribution required)

These maps are by **Solar System Scope** (https://www.solarsystemscope.com/textures/), licensed under **Creative Commons Attribution 4.0 International** (https://creativecommons.org/licenses/by/4.0/). They are based on NASA imagery and elevation data. Changes made here: re-encoded to WebP, the cloud map converted to greyscale, and some maps downsized.

| File | Original |
|---|---|
| `earth-day.webp` | 2k Earth day map |
| `earth-night.webp` | 2k Earth night map |
| `earth-clouds.webp` | 2k Earth clouds |
| `/public/3d/worlds/observatory/day.webp`, `night.webp`, `clouds.webp` and their `-s` versions | The 8k Earth day, night and cloud maps, downsized to 4096, 2048 and 1024 pixels wide, the night map in greyscale. Shown on the Global Impact page, which carries the credit |
| `earth-ocean.webp` | A derivative: an ocean mask computed from the 2k day map (wherever blue exceeds red), used for sun glint |
| `jupiter.webp` | 2k Jupiter (light quality tier) |
| `jupiter-4k.webp` | "8k Jupiter" download (served by Solar System Scope at 4096×2048), re-encoded to WebP (full quality tier) |

The Our Space page ends with the required attribution for the Jupiter map, linking to Solar System Scope and to the licence. (Phase 7 removed the Moon, Mars, Neptune, Saturn, ring and Milky Way maps and the Poly Haven moon rocks along with the old Our Space gallery; none ship any more.) The Earth on the home page uses the same maps and is covered by this file.

## Procedural (made in code, no external files)

None of these use a third-party model or image. Any text in them is generic, such as "Vendor", "Total" or "Approved", and is not a client's data:

- the Our Products desk, monitor and laptop;
- the drafting paper, pencil and phone on Offerings;
- the server racks, raised floor and fibre tray on Digital Transformation and Enterprises;
- the AI Studio document pipeline (bench, rollers, scanning gate, documents and trays);
- the shop and pharmacy counters, shelves, ledger and medicine packs;
- the Our Space star field, Jupiter's drifting bands and turbulence (a shader over the Solar System Scope map), its atmosphere, and the still images of that scene (`/public/our-space/planet-still*.webp`, rendered from it);
- the home page's living city (buildings, roads, vehicles, people, trees, signals, birds): boxes and prisms with textures drawn in code;
- the About studio section, the Manifesto plinth and plumb line, the Clients turntable, the Contact door and room, the Vahak load board and the KarroFin phone, documents and coins. The KarroFin screen is a schematic, not KarroFin's product;
- the loader badge layers (`/public/brand/badge-ground.webp`, `badge-marks.webp`), cut from CodeNicely's own logo artwork by `scripts/badge-layers.py`.

The footer's particle signature was removed in Phase 6; "WE CODE NICELY." is now set in type.

The screens on the Our Products desk show the public first-screen captures in `/public/products`, which are credited in `world/CREDITS.md`.

## Founder figures (built locally from CodeNicely's own media)

`/public/3d/models/founder-meghal.glb` and `founder-ujjwal.glb` are stylised caricatures of CodeNicely's two founders. No founder photograph was sent to any external service; everything below ran on this machine.

- **Source:** photographs and reel frames of the founders supplied by the site owner from `media/` (copied, never changed; reference frames are listed in `references/founders/README.md`).
- **Face shape:** fitted with the MediaPipe Face Landmarker (`@mediapipe/tasks-vision`, Apache-2.0), run offline in a local browser, to Google's canonical face mesh (468 points, Apache-2.0). Then subdivided, displaced and mouth-closed in `references/founders/pipeline/build.js`.
- **Skin, brows, beard and eyes:** painted from those photographs by `references/founders/pipeline/paint.py` (OpenCV, Apache-2.0). Includes colour, normal and height maps, with no sharpening filter. The irises, hair, bodies and clothes are modelled in code.
- **Pages:** they appear on Founder Experience (the desk), Our Space ("Come and meet us"), Services (the stack rack), Careers (open roles), Why CodeNicely (leadership), Manifesto (the promise), For Non-Tech Founders (the whiteboard) and Contact (the door).
- **Props:** the props around them in those scenes are the Poly Haven models listed above (table, chair, laptop, plant, notepads, planter, CC0) or are modelled in code (steps and striped wall, rack and modules, whiteboard and its drawing, task board, plinth).

`/public/3d/stills/cameo-*.webp` are stills of these scenes' settled frames, rendered from the site itself. They are shown on devices that get no 3D.

**Consent:** Meghal Agrawal and Ujjwal Agrawal signed a consent and authorisation on 24 December 2026, countersigned for CodeNicely by its lead developer. It covers using their photographs and video frames as references, recognisable stylised 3D caricatures with respectful animation, and display on the official website and its directly associated previews. It excludes unrelated endorsements, advertising and third-party licensing. Uploading identifiable photographs or video frames to external AI modelling services or third-party platforms needs separate explicit approval, and none were uploaded: every step above ran locally. Meghal does not wear spectacles, so no version of his figure has them.

## The Moon over the home page city: NASA

- **Files:** `/public/3d/tex/moon-color-2k.webp` (2048 × 1024 colour) and `/public/3d/tex/moon-normal-2k.webp` (2048 × 1024 normal map).
- **Source:** NASA Scientific Visualization Studio, *CGI Moon Kit* (SVS 4720, Ernie Wright). The colour map is LRO LROC WAC mosaic imagery (`lroc_color_poles_4k.tif`); the normal map was derived locally from the LRO LOLA elevation map in the same kit (`ldem_16_uint.tif`), with relief exaggerated three times.
- **Licence:** NASA imagery is public domain (not copyrighted in the United States); NASA asks for credit, given here: *NASA's Scientific Visualization Studio*.
- **Changes:** resized from 4K and re-encoded as WebP; the normal map computed from elevation. The 4K sources are not shipped.
- **Everything else in the city** (buildings, facade textures, water ripples, vehicles, people, the sky) is drawn in code.

## Our Space photographs and videos: CodeNicely

Every photograph and video in `/public/our-space` and `/public/media` was supplied by CodeNicely from its own media folder. They show CodeNicely's own team and offices, and they are used with CodeNicely's permission as the site owner. The table maps each web file to its original. Each was only resized and re-encoded: photos to WebP at full and `-sm` sizes, and videos to MP4 with WebP posters. Nothing was retouched or composited.

| Web file(s) | Original |
|---|---|
| `team-amphitheatre*.webp` | Image-48146 |
| `workshop-steps*.webp`, `workshop-papers*.webp` | Image-98922, Image-99062 |
| `earlier-office-team*.webp`, `earlier-office-floor*.webp` | Image-1748, Image-88409 |
| `reel-code-runs`, `reel-meeting`, `reel-problems`, `reel-sales-promise` (`.mp4` and posters) | Office reels Video-2628, Video-83150, Video-79726 and Video-80407 |
| `yoga.mp4`, `yoga-poster.webp` | Video-84477 |
| `/public/media/team-five-years.webp`, `team-moment.mp4`, `founders-message.mp4` | `media/cn.webp`, `media/linkedin-video (1).mp4` and `media/linkedin-video.mp4` (full mapping in `PROJECT_NOTES.md`) |
| `/public/media/founder-reel-tie-raipur.mp4` and poster | Video-20520 (64 s), copied unchanged. A reel produced by **TiE Raipur**, whose mark appears in the picture; credited "Video: TiE Raipur" beside it on /why-codenicely. Poster: frame at 25.8 s. |
| `/public/media/founder-reel-businessgarh.mp4` and poster | Video-96533 (75 s), copied unchanged. A reel produced by **BusinessGarh**, whose mark appears in the picture; credited "Video: BusinessGarh" beside it on /founder-experience. Poster: frame at 15 s. |

The two founder reels (Video-20520 and Video-96533) were added on 24 Dec 2026 at the site owner's direction, as reels in which the founder talks about the company. Each reel's own on-screen title names the speaker as Meghal Agrawal, Founder & CEO. Because a third party produced each one, **confirm with TiE Raipur and BusinessGarh that the reels may be republished** before launch.

Deliberately **not** used:

- Image-21077, Image-39653 and Image-64839, until CodeNicely confirms what they show;
- Video-56824, a copyrighted film clip.

## Cinematic worlds: Poly Haven scans (CC0)

The three pilot worlds (`/public/3d/worlds`) combine models and surfaces made for this site in Blender (scripts in `tools/worlds`) with scans from [Poly Haven](https://polyhaven.com), all under [CC0](https://polyhaven.com/license). Each scan was simplified, re-coloured or re-arranged, and its textures were resized and re-encoded as WebP. No scan is hotlinked.

| World | Models | Textures |
|---|---|---|
| Forest (`/non-tech-founders`) | fir_tree_01, fir_sapling_medium, fern_02, rock_moss_set_01, dead_tree_trunk_02, tree_stump_01 | forest_leaves_02, forrest_ground_01, forest_ground_04, bark_brown_02 |
| Dive (`/case-studies`) | ocean_buoy, coast_rocks_01, coast_rocks_05, namaqualand_boulders_01 | dark_rock_02, coral_mud_01, concrete_floor_worn_001 |
| Fabrication (`/industries/metal-fabrication`) | flood_lights, propane_tank, metal_toolbox, steel_frame_shelves_01, ladder_sectioned_01, utility_box_01 | concrete_floor_worn_001, corrugated_iron_02, rust_coarse_01, green_metal_rust |

Made for this site: the terrain, trail boards, posts and lanterns; the reef's form, kelp, sponges, fans, fish, lamps and foundation block; the whole fabrication shop, its machines, the welder (a figure with a mask, not a likeness of anyone) and the steel frame.

## Big Shoulders Stencil: SIL Open Font License 1.1

`src/fonts/BigShouldersStencil-Variable-latin.woff2`, by the Big Shoulders Project Authors, from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/bigshouldersstencil). Cut down to Latin characters and weights 600 to 900. Same project and licence as Big Shoulders (`src/fonts/BigShoulders-OFL.txt`). Used only on the metal fabrication page.

## Brand

- The logo badge (`/public/brand`) is CodeNicely's own artwork, taken from the official site.
- The loader traces its circle, C, N and rule over the unchanged artwork; the badge itself is never redrawn or distorted.
