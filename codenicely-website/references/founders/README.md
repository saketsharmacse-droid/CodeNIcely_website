# Founder reference frames

Working references for the founder caricatures (Phase 7). **Not shipped**: this
folder is outside `public/` and nothing here is served. The originals in
`../../../media/` were only read, never modified.

Names come only from on-screen captions in the source material, never from
comparing faces.

## meghal/ (Meghal Agrawal, Founder & CEO)

| Files | Source | Caption that names him |
|---|---|---|
| `tie-*.jpg` (12) | `media/Video-20520.mp4` (TiE reel), black polo, no glasses | lower third "Meghal Agrawal, Founder and CEO of CodeNicely" |
| `businessgarh-*.jpg` (13) | `media/Video-96533.mp4` (BusinessGarh interview), white check shirt, glasses | lower third "MEGHAL AGRAWAL FOUNDER & CEO CODE NICELY" |

The number in each name is the time in the video (seconds); `front` / `turnL`
/ `turnR` is a rough head-turn cue from the detector's eye and nose points.

## ujjwal/ (Ujjwal Agrawal, Co-founder & CTO)

| File | Source | Caption that names him |
|---|---|---|
| `linkedin-birthday-post-face.jpg` | crop of `media/WhatsApp Image 2026-12-24 at 10.44.47.jpeg` (CodeNicely LinkedIn birthday post) | "Ujjwal Agrawal, Co-founder & CTO at CodeNicely and Gimbooks" |
| `mauve-india-post-face.jpg` | crop of `media/WhatsApp Image 2026-12-24 at 10.20.37.jpeg` (MAUVE India Instagram post) | caption "…the story of Ujjwal…" |

## unassigned/

Material showing the founders without a caption that says who is who. It is
**not used** until the owner confirms:

- `media/linkedin-video.mp4`: both founders seated at a table, white shirts
  (solo close-ups of the left person ~47–72 s and ~166–184 s, of the right
  person ~81–98 s).
- `media/WhatsApp Image 2026-12-24 at 10.20.36.jpeg`: #Hiring post portrait.
- `media/WhatsApp Image 2026-12-24 at 10.44.48.jpeg`: Moonshot hackathon, two
  people standing.

## How they were made

`extract.py` (kept with the Phase 7 working notes): samples each video every
0.25 s in the captioned stretches, keeps frames with exactly one face (OpenCV
YuNet detector, run locally), ranks them by sharpness and face size, keeps the
best frames at least 1.2 s apart, and crops the head and shoulders. Faces in
the videos are 120–190 px wide, so they carry proportions, hair, beard and
glasses well but not fine skin detail.

## The caricature figures (`public/3d/models/founder-*.glb`)

Built entirely on this machine; no photograph was sent to any service. The
scripts are in `pipeline/` (run order below); they expect the working layout
they were written in (a local static server, Playwright with Edge).

1. `extract.py`: the frames above.
2. `runlm.py` + `lm.html`: MediaPipe Face Landmarker (tasks-vision 1.5.0,
   Apache-2.0, run in the browser locally): 478 landmarks per frame.
3. `shape.py`: each frame aligned to MediaPipe's canonical face by a
   similarity transform (removing head pose and scale), then the median per
   person (25 frames for Meghal, 2 for Ujjwal).
4. `bake.py`: a face texture in the canonical mesh's UV layout, blended from
   several frames, each weighted per pixel by how squarely it sees that part
   of the face (Meghal: four TiE frames without glasses; Ujjwal: both posts).
5. `build.js` (in `fig.html`): the face mesh is the canonical face plus 1.25×
   the person's deviation from it (the caricature); the eye regions are cut
   out for eyeballs that move and lids that blink; the beard (Meghal) is given
   volume where the texture is dark below the nose; the skull is lofted back
   from the face outline; the hair is a scalp layer fading into the skin at the
   hairline plus locks that follow the person's combing; the body is a jointed
   figure in clothing seen in the captioned material (Meghal: black polo with
   white tipping, TiE reel; Ujjwal: light-blue blazer over a black shirt with a
   gold pocket square, MAUVE post). `export.py` writes the GLBs.

`likeness-check.jpg` sets the renders beside the references.

### Version 2: sharper faces (24 Dec 2026)

Version 1's softness had several causes:

- a face of 870 triangles;
- a 1024 px texture baked from 120–190 px video faces, with no surface detail;
- painted "sticker" eyes;
- chunky hair;
- sphere ears;
- cameras far from the face.

Version 2 fixes each cause at its source. It does not sharpen the image:

- **`paint.py WHO`:** 2048 px maps.
  - Colour: the old bake upscaled with an edge-preserving (bilateral) filter. On top of that it paints brows and beard strands, lip edges, the eyelid crease and lash line, nostrils, the nasolabial folds and a closed mouth, each inside landmark-measured outlines.
  - Height: from the same marks.
  - Normal: from the height, with fine pore detail in the normal only.
- **`build.js`:** Loop subdivision (two levels) and height displacement.
  - The lips are closed by moving vertices, not by adding faces.
  - Eyes: a textured iris, cornea and lash rim.
  - Hair: a sculpted combed shell with a strand map.
  - Ears: a tube helix.
- **`fig.html`:** the preview. `?v=1` shows version 1; `mode=close` gives close-ups.
- **`figshot2.py`:** renders it.

Version 1 is kept as `build-v1.js` and `fig-v1.html`. The GLBs are about 1.6 MB each.

The figures recur across the site as one-scene cameos (`src/components/three/stage/cameos.ts`, plus `desk.ts` and `door.ts`). Each cameo gives one founder, or both, a role tied to its section. Pages are listed in `/public/CREDITS.md`.

**Limitations, honestly:** the faces in the videos are 120–190 px wide and
there are only two photographs of Ujjwal, both turned (−12° and +16°). The
result is a stylised likeness: beard, hair shape, smile and proportions come
through; fine detail does not, and the face texture is soft. Hair, ears,
eyes, the back of the head and the body are modelled, not measured. A
sculptor working from these references, or more photographs (front, both
profiles, good light), would give a closer result. Meghal does not wear spectacles (confirmed by the owner,
24 Dec 2026, with the founders' signed consent): no version of his figure has
them, whatever some interview frames show.
