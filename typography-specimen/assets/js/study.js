(function () {
  "use strict";

  var P = window.PAIRINGS;
  var IDS = ["A", "B", "C", "D", "E", "F"];
  var root = document.documentElement;
  var VALID = /^[A-F]$/;

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }
  function names(id) { return P[id].display === P[id].body ? P[id].display + " (one family)" : P[id].display + " + " + P[id].body; }

  /* ---- Content: comparison notes (from the rendered specimens) ----------- */
  var COMPARE = {
    A: [
      "At optical size ~114, Fraunces becomes a high-contrast, old-style display face. It produces the most crafted headline of the six and is also the narrowest, so the hero keeps generous air.",
      "Instrument Sans is quiet and precise underneath, and DM Mono adds a third, technical voice. A warm serif set against engineering annotations is Editorial Engineering in its purest form. Without a rigorous system around it, though, the serif pulls the tone toward publishing.",
    ],
    B: [
      "The headline is <strong>identical to A</strong>. The difference is everywhere else: Satoshi’s rounder, geometric forms make the paragraph, buttons and navigation feel friendlier and more product-like.",
      "Satoshi and Fraunces come from different traditions, so they’re a looser pair than A. Satoshi is also one of the most widely used faces on recent startup sites, which weakens distinctiveness.",
    ],
    C: [
      "At 88% width, Instrument Sans gives a compact, sturdy display that <strong>sets the mobile hero in three lines</strong>, the best density in the study. One family for display and body makes this the most coherent system, and the closest in feel to good engineering documentation.",
      "The trade-off is personality. The type is well made but quiet, so the identity would depend on composition, imagery and 3D.",
    ],
    D: [
      "General Sans is wide and confident, and fills the hero measure with the most presence. Its friendliness leans toward startup rather than enterprise.",
      "It is the second-widest face, so the mobile hero runs to <strong>five lines</strong>. It has no tabular figures, which is a practical problem for metrics. The hierarchy within its single family is also weaker than the one C’s width axis gives.",
    ],
    E: [
      "Switzer is the most neutral and corporate: crisp neo-grotesk shapes, even texture, highly legible. It earns trust easily and works well with diagrams and interfaces.",
      "It is also the <strong>least distinctive</strong>. Set in Switzer, the site could belong to many companies. Like General Sans, it has no tabular figures.",
    ],
    F: [
      "Space Grotesk’s idiosyncratic g, y and a are its personality, and they read instantly as “tech”. It is the widest face (10.4em for the longest hero line), which gives a loose hero and <strong>five mobile lines</strong>.",
      "Its shared lineage with DM Mono blurs headline and annotation together. Its strong association with tech branding from about 2019 onward makes it the most likely of the six to date.",
    ],
  };

  /* ---- Content: evaluation (scores are judgement, explained) ------------- */
  var CRITERIA = [
    ["credibility", "Corporate credibility", "Right for a serious software engineering company?"],
    ["distinct", "Distinctiveness", "Recognisable without being trendy or generic?"],
    ["hero", "Hero potential", "Can it carry an expressive, type-led hero?"],
    ["editorial", "Editorial quality", "Sophisticated hierarchy and composition?"],
    ["technical", "Technical compatibility", "With architectural 3D, annotations, diagrams?"],
    ["product", "Product compatibility", "With real software screenshots and interfaces?"],
    ["readability", "Readability", "Comfortable for longer, practical text?"],
    ["responsive", "Responsive quality", "Keeps its character on mobile?"],
    ["longevity", "Longevity", "Relevant beyond a short-lived trend?"],
  ];
  var EVAL = {
    A: {
      credibility: [8, "Serif authority reads as established and considered, if slightly literary."],
      distinct: [8, "Rare among software studios, and continues the current site’s Fraunces voice."],
      hero: [9, "Optical-size contrast at display scale gives the most crafted, expressive headline."],
      editorial: [9, "Clear serif, sans and mono roles create natural hierarchy and rhythm."],
      technical: [7, "Contrasts well with diagrams; needs a disciplined system around 3D linework."],
      product: [7, "Serif headings frame interfaces well; the sans carries the UI-adjacent text."],
      readability: [8, "Instrument Sans body is comfortable at 17px; tabular figures available."],
      responsive: [8, "Four mobile lines; optical sizing makes the face sturdier at 44px."],
      longevity: [7, "Classic serif structure, but Fraunces is linked to the 2023–25 editorial trend."],
    },
    B: {
      credibility: [7, "Same authoritative display; Satoshi shifts the overall tone toward startup."],
      distinct: [7, "Distinctive display, but Satoshi is among the most common startup faces."],
      hero: [9, "Identical display to A: the same hero strength."],
      editorial: [8, "Geometric Satoshi with old-style Fraunces is a looser match than A."],
      technical: [7, "As A; Satoshi’s geometry suits labels and UI slightly better."],
      product: [8, "Satoshi’s geometric forms echo interface type well."],
      readability: [7, "Round, wide forms are pleasant but less comfortable in long passages."],
      responsive: [8, "Four mobile lines; behaves like A."],
      longevity: [6, "Satoshi’s ubiquity on 2021–25 product sites will date it."],
    },
    C: {
      credibility: [8, "Composed and serious; reads as a capable engineering organisation."],
      distinct: [6, "Well made but quiet; the identity would rely on art direction."],
      hero: [7, "The condensed width gives punch and density, but less drama than a serif."],
      editorial: [8, "The width axis creates hierarchy inside one family; very consistent."],
      technical: [9, "A neutral grotesk sits naturally beside diagrams, labels and 3D linework."],
      product: [9, "Harmonises with real interfaces without competing with them."],
      readability: [8, "Same comfortable body as A; tabular figures available."],
      responsive: [9, "Best mobile density: the hero sets in three lines at 390px."],
      longevity: [8, "Neutral rather than trend-bound; should age well."],
    },
    D: {
      credibility: [7, "Confident and friendly; leans startup more than enterprise."],
      distinct: [6, "A popular Fontshare face, familiar from many agency sites."],
      hero: [8, "Strong presence that fills the measure, but very wide."],
      editorial: [7, "Good weight range; little contrast between levels in one family."],
      technical: [7, "Works with diagrams; wide forms take more room in annotations."],
      product: [8, "Pairs well with modern product interfaces."],
      readability: [8, "Comfortable body, but no tabular figures for metrics."],
      responsive: [6, "The hero runs to five lines on mobile; a tall first screen."],
      longevity: [6, "Closely tied to the current startup aesthetic."],
    },
    E: {
      credibility: [9, "Swiss neo-grotesk neutrality: the most corporate and trustworthy."],
      distinct: [5, "Anonymous; it could belong to almost any company."],
      hero: [7, "Clean and solid at scale, but the least expressive."],
      editorial: [7, "Precise hierarchy, but it needs strong composition to avoid blandness."],
      technical: [8, "Neutral forms suit technical diagrams and annotations."],
      product: [8, "Unobtrusive beside interfaces."],
      readability: [8, "Crisp body text; no tabular figures."],
      responsive: [8, "Four mobile lines; keeps its character when small."],
      longevity: [8, "The neo-grotesk tradition is durable."],
    },
    F: {
      credibility: [6, "Reads more like a dev-tool or crypto startup than an enterprise partner."],
      distinct: [5, "Distinctive glyphs, but heavily used in tech branding since about 2019."],
      hero: [7, "Quirky g, y and a add character, but the face is wide and loose at scale."],
      editorial: [6, "Two voices sharing DM Mono’s quirks blur the hierarchy."],
      technical: [7, "On-theme with technical imagery, but competes with the mono annotations."],
      product: [7, "Fine with UI, but its quirks can clash with client interface type."],
      readability: [8, "The body is Instrument Sans, so long text reads as well as in A."],
      responsive: [6, "The widest face: five lines on mobile."],
      longevity: [5, "The most likely to date; strongly tied to one period of tech branding."],
    },
  };

  /* ---- Build: at a glance ------------------------------------------------- */
  var glanceList = document.querySelector("[data-glance-list]");
  IDS.forEach(function (id) {
    var li = el("li", { "class": "glance-row", "data-pairing": id, "data-row": id });
    var btn = el("button", { "class": "glance-row__btn", type: "button", "aria-label": "Load pairing " + id + ", " + names(id) + ", into the specimen" });
    btn.innerHTML =
      '<span class="glance-row__id">' + id + "</span>" +
      '<span class="glance-row__meta"><span class="glance-row__names">' + names(id) + '</span><span class="glance-row__intent">Intended: ' + P[id].intended + "</span></span>" +
      '<span class="glance-row__sample t-display">Engineering software that moves businesses forward.</span>' +
      '<svg class="icon glance-row__arrow" aria-hidden="true"><use href="#arrow-right"/></svg>';
    btn.addEventListener("click", function () {
      setPairing(id);
      document.getElementById("specimen").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    li.appendChild(btn);
    glanceList.appendChild(li);
  });

  var inkGrid = document.querySelector("[data-glance-ink]");
  IDS.forEach(function (id) {
    var cell = el("div", { "class": "ink-cell", "data-pairing": id });
    cell.innerHTML =
      '<p class="ink-cell__tag"><b>' + id + "</b> · " + names(id) + "</p>" +
      '<p class="ink-cell__title t-display">Built for the way businesses work.</p>' +
      '<p class="ink-cell__text t-body">Purpose-built software that simplifies operations, connects workflows and helps businesses work smarter.</p>';
    inkGrid.appendChild(cell);
  });

  /* ---- Build: switcher ---------------------------------------------------- */
  var switcher = document.querySelector("[data-switcher]");
  IDS.forEach(function (id) {
    var lab = el("label", { "class": "switcher__opt" });
    lab.innerHTML =
      '<input type="radio" name="pairing" value="' + id + '">' +
      "<span><b>" + id + '</b><span class="switcher__name">' + P[id].display + (P[id].display === P[id].body ? "" : " / " + P[id].body) + "</span></span>";
    lab.querySelector("input").addEventListener("change", function () { setPairing(id); });
    switcher.appendChild(lab);
  });

  /* ---- Build: mobile row -------------------------------------------------- */
  var mobileRow = document.querySelector("[data-mobile-row]");
  IDS.forEach(function (id) {
    var li = el("li", { "class": "mini" });
    li.innerHTML =
      '<p class="mini__cap"><span><b>' + id + "</b> " + P[id].display + '</span><span data-lines="' + id + '">—</span></p>' +
      '<div class="mini__frame"><iframe title="Mobile hero, pairing ' + id + '" src="specimen.html?p=' + id + "&embed=1&frame=mini-" + id + '" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>';
    mobileRow.appendChild(li);
  });

  /* ---- Build: comparison -------------------------------------------------- */
  var cmpList = document.querySelector("[data-compare-list]");
  IDS.forEach(function (id) {
    var li = el("li", { "class": "cmp", "data-pairing": id });
    li.innerHTML =
      '<p class="cmp__id">' + id + "</p>" +
      '<div><h3 class="cmp__title t-display">' + names(id) + '</h3><p class="t-label cmp__intent">Intended: ' + P[id].intended + " · Display " + P[id].displaySettings + "</p></div>" +
      '<div class="cmp__text t-body">' + COMPARE[id].map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div>";
    cmpList.appendChild(li);
  });

  /* ---- Build: evaluation table ------------------------------------------- */
  var table = document.querySelector("[data-eval-table]");
  var thead = el("thead");
  var hr = el("tr");
  hr.appendChild(el("th", { scope: "col" }, '<span class="eval-crit">Criterion</span>'));
  IDS.forEach(function (id) {
    hr.appendChild(el("th", { scope: "col" }, '<span class="eval-head__id">' + id + '</span><span class="eval-head__name">' + names(id) + "</span>"));
  });
  thead.appendChild(hr);
  table.appendChild(thead);
  var tbody = el("tbody");
  var totals = {};
  CRITERIA.forEach(function (c) {
    var tr = el("tr");
    tr.appendChild(el("th", { scope: "row" }, '<span class="eval-crit">' + c[1] + "<small>" + c[2] + "</small></span>"));
    IDS.forEach(function (id) {
      var s = EVAL[id][c[0]];
      totals[id] = (totals[id] || 0) + s[0];
      tr.appendChild(el("td", null,
        '<div class="eval-cell__score"><span>' + s[0] + '</span><span class="eval-cell__bar" aria-hidden="true"><i style="width:' + s[0] * 10 + '%"></i></span></div>' +
        '<p class="eval-cell__why t-body">' + s[1] + "</p>"));
    });
    tbody.appendChild(tr);
  });
  var tt = el("tr", { "class": "eval-total" });
  tt.appendChild(el("th", { scope: "row" }, '<span class="eval-crit">Total<small>Out of 90. Indicative only.</small></span>'));
  IDS.forEach(function (id) { tt.appendChild(el("td", null, '<div class="eval-cell__score"><span>' + totals[id] + "</span></div>")); });
  tbody.appendChild(tt);
  table.appendChild(tbody);

  /* ---- Pairing state ------------------------------------------------------ */
  var followFrames = Array.prototype.slice.call(document.querySelectorAll("[data-main-frame], [data-follow]"));
  function setPairing(id) {
    if (!VALID.test(id)) return;
    root.setAttribute("data-pairing", id);
    switcher.querySelectorAll("input").forEach(function (i) { i.checked = i.value === id; });
    document.querySelectorAll("[data-current-label]").forEach(function (n) { n.textContent = "Specimen " + id; });
    document.querySelectorAll(".glance-row").forEach(function (r) { r.classList.toggle("is-current", r.getAttribute("data-row") === id); });
    var open = document.querySelector("[data-open-full]");
    if (open) open.href = "specimen.html?p=" + id;
    followFrames.forEach(function (f) {
      try { f.contentWindow.postMessage({ type: "cn-pairing", id: id }, "*"); } catch (e) { /* frame not ready */ }
      // Keep src in step so a reload (or a frame that loads later) shows the same pairing.
      f.dataset.pairing = id;
    });
    var url = new URL(location.href);
    url.searchParams.set("p", id);
    history.replaceState(null, "", url);
  }
  followFrames.forEach(function (f) {
    f.addEventListener("load", function () {
      if (f.dataset.pairing) f.contentWindow.postMessage({ type: "cn-pairing", id: f.dataset.pairing }, "*");
    });
  });

  var initial = (new URLSearchParams(location.search).get("p") || "A").toUpperCase();
  setPairing(VALID.test(initial) ? initial : "A");

  /* ---- Messages from specimen frames (height, measured hero lines) ------- */
  var mainFrame = document.querySelector("[data-main-frame]");
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.type !== "cn-height") return;
    if (d.frame === "main" && mainFrame) mainFrame.style.height = Math.ceil(d.h) + "px";
    if (d.frame && d.frame.indexOf("mini-") === 0 && d.heroLines) {
      var out = document.querySelector('[data-lines="' + d.pairing + '"]');
      if (out) out.textContent = d.heroLines + " lines";
    }
  });

  /* ---- Scaled desktop viewport ------------------------------------------- */
  document.querySelectorAll("[data-scaler]").forEach(function (box) {
    var bw = +box.dataset.baseWidth, bh = +box.dataset.baseHeight;
    var frame = box.querySelector("iframe");
    function fit() {
      var s = box.clientWidth / bw;
      frame.style.transform = "scale(" + s + ")";
      box.style.height = Math.round(bh * s) + "px";
    }
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);
  });

  /* ---- Font status: verify every family actually loaded ------------------- */
  var FAMILIES = [
    ["Fraunces", "Display A, B"], ["Instrument Sans", "Display C · Body A, C, F"], ["Satoshi", "Body B"],
    ["General Sans", "Display + body D"], ["Switzer", "Display + body E"], ["Space Grotesk", "Display F"], ["DM Mono", "Mono, all"],
  ];
  var statusList = document.querySelector("[data-font-status]");
  var warn = document.querySelector("[data-font-warn]");
  var failed = [];
  Promise.all(FAMILIES.map(function (f) {
    var li = el("li", null, "<span>" + f[0] + ' <span style="opacity:.7">— ' + f[1] + "</span></span><span>checking…</span>");
    statusList.appendChild(li);
    return document.fonts.load('400 24px "' + f[0] + '"').then(function (faces) {
      var ok = faces.length > 0 && document.fonts.check('400 24px "' + f[0] + '"');
      li.lastChild.className = ok ? "font-status__ok" : "font-status__bad";
      li.lastChild.textContent = ok ? "Loaded · local file" : "Failed";
      if (!ok) failed.push(f[0]);
    }, function () {
      li.lastChild.className = "font-status__bad"; li.lastChild.textContent = "Failed"; failed.push(f[0]);
    });
  })).then(function () {
    if (failed.length) {
      warn.hidden = false;
      warn.textContent = "Not rendering correctly: " + failed.join(", ") + ". Specimens using these faces are falling back to a generic font and must not be judged. If you opened this file directly, serve the folder over HTTP instead (see README.md).";
    }
  });
})();
