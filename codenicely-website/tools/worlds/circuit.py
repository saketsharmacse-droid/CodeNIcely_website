"""One rolling-ball machine made of six, for the Digital Transformation page: a bucket wheel, a stone the track is bent to fit, a
reading ring, a stair of tipping cups, five funnels over one tank, a glass lift to a ring under the skylight; and the hall they stand in.
The track itself is drawn by the page, from the same line the balls follow. x runs along the hall, -y faces the viewer; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["steel", "brass", "rust", "oldcup", "stone", "wood", "glass", "eye", "paper", "ink", "plaster", "dado", "frame", "roof", "ball", "lamp", "enamel", "rubber", "rail"]
R = random.Random(11)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def cyl(k, x, y, z, r, h, m, seg=20): k.lathe([(0, 0), (r * .94, 0), (r, r * .06), (r, h - r * .06), (r * .94, h), (0, h)], m, (x, y, z), seg)
def rod(k, p, q, r, m, seg=8): k.tube([p, q], r, m, seg)
def bolt(k, x, y, z, s=-1, r=.035): k.lathe([(0, 0), (r, 0), (r, .02), (r * .6, .035), (0, .035)], "brass", (x, y, z), 6, (pi / 2 if s < 0 else -pi / 2, 0, 0))
N, RW = 28, 4.4
def wedge(name, rim, cup):
    """A twenty-eighth of the wheel, at three o'clock: two rim plates, a spoke pair, one cup that carries a ball at radius 4.4."""
    k = Kit(); a = pi / N; m = 5
    for y in (-.3, .3):
        P = [[(math.cos(t) * r, y + s * .025, math.sin(t) * r) for t in [-a + 2 * a * i / m for i in range(m + 1)]] for s, r in ((-1, 4.02), (-1, 4.3), (1, 4.3), (1, 4.02), (-1, 4.02))]
        k.grid(P, [[(j * .15, i * .98 / m) for i in range(m + 1)] for j in (0, 1.8, 2.1, 3.9, 4.2)], rim)
        rod(k, (.42, y * .8, 0), (4.04, y, 0), .028, rim, 6)
    rod(k, (4.16, -.33, 0), (4.16, .33, 0), .022, rim, 6); [bolt(k, 4.16, s * .325, 0, s) for s in (-1, 1)]
    prof = [(math.cos(t) * .235, math.sin(t) * .235) for t in [pi * (1.0 + i / 8) + .35 for i in range(9)]] # a scoop, open inwards and upwards
    k.grid([[(RW + .02 + x, y, z) for x, z in prof] for y in (-.24, .24)], [[(i * .09, y) for i in range(9)] for y in (0, .48)], cup); k.grid([[(RW + .02 + x * 1.06, y, z * 1.06) for x, z in prof] for y in (.25, -.25)], [[(i * .09, y) for i in range(9)] for y in (0, .5)], cup)
    for y in (-.245, .245): k.face([k.b.verts.new((RW + .02 + x, y, z)) for x, z in (prof if y < 0 else prof[::-1])], [(x, z) for x, z in prof], cup)
    return k.done(name, 6, .3)
def stand():
    k = Kit(); h = 5.3
    for y in (-.95, .95):
        for s in (-1, 1): rod(k, (s * 2.5, y * 1.35, 0), (s * .12, y, h), .11, "steel", 10); b(k, s * 2.5, y * 1.35, 0, .6, .5, .08, "steel"); [bolt(k, s * 2.5 + d, y * 1.35 - .1, .1) for d in (-.2, .2)]
        rod(k, (-1.55, y * 1.2, 2.1), (1.55, y * 1.2, 2.1), .06, "steel"); k.lathe([(0, -.16), (.3, -.16), (.34, -.1), (.34, .1), (.3, .16), (0, .16)], "brass", (0, y, h), 24, (pi / 2, 0, 0))
    rod(k, (0, -1.2, h), (0, 1.2, h), .11, "brass", 16); k.lathe([(0, -.36), (.42, -.36), (.5, -.3), (.5, .3), (.42, .36), (0, .36)], "steel", (0, 0, h), 28, (pi / 2, 0, 0))
    k.lathe([(0, 1.2), (.1, 1.2), (.1, 1.45), (0, 1.45)], "brass", (0, 0, h), 12, (pi / 2, 0, 0))
    for s in (-1, 1): b(k, 1.5, s * .42, .62, 3.2, .05, .34, "wood"); [b(k, x, s * .4, 0, .08, .08, .66, "wood") for x in (0, 3)] # the trough the loose ones are gathered in
    b(k, 1.5, 0, .64, 3.2, .8, .05, "wood"); return k.done("stand", 12, 1.2)
