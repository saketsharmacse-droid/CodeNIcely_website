# Typography specimen study: Editorial Engineering

An isolated visual-research artefact for the CodeNicely website redesign.
It is **not** part of the website project and changes nothing in `../vite-project/`.

## Open it

Either option works. Fonts were verified loading in both cases (Edge, Windows).

- **Double-click `index.html`**, or
- serve the folder (recommended for consistent behaviour across browsers):

  ```
  py -m http.server 4173 --bind 127.0.0.1 --directory "C:\Users\saket\Desktop\CodeNicely\typography-specimen"
  ```

  then open <http://127.0.0.1:4173/>.

`specimen.html?p=A` … `?p=F` opens a single specimen full size.

## What is here

| Path | Purpose |
|---|---|
| `index.html` | The study: method, at-a-glance comparison, live specimen with switcher, responsive frames, comparison, evaluation, licensing, assessment |
| `specimen.html` | The one composition shared by all six pairings (hero, corporate, product, technical, editorial) |
| `assets/css/tokens.css` | Provisional palette, type scale and the six pairing definitions |
| `assets/css/fonts.css` | Local `@font-face` declarations |
| `assets/js/` | Pairing data, switching, live measurements, font-load verification |
| `fonts/` | Unmodified font files plus each family's licence |

No dependencies, no build step, no network requests at runtime.

## Fonts and sources

| Family | Source | File | Licence |
|---|---|---|---|
| Fraunces | Google Fonts | `fonts/fraunces/Fraunces-Variable-latin.woff2` | SIL OFL 1.1 |
| Instrument Sans | Google Fonts | `fonts/instrument-sans/InstrumentSans-Variable-latin.woff2` | SIL OFL 1.1 |
| Space Grotesk | Google Fonts | `fonts/space-grotesk/SpaceGrotesk-Variable-latin.woff2` | SIL OFL 1.1 |
| DM Mono | Google Fonts | `fonts/dm-mono/DMMono-{300,400,500}-latin.woff2` | SIL OFL 1.1 |
| Satoshi | Fontshare (ITF) | `fonts/satoshi/Satoshi-Variable.woff2` | ITF FFL 2.0 |
| General Sans | Fontshare (ITF) | `fonts/general-sans/GeneralSans-Variable.woff2` | ITF FFL 2.0 |
| Switzer | Fontshare (ITF) | `fonts/switzer/Switzer-Variable.woff2` | ITF FFL 2.0 |

The Google files are Google's latin subsets, as served by the Google Fonts CSS API.
The Fontshare files are the official `WEB/fonts/*-Variable.woff2` files from each family's download package, unmodified.

## Licence warning: do not share this folder outside your organisation

The ITF Free Font License 2.0 (`fonts/*/FFL.txt`, section 02) forbids redistributing
Satoshi, General Sans and Switzer, including giving them to external designers,
agencies or contractors. If this study needs to go to anyone outside your organisation,
send screenshots or remove the three Fontshare folders first. If CodeNicely adopts one
of these faces, CodeNicely should download its own copy from fontshare.com.
