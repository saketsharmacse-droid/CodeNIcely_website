/* Shared pairing metadata (classic script so the study opens from file:// too). */
window.PAIRINGS = {
  A: {
    display: "Fraunces", body: "Instrument Sans",
    intended: "Editorial, expressive",
    displaySettings: "wght 380 · opsz auto · SOFT 0 · WONK 0 · −2.2% tracking",
  },
  B: {
    display: "Fraunces", body: "Satoshi",
    intended: "Contemporary, polished",
    displaySettings: "wght 380 · opsz auto · SOFT 0 · WONK 0 · −2.2% tracking",
  },
  C: {
    display: "Instrument Sans", body: "Instrument Sans",
    intended: "Cohesive, restrained",
    displaySettings: "wght 500 · wdth 88 · −3.4% tracking",
  },
  D: {
    display: "General Sans", body: "General Sans",
    intended: "Modern, confident",
    displaySettings: "wght 500 · −3.6% tracking",
  },
  E: {
    display: "Switzer", body: "Switzer",
    intended: "Minimal, sophisticated",
    displaySettings: "wght 500 · −3.6% tracking",
  },
  F: {
    display: "Space Grotesk", body: "Instrument Sans",
    intended: "Technical, geometric",
    displaySettings: "wght 500 · −3.2% tracking",
  },
};

/* Facts from inspecting the actual font files with fontTools (not assumed). */
window.FONT_FACTS = {
  "Fraunces":        { tnum: false, axes: "opsz 9–144 · wght 100–900 · SOFT 0–100 · WONK 0–1", note: "Google latin subset keeps all four axes; tnum not present in this subset." },
  "Instrument Sans": { tnum: true,  axes: "wdth 75–100 · wght 400–700", note: "Width axis available — used at 88% for display in C." },
  "Satoshi":         { tnum: true,  axes: "wght 300–900", note: "Includes arrow glyphs (U+2192, U+2197); 4 stylistic sets." },
  "General Sans":    { tnum: false, axes: "wght 200–700", note: "No tabular figures (tnum) feature." },
  "Switzer":         { tnum: false, axes: "wght 100–900", note: "No tabular figures (tnum) feature." },
  "Space Grotesk":   { tnum: true,  axes: "wght 300–700", note: "Distinctive alternates; widely used in tech branding." },
  "DM Mono":         { tnum: true,  axes: "static 300 / 400 / 500", note: "Monospaced by design, so all figures are tabular." },
};
