"""One plot of land over the years for /why-codenicely: a gulmohar and the house beside it, in six parts that are added one after another. Fronts face -y; the plot's corner is the origin."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "band", "concrete", "tile", "door", "wood", "slat", "iron", "steel", "pane", "bulb", "desk", "paper", "screen", "leaf", "bark", "bush", "flower", "pot", "stone", "solar", "tank", "bamboo", "blade", "rubber", "red", "dark", "cloth", "far"]
R = random.Random(12)
def shell(k, x0, x1, y0, y1, z0, z1, holes=(), m="wall", back=True, t=.22):
    """Four walls; holes in the front: (x0, x1, z0, z1)."""
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]}); zs = sorted({z0, z1, *[h[2] for h in holes], *[h[3] for h in holes]})
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(zs, zs[1:]):
            if any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in holes): continue
            k.box(((a + b) / 2, y0 + t / 2, (c + d) / 2), (b - a, t, d - c), m, bev=0)
    for x in (x0 + t / 2, x1 - t / 2): k.box((x, (y0 + y1) / 2, (z0 + z1) / 2), (t, y1 - y0, z1 - z0), m, bev=0)
    k.box(((x0 + x1) / 2, y1 - t / 2, (z0 + z1) / 2), (x1 - x0, t, z1 - z0), m, bev=0)
def window(k, x0, x1, z0, z1, y, n=2, bars=False, frame="wood", glass="pane"):
    w = x1 - x0; h = z1 - z0; k.box(((x0 + x1) / 2, y + .1, (z0 + z1) / 2), (w, .02, h), glass, bev=0)
    for x in [x0 + .035, x1 - .035] + [x0 + w * i / n for i in range(1, n)]: k.box((x, y + .06, (z0 + z1) / 2), (.06, .1, h), frame, bev=.008)
    for z in (z0 + .035, z1 - .035): k.box(((x0 + x1) / 2, y + .06, z), (w, .1, .07), frame, bev=.008)
    k.box(((x0 + x1) / 2, y - .06, z0 - .04), (w + .24, .34, .07), "concrete", bev=.01)
    if bars: [k.tube([(x0 + w * i / 9, y - .02, z0), (x0 + w * i / 9, y - .02, z1)], .009, "iron", 4) for i in range(1, 9)]
def slabtop(k, x0, x1, y0, y1, z, up=.55, m="wall"):
    k.box(((x0 + x1) / 2, (y0 + y1) / 2, z + .09), (x1 - x0 + .5, y1 - y0 + .5, .18), "concrete", bev=.02)
    if up:
        for x, y, w, d in (((x0 + x1) / 2, y0 + .08, x1 - x0, .16), ((x0 + x1) / 2, y1 - .08, x1 - x0, .16), (x0 + .08, (y0 + y1) / 2, .16, y1 - y0), (x1 - .08, (y0 + y1) / 2, .16, y1 - y0)): k.box((x, y, z + .18 + up / 2), (w, d, up), m, bev=0); k.box((x, y, z + .2 + up), (w + .06, d + .06, .05), "concrete", bev=.008)
def rail(k, x0, x1, y, z, n=None):
    n = n or round((x1 - x0) / .14); k.box(((x0 + x1) / 2, y, z + 1.0), (x1 - x0, .06, .05), "wood", bev=.01); k.box(((x0 + x1) / 2, y, z + .08), (x1 - x0, .04, .04), "iron", bev=0); [k.box((x0 + (x1 - x0) * i / n, y, z + .53), (.016, .016, .92), "iron", bev=0) for i in range(n + 1)]
def stages():
    A = []; k = Kit() # 1: one room
    H = 3.05; k.box((3.4, 2.2, .14), (5.4, 5.2, .28), "stone", bev=.03); shell(k, 1, 6, 0, 4.6, .28, H, [(1.7, 2.75, .28, 2.45), (3.5, 5.3, 1.05, 2.4)]); k.box((3.5, -.005, .62), (5.0, .02, .68), "band", bev=0)
    for s, x in ((-1, 1.97), (1, 2.48)): k.box((x, .1, 1.36), (.5, .05, 2.14), "door", bev=.012); [k.box((x, .065, z), (.36, .02, .62), "door", bev=.02) for z in (.82, 1.62)]
    k.box((2.22, -.03, 2.52), (1.3, .34, .1), "concrete", bev=.015); window(k, 3.5, 5.3, 1.05, 2.4, .05, 3, True); k.box((4.4, -.22, 2.56), (2.2, .6, .07), "concrete", bev=.012); slabtop(k, 1, 6, 0, 4.6, H)
    k.box((2.22, -.5, .14), (1.4, .5, .16), "stone", bev=.03); k.box((2.22, -.9, .06), (1.6, .5, .12), "stone", bev=.03); k.lathe([(0, 0), (.06, 0), (.07, .1), (.03, .16), (0, .17)], "bulb", (3.1, -.14, 2.22), 12); k.tube([(3.1, 0, 2.5), (3.1, -.14, 2.52), (3.1, -.14, 2.38)], .012, "iron", 5)
    k.box((4.4, .75, 1.05), (1.5, .7, .05), "wood", bev=.01); k.box((4.15, .72, 1.28), (.42, .03, .3), "dark", bev=.01); k.box((4.15, .74, 1.09), (.05, .05, .1), "dark", bev=0)
    k.lathe([(0, 0), (.62, 0), (.64, .05), (.62, 1.0), (.4, 1.2), (.18, 1.24), (.18, 1.3), (0, 1.3)], "tank", (5.1, 3.6, H + .3), 26); A.append(k.done("stage_1", 10, .9)); k = Kit() # 2: a second room behind a verandah
    k.box((8.6, 1.6, .14), (5.4, 6.6, .28), "stone", bev=.03); shell(k, 6, 11, 0, 4.6, .28, H, [(6.7, 8.9, .95, 2.45), (9.4, 10.4, .28, 2.45)]); k.box((8.5, -.005, .62), (5, .02, .68), "band", bev=0); window(k, 6.7, 8.9, .95, 2.45, .05, 3); k.box((9.9, .12, 1.36), (1.0, .05, 2.16), "door", bev=.012); k.box((9.9, .085, 1.7), (.66, .02, 1.0), "pane", bev=0); slabtop(k, 6, 11, 0, 4.6, H, .0)
    for x in (6.2, 8.5, 10.8): k.box((x, -1.7, 1.42), (.16, .16, 2.28), "wood", bev=.02); k.box((x, -1.7, .36), (.28, .28, .2), "stone", bev=.02); k.box((x, -1.45, 2.4), (.08, .6, .08), "wood", (.8, 0, 0), bev=0)
    k.box((8.5, -1.7, 2.62), (5.1, .16, .16), "wood", bev=.02); n = 34
    k.grid([[(5.8 + 5.4 * i / n, -2.05 + 2.1 * j / 6, 2.62 + .5 * j / 6 + .035 * abs(math.sin(pi * i / 1.0 * .5)) + .02 * (1 - j % 2)) for i in range(n + 1)] for j in range(7)], [[(5.4 * i / n, 2.1 * j / 6) for i in range(n + 1)] for j in range(7)], "tile"); k.box((8.5, -1.0, 2.6), (5.3, 2.1, .04), "slat", (.235, 0, 0), bev=0)
    k.box((7.4, -1.0, .72), (1.6, .42, .06), "wood", bev=.012); [k.box((7.4 + x, -1.0 + y, .49), (.06, .06, .42), "wood", bev=0) for x in (-.7, .7) for y in (-.15, .15)]
    for x in (6.5, 10.5): k.lathe([(0, 0), (.16, 0), (.22, .34), (.18, .34), (0, .3)], "pot", (x, -1.75, .28), 18); leafball(k, (x, -1.75, .85), .3, 90, .16, "bush", R)
    A.append(k.done("stage_2", 10, .9)); k = Kit() # 3: an upper floor in timber, with a balcony
    z = H + .18; T = z + 2.9; shell(k, 1.4, 11, 1.5, 4.9, z, T, [(2.0, 4.4, z + .05, z + 2.35), (5.2, 7.4, z + .8, z + 2.35), (8.2, 10.4, z + .8, z + 2.35)], "slat"); window(k, 2.0, 4.4, z + .05, z + 2.35, 1.55, 3); window(k, 5.2, 7.4, z + .8, z + 2.35, 1.55, 3); window(k, 8.2, 10.4, z + .8, z + 2.35, 1.55, 3); slabtop(k, 1.4, 11, 1.5, 4.9, T, 0); k.box((6.2, .9, T + .02), (10.6, 1.5, .12), "wood", bev=.02); rail(k, 1.1, 10.9, .12, z); [k.box((1.1, .12 + i * .17, z + .53), (.016, .016, .92), "iron", bev=0) for i in range(8)]
    for x in (3.2, 6.3, 9.3): k.lathe([(0, 0), (.09, 0), (.1, .14), (0, .2)], "bulb", (x, .75, T - .28), 12); k.tube([(x, .75, T - .1), (x, .75, T)], .01, "iron", 4)
    for x in (1.5, 4.9, 7.8, 10.6): k.box((x, .28, z + .2), (.8 if x > 2 else .5, .24, .24), "wood", bev=.02); leafball(k, (x, .25, z + .48), .26, 80, .14, "bush", R); [k.lathe([(0, 0), (.035, .02), (.045, .05), (0, .07)], "flower", (x - .25 + .1 * i, .18 + .1 * R.random(), z + .5 + .12 * R.random()), 6) for i in range(6)]
    A.append(k.done("stage_3", 10, .9)); k = Kit() # 4: a wing of steel and glass
    for f0 in (0, 1):
        zz = .28 + f0 * 3.25; k.box((14.2, 1.9, zz + 3.15), (6.6, 6.0, .2), "concrete", bev=.02)
        for i in range(7): x = 11.1 + i * 1.02; k.box((x, -.9, zz + 1.53), (.08, .12, 3.05), "iron", bev=0)
        k.box((14.15, -.86, zz + 1.53), (6.1, .02, 3.0), "pane", bev=0); k.box((14.15, -.92, zz + 2.2), (6.1, .06, .05), "iron", bev=0); k.box((17.2, 1.9, zz + 1.53), (.02, 5.6, 3.0), "pane", bev=0); [k.box((17.22, -.8 + 1.1 * i, zz + 1.53), (.1, .07, 3.05), "iron", bev=0) for i in range(6)]
        for i in range(3): k.lathe([(.0, .1), (.05, .1), (.22, 0), (.2, -.02), (0, .03)], "bulb", (12.1 + i * 2, .8, zz + 2.5), 14)
    k.box((14.2, 1.9, .14), (6.8, 6.2, .28), "stone", bev=.03); A.append(k.done("stage_4", 10, .9)); k = Kit() # 5: a light pavilion on the roof, sun panels
    z = T + .18; k.box((5.6, 3.1, z + 1.4), (6.4, 2.6, .02), "slat", bev=0); [k.box((x, y, z + 1.4), (.12, .12, 2.8), "wood", bev=.01) for x in (2.6, 4.6, 6.6, 8.6) for y in (1.9, 4.3)]; k.box((5.6, 1.95, z + 1.35), (5.9, .02, 2.5), "pane", bev=0); k.box((2.65, 3.1, z + 1.35), (.02, 2.3, 2.5), "pane", bev=0); k.box((8.55, 3.1, z + 1.35), (.02, 2.3, 2.5), "pane", bev=0); [k.box((2.65 + i * .985, 1.9, z + 1.35), (.05, .07, 2.6), "wood", bev=0) for i in range(7)]
    for s in (-1, 1): k.box((5.6, 3.1 + s * 1.05, z + 3.22), (7.4, 2.35, .1), "wood", (-s * .36, 0, 0), bev=.01); [k.box((3.2 + i * 1.22, 3.1 - 1.05, z + 3.31), (1.14, 1.9, .05), "solar", (.36, 0, 0), bev=.008) for i in range(5) if s < 0]
    for i in range(5): k.box((12.3 + i * 1.15, 1.9, 6.98 + .28), (1.05, 1.9, .05), "solar", (.34, 0, 0), bev=.008); k.box((12.3 + i * 1.15, 2.6, 6.98), (.05, .05, .7), "steel", bev=0)
    A.append(k.done("stage_5", 10, .9)); k = Kit() # 6: a workshop of its own beside the house, doors open
    x0, x1, y0, y1 = -11.5, -4.2, 5.5, 10.5; k.box(((x0 + x1) / 2, 8, .12), (x1 - x0 + .6, y1 - y0 + .6, .24), "stone", bev=.03); shell(k, x0, x1, y0, y1, .24, 3.7, [(-10.4, -5.3, .24, 3.0)], "slat"); k.box(((x0 + x1) / 2, y1 - .3, 1.7), (x1 - x0 - .5, .02, 2.8), "bulb", bev=0)
    for s in (-1, 1): k.box((-7.85, 8 + s * 1.45, 4.42), (8.1, 3.2, .12), "solar" if s < 0 else "wood", (-s * .42, 0, 0), bev=.01)
    for x in (x0 + .1, x1 - .1): k.face([k.b.verts.new(p) for p in ((x, y0, 3.7), (x, y1, 3.7), (x, 8, 4.95))][::(1 if x > -8 else -1)], [(0, 0), (5, 0), (2.5, 1.2)], "slat")
    for i in range(3): k.box((-9.4 + i * 1.6, 7.6, 1.0), (1.2, .8, .07), "wood", bev=.01); [k.box((-9.4 + i * 1.6 + x, 7.6, .6), (.07, .6, .8), "wood", bev=0) for x in (-.5, .5)]; k.box((-9.4 + i * 1.6, 7.6, 1.32), (.5, .04, .34), "dark", bev=.01); k.box((-9.4 + i * 1.6, 7.575, 1.32), (.46, .01, .3), "screen", bev=0)
    for x in (-11.2, -4.6): k.box((x, y0 - .12, 1.7), (1.5, .07, 2.8), "door", bev=.012)
    k.tube([(x0, y0 - .08, 3.1), (x1 + .4, y0 - .08, 3.1)], .03, "iron", 6); A.append(k.done("stage_6", 10, .9)); return A
def plot():
    A = [tree("gulmohar", 7.2, 4.6, 5200, .30, seed=5, trunk=.3, balls=13, lean=.9)]; k = Kit() # what is always there: boundary wall, gate, a power pole
    for a, b in ((-18, -1.2), (3.2, 24)):
        n = round((b - a) / 3)
        for i in range(n): x = a + (b - a) * (i + .5) / n; k.box((x, 0, .42), ((b - a) / n, .2, .84), "wall", bev=0); k.box((x, 0, .87), ((b - a) / n, .28, .07), "concrete", bev=.01)
    for x in (-1.2, 3.2): k.box((x, 0, .65), (.42, .42, 1.3), "wall", bev=.02); k.box((x, 0, 1.34), (.52, .52, .08), "concrete", bev=.015); k.lathe([(0, 0), (.12, .02), (.15, .14), (.1, .26), (0, .3)], "bulb", (x, 0, 1.38), 16)
    A.append(k.done("yard", 8, .8)); k = Kit(); k.box((0, 0, .45), (1.8, .5, .07), "wood", bev=.015); [k.box((x, 0, .21), (.1, .44, .42), "stone", bev=.02) for x in (-.7, .7)]; A.append(k.done("bench", 10, .4)); k = Kit() # bamboo scaffolding, 5 m by 3
    for x in range(6): k.tube([(x, 0, -.1), (x + .03, .02, 3.3)], .035, "bamboo", 6)
    for z in (.7, 1.6, 2.5): k.tube([(-.3, -.05, z), (5.3, -.05, z + .03)], .03, "bamboo", 6); k.box((2.5, -.3, z - .03), (5.2, .5, .04), "bamboo", bev=0)
    k.tube([(0, -.08, .1), (2.5, -.08, 3.1)], .028, "bamboo", 6); k.tube([(5, -.08, .1), (2.5, -.08, 3.1)], .028, "bamboo", 6); A.append(k.done("scaffold", 8, .4)); k = Kit() # a tuft of grass
    for i in range(9):
        a = R.random() * 6.3; h = .16 + .2 * R.random(); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)) * .012; b = d * .09 * R.random(); V = [k.b.verts.new(p) for p in (b - s, b + s, b + d * h * .5 + Vector((0, 0, h)))]; k.face(V, [(0, 0), (0, 0), (0, 1)], "blade")
    A.append(k.done("tuft")); k = Kit() # a bicycle on its stand, seen from the side
    for x in (-.52, .52): k.lathe([(.31, -.02), (.335, -.018), (.345, 0), (.335, .018), (.31, .02)], "rubber", (x, 0, .345), 30, (pi / 2, 0, 0)); k.lathe([(0, -.03), (.03, -.03), (.03, .03), (0, .03)], "steel", (x, 0, .345), 10, (pi / 2, 0, 0)); [k.tube([(x, 0, .345), (x + math.cos(pi * i / 7) * .32, 0, .345 + math.sin(pi * i / 7) * .32)], .003, "steel", 3) for i in range(14)]
    P = dict(b=(-.05, 0, .33), s=(-.2, 0, .82), h=(.38, 0, .86), r=(-.52, 0, .345), f=(.52, 0, .345)); [k.tube([P[a], P[b]], .017, "red", 7) for a, b in ("bs", "bh", "sh", "br", "sr", "hf")]; k.box((-.22, 0, .92), (.24, .13, .06), "dark", bev=.02, seg=2); k.tube([(-.2, 0, .82), (-.21, 0, .9)], .014, "steel", 6); k.tube([(.36, 0, .86), (.35, 0, 1.0), (.33, -.26, 1.02), (.24, -.28, 1.0)], .013, "steel", 6); k.tube([(.35, 0, 1.0), (.33, .26, 1.02), (.24, .28, 1.0)], .013, "steel", 6); k.box((-.6, 0, .74), (.36, .14, .02), "steel", bev=0); k.tube([(-.05, -.02, .3), (-.12, -.16, 0)], .01, "steel", 5); k.lathe([(0, -.01), (.09, -.01), (.09, .01), (0, .01)], "steel", (-.05, -.04, .33), 16, (pi / 2, 0, 0)); A.append(k.done("bicycle", 10, .3)); k = Kit()
    for i in range(5): c = (R.gauss(0, .3), R.gauss(0, .3), .3 + .2 * R.random()); leafball(k, c, .42, 110, .15, "bush", R)
    A.append(k.done("bush", 8, .5)); k = Kit() # a far tree, few leaves
    k.tube([(0, 0, -.2), (.1, 0, 2), (.2, .1, 4.4)], .18, "bark", 5)
    for c, r in (((0, 0, 5), 2.2), ((1.4, .3, 4.2), 1.6), ((-1.5, -.2, 4.1), 1.7)): leafball(k, c, r, 90, .95, "far", R)
    A.append(k.done("fartree", 6, 1)); k = Kit(); k.tube([(0, 0, -.2), (0, 0, 7.6)], .11, "concrete", 7); k.box((0, 0, 7.1), (1.5, .1, .1), "iron", bev=0); [k.lathe([(0, 0), (.04, 0), (.05, .08), (0, .14)], "pot", (x, 0, 7.15), 8) for x in (-.65, 0, .65)]; k.lathe([(0, 0), (.13, 0), (.16, -.05), (.05, .09)], "bulb", (0, -1.0, 6.2), 12); k.tube([(0, 0, 6.0), (0, -.9, 6.3)], .025, "iron", 5); A.append(k.done("pole", 6, .5)); return A
clear(); A = [*stages(), *plot()]
if STEP == "kit": export(A, "years.glb")
