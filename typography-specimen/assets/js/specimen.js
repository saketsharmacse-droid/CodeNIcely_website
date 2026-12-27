(function () {
  "use strict";

  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var frameId = params.get("frame");
  var VALID = /^[A-F]$/;

  if (params.get("embed") === "1") root.classList.add("is-embedded");

  /* ---- Pairing ----------------------------------------------------------- */
  function setPairing(id) {
    if (!VALID.test(id)) return;
    root.setAttribute("data-pairing", id);
    var p = window.PAIRINGS[id];
    document.querySelectorAll("[data-pairing-id]").forEach(function (el) { el.textContent = id; });
    document.querySelectorAll("[data-pairing-name]").forEach(function (el) {
      el.textContent = p.display === p.body ? p.display : p.display + " + " + p.body;
    });
    document.title = "Specimen " + id + " · " + p.display + " / " + p.body;
    // Re-measure once the newly referenced faces are actually available.
    document.fonts.ready.then(function () { requestAnimationFrame(measureAll); });
  }

  var initial = (params.get("p") || "A").toUpperCase();
  setPairing(VALID.test(initial) ? initial : "A");

  window.addEventListener("message", function (e) {
    var d = e.data;
    if (d && d.type === "cn-pairing") setPairing(d.id);
  });

  /* ---- Live measurements (honest specs, read from the rendered page) ------ */
  function familyOf(cs) {
    return cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
  }
  function pct(n) {
    var v = Math.round(n * 1000) / 10;
    return (v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "%";
  }
  function spec(el, opts) {
    var cs = getComputedStyle(el);
    var fs = parseFloat(cs.fontSize);
    var lh = cs.lineHeight === "normal" ? NaN : parseFloat(cs.lineHeight) / fs;
    var ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) / fs;
    var parts = [
      familyOf(cs) + " " + Math.round(parseFloat(cs.fontWeight)),
      Math.round(fs) + "px / " + (isNaN(lh) ? "normal" : lh.toFixed(2)) + " / " + pct(ls),
    ];
    var extra = [];
    if (cs.fontStretch && cs.fontStretch !== "100%" && cs.fontStretch !== "normal") extra.push("wdth " + parseFloat(cs.fontStretch));
    if (familyOf(cs) === "Fraunces") extra.push("opsz " + Math.min(144, Math.max(9, Math.round(fs))) + " (auto)");
    if (extra.length) parts.push(extra.join(" · "));
    return opts && opts.inline ? parts.join(" · ") : parts.join("\n");
  }

  function measureAll() {
    document.querySelectorAll("[data-spec-for]").forEach(function (out) {
      var target = document.querySelector(out.getAttribute("data-spec-for"));
      if (target) out.textContent = "Display — " + spec(target, { inline: true });
    });
    document.querySelectorAll("[data-measure]").forEach(function (cell) {
      var row = cell.closest('[role="row"]');
      var sample = row && row.querySelector(".spec-sample");
      if (sample) cell.textContent = spec(sample);
    });
    var note = document.querySelector("[data-tnum-note]");
    if (note) {
      var bodyFamily = familyOf(getComputedStyle(document.querySelector(".figures__sample--body")));
      var facts = window.FONT_FACTS[bodyFamily];
      note.textContent = facts
        ? (facts.tnum
            ? bodyFamily + " has a tabular-figures (tnum) feature: the row above aligns figures to fixed widths."
            : bodyFamily + " has no tabular-figures (tnum) feature: both body rows render identically.")
        : "";
    }
    postHeight();
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(measureAll, 120);
  });

  /* ---- Mobile menu ------------------------------------------------------- */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    menu.hidden = true;
    toggle.textContent = "Menu";
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) { closeMenu(); return; }
      toggle.setAttribute("aria-expanded", "true");
      menu.hidden = false;
      toggle.textContent = "Close";
      var first = menu.querySelector("a");
      if (first) first.focus();
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { closeMenu(); toggle.focus(); }
    });
  }

  /* ---- Report height to the study page so frames fit their content -------- */
  function heroLineCount() {
    var h1 = document.getElementById("hero-title");
    if (!h1) return null;
    var cs = getComputedStyle(h1);
    return Math.round(h1.getBoundingClientRect().height / parseFloat(cs.lineHeight));
  }
  function postHeight() {
    if (!frameId || window.parent === window) return;
    window.parent.postMessage({
      type: "cn-height",
      frame: frameId,
      pairing: root.getAttribute("data-pairing"),
      h: document.documentElement.scrollHeight,
      heroLines: heroLineCount(),
    }, "*");
  }
  if ("ResizeObserver" in window) new ResizeObserver(postHeight).observe(document.body);

  document.fonts.ready.then(function () { requestAnimationFrame(measureAll); });
})();