def stone():
    """A tall rough block nobody cut: the track is bent to it, not it to the track."""
    k = Kit(); rad = lambda z: 1.42 + .42 * math.sin(z * .9 + .6) + .2 * math.sin(z * 2.1); P = []; U = []; n = 44; m = 56
    for i in range(m + 1):
        z = 10.4 * i / m; c = min(1, (10.4 - z) / 1.6) ** .5; r0 = rad(z) * (c if z > 8.8 else 1); P.append([]); U.append([])
        for j in range(n):
            a = 2 * pi * j / n; f = math.sin(a * 3 + z * 1.1) * .10 + math.sin(a * 7 - z * 2.3) * .05 + math.sin(a * 13 + z * 5) * .025 + R.uniform(-.018, .018); r = max(.01, r0 * (1 - .06 + f * .55) - .04); P[-1].append((math.cos(a) * r, math.sin(a) * r, z)); U[-1].append((a * 1.4, z))
    k.grid(P, U, "stone", True); k.face([k.b.verts.new(p) for p in P[-1]], [(0, 0)] * n, "stone"); k.lathe([(0, 0), (2.5, 0), (2.55, .04), (2.55, .2), (2.5, .24), (0, .24)], "steel", (0, 0, 0), 48); return k.done("stone", 14, 1.2)
def reader():
    k = Kit(); z = 6.0; y0 = 0 # ring round the track, axis along x; its eye looks down on what passes
    k.lathe([(.72, -.16), (.86, -.2), (.98, -.16), (1.0, 0), (.98, .16), (.86, .2), (.72, .16), (.68, 0), (.72, -.16)], "enamel", (0, 0, z), 48, (0, pi / 2, 0)); k.lathe([(.7, -.05), (.665, -.03), (.665, .03), (.7, .05)], "eye", (0, 0, z), 48, (0, pi / 2, 0))
    for s in (-1, 1): k.lathe([(.80, 0), (.84, -.03), (.90, -.03), (.94, 0)], "brass", (s * .19, 0, z), 48, (0, s * -pi / 2, 0))
    for i in range(12): a = 2 * pi * i / 12; k.lathe([(0, 0), (.03, 0), (.03, .03), (0, .04)], "brass", (.2, math.cos(a) * .87, z + math.sin(a) * .87), 6, (0, pi / 2, 0)); k.lathe([(0, 0), (.03, 0), (.03, .03), (0, .04)], "brass", (-.2, math.cos(a) * .87, z + math.sin(a) * .87), 6, (0, -pi / 2, 0))
    for s in (-1, 1): rod(k, (0, s * 1.5, 0), (0, s * .97, z - .1), .08, "steel", 10); b(k, 0, s * 1.5, 0, .6, .45, .08, "steel")
    rod(k, (0, -1.32, 2), (0, 1.32, 2), .05, "steel"); b(k, 0, 0, z + .98, .34, .5, .42, "enamel", .05); k.lathe([(0, 0), (.09, 0), (.09, .14), (0, .16)], "brass", (0, 0, z + 1.4), 16)
    k.tube([(0, .25, z + 1.2), (0, .9, z + 1.25), (0, 1.35, z + .7), (0, 1.5, z - .8), (0, 1.62, 2), (0, 1.75, .1), (0, 3, .03)], .03, "rubber", 8)
    A = [k.done("reader", 12, .8)]; k = Kit(); k.lathe([(0, -.1), (.05, -.1), (.05, .1), (0, .1)], "brass", (0, 0, 0), 12); b(k, .42, 0, -.09, .84, .03, .18, "brass", .008); A.append(k.done("flap", 6, .2)); return A
