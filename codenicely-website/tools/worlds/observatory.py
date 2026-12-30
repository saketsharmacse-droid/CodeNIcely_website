"""An observatory on the Moon for the Global Impact page: a round building with a dome that opens in a slot, the telescope that
stands in it, what an observer keeps about them, and what stands outside. The dome's middle is the origin, the floor z = 0, the
slot opens to +y and the door is at -y; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["enamel", "skin", "liner", "rib", "green", "brass", "steel", "iron", "dark", "bore", "lens", "port", "warm", "lamp", "floor", "oak", "leather", "paper", "chart", "drawer", "cell", "grey", "tyre", "chrome", "rock"]
b = slab; R, H, W = 5.0, 2.7, .95; cos, sin = math.cos, math.sin
def turned(k, prof, m, y0=0, x=0, z=0, seg=48): k.lathe(prof, m, (x, y0, z), seg, (-pi / 2, 0, 0)) # profile (radius, along +y)
def onball(r, a, t): return (r * cos(a), r * sin(a) * cos(t), H + r * sin(a) * sin(t)) # a: from the side pole, t: from the slot's foot over the top
def skin(k, r, a, t, m, flip=0):
    P = [[onball(r, x, y) for y in t] for x in a]; U = [[(y * r, x * r) for y in t] for x in a]; k.grid(P[::-1] if flip else P, U[::-1] if flip else U, m)
def lin(p, q, n): return [p + (q - p) * i / n for i in range(n + 1)]
def sweep(k, secs, m):
    P = [s + s[:1] for s in secs]; L = 0; U = []
    for i, s in enumerate(P):
        if i: L += (Vector(s[0]) - Vector(P[i - 1][0])).length
        U.append([(j * .06, L) for j in range(len(s))])
    k.grid(P, U, m)
def built():
    A = []; k = Kit(); a0 = math.acos(W / R); back = math.radians(114); sill = math.radians(7)
    for r, m, f in ((R, "liner", 0), (R + .15, "skin", 1)): # the dome, in two shells; the slot is left open
        skin(k, r, lin(.012, a0, 14), lin(0, pi, 40), m, f); skin(k, r, lin(pi - a0, pi - .012, 14), lin(0, pi, 40), m, f); skin(k, r, lin(a0, pi - a0, 5), lin(back, pi, 16), m, f); skin(k, r, lin(a0, pi - a0, 5), lin(0, sill, 2), m, f)
    for s in (0, 1): # what frames the slot, and the two shutters drawn aside
        x0, x1 = (W - .02, W + .07) if not s else (-W - .07, -W + .02)
        def at(x, r, t): q = math.sqrt(r * r - x * x); return (x, q * cos(t), H + q * sin(t))
        sweep(k, [[at(x0, R - .09, t), at(x1, R - .09, t), at(x1, R + .27, t), at(x0, R + .27, t)] for t in lin(sill, back, 36)], "rib")
        c0, c1 = (W + .10, W + 1.12) if not s else (-W - 1.12, -W - .10); xs = lin(c0, c1, 4); sweep(k, [[at(x, R + .23, t) for x in xs] + [at(x, R + .29, t) for x in xs[::-1]] for t in lin(sill + .02, back, 36)], "skin")
    for t in (sill, back): sweep(k, [[(x, (R + d) * cos(t + e), H + (R + d) * sin(t + e)) for d, e in ((-.09, -.012), (-.09, .012), (.27, .012), (.27, -.012))] for x in lin(-W, W, 6)], "rib")
    for i in range(17): # ribs over the top, and rings across them
        t = pi * i / 16
        if t > back: sweep(k, [[(onball(r, a, t + e)) for r, e in ((R + .01, -.007), (R + .01, .007), (R - .085, .007), (R - .085, -.007))] for a in lin(.1, pi - .1, 30)], "rib")
        else:
            for a1, a2 in ((.1, a0), (pi - a0, pi - .1)): sweep(k, [[(onball(r, a, t + e)) for r, e in ((R + .01, -.007), (R + .01, .007), (R - .085, .007), (R - .085, -.007))] for a in lin(a1, a2, 12)], "rib")
    for x in (2.1, 3.3, 4.3):
        for s in (-1, 1): q = lambda r: math.sqrt(r * r - x * x); sweep(k, [[(s * x + e, q(r) * cos(t), H + q(r) * sin(t)) for r, e in ((R + .01, -.03), (R + .01, .03), (R - .06, .03), (R - .06, -.03))] for t in lin(0, pi, 40)], "rib")
    k.lathe([(R + .2, H - .16), (R + .26, H - .14), (R + .26, H + .02), (R + .16, H + .05)], "rib", seg=80); k.lathe([(R + .0, H - .02), (R - .20, H - .02), (R - .20, H - .10), (R - .0, H - .10)], "brass", seg=96) # skirt outside, toothed ring inside
    for i in range(150): a = 2 * pi * i / 150; k.box((cos(a) * (R - .225), sin(a) * (R - .225), H - .06), (.05, .1, .07), "brass", (0, 0, a), 0)
    A.append(k.done("dome", 10, .35)); k = Kit()
    # ---- the drum it turns on ----
    k.lathe([(R, 1.08), (R, H - .12)], "liner", seg=80); k.lathe([(R - .02, 0), (R - .02, 1.0)], "green", seg=80); k.lathe([(R + .0, 1.12), (R - .06, 1.11), (R - .07, 1.03), (R - .02, 1.0)], "brass", seg=80); k.lathe([(R - .02, .16), (R - .06, .15), (R - .06, 0)], "dark", seg=80)
    k.lathe([(R + .42, -.4), (R + .42, .14), (R + .36, .2), (R + .15, .2), (R + .15, H - .1)], "skin", seg=80); k.lathe([(R + .15, 1.7), (R + .19, 1.69), (R + .19, 1.6), (R + .15, 1.59)], "rib", seg=80)
    k.lathe([(R, 0), (3.2, 0), (1.3, 0), (0, 0)], "floor", seg=80); k.lathe([(3.55, .001), (3.56, .006), (3.62, .006), (3.63, .001)][::-1], "brass", seg=96); k.lathe([(1.12, .001), (1.13, .006), (1.17, .006), (1.18, .001)][::-1], "brass", seg=64)
    for i in range(16):
        a = -pi / 2 + 2 * pi * (i + .5) / 16; k.box((cos(a) * (R + .16), sin(a) * (R + .16), 1.4), (.07, .16, 2.4), "rib", (0, 0, a), .01); k.box((cos(a) * (R - .03), sin(a) * (R - .03), 1.85), (.05, .10, 1.45), "rib", (0, 0, a), .008); k.lathe([(0, -.07), (.05, -.07), (.05, .07), (0, .07)][::-1][::-1], "steel", (cos(a) * (R - .12), sin(a) * (R - .12), H - .17), 12, (0, pi / 2, a))
        if i % 2 == 0 and i not in (0, 15):
            c = a + pi / 16 * 1; X, Y, rot = cos(c), sin(c), (pi / 2, 0, c + pi / 2)
            for r0, sgn in ((R + .15, 1), (R, -1)):
                rr = (pi / 2, 0, c + pi / 2) if sgn > 0 else (pi / 2, 0, c - pi / 2); k.lathe([(.47, -.02), (.47, .05), (.44, .075), (.38, .075), (.355, .05), (.355, .0)], "brass" if sgn < 0 else "rib", (X * r0, Y * r0, 1.92), 40, rr); k.lathe([(.36, .015), (0, .015)], "port", (X * r0, Y * r0, 1.92), 40, rr)
                for j in range(10): u = 2 * pi * j / 10; q = Vector((cos(u) * .415, sin(u) * .415, .075)); k.lathe([(.016, 0), (.014, .012), (0, .014)], "steel", Matrix.Translation((X * r0, Y * r0, 1.92)) @ (Euler(rr).to_matrix() @ q), 8, rr)
    # the way in: a short porch with a round-topped door
    for y0, y1, m in ((-R - 2.2, -R - .02, "skin"),):
        T = lin(0, pi, 16); sec = lambda w, h, y: [(w, y, -.35)] + [(w * cos(t), y, h + w * sin(t)) for t in T] + [(-w, y, -.35)]
        P = [sec(1.02, 1.35, y0), sec(1.02, 1.35, y1)]; k.grid(P, [[(i * .3, y) for i in range(len(P[0]))] for y in (0, 2.2)], m); P = [sec(.8, 1.35, y0 + .1), sec(.8, 1.35, y0), sec(1.02, 1.35, y0)]; k.grid(P, [[(i * .3, y) for i in range(len(P[0]))] for y in (0, .1, .3)], "rib")
        for y in (y0 + .02, (y0 + y1) / 2): P = [sec(1.03, 1.35, y), sec(1.09, 1.35, y), sec(1.09, 1.35, y + .1), sec(1.03, 1.35, y + .1)]; k.grid(P, [[(i * .3, j * .05) for i in range(len(P[0]))] for j in range(4)], "rib")
        P = [sec(.82, 1.35, y0 + .1), sec(.42, 1.35, y0 + .1), sec(.0, 1.35, y0 + .1)]; k.grid(P[:3], [[(i * .2, j * .4) for i in range(len(P[0]))] for j in range(3)], "green"); k.lathe([(.33, 0), (.33, .05), (.29, .07), (.25, .05), (.25, .02)], "brass", (0, y0 + .1, 1.55), 36, (pi / 2, 0, 0)); k.lathe([(.26, .02), (0, .02)], "warm", (0, y0 + .1, 1.55), 30, (pi / 2, 0, 0)); rod(k, (-.42, y0 + .02, .75), (-.42, y0 + .02, 1.15), .02, "brass", 8); [k.box((-.42, y0 + .06, z), (.03, .08, .03), "brass", (0, 0, 0), .004) for z in (.77, 1.13)]
        k.lathe([(0, 0), (.09, 0), (.1, .03), (.08, .05), (0, .06)], "iron", (0, y0 - .06, 2.62), 20); k.lathe([(.07, -.1), (.075, -.03), (.07, 0), (0, 0)][::1], "lamp", (0, y0 - .06, 2.62), 18); k.box((0, y0 + .0, 2.66), (.05, .16, .05), "iron", (0, 0, 0), .006)
        for i in range(3): b(k, 0, y0 - .25 - .34 * i, -.16 - .15 * i, 1.9 - .02 * i, .4, .12, "steel", .012)
        for s in (-1, 1): rod(k, (s * .95, y0 - .15, -.1), (s * .95, y0 - .15, .85), .02, "steel", 8); rod(k, (s * .95, y0 - 1.05, -.55), (s * .95, y0 - 1.05, .42), .02, "steel", 8); rod(k, (s * .95, y0 - .15, .85), (s * .95, y0 - 1.05, .42), .022, "brass", 8)
    A.append(k.done("drum", 8, .8)); k = Kit()
    # ---- the pier and the fork ----
    k.lathe([(0, 0), (.82, 0), (.82, .06), (.78, .09), (.56, .12), (.48, .2), (.40, .5), (.37, 1.1), (.40, 1.42), (.52, 1.52), (.56, 1.56), (.56, 1.62), (0, 1.62)][::1], "green", seg=48); k.lathe([(.60, 1.63), (.66, 1.63), (.67, 1.66), (.66, 1.70), (.3, 1.71)], "brass", (0, 0, 0), 64); k.lathe([(.42, .52), (.44, .53), (.44, .58), (.415, .59)], "brass", seg=48)
    for i in range(12): a = 2 * pi * i / 12; k.lathe([(0, 0), (.032, 0), (.032, .03), (.02, .045), (0, .046)][1:], "steel", (cos(a) * .69, sin(a) * .69, .085), 6)
    b(k, 0, 0, 1.70, 1.52, .62, .2, "green", .05, (0, 0, 0))
    for s in (-1, 1):
        S = [(1.88, .30, .10), (2.2, .23, .085), (2.6, .185, .075), (2.86, .20, .085)]; sweep(k, [[(s * .64 + x, y, z) for x, y in ((-t, -w), (t, -w), (t, w), (-t, w))] for z, w, t in S], "green"); k.lathe([(.0, -.09), (.235, -.09), (.25, -.07), (.25, .07), (.235, .09), (0, .09)], "green", (s * .64, 0, 2.9), 36, (0, pi / 2, 0)); k.lathe([(0, .0), (.13, .0), (.13, .03), (.10, .05), (.05, .055), (0, .055)][1:], "brass", (s * .73, 0, 2.9), 30, (0, s * pi / 2, 0))
    k.lathe([(0, 0), (.055, 0), (.055, .5), (0, .5)][1:], "steel", (.86, -.3, 2.42), 18, (-pi / 2, 0, 0)); b(k, .78, -.02, 2.34, .2, .14, .16, "iron", .015)
    A.append(k.done("fork", 14, .6)); k = Kit()
    # ---- the telescope, its axis along +y through its pivot ----
    turned(k, [(.365, -2.02), (.365, -1.0), (.365, 0), (.365, 1.4), (.365, 2.3)], "enamel"); turned(k, [(.33, 2.95), (.33, 2.2), (.315, 1.4), (.315, 0), (.315, -2.0)], "bore")
    for y in (-1.45, -.8, .0, .75, 1.5): turned(k, [(.315, y), (.27, y + .005), (.315, y + .01)], "bore")
    turned(k, [(.365, 2.28), (.43, 2.30), (.44, 2.34), (.44, 2.46), (.43, 2.48), (.42, 2.49), (.42, 2.96), (.435, 2.97), (.435, 3.02), (.40, 3.03), (.33, 3.0), (.33, 2.9)], "brass"); turned(k, [(.33, 2.62), (.28, 2.66), (.18, 2.695), (0, 2.71)], "lens")
    for y in (-1.98, -1.35, -.42, .42, 1.2, 1.9): turned(k, [(.36, y - .05), (.395, y - .045), (.40, y - .03), (.40, y + .03), (.395, y + .045), (.36, y + .05)], "brass")
    turned(k, [(.36, -.30), (.45, -.30), (.47, -.28), (.47, .28), (.45, .30), (.36, .30)], "green")
    for s in (-1, 1): k.lathe([(0, 0), (.09, 0), (.09, .12), (0, .12)][1:], "steel", (s * .46, 0, 0), 24, (0, s * pi / 2, 0))
    n = 110; k.lathe([(.05, -.012), (.40, -.012), (.42, -.01), (.42, .01), (.40, .012), (.05, .012)], "brass", (.875, 0, 0), 72, (0, pi / 2, 0)); [k.box((.875, cos(2 * pi * i / n) * .428, sin(2 * pi * i / n) * .428), (.02, .02, .011), "brass", (2 * pi * i / n, 0, 0), 0) for i in range(n)] # setting circle, toothed
    for s in (-1, 1): # guide telescopes and long rods beside the tube
        r = .075 if s < 0 else .055; x, z = s * .30, .42; turned(k, [(0, -2.25), (.028, -2.25), (.03, -2.12), (.04, -2.1), (.04, -1.9), (r, -1.86), (r, 1.05), (r * 1.25, 1.08), (r * 1.25, 1.4), (r, 1.41)], "enamel" if s < 0 else "brass", x=x, z=z, seg=24); turned(k, [(r * 1.1, 1.36), (0, 1.37)], "lens", x=x, z=z, seg=20)
        for y in (-1.35, .42): b(k, x * .88, y, .28, .12, .05, .16, "brass", .01)
    for x, z in ((-.43, -.1), (.43, -.16)): rod(k, (x, -2.2, z), (x, 1.2, z), .012, "brass", 8); [b(k, x * .94, y, z - .02, .08, .05, .04, "brass", .005) for y in (-1.98, -.42, 1.2)]
    A.append(k.done("tube", 12, .5)); k = Kit()
    turned(k, [(0, -2.12), (.13, -2.12), (.15, -2.1), (.30, -2.05), (.37, -2.03), (.37, -1.99)], "enamel"); turned(k, [(.13, -2.38), (.142, -2.37), (.142, -2.12), (.16, -2.1)], "brass"); turned(k, [(0, -2.62), (.10, -2.62), (.10, -2.37), (.13, -2.375)], "steel"); turned(k, [(0, -2.78), (.034, -2.785), (.045, -2.77), (.045, -2.72), (.036, -2.70), (.036, -2.66), (.07, -2.65), (.07, -2.61)], "brass"); turned(k, [(0, -2.787), (.026, -2.787)], "lens")
    for s in (-1, 1): k.lathe([(0, 0), (.016, 0), (.016, .12), (0, .12)][1:], "steel", (s * .13, -2.27, -.05), 12, (0, s * pi / 2, 0)); k.lathe([(.0, 0), (.055, 0), (.062, .008), (.062, .03), (.055, .038), (0, .04)][1:], "brass", (s * .235, -2.27, -.05), 28, (0, s * pi / 2, 0))
    for i in range(3): # hand wheels round the eye end
        a = pi * 1.5 + (i - 1) * 1.0; c = (cos(a) * .31, -2.2, sin(a) * .31); rod(k, (c[0], -2.3, c[2]), (c[0], -1.98, c[2]), .011, "steel", 8); k.lathe([(.075, -.007), (.085, -.007), (.085, .007), (.075, .007), (.075, -.007)], "dark", (c[0], -2.31, c[2]), 28, (pi / 2, 0, 0)); [rod(k, (c[0], -2.31, c[2]), (c[0] + cos(u) * .078, -2.31, c[2] + sin(u) * .078), .006, "brass", 6) for u in (0, pi / 2, pi, pi * 1.5)]
    A.append(k.done("eyeend", 12, .3)); k = Kit()
    k.lathe([(.0, 0), (.03, 0), (.03, .07), (0, .07)][1:], "brass", (0, 0, 0), 14, (0, pi / 2, 0)); P = [(.05, cos(2 * pi * i / 40) * .17, sin(2 * pi * i / 40) * .17) for i in range(41)]; k.tube(P, .013, "dark", 8); [rod(k, (.05, 0, 0), (.05, cos(a) * .165, sin(a) * .165), .009, "brass", 8) for a in (0, pi / 2, pi, 1.5 * pi)]; rod(k, (.05, .17, 0), (.14, .17, 0), .014, "oak", 10); A.append(k.done("hand", 0)); k = Kit()
    # ---- what an observer keeps about them ----
    for s in (-1, 1): # the steps to the eyepiece, on wheels
        rod(k, (s * .34, -.55, .05), (s * .34, .35, 1.5), .024, "oak", 8); rod(k, (s * .34, .42, .05), (s * .34, .36, 1.5), .024, "oak", 8); rod(k, (s * .34, -.35, .36), (s * .34, .40, .36), .016, "oak", 8); [k.lathe([(0, -.02), (.045, -.02), (.045, .02), (0, .02)], "dark", (s * .34, y, .045), 16, (0, pi / 2, 0)) for y in (-.55, .42)]
    for i in range(4): z = .3 + .3 * i; b(k, 0, -.55 + .9 * (z - .05) / 1.45 + .08, z, .72, .26, .035, "oak", .006)
    b(k, 0, .36, 1.44, .76, .3, .04, "leather", .015); A.append(k.done("steps", 14, .4)); k = Kit()
    b(k, 0, 0, .74, 1.7, .74, .045, "oak", .008); [b(k, s * .62, .02, .06, .4, .62, .67, "oak", .008) for s in (-1, 1)]; [(b(k, s * .62, -.30, .09 + .21 * j, .36, .03, .19, "drawer", .005), k.lathe([(0, 0), (.014, 0), (.02, .02), (0, .026)][1:], "brass", (s * .62, -.315, .185 + .21 * j), 12, (pi / 2, 0, 0))) for s in (-1, 1) for j in range(3)]
    b(k, -.12, -.06, .785, .62, .46, .003, "paper", 0, (0, 0, .06)); b(k, .10, .02, .789, .5, .4, .003, "chart", 0, (0, 0, -.12)); b(k, -.62, .1, .785, .22, .3, .05, "leather", .006, (0, 0, .1)); b(k, -.60, .11, .835, .2, .27, .04, "green", .006, (0, 0, -.05))
    k.lathe([(0, 0), (.10, 0), (.10, .015), (.03, .03), (.012, .05), (.012, .38), (0, .38)][1:], "brass", (.62, .12, .785), 24); k.lathe([(.15, .36), (.135, .42), (.06, .47), (.0, .475)][::1], "green", (.62, .12, .785), 28); k.lathe([(.0, .345), (.04, .355), (.045, .39), (.0, .43)], "lamp", (.62, .12, .785), 14)
    k.lathe([(0, 0), (.09, 0), (.08, .02), (.02, .04), (.015, .10), (0, .1)][1:], "brass", (.28, .22, .785), 20); k.lathe([(0, -.13), (.05, -.12), (.092, -.092), (.12, -.05), (.13, 0), (.12, .05), (.092, .092), (.05, .12), (0, .13)], "chart", (.28, .22, 1.02), 24); A.append(k.done("desk", 14, .35)); k = Kit(); chair(k, 0, 0, 0, "oak", "leather"); A.append(k.done("chair", 10, .3)); k = Kit()
    b(k, 0, 0, 0, 1.3, .52, .08, "dark", .01); b(k, 0, 0, .08, 1.3, .54, 1.02, "oak", .01); b(k, 0, 0, 1.10, 1.38, .6, .045, "oak", .01); [(b(k, x, -.275, .12 + .119 * j, .6, .02, .108, "drawer", .004), b(k, x, -.292, .16 + .119 * j, .12, .012, .02, "brass", .003)) for x in (-.32, .32) for j in range(8)]; [b(k, -.4 + .05 * i, .06, 1.145, .042, .22, .2 + .03 * ((i * 7) % 4), ("leather", "green", "oak", "dark")[(i * 3) % 4], .004) for i in range(9)]; k.lathe([(0, 0), (.1, 0), (.1, .02), (.03, .05), (.02, .16), (.07, .2), (.07, .24), (0, .24)][1:], "brass", (.35, 0, 1.145), 20); A.append(k.done("cabinet", 12, .35)); k = Kit()
    k.lathe([(0, 0), (.0, 0), (.30, 0), (.30, .05), (.26, .07), (.25, .05)][2:], "brass", (0, 0, 0), 40, (pi / 2, 0, 0)); k.lathe([(.255, .04), (0, .04)], "paper", (0, 0, 0), 40, (pi / 2, 0, 0)); [k.box((sin(2 * pi * i / 12) * .21, -.043, cos(2 * pi * i / 12) * .21), (.012, .003, .05 if i % 3 else .07), "dark", (0, 2 * pi * i / 12, 0), 0) for i in range(12)]; k.box((.05, -.046, .06), (.014, .004, .17), "dark", (0, .7, 0), 0); k.box((-.06, -.049, .05), (.010, .004, .2), "dark", (0, -.88, 0), 0); A.append(k.done("clock", 0)); k = Kit()
    b(k, 0, 0, 0, 1.12, .03, .82, "oak", .006); k.grid([[(x, -.018, z) for x in (-.52, .52)] for z in (.04, .78)], [[(x, z) for x in (0, 1)] for z in (0, 1)], "chart"); A.append(k.done("framed", 0)); k = Kit()
    k.lathe([(0, 0), (.05, 0), (.05, -.02), (.008, -.03), (.008, -.42), (.03, -.44), (.16, -.53), (.165, -.545), (.155, -.545), (.03, -.46)][::-1], "green", seg=30); k.lathe([(0, -.585), (.035, -.565), (.045, -.53), (.03, -.48), (0, -.47)], "lamp", seg=16); A.append(k.done("hang", 0)); k = Kit()
    # ---- outside ----
    k.lathe([(0, 0), (.16, 0), (.16, .03), (.05, .05), (.04, .62), (0, .62)][1:], "iron", seg=16); k.lathe([(.055, .62), (.06, .64), (.06, .72), (.055, .74), (0, .74)], "lamp", seg=16); k.lathe([(.09, .74), (.1, .755), (.02, .80), (0, .805)], "iron", seg=16); A.append(k.done("bollard", 8, .2)); k = Kit()
    k.lathe([(0, 0), (.55, 0), (.55, .1), (.2, .16), (.12, .3), (.10, 2.2), (0, 2.2)][1:], "grey", seg=24); D = [(0.001, 0), (.5, .045), (1.0, .18), (1.5, .41), (1.9, .66)]; M_ = (0, -.95, 0); k.lathe(D, "enamel", (0, .1, 2.6), 44, M_ if 0 else (.95, 0, 0)); k.lathe([(r, z - .04) for r, z in D][::-1], "grey", (0, .1, 2.6), 44, (.95, 0, 0)); E = Euler((.95, 0, 0)).to_matrix(); O = Vector((0, .1, 2.6)); tip = O + E @ Vector((0, 0, 1.35))
    for i in range(3): a = 2 * pi * i / 3 + .5; rod(k, O + E @ Vector((cos(a) * 1.55, sin(a) * 1.55, .43)), tip, .018, "steel", 6)
    k.lathe([(0, -.12), (.09, -.12), (.12, .06), (0, .08)][1:], "brass", tip, 16, (.95, 0, 0)); b(k, 0, .12, 2.1, .5, .4, .4, "grey", .04); A.append(k.done("dish", 10, .8)); k = Kit()
    rod(k, (0, 0, 0), (0, 0, 1.25), .06, "grey", 10); E = Euler((-.95, 0, 0)).to_matrix().to_4x4(); k.box((0, 0, 1.3), (2.5, 1.5, .05), "grey", (.95, 0, 0), .01); T_ = Matrix.Translation((0, 0, 1.3)) @ Euler((.95, 0, 0)).to_matrix().to_4x4(); P = [[T_ @ Vector((x, y, .03)) for x in (-1.2, 1.2)] for y in (-.7, .7)]; k.grid(P, [[(x, y) for x in (0, 8)] for y in (0, 5)], "cell"); [rod(k, (s * .8, .35, 0), (s * .8, -.05, 1.2), .03, "grey", 8) for s in (-1, 1)]; A.append(k.done("panel", 6, .5)); k = Kit()
    b(k, 0, 0, .52, 1.25, 2.7, .1, "grey", .03); b(k, 0, 1.0, .62, 1.0, .6, .32, "enamel", .06); b(k, 0, -1.05, .62, 1.15, .5, .28, "brass", .03)
    for x in (-.3, .3): b(k, x, -.35, .72, .46, .5, .08, "leather", .03); b(k, x, -.62, .78, .46, .08, .56, "leather", .03, (-.12, 0, 0)); [rod(k, (x + s * .2, -.6, .6), (x + s * .2, -.66, 1.38), .014, "steel", 6) for s in (-1, 1)]
    for x in (-.84, .84):
        for y in (-.95, 1.0): k.lathe([(.18, -.12), (.33, -.12), (.40, -.08), (.41, 0), (.40, .08), (.33, .12), (.18, .12)], "tyre", (x, y, .41), 30, (0, pi / 2, 0)); k.lathe([(0, -.05), (.19, -.05), (.2, 0), (.19, .05), (0, .05)], "chrome", (x, y, .41), 18, (0, pi / 2, 0)); rod(k, (x * .6, y, .55), (x, y, .41), .035, "steel", 8); P = [(x + (.0), y + cos(t) * .50, .41 + sin(t) * .50) for t in lin(.35, pi - .35, 8)]; sweep(k, [[(p[0] - .16, p[1], p[2]), (p[0] + .16, p[1], p[2]), (p[0] + .16, p[1], p[2] + .02), (p[0] - .16, p[1], p[2] + .02)] for p in P], "enamel")
    rod(k, (0, .55, .62), (0, .25, 1.12), .02, "steel", 8); P = [(cos(2 * pi * i / 24) * .15, .22 + sin(2 * pi * i / 24) * .06, 1.13 + sin(2 * pi * i / 24) * .14) for i in range(25)]; k.tube(P, .012, "dark", 6); rod(k, (.42, 1.2, .9), (.42, 1.2, 1.9), .015, "steel", 6); k.lathe([(0, 0), (.12, .02), (.24, .09), (.3, .16)], "enamel", (.42, 1.2, 1.9), 24, (.5, 0, 0)); [k.lathe([(0, 0), (.07, 0), (.075, .03), (0, .035)][1:], "lamp", (s * .36, 1.31, .8), 16, (-pi / 2, 0, 0)) for s in (-1, 1)]; A.append(k.done("rover", 12, .5))
    A.append(rock("rock", 5)); return A
clear(); A = built()
if STEP == "kit": export(A, "observatory.glb")
