"""London for /software-development-company-uk: the embankment, a brick street, an arcade of shops, a square."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["brick", "stone", "iron", "lamp", "white", "black", "pane", "bright", "wood", "gilt", "red", "paint", "dark", "glass", "tyre", "chrome", "tail", "head", "slate", "roofglass", "bark", "leaf", "facade", "face", "good_a", "good_b", "good_c", "fur", "paper"]

def sash(k, x, y, z, w, h, lit=False, bars=3, arch_=True):
    """A sliding sash in a wall that faces +x."""
    k.box((x - .06, y, z + h / 2), (.1, w, h), "bright" if lit else "pane", bev=0)
    for s in (-1, 1): k.box((x - .0, y + s * (w / 2 - .035), z + h / 2), (.1, .07, h), "white", bev=.008)
    for q in (.02, .5, .985): k.box((x + (.02 if q < .6 else 0), y, z + h * q), (.09, w, .07), "white", bev=.008)
    for i in range(1, bars): k.box((x - .01, y - w / 2 + w * i / bars, z + h / 2), (.05, .025, h), "white", bev=0)
    for q in (.25, .75): k.box((x - .01, y, z + h * q), (.05, w, .025), "white", bev=0)
    k.box((x + .07, y, z - .06), (.24, w + .22, .1), "stone", bev=.015)
    if arch_: # brick arch over it
        n = 9
        for i in range(n): t = (i / (n - 1) - .5) * 2; k.box((x + .015, y + t * (w / 2 + .06), z + h + .13), (.05, w / n * .86, .24), "red", (t * .34, 0, 0), bev=.004)
def house(name, lit, seed, door="paint"):
    """One of a terrace, facing +x, six metres wide, back to x = -9."""
    rnd = random.Random(seed); k = Kit(); W = 3.0
    wallbox(k, -9, 0, -W, W, 3.5, 13.6, "brick"); wallbox(k, -9, 0, -W, W, 0, 3.5, "white"); k.box((.05, 0, 3.55), (.26, 6.04, .2), "stone", bev=.03); k.box((.12, 0, 13.45), (.44, 6.04, .3), "stone", bev=.05); k.box((-.1, 0, 14.1), (.3, 6.0, 1.0), "brick", bev=.02); k.box((-.1, 0, 14.65), (.42, 6.04, .1), "stone", bev=.02)
    for i in range(5): k.box((.012, 0, .5 + i * .6), (.03, 5.98, .02), "stone", bev=0)
    n = 0
    for z, h in ((4.3, 2.5), (7.5, 2.1), (10.5, 1.7)):
        for y in (-2, 0, 2): sash(k, 0, y, z, 1.12, h, n in lit); n += 1
    for y in (-.0, 2): sash(k, 0, y - .1, .95, 1.15, 1.9, n in lit, 3, False); n += 1
    y = -2.0; k.box((-.05, y, 1.25), (.12, 1.05, 2.3), door, bev=.02); k.box((.0, y, 2.62), (.1, 1.1, .5), "bright", bev=0)
    for i in range(5): a = pi * i / 4; k.tube([(.06, y, 2.4), (.06, y + math.cos(a) * .52, 2.4 + math.sin(a) * .45)], .014, "white", 4)
    for z, h in ((.5, .55), (1.2, .55), (1.85, .55)): [k.box((.02, y + s * .24, z + h * .4), (.04, .36, h), door, bev=.02) for s in (-1, 1)]
    k.lathe([(0, .05), (.035, .04), (.04, 0)], "gilt", (.06, y + .4, 1.2), 10, (0, pi / 2, 0)); k.lathe([(.06, .02), (.075, .03), (.06, .045)], "gilt", (.06, y, 1.62), 14, (0, pi / 2, 0))
    for s in (-1, 1): k.lathe([(.13, 0), (.13, .1), (.1, .14), (.09, 2.6), (.13, 2.68), (.14, 2.76)], "white", (.3, y + s * .68, .12), 14)
    k.box((.28, y, 3.02), (.7, 1.75, .22), "white", bev=.03); [k.box((.45 + i * .3, y, .08 - i * .0), (.5, 1.7 - i * .1, .16 - i * .06), "stone", bev=.02) for i in range(2)]
    for i in range(19): # railings before the area
        q = -1.05 + i * .213; k.tube([(1.15, q, 0), (1.15, q, 1.05)], .012, "black", 5); k.lathe([(.0, .1), (.022, .03), (0, 0)], "black", (1.15, q, 1.04), 5)
    k.tube([(1.15, -1.05, .92), (1.15, 2.95, .92)], .018, "black", 5); k.tube([(1.15, -1.05, .1), (1.15, 2.95, .1)], .018, "black", 5)
    k.box((-4.5, W - .4, 15.4), (1.6, .8, 2.2), "brick", bev=.03); [k.lathe([(.11, 0), (.13, .5), (.15, .52)], "red", (-4.5 + i * .4 - .6, W - .4, 16.5), 10) for i in range(4)]
    k.grid([[(-.4, y, 14.1), (-4.5, y, 15.9), (-8.8, y, 14.1)] for y in (-W, W)], [[(y, 0), (y, 4), (y, 8)] for y in (-W, W)], "slate"); return k.done(name, 14, 1.0)
def pub():
    """The corner: green front, gilt lettering strip, lanterns, baskets."""
    k = Kit(); wallbox(k, -10, 0, -5, 5, 3.7, 11, "brick"); k.box((-.1, 0, 1.8), (.3, 10, 3.6), "dark", bev=0)
    k.box((.12, 0, 3.55), (.4, 10.1, .55), "paint", bev=.04); k.box((.34, 0, 3.55), (.02, 7.4, .3), "gilt", bev=.004); k.box((.2, 0, 3.88), (.66, 10.2, .12), "stone", bev=.03)
    for i in range(6): y = -4.9 + i * 1.96; k.box((.12, y, 1.65), (.24, .3, 3.3), "paint", bev=.03, seg=2); k.box((.16, y, 3.2), (.32, .4, .16), "gilt", bev=.02)
    for i in range(5):
        y = -3.92 + i * 1.96
        if i == 2: k.box((.04, y, 1.3), (.1, 1.5, 2.6), "paint", bev=.02); [k.box((.1, y + s * .37, 1.75), (.03, .56, 1.3), "bright", bev=.004) for s in (-1, 1)]; k.box((.06, y, 2.95), (.06, 1.5, .5), "bright", bev=0); continue
        k.box((.1, y, .45), (.16, 1.66, .9), "paint", bev=.02); k.box((.05, y, 1.95), (.06, 1.62, 2.0), "bright", bev=0)
        for q in (-.54, 0, .54): k.box((.1, y + q, 1.95), (.05, .05, 2.0), "paint", bev=.006)
        k.box((.1, y, 2.45), (.05, 1.62, .05), "paint", bev=.006)
    n = 0
    for z in (4.7, 8.0):
        for y in (-3.6, -1.2, 1.2, 3.6): sash(k, 0, y, z, 1.15, 2.1, n in (0, 1, 3, 6)); n += 1
    k.box((.1, 0, 11.1), (.5, 10.1, .4), "stone", bev=.05)
    rnd = random.Random(8)
    for y in (-3.92, -1.96, 1.96, 3.92): leafball(k, (.75, y * 1.0, 3.0), .42, 260, .13, "leaf", rnd, .8); [k.lathe([(0, .03), (.045, 0), (0, -.02)], "red" if i % 3 else "white", (.75 + math.cos(i * 2.4) * .36, y + math.sin(i * 2.4) * .36, 3.05 + .2 * math.sin(i * 1.3)), 6) for i in range(26)]; k.tube([(.75, y, 3.4), (.4, y, 3.8)], .012, "black", 4)
    k.tube([(.1, 5.0, 6.6), (1.5, 5.0, 6.6)], .035, "black", 6); k.box((.85, 5.0, 5.85), (1.0, .08, 1.25), "paint", bev=.02); k.box((.85, 5.0, 5.85), (.8, .1, 1.0), "gilt", bev=.01); return k.done("pub", 14, .9)
def street():
    A = []; k = Kit(); D = 8.0 # eight metres of river wall, river on the -x side
    k.box((0, D / 2, .55), (.62, D, 1.1), "stone", bev=.03); k.box((0, D / 2, 1.16), (.8, D, .16), "stone", bev=.04, seg=2); k.box((-.2, D / 2, -2.5), (.5, D, 5), "stone", bev=0)
    k.box((0, .5, .75), (1.05, 1.05, 1.5), "stone", bev=.05); k.box((0, .5, 1.56), (1.2, 1.2, .16), "stone", bev=.04)
    k.lathe([(.36, 0), (.36, .1), (.24, .2), (.2, .5), (.28, .62), (.14, .8), (.08, 1.1), (.07, 2.5), (.11, 2.56), (.07, 2.64), (.07, 2.95), (.16, 3.0)], "black", (0, .5, 1.62), 18)
    for i in range(4): a = i * pi / 2 + .4; k.tube([(math.cos(a) * .2, .5 + math.sin(a) * .2, 2.2), (math.cos(a) * .42, .5 + math.sin(a) * .42, 2.0), (math.cos(a) * .4, .5 + math.sin(a) * .4, 1.72)], .055, "black", 6)
    k.lathe([(.1, 0), (.2, .06), (.29, .26), (.27, .46), (.14, .6), (.03, .64)], "lamp", (0, .5, 4.6), 20); k.lathe([(.17, .56), (.12, .66), (.05, .7), (.04, .82), (0, .86)], "black", (0, .5, 4.6), 14)
    A.append(k.done("parapet", 12, .7)); k = Kit()
    k.box((0, 0, .44), (.5, 1.9, .07), "wood", bev=.02); [k.box((-.24 - i * .035, 0, .62 + i * .13), (.04, 1.9, .1), "wood", (0, -.2, 0), bev=.012) for i in range(3)]
    for y in (-.8, .8): k.tube([(.26, y, 0), (.22, y, .42), (-.2, y, .42), (-.38, y, .95)], .035, "black", 6); k.tube([(-.2, y, .42), (-.34, y, 0)], .035, "black", 6); k.tube([(.22, y, .42), (.24, y, .66), (-.24, y, .68)], .03, "black", 6)
    A.append(k.done("bench", 10, .4)); k = Kit() # a telephone kiosk
    for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1)): k.box((x * .4, y * .4, 1.15), (.11, .11, 2.1), "red", bev=.02)
    k.box((0, 0, .06), (.95, .95, .12), "red", bev=.02); k.box((0, 0, 2.3), (.96, .96, .3), "red", bev=.03); k.grid([[(.48 * math.cos(b) * math.cos(a), .48 * math.cos(b) * math.sin(a), 2.45 + .2 * math.sin(b)) for a in [2 * pi * i / 20 for i in range(20)]] for b in [pi / 2 * j / 5 for j in range(6)]], [[(i, j) for i in range(20)] for j in range(6)], "red", True)
    for a in range(4):
        c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][a]; k.box((c * .38, s * .38, 1.15), (.02 if c else .7, .02 if s else .7, 2.0), "bright", bev=0); k.box((c * .485, s * .485, 2.32), (.02 if c else .66, .02 if s else .66, .17), "lamp", bev=0)
        for i in range(1, 8): k.box((c * .4, s * .4, .12 + i * .26), (.05 if c else .7, .05 if s else .7, .035), "red", bev=0)
        for o in (-.17, .17): k.box((c * .4 - s * o, s * .4 + c * o, 1.15), (.05 if c else .03, .05 if s else .03, 2.0), "red", bev=0)
    A.append(k.done("kiosk", 12, .4)); return A
def bus():
    k = Kit(); L = 9.2
    body(k, [(-L / 2, 1.1, 1.05, .5, 4.25), (-L / 2 + .15, 1.24, 1.2, .38, 4.36), (L / 2 - 1.1, 1.24, 1.2, .38, 4.36), (L / 2 - .25, 1.2, 1.12, .4, 4.32), (L / 2, 1.05, .98, .5, 4.16)], "red", .3)
    for s in (-1, 1):
        for z, h in ((1.75, .9), (3.2, .82)):
            for i in range(7): k.box((s * 1.232, -L / 2 + .95 + i * 1.18, z), (.03, 1.06, h), "bright", bev=.03)
        k.box((s * 1.245, 0, 2.47), (.02, L - .8, .1), "gilt", bev=.004); k.box((s * 1.245, -.2, 2.75), (.02, 5.2, .36), "paper", bev=.006)
        for y in (-2.7, 2.9): arch(k, s * 1.24, y, .56); wheel(k, (s * 1.08, y, .48), .48, .32, s, hub="red")
        k.box((s * .8, L / 2 + .005, .85), (.26, .05, .16), "head", bev=.02); k.box((s * .95, -L / 2 - .01, 1.0), (.16, .04, .34), "tail", bev=.01)
    for y, e in ((L / 2 - .1, 1), (-L / 2 + .02, -1)): k.box((0, y + e * .06, 3.25), (1.9, .06, .8), "bright", bev=.03); k.box((0, y + e * .1, 1.85), (2.0, .06, 1.1), "bright", bev=.03)
    k.box((0, L / 2 + .02, 2.68), (1.3, .05, .3), "lamp", bev=.01); k.box((0, L / 2 + .03, .58), (2.3, .12, .16), "black", bev=.03); return k.done("bus", 16, .7)
def cab():
    k = Kit(); body(k, [(-2.2, .72, .7, .46, .98), (-2.05, .84, .8, .34, 1.08), (-.9, .88, .84, .3, 1.1), (.7, .88, .84, .3, 1.08), (1.5, .84, .72, .34, 1.02), (2.1, .74, .6, .42, .92), (2.25, .6, .5, .52, .82)], "black", .16)
    cabin(k, [(1.05, -1.85, .75, .8, .8), (1.55, -1.6, .42, .74, .72), (1.68, -1.5, .3, .7, .68), (1.77, -1.25, .05, .56, .54)], "glass", "black"); k.box((0, .08, 1.84), (.5, .14, .13), "lamp", bev=.03)
    for s in (-1, 1):
        for y in (-1.35, 1.42): arch(k, s * .87, y, .4, "dark", "black"); wheel(k, (s * .78, y, .34), .34, .2, s)
        k.lathe([(0, .03), (.12, .02), (.135, 0)], "head", (s * .62, 2.14, .74), 14, (-pi / 2, 0, 0)); k.box((s * .66, -2.21, .8), (.12, .04, .26), "tail", bev=.01)
    k.box((0, 2.25, .68), (.5, .06, .36), "chrome", bev=.05, seg=2); k.box((0, 2.3, .46), (1.5, .08, .1), "chrome", bev=.03); return k.done("cab", 20, .5)
def arcade():
    """Four metres of the arcade: a shop on either side under one bay of iron and glass."""
    A = []; k = Kit(); D = 4.0; X = 3.1
    for s in (-1, 1):
        k.box((s * (X + .15), .22, 2.1), (.5, .44, 4.2), "white", bev=.03, seg=2); k.box((s * (X + .1), .22, .3), (.66, .56, .6), "stone", bev=.03); k.box((s * (X + .1), .22, 4.05), (.7, .6, .24), "gilt", bev=.04)
        k.box((s * (X + .12), D / 2 + .2, 3.62), (.36, D - .44, .5), "black", bev=.03); k.box((s * (X - .07), D / 2 + .2, 3.62), (.02, 2.6, .26), "gilt", bev=.004); k.box((s * (X + .1), D / 2, 4.28), (.74, D, .16), "white", bev=.04)
        n = 8; P = [(s * (X - .02 - .42 * math.sin(pi * i / n) ** .8), .62 + 2.2 * i / n) for i in range(n + 1)] # the bow window
        for i in range(n + 1): k.tube([(*P[i], .62), (*P[i], 3.3)], .022 if 0 < i < n else .05, "black", 5)
        for z in (.62, 1.29, 1.96, 2.63, 3.32): k.tube([(*p, z) for p in P], .02 if .7 < z < 3 else .05, "black", 5)
        k.grid([[(x, y, z) for x, y in P] for z in (.02, .3, .62)], [[(y, z) for x, y in P] for z in (.02, .3, .62)], "black"); k.grid([[(p[0], p[1], .66), (s * (X + .5), p[1], .66)] for p in P], [[(0, p[1]), (.6, p[1])] for p in P], "wood")
        k.grid([[(p[0], p[1], 3.34), (s * (X + .5), p[1], 3.34)] for p in P], [[(0, p[1]), (.6, p[1])] for p in P], "white")
        k.box((s * (X + .1), 3.38, 1.35), (.08, .86, 2.4), "black", bev=.02); k.box((s * (X + .05), 3.38, 1.7), (.05, .6, 1.5), "bright", bev=.01); k.lathe([(0, .04), (.03, .03), (.035, 0)], "gilt", (s * (X + .04), 3.05, 1.15), 8, (0, -s * pi / 2, 0)); k.box((s * (X + .1), 3.38, 2.95), (.06, .86, .5), "bright", bev=0)
        k.box((s * (X + 1.4), D / 2, 2), (.1, D, 4), "bright", bev=0) # back of the shop
        for y in (1.1, 2.9): k.box((s * (X + .28), y, 5.6), (.08, .95, 1.7), "pane", bev=0); [k.box((s * (X + .22), y + q, 5.6), (.08, .07, 1.8), "white", bev=.01) for q in (-.5, 0, .5)]; [k.box((s * (X + .22), y, z), (.08, 1.06, .07), "white", bev=.01) for z in (4.72, 5.6, 6.48)]
        k.box((s * (X + .35), D / 2, 5.7), (.1, D, 2.9), "white", bev=0); k.box((s * (X + .15), D / 2, 7.1), (.5, D, .22), "white", bev=.05)
    R = [(X * math.cos(a) * 1.02, 7.1 + 2.5 * math.sin(a)) for a in [pi * i / 16 for i in range(17)]]
    for y in (.0, 2.0): k.tube([(x, y, z) for x, z in R], .075 if y == 0 else .04, "black", 6)
    for x, z in R[1:-1:2]: k.tube([(x, 0, z), (x, D, z)], .025, "black", 4)
    k.grid([[(x, y, z + .03) for x, z in R] for y in (0, D)], [[(i, y) for i in range(17)] for y in (0, D)], "roofglass")
    k.tube([(0, .02, 9.5), (0, .02, 5.5)], .014, "black", 5); k.lathe([(.05, 0), (.17, .08), (.23, .5), (.2, .52)], "lamp", (0, .02, 4.85), 8); k.lathe([(.25, .5), (.2, .58), (.07, .72), (.03, .78)], "black", (0, .02, 4.85), 8); [k.tube([(math.cos(a) * .18, .02 + math.sin(a) * .18, 4.92), (math.cos(a) * .235, .02 + math.sin(a) * .235, 5.36)], .011, "black", 4) for a in [pi / 4 * i for i in range(8)]]
    A.append(k.done("arcade", 14, .8)); k = Kit() # its front, seen from the street
    for s in (-1, 1): k.box((s * 4.6, -.3, 5.5), (2.4, 1.0, 11), "stone", bev=.06); k.lathe([(.42, 0), (.42, .3), (.32, .4), (.28, 6.1), (.4, 6.3), (.44, 6.5)], "stone", (s * 3.3, .55, 0), 20)
    k.box((0, -.1, 7.2), (8.6, 1.5, .9), "stone", bev=.06); k.box((0, .1, 7.75), (9, 1.8, .2), "stone", bev=.05); k.box((0, .68, 7.2), (5.6, .04, .46), "gilt", bev=.006)
    n = 18; O = [[(math.cos(a) * r, y, 8.0 + math.sin(a) * r) for a in [pi * i / n for i in range(n + 1)]] for r, y in ((3.0, .35), (3.6, .35), (3.6, -.6))]; k.grid(O, [[(i, j) for i in range(n + 1)] for j in range(3)], "stone")
    k.grid([[(math.cos(a) * r, 0, 8.0 + math.sin(a) * r) for a in [pi * i / n for i in range(n + 1)]] for r in (.0, 3.0)], [[(math.cos(a) * r, math.sin(a) * r) for a in [pi * i / n for i in range(n + 1)]] for r in (0, 3)], "bright")
    for i in range(1, 8): a = pi * i / 8; k.tube([(0, .1, 8), (math.cos(a) * 3, .1, 8 + math.sin(a) * 3)], .05, "black", 5)
    for r in (1.1, 2.1): k.tube([(math.cos(a) * r, .1, 8 + math.sin(a) * r) for a in [pi * i / n for i in range(n + 1)]], .035, "black", 5)
    A.append(k.done("portal", 14, 1.2)); return A
def goods():
    """What stands in four windows, 2.1 m of it along y, seen from +x."""
    A = []; rnd = random.Random(4); k = Kit() # a club's stores: racks of glasses, crates, balls
    for z in (.0, .62, 1.24): k.box((-.1, 0, z - .02), (.42, 2.1, .03), "wood", bev=.004)
    for z in (.0, .62): [k.lathe([(.0, 0), (.045, .005), (.012, .02), (.01, .1), (.055, .15), (.06, .27), (.056, .27)], "glass", (.0 + .11 * (i % 2) - .1, -.95 + i * .1, z), 12) for i in range(20)]
    for i in range(5): k.box((-.08, -.8 + i * .42, 1.4), (.34, .36, .28), "good_a" if i % 2 else "wood", (0, 0, .06 * (i % 3 - 1)), bev=.01)
    for i in range(6): k.lathe([(math.sin(pi * j / 8) * .1, .1 - math.cos(pi * j / 8) * .1) for j in range(9)], "good_c" if i % 2 else "good_b", (-.05, -.8 + i * .33, 1.86 - .3 * (i > 9)), 14)
    A.append(k.done("window_club", 10, .3)); k = Kit() # a chemist's: jars, bottles, scales
    for z in (.0, .55, 1.1, 1.62): k.box((-.1, 0, z - .02), (.4, 2.1, .03), "wood", bev=.004)
    for r, z in enumerate((0, .55, 1.1, 1.62)):
        for i in range(13):
            h = .22 + .16 * rnd.random(); w = .05 + .03 * rnd.random(); k.lathe([(0, 0), (w, .005), (w, h * .66), (w * .45, h * .8), (w * .42, h), (w * .55, h + .005), (w * .55, h + .05), (0, h + .06)], ("good_a", "good_b", "good_c", "paper")[(i + r) % 4], (-.08 + .06 * (i % 2), -.95 + i * .158, z), 14); k.box((-.08 + .06 * (i % 2) + w * .98, -.95 + i * .158, z + h * .34), (.006, w * 1.0, h * .3), "paper", bev=0)
    A.append(k.done("window_chemist", 10, .3)); k = Kit() # learning things: blocks, an abacus, books
    for z in (0, .75): k.box((-.1, 0, z - .02), (.42, 2.1, .03), "wood", bev=.004)
    for i, (y, z, r) in enumerate(((-.85, 0, .1), (-.64, 0, -.2), (-.42, 0, .3), (-.75, .2, .3), (-.52, .2, -.1), (-.64, .4, .15))): k.box((0, y, z + .1), (.19, .19, .19), ("good_a", "good_b", "good_c")[i % 3], (0, 0, r), bev=.015, seg=2)
    for s in (-1, 1): k.box((0, .35 + s * .42, .36), (.06, .05, .72), "wood", bev=.01)
    for i in range(5):
        z = .12 + i * .13; k.tube([(0, -.06, z), (0, .76, z)], .008, "gilt", 5); [k.lathe([(.012, -.028), (.05, -.02), (.05, .02), (.012, .028)], ("good_a", "good_c", "good_b")[i % 3], (0, (-.02 + j * .062) if j < 5 + i % 3 else (.72 - (9 - j) * .062), z), 10, (pi / 2, 0, 0)) for j in range(10)]
    for z in (.01, .72): k.box((0, .35, z + .01), (.08, .92, .04), "wood", bev=.01)
    y = -.95
    for i in range(24): w = .035 + .035 * rnd.random(); h = .3 + .16 * rnd.random(); k.box((-.08, y + w / 2, .75 + h / 2), (.24, w * .94, h), ("good_a", "good_b", "good_c", "paper")[i % 4], bev=.004); y += w
    k.lathe([(math.sin(pi * j / 10) * .2, .2 - math.cos(pi * j / 10) * .2) for j in range(11)], "good_b", (0, .75, .88), 20, (.4, 0, 0)); k.lathe([(.14, 0), (.12, .02), (.02, .04), (.015, .1)], "gilt", (0, .75, .76), 14); A.append(k.done("window_learn", 10, .3)); k = Kit() # a pet shop: a bed, leads, tins
    k.box((-.1, 0, -.02), (.42, 2.1, .03), "wood", bev=.004); k.box((-.1, 0, 1.28), (.36, 2.1, .03), "wood", bev=.004); k.lathe([(0, .03), (.3, .04), (.4, .16), (.46, .18), (.47, .08), (.42, 0)], "good_a", (-.02, .45, 0), 26)
    for i in range(9): k.lathe([(0, 0), (.06, 0), (.06, .15), (0, .15)], ("good_b", "good_c", "paper")[i % 3], (-.05, -.9 + (i % 5) * .15 + (.07 if i > 4 else 0), .15 * (i > 4)), 16)
    for i in range(6): y = -.85 + i * .34; k.tube([(-.05, y, 1.95), (-.04, y + .04, 1.55), (-.02, y, 1.38), (-.04, y - .05, 1.6), (-.05, y, 1.95)], .011, ("good_a", "good_c")[i % 2], 5); k.lathe([(math.sin(pi * j / 8) * .055, .055 - math.cos(pi * j / 8) * .055) for j in range(9)], "good_c", (-.05, y + .12, 1.3), 10)
    A.append(k.done("window_pets", 10, .3)); return A
def dog():
    """A small terrier sitting up, facing +y."""
    k = Kit()
    def blob(secs, m="fur", n=14): hull(k, [[(cx + math.cos(a) * rx, cy + math.sin(a) * ry * ty, cz + math.sin(a) * ry * tz) for a in [2 * pi * i / n for i in range(n)]] for cx, cy, cz, rx, ry, ty, tz in secs][::-1], m)
    blob([(0, -.13, .02, .06, .05, 1, .2), (0, -.12, .08, .125, .13, 1, .3), (0, -.09, .17, .12, .12, 1, .35), (0, -.03, .28, .095, .095, 1, .4), (0, .02, .37, .075, .075, 1, .4), (0, .035, .45, .06, .06, 1, .3)])
    blob([(0, -.035, .5, .05, .05, 0, 1), (0, .0, .505, .078, .078, 0, 1), (0, .06, .505, .078, .072, 0, 1), (0, .1, .49, .058, .052, 0, 1), (0, .15, .475, .04, .036, 0, 1), (0, .185, .475, .026, .022, 0, 1)])
    k.lathe([(0, .02), (.014, .012), (.016, 0)], "dark", (0, .185, .482), 10, (-pi / 2, 0, 0))
    for s in (-1, 1):
        k.lathe([(0, .012), (.009, .008), (.011, 0)], "dark", (s * .035, .1, .53), 8, (-1.1, 0, 0)); V = [(s * .035, .0, .565), (s * .085, .0, .545), (s * .075, .045, .605)]; [k.face([k.b.verts.new(v) for v in (V if q else V[::-1])], [(0, 0), (1, 0), (0, 1)], "fur") for q in (0, 1)]
        blob([(s * .055, .05, .0, .026, .034, 1, .1), (s * .055, .045, .03, .024, .026, 1, .1), (s * .055, .03, .18, .027, .03, 1, .1), (s * .06, .01, .3, .035, .045, 1, .1)]); blob([(s * .1, .04, .0, .03, .07, 1, .1), (s * .1, .03, .03, .032, .07, 1, .1), (s * .1, -.05, .1, .05, .08, 1, .2), (s * .085, -.08, .18, .035, .05, 1, .2)])
    k.tube([(0, .03, .4), (.062, .03, .405), (0, .1, .41)], .01, "red", 6); k.tube([(0, -.22, .05), (.05, -.3, .06), (.03, -.34, .14)], lambda t: .026 * (1 - .6 * t), "fur", 7); return k.done("dog", 16, .15)
def railing():
    """Three metres of iron railing along y."""
    k = Kit(); k.box((0, 1.5, .12), (.26, 3.0, .24), "stone", bev=.03)
    for i in range(20): y = .075 + i * .15; k.tube([(0, y, .2), (0, y, 1.35)], .011, "black", 5); k.lathe([(0, .11), (.02, .04), (0, 0)], "black", (0, y, 1.34), 5)
    for z in (.36, 1.2): k.box((0, 1.5, z), (.03, 3.0, .035), "black", bev=0)
    k.tube([(0, 0, .2), (0, 0, 1.45)], .03, "black", 6); k.lathe([(math.sin(pi * j / 6) * .05, .05 - math.cos(pi * j / 6) * .05) for j in range(7)], "black", (0, 0, 1.44), 8); return k.done("railing", 10, .3)
def skyline():
    """Across the river, at full size."""
    A = []; k = Kit(); w = 5.5 # a clock tower
    wallbox(k, -w, w, -w, w, 0, 58, "stone"); [[k.box((x * w, y * w, 29), (1.3, 1.3, 58), "stone", bev=.1) for y in (-1, 1)] for x in (-1, 1)]
    for a in range(4):
        c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][a]
        for i in range(-3, 4): k.box((c * (w + .1) - s * i * 1.35, s * (w + .1) + c * i * 1.35, 24), (.3, .3, 46) if c or s else 0, "stone", bev=.05)
        k.box((c * (w + .5), s * (w + .5), 53), (1.2 if c else 11.6, 1.2 if s else 11.6, 11.6), "stone", bev=.15); k.lathe([(0, .5), (3.7, .5), (3.75, .45), (3.75, 0)], "face", (c * (w + .8), s * (w + .8), 53), 40, (0, pi / 2, a * pi / 2)); k.lathe([(3.7, .5), (3.9, .62), (4.15, .5), (4.15, 0)], "gilt", (c * (w + .8), s * (w + .8), 53), 40, (0, pi / 2, a * pi / 2))
    hull(k, [[(x * q, y * q, z) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for z, q in ((59, 6.6), (60.5, 6.6), (68, 4.2), (68.1, 4.8), (73, 4.6), (73.1, 4.0), (88, .5), (94, .05))], "slate"); [k.box((x * 4.2, y * 4.2, 70.5), (.5, .5, 5), "gilt", bev=.05) for x in (-1, 0, 1) for y in (-1, 0, 1) if x or y]; A.append(k.done("clocktower", 8, 4)); k = Kit() # a domed church
    wallbox(k, -34, 34, -14, 14, 0, 24, "stone"); [k.lathe([(1.3, 0), (1.1, 20), (1.6, 21)], "stone", (x, 15.2, 1), 12) for x in range(-30, 31, 6)]; k.lathe([(17, 22), (17, 27), (14, 27), (14, 44), (16, 44.5), (16, 46), (14.5, 46.5), (14.2, 52), (12.8, 58), (10, 63.5), (6, 67.5), (2.6, 69), (2.6, 77), (3, 77.5), (1.6, 80), (.2, 84), (.2, 92)], "slate", (0, 0, 0), 40)
    for i in range(24): a = 2 * pi * i / 24; k.lathe([(.8, 27), (.65, 42), (1, 43)], "stone", (math.cos(a) * 15.6, math.sin(a) * 15.6, 0), 8)
    for s in (-1, 1): k.box((s * 27, 8, 24), (11, 11, 34), "stone", bev=.3); k.lathe([(5, 40), (4.6, 48), (3, 52), (1.4, 54), (1.2, 60), (.1, 66)], "slate", (s * 27, 8, 0), 16)
    A.append(k.done("domechurch", 8, 5)); q = lambda a, b, z: [(a, b, z), (-a, b, z), (-a, -b, z), (a, -b, z)]
    k = Kit(); hull(k, [q(24, 9, z) for z in (0, 24)], "facade"); hull(k, [q(24.5, 9.5, 24), q(20, 4, 30)], "slate"); A.append(k.done("block_a")); k = Kit(); hull(k, [q(12, 12, 0), q(12, 12, 78), q(9, 9, 86)], "facade"); A.append(k.done("block_b")); k = Kit()
    hull(k, [q(15 * f, 15 * f, z) for z, f in ((0, 1), (150, .32), (190, .06))], "facade"); A.append(k.done("shard")); k = Kit() # a stone bridge arch, 28 m along y, deck 11 m wide
    n = 20; S = lambda y: 1.0 + 6.2 * math.sin(pi * min(1, max(0, (y - 2.5) / 23)))
    for s in (-1, 1): P = [[(s * 5.6, 28 * i / n, S(28 * i / n) if 2.5 < 28 * i / n < 25.5 else -3), (s * 5.6, 28 * i / n, 9.4)] for i in range(n + 1)]; k.grid(P if s > 0 else [p[::-1] for p in P], [[(p[1], p[2]) for p in r] for r in (P if s > 0 else [p[::-1] for p in P])], "stone")
    P = [[(x, 2.5 + 23 * i / n, 1.0 + 6.2 * math.sin(pi * i / n)) for x in (-5.6, 5.6)] for i in range(n + 1)]; k.grid(P, [[(p[0], p[1]) for p in r] for r in P], "stone"); k.box((0, 14, 9.3), (11.2, 28, .3), "dark", bev=0)
    for s in (-1, 1): k.box((s * 5.6, 14, 9.9), (.5, 28, 1.1), "stone", bev=.05); k.box((s * 5.6, 14, 10.5), (.7, 28, .16), "stone", bev=.04); k.box((s * 5.8, 0, 3.4), (1.8, 4.2, 13), "stone", bev=.3); k.lathe([(.14, 0), (.08, .5), (.06, 3.4), (.1, 3.5)], "black", (s * 5.6, 0, 10.4), 10); k.lathe([(.1, 0), (.28, .2), (.26, .5), (.05, .7)], "lamp", (s * 5.6, 0, 13.9), 12)
    A.append(k.done("bridge_arch", 10, 2)); return A
clear(); A = [house("house_a", (1, 3, 9), 1), house("house_b", (0, 5, 6, 10), 2, "black"), house("house_c", (2, 4, 8), 3, "red"), pub(), *street(), bus(), cab(), *arcade(), *goods(), dog(), railing(), lamppost("post", 4.8, 0), *skyline(), tree("plane", 12, 4.2, 1500, .55, seed=6, trunk=.32, balls=8, lean=.1), tree("bush", 1.5, .8, 420, .2, seed=3, trunk=.03, balls=4)]
if STEP == "kit": export(A, "london.glb")