def stair():
    A = []; k = Kit(); X = 6 # six cups, each a third of a metre below the last; the paper strip that keeps the record runs beneath
    for y in (-.62, .62):
        for i in range(X + 1): x = i * 1.0; h = 5.35 - .34 * i; rod(k, (x, y, 0), (x, y, h), .05, "steel"); b(k, x, y, 0, .26, .2, .05, "steel")
        rod(k, (0, y, 5.0), (6, y, 5.0 - 2.04), .045, "steel"); rod(k, (0, y, 1.0), (6, y, 1.0), .045, "steel"); [rod(k, (i, y, 1), (i + 1, y, 4.6 - .34 * i), .02, "steel", 5) for i in range(0, 6, 2)]
    for i in range(X + 1): rod(k, (i, -.62, 1.0), (i, .62, 1.0), .035, "steel", 6)
    for x in (.4, 5.6): k.lathe([(0, -.5), (.24, -.5), (.24, -.47), (.2, -.46), (.2, .46), (.24, .47), (.24, .5), (0, .5)], "brass", (x, 0, 1.62), 28, (pi / 2, 0, 0)); [rod(k, (x, s * .6, 1), (x, s * .6, 1.7), .035, "steel", 6) for s in (-1, 1)]
    A.append(k.done("stairs", 10, .8)); k = Kit()
    P = [(.2, 1.62 + .0), *[(.4 - math.cos(t) * .21, 1.62 + math.sin(t) * .21) for t in [pi * i / 8 / 1 * .5 for i in range(5)]], *[(.4 + 5.2 * i / 10, 1.83) for i in range(1, 11)], *[(5.6 + math.sin(t) * .21, 1.62 + math.cos(t) * .21) for t in [pi * .5 * i / 5 for i in range(1, 6)]], (5.82, 1.1), (5.86, .6), (5.98, .25), (6.2, .09), (6.6, .05), (7.0, .12), (7.25, .06), (7.7, .03)]
    L = 0; U = []
    for i, p in enumerate(P): L += math.dist(p, P[i - 1]) if i else 0; U.append(L)
    k.grid([[(x, y, z) for x, z in P] for y in (-.42, .42)], [[(u, y) for u in U] for y in (0, .84)], "paper"); A.append(k.done("strip", 8, .3)); k = Kit()
    prof = [(math.cos(t) * .26 , math.sin(t) * .26) for t in [pi + pi * i / 10 for i in range(11)]] # a cup on a pivot at the origin, tipping towards +x
    k.grid([[(x * 1.25 - .02, y, z + .1) for x, z in prof] for y in (-.24, .24)], [[(i * .08, y) for i in range(11)] for y in (0, .48)], "brass"); k.grid([[(x * 1.31 - .02, y, z * 1.06 + .1) for x, z in prof] for y in (.25, -.25)], [[(i * .08, y) for i in range(11)] for y in (0, .5)], "brass")
    for y in (-.245, .245): k.face([k.b.verts.new((x * 1.25 - .02, y, z + .1)) for x, z in (prof if y < 0 else prof[::-1])], [(x, z) for x, z in prof], "enamel")
    rod(k, (0, -.62, -.12), (0, .62, -.12), .025, "steel", 8); rod(k, (0, -.5, -.14), (-.42, -.5, -.2), .02, "steel", 6); k.lathe([(0, -.05), (.07, -.05), (.07, .05), (0, .05)], "rust", (-.44, -.5, -.2), 12, (pi / 2, 0, 0)); A.append(k.done("cup", 10, .3)); return A
