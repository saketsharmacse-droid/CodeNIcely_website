# Drawn Wire: direction study

A standalone study for the creative reset. Nothing in `codenicely-website/` is changed by it.

## Open it

The fonts need a local server, not `file://`:

```
cd direction-study
python -m http.server 8765
```

Then open http://127.0.0.1:8765/

## What's inside

| Section | What it shows |
|---|---|
| 01 Hero | The official H1 on four live wires. Drag the pointer across a wire to pluck it; on touch, tap a wire or scroll. |
| 02–04 | The idea, a diagnosis of why the current site reads as generic, and the research evidence. |
| 05 Loader | The wire drawn by real (here simulated) loading. Switch the network speed and replay. |
| 06 Typography | Three type systems (A Mill · B Cast · C Machined), switchable from the top bar, plus five text effects. |
| E4 Scenery | Giant words moving behind the scroll. |
| 07 Homepage story | Nine beats, each with a composed frame and notes on scroll, wire, 3D, mobile and content. |
| 08 Clients | The 22 published client logos as tags on two wires (four on mobile). |
| 09–10 | Assets sourced and needed, and the decisions needed from you. |

## Files

- `study.js`: one string engine (a wave equation per wire) drives the hero, the loader and the tags. It also holds the effects, the storyboard and the optional Karplus–Strong sound, which is off by default.
- `assets/CREDITS.md`: the source, photographer and licence for every external photograph.
- `assets/logos/`: client marks exactly as published on codenicelystudio.com.
- `assets/own/`: CodeNicely's own published images, plus SteelOS screenshots from thesteelos.com.
- `fonts/`: Big Shoulders (OFL), Fraunces (OFL), Switzer, Zodiak and Panchang (Fontshare FFL), and DM Mono (OFL), each with its licence.
- `assets/research/`: frames from the research reports, for reference only.

The loader's progress here is simulated. On the site it comes from the existing readiness system (Phase 3): real fonts, images and the scene compile.
