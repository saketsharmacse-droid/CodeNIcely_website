# CodeNicely redesign: interaction and reference research

Research only. Nothing in this folder is production code, and nothing here changes `vite-project/`, `CLAUDE.md`, the design system or the three personal repositories. No final decisions on typography, colour or direction are made here. Everything below waits for approval.

## Read in this order

| # | File | Covers |
|---|---|---|
| 1 | [01-personal-repositories.md](01-personal-repositories.md) | The three repos, each analysed from source: structure, dependencies, animation code, assets, responsive behaviour, performance |
| 2 | [02-cuberto-string-effect.md](02-cuberto-string-effect.md) | Technical report on the string effect, with three possible evolutions for CodeNicely and a verdict on fit |
| 3 | [03-spylt-storytelling.md](03-spylt-storytelling.md) | Spylt's narrative, text and video breakdown, translated to a software company |
| 4 | [04-portfolio-storyline-narrative.md](04-portfolio-storyline-narrative.md) | Portfolio Storyline's chapters, camera, type, transitions, and what could carry into the homepage and case studies |
| 5 | [05-interaction-catalogue.md](05-interaction-catalogue.md) | Every interaction from the three repos in one table (trigger, implementation, source, purpose, reuse, complexity, performance, mobile, improvements) |
| 6 | [06-reference-websites.md](06-reference-websites.md) | The eight reference sites, inspected in a browser on desktop and mobile |
| 7 | [07-matrix-and-effects-catalogue.md](07-matrix-and-effects-catalogue.md) | Comparative matrix with reasoning; effects catalogue for Three.js/WebGL, shaders, type, pointer and scroll |
| 8 | [08-synthesis.md](08-synthesis.md) | Three CodeNicely interaction concepts, three creative-direction combinations, a shortlist, feasibility/accessibility/performance notes, and questions for you |

## Labels used throughout

- **[Inspected]**: I saw it in source code, measured it in a running browser, or both. File and line references are given where they exist.
- **[Inferred]**: my reading of evidence I could not confirm directly, for example how a minified third-party site probably builds an effect.
- **[Proposed]**: a suggestion for CodeNicely. Not approved, not built.

## How the evidence was gathered

- **Repositories.** All three were shallow-cloned into a temporary scratch folder outside this project. Spylt and Portfolio Storyline had `npm ci` run *inside those clones only*. They were then run locally: Vite on port 5181, Astro dev on 4331, and Cuberto through a static server on 5190. Production builds went to scratch output folders to measure bundle size. The clones are still clean (`git status` shows no changes), and all servers have been stopped.
- **Browser capture.** I used your installed Microsoft Edge, driven by Playwright from a scratch Python environment. It ran headless with the real GPU (ANGLE, AMD Radeon 840M, D3D11), so WebGL renders as it would for a real visitor.
  - Desktop: 1440×900, scrolled with real wheel input so Lenis, ScrollSmoother and Locomotive respond.
  - Mobile: 390×844 at 2× with touch and mobile emulation.
- **Pointer probes.** Hovers, sweeps and one drag. The only clicks on third-party sites were the Brunello Cucinelli "Find the perfect gift" button and cookie **Reject/Decline**. No forms were submitted and no cookies were accepted.
- **Public scripts.** Where a site ships small readable scripts (Meridian, Pre-Stealth), I read them to confirm the technique. Nothing was copied into this project.
- **Video.** I cannot watch video. Where a site or repo uses video, I describe the container, trigger and loading, never what the footage "feels like".

## Evidence

- `evidence/repos/`: scroll-sequence contact sheets (frames numbered in scroll order), desktop and mobile, for each repo. Also `sheet-cuberto-string-probe.png` and `cuberto-string-probe.json` (measured path data), and per-run JSON logs (console warnings, resources, landmarks, video elements).
- `evidence/references/`: for each of the eight sites, a desktop sheet (`sheet-<site>-d.png`), a mobile sheet (`-m`), deeper scroll probes (`probe-<site>.png`), pointer sweeps (`sheet-sweeps-*.png`) and JSON logs with the tech fingerprint (libraries, canvases, fonts, script hosts).

Screenshots of third-party sites are here for internal reference only. Don't publish them.

## Reachability

All eight reference URLs loaded (HTTP 200). One surprise: **the URL given for "God Elements" (`d3m0q7z5oju837.cloudfront.net`) serves Brunello Cucinelli's "Gift Guide – A Journey of Wonder"**, and nothing on the page says "God Elements". If you meant a different site, send that link.
