"""A small picture gallery cut open along its length, for the FAQ page: one room (placed once for each topic), three frames,
their lamps, and what stands on the floor. Fronts look along -y; a room's back wall is y = 0 and its floor z = 0; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "side", "trim", "cut", "floor", "ceil", "lay", "gilt", "oak", "black", "art", "brass", "lamp", "leather", "stone", "bronze", "cord", "leaf", "pot", "slate", "iron", "linen", "glass"]
b = slab
RW, RH, RD, WT = 9.8, 5.0, 5.6, .4 # a room: wide, high, deep, and the wall between two
def moulding(k, w, h, prof, m):
    """A mitred frame round a w x h opening centred on the origin; prof: (out from the opening, forward from the wall)."""
    C = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i in range(4):
        (ax, az), (bx, bz) = C[i], C[(i + 1) % 4]; L = w if az == bz else h
        k.grid([[(ax * (w / 2 + o), -f, az * (h / 2 + o)), (bx * (w / 2 + o), -f, bz * (h / 2 + o))] for o, f in prof], [[(0, o), (L, o)] for o, f in prof], m)
def frame(k, w, h, m, prof): moulding(k, w, h, prof, m); k.grid([[(-w / 2, -.02, -h / 2), (w / 2, -.02, -h / 2)], [(-w / 2, -.02, h / 2), (w / 2, -.02, h / 2)]], [[(0, 0), (1, 0)], [(0, 1), (1, 1)]], "art")
ORN = [(0, .02), (.004, .035), (.014, .04), (.022, .032), (.045, .05), (.06, .075), (.072, .082), (.084, .078), (.09, .06), (.095, 0)]; FLAT = [(0, .02), (0, .05), (.055, .056), (.06, .05), (.06, 0)]; EDGE = [(0, .02), (.006, .03), (.03, .03), (.032, .05), (.07, .058), (.078, .05), (.08, 0)]
def built():
    A = []; k = Kit(); n = 14; m = 7 # the room
    k.grid([[(-RW / 2 + RW * i / n, 0, .32 + (RH - .32) * j / m) for i in range(n + 1)] for j in range(m + 1)], [[(RW * i / n, .32 + (RH - .32) * j / m) for i in range(n + 1)] for j in range(m + 1)], "wall")
    b(k, 0, -.02, 0, RW, .06, .3, "trim", .012); b(k, 0, -.03, .3, RW, .08, .03, "trim", .012); b(k, 0, -.02, RH - .74, RW, .05, .035, "trim", .01); [b(k, 0, -.06 - .05 * i, RH - .34 + .085 * i, RW, .12 + .1 * i, .085, "trim", .015) for i in range(4)]
    k.grid([[(-RW / 2 + RW * i / n, -RD + RD * j / 8, 0) for i in range(n + 1)] for j in range(9)], [[(RW * i / n, RD * j / 8) for i in range(n + 1)] for j in range(9)], "floor"); b(k, 0, -RD / 2, -.42, RW + WT, RD + .12, .4, "cut", .0)
    lx, ly = 2.9, 1.35; cy = -RD / 2 # the ceiling with a pane of light in it
    for x0, x1, y0, y1 in ((-RW / 2, -lx, -RD, 0), (lx, RW / 2, -RD, 0), (-lx, lx, -RD, cy - ly), (-lx, lx, cy + ly, 0)): k.grid([[(x, y, RH) for x in (x1, (x0 + x1) / 2, x0)] for y in (y0, y1)], [[(x, y) for x in (x1, (x0 + x1) / 2, x0)] for y in (y0, y1)], "ceil")
    k.grid([[(x, y, RH + .3) for x in (lx, -lx)] for y in (cy - ly, cy + ly)], [[(x, y) for x in (lx, -lx)] for y in (cy - ly, cy + ly)], "lay"); [b(k, x, cy, RH - .03, .07, 2 * ly, .33, "trim", .006) for x in (-lx, lx)]; [b(k, 0, y, RH - .03, 2 * lx + .07, .07, .33, "trim", .006) for y in (cy - ly, cy + ly)]; [b(k, -lx + 2 * lx * i / 5, cy, RH + .2, .035, 2 * ly, .06, "iron", 0) for i in range(1, 5)]; b(k, 0, cy, RH + .2, 2 * lx, .035, .06, "iron", 0)
    b(k, 0, cy, RH + .36, RW + WT, RD + .3, .34, "cut", 0); b(k, 0, cy, RH + .7, RW + WT, RD + .5, .1, "slate", .01); b(k, 0, -RD - .16, RH + .62, RW + WT, .16, .3, "trim", .03) # roof, and a lantern on it
    b(k, 0, cy, RH + .8, 6.2, 3.1, .3, "slate", .02); g = [[(-3.0, cy - 1.45, RH + 1.1), (3.0, cy - 1.45, RH + 1.1)], [(-2.6, cy, RH + 2.0), (2.6, cy, RH + 2.0)], [(-3.0, cy + 1.45, RH + 1.1), (3.0, cy + 1.45, RH + 1.1)]]; k.grid(g, [[(0, i), (6, i)] for i in range(3)], "glass"); [rod(k, (-3 + 6 * i / 8, cy - 1.45, RH + 1.1), (-2.6 + 5.2 * i / 8, cy, RH + 2.0), .025, "iron", 5) for i in range(9)]; rod(k, (-2.6, cy, RH + 2.0), (2.6, cy, RH + 2.0), .035, "iron", 6)
    A.append(k.done("room", 12, .8)); k = Kit() # the wall between two rooms, its door 1.7 wide near the back
    d0, d1, dh = -3.1, -1.4, 3.0
    for x, s in ((-WT / 2, -1), (WT / 2, 1)):
        for y0, y1, z0, z1 in ((-RD, d0, 0, RH), (d1, 0, 0, RH), (d0, d1, dh, RH)): p = [[(x, y, z) for y in ((y0, y1) if s > 0 else (y1, y0))] for z in (z0, z1)]; k.grid(p, [[(v[1], v[2]) for v in r] for r in p], "side")
        b(k, x + s * .02, (-RD + d0) / 2, 0, .05, d0 + RD, .3, "trim", .01); b(k, x + s * .02, d1 / 2, 0, .05, -d1, .3, "trim", .01); [b(k, x + s * .025, y, 0, .06, .2, dh + .1, "trim", .015) for y in (d0 - .06, d1 + .06)]; b(k, x + s * .04, (d0 + d1) / 2, dh, .1, d1 - d0 + .5, .24, "trim", .02); b(k, x + s * .06, (d0 + d1) / 2, dh + .24, .16, d1 - d0 + .66, .07, "trim", .02)
        [b(k, x + s * (.06 + .05 * i), -RD / 2, RH - .34 + .085 * i, .12 + .1 * i, RD, .085, "trim", .015) for i in range(4)]
    b(k, 0, (d0 + d1) / 2, dh - .02, WT, d1 - d0, .04, "trim", 0); [b(k, 0, y, 0, WT, .04, dh, "trim", 0) for y in (d0, d1)]; b(k, 0, (d0 + d1) / 2, -.005, WT, d1 - d0, .015, "stone", 0); b(k, 0, -RD - .03, -.42, WT, .06, RH + 1.12, "cut", 0); A.append(k.done("between", 12, .8)); k = Kit()
    frame(k, 1.15, 1.5, "gilt", ORN); A.append(k.done("tall0", 0)); k = Kit(); frame(k, 1.15, 1.5, "oak", FLAT); A.append(k.done("tall1", 0)); k = Kit(); frame(k, 1.15, 1.5, "black", EDGE); A.append(k.done("tall2", 0)); k = Kit(); frame(k, 1.5, .98, "gilt", ORN); A.append(k.done("wide0", 0)); k = Kit(); frame(k, 1.5, .98, "oak", FLAT); A.append(k.done("wide1", 0)); k = Kit(); frame(k, 1.5, .98, "black", EDGE); A.append(k.done("wide2", 0)); k = Kit()
    k.box((0, -.02, -.02), (.09, .02, .07), "brass", (0, 0, 0), .005); k.tube([(0, -.02, 0), (0, -.12, .07), (0, -.22, .07), (0, -.26, .035)], .008, "brass", 7); k.tube([(-.26, -.27, .02), (.26, -.27, .02)], .024, "brass", 12); k.box((0, -.262, -.004), (.48, .02, .012), "lamp", (.5, 0, 0), 0); A.append(k.done("plamp", 0)); k = Kit() # a lamp over a picture
    # ---- on the floor ----
    k.box((0, 0, .41), (1.9, .56, .1), "leather", (0, 0, 0), .035, 3); b(k, 0, 0, .3, 1.8, .5, .07, "oak", .01); [b(k, x, y, 0, .06, .06, .31, "oak", .008) for x in (-.84, .84) for y in (-.19, .19)]; [k.lathe([(0, .458), (.013, .459), (.0, .464)], "brass", (-.7 + .35 * i, y, 0), 8) for i in range(5) for y in (-.12, .12)]; A.append(k.done("bench", 10, .4)); k = Kit()
    k.lathe([(.16, 0), (.16, .015), (.13, .03), (.03, .045), (.022, .06), (.022, .86), (.035, .88), (.035, .92), (.02, .94), (.036, .965), (.02, .995), (0, 1.0)], "brass", seg=20); A.append(k.done("post", 0)); k = Kit(); k.tube([(-.62 + 1.24 * i / 12, 0, .9 - .2 * (1 - ((i - 6) / 6) ** 2)) for i in range(13)], .017, "cord", 8); A.append(k.done("rope", 0)); k = Kit()
    b(k, 0, 0, 0, .56, .56, .06, "stone", .008); b(k, 0, 0, .06, .46, .46, 1.0, "stone", .006); b(k, 0, 0, 1.06, .52, .52, .04, "stone", .008); A.append(k.done("plinth", 10, .4)); k = Kit() # three small bronzes: a knot, a pair, a rising curl
    P = [(.17 * (math.sin(t) + 2 * math.sin(2 * t)) / 2, .17 * -math.sin(3 * t) * .8, .36 + .17 * (math.cos(t) - 2 * math.cos(2 * t)) / 2) for t in [2 * pi * i / 90 for i in range(91)]]; k.tube(P, .042, "bronze", 12); b(k, 0, 0, 0, .2, .2, .05, "black", .005); rod(k, (0, 0, .05), (0, 0, .2), .012, "iron", 6); A.append(k.done("bronze0", 0)); k = Kit()
    k.lathe([(0, 0), (.1, .0), (.075, .05), (.05, .22), (.085, .42), (.06, .55), (.075, .64), (.05, .74), (0, .76)], "bronze", (-.09, 0, 0), 26, (0, .08, 0)); k.lathe([(0, 0), (.085, 0), (.065, .05), (.045, .18), (.07, .34), (.05, .45), (.062, .53), (.04, .61), (0, .63)], "bronze", (.10, -.02, 0), 26, (0, -.1, 0)); A.append(k.done("bronze1", 0)); k = Kit()
    k.tube([(.02 + .20 * (i / 40) ** .8 * math.cos(i * .22), .20 * (i / 40) ** .8 * math.sin(i * .22) * .5, .04 + .72 * i / 40) for i in range(41)], lambda t: .06 * (1 - .8 * t), "bronze", 12); b(k, 0, 0, 0, .24, .24, .05, "black", .005); A.append(k.done("bronze2", 0)); k = Kit(); R = random.Random(3)
    k.lathe([(.17, 0), (.22, .1), (.25, .36), (.27, .38), (.27, .42), (.235, .42), (.22, .36), (0, .35)], "pot", seg=30); [k.tube([(0, 0, .3), (R.uniform(-.1, .1), R.uniform(-.1, .1), .9), (q[0] * .5, q[1] * .5, q[2])], .012, "oak", 5) for q in ((.3, .1, 1.5), (-.25, .2, 1.7), (.05, -.3, 1.4))]
    for i in range(46):
        a = R.uniform(0, 2 * pi); u = R.random(); r = .16 + .34 * math.sin(pi * u) ** .7 * R.uniform(.5, 1); z = .75 + 1.2 * u; L = R.uniform(.24, .36); wd = L * .42; c, s = math.cos(a), math.sin(a); dz = R.uniform(-.25, .5)
        k.grid([[(c * (r + L * t) - s * wd * v * math.sin(pi * (.12 + .86 * t)), s * (r + L * t) + c * wd * v * math.sin(pi * (.12 + .86 * t)), z + dz * L * t - .35 * L * t * t + .03 * abs(v)) for v in (-1, 0, 1)] for t in (0, .33, .66, 1)], [[(v, t) for v in (0, .5, 1)] for t in (0, .33, .66, 1)], "leaf")
    A.append(k.done("plant", 6, .5)); k = Kit() # an easel with a canvas nobody has painted yet
    for x in (-1, 1): rod(k, (x * .42, -.1, 0), (x * .1, .1, 2.15), .022, "oak", 6)
    rod(k, (0, .75, 0), (0, .12, 1.95), .02, "oak", 6); k.box((0, -.05, .72), (1.0, .09, .035), "oak", (0, 0, 0), .006); k.box((0, .07, 1.8), (.3, .03, .05), "oak", (0, 0, 0), .006); k.box((0, .02, 1.33), (1.3, .035, 1.15), "linen", (-.09, 0, 0), .006); A.append(k.done("easel", 0)); k = Kit(); chair(k, 0, 0, pi, "oak", "leather"); A.append(k.done("chair", 6, .4)); k = Kit()
    for i, (w, h, m_) in enumerate(((1.0, 1.3, "oak"), (.8, 1.05, "gilt"), (1.2, .85, "black"))): k.box((.1 * i, -.16 - .09 * i, h / 2 + .01), (w, .035, h), "linen", (-.12, 0, 0), .004); [k.box((.1 * i + x * w / 2, -.16 - .09 * i, h / 2 + .01), (.05, .05, h + .05), m_, (-.12, 0, 0), .006) for x in (-1, 1)]; [k.box((.1 * i, -.16 - .09 * i - z * .12 * h / 2, h / 2 + .01 + z * h / 2), (w + .05, .05, .05), m_, (-.12, 0, 0), .006) for z in (-1, 1)]
    A.append(k.done("leaning", 6, .4)); return A
clear(); A = built()
if STEP == "kit": export(A, "gallery.glb")
