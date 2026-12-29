"""A cableway up a mountain for /founder-experience: the hut where it is drawn, the first car on its trestle, one pylon, the working station at the top, and what stands around them."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wood", "plank", "snow", "stone", "iron", "steel", "red", "cream", "glass", "warm", "bulb", "paper", "oak", "rubber", "pine", "bark", "rock", "coat", "coat2", "trouser", "pack", "skin", "brass", "flag", "lampred"]
R = random.Random(4)
def slab(k, P, t, m):
    """A quad with thickness, corners anticlockwise seen from outside."""
    P = [Vector(p) for p in P]; n = (P[1] - P[0]).cross(P[3] - P[0]).normalized() * t; Q = [p - n for p in P]; w = (P[1] - P[0]).length; h = (P[3] - P[0]).length; UV = [(0, 0), (w, 0), (w, h), (0, h)]
    V = lambda p: k.b.verts.new(p); a = [V(p) for p in P]; b = [V(p) for p in Q]; k.face(a, UV, m); k.face(b[::-1], UV[::-1], m)
    for i in range(4): j = (i + 1) % 4; k.face([V(P[j]), V(P[i]), V(Q[i]), V(Q[j])], [(0, 0), (1, 0), (1, t), (0, t)], m)
def roof(k, w, d, z, rise, over, m="wood", snow=.26):
    """Gable roof with its ridge along x, snow on top."""
    for s in (-1, 1):
        P = [(-w / 2 - over, s * (d / 2 + over), z - rise * over / (d / 2)), (w / 2 + over, s * (d / 2 + over), z - rise * over / (d / 2)), (w / 2 + over, 0, z + rise), (-w / 2 - over, 0, z + rise)]
        if s > 0: P = [P[1], P[0], P[3], P[2]]
        slab(k, P, .14, m)
        if snow:
            n = 14; g = []; u = []
            for j in range(7):
                v = j / 6; row = []; ur = []
                for i in range(n + 1):
                    x = (-w / 2 - over - .08) + (w + 2 * over + .16) * i / n; y = s * (d / 2 + over + .06) * (1 - v); zz = z + rise - (rise / (d / 2)) * abs(y); e = min(1, min(i, n - i) * .9 + .15) * min(1, j * .8 + .12); row.append((x if s < 0 else -x, y, zz + snow * e * (.85 + .3 * R.random()))); ur.append((x, v * 3))
                g.append(row); u.append(ur)
            k.grid(g, u, "snow")
def logs(k, x0, x1, y0, y1, z0, z1, gaps=()):
    """Walls of squared logs; `gaps`: (side, a, b, z0, z1)."""
    h = .24; n = round((z1 - z0) / h)
    for i in range(n):
        z = z0 + h * (i + .5); o = .16 if i % 2 else .0
        for side, a, b in (("f", x0 - o, x1 + o), ("b", x0 - o, x1 + o), ("l", y0 - .16 + o, y1 + .16 - o), ("r", y0 - .16 + o, y1 + .16 - o)):
            cut = [(a, b)]
            for s, p, q, u, v in gaps:
                if s == side and u < z < v: cut = [(c, min(d, p)) for c, d in cut if c < p] + [(max(c, q), d) for c, d in cut if d > q]
            for c, d in cut:
                L = d - c; mid = (c + d) / 2
                if L < .1: continue
                if side in "fb": k.box((mid, y0 if side == "f" else y1, z), (L, .2, h * .97), "wood", bev=.02)
                else: k.box((x0 if side == "l" else x1, mid, z), (L, .2, h * .97), "wood", (0, 0, pi / 2), bev=.02)
def hut():
    k = Kit(); w, d = 5.2, 4.0; logs(k, -w / 2, w / 2, -d / 2, d / 2, .3, 2.7, [("f", -1.9, .55, .95, 2.35), ("f", 1.15, 2.1, 0, 2.3)]); k.box((0, 0, .15), (w + .5, d + .5, .3), "stone", bev=.05)
    for x in (-w / 2, w / 2): # gable ends
        s = 1 if x > 0 else -1; P = [(x + s * .1, -s * d / 2, 2.7), (x + s * .1, s * d / 2, 2.7), (x + s * .1, 0, 4.2)]; k.face([k.b.verts.new(p) for p in P], [(0, 0), (d, 0), (d / 2, 1.5)], "plank"); k.face([k.b.verts.new((p[0] - s * .12, p[1], p[2])) for p in P[::-1]], [(0, 0), (d, 0), (d / 2, 1.5)], "plank")
    roof(k, w, d, 2.72, 1.55, .55); k.box((0, 0, .33), (w - .2, d - .2, .05), "oak", bev=0); k.box((1.6, .6, 3.95), (.6, .6, 1.5), "stone", bev=.04); k.box((1.6, .6, 4.76), (.74, .74, .14), "snow", bev=.05)
    for a, b, c, e in (((-1.9 - .04), -d / 2 - .02, 1.65, 1.5), (.59, -d / 2 - .02, 1.65, 1.5)): k.box((a, b, c), (.1, .26, e), "plank", bev=.01)
    k.box((-.675, -d / 2 - .03, .93), (2.65, .32, .08), "plank", bev=.012); k.box((-.675, -d / 2 - .02, 2.38), (2.65, .26, .1), "plank", bev=.012); k.box((-.675, -d / 2, 1.65), (.05, .06, 1.4), "plank", bev=0); k.box((-.675, -d / 2 - .1, 1.0), (2.5, .2, .06), "snow", bev=.03)
    # inside: the desk under the window, a lamp, drawings on the wall, a stove
    k.box((-.7, -1.15, 1.02), (2.1, .85, .06), "oak", bev=.012); [k.box((x, y, .66), (.08, .08, .7), "oak", bev=.01) for x in (-1.66, .26) for y in (-1.5, -.8)]; k.sheet((-.8, -1.15, 1.056), (.95, .6), "paper", .06, n=(4, 3)); k.sheet((-.1, -1.2, 1.057), (.4, .3), "paper", -.25, n=(2, 2)); k.tube([(-.2, -1.3, 1.07), (0, -1.1, 1.07)], .006, "red", 5)
    k.lathe([(0, 0), (.1, 0), (.1, .02), (.02, .03), (.015, .3), (0, .3)], "brass", (.12, -.95, 1.05), 16); k.lathe([(.05, .46), (.14, .3), (.15, .28), (.13, .29), (.04, .45)], "red", (.12, -.95, 1.02), 20); k.lathe([(0, .3), (.05, .32), (.05, .38), (0, .42)], "bulb", (.12, -.95, 1.02), 12)
    k.box((-.7, d / 2 - .13, 1.75), (2.4, .02, 1.1), "warm", bev=0)
    for i in range(6): k.box((-1.6 + (i % 3) * .85, d / 2 - .16, 1.5 + (i // 3) * .52), (.62, .012, .42), "paper", (0, .03 * (i % 3 - 1), 0), bev=0)
    chair(k, -.8, -.35, pi, "plank", "red", .36); k.box((1.65, .6, .8), (.7, .6, .9), "iron", bev=.04); k.box((1.65, .29, .7), (.36, .02, .26), "bulb", bev=0); k.tube([(1.65, .6, 1.2), (1.65, .6, 2.9)], .07, "iron", 10)
    k.box((2.5, -d / 2 - .45, 1.1), (.92, .07, 1.95), "plank", (0, 0, -1.1), bev=.012); k.box((1.6, -d / 2 - .55, .22), (1.5, .8, .16), "stone", bev=.05); k.lathe([(0, 0), (.07, 0), (.08, .16), (0, .22)], "bulb", (.86, -d / 2 - .26, 2.15), 12); k.tube([(.86, -d / 2 - .1, 2.45), (.86, -d / 2 - .26, 2.5), (.86, -d / 2 - .26, 2.37)], .015, "iron", 6)
    for i in range(18): r = .09 + .03 * R.random(); k.lathe([(0, 0), (r, 0), (r, .55), (0, .55)], "bark", (-w / 2 - .25 - .0, -1.4 + (i % 6) * .24, .42 + (i // 6) * .22), 9, (0, -pi / 2, 0))
    return k.done("hut", 14, .7)
def car(k, z=0):
    """A cabin hung under the cable; the cable is at z = 0. About 2.2 m each way."""
    for x in (-.16, .16): k.lathe([(0, -.05), (.17, -.05), (.19, -.03), (.15, 0), (.19, .03), (.17, .05), (0, .05)], "rubber", (0, x * 2, z + .17), 18, (pi / 2, 0, 0))
    k.box((0, 0, z + .16), (.12, .9, .16), "iron", bev=.02); k.tube([(0, 0, z + .12), (.42, 0, z - .1), (.46, 0, z - .8), (0, 0, z - 1.2)], .06, "iron", 8); k.box((0, 0, z - 1.25), (.5, .9, .1), "iron", bev=.02)
    c = z - 2.45; N = 28
    def ring(w, d, zz, r=.38): return [(x, y, zz) for x, y in rrect(w / 2, w / 2, -d / 2, d / 2, r, 6)]
    hull(k, [ring(1.5, 1.7, c - 1.16), ring(1.9, 2.1, c - 1.08), ring(2.06, 2.26, c - .9), ring(2.1, 2.3, c - .28)], "red"); hull(k, [ring(2.12, 2.32, c - .28), ring(2.12, 2.32, c - .2)], "cream", caps=False)
    hull(k, [ring(2.08, 2.28, c - .2), ring(2.02, 2.22, c + .72)], "glass", caps=False); hull(k, [ring(2.06, 2.26, c + .72), ring(1.98, 2.18, c + .92), ring(1.6, 1.8, c + 1.08), ring(.9, 1.1, c + 1.16)], "red"); hull(k, [ring(1.96, 2.16, c + 1.0, .36), ring(1.8, 2.0, c + 1.16, .34), ring(1.0, 1.2, c + 1.27, .3)], "snow")
    for x, y in ((1.05, 0), (-1.05, 0), (0, 1.15), (0, -1.15)): k.box((x * .99, y * .99, c + .26), (.05 if x else .07, .05 if y else .07, .94), "cream", bev=.01)
    for s in (-1, 1): k.box((0, s * .78, c - .72), (1.6, .4, .08), "oak", bev=.02)
    k.box((-1.1, .5, c - 1.05), (.26, .7, .05), "iron", bev=.01)
def machine():
    A = []; k = Kit(); car(k); A.append(k.done("car", 12, .5)); k = Kit() # the trestle the first car hangs from
    for x in (-1.6, 1.6):
        for s in (-1, 1): k.box((x, s * .95, 1.9), (.2, .2, 4.1), "plank", (s * .28, 0, 0), bev=.02)
        k.box((x, 0, 1.1), (.14, 2.7, .16), "plank", bev=.015)
    k.box((0, 0, 3.86), (4.4, .26, .28), "plank", bev=.03); k.box((0, 0, 4.03), (4.3, .3, .1), "snow", bev=.05); [k.box((-.8 + i * .5, 1.9 + .1 * (i % 2), .1 + .13 * (i // 3)), (2.6, .2, .1), "plank", (0, 0, .1 * (i % 3)), bev=.01) for i in range(6)]
    k.box((2.7, -.6, .85), (1.7, .7, .08), "oak", bev=.015); [k.box((2.7 + x, -.6 + y, .42), (.1, .1, .84), "plank", bev=.012) for x in (-.7, .7) for y in (-.26, .26)]; k.lathe([(0, 0), (.2, 0), (.2, .05), (.08, .06), (.08, .12), (.2, .13), (.2, .18), (0, .18)], "steel", (2.4, -.6, .89), 20); k.box((3.1, -.65, .93), (.5, .08, .06), "steel", (0, 0, .5), bev=.01); k.box((2.8, -.4, .96), (.34, .2, .14), "red", (0, 0, .2), bev=.02)
    A.append(k.done("trestle", 12, .5)); k = Kit() # one pylon, 18 m, cable at its top
    def leg(p, q, r, m="steel"): k.tube([p, q], r, m, 6)
    H = 18; f = lambda z: 1.9 - 1.25 * z / H
    L = [0, 3.6, 6.9, 9.9, 12.6, 15, 17.2]
    for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)): k.box((sx * 1.95, sy * 1.95, .1), (1.0, 1.0, 1.0), "stone", bev=.06); k.box((sx * 1.95, sy * 1.95, .64), (1.0, 1.0, .12), "snow", bev=.05); leg((sx * f(0), sy * f(0), .3), (sx * f(17.2), sy * f(17.2), 17.2), .11)
    for a, b in zip(L, L[1:]):
        A0, B0 = f(a), f(b)
        for i in range(4):
            c = [(1, 1), (-1, 1), (-1, -1), (1, -1)]; p, q = c[i], c[(i + 1) % 4]; z0 = max(a, .3); leg((p[0] * A0, p[1] * A0, z0), (q[0] * B0, q[1] * B0, b), .045); leg((q[0] * A0, q[1] * A0, z0), (p[0] * B0, p[1] * B0, b), .045); leg((p[0] * B0, p[1] * B0, b), (q[0] * B0, q[1] * B0, b), .05)
    k.box((0, 0, 17.45), (7.4, .5, .5), "red", bev=.05); k.box((0, 0, 17.75), (7.2, .46, .12), "snow", bev=.05)
    for x in (-3.1, 3.1):
        k.box((x, 0, 17.62), (.16, 3.0, .2), "iron", bev=.02); [k.lathe([(0, -.05), (.2, -.05), (.22, -.03), (.17, 0), (.22, .03), (.2, .05), (0, .05)], "rubber", (x, y, 17.72), 18, (0, pi / 2, 0)) for y in (-1.2, -.6, 0, .6, 1.2)]
    for i in range(24): k.box((f(i * .7) * .0 + 0, -f(.6 + i * .7) - .06, .8 + i * .7), (.5, .03, .03), "steel", bev=0)
    [k.tube([(x, -f(.5) - .06, .6), (x, -f(17) - .06, 17)], .02, "steel", 4) for x in (-.25, .25)]; k.lathe([(0, 0), (.16, 0), (.16, .24), (.08, .34), (0, .36)], "lampred", (0, 0, 17.8), 14)
    A.append(k.done("pylon", 10, .7)); k = Kit() # the great wheel the cable turns round, lying flat, 6.2 across
    k.lathe([(2.75, -.12), (3.1, -.16), (3.16, -.06), (3.0, 0), (3.16, .06), (3.1, .16), (2.75, .12)], "red", (0, 0, 0), 56); k.lathe([(0, -.3), (.45, -.3), (.45, .3), (0, .3)], "iron", (0, 0, 0), 24)
    for i in range(10): a = 2 * pi * i / 10; k.box((1.6 * math.cos(a), 1.6 * math.sin(a), 0), (2.5, .16, .14), "red", (0, 0, a), bev=.02)
    A.append(k.done("wheel", 10, .4)); return A
def base():
    k = Kit() # the lower landing: timber deck, a frame for the wheel, steps
    k.box((0, 0, .55), (9.4, 7, .18), "plank", bev=.02); [k.box((x, y, .25), (.3, .3, .6), "wood", bev=.02) for x in (-4.3, 0, 4.3) for y in (-3.1, 3.1)]
    for x in (-4.3, 4.3):
        for y in (-2.6, 2.6): k.box((x, y, 3.0), (.3, .3, 5.0), "wood", bev=.03)
        k.box((x, 0, 5.5), (.32, 6.4, .32), "wood", bev=.03); [k.box((x, s * 1.7, 4.6), (.18, 2.2, .18), "wood", (s * .75, 0, 0), bev=.02) for s in (-1, 1)]
    k.box((0, 0, 5.6), (9.2, .4, .4), "wood", bev=.03); k.lathe([(0, 0), (.22, 0), (.22, 1.3), (0, 1.3)], "iron", (0, 0, 4.4), 16)
    for s in (-1, 1): P = [(-5, s * 3.9, 5.75), (5, s * 3.9, 5.75), (5, 0, 7.3), (-5, 0, 7.3)]; slab(k, P if s < 0 else [P[1], P[0], P[3], P[2]], .12, "plank"); Q = [(p[0] * 1.01, p[1] * 1.02, p[2] + .24) for p in P]; slab(k, Q if s < 0 else [Q[1], Q[0], Q[3], Q[2]], .22, "snow")
    for i in range(3): k.box((-3, -3.7 - i * .32, .42 - i * .17), (2, .34, .14), "plank", bev=.015)
    [k.box((x, 3.4, 1.15), (.1, .1, 1.1), "wood", bev=.01) for x in (-4, -2, 0, 2, 4)]; k.box((0, 3.4, 1.7), (8.6, .1, .12), "wood", bev=.02); [k.lathe([(0, 0), (.09, 0), (.1, .2), (0, .27)], "bulb", (x, -3.0, 5.0), 12) for x in (-3.6, 3.6)]
    return k.done("base", 12, .8)
def top():
    """The station at the top: a hall of glass and timber the cars run into, a terrace, a tower with a clock-high lamp."""
    A = []; k = Kit(); W, D = 22, 16
    k.box((0, 0, -3), (W + 8, D + 10, 6.0), "stone", bev=.15); k.box((0, 0, .06), (W + 8.2, D + 10.2, .16), "snow", bev=.06); k.box((0, 0, .2), (W, D, .16), "plank", bev=.03)
    for i in range(6): # portal frames with curved ribs
        y = -D / 2 + D * i / 5; P = [(-W / 2, y, .2), (-W / 2, y, 5.0)] + [(-W / 2 * math.cos(a), y, 5.0 + 4.6 * math.sin(a)) for a in [pi * j / 14 for j in range(1, 14)]] + [(W / 2, y, 5.0), (W / 2, y, .2)]
        k.tube(P, .2, "oak", 6)
    n = 28; g = []; u = []
    for j in range(6):
        y = -D / 2 - 1.2 + (D + 2.4) * j / 5; row = [(W / 2 * 1.04 * math.cos(pi * i / n), y, 5.05 + 4.85 * math.sin(pi * i / n)) for i in range(n + 1)]; g.append(row); u.append([(i * 1.1, j * 3.6) for i in range(n + 1)])
    k.grid(g, u, "plank"); k.grid([r[::-1] for r in [[(p[0], p[1], p[2] - .16) for p in q] for q in g]], u, "oak"); k.grid([[(p[0] * .9, p[1] * 1.0, p[2] + .16 + .22 * math.sin(pi * i / n)) for i, p in enumerate(q)] for q in g], u, "snow")
    for x in (-W / 2, W / 2): k.box((x, 0, 2.6), (.08, D - .4, 4.6), "glass", bev=0); [k.box((x, y, z), (.16, D, .12), "oak", bev=.01) for y, z in ((0, .35), (0, 2.6), (0, 4.9))]; [k.box((x, -D / 2 + D * i / 10, 2.6), (.14, .1, 4.7), "oak", bev=.01) for i in range(1, 10)]
    k.box((0, D / 2 - .2, 3.4), (W - .6, .08, 6.2), "glass", bev=0); [k.box((-W / 2 + W * i / 12, D / 2 - .2, 3.6), (.12, .16, 6.8 if 2 < i < 10 else 5.2), "oak", bev=.01) for i in range(1, 12)]; k.box((0, D / 2 - .2, 3.0), (W, .18, .14), "oak", bev=.01)
    for i in range(8): x = -9 + i * 2.6; k.lathe([(0, 0), (.13, 0), (.16, .2), (0, .3)], "bulb", (x, -D / 2 + 2 + (i % 2) * 6, 7.0 + 1.0 * math.cos((x) / 9)), 12)
    k.box((-8, 2, 1.0), (4.4, 1.0, 1.5), "red", bev=.04); k.box((-8, 2, 1.8), (4.6, 1.2, .08), "oak", bev=.02); [k.box((6.5 + i * 1.6, 3.5, .7), (1.2, .5, .1), "oak", bev=.02) for i in range(3)]; k.box((0, 1.5, 1.4), (6.2, 3.2, 2.4), "cream", bev=.05); k.box((0, -.12, 1.6), (4.6, .04, 1.1), "warm", bev=0)
    # terrace rail and flagpoles
    for x in range(-14, 15, 2): k.tube([(x, -D / 2 - 4.7, .1), (x, -D / 2 - 4.7, 1.15)], .04, "iron", 5)
    k.tube([(-14.6, -D / 2 - 4.7, 1.15), (14.6, -D / 2 - 4.7, 1.15)], .05, "oak", 6); [k.tube([(-14.6, -D / 2 - 4.7, z), (14.6, -D / 2 - 4.7, z)], .02, "iron", 4) for z in (.45, .8)]; [k.tube([(x, -D / 2 - 4.2, 0), (x, -D / 2 - 4.2, 8)], .06, "cream", 7) for x in (-13, -10.5, 10.5, 13)]
    A.append(k.done("station", 12, 1.6)); k = Kit() # a lodge of three floors, lit
    w, d = 11, 8
    k.box((0, 0, 4.2), (w, d, 8.4), "plank", bev=.04); k.box((0, 0, .5), (w + .4, d + .4, 2.4), "stone", bev=.08)
    for s, L in ((1, w), (-1, w)):
        for f0 in range(3):
            for i in range(5): x = -4.2 + i * 2.1; k.box((x, s * (d / 2 + .03), 2.1 + f0 * 2.35), (1.15, .06, 1.35), "warm", bev=0); k.box((x, s * (d / 2 + .05), 1.36 + f0 * 2.35), (1.4, .24, .1), "oak", bev=.01); k.box((x, s * (d / 2 + .06), 2.82 + f0 * 2.35), (1.35, .1, .1), "oak", bev=.01); k.box((x, s * (d / 2 + .07), 2.1 + f0 * 2.35), (.06, .05, 1.35), "oak", bev=0)
        if s < 0: k.box((0, s * (d / 2 + .8), 5.6), (w - .4, 1.5, .14), "oak", bev=.02); k.box((0, s * (d / 2 + 1.5), 6.5), (w - .4, .08, .1), "oak", bev=.02); [k.box((-5.2 + i * .52, s * (d / 2 + 1.5), 6.05), (.1, .04, .9), "oak", bev=0) for i in range(21)]
    for s in (-1, 1): P = [(s * w / 2, -s * d / 2, 8.4), (s * w / 2, s * d / 2, 8.4), (s * w / 2, 0, 11.4)]; k.face([k.b.verts.new(p) for p in P], [(0, 0), (d, 0), (d / 2, 3)], "plank"); k.box((s * (w / 2 + .03), 0, 9.4), (.06, 1.5, 1.3), "warm", bev=0); [k.box((s * (w / 2 + .03), y, 2.1 + f0 * 2.35), (.06, 1.1, 1.35), "warm", bev=0) for f0 in range(3) for y in (-2.2, 2.2)]
    roof(k, w, d, 8.45, 3.1, 1.0, "wood", .45); k.box((3.2, 1.4, 11.2), (.9, .9, 2.4), "stone", bev=.05); A.append(k.done("lodge", 12, 1.0)); return A
def nature():
    A = []
    for name, h, n, s in (("pine_a", 9, 9, 1), ("pine_b", 7, 8, 2)): # tiers of drooping branches with snow on them
        k = Kit(); q = random.Random(s); k.tube([(0, 0, -.6), (0, 0, h * .5), (0, 0, h * .97)], .16, "bark", 6)
        for t in range(n):
            z = h * (.12 + .84 * t / n); r = h * .235 * (1 - t / n) ** .85 + .16; m = 13; a0 = q.random() * 6; ring0 = [(0, 0, z + h * .15)] * (m + 1); o = [(.72 + .45 * q.random()) if i % 2 else (.96 + .22 * q.random()) for i in range(m)]; o.append(o[0])
            mid = [(math.cos(a0 + 2 * pi * i / m) * r * .5 * o[i], math.sin(a0 + 2 * pi * i / m) * r * .5 * o[i], z + h * .055) for i in range(m + 1)]; out = [(math.cos(a0 + 2 * pi * i / m) * r * o[i], math.sin(a0 + 2 * pi * i / m) * r * o[i], z - r * (.28 if i % 2 else .42)) for i in range(m + 1)]
            U = [[(i * .5, v) for i in range(m + 1)] for v in (0, .5, 1)]; k.grid([out, mid, ring0], U, "pine")
        A.append(k.done(name, 10, .8))
    for name, s in (("rock_a", 3), ("rock_b", 8)):
        k = Kit(); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1); q = random.Random(s); ax = [Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized() for _ in range(11)]; lim = [.55 + .35 * q.random() for _ in ax]
        for v in b.verts:
            p = v.co.copy()
            for a, l in zip(ax, lim):
                e = p.dot(a)
                if e > l: p -= a * (e - l)
            v.co = Vector((p.x * 1.3, p.y, p.z * .9 + .2))
        M = {v: k.b.verts.new(v.co) for v in b.verts}; [k.face([M[v] for v in f.verts], [(v.co.x * 1.5 + v.co.y, v.co.z * 1.5 + v.co.y * .4) for v in f.verts], "rock") for f in b.faces]; A.append(k.done(name, 10, .6))
    return A
def people():
    """Two climbers from behind, roped: hats, coats, packs, a stick each. The path climbs towards +y."""
    A = []
    for name, coat, lean, f in (("climber_a", "coat", .2, 1), ("climber_b", "coat2", .16, -1)):
        k = Kit(); O = lambda w, d, z, y=0, x=0: [(x + w / 2 * math.cos(2 * pi * i / 14), y + d / 2 * math.sin(2 * pi * i / 14), z) for i in range(14)]
        for s in (-1, 1):
            fr = .26 if s == f else -.22; kn = .2 if s == f else .02; up = .16 if s == f else 0
            hull(k, [O(.15, .17, .1 + up, fr, s * .11), O(.15, .16, .28 + up, fr * .9, s * .11), O(.17, .19, .52 + up * .6, fr * .55 + kn * .5, s * .11), O(.2, .23, .74, fr * .3 + kn * .2, s * .1), O(.23, .27, .93, .02, s * .08)], "trouser"); hull(k, [O(.13, .32, up, fr + .05, s * .11), O(.14, .33, .06 + up, fr + .05, s * .11), O(.14, .24, .13 + up, fr + .01, s * .11)], "iron")
        Y = lambda z: (z - .9) * lean; hull(k, [O(.42, .3, .84, 0), O(.46, .34, .92, Y(.92)), O(.42, .3, 1.1, Y(1.1)), O(.47, .32, 1.32, Y(1.32)), O(.46, .28, 1.46, Y(1.46)), O(.24, .2, 1.54, Y(1.54)), O(.18, .18, 1.6, Y(1.6))], coat)
        y = Y(1.72) + .02; k.lathe([(math.sin(pi * j / 9) * .115, -math.cos(pi * j / 9) * .14) for j in range(10)], "skin", (0, y, 1.71), 16); k.lathe([(.122, -.0), (.128, .03), (.12, .1), (.08, .16), (.03, .185), (0, .19)], "red" if f > 0 else "cream", (0, y - .005, 1.71), 16); k.lathe([(0, 0), (.035, .02), (0, .06)], "cream" if f > 0 else "red", (0, y - .005, 1.895), 8)
        k.box((0, Y(1.25) - .25, 1.24), (.34, .22, .52), "pack", (-lean, 0, 0), bev=.06, seg=2); k.box((0, Y(1.5) - .25, 1.54), (.36, .18, .13), "pack", (-lean, 0, 0), bev=.05, seg=2); k.tube([(0, Y(1.0) - .28, .98 + .0), (.2, Y(1.0) - .3, 1.0)], .06, "cream", 8)
        for s in (-1, 1): e = (s * .33, Y(1.2) + (.02 if s == f else .16), 1.18); h = (s * .3, Y(1.2) + (.14 if s == f else .4), 1.02 if s == f else 1.14); k.tube([(s * .22, Y(1.43), 1.42), e, h], .058, coat, 9); k.lathe([(math.sin(pi * j / 6) * .05, -math.cos(pi * j / 6) * .05) for j in range(7)], "iron", h, 10)
        s = -f; k.tube([(s * .3, Y(1.2) + .4, 1.3), (s * .34, Y(1.2) + .55, .1)], .014, "oak", 5); A.append(k.done(name, 12, .4))
    return A
clear(); A = [hut(), *machine(), base(), *top(), *nature(), *people()]
if STEP == "kit": export(A, "cableway.glb")
