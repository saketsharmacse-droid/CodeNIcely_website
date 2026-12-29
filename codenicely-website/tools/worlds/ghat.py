"""A mountain road at night, for the Vahak case study: a painted goods lorry with its load, the godown it is loaded at,
a roadside tea stall, stones, pines and rocks, and the small towns of the plain on the other side. Ground is z = 0; lorries face +y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["cabp", "art", "plank", "dark", "chrome", "glass", "head", "tail", "marker", "tyre", "rope", "sack", "tarp", "plaster", "tin", "wood", "concrete", "bulb", "shutter", "pine", "bark", "leaf", "stone", "white", "house", "cot", "steel"]
R = random.Random(9)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def slab(k, x, y, w, d, h):
    c = [(x - w, y - d), (x + w, y - d), (x + w, y + d), (x - w, y + d)]
    for i in range(4): p, q = c[i], c[(i + 1) % 4]; L = math.hypot(q[0] - p[0], q[1] - p[1]); k.face([k.b.verts.new(v) for v in ((*p, -.5), (*q, -.5), (*q, h), (*p, h))], [(0, -.5), (L, -.5), (L, h), (0, h)], "house")
    k.face([k.b.verts.new((*q, h)) for q in c], [(0, -9)] * 4, "house")
def truck():
    A = []; k = Kit(); f = 4.3
    for s in (-1, 1): b(k, s * .42, -.2, .74, .12, 8.0, .24, "dark")
    body(k, [(2.55, 1.18, 1.18, .78, 1.72), (4.0, 1.2, 1.18, .74, 1.74), (4.22, 1.16, 1.12, .78, 1.7), (f, 1.08, 1.04, .86, 1.62)], "cabp", .1)
    cabin(k, [(1.7, 2.55, 4.22, 1.17, 1.14), (2.48, 2.55, 4.06, 1.13, 1.08), (2.6, 2.57, 4.02, 1.12, 1.06), (2.7, 2.62, 3.9, 1.04, .98)], "glass", "cabp")
    k.tube([(0, 4.23, 1.74), (0, 4.07, 2.5)], .03, "cabp", 6) # the split windscreen
    hull(k, [[(x, 3.55 + .16 * t, 2.62 + .62 * t) for x in (-1.12 - .1 * t, 1.12 + .1 * t)] + [(x, 4.12 + .34 * t, 2.62 + .62 * t) for x in (1.12 + .1 * t, -1.12 - .1 * t)] for t in (0, 1)], "art") # the painted crown over the cab
    b(k, 0, 4.42, 3.14, 2.5, .1, .16, "marker", .01) if 0 else None
    for i in range(7): x = -1.05 + .35 * i; k.lathe([(0, .05), (.045, .035), (.055, 0)], "marker", (x, 4.36, 3.06), 10, (-pi / 2, 0, 0))
    for i in range(9): x = -1.12 + .28 * i; k.tube([(x, 4.32, 2.66), (x + .01, 4.36, 2.55), (x, 4.33, 2.42)], .014, "rope", 4)
    for s in (-1, 1):
        k.lathe([(0, .06), (.1, .05), (.13, .02), (.14, -.02), (.15, -.06)], "head", (s * .82, f, 1.12), 18, (-pi / 2, 0, 0)); k.lathe([(.14, .05), (.17, .04), (.175, -.04)], "chrome", (s * .82, f, 1.12), 18, (-pi / 2, 0, 0)); b(k, s * 1.0, f + .02, 1.38, .16, .05, .1, "marker", .015)
        k.tube([(s * 1.16, 4.05, 2.45), (s * 1.5, 4.28, 2.4), (s * 1.5, 4.28, 1.9), (s * 1.17, 4.1, 1.8)], .016, "chrome", 5); b(k, s * 1.5, 4.28, 1.95, .2, .05, .4, "dark", .02); k.tube([(s * 1.5, 4.3, 1.9), (s * 1.52, 4.3, 1.55)], .03, "rope", 5)
        b(k, s * 1.2, 3.3, .82, .03, 1.2, .8, "art", .01); b(k, s * 1.12, 3.3, .5, .3, .5, .05, "dark"); b(k, s * 1.16, 3.35, 1.58, .06, .2, .04, "chrome")
        k.lathe([(0, -.3), (.27, -.3), (.27, .3), (0, .3)], "steel", (s * 1.0, .9, .72), 16, (pi / 2, 0, 0)) if s > 0 else b(k, s * 1.0, .9, .5, .5, .9, .46, "art", .02)
        b(k, s * 1.0, -4.35, .82, .3, .06, .14, "tail"); b(k, s * 1.05, -4.05, .3, .5, .03, .5, "dark", 0)
        for y in (3.25, -2.7): k.grid([[(s * .84, y + math.cos(a) * .66, .52 + math.sin(a) * .62) for a in [pi * i / 10 for i in range(11)]], [(s * 1.24, y + math.cos(a) * .66, .52 + math.sin(a) * .62) for a in [pi * i / 10 for i in range(11)]]], [[(i * .2, 0) for i in range(11)], [(i * .2, .4) for i in range(11)]], "dark"); k.grid([[(s * 1.24, y + math.cos(a) * .66, .52 + math.sin(a) * .62) for a in [pi * i / 10 for i in range(11)]], [(s * .84, y + math.cos(a) * .66, .52 + math.sin(a) * .62) for a in [pi * i / 10 for i in range(11)]]], [[(i * .2, 0) for i in range(11)], [(i * .2, .4) for i in range(11)]], "dark")
    b(k, 0, f + .02, .86, 1.3, .04, .62, "dark"); [b(k, 0, f + .05, .9 + .075 * i, 1.24, .02, .028, "chrome", .004) for i in range(8)]; b(k, 0, f + .13, .48, 2.42, .16, .28, "art", .03); b(k, 0, f + .06, 1.5, .9, .03, .13, "art", .01)
    b(k, 0, -.95, 1.1, 2.44, 6.8, .1, "plank") # the bed: planked sides between iron posts, higher at the cab
    for s in (-1, 1):
        for j in range(6): b(k, s * 1.2, -.95, 1.22 + j * .245, .05, 6.8, .215, "art" if j in (1, 4) else "plank", .008)
        for i in range(8): b(k, s * 1.245, -4.25 + i * .945, 1.05, .05, .09, 1.68, "dark", .01)
    for y, m in ((2.42, 7), (-4.33, 6)): [b(k, 0, y, 1.22 + j * .245, 2.4, .05, .215, "art" if j in (1, 2, 4) else "plank", .008) for j in range(m)]; [b(k, x, y + (.045 if y > 0 else -.045), 1.05, .09, .05, 1.7, "dark") for x in (-.8, 0, .8)]
    A.append(k.done("truck", 14, .7)); k = Kit(); wheel(k, (0, 0, 0), .52, .3, 1); [k.lathe([(0, .02), (.03, .02), (.03, 0)], "dark", (.14, math.cos(a) * .2, math.sin(a) * .2), 6, (0, pi / 2, 0)) for a in [pi / 3 * i for i in range(6)]]; A.append(k.done("wheelr", 8, .2)); k = Kit()
    for s in (-1, 1):
        for y in (3.25, -2.7): wheel(k, (s * 1.04, y, .52), .52, .3, s)
    A.append(k.done("wheels", 6, .3)); return A
def sack(k, x, y, z, a=0, w=.52, l=.86, h=.24): hull(k, [[(x + math.cos(a) * u * w * q - math.sin(a) * v * l, y + math.sin(a) * u * w * q + math.cos(a) * v * l, z + h * (t * (.55 + .45 * q))) for u, t in ((-.42, 0), (.42, 0), (.5, .4), (.36, .95), (0, 1.0), (-.36, .95), (-.5, .4))] for v, q in ((-.5, .55), (-.38, .95), (0, 1.03), (.38, .95), (.5, .55))][::-1], "sack")
def loads():
    A = []; k = Kit() # the load on the bed, and the sheet roped over it
    for z in range(6):
        for i in range(7):
            for j in range(4):
                if z in (4, 5) or i in (0,) : sack(k, -.86 + j * .57 + R.uniform(-.02, .02), -3.8 + i * .93 + R.uniform(-.03, .03), 1.2 + z * .23, R.uniform(-.06, .06))
    A.append(k.done("load", 8, .4)); k = Kit(); n = 14
    P = []; U = []
    for i in range(n + 1):
        y = -4.38 + 6.72 * i / n; e = 1 if 0 < i < n else 0; q = .04 * math.sin(i * 2.3) + .05 * math.sin(i * 1.1); r = [(-1.29, 1.9 + .05 * math.sin(i * 1.9)), (-1.3, 2.35), (-1.27, 2.74), (-1.0, 2.98 + q), (-.5, 3.12 + q), (0, 3.16 - q), (.5, 3.1 - q), (1.0, 2.96 + q), (1.27, 2.74), (1.3, 2.35), (1.29, 1.9 + .05 * math.sin(i * 1.7 + 1))]; r = [(x, z if e else min(z, 2.8)) for x, z in r]
        P.append([(x, y, z) for x, z in r]); U.append([(j * .32, y) for j in range(len(r))])
    k.grid(P[::-1], U[::-1], "tarp"); k.face([k.b.verts.new(p) for p in P[0]], U[0], "tarp"); k.face([k.b.verts.new(p) for p in P[-1][::-1]], U[-1], "tarp")
    for i in range(6): y = -3.9 + i * 1.15; k.tube([(-1.31, y, 1.35), (-1.32, y + .1, 2.35), (-1.28, y + .15, 2.76), (-.5, y + .35, 3.16), (.5, y + .6, 3.14), (1.28, y + .8, 2.76), (1.32, y + .85, 2.35), (1.31, y + .9, 1.35)], .014, "rope", 5)
    A.append(k.done("tarp", 10, .3)); k = Kit(); [sack(k, x, y, z, a) for x, y, z, a in ((-.3, 0, 0, 0), (.3, 0, 0, 0), (0, .05, .23, 1.57), (0, -.3, .23, 1.57), (0, 0, .46, 0))]
    for s in (-1, 1): k.tube([(s * .55, 0, .1), (s * .5, 0, .5), (0, 0, 1.5)], .015, "rope", 5); k.tube([(0, s * .5, .1), (0, s * .45, .5), (0, 0, 1.5)], .015, "rope", 5)
    k.tube([(0, 0, 1.5), (0, 0, 6)], .012, "rope", 4); A.append(k.done("sling", 8, .2)); return A
def yard():
    """The godown: a long plastered store with a tin roof, a raised dock, sliding doors, sacks waiting, a jib to lift them."""
    A = []; k = Kit(); W = 34; y0 = 3.2
    k.grid([[(x, y0, z) for z in (1.0, 2.0, 3.2, 4.4, 5.4)] for x in [-W / 2 + W * i / 24 for i in range(25)]][::-1], [[(W * i / 24, z) for z in (1.0, 2.0, 3.2, 4.4, 5.4)] for i in range(25)][::-1], "plaster")
    for s in (-1, 1): b(k, s * W / 2, y0 + 5, 0, .3, 10, 5.4, "plaster", 0); k.face([k.b.verts.new(p) for p in ((s * W / 2, y0, 5.4), (s * W / 2, y0 + 10, 5.4), (s * W / 2, y0 + 5, 7.7))][::s], [(0, 0), (10, 0), (5, 2.3)], "plaster")
    for s in (0, 1): # the corrugated roof, reaching out over the dock
        a = [(-1.9, 4.5), (5.0, 7.75)] if s == 0 else [(5.0, 7.75), (10.6, 5.1)]; n = 130; k.grid([[(-W / 2 - .5 + (W + 1) * i / n, y0 + q[0], q[1] + (.035 if i % 2 else 0)) for q in a] for i in range(n + 1)][::-1], [[((W + 1) * i / n, 7 * j) for j in range(2)] for i in range(n + 1)][::-1], "tin")
    for i in range(9): x = -W / 2 + .4 + i * (W - .8) / 8; b(k, x, y0 - 1.75, 1.0, .1, .1, 3.5, "steel"); k.tube([(x, y0 - 1.75, 3.7), (x, y0 - .9, 4.7)], .035, "steel", 5); b(k, x, y0 - .02, 1.0, .5, .16, 4.3, "plaster", .02)
    b(k, 0, y0 - 1.0, 0, W, 2.1, 1.0, "concrete", .04); [b(k, -W / 2 + 1 + i * 2, y0 - 2.08, .35, .22, .08, .5, "tyre", .03) for i in range(17)]; [b(k, W / 2 + .3 + .3 * j, y0 - 1.0, 0, .3, 1.8, 1.0 - .2 * (j + 1), "concrete", .02) for j in range(4)]
    for x in (-10.5, -2.2, 6.2, 13.2): lit = x in (-2.2, 6.2); b(k, x, y0 - .04, 1.0, 3.0, .1, 3.1, "bulb" if lit else "shutter", 0); b(k, x + (2.6 if lit else 0), y0 - .12, 1.0, 3.1 if lit else 0.01, .08, 3.2, "shutter", .01); b(k, x, y0 - .1, 4.14, 6.2 if lit else 3.3, .1, .1, "steel")
    for x in (-6.4, 2.0, 9.8): [b(k, x + d, y0 - .05, 4.35, .7, .08, .5, "dark", 0) for d in (-.4, .4)]
    A.append(k.done("godown", 9, 1.6)); k = Kit()
    for gx, n, m in ((-13.5, 4, 5), (-6.5, 3, 4), (2.2, 3, 6), (9.7, 5, 4)):
        for i in range(n):
            for z in range(m - (i % 2)): sack(k, gx + i * .6, y0 - .75 + R.uniform(-.05, .05), 1.0 + z * .23, R.uniform(-.1, .1)); sack(k, gx + i * .6, y0 - 1.65 + R.uniform(-.05, .05), 1.0 + z * .23, R.uniform(-.1, .1)) if z < m - 2 else None
    b(k, -9, y0 - 1.2, 1.0, .7, .7, .1, "steel"); b(k, -9, y0 - .88, 1.0, .1, .1, 1.3, "steel"); b(k, -9, y0 - .92, 2.2, .4, .12, .3, "white", .02); A.append(k.done("waiting", 8, .5)); k = Kit() # the jib
    b(k, 0, 0, 1.0, .22, .22, 6.6, "steel"); k.tube([(0, 0, 7.4), (0, -4.6, 7.4)], .09, "steel", 8); k.tube([(0, 0, 5.4), (0, -3.0, 7.35)], .05, "steel", 6); k.lathe([(0, -.05), (.2, -.05), (.2, .05), (0, .05)], "steel", (0, -4.5, 7.25), 14, (0, pi / 2, 0)); b(k, .3, 0, 1.9, .4, .3, .4, "steel"); A.append(k.done("jib", 8, .4)); k = Kit() # the tea stall
    for x in (-2.2, 2.2): [b(k, x, y, 0, .1, .1, 2.5 + (.4 if y > 0 else 0), "wood") for y in (-1.4, 1.5)]
    n = 40; k.grid([[(-2.7 + 5.4 * i / n, y, z + (.03 if i % 2 else 0)) for y, z in ((-2.1, 2.45), (1.8, 3.0))] for i in range(n + 1)][::-1], [[(5.4 * i / n, 4 * j) for j in range(2)] for i in range(n + 1)][::-1], "tin"); b(k, 0, 1.5, 0, 4.4, .08, 2.7, "wood", 0); b(k, 0, -.9, 0, 3.6, .6, .95, "art", .02); b(k, 0, -.9, .95, 3.9, .75, .06, "wood")
    for x in (-1.2, -.5): k.lathe([(0, 0), (.16, .01), (.2, .12), (.19, .24), (.21, .25), (.06, .3), (.03, .36), (0, .37)], "steel", (x, -.9, 1.02), 16)
    for i in range(8): k.lathe([(0, 0), (.03, 0), (.036, .09), (.032, .09), (0, .02)], "glass", (.2 + .11 * i, -.95 + .06 * (i % 2), 1.01), 9)
    for z in (1.5, 1.95): b(k, 0, 1.36, z, 4, .22, .04, "wood"); [k.lathe([(0, 0), (.07, 0), (.07, .17), (.04, .22), (0, .22)], ("white", "marker", "sack")[i % 3], (-1.8 + i * .26, 1.36, z + .04), 10) for i in range(15)]
    k.lathe([(0, 0), (.05, -.02), (.06, -.08), (0, -.13)], "bulb", (0, -.6, 2.35), 12); k.lathe([(0, 0), (.05, -.02), (.06, -.08), (0, -.13)], "bulb", (1.6, -1.7, 2.35), 12); b(k, 0, -2.12, 2.42, 5.2, .06, .34, "art", .01); A.append(k.done("stall", 10, .8)); k = Kit() # a string cot
    for x in (-.45, .45): b(k, x, 0, .4, .07, 1.95, .07, "wood", .02); [b(k, x, y, 0, .08, .08, .52, "wood", .02) for y in (-.92, .92)]
    [b(k, 0, y, .4, .9, .07, .07, "wood", .02) for y in (-.92, .92)]; b(k, 0, 0, .425, .86, 1.8, .015, "cot", 0); A.append(k.done("cot", 8, .4)); return A
def land():
    A = []
    for q, h in ((0, 9), (1, 6.5)):
        k = Kit(); k.tube([(0, 0, -.3), (0, 0, h * .9)], lambda t: .16 * (1 - .85 * t), "bark", 6); n = 8
        for i in range(n):
            t = i / (n - 1); z = h * (.16 + .74 * t); r = h * .26 * (1 - t) ** .85 + .12; m = 11; o = R.random() * 3; c = k.b.verts.new((0, 0, z + h * .17)); V = []
            for j in range(m): a = o + 2 * pi * j / m; rr = r * (1 if j % 2 else .62) * R.uniform(.85, 1.12); V.append(k.b.verts.new((math.cos(a) * rr, math.sin(a) * rr, z - r * .28 * (1 if j % 2 else .2))))
            for j in range(m): k.face((V[j], V[(j + 1) % m], c), [(t, 0), (t, 0), (t, 1)], "pine")
        A.append(k.done(f"pine_{'ab'[q]}", 8, 1.2))
    A.append(tree("broad", 8.5, 3.0, 420, .62, seed=5, balls=6)); k = Kit(); me = bmesh.new(); bmesh.ops.create_icosphere(me, subdivisions=2, radius=1); mp = {}
    for v in me.verts: q = 1 + .22 * math.sin(v.co.x * 5 + v.co.y * 3) + .16 * math.sin(v.co.z * 7 + v.co.x * 2); mp[v] = k.b.verts.new((v.co.x * q, v.co.y * q * .8, max(v.co.z * q * .7, -.3)))
    for f_ in me.faces: k.face([mp[v] for v in f_.verts], [(v.co.x, v.co.z) for v in f_.verts], "stone")
    A.append(k.done("rock", 8, .8)); k = Kit(); b(k, 0, 0, -.2, 1.2, .38, .72, "white", .05); A.append(k.done("kerb", 6, .3)); k = Kit(); b(k, 0, 0, -.2, .42, .2, .8, "white", .03); k.lathe([(0, -.1), (.21, -.1), (.21, .1), (0, .1)], "marker", (0, 0, .6), 14, (pi / 2, 0, 0)); A.append(k.done("mile", 6, .3)); k = Kit() # a small town of the plain, 150 m across
    for i in range(46):
        a = i * 2.39996; r = 7.5 * math.sqrt(i + .3) * R.uniform(.9, 1.12); h = R.uniform(3.4, 7) * (1.7 if i < 9 and R.random() < .5 else 1); w, d = R.uniform(6, 11), R.uniform(6, 11); x, y = math.cos(a) * r, math.sin(a) * r
        if abs(x) < 6: x += 12 * (1 if x > 0 else -1)
        slab(k, x, y, w / 2, d / 2, h)
    A.append(k.done("town", 5, 5)); return A
clear(); A = [*truck(), *loads(), *yard(), *land()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "ghat.glb")