def tank():
    A = []; k = Kit(); w, d, z0, z1 = 2.1, .95, .75, 2.75 # half sizes; five funnels above, one level below
    for x in (-w, w):
        for y in (-d, d): b(k, x, y, 0, .13, .13, 5.1, "steel", .015); b(k, x, y, 0, .34, .34, .06, "steel")
    for z in (z0 - .12, z1): [b(k, 0, y, z, 2 * w, .1, .12, "steel") for y in (-d, d)]; [b(k, x, 0, z, .1, 2 * d, .12, "steel") for x in (-w, w)]
    b(k, 0, 0, z0 - .06, 2 * w, 2 * d, .06, "steel")
    for i in range(9): x = -w + .12 + (2 * w - .24) * i / 8; b(k, x, -d - .06, z0 + .1 + (0), .012, .012, .16 if i % 2 else .3, "ink", 0) # a scale
    for i, (x, y) in enumerate(((-1.5, .2), (-.75, -.35), (0, .3), (.75, -.35), (1.5, .2))):
        z = 3.35 + (.0, .25, .5, .25, .0)[i]; k.lathe([(.2, 2.6 - z), (.2, -.05), (.24, 0), (.62, .62), (.66, .62), (.68, .66), (.66, .70), (.60, .66), (.18, .02), (.17, 0), (.17, 2.6 - z)], "brass", (x, y, z), 28); k.lathe([(.18, .02), (.60, .66)], "brass", (x, y, z), 28)
        rod(k, (x, y - .68, z + .4), (x, -d, z + .4 + (0)), .02, "steel", 5); rod(k, (x, y + .68, z + .4), (x, d, z + .4), .02, "steel", 5)
    [rod(k, (-w, y, 3.75 + .3), (w, y, 3.75 + .3), .04, "steel") for y in (-d, d)]; A.append(k.done("tank", 12, .8)); k = Kit()
    b(k, 0, -d + .02, z0, 2 * w - .12, .025, z1 - z0, "glass", 0); b(k, 0, d - .02, z0, 2 * w - .12, .025, z1 - z0, "glass", 0); [b(k, s * (w - .02), 0, z0, .025, 2 * d - .12, z1 - z0, "glass", 0) for s in (-1, 1)]; A.append(k.done("panes")); return A
def lift():
    k = Kit(); cyl(k, 0, 0, 0, .16, 11.6, "steel", 16); k.lathe([(0, 0), (1.1, 0), (1.15, .05), (1.1, .12), (.3, .3), (0, .3)], "steel", (0, 0, 0), 40)
    k.lathe([(.5, .3), (.62, .32), (.66, .5), (.66, 1.15), (.6, 1.3), (.4, 1.36), (0, 1.36)], "enamel", (0, 0, 0), 32); [k.tube([(math.cos(a) * .67, math.sin(a) * .67, .55 + .1 * j) for a in [i * pi / 10 - 2.2 for i in range(13)]], .018, "brass", 5) for j in range(5)] # the blower
    for i in range(12): a = 2 * pi * i / 12; z = 1.6 + i * .78; rod(k, (0, 0, z), (math.cos(a) * 1.7, math.sin(a) * 1.7, z), .022, "steel", 6)
    for i in range(8): a = 2 * pi * i / 8; rod(k, (0, 0, 11.4), (math.cos(a) * 3.2, math.sin(a) * 3.2, 11.1), .035, "steel", 6); rod(k, (0, 0, 9.6), (math.cos(a) * 3.0, math.sin(a) * 3.0, 11.05), .018, "steel", 5)
    return k.done("mast", 10, .6)
