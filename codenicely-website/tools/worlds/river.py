"""A river through one neighbourhood, for the Property and community page: houses, a footbridge, jetties, a sluice, the clubhouse with
its pool gate, letters folded into boats, and what grows on the banks. Fronts look along -y; z = 0 is the ground or the water; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "trim", "roof", "stone", "brick", "door", "pane", "lamp", "timber", "iron", "paper", "flame", "leaf", "blossom", "bark", "pine", "reed", "lily", "rock", "board", "flag", "pool", "grass", "rope", "petal"]
R = random.Random(8); b = slab
def built():
    A = [house("house_a", 8.4, 6.8, 1, 2.6, 1, 1, 0, 1), house("house_b", 7.4, 6.6, 2, 2.3, -1, 0, 1, 2), house("house_c", 9, 6.4, 1, 2.9, 0, 1, 1, 3)]; k = Kit(); w = 15; b(k, 0, 2.4, -1.6, w + 4, 9, 1.75, "stone", .03) # the clubhouse by the lake
    wallbox(k, -w / 2, w / 2, 0, 6, .15, 3.9); gable(k, 0, 3, 3.9, w, 6, 2.3); [pane(k, -5.6 + 2.8 * i, -.02, .5, 1.8, 2.7, bars=1) for i in range(5)]; [k.lathe([(.22, 0), (.22, .12), (.15, .2), (.13, 3.2), (.22, 3.35), (.22, 3.5)], "trim", (-7 + 2.8 * i, -1.7, .15), 14) for i in range(6)]; b(k, 0, -.9, 3.65, w + .5, 2.3, .28, "trim", .03); [pane(k, s * (w / 2 + .02), 3, .9, 1.6, 1.8, "x", s=s) for s in (-1, 1)]
    b(k, 0, 3, 5.9, 1.7, 1.7, 1.5, "wall", .02); [k.box((0, 3 + s * .87, 6.8), (1.0, .05, .9), "pane", (0, 0, 0), 0) for s in (-1, 1)]; k.lathe([(1.4, 0), (.12, 1.9), (.03, 2.8), (0, 2.8)], "roof", (0, 3, 7.4), 4, (0, 0, pi / 4)); A.append(k.done("club", 6, 1.5)); k = Kit(); L, W = 13, 1.3 # an arched footbridge
    P = lambda t, h=0: (-L / 2 + L * t, 0, 1.0 + 1.25 * math.sin(pi * t) + h)
    for i in range(44): t = (i + .5) / 44; q = P(t); a = math.atan2(1.25 * pi * math.cos(pi * t), L); k.box((q[0], 0, q[2]), (.26, W * 2, .06), "timber", (0, -a, 0), .008)
    for s in (-1, 1):
        k.tube([(P(i / 20)[0], s * (W - .12), P(i / 20)[2] - .17) for i in range(21)], .13, "timber", 6); k.tube([(P(i / 20)[0], s * W, P(i / 20)[2] + 1.02) for i in range(21)], .045, "timber", 7); k.tube([(P(i / 20)[0], s * W, P(i / 20)[2] + .56) for i in range(21)], .025, "timber", 5)
        for i in range(9): q = P(i / 8); k.box((q[0], s * W, q[2] + .5), (.1, .1, 1.16), "timber", (0, 0, 0), .01)
        for x in (-2.4, 2.4): rod(k, (x, s * (W - .15), -1.8), (x, s * (W - .15), 1.8), .13, "timber", 8)
    A.append(k.done("bridge", 8, .6)); k = Kit() # a jetty with its lantern
    for i in range(20): k.box((0, -.15 - .3 * i, .42), (1.5, .27, .05), "timber", (0, R.uniform(-.01, .01), R.uniform(-.01, .01)), .008)
    [rod(k, (s * .68, y, -1.6), (s * .68, y, .9 if y == -5.9 else .5), .08, "timber", 8) for s in (-1, 1) for y in (-.6, -3.2, -5.9)]; [k.box((s * .6, -3, .34), (.1, 6, .12), "timber", (0, 0, 0), .01) for s in (-1, 1)]; k.lathe([(.05, 0), (.1, .04), (.1, .26), (.05, .3)], "lamp", (.68, -5.9, .94), 6); k.lathe([(.12, .28), (.04, .38), (0, .38)], "iron", (.68, -5.9, .94), 6); k.lathe([(.11, 0), (.11, .04)], "iron", (.68, -5.9, .92), 6); A.append(k.done("jetty", 8, .5)); k = Kit() # the sluice: three ways in, one way on
    for x in (-1.5, 1.5): b(k, x, 0, -1.6, .9, 1.7, 3.0, "stone", .06); b(k, x, 0, 1.4, 1.05, 1.85, .2, "stone", .04); [b(k, x * .72, s * .3, -1, .14, .16, 4.2, "timber", .02) for s in (-1, 1)]
    b(k, 0, 0, 3.0, 2.9, .5, .26, "timber", .02); k.box((0, 0, 2.15), (2.0, .12, 1.3), "timber", (0, 0, 0), .01); [k.box((x, -.08, 2.15), (.1, .06, 1.34), "iron", (0, 0, 0), .005) for x in (-.7, 0, .7)]; rod(k, (0, 0, 2.8), (0, 0, 3.9), .05, "iron", 7); k.lathe([(.42, 0), (.46, .03), (.42, .06), (.38, .03), (.42, 0)], "iron", (0, 0, 3.75), 22); [rod(k, (0, 0, 3.78), (math.cos(a) * .42, math.sin(a) * .42, 3.78), .02, "iron", 5) for a in (0, 1.57, 3.14, 4.71)]
    for s in (-1, 1):
        for i in range(9): b(k, s * (2.1 + .72 * i), .1 * i, -1.6, .7, .8, 2.35 + R.uniform(-.06, .1), "stone", .06)
        k.box((s * 1.5, -.7, 1.85), (.16, .16, .3), "lamp", (0, 0, 0), .02); k.lathe([(.16, 0), (.02, .14), (0, .14)], "iron", (s * 1.5, -.7, 2.0), 4)
    A.append(k.done("sluice", 8, .7)); k = Kit() # the pool gate, and the railing it belongs to
    for x in (-.62, .62): b(k, x, 0, -.2, .12, .12, 2.0, "iron", .01); k.lathe([(0, 0), (.09, .06), (.06, .15), (0, .17)], "iron", (x, 0, 1.8), 10)
    A.append(k.done("gatepost", 0)); k = Kit(); [k.box((.58, 0, z), (1.12, .04, .05), "iron", (0, 0, 0), 0) for z in (.2, .95, 1.55)]; [rod(k, (.06 + .13 * i, 0, .1), (.06 + .13 * i, 0, 1.68), .014, "iron", 5) for i in range(9)]; k.box((1.08, 0, .95), (.1, .1, .16), "iron", (0, 0, 0), .01); A.append(k.done("gate", 0)); k = Kit(); [k.box((0, 0, z), (2.6, .04, .05), "iron", (0, 0, 0), 0) for z in (.2, 1.55)]; [rod(k, (-1.24 + .13 * i, 0, .05), (-1.24 + .13 * i, 0, 1.68), .014, "iron", 5) for i in range(20)]; A.append(k.done("railing", 0)); k = Kit(); k.sheet((0, 0, .02), (9, 4.6), "pool", n=(8, 5)); [b(k, 0, s * 2.5, -.4, 10.2, .5, .5, "stone", .03) for s in (-1, 1)]; [b(k, s * 4.8, 0, -.4, .6, 5.4, .5, "stone", .03) for s in (-1, 1)]; [k.tube([(3.9, s * .24, -.3), (3.9, s * .24, .9), (4.2, s * .24, 1.0), (4.5, s * .24, .9), (4.5, s * .24, .1)], .022, "trim", 7) for s in (-1, 1)]; A.append(k.done("pool", 6, .5)); k = Kit()
    for i in range(16): k.box((-1.58 + .21 * i, 0, .56), (.12, .03, 1.02 + .06 * (i % 2)), "trim", (0, 0, 0), .004)
    [k.box((0, .035, z), (3.36, .04, .09), "trim", (0, 0, 0), .004) for z in (.3, .86)]; A.append(k.done("fence", 4, .3)); k = Kit(); k.box((0, 0, .5), (1.6, .03, .09), "trim", (0, .32, 0), .004) # the same fence, after a bad winter
    for i in range(16):
        if i in (3, 4, 7, 11): continue
        k.box((-1.58 + .21 * i, R.uniform(-.05, .1), .5 + R.uniform(-.12, .04)), (.12, .03, 1.02), "trim", (R.uniform(-.25, .3), R.uniform(-.35, .35), 0), .004)
    [k.box((R.uniform(-1.4, 1.4), -.4 + R.uniform(-.2, .2), .03), (1.0, .12, .03), "trim", (0, 0, R.random() * 3), .004) for _ in range(4)]; k.box((-.6, .035, .86), (2.1, .04, .09), "trim", (0, .12, 0), .004); A.append(k.done("broken", 4, .3)); return A
def small():
    A = []; k = Kit() # a letter folded into a boat, 0.42 long, a light in it
    L, W, H = .34, .15, .16; hull_ = [(-L, 0, H * 1.15), (-L * .42, -W, H * .5), (0, -W * 1.12, H * .42), (L * .42, -W, H * .5), (L, 0, H * 1.15)]; keel = [(-L * .62, 0, .0), (-L * .3, -W * .35, -.03), (0, -W * .42, -.04), (L * .3, -W * .35, -.03), (L * .62, 0, .0)]
    for s in (-1, 1): g = [[(x, y * s, z) for x, y, z in r] for r in (keel, hull_)]; k.grid([r if s > 0 else r[::-1] for r in g], [[(i / 4, j) for i in range(5)][::1 if s > 0 else -1] for j in (0, 1)], "paper")
    k.face([k.b.verts.new(p) for p in ((-L * .62, 0, .0), (-L * .3, -W * .35, -.03), (0, -W * .42, -.04), (L * .3, -W * .35, -.03), (L * .62, 0, 0), (L * .3, W * .35, -.03), (0, W * .42, -.04), (-L * .3, W * .35, -.03))][::-1], [(0, 0)] * 8, "paper")
    for s in (-1, 1): V = [k.b.verts.new(p) for p in ((-.15, s * .012, .02), (.15, s * .012, .02), (0, s * .004, .34))]; k.face(V if s < 0 else V[::-1], [(0, 0), (1, 0), (.5, 1)], "paper")
    k.lathe([(0, 0), (.022, .006), (.026, .03), (.012, .06), (0, .075)], "flame", (.17, 0, .05), 8); A.append(k.done("boat", 0)); k = Kit()
    for i in range(26):
        a = R.random() * 6.28; q = R.random() ** .5 * .55; x, y = math.cos(a) * q, math.sin(a) * q; h = R.uniform(1.0, 2.1); lx, ly = R.uniform(-.3, .3), R.uniform(-.3, .3); P = [(x + lx * t * t, y + ly * t * t, -.6 + (h + .6) * t) for t in (0, .35, .7, 1)]; w = .022; c, s = math.cos(a), math.sin(a)
        k.grid([[(p[0] - s * w * (1 - .8 * t) * e, p[1] + c * w * (1 - .8 * t) * e, p[2]) for e in (-1, 1)] for p, t in zip(P, (0, .35, .7, 1))], [[(e, t) for e in (0, 1)] for t in (0, .35, .7, 1)], "reed")
        if i % 4 == 0: k.lathe([(0, 0), (.024, .02), (.026, .16), (0, .2)], "bark", (P[-1][0], P[-1][1], P[-1][2] - .1), 7)
    A.append(k.done("reeds", 0)); k = Kit()
    for i in range(9):
        a = i * 2.4; q = .3 + .13 * i; x, y = math.cos(a) * q, math.sin(a) * q; r = R.uniform(.13, .24); t0 = R.random() * 6; k.face([k.b.verts.new((x, y, .015 + .002 * i))] + [k.b.verts.new((x + math.cos(t0 + t) * r, y + math.sin(t0 + t) * r, .015 + .002 * i)) for t in [6.0 * j / 12 for j in range(13)]], [(.5, .5)] * 14, "lily")
        if i % 4 == 1: [k.lathe([(0, 0), (.05 - .012 * j, .02 + .02 * j), (.075 - .016 * j, .07 + .02 * j)], "petal", (x, y, .02), 7) for j in range(3)]
    A.append(k.done("lilies", 0)); k = Kit(); b(k, 0, 0, 0, .1, .1, 1.15, "timber", .01); k.box((0, -.02, 1.24), (.2, .44, .2), "iron", (0, 0, 0), .05); k.box((.115, .06, 1.34), (.015, .04, .16), "flag", (0, 0, 0), 0); A.append(k.done("mailbox", 6, .3)); k = Kit(); b(k, 0, 0, -.2, .05, .05, 1.55, "timber", .005); k.box((0, -.03, 1.2), (.34, .02, .26), "paper", (0, 0, 0), .003); k.box((0, -.036, 1.3), (.34, .02, .05), "flag", (0, 0, 0), .002); A.append(k.done("marker", 0)); k = Kit()
    for x in (-1.0, 1.0): b(k, x, 0, -.3, .1, .1, 2.6, "timber", .01)
    k.box((0, 0, 1.55), (2.1, .07, 1.3), "timber", (0, 0, 0), .01); k.box((0, -.045, 1.55), (1.94, .02, 1.14), "board", (0, 0, 0), .004); k.box((0, 0, 2.36), (2.5, .5, .06), "roof", (.12, 0, 0), .01); [k.box((-.66 + .44 * (i % 4), -.06, 1.8 - .5 * (i // 4)), (.32, .012, .42), "paper", (0, 0, 0), .002) for i in range(8)]; A.append(k.done("notice", 6, .4)); k = Kit()
    for y in (-.2, -.07, .06, .19): k.box((0, y, .46), (1.7, .11, .035), "timber", (0, 0, 0), .006)
    for z in (.62, .76, .9): k.box((0, .27 + (z - .6) * .25, z), (1.7, .03, .11), "timber", (-.2, 0, 0), .006)
    for x in (-.72, .72): b(k, x, -.18, 0, .06, .06, .45, "iron", .005); rod(k, (x, .22, 0), (x, .36, .98), .03, "iron", 6); k.box((x, 0, .43), (.05, .46, .04), "iron", (0, 0, 0), 0)
    A.append(k.done("bench", 6, .4)); k = Kit(); rnd = random.Random(2) # a tuft of meadow
    for i in range(34):
        a = rnd.random() * 6.28; q = rnd.random() ** .5 * .6; x, y = math.cos(a) * q, math.sin(a) * q; h = rnd.uniform(.16, .46); lx, ly = rnd.uniform(-.14, .14), rnd.uniform(-.14, .14); V = [k.b.verts.new(p) for p in ((x - .012, y, 0), (x + .012, y + .004, 0), (x + lx, y + ly, h))]; k.face(V, [(0, 0), (1, 0), (rnd.random(), 1)], "grass")
        if i % 6 == 0: k.lathe([(0, 0), (.03, .012), (0, .02)], "petal", (x + lx, y + ly, h), 6)
    A.append(k.done("tuft", 0)); return A
clear(); A = [*built(), *small(), lamppost("lamppost", 3.4, 0, "iron", "lamp"), tree("tree_a", 9, 3.2, 900, .58, seed=5, trunk=.24, balls=8), tree("tree_b", 7, 2.5, 640, .54, seed=9, trunk=.2), tree("blossom", 5.4, 2.4, 760, .34, m="blossom", seed=12, trunk=.17, balls=7, lean=.5), pine("pine", 11, 2.5, 9, 5), rock()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "river.glb")
