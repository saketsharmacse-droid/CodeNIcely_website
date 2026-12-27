# 2 · The Cuberto "string effect": technical report

**Source:** `Cuberto-frontend-clone/services.js:104-129`, markup `services.html:39-101`, styles `services.css:89-105, 138-140`.
**Evidence:** `evidence/repos/sheet-cuberto-string-probe.png` (frames) and `evidence/repos/cuberto-string-probe.json` (the path `d` attribute sampled live).

## Correction first

The brief asked for the scene, renderer, geometry, shaders and so on. **The string effect uses no Three.js and no WebGL at all.** [Inspected] It is an inline SVG `<path>` drawn as one quadratic Bézier, and GSAP tweens the path's `d` attribute. Three.js is on the page only because Shery.js needs it for the separate image effect on the home page ([doc 1](01-personal-repositories.md#12-cuberto-frontend-clone)). The headings below follow the requested structure, but answer them for what is really there.

## The implementation, line by line [Inspected]

```js
// services.js:104-129 (abridged)
document.querySelectorAll(".string-divider").forEach(div => {
  const path = div.querySelector("path");
  div.addEventListener("mousemove", e => {
    const r = div.getBoundingClientRect();
    const y = e.clientY - r.top;
    gsap.to(path, { attr: { d: `M 10 80 Q ${r.width/2} ${y} ${r.width-10} 80` }, ease: "power4.out", duration: 0.4 });
  });
  div.addEventListener("mouseleave", () => {
    const r = div.getBoundingClientRect();
    gsap.to(path, { attr: { d: `M 10 80 Q ${r.width/2} 80 ${r.width-10} 80` }, ease: "bounce.out", duration: 0.4 });
  });
});
```

| Requested area | What is actually there |
|---|---|
| **Scene and renderer** | None. The browser's SVG renderer paints an `<svg width="100%" height="160">` with **no `viewBox`**, so path coordinates are CSS pixels. Six dividers on the page: three plain and three `.alt`. |
| **Geometry** | One quadratic Bézier: start `(10, 80)`, control `(w/2, y)`, end `(w−10, 80)`. The rest line is the 80 px row of a 160 px box. |
| **Material and shaders** | CSS only: `stroke: black; stroke-width: 2` (`services.css:94-97`). The `.alt` dividers on the dark section are coral `#ff6b6b` (`services.css:138-140`). `#det .string-divider { stroke: white }` (`:129-131`) has no visible effect, because the path's own rule wins. The same block is also duplicated (`:89-105`). |
| **Pointer tracking** | `mousemove` on the 160 px divider box. **Only the pointer's y is used.** The control point's x is always `w/2`. |
| **Deformation and physics** | No physics. Each `mousemove` starts a new 0.4 s `power4.out` tween toward the new control point. On `mouseleave`, a 0.4 s `bounce.out` tween returns it to `y = 80`. |
| **Animation loop** | GSAP's ticker. There is no custom rAF. |
| **Events** | `mousemove` and `mouseleave` only. No `pointer*` or `touch*` events, and no `resize`. |
| **Cleanup** | None needed on a static page. The listeners live for the page's lifetime. |
| **Responsive scaling** | The width is re-read on every event, so the shape follows the container once you interact. The **initial** `d` is hard-coded as `M 10 80 Q 768 100 1526 80` (`services.html:41` and the others), which assumes a 1536 px box. |
| **Performance** | Very cheap: one path, one `getBoundingClientRect` per event. The only waste is that GSAP 3's default `overwrite: false` means every mouse event adds another tween on the same attribute. Older tweens keep running for their 0.4 s, and the newest one wins each tick. |

## Measured behaviour (1440 px window, divider 1210 px wide) [Inspected]

| Pointer inside the box (x, y) | Path the code produced |
|---|---|
| (242, 8) | `M 10 80 Q 604.8 7.1 1199.6 80` |
| (605, 152) | `M 10 80 Q 604.8 151.1 1199.6 80` |
| (1028, 144) | `M 10 80 Q 604.8 143.1 1199.6 80` |
| (1028, 16) | `M 10 80 Q 604.8 15.1 1199.6 80` |

Release, sampled after leaving the box: control y goes 18.9 → 57.8 (60 ms) → 64.5 (120 ms) → 78.1 (200 ms) → 80 (300 ms).

