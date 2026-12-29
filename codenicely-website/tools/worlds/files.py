"""A records hall full of tied-up loan files, and the lit glass that takes their place, for the KarroFin case study: one bay of the
hall's wall and of its roof, the great end window, a layer of bundles, a glass pillar, a desk, a ladder and a trolley. z = 0 is the floor."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "stonew", "mull", "roofm", "sky", "file", "edge", "tape", "wood", "brass", "lamp", "iron", "glass", "core", "plate", "steel", "sheet", "leather"]
R = random.Random(21)
def b(k, x, y, z, w, d, h, m, bev=.004, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def archwall(k, L, H, w, z0, zs, m, t=.5, n=14, deep="stonew"):
    """A wall in the plane y = 0, from x = -L/2 to L/2, with one round-headed opening w wide, sill z0, springing zs; its reveal runs back to y = t."""
    r = w / 2; P = [(-r, z0), (-r, zs)] + [(-math.cos(pi * i / n) * r, zs + math.sin(pi * i / n) * r) for i in range(1, n)] + [(r, zs), (r, z0)]
    def out(p, i):
        if i == 0: return (-L / 2, z0)
        if i == len(P) - 1: return (L / 2, z0)
        x, z = p; c = (0, zs); dx, dz = x - c[0], max(z - c[1], 0); 
        if z <= zs: return (math.copysign(L / 2, x), zs)
        q = min((L / 2) / abs(dx) if abs(dx) > 1e-6 else 1e9, (H - zs) / dz if dz > 1e-6 else 1e9); return (dx * q, zs + dz * q)
    O = [out(p, i) for i, p in enumerate(P)]
    for i in range(len(P) - 1):
        a, b_, c, d = P[i], P[i + 1], O[i + 1], O[i]; V = [k.b.verts.new((q[0], 0, q[1])) for q in (a, b_, c, d)]; k.face(V[::-1], [q for q in (d, c, b_, a)], m)
    for s in (-1, 1): # the corners the fan misses
        ps = [o for o in O if abs(abs(o[0]) - L / 2) < 1e-4 and o[0] * s > 0 and o[1] > zs]; pt = [o for o in O if abs(o[1] - H) < 1e-4 and o[0] * s > 0]
        if ps and pt: a = max(ps, key=lambda q: q[1]); c = max(pt, key=lambda q: abs(q[0])); V = [k.b.verts.new((q[0], 0, q[1])) for q in (a, (s * L / 2, H), c)]; k.face(V if s < 0 else V[::-1], [a, (s * L / 2, H), c][::1 if s < 0 else -1], m)
    V = [k.b.verts.new((x, 0, z)) for x, z in ((-L / 2, 0), (L / 2, 0), (L / 2, z0), (-L / 2, z0))]; k.face(V, [(-L / 2, 0), (L / 2, 0), (L / 2, z0), (-L / 2, z0)], m)
    k.grid([[(x, 0, z) for x, z in P], [(x, t, z) for x, z in P]], [[(i * .3, 0) for i in range(len(P))], [(i * .3, t) for i in range(len(P))]], deep); return P
def hall():
    A = []; k = Kit(); L = 5; H = 11; P = archwall(k, L, H, 2.7, 1.5, 6.3, "wall")
    b(k, -L / 2, -.2, 0, .8, .5, H, "stonew", .04); b(k, -L / 2, -.26, 0, 1.0, .64, .9, "stonew", .05); b(k, -L / 2, -.28, 9.7, 1.05, .7, .22, "stonew", .04); b(k, -L / 2, -.32, 9.92, 1.2, .8, .16, "stonew", .04); b(k, 0, -.12, H - .5, L, .5, .5, "stonew", .03); [b(k, -L / 2 + .25 + i * .5, -.4, H - .62, .2, .2, .14, "stonew", .01) for i in range(10)]
    b(k, 0, -.08, 1.34, 3.1, .36, .18, "stonew", .03); k.tube([(x * 1.09, -.03, z if z < 6.3 else 6.3 + (z - 6.3) * 1.09) for x, z in P], .09, "stonew", 6); b(k, 0, -.1, 7.55, .36, .26, .56, "stonew", .03); b(k, 0, -.06, .0, L, .14, .3, "stonew", .02)
    for x in (-.45, .45): b(k, x, .3, 1.5, .06, .08, 5.9, "mull", 0)
    for z in (2.7, 3.9, 5.1, 6.3): b(k, 0, .3, z, 2.7, .08, .06, "mull", 0)
    for a in (.33, .5, .67): k.tube([(math.cos(a * pi) * .5, .3, 6.3 + math.sin(a * pi) * .5), (math.cos(a * pi) * 1.34, .3, 6.3 + math.sin(a * pi) * 1.34)], .03, "mull", 5)
    k.tube([(math.cos(pi * i / 10) * .5, .3, 6.3 + math.sin(pi * i / 10) * .5) for i in range(11)], .03, "mull", 5); A.append(k.done("bay", 12, 1.2)); k = Kit() # the roof over one bay: coffers up to a long lantern of glass
    W = 16; g = 4.2
    for s in (-1, 1):
        def p(u, y, lift=0): x = W + (g - W) * u; return (s * x, y, H + 2.6 * math.sin(u * pi / 2) + lift)
        n = 8; k.grid([[p(i / n, y) for y in (-L / 2, L / 2)][::s] for i in range(n + 1)], [[(i * 1.5, y) for y in (0, L)] for i in range(n + 1)], "roofm")
        for i in range(n + 1): a = p(i / n, 0, -.14); b(k, a[0], 0, a[2] - .1, .22, L, .24, "stonew", 0, (0, -s * .22 * math.cos(i / n * pi / 2) * -1, 0))
        for y in (-L / 2, 0): k.tube([p(i / n, y, -.16) for i in range(n + 1)], .16 if y else .1, "stonew", 6)
        b(k, s * g, 0, 13.45, .3, L, .7, "stonew", .02)
    for i in range(6): x = -g + 2 * g * i / 5; b(k, x, 0, 14.0, .07, L, .1, "mull", 0)
    for y in (-L / 2, -L / 6, L / 6): b(k, 0, y, 14.0, 2 * g, .07, .1, "mull", 0)
    A.append(k.done("vault", 8, 1.4)); k = Kit() # the end wall
    P = archwall(k, 32, 14.2, 13, 1.2, 5.6, "wall", .8, 26); k.tube([(x * 1.03, -.05, z if z < 5.6 else 5.6 + (z - 5.6) * 1.03) for x, z in P], .22, "stonew", 8); b(k, 0, -.2, .95, 14, .6, .28, "stonew", .04)
    for i in range(1, 8): a = pi * i / 8; k.tube([(math.cos(a) * 2, .4, 5.6 + math.sin(a) * 2), (math.cos(a) * 6.5, .4, 5.6 + math.sin(a) * 6.5)], .06, "mull", 5)
    for r in (2, 4.2): k.tube([(math.cos(pi * i / 24) * r, .4, 5.6 + math.sin(pi * i / 24) * r) for i in range(25)], .06, "mull", 5)
    for i in range(7): b(k, -6.5 + i * 13 / 6, .4, 1.2, .1, .12, 4.4, "mull", 0)
    for z in (2.7, 4.2, 5.55): b(k, 0, .4, z, 13, .12, .1, "mull", 0)
    A.append(k.done("end", 10, 1.4)); return A
def paper():
    A = []
    for q in range(2):
        k = Kit() # a layer of tied bundles, .84 x .72 and .34 high
        for j in range(2):
            for x, y in ((-.21, -.18), (.21, -.18), (-.21, .18), (.21, .18)):
                a = R.uniform(-.09, .09); dx, dy = R.uniform(-.025, .025), R.uniform(-.03, .03); z = j * .17; h = .152
                b(k, x + dx, y + dy, z, .37, .30, h, "edge", 0, (0, 0, a)); b(k, x + dx, y + dy, z - .001, .392, .315, .007, "file", 0, (0, 0, a)); b(k, x + dx, y + dy, z + h - .004, .392, .315, .008, "file", 0, (0, 0, a))
                b(k, x + dx, y + dy, z - .003, .022, .325, h + .01, "tape", 0, (0, 0, a)); b(k, x + dx, y + dy, z - .003, .402, .022, h + .01, "tape", 0, (0, 0, a))
        A.append(k.done(f"layer_{'ab'[q]}", 8, .2))
    k = Kit(); b(k, 0, 0, 0, .39, .31, .006, "file", 0); b(k, .0, 0, .006, .36, .29, .02, "edge", 0); b(k, 0, 0, .026, .39, .31, .006, "file", 0, (0, .09, 0)); A.append(k.done("folder", 6, .1)); return A
def glassy():
    A = []; k = Kit() # one pillar, 1 m of height to be repeated: plates on brass rods round a lit core
    b(k, 0, 0, 0, .62, .62, 1, "glass", .02); A.append(k.done("shell")); k = Kit()
    for i in range(5): b(k, 0, 0, .02 + i * .2, .54, .54, .012, "plate", 0)
    b(k, 0, 0, 0, .16, .16, 1, "core", 0); [k.tube([(x, y, 0), (x, y, 1)], .008, "brass", 5) for x in (-.23, .23) for y in (-.23, .23)]; A.append(k.done("inner")); k = Kit()
    b(k, 0, 0, 0, .8, .8, .07, "steel", .01); b(k, 0, 0, .07, .7, .7, .05, "brass", .008); A.append(k.done("foot", 8, .2)); k = Kit(); b(k, 0, 0, 0, .66, .66, .05, "brass", .008); b(k, 0, 0, .05, .5, .5, .03, "core", 0); A.append(k.done("cap", 6, .2)); return A
def things():
    A = []; k = Kit(); D = .78 # the desk at the door, its lamp, one file open on it
    b(k, 0, 0, D - .05, 1.9, .95, .05, "wood", .012); [b(k, s * .7, 0, .1, .42, .85, D - .15, "wood", .01) for s in (-1, 1)]; [b(k, s * .7, -.43, .16 + .2 * i, .36, .02, .17, "wood", .01) for s in (-1, 1) for i in range(3)]; [k.lathe([(0, 0), (.016, 0), (.016, .02), (0, .024)], "brass", (s * .7, -.44, .245 + .2 * i), 8, (pi / 2, 0, 0)) for s in (-1, 1) for i in range(3)]; b(k, 0, -.05, D, .9, .6, .008, "leather", .003)
    for s in (-1, 1): b(k, s * .155, -.05, D + .012, .3, .39, .012, "sheet", 0, (0, s * .05, 0))
    k.lathe([(0, 0), (.1, 0), (.105, .02), (.03, .04), (.014, .08), (.014, .42), (0, .43)], "brass", (-.68, .22, D), 20); k.lathe([(.03, .1), (.06, .09), (.17, -.02), (.165, -.02), (.05, .07)], "tape", (-.68, .22, D + .4), 24); k.lathe([(0, .05), (.05, .02), (0, -.04)], "lamp", (-.68, .22, D + .4), 12)
    for x, y, n in ((.62, .15, 3), (.62, -.2, 2)): [b(k, x + R.uniform(-.01, .01), y, D + i * .1, .37, .29, .088, "edge", 0, (0, 0, R.uniform(-.1, .1))) or b(k, x, y, D + i * .1 + .088, .39, .31, .006, "file", 0) or b(k, x, y, D + i * .1, .02, .32, .096, "tape", 0) for i in range(n)]
    b(k, 0, .95, .42, .5, .48, .06, "leather", .02); [b(k, x, .95 + y, 0, .045, .045, .42, "wood") for x in (-.22, .22) for y in (-.2, .2)]; [b(k, x, 1.17, .42, .045, .045, .55, "wood") for x in (-.22, .22)]; b(k, 0, 1.17, .72, .5, .04, .24, "leather", .015); A.append(k.done("desk", 10, .3)); k = Kit() # a rolling ladder
    for s in (-1, 1): b(k, s * .26, 0, 0, .05, .09, 4.6, "wood", .008)
    for i in range(13): b(k, 0, 0, .3 + i * .33, .5, .08, .035, "wood", .005)
    A.append(k.done("ladder", 8, .3)); k = Kit(); b(k, 0, 0, .3, .8, 1.3, .04, "wood", .01); [k.lathe([(0, -.03), (.14, -.03), (.14, .03), (0, .03)], "iron", (x, y, .14), 16, (0, pi / 2, 0)) for x in (-.36, .36) for y in (-.48, .48)]; k.tube([(-.36, .64, .32), (-.36, .74, 1.05), (.36, .74, 1.05), (.36, .64, .32)], .02, "iron", 7); A.append(k.done("trolley", 8, .3)); k = Kit() # a hanging lamp
    k.lathe([(.03, .14), (.06, .12), (.26, -.04), (.27, -.06), (.25, -.05), (.05, .08)], "iron", (0, 0, 0), 24); k.lathe([(0, .05), (.07, 0), (0, -.08)], "lamp", (0, 0, 0), 12); k.tube([(0, 0, .12), (0, 0, 8)], .01, "iron", 5); A.append(k.done("hanging")); return A
clear(); A = [*hall(), *paper(), *glassy(), *things()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "files.glb")