def hall():
    """One bay, 9 m: a tall arched window in a thick wall, a truss, a strip of skylight. The wall stands at y = 7."""
    A = []; k = Kit(); W, r, zs, y0, y1 = 4.5, 2.5, 7.0, 7.0, 7.7; n = 20; top = 12
    arc_ = [(-r, 1.3), (-r, zs)] + [(math.cos(pi - pi * i / n) * r, zs + math.sin(pi * i / n) * r) for i in range(1, n)] + [(r, zs), (r, 1.3)]
    out = [(-W, 1.3), (-W, zs)] + [(-W + (2 * W) * i / n if abs(-W + 2 * W * i / n) <= W else 0, top) for i in range(1, n)] + [(W, zs), (W, 1.3)]
    k.grid([[(x, y0, z) for x, z in out], [(x, y0, z) for x, z in arc_]], [[(x, z) for x, z in out], [(x, z) for x, z in arc_]], "plaster")
    k.grid([[(x, y0, z) for x, z in arc_], [(x, y1, z) for x, z in arc_]], [[(i * .3, 0) for i in range(len(arc_))], [(i * .3, .7) for i in range(len(arc_))]], "plaster")
    b(k, 0, y0 + .15, 0, 2 * W, .3, 1.3, "dado", 0); b(k, 0, y0 + .1, 1.3, 2 * r + .5, .8, .1, "stone", .02); b(k, 0, y0 - .02, 1.28, 2 * W, .12, .08, "wood", .01); b(k, 0, y0 - .03, 0, 2 * W, .1, .22, "wood", .01)
    for x in (-W, W): b(k, x, y0 - .12, 0, .7, .34, top, "plaster", .03); b(k, x, y0 - .14, 0, .8, .42, 1.3, "dado", .03)
    b(k, 0, y0 - .08, top - .35, 2 * W, .3, .3, "plaster", .03)
    for i in range(1, 6): x = -r + 2 * r * i / 6; h = math.sqrt(max(0, r * r - x * x)); b(k, x, y0 + .45, 1.4, .06 if i != 3 else .1, .07, zs - 1.4 + h, "frame", 0)
    for j in range(1, 8): z = 1.4 + j * 1.0; w = 2 * (r if z < zs else math.sqrt(max(.01, r * r - (z - zs) ** 2))); b(k, 0, y0 + .45, z, w, .06, .05 if j != 5 else .1, "frame", 0)
    k.tube([(math.cos(pi * i / 24) * (r - .05), y0 + .45, zs + math.sin(pi * i / 24) * (r - .05)) for i in range(25)], .06, "frame", 6); A.append(k.done("bay", 8, 1.5)); k = Kit()
    Y = 17; pts = [(7, 12), (0, 14.6), (-10, 14.6), (-17, 12)] # truss across the hall
    for p, q in zip(pts, pts[1:]): b(k, 0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .1, .16, math.dist(p, q), .22, "frame", 0, (math.atan2(q[1] - p[1], q[0] - p[0]) if 0 else -math.atan2(q[1] - p[1], p[0] - q[0]), 0, 0))
    b(k, 0, -5, 11.9, .14, 24, .18, "frame", 0); Q = [(7 - 2.4 * i, 12) for i in range(11)]
    for i, (y, z) in enumerate(Q): zt = 12 + 2.6 * min(1, (7 - y) / 7, (y + 17) / 7); (rod(k, (0, y, z), (0, y, zt), .03, "frame", 5), rod(k, (0, y, zt), (0, y - 2.4, 12), .022, "frame", 5) if i < 10 else None)
    for y0_, z0_, y1_, z1_ in ((7.4, 11.9, 3.4, 13.5), (-13.4, 13.5, -17.4, 11.9)): k.grid([[(x, y0_, z0_) for x in (-4.5, 4.5)], [(x, y1_, z1_) for x in (-4.5, 4.5)]], [[(x, 0) for x in (0, 9)], [(x, 4) for x in (0, 9)]], "roof")
    for i in range(5): y = 3.4 - 4.2 * i; z = 12 + 2.6 * min(1, (7 - y) / 7, (y + 17) / 7); rod(k, (-4.5, y, z + .05), (4.5, y, z + .05), .045, "frame", 5)
    A.append(k.done("truss", 0)); k = Kit() # a lamp on a long cable
    k.tube([(0, 0, 5.4), (0, 0, .3)], .012, "rubber", 5); k.lathe([(0, .3), (.06, .3), (.08, .2), (.34, .0), (.36, -.03), (.33, -.02), (.07, .16), (0, .17)], "enamel", (0, 0, 0), 28); k.lathe([(0, .1), (.06, .08), (.08, .01), (.05, -.05), (0, -.07)], "lamp", (0, 0, 0), 14); A.append(k.done("pendant", 6, .3)); return A