What that means visually:
1. **The string never reaches the pointer.** On a quadratic Bézier, the curve's midpoint is `(80 + y) / 2`, so the line bends only halfway toward the cursor. The probe frames show the dot well clear of the line.
2. **The bend is always in the centre.** A pointer at the far right still bends the middle of the string. Compare frames "x242" and "x1028" in the probe sheet.
3. **The release isn't a pluck.** `bounce.out` approaches the rest line from one side and bounces *short* of it. It never crosses through it, but a plucked string oscillates *through* its rest position and decays.
4. **Before the first hover the line is wrong.** It sags by 20 px (`Q … 100` instead of 80) and runs past the right edge of narrower boxes, where the SVG clips it.
5. **No touch at all**, and nothing for keyboard users. The line is decorative, so that is acceptable *if* it is marked `aria-hidden`, which it currently isn't.

## How the effect could be made physically convincing [Proposed]

These are notes on technique, not code for the project:
- Put the control point at the **pointer's x as well as its y**. Either split the line into two quadratic segments that meet at the pointer, or sample a polyline of about 20 points.
- Make the line only "catch" when the pointer **crosses** it (check the sign of `pointerY − restY` between frames). Then let it follow until the offset passes a snap threshold, and release it there. That gives the satisfying "pluck" feeling.
- Replace the tweens with a **spring-damper** on the control offset (`a = −k·x − c·v`, integrated per frame with `dt`). The release then oscillates through the rest line and settles. With GSAP alone, `elastic.out(1, 0.3)` is a close approximation, and `gsap.quickTo` removes the tween pile-up.
- Use `pointermove`, add a `viewBox`, build the initial path from the measured width, mark the SVG `aria-hidden="true"`, and switch the spring off under `prefers-reduced-motion`.

## Fit with CodeNicely [Interpretation]

Copying this effect would bring Cuberto's signature with it, and the current version is decorative: a wobbly divider that carries no meaning.

The underlying idea of **lines under tension that connect things** does fit the identity in `CLAUDE.md`: "architectural, connected systems", EDITORIAL ENGINEERING. A string is the simplest visual metaphor for a dependency, a load path or an integration. So the test for using it is: **does the line connect two real things, and does pulling it tell you something?** If not, leave it out.

## Three evolutions for CodeNicely [Proposed]

### A · "Tensioned rules": editorial dividers that behave like real wire
- **What:** the thin horizontal rules that separate entries in an editorial index (capabilities, process steps, the case-study list) become wires. Pass the pointer through one and it catches, bends at the pointer's x, snaps free past a threshold and rings out, oscillating through the rest line. A small mono label at the end of the rule (for example `02 / Product engineering`) nudges with it.
- **Meaning:** it makes the editorial grid feel *built* rather than printed: a rule as structure.
- **Build:** SVG polyline or two-segment path plus a spring integrator on one shared ticker. About 2 KB of logic. Pointer only. Static rule on touch and under reduced motion.
- **Risk:** low. Content is never hidden behind it. It is still the closest of the three to Cuberto, so its look (thin rule, mono label, cobalt on cream) must be clearly CodeNicely's.

### B · "Integration strings": a connected-systems diagram you can pull
- **What:** in a section explaining how CodeNicely builds products, a small diagram of real system parts: client app, API, data, payments, notifications, admin. Its links are strings with slight slack. Hovering or focusing a node tightens the strings to the parts it depends on (they straighten and brighten in signal green) and lets the others go slack. Dragging a node moves it and its strings stretch and settle.
- **Meaning:** this is the only version where the string *says* something: dependencies, load, connection. It suits the "connected systems" brief directly and could be reused inside case studies to show each product's architecture, from facts you supply.
- **Build:** SVG or 2D canvas. Verlet ropes of about 12 points per link, two or three constraint iterations, and a 60 fps budget for about 15 links. The nodes are real `<button>` elements with labels, so keyboard focus drives the same "tighten" state. A static diagram is the fallback.
- **Risk:** medium. It needs truthful architecture content per product, and **must not invent integrations**.

### C · "Load cables" inside an architectural 3D hero
- **What:** only if an architectural 3D hero is approved. A few tension cables run between structural members of the model (a maquette, a bridge truss, a frame). The pointer near a cable deflects it slightly, and scroll progress loads the structure so the cables visibly tighten as the "build" completes.
- **Meaning:** it carries the string idea into the brand's 3D language: the structure holds because the cables hold.
- **Build:** Three.js/R3F. Each cable is a small Verlet rope (CPU, about 24 points). Rendered as `TubeGeometry` rebuilt per frame for 3–6 cables, or more cheaply as `Line2` with a world-space width. The pointer is raycast onto a plane through the cable. Pauses offscreen (IntersectionObserver plus `frameloop="demand"`).
- **Risk:** high complexity, and it depends on the 3D hero direction. It must stay subtle, or it competes with the typography-led hero that `CLAUDE.md` asks for.

**Recommendation for discussion:** B is the strongest fit for the identity. A is a cheap, low-risk supporting detail. C only makes sense as part of a 3D hero that has already been approved. None of them should be the hero itself.
