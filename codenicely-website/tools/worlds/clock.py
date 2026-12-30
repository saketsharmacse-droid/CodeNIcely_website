"""The movement of a tower clock and the back of its dial, for the Terms page: wheels cut to real tooth counts, the escapement,
the pendulum, the iron frame. The movement looks along -y with every wheel's middle at its own origin; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh
from parts import *
MATS[:] = ["brass", "steel", "iron", "opal", "mark", "oak", "stone", "cord", "glass", "lead"]
b = slab
def gear(k, teeth, r, w, m, spokes=5, rim=.12, hub=.10, tooth=None, saw=False):
    """A wheel in the x-z plane: pitch radius r, thickness w along y; tooth: how far teeth stand out."""
    t = tooth or 2.2 * r / teeth; out = []
    for i in range(teeth):
        a = 2 * pi * i / teeth; s = 2 * pi / teeth
        for u, h in (((.0, -.5), (.10, .95), (.22, 1.0), (.60, -.4)) if saw else ((.0, -.55), (.12, -.5), (.24, .55), (.34, .62), (.50, .62), (.60, .55), (.72, -.5), (.86, -.55))): out.append((a + u * s, r + h * t))
    n = len(out); inn = r - t - rim * r; P = lambda q, y: [(math.cos(a) * d, y, math.sin(a) * d) for a, d in q]; I = [(a, inn) for a, d in out]; U = lambda q: [(math.cos(a) * d, math.sin(a) * d) for a, d in q]
    for y, s in ((-w / 2, 1), (w / 2, -1)):
        o, i_ = P(out, y), P(I, y); o.append(o[0]); i_.append(i_[0]); uo, ui = U(out), U(I); uo.append(uo[0]); ui.append(ui[0]); k.grid([o, i_][::s] if True else 0, [uo, ui][::s], m)
    for q, s in ((out, 1), (I, -1)):
        f, g = P(q, -w / 2), P(q, w / 2); f.append(f[0]); g.append(g[0]); u = [[(j * .02, y) for j in range(n + 1)] for y in (0, w)]; k.grid([g, f][::s], u[::s], m)
    H = hub * r + .02
    for j in range(spokes): a = 2 * pi * (j + .5) / spokes; k.box((math.cos(a) * (inn + H) / 2, 0, math.sin(a) * (inn + H) / 2), (inn - H + .03, w * .7, max(.018, .06 * r)), m, (0, -a, 0), .004)
    k.lathe([(0, -w * .9), (H * .9, -w * .9), (H, -w * .7), (H, w * .7), (H * .9, w * .9), (0, w * .9)], m, (0, 0, 0), 28, (pi / 2, 0, 0))
def axle(k, r, y0, y1, m="steel"): k.lathe([(0, -y1), (r * .6, -y1), (r, -y1 + .02), (r, -y0 - .02), (r * .6, -y0), (0, -y0)], m, (0, 0, 0), 18, (pi / 2, 0, 0))
def built():
    A = []; k = Kit(); gear(k, 96, .62, .05, "brass", 6, .11); axle(k, .035, -.42, .42); k.lathe([(.0, -.1), (.24, -.1), (.24, -.34), (0, -.34)][::-1], "oak", (0, 0, 0), 40, (pi / 2, 0, 0)); [k.lathe([(.243, -.12 - .026 * i - .012), (.255, -.12 - .026 * i), (.243, -.12 - .026 * i + .012)], "cord", (0, 0, 0), 40, (pi / 2, 0, 0)) for i in range(8)]; A.append(k.done("great", 0)); k = Kit() # the great wheel with its barrel
    gear(k, 72, .465, .04, "brass", 5, .11); axle(k, .026, -.42, .42); gear_ = Kit(); A.append(k.done("second", 0)); k = Kit(); gear(k, 16, .1034, .09, "steel", 0, .5, .4); A.append(k.done("pinion", 0)); k = Kit()
    gear(k, 30, .33, .03, "brass", 5, .09, .12, .05, True); axle(k, .02, -.42, .5); A.append(k.done("escape", 0)); k = Kit() # thirty teeth: one for every other beat of a one-second pendulum
    P = [(-.27, -.13), (-.255, -.05), (-.17, .03), (-.06, .075), (0, .085), (.06, .075), (.17, .03), (.255, -.05), (.27, -.13)]; k.tube([(x, 0, z) for x, z in P], .026, "steel", 10); [k.box((s * .262, 0, -.12), (.035, .05, .085), "steel", (0, s * .35, 0), .004) for s in (-1, 1)]; k.lathe([(0, -.05), (.05, -.05), (.05, .05), (0, .05)], "brass", (0, 0, .07), 24, (pi / 2, 0, 0)); A.append(k.done("anchor", 0)); k = Kit()
    k.box((0, 0, -1.0), (.05, .012, 2.0), "steel", (0, 0, 0), .003); k.lathe([(0, -.075), (.10, -.066), (.20, -.03), (.235, 0), (.20, .03), (.10, .066), (0, .075)], "brass", (0, 0, -2.05), 60, (pi / 2, 0, 0)); k.lathe([(0, -.08), (.03, -.08), (.03, .08), (0, .08)], "steel", (0, 0, -2.36), 16); A.append(k.done("pendulum", 0)); k = Kit()
    # ---- the frame: two iron cheeks and their bars ----
    for y in (-.4, .4):
        for x in (-.95, .95): b(k, x, y, 0, .09, .07, 2.3, "iron", .012); k.lathe([(0, 0), (.06, 0), (.065, .03), (.04, .06), (.055, .1), (.02, .15), (0, .16)], "brass", (x, y, 2.3), 20)
        for z in (.12, .95, 1.62, 2.2): b(k, 0, y, z, 1.9, .06, .075, "iron", .01)
        for s in (-1, 1): k.tube([(s * .95, y, .9), (s * .72, y, .62), (s * .4, y, .3), (s * .2, y, .16)], .022, "iron", 8)
    for x in (-.95, .95):
        for z in (.12, 2.2): b(k, x, 0, z, .07, .8, .07, "iron", .01)
    [b(k, x, y, -.06, .22, .18, .06, "iron", .02) for x in (-.95, .95) for y in (-.4, .4)]; A.append(k.done("frame", 8, .4)); k = Kit(); b(k, 0, -.55, -.42, 2.6, .3, .34, "oak", .015); b(k, 0, .55, -.42, 2.6, .3, .34, "oak", .015); [b(k, x, 0, -.95, .3, 1.7, .52, "oak", .015) for x in (-.95, .95)]; A.append(k.done("beams", 8, .4)); k = Kit()
    # ---- the dial from behind: opal panes in lead, Roman figures and minute marks standing against the light ----
    r = 2.0; k.grid([[(math.cos(2 * pi * i / 72) * q, 0, math.sin(2 * pi * i / 72) * q) for i in range(73)] for q in (.02, r * .5, r)], [[(math.cos(2 * pi * i / 72) * q, math.sin(2 * pi * i / 72) * q) for i in range(73)] for q in (.02, r * .5, r)], "opal")
    for q, w in ((r, .11), (r * .915, .022), (r * .60, .03)): k.lathe([(q - w / 2, -.05), (q + w / 2, -.05), (q + w / 2, .05), (q - w / 2, .05), (q - w / 2, -.05)], "iron", (0, 0, 0), 96, (pi / 2, 0, 0))
    for i in range(60): a = 2 * pi * i / 60; L = .085 if i % 5 else .15; k.box((math.sin(a) * r * .955, -.02, math.cos(a) * r * .955), (.03 if i % 5 else .055, .03, L), "mark", (0, a, 0), 0)
    for i in range(12): a = 2 * pi * (i + .5) / 12; rod(k, (math.sin(a) * .1, -.02, math.cos(a) * .1), (math.sin(a) * r * .6, -.02, math.cos(a) * r * .6), .013, "iron", 6)
    G = {"I": [((0, 0), (0, 1))], "V": [((-.24, 1), (0, 0)), ((.24, 1), (0, 0))], "X": [((-.24, 1), (.24, 0)), ((.24, 1), (-.24, 0))]}; WD = {"I": .26, "V": .56, "X": .56}
    for h, t in enumerate(("XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI")):
        a = 2 * pi * h / 12; tot = sum(WD[c] for c in t); x = -tot / 2; S = .40
        for c in t:
            x += WD[c] / 2
            for j, ((x0, z0), (x1, z1)) in enumerate(G[c]):
                p, q = [((x + u) * S * .92, (v - .5) * S + r * .755) for u, v in ((x0, z0), (x1, z1))]; mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); L = math.hypot(q[0] - p[0], q[1] - p[1]); tilt = math.atan2(q[0] - p[0], q[1] - p[1]); ca, sa = math.cos(a), math.sin(a); W = .062 if (c == "I" or j == 0) else .030
                k.box((-(mid[0] * -ca) * 1 * 1 + mid[1] * sa * 1 if False else mid[0] * ca + mid[1] * sa, -.02, -mid[0] * sa + mid[1] * ca), (W, .03, L), "mark", (0, a + tilt, 0), 0)
            x += WD[c] / 2
    for v in k.b.verts: v.co.x *= -1 # seen from inside the tower, everything on it runs the other way
    bmesh.ops.reverse_faces(k.b, faces=k.b.faces[:])
    A.append(k.done("dial", 0)); k = Kit(); k.box((0, 0, .52), (.09, .02, 1.05), "mark", (0, 0, 0), .003); k.box((0, 0, 1.05), (.2, .02, .2), "mark", (0, pi / 4, 0), .003); k.box((0, 0, -.18), (.13, .02, .32), "mark", (0, 0, 0), .003); A.append(k.done("hour", 0)); k = Kit(); k.box((0, 0, .82), (.055, .02, 1.65), "mark", (0, 0, 0), .003); k.box((0, 0, -.25), (.11, .02, .45), "mark", (0, 0, 0), .003); A.append(k.done("minute", 0)); k = Kit()
    # ---- the wall of the tower round the dial, and the drive from the movement to the hands ----
    n = 72; a_ = [2 * pi * i / n for i in range(n + 1)]
    def edge(a, w=2.7):
        c, s = math.cos(a), math.sin(a); q = min(w / abs(c) if abs(c) > 1e-6 else 99, w / abs(s) if abs(s) > 1e-6 else 99); return (c * q, 0, s * q)
    g = [[(math.cos(a) * 2.06, 0, math.sin(a) * 2.06) for a in a_], [edge(a) for a in a_]]; k.grid(g, [[(p[0], p[2]) for p in q] for q in g], "stone"); k.grid([[(math.cos(a) * 2.06, .5, math.sin(a) * 2.06) for a in a_], [(math.cos(a) * 2.06, 0, math.sin(a) * 2.06) for a in a_]], [[(a * 2, y) for a in a_] for y in (.5, 0)], "stone")
    for x0, x1, z0, z1 in ((-7, -2.7, -3.2, 5), (2.7, 7, -3.2, 5), (-2.7, 2.7, 2.7, 5), (-2.7, 2.7, -3.2, -2.7)): k.grid([[(x, 0, z) for x in (x0, (x0 + x1) / 2, x1)] for z in (z0, (z0 + z1) / 2, z1)], [[(x, z) for x in (x0, (x0 + x1) / 2, x1)] for z in (z0, (z0 + z1) / 2, z1)], "stone")
    A.append(k.done("tower", 10, .8)); k = Kit(); rod(k, (0, 0, 0), (0, -2.0, 0), .024, "steel", 10); k.lathe([(0, -.09), (.12, -.09), (.12, .09), (0, .09)], "brass", (0, -.1, 0), 30, (pi / 2, 0, 0)); A.append(k.done("drive", 0)); k = Kit(); b(k, 0, 0, 0, .34, 6.0, .34, "oak", .02); A.append(k.done("joist", 0)); return A
clear(); A = built()
if STEP == "kit": export(A, "clock.glb")