def shop():
    A = []; k = Kit() # a bench with the tools of the trade, a crate of balls, steps, a trestle of spare track
    b(k, 0, 0, .86, 3.2, .85, .09, "wood", .015); [b(k, x, y, 0, .11, .11, .86, "wood") for x in (-1.45, 1.45) for y in (-.32, .32)]; b(k, 0, 0, .25, 3, .7, .04, "wood"); b(k, 1.1, -.22, .95, .34, .24, .2, "steel", .02); rod(k, (1.1, -.5, 1.1), (1.1, -.2, 1.1), .025, "steel"); rod(k, (.95, -.5, 1.1), (1.25, -.5, 1.1), .012, "steel", 6)
    for i in range(5): rod(k, (-1.3 + i * .13, -.2, .97), (-1.3 + i * .13 + .02, .16, .97), .014, "wood", 6); b(k, -1.29 + i * .13, .22, .955, .05, .12, .02, "steel", 0)
    b(k, .1, .05, .955, .9, .6, .008, "paper", 0, (0, 0, .1)); [k.lathe([(0, -.17), (.1, -.14), (.16, -.06), (.17, 0), (.16, .06), (.1, .14), (0, .17)], "ball", (.62 + i * .33, .2, 1.12), 18) for i in range(2)]
    [rod(k, (-1.2, y, .33), (1.2, y, .33), .035, "rail", 7) for y in (-.2, -.08, .06, .2)]; A.append(k.done("bench", 10, .5)); k = Kit()
    for z in (.02, .24, .46): [b(k, 0, s * .45, z, 1.2, .03, .17, "wood", .005) for s in (-1, 1)]; [b(k, s * .6, 0, z, .03, .9, .17, "wood", .005) for s in (-1, 1)]
    b(k, 0, 0, .02, 1.18, .88, .03, "wood", 0); [b(k, x, y, 0, .06, .06, .66, "wood", .005) for x in (-.56, .56) for y in (-.41, .41)]
    for i in range(22): k.lathe([(0, -.17), (.12, -.12), (.17, 0), (.12, .12), (0, .17)], "ball", (-.4 + (i % 4) * .27 + R.uniform(-.03, .03), -.24 + (i // 4 % 3) * .25, .2 + (i // 12) * .26 + R.uniform(-.03, .03)), 14)
    A.append(k.done("crate", 8, .4)); k = Kit()
    for s in (-1, 1): rod(k, (s * .34, -.1, 0), (s * .24, .9, 3.2), .035, "wood", 7); rod(k, (s * .34, 2.0, 0), (s * .22, .98, 3.15), .03, "wood", 7)
    for i in range(9): t = (i + 1) / 10; b(k, 0, -.1 + t, 3.2 * t - .02, .66 - .16 * t, .2, .035, "wood", .005)
    b(k, 0, .95, 3.2, .6, .34, .05, "wood"); A.append(k.done("steps", 8, .5)); k = Kit(); k.lathe([(0, 0), (.13, 0), (.14, .015), (.05, .04), (.032, .1), (.032, .9), (.045, .93), (.045, .95), (0, .95)], "steel", (0, 0, 0), 12); A.append(k.done("foot", 6, .3)); return A
clear(); A = [wedge("wedge_old", "rust", "oldcup"), wedge("wedge", "steel", "brass"), stand(), stone(), *reader(), *stair(), *tank(), lift(), *hall(), *shop()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "circuit.glb")
