/* Drawn Wire — direction study. One string engine drives the hero, the loader and the client tags.
   Each wire is a discretised wave equation (fixed ends), so a pluck is a real triangular release that
   rings out through the rest line and settles, instead of a tween. */
(() => {
  "use strict";
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------------------------------------------------------------- sound (Karplus–Strong, off by default)
  const Sound = {
    on: false, ctx: null,
    pluck(freq = 196, amp = 0.5) {
      if (!this.on) return;
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.ctx, sr = ctx.sampleRate, len = Math.floor(sr * 1.6);
      const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      const N = Math.max(2, Math.round(sr / freq));
      const ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
      let p = 0;
      for (let i = 0; i < len; i++) {
        const nx = (p + 1) % N;
        const v = 0.4985 * (ring[p] + ring[nx]);
        d[i] = ring[p];
        ring[p] = v;
        p = nx;
      }
      const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = 2600;
      g.gain.value = 0.09 * clamp(amp, 0.15, 1);
      src.buffer = buf; src.connect(f).connect(g).connect(ctx.destination); src.start();
    },
  };

  // ---------------------------------------------------------------- the wire
  class Wire {
    constructor(o = {}) {
      Object.assign(this, { n: 72, f: 4.6, damp: 1.5, visc: 900, snap: 70, hot: null, pitch: 196, drawTo: null }, o);
      this.u = new Float32Array(this.n); this.v = new Float32Array(this.n);
      this.grab = null; this.x0 = 0; this.x1 = 100; this.y = 0;
    }
    geom(x0, x1, y) {
      this.x0 = x0; this.x1 = x1; this.y = y; this.L = Math.max(10, x1 - x0); this.dx = this.L / (this.n - 1);
      this.c = 2 * this.L * this.f; // fundamental ≈ f Hz whatever the length
    }
    at(x) {
      if (x <= this.x0 || x >= this.x1) return 0;
      const t = (x - this.x0) / this.dx, i = Math.floor(t), fr = t - i;
      return this.u[i] * (1 - fr) + this.u[Math.min(this.n - 1, i + 1)] * fr;
    }
    slope(x) { const h = this.dx * 0.6; return (this.at(x + h) - this.at(x - h)) / (2 * h); }
    shape(px, d) {
      px = clamp(px, this.x0 + this.dx, this.x1 - this.dx);
      for (let i = 0; i < this.n; i++) {
        const x = this.x0 + i * this.dx;
        this.u[i] = d * (x < px ? (x - this.x0) / (px - this.x0) : (this.x1 - x) / (this.x1 - px));
        this.v[i] = 0;
      }
    }
    pluck(px, d) { this.shape(px, d); Sound.pluck(this.pitch, Math.abs(d) / 60); }
    impulse(amount) { // a push in the fundamental mode (scroll momentum on touch)
      for (let i = 1; i < this.n - 1; i++) this.v[i] += amount * Math.sin((Math.PI * i) / (this.n - 1));
    }
    energy() { let e = 0; for (let i = 0; i < this.n; i++) e = Math.max(e, Math.abs(this.u[i]) + Math.abs(this.v[i]) * 0.02); return e; }
    step(dt) {
      if (this.grab) { this.shape(this.grab.x, this.grab.d); return; }
      if (this.energy() < 0.06) { this.u.fill(0); this.v.fill(0); return; } // settled: rest exactly on the line
      const sub = Math.max(1, Math.ceil((dt * this.c) / (this.dx * 0.62)));
      const h = dt / sub, k = (this.c * this.c) / (this.dx * this.dx), e = this.visc / (this.dx * this.dx);
      const u = this.u, v = this.v, n = this.n;
      for (let s = 0; s < sub; s++) {
        for (let i = 1; i < n - 1; i++) {
          const a = k * (u[i - 1] - 2 * u[i] + u[i + 1]) + e * (v[i - 1] - 2 * v[i] + v[i + 1]) - 2 * this.damp * v[i];
          v[i] += a * h;
        }
        for (let i = 1; i < n - 1; i++) u[i] += v[i] * h;
      }
    }
  }

  // ---------------------------------------------------------------- a stage: canvas + wires + pointer
  const STEEL = "#8f8980";
  class Stage {
    constructor(el, opts = {}) {
      this.el = el; this.canvas = $("canvas", el); this.ctx = this.canvas.getContext("2d");
      this.wires = []; this.renderers = []; this.visible = false; this.raf = 0; this.last = 0;
      this.p = { x: 0, y: 0, px: null, py: null, on: false };
      this.style = Object.assign({ steel: STEEL, hi: "rgba(255,248,236,.5)", shadow: "rgba(0,0,0,.55)", pins: true }, opts.style);
      this.onLayout = opts.layout || (() => {});
      this.bind();
    }
    bind() {
      const el = this.el;
      const local = (cx, cy) => { const r = el.getBoundingClientRect(); return [cx - r.left, cy - r.top]; };
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        [this.p.x, this.p.y] = local(e.clientX, e.clientY); this.p.on = true; this.kick();
      });
      el.addEventListener("pointerleave", () => { this.p.on = false; this.p.px = null; });
      // Touch: a tap plucks the nearest wire under the finger.
      let t0 = null;
      el.addEventListener("touchstart", (e) => { const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY, t: performance.now() }; }, { passive: true });
      el.addEventListener("touchend", (e) => {
        if (!t0) return;
        const t = e.changedTouches[0];
        if (Math.hypot(t.clientX - t0.x, t.clientY - t0.y) < 10 && performance.now() - t0.t < 350) {
          const [x, y] = local(t.clientX, t.clientY);
          let best = null, bd = 44;
          for (const w of this.wires) { const d = Math.abs(y - (w.y + w.at(x))); if (d < bd && x > w.x0 && x < w.x1) { bd = d; best = w; } }
          if (best) { best.pluck(x, (y < best.y ? -1 : 1) * 26); this.kick(); }
        }
        t0 = null;
      }, { passive: true });
      // Touch devices: the page's momentum moves the wires.
      if (matchMedia("(pointer: coarse)").matches) {
        let ly = scrollY, lv = 0;
        addEventListener("scroll", () => {
          if (!this.visible) return;
          const v = scrollY - ly; ly = scrollY;
          const a = clamp(v - lv, -40, 40); lv = v;
          for (const w of this.wires) w.impulse(a * 9);
          this.kick();
        }, { passive: true });
      }
      new ResizeObserver(() => this.resize()).observe(el);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.kick(); }).observe(el);
    }
    resize() {
      const r = this.el.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.canvas.width = Math.round(r.width * DPR); this.canvas.height = Math.round(r.height * DPR);
      this.onLayout(this);
      this.draw(); this.kick();
    }
    kick() { if (!this.raf && this.visible && !REDUCE) this.raf = requestAnimationFrame((t) => this.frame(t)); }
    interact() {
      const p = this.p;
      for (const w of this.wires) {
        if (w.drawTo !== null) continue; // the loader's wire is not interactive while it is being drawn
        if (w.grab) {
          const d = p.y - w.y;
          if (!p.on || Math.abs(d) > w.snap || p.x < w.x0 || p.x > w.x1) {
            const dd = clamp(w.grab.d, -w.snap, w.snap); w.grab = null; w.pluck(clamp(p.x, w.x0, w.x1), dd);
          } else { w.grab.x = p.x; w.grab.d = d; }
        } else if (p.on && p.px !== null) {
          const s0 = p.py - (w.y + w.at(p.px)), s1 = p.y - (w.y + w.at(p.x));
          const xIn = Math.min(p.px, p.x) > w.x0 && Math.max(p.px, p.x) < w.x1;
          if (xIn && s0 * s1 < 0) w.grab = { x: p.x, d: clamp(p.y - w.y, -w.snap, w.snap) };
        }
      }
      p.vx = p.on && p.px !== null ? p.x - p.px : 0;
      if (p.on) { p.px = p.x; p.py = p.y; }
    }
    frame(t) {
      this.raf = 0;
      const dt = this.last ? Math.min(0.033, (t - this.last) / 1000) : 1 / 60;
      this.last = t;
      this.interact();
      let busy = this.p.on;
      for (const w of this.wires) { w.step(dt); if (w.grab || w.energy() > 0.05) busy = true; }
      for (const r of this.renderers) if (r.tick && r.tick(dt)) busy = true;
      this.draw();
      if (busy && this.visible) this.raf = requestAnimationFrame((tt) => this.frame(tt));
      else this.last = 0;
    }
    draw() {
      const c = this.ctx, s = this.style;
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, this.w, this.h);
      for (const w of this.wires) {
        const end = w.drawTo === null ? w.x1 : clamp(w.drawTo, w.x0, w.x1);
        if (end - w.x0 < 1) continue;
        const path = () => {
          c.beginPath();
          const steps = Math.max(2, Math.ceil((end - w.x0) / 6));
          for (let i = 0; i <= steps; i++) { const x = w.x0 + ((end - w.x0) * i) / steps; const y = w.y + w.at(x); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        };
        c.lineCap = "round";
        c.save(); c.translate(0, 2); path(); c.strokeStyle = s.shadow; c.lineWidth = 2.6; c.stroke(); c.restore();
        path(); c.strokeStyle = s.steel; c.lineWidth = 1.6; c.stroke();
        c.save(); c.translate(0, -0.6); path(); c.strokeStyle = s.hi; c.lineWidth = 0.6; c.stroke(); c.restore();
        if (w.hot) { // the heated stretch under the key word
          const [a, b] = w.hot, g = c.createLinearGradient(a, 0, b, 0);
          g.addColorStop(0, "rgba(210,85,43,0)"); g.addColorStop(0.12, "#d2552b"); g.addColorStop(0.5, "#e46a3f"); g.addColorStop(0.88, "#d2552b"); g.addColorStop(1, "rgba(210,85,43,0)");
          c.save(); c.beginPath(); c.rect(a, 0, b - a, this.h); c.clip(); path(); c.strokeStyle = g; c.lineWidth = 2.4; c.stroke(); c.restore();
        }
        if (w.drawTo !== null && end < w.x1) { // the die drawing the wire: a hot point and a cooling tail
          const g = c.createLinearGradient(end - 90, 0, end, 0);
          g.addColorStop(0, "rgba(210,85,43,0)"); g.addColorStop(1, "#e46a3f");
          c.save(); c.beginPath(); c.rect(end - 90, 0, 90, this.h); c.clip(); path(); c.strokeStyle = g; c.lineWidth = 2.2; c.stroke(); c.restore();
          c.fillStyle = "#e46a3f"; c.fillRect(end - 3.5, w.y + w.at(end) - 3.5, 7, 7);
        }
        if (s.pins) { c.fillStyle = "#b08d57"; c.fillRect(w.x0 - 3, w.y - 5, 3, 10); if (end >= w.x1) c.fillRect(w.x1, w.y - 5, 3, 10); }
      }
      for (const r of this.renderers) r.render && r.render();
    }
  }

  // ---------------------------------------------------------------- strung type
  function splitChars(el, cls = "ch") {
    const text = el.textContent; el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    return [...text].map((ch) => {
      const s = document.createElement("span");
      s.className = cls + (ch === " " ? " sp" : "") + (ch === "." ? " dot" : "");
      s.textContent = ch === " " ? "\u00a0" : ch;
      el.appendChild(s); return s;
    });
  }
  function baselineOf(el, stageRect) { // a zero-size marker sitting on the baseline
    const m = document.createElement("span"); m.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    el.appendChild(m); const y = m.getBoundingClientRect().top - stageRect.top; m.remove(); return y;
  }
  class StrungLine {
    constructor(stage, el, wire) {
      this.stage = stage; this.el = el; this.wire = wire; this.hotWord = el.dataset.hot || null;
      this.chars = splitChars(el); this.cx = [];
      if (this.hotWord) { // mark the hot word's characters
        const full = this.chars.map((c) => c.textContent).join("").replace(/\u00a0/g, " ");
        const i = full.indexOf(this.hotWord);
        this.hotIdx = i < 0 ? null : [i, i + this.hotWord.length];
        if (this.hotIdx) for (let k = this.hotIdx[0]; k < this.hotIdx[1]; k++) this.chars[k].classList.add("hot");
      }
    }
    layout(sr, x0, x1) {
      for (const c of this.chars) c.style.transform = "";
      this.cx = this.chars.map((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2 - sr.left; });
      const fs = parseFloat(getComputedStyle(this.el).fontSize);
      this.wire.geom(x0, x1, baselineOf(this.el, sr) + fs * 0.045);
      if (this.hotIdx) {
        const a = this.chars[this.hotIdx[0]].getBoundingClientRect(), b = this.chars[this.hotIdx[1] - 1].getBoundingClientRect();
        this.wire.hot = [a.left - sr.left - fs * 0.08, b.right - sr.left + fs * 0.08];
      }
    }
    render() {
      const w = this.wire;
      for (let i = 0; i < this.chars.length; i++) {
        const x = this.cx[i], dy = w.at(x), rot = Math.atan(w.slope(x)) * 57.3 * 0.85;
        this.chars[i].style.transform = Math.abs(dy) < 0.05 && Math.abs(rot) < 0.05 ? "" : `translate3d(0,${dy.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
      }
    }
  }

  // ---------------------------------------------------------------- 1 · hero
  const heroEl = $("#hero");
  const heroLines = [];
  const hero = new Stage(heroEl, {
    layout(st) {
      const sr = heroEl.getBoundingClientRect();
      const m = Math.max(12, st.w * 0.018);
      heroLines.forEach((l, i) => { l.layout(sr, m, st.w - m); l.wire.pitch = [147, 165, 196, 220][i] || 196; });
    },
  });
  $$(".headline .line", heroEl).forEach((el) => {
    const w = new Wire({ snap: 64 });
    hero.wires.push(w);
    const l = new StrungLine(hero, el, w); heroLines.push(l);
  });
  hero.renderers.push({ render: () => heroLines.forEach((l) => l.render()) });
  // A single strum when the hero is first seen.
  let strummed = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || strummed || REDUCE) return;
    strummed = true;
    heroLines.forEach((l, i) => setTimeout(() => { l.wire.shape(l.wire.x0 + l.wire.L * (0.22 + i * 0.17), i % 2 ? -11 : 13); hero.kick(); }, 500 + i * 140));
  }, { threshold: 0.5 }).observe(heroEl);

  // ---------------------------------------------------------------- 5 · loader (simulated progress)
  const ldEl = $("#loader");
  const mark = $(".mark", ldEl); mark.textContent = "We code nicely.";
  const ldChars = splitChars(mark);
  const ldPct = $(".ld-pct", ldEl), ldCap = $(".ld-cap", ldEl), handoff = $(".handoff", ldEl), handLine = $(".line", handoff);
  const ldWire = new Wire({ snap: 50, pitch: 131 });
  let ldCx = [];
  const loader = new Stage(ldEl, {
    style: { pins: true },
    layout(st) {
      const sr = ldEl.getBoundingClientRect();
      for (const c of ldChars) c.style.transform = "";
      ldCx = ldChars.map((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2 - sr.left; });
      const fs = parseFloat(getComputedStyle(mark).fontSize);
      const y = baselineOf(mark, sr) + fs * 0.045;
      ldWire.geom(st.w * 0.06, st.w * 0.94, y);
      handLine.style.top = `${y - fs * 1.02}px`;
    },
  });
  loader.wires.push(ldWire);
  const NETS = {
    fast: { "Setting the type": 140, "Lighting the floor": 260, "Tuning the wires": 180, "Assembling the scene": 420 },
    typical: { "Setting the type": 650, "Lighting the floor": 1800, "Tuning the wires": 950, "Assembling the scene": 2400 },
    slow: { "Setting the type": 1700, "Lighting the floor": 5200, "Tuning the wires": 2600, "Assembling the scene": 6600 },
  };
  const WEIGHT = { "Setting the type": 1, "Lighting the floor": 2, "Tuning the wires": 1, "Assembling the scene": 2 };
  let net = "typical", run = null;
  function startLoader() {
    const tasks = Object.entries(NETS[net]).map(([name, ms]) => ({ name, ms, w: WEIGHT[name], p: 0, done: false }));
    ldCap.innerHTML = tasks.map((t) => `<span class="label" data-t="${t.name}">${t.name}</span>`).join("");
    ldChars.forEach((c) => c.classList.remove("drawn", "heat"));
    mark.style.transition = "none"; mark.style.opacity = 1; mark.style.transform = "";
    handoff.classList.remove("on");
    ldWire.u.fill(0); ldWire.v.fill(0); ldWire.drawTo = ldWire.x0;
    if (REDUCE) { // no drawing: the finished state, with the tasks listed as done
      ldChars.forEach((c) => c.classList.add("drawn")); ldWire.drawTo = null; ldPct.style.opacity = 0;
      $$(".label", ldCap).forEach((l) => l.classList.add("done")); loader.draw(); return;
    }
    run = { t0: performance.now(), tasks, shown: 0, finished: false };
    loader.renderers.length = 0;
    loader.renderers.push({ tick: tickLoader, render: renderLoader });
    loader.kick();
  }
  function tickLoader() {
    if (!run) return false;
    const now = performance.now() - run.t0;
    let tw = 0, acc = 0;
    for (const t of run.tasks) {
      t.p = clamp(now / t.ms, 0, 1); t.p = 1 - Math.pow(1 - t.p, 1.6); // bytes arrive fast, then trail
      if (t.p >= 1 && !t.done) { t.done = true; $(`[data-t="${t.name}"]`, ldCap)?.classList.add("done"); }
      tw += t.w; acc += t.w * t.p;
    }
    const target = acc / tw;
    run.shown += (target - run.shown) * 0.12; // eased towards the true value, never past it
    if (target - run.shown < 0.002) run.shown = target;
    ldWire.drawTo = ldWire.x0 + run.shown * ldWire.L;
    for (let i = 0; i < ldChars.length; i++) {
      const c = ldChars[i];
      if (!c.classList.contains("drawn") && ldCx[i] < ldWire.drawTo) {
        c.classList.add("drawn", "heat"); setTimeout(() => c.classList.remove("heat"), 260);
      }
    }
    ldPct.textContent = `${Math.round(run.shown * 100)}%`;
    ldPct.style.left = `${ldWire.drawTo}px`; ldPct.style.top = `${ldWire.y}px`;
    ldPct.style.opacity = run.shown >= 1 ? 0 : 1;
    if (run.shown >= 1 && !run.finished) {
      run.finished = true; ldWire.drawTo = null;
      ldWire.pluck(ldWire.x0 + ldWire.L * 0.33, -24); // pulled taut: it rings once
      setTimeout(() => { mark.style.transition = "opacity .7s, transform 1s cubic-bezier(.65,0,.35,1)"; mark.style.opacity = 0; mark.style.transform = "translateY(-28%)"; }, 650);
      setTimeout(() => { handoff.classList.add("on"); }, 1050);
      setTimeout(() => { ldWire.pluck(ldWire.x0 + ldWire.L * 0.18, 9); loader.kick(); }, 1150);
    }
    return !run.finished || ldWire.energy() > 0.05;
  }
  function renderLoader() {
    for (let i = 0; i < ldChars.length; i++) {
      const x = ldCx[i], dy = ldWire.at(x), rot = Math.atan(ldWire.slope(x)) * 57.3 * 0.85;
      ldChars[i].style.transform = `translate3d(0,${dy.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
    }
    handLine.style.transform = handoff.classList.contains("on") ? `translateY(${ldWire.at(ldWire.x0 + ldWire.L * 0.2).toFixed(2)}px)` : "";
  }
  let ldSeen = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !ldSeen) { ldSeen = true; setTimeout(startLoader, 350); } }, { threshold: 0.6 }).observe(ldEl);
  $("#replay").addEventListener("click", startLoader);
  $$("[data-net]").forEach((b) => b.addEventListener("click", () => {
    net = b.dataset.net; $$("[data-net]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); startLoader();
  }));

  // ---------------------------------------------------------------- 8 · clients on the wire
  const LOGOS = ["hira-group.png", "tirupati-structures.png", "bigmint-white.png", "gimbooks.svg", "karrofin.svg", "healthpotli.png", "dhobi-app.png", "cma.jpg",
    "vnr-seeds.png", "karya.png", "touchstone.png", "orrish-finance.png", "finavenue.svg", "eblity.png", "earthmet.png", "mindpower.png",
    "pygmalion.png", "lensworks.png", "furhour.svg", "bodsquad.svg", "chikookids.png", "harlem-wizards.png"];
  const tagEl = $("[data-tags]");
  const tags = LOGOS.map((f) => {
    const d = document.createElement("div");
    d.className = "tag" + (f.includes("white") ? " dark" : "");
    d.innerHTML = `<span class="thread"></span><span class="card"><img src="assets/logos/${f}" alt="${f.replace(/\.(png|svg|jpg)$/, "").replace(/-/g, " ")}"></span>`;
    tagEl.appendChild(d);
    return { el: d, th: 0, om: 0, wire: null, x: 0, ps: 0 };
  });
  const tagStage = new Stage(tagEl, {
    style: { steel: "#7a7369", hi: "rgba(255,255,255,.7)", shadow: "rgba(60,45,30,.25)" },
    layout(st) {
      const rows = st.w < 700 ? 4 : 2;
      while (st.wires.length < rows) st.wires.push(new Wire({ snap: 56, f: 3.8, pitch: 110 + st.wires.length * 30 }));
      st.wires.length = rows;
      const gap = st.h / rows;
      st.wires.forEach((w, i) => w.geom(8, st.w - 8, 18 + i * gap));
      const per = Math.ceil(tags.length / rows);
      tags.forEach((t, i) => {
        const r = Math.floor(i / per), k = i % per, cnt = Math.min(per, tags.length - r * per);
        t.wire = st.wires[r]; t.x = 8 + ((k + 0.5) * (st.w - 16)) / cnt; t.hw = t.el.offsetWidth / 2;
      });
    },
  });
  tagStage.renderers.push({
    tick(dt) { // each tag is a damped pendulum driven by the wire's changing slope at its hook
      let busy = false;
      const p = tagStage.p;
      for (const t of tags) {
        const s = Math.atan(t.wire.slope(t.x)), ds = (s - t.ps) / Math.max(dt, 1e-3); t.ps = s;
        let acc = -22 * t.th - 2.4 * t.om - ds * 14;
        // brushing past a card pushes it
        if (p.on && p.vx && Math.abs(p.x - t.x) < t.hw) {
          const top = t.wire.y + 34, dy = p.y - top;
          if (dy > 0 && dy < 64) acc += clamp(p.vx, -30, 30) * 2.2 * (dy / 64) / Math.max(dt, 1 / 120) * 0.016;
        }
        t.om += acc * dt; t.th += t.om * dt;
        if (Math.abs(t.th) > 0.002 || Math.abs(t.om) > 0.01) busy = true;
      }
      return busy;
    },
    render() {
      for (const t of tags) {
        const y = t.wire.y + t.wire.at(t.x), a = (t.th + t.ps * 0.8) * 57.3;
        t.el.style.transform = `translate3d(${(t.x - t.hw).toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(2)}deg)`;
      }
    },
  });

  // ---------------------------------------------------------------- type system switch
  const NAMES = { A: "System A · Mill", B: "System B · Cast", C: "System C · Machined" };
  function relayout() { [hero, loader, tagStage].forEach((s) => s.resize()); layoutScenery(); }
  function setType(k) {
    document.documentElement.dataset.type = k;
    $$("[data-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.set === k)));
    $("#typename").textContent = NAMES[k];
    document.fonts.ready.then(() => requestAnimationFrame(relayout));
  }
  $$("[data-set]").forEach((b) => b.addEventListener("click", () => setType(b.dataset.set)));
  $("#sound").addEventListener("click", (e) => {
    Sound.on = !Sound.on; e.currentTarget.setAttribute("aria-pressed", String(Sound.on)); e.currentTarget.textContent = Sound.on ? "Sound on" : "Sound off";
    if (Sound.on) Sound.pluck(196, 0.6);
  });

  // ---------------------------------------------------------------- text effects
  // E2 masked rise
  $$("[data-rise]").forEach((el) => {
    const lines = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = lines.map((l) => `<span class="ln">${[...l].map((c, i) => `<span class="c" style="transition-delay:${i * 14}ms">${c === " " ? "&nbsp;" : c}</span>`).join("")}</span>`).join("");
    new IntersectionObserver(([e]) => e.isIntersecting && el.classList.add("in"), { threshold: 0.6 }).observe(el);
    el.addEventListener("click", () => { el.classList.remove("in"); void el.offsetWidth; setTimeout(() => el.classList.add("in"), 60); });
  });
  // E5 heat mark
  $$("[data-heat]").forEach((el) => {
    new IntersectionObserver(([e]) => e.isIntersecting && el.classList.add("in"), { threshold: 0.6 }).observe(el);
    el.addEventListener("click", () => { el.classList.remove("in"); void el.offsetWidth; setTimeout(() => el.classList.add("in"), 60); });
  });
  // E3 reading fill
  const fills = $$("[data-fill]").map((el) => {
    const words = el.textContent.split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
    return { el, ws: $$(".w", el) };
  });
  // E6 odometer
  $$("[data-odo] .fig").forEach((fig, fi) => {
    const v = fig.dataset.v;
    fig.setAttribute("aria-label", v);
    fig.innerHTML = [...v].map((ch) => /\d/.test(ch)
      ? `<span class="d" aria-hidden="true"><span data-to="${ch}">${"0123456789".split("").map((n) => `<span style="display:block;height:1em">${n}</span>`).join("")}</span></span>`
      : `<span aria-hidden="true">${ch}</span>`).join("");
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      $$("[data-to]", fig).forEach((r, i) => setTimeout(() => { r.style.transform = `translateY(-${r.dataset.to}em)`; }, fi * 140 + i * 90));
    }, { threshold: 0.6 }).observe(fig);
  });
  // E4 scenery words
  const scen = $("[data-scenery]"), words = $$(".word", scen);
  let scenW = [];
  function layoutScenery() { scenW = words.map((w) => w.getBoundingClientRect().width); }
  function onScroll() {
    for (const f of fills) {
      const r = f.el.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.45), 0, 1);
      const n = Math.round(p * f.ws.length);
      f.ws.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    const r = scen.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    words.forEach((w, i) => {
      const dir = Number(w.dataset.dir), travel = Math.max(0, scenW[i] - innerWidth * 0.6);
      w.style.transform = `translate3d(${(-scenW[i] / 2 + dir * (p - 0.5) * (travel + innerWidth * 0.5)).toFixed(1)}px,0,0)`;
    });
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });

  // ---------------------------------------------------------------- storyboard
  const wireSvg = (y, hot, x0 = 3, x1 = 97) => `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#8f8980" stroke-width=".35"/>` + (hot ? `<line x1="${hot[0]}" y1="${y}" x2="${hot[1]}" y2="${y}" stroke="#e46a3f" stroke-width=".55"/>` : "");
  const BEATS = [
    { n: "00", t: "Drawing the wire", bg: "#14110e",
      frame: `<svg viewBox="0 0 100 62.5" preserveAspectRatio="none">${wireSvg(39.4, [52, 60], 6, 60)}<rect x="59.3" y="38.7" width="1.4" height="1.4" fill="#e46a3f"/></svg>
        <p class="t claim" style="top:24cqw;font-size:8.6cqw;text-align:center;left:0;right:0;white-space:nowrap"><span style="color:#eee8dd">We code ni</span><span style="color:transparent;-webkit-text-stroke:.5px rgb(238 232 221 / .2)">cely.</span></p>
        <p class="t label" style="bottom:4cqw">Setting the type ✓ · Lighting the floor ✓ · Tuning the wires · 64%</p>`,
      see: "Dark stage. A hot point draws one wire across; WE CODE NICELY. is set on it letter by letter as real assets finish. Captions name the actual tasks.",
      scroll: "None: an overlay on first load or refresh only.",
      wire: "Born here. At 100% it rings once and becomes the hero’s first wire.",
      d3: "The first scene compiles behind it, and that compile counts towards progress.",
      mobile: "Same sequence, wordmark sized to the width.",
      src: "Existing signature. Progress from real loading (Phase 3 readiness system)." },
    { n: "01", t: "Strung — the official H1", bg: "#1c1713",
      frame: `<svg viewBox="0 0 100 62.5" preserveAspectRatio="none">${wireSvg(15.2)}${wireSvg(26.2)}${wireSvg(37.2, [20, 43])}${wireSvg(48.2)}</svg>
        <div class="t claim" style="top:5.5cqw;font-size:9.4cqw;line-height:1.18;white-space:nowrap">Digital<br><span style="padding-left:10cqw">Transformation</span><br>for <span class="hot">Growing</span><br><span style="padding-left:3cqw">Businesses</span></div>`,
      see: "The heading set huge on four lines, each line on its own wire. “Growing” sits on a heated stretch. On arrival the wires strum once.",
      scroll: "Leaving the hero, the wires slacken and the lines drop away one by one (scrubbed); the last wire carries on down the page.",
      wire: "Plucked by the pointer. On touch: a tap, or the momentum of scrolling.",
      d3: "None. The type is the image.",
      mobile: "Four lines at about 15vw, wires full-bleed.",
      src: "Official H1, existing intro and CTAs, unchanged." },
    { n: "02", t: "Every system starts as a sketch", proposed: true, img: "assets/photos/sketch-wireframes.jpg",
      frame: `<svg viewBox="0 0 100 62.5" preserveAspectRatio="none"><g stroke="#e46a3f" stroke-width=".3" fill="none" opacity=".9"><rect x="58" y="12" width="14" height="10"/><rect x="74" y="12" width="14" height="10"/><rect x="58" y="24" width="30" height="7"/><line x1="58" y1="22" x2="54" y2="40"/><line x1="88" y1="22" x2="92" y2="40"/></g></svg>
        <p class="t state" style="bottom:7cqw;font-size:5cqw;line-height:1.05;max-width:40cqw;color:#eee8dd">Every system starts as a sketch.</p>`,
      see: "A real photograph of a hand sketching app wireframes. The drawn boxes lift off the paper as thin ember lines and become a blueprint floating in front of the page.",
      scroll: "Pinned for about one viewport: the blueprint rises and turns flat into plan view. Then the manifesto reads at scroll speed (E3).",
      wire: "Becomes the pencil line the blueprint is drawn from.",
      d3: "A photo plane plus line geometry hand-traced from the sketch, in the first scene of the shared renderer.",
      mobile: "The photo full height; the blueprint lifts without the turn.",
      src: "Photo: Unsplash (sketch-wireframes). Manifesto: existing copy. The headline is a proposed line." },
    { n: "03", t: "The build", bg: "linear-gradient(160deg,#3a2a1f,#14110e 70%)",
      frame: `<div style="position:absolute;left:8cqw;top:12cqw;display:grid;gap:2cqw">${["Interface", "Services", "Data"].map((x, i) => `<div style="width:24cqw;height:7cqw;background:linear-gradient(180deg,#e9e2d4,#bdb3a2);box-shadow:0 2cqw 3cqw -1cqw rgb(0 0 0 / .6);transform:skewY(-6deg) translateX(${i * 3}cqw);display:grid;place-items:center;font:500 1.7cqw var(--sans);color:#17130f">${x}</div>`).join("")}</div>
        <svg viewBox="0 0 100 62.5" preserveAspectRatio="none"><g stroke="#8f8980" stroke-width=".3"><path d="M33 17 Q45 22 52 22"/><path d="M36 28 Q46 30 52 30"/><path d="M39 39 Q47 38 52 38"/></g><circle cx="44" cy="20.6" r=".7" fill="#e46a3f"/><circle cx="47" cy="37.8" r=".7" fill="#e46a3f"/></svg>
        <div style="position:absolute;right:7cqw;top:10cqw;width:40cqw;padding:1.2cqw;background:#0f0d0b;border-radius:1.4cqw;box-shadow:0 4cqw 6cqw -2cqw rgb(0 0 0 / .8)"><img src="assets/own/steelos-desk.jpg" alt="" style="width:100%;border-radius:.6cqw"></div>
        <p class="t label" style="bottom:4cqw">Discover → Design → Build → Ship · caption appears when the scene holds</p>`,
      see: "In one lit workshop scene the blueprint extrudes into three modules — interface, services, data — joined by wires that carry ember packets. They fold into a device whose screen comes on with a real product (SteelOS).",
      scroll: "Pinned about 2.5 viewports with four holds (the existing process steps). Captions appear only when the scene holds still.",
      wire: "The integration strings between modules: pluckable, tightening when their step is active.",
      d3: "Procedural PBR modules and device, Poly Haven HDRI light, soft contact shadows. One shared renderer, disposed when the scene leaves.",
      mobile: "Same scene at tier 1, portrait framing, captions under the canvas, never over it.",
      src: "Process steps: existing. Screen: SteelOS’s public site as a stand-in; real app screens needed." },
    { n: "04", t: "Where it runs", img: "assets/photos/steel-pour.jpg",
      frame: `<p class="t claim" style="top:9cqw;font-size:19cqw;color:rgb(238 232 221 / .9);white-space:nowrap;left:-2cqw">Steel · Freigh</p>
        <svg viewBox="0 0 100 62.5" preserveAspectRatio="none"><path d="M0 46 C30 43 60 49 100 45" stroke="#e46a3f" stroke-width=".45" fill="none"/></svg>
        <p class="t label" style="bottom:4cqw;color:#eee8dd">SteelOS · Hira Power &amp; Steels · Tirupati Structures · BigMint → /industries/metals-distribution</p>`,
      see: "Full-bleed graded photographs: a steel pour, monsoon road freight, a night dock, pharmacy shelves, a ledger, a US neighbourhood from above. Giant words slide behind them (E4). Each panel names the verified clients and products there and links to the industry page or case study.",
      scroll: "Desktop: one horizontal pin of about 2.5 viewports (claude.md allows it). Mobile: a vertical stack.",
      wire: "Becomes a freight lane running through every panel.",
      d3: "2.5D depth: each photograph cut into two or three planes with parallax. No fake objects pasted onto real photos.",
      mobile: "One panel per screen; the giant words stay still.",
      src: "Photos: Unsplash. Clients and sectors: verified on the live site (steel, freight, e-pharmacy and medicine delivery, bookkeeping and lending, US communities)." },
    { n: "05", t: "Software we’re proud to use ourselves", bg: "#eee8dd",
      frame: `<div style="position:absolute;left:6cqw;top:8cqw;color:#17130f" class="claim"><div style="font-size:6.4cqw;line-height:1.02">SteelOS<br><span style="opacity:.35">RecruitNicely<br>PerformNicely<br>OutPilot</span></div></div>
        <div style="position:absolute;right:6cqw;top:9cqw;width:48cqw;padding:1cqw;background:#17130f;border-radius:1.2cqw;box-shadow:0 3cqw 5cqw -2cqw rgb(0 0 0 / .5)"><img src="assets/own/steelos-desk.jpg" alt="" style="width:100%;border-radius:.5cqw"></div>`,
      see: "Four product plates stack as you scroll, each a real screen with a one-line spec. The heading keeps the cast-type effect, its one use on the page.",
      scroll: "Sticky stacking with no pin.",
      wire: "Each plate hangs from the wire by two short threads.",
      d3: "None: the screens are the picture.",
      mobile: "Plates full width, stacking.",
      src: "products.ts (existing). Real app screenshots needed for all four." },
    { n: "06", t: "Held by the same wire", bg: "#2f4a42",
      frame: `<div class="t" style="top:6cqw;display:flex;gap:5cqw;color:#ece6da">${["5M+", "50+", "25K+", "2017"].map((v) => `<span class="claim" style="font-size:8cqw">${v}</span>`).join("")}</div>
        <svg viewBox="0 0 100 62.5" preserveAspectRatio="none"><path d="M2 33 Q50 35 98 33" stroke="#cfc6b6" stroke-width=".3" fill="none"/></svg>
        <div style="position:absolute;left:5cqw;right:5cqw;top:35cqw;display:flex;justify-content:space-between">${["hira-group.png", "gimbooks.svg", "healthpotli.png", "karrofin.svg", "tirupati-structures.png", "vnr-seeds.png"].map((f, i) => `<span style="display:grid;place-items:center;width:11cqw;height:7cqw;background:#f6f2ea;transform:rotate(${[-3, 2, -1, 3, -2, 1][i]}deg)"><img src="assets/logos/${f}" alt="" style="max-width:8cqw;max-height:4.4cqw;filter:grayscale(1);mix-blend-mode:multiply"></span>`).join("")}</div>`,
      see: "Verified figures roll in (E6). The 22 client tags hang on two wires (the live demo in section 8). Client voices follow as typeset quotes.",
      scroll: "Native scroll.",
      wire: "Carries the tags; plucking it swings them.",
      d3: "None.",
      mobile: "Four wires of six tags.",
      src: "Figures, logos and testimonials: live site." },
    { n: "07", t: "The people", img: "assets/own/team-five-years.webp", dark: true,
      frame: `<svg viewBox="0 0 100 62.5" preserveAspectRatio="none"><path d="M0 8 Q50 11 100 8" stroke="#8f8980" stroke-width=".3" fill="none"/></svg>
        <p class="t state" style="bottom:6cqw;font-size:5cqw;color:#eee8dd">Built by people you can meet.</p>`,
      see: "The light drops to night. Real team photographs hang lit along the wire like prints on a darkroom line; the founders’ film opens in the aperture.",
      scroll: "A short pin for the aperture (existing).",
      wire: "The line the photographs hang from.",
      d3: "Optional: prints with real paper texture in a shallow 3D space with parallax. The full Our Space world lives on its own page.",
      mobile: "Photos stack; the aperture opens as a simple fade.",
      src: "Your team photos, the founders’ video and office reels. The line “Built by people you can meet.” is proposed." },
    { n: "08", t: "Sign-off", bg: "#14110e",
      frame: `<p class="t claim" style="top:18cqw;font-size:12.4cqw;white-space:nowrap;color:#eee8dd">We code nicely<span style="color:#d2552b">.</span></p>
        <svg viewBox="0 0 100 62.5" preserveAspectRatio="none">${wireSvg(41, null, 3, 93)}<circle cx="93.5" cy="41" r=".9" fill="#d2552b"/></svg>
        <p class="t label" style="bottom:4cqw">“Let’s modernize what matters.” · contact · the particle signature, unchanged</p>`,
      see: "“Let’s modernize what matters.” then the footer: WE CODE NICELY. as the particle signature you like, unchanged, with the wire tying off at its full stop.",
      scroll: "The footer rises over the last section like a curtain.",
      wire: "Ends here, pluckable one last time.",
      d3: "The existing particle signature.",
      mobile: "Same.",
      src: "Existing copy." },
  ];
  $("#beats").innerHTML = BEATS.map((b) => `
    <article class="beat">
      <div class="frame" style="background:${b.bg || "#1c1713"}">${b.img ? `<img class="bg" src="${b.img}" alt=""><div class="shade"></div>` : ""}${b.frame}</div>
      <div><span class="label">${b.n}${b.proposed ? " · headline proposed" : ""}</span><h3 class="state">${b.t}</h3>
        <dl><dt>You see</dt><dd>${b.see}</dd><dt>Scroll</dt><dd>${b.scroll}</dd><dt>The wire</dt><dd>${b.wire}</dd><dt>3D</dt><dd>${b.d3}</dd><dt>Mobile</dt><dd>${b.mobile}</dd><dt>Content</dt><dd>${b.src}</dd></dl>
      </div>
    </article>`).join("");

  // ---------------------------------------------------------------- asset thumbs
  const PHOTOS = ["steel-pour", "steel-coils", "steel-mill-crane", "steel-lattice-night", "fabrication-sparks", "freight-ghat-road", "freight-trucks-road", "dock-night", "warehouse-forklift", "pharmacy-shelves", "ledger", "community-aerial", "sketch-wireframes"];
  $("#thumbs").innerHTML = PHOTOS.map((p) => `<figure><img src="assets/photos/${p}.jpg" alt="" loading="lazy"><figcaption>${p}</figcaption></figure>`).join("");

  document.fonts.ready.then(() => { relayout(); onScroll(); });
})();
