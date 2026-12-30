"""The town that grows out of one drawing for the home page: every building the plan calls for, its yards, its traffic and
the ember it all starts from. Fronts face -y, each stands on z = 0 about its own middle. Walls named *_f have their windows drawn in the shader."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["flat_f", "office_f", "tower_f", "brick_f", "wall", "cream", "clay", "concrete", "slab", "tile", "sheet", "sheet2", "steel", "dark", "glass", "lit", "awn", "awn2", "sign", "wood", "yellow", "coil", "rust", "green", "leaf", "bark", "paint", "canvas", "chrome", "head", "tail", "tyre", "train", "coal", "stone", "cloth", "skin", "lamp", "water", "crate"]
R = random.Random(7)
def b(k, x, y, z, w, d, h, m, bev=0, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def wallf(k, x0, y0, x1, y1, z0, z1, m, u0=0):
    """An upright face whose uv runs in metres from its own foot, so drawn windows sit on the storeys."""
    L = math.hypot(x1 - x0, y1 - y0); k.face([k.b.verts.new(p) for p in ((x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1))], [(u0, 0), (u0 + L, 0), (u0 + L, z1 - z0), (u0, z1 - z0)], m)
def block(k, x0, x1, y0, y1, z0, z1, m, top="slab", para=.8):
    """Four walls, a roof slab and a parapet."""
    for a, c in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))): wallf(k, *a, *c, z0, z1, m)
    b(k, (x0 + x1) / 2, (y0 + y1) / 2, z1, x1 - x0 + .3, y1 - y0 + .3, .25, top)
    if para:
        for x, y, w, d in (((x0 + x1) / 2, y0, x1 - x0 + .3, .22), ((x0 + x1) / 2, y1, x1 - x0 + .3, .22), (x0, (y0 + y1) / 2, .22, y1 - y0), (x1, (y0 + y1) / 2, .22, y1 - y0)): b(k, x, y, z1 + .25, w, d, para, "concrete")
def plant(k, x, y, z, n=3):
    for i in range(n): b(k, x + i * 2.1, y, z, 1.5, 1.2, 1.1, "steel"); k.lathe([(.4, 0), (.42, .12), (.1, .14)], "dark", (x + i * 2.1, y, z + 1.1), 10)
def tank(k, x, y, z, m="dark"): k.lathe([(0, .3), (.95, .3), (1, .4), (.98, 1.7), (.5, 2.0), (0, 2.02)], m, (x, y, z), 14); [b(k, x + a, y + c, z, .1, .1, .35, "steel") for a in (-.6, .6) for c in (-.6, .6)]
def awning(k, x0, x1, y, z, m, out=1.5):
    n = 6; k.grid([[(x0 + (x1 - x0) * i / n, y - out * j / 3, z - .5 * j / 3 - (.06 if i % 2 else 0) * j / 3) for i in range(n + 1)] for j in range(4)], [[((x1 - x0) * i / n, out * j / 3) for i in range(n + 1)] for j in range(4)], m); b(k, (x0 + x1) / 2, y - out, z - .74, x1 - x0, .03, .24, m)

def homes():
    A = []; k = Kit() # five floors of flats round a stair
    block(k, -8, 8, -5, 5.5, .3, 16.3, "flat_f"); b(k, 0, 0, 0, 17, 11.6, .35, "stone"); block(k, -1.9, 1.9, -6.2, -4.9, .3, 18.2, "clay", para=.3)
    for f in range(5):
        for x in (-5, 5): z = .3 + 3.2 * f; b(k, x, -5.8, z + 2.95 if f == 5 else z - .02, 4.4, 1.7, .16, "slab"); b(k, x, -6.6, z + .14, 4.4, .06, .95, "glass" if f % 2 else "cream"); [b(k, x + s * 2.17, -5.8, z + .14, .06, 1.6, .95, "cream") for s in (-1, 1)]; b(k, x, -5.02, z + .15, 2.6, .04, 2.2, "dark"); b(k, x + .4, -5.05, z + .15, 1.1, .04, 2.1, "lit") if (f * 3 + x) % 4 < 2 else None
        b(k, 0, -6.24, .3 + 3.2 * f + 1.1, 1.3, .05, 1.5, "lit")
    b(k, 0, -6.9, 2.6, 3.4, 1.6, .18, "slab"); tank(k, -5.5, 2.6, 16.6); tank(k, -2.8, 2.6, 16.6); plant(k, 3, 2.6, 16.6, 2); A.append(k.done("flats", 8, 2.4)); k = Kit() # a house of two floors
    block(k, -4.4, 4.4, -3.6, 3.6, .3, 6.4, "wall", para=0); b(k, 0, 0, 0, 9.6, 8, .3, "stone")
    for s in (-1, 1): k.grid([[(x, s * (4.3 - 4.3 * j / 5), 6.35 + 2.5 * j / 5) for x in (-5, -2.5, 0, 2.5, 5)][::s] for j in range(6)], [[(x, 4.9 * j / 5) for x in (0, 2.5, 5, 7.5, 10)] for j in range(6)], "tile")
    for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((s * 4.4, -3.6, 6.4), (s * 4.4, 3.6, 6.4), (s * 4.4, 0, 8.5))][::s], [(0, 0), (7, 0), (3.5, 2)], "wall")
    for x, z in ((-2.6, 1.2), (2.6, 1.2), (-2.6, 4.2), (0, 4.2), (2.6, 4.2)): b(k, x, -3.63, z, 1.5, .06, 1.5, "lit" if x < 1 else "glass"); b(k, x, -3.7, z - .12, 1.8, .22, .1, "concrete")
    b(k, 0, -3.64, .3, 1.2, .08, 2.3, "wood"); b(k, 0, -4.6, 2.9, 3.4, 2, .16, "slab"); [b(k, x, -5.4, .0, .16, .16, 2.9, "cream") for x in (-1.5, 1.5)]; b(k, 2.8, 1.5, 7.2, .9, .9, 2.3, "clay"); A.append(k.done("villa", 10, 1.8)); k = Kit() # a school with its clock
    block(k, -14, 14, -4.5, 4.5, .3, 7.6, "brick_f"); b(k, 0, 0, 0, 29, 10, .35, "stone"); block(k, -3, 3, -6, 0, .3, 10.4, "cream", para=.4); b(k, 0, -6.05, .3, 2.6, .1, 3, "glass"); k.lathe([(0, 0), (1.05, 0), (1.05, .14), (.92, .16), (0, .16)], "lit", (0, -6, 8.3), 24, (pi / 2, 0, 0)); [b(k, x, -7.4, 0, .4, .4, 3.8, "cream") for x in (-2.8, 2.8)]; b(k, 0, -6.9, 3.8, 6.6, 2.4, .3, "slab")
    for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((s * 3.3, -6.3, 11), (s * -3.3 * 0 + 0, -3, 13.6), (s * 3.3, .3, 11))][::-s], [(0, 0), (3, 3), (6, 0)], "tile")
    for a, c in (((-3.3, -6.3), (3.3, -6.3)), ((3.3, .3), (-3.3, .3))): k.face([k.b.verts.new(p) for p in ((*a, 11), (*c, 11), (0, -3, 13.6))], [(0, 0), (6.6, 0), (3.3, 3)], "tile")
    A.append(k.done("school", 8, 2.2)); return A
def offices():
    A = []; k = Kit() # eight floors with fins
    b(k, 0, 0, 0, 21, 16, .3, "stone"); block(k, -8.6, 8.6, -6.2, 6.4, .3, 4.6, "office_f", para=0); block(k, -9.4, 9.4, -7, 7, 4.8, 30.4, "office_f")
    for i in range(14): x = -9.2 + 18.4 * i / 13; b(k, x, -7.25, 4.8, .16, .55, 25.9, "cream"); b(k, x, 7.25, 4.8, .16, .5, 25.9, "cream")
    for i in range(10): y = -6.8 + 13.6 * i / 9; [b(k, s * 9.62, y, 4.8, .5, .16, 25.9, "cream") for s in (-1, 1)]
    [b(k, x, -6.8, .3, .5, .5, 4.4, "cream") for x in (-8.6, -4.3, 0, 4.3, 8.6)]; block(k, -4, 5, -2, 4, 30.6, 34, "concrete", para=.2); plant(k, -7.5, 4, 30.7, 2); b(k, 0, -8.4, 3.2, 6, 3, .2, "slab"); A.append(k.done("office", 8, 2.2)); k = Kit() # a slender tower, stepped at the head
    b(k, 0, 0, 0, 18, 18, .4, "stone"); z = .4
    for w, h in ((14.4, 36), (11.6, 13), (8.4, 8)): block(k, -w / 2, w / 2, -w / 2, w / 2, z, z + h, "tower_f", para=.9); [b(k, sx * w / 2, sy * w / 2, z, .7, .7, h + 1, "steel") for sx in (-1, 1) for sy in (-1, 1)]; z += h + .25
    b(k, 0, 0, z, 4, 4, 2.6, "lit"); b(k, 0, 0, z + 2.6, 5, 5, .3, "steel"); k.tube([(0, 0, z + 2.8), (0, 0, z + 11)], .12, "steel", 6); b(k, 0, -8.4, 4, 9, 3, .25, "slab"); A.append(k.done("tower", 8, 2.6)); k = Kit() # the lender: a small civic front
    b(k, 0, 0, 0, 17, 12.6, .7, "stone"); block(k, -7.4, 7.4, -4, 5.4, .7, 9.4, "cream"); b(k, 0, -4.9, 8.2, 15.6, 2.6, 1.3, "cream"); [k.lathe([(.5, 0), (.5, .2), (.4, .3), (.34, 6.9), (.46, 7.1), (.5, 7.5)], "cream", (-6.6 + 2.64 * i, -5.4, .7), 14) for i in range(6)]
    for i in range(5): b(k, -5.28 + 2.64 * i, -4.05, 1.2 if i != 2 else .7, 1.5, .08, 5.2, "lit" if i != 2 else "wood"); b(k, 0, -7 - .4 * (i % 3), 0, 9, .5, .56 - .18 * (i % 3), "stone")
    for s in (-1, 1): k.grid([[(x, s * (1 - j / 3) * 5.6 + .4, 10.45 + 1.5 * j / 3) for x in (-7.9, 0, 7.9)][::s] for j in range(4)], [[(x, 5.8 * j / 3) for x in (0, 8, 16)] for j in range(4)], "tile")
    for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((s * 7.8, -5.1, 10.4), (s * 7.8, 5.9, 10.4), (s * 7.8, .4, 11.9))][::s], [(0, 0), (11, 0), (5, 2)], "cream")
    A.append(k.done("bank", 10, 1.8)); k = Kit() # ours: brick below, glass above, a roof to sit on
    b(k, 0, 0, 0, 18, 13, .35, "stone"); block(k, -8, 8, -5, 5.4, .35, 4.2, "clay", para=0)
    for i in range(4): x = -5.7 + 3.8 * i; b(k, x, -5.04, .7 if i != 1 else .35, 2.8, .08, 2.7 if i != 1 else 3.05, "lit"); [b(k, x + q, -5.12, .7 if i != 1 else .35, .07, .1, 2.7 if i != 1 else 3.05, "dark") for q in (-1.4, -.47, .47, 1.4)]; b(k, x, -5.12, 3.4, 2.9, .12, .1, "dark"); b(k, x, -5.12, 2.3, 2.9, .1, .06, "dark")
    b(k, 0, .2, 4.2, 17.2, 11.6, .35, "slab"); block(k, -7.2, 7.2, -4.4, 5, 4.55, 11, "glass", para=0, top="slab"); [b(k, -7.2 + 1.8 * i, -4.46, 4.55, .12, .16, 6.45, "dark") for i in range(9)]; [b(k, 0, -4.46, z, 14.4, .14, .16, "dark") for z in (4.55, 7.7, 10.8)]; [b(k, x, -1.5, 5 + 3.2 * f, 2.2, 3, .06, "lit") for f in (0, 1) for x in (-5, -1.6, 1.8, 5)]; [b(k, 0, 0, 7.6, 14, 9, .2, "slab")]
    [b(k, x, y, 11.3, .14, .14, 2.8, "wood") for x in (-6, -2, 2) for y in (-3.6, 0)]; [b(k, -2, -3.8 + .55 * i, 14.1, 8.6, .12, .16, "wood") for i in range(8)]; b(k, -2, -1.8, 11.3, 3.4, 1.1, .75, "wood"); [b(k, x, -4.3, 11.3, 1.6, .5, .5, "crate") for x in (-5.8, 3.4, 5.6)]; [leafball(k, (x, -4.3, 12), .55, 60, .3, "leaf", R) for x in (-5.8, 3.4, 5.6)]; k.tube([(-7.2, -4.5, 11.35), (-7.2, -4.5, 12.3), (7.2, -4.5, 12.3), (7.2, -4.5, 11.35)], .04, "dark", 5); tank(k, 5.6, 3, 11.3)
    A.append(k.done("studio", 10, 1.8)); return A
def trade():
    A = []; k = Kit() # a row of five shops
    b(k, 0, 0, 0, 27, 10.4, .3, "stone"); block(k, -12.5, 12.5, -3.8, 4.6, .3, 7.8, "cream")
    for i in range(5):
        x = -10 + 5 * i; m = ("awn", "awn2", "awn", "sign", "awn2")[i]; b(k, x, -3.86, .3, 4.1, .1, 2.9, "lit"); b(k, x, -3.95, .3, 4.3, .06, .5, "wood"); [b(k, x + q, -3.95, .3, .12, .12, 3, "wood") for q in (-2.1, .7, 2.1)]; b(k, x, -4.0, 3.45, 4.5, .2, .8, ("dark", "sign", "green", "clay", "dark")[i], .02); awning(k, x - 2.2, x + 2.2, -3.95, 3.4, m)
        for q in (-1.1, 1.1): b(k, x + q, -3.84, 5, 1.1, .08, 1.7, "lit" if (i + q) % 3 < 1.2 else "glass"); b(k, x + q, -3.95, 4.88, 1.4, .3, .1, "concrete")
        for j in range(3): b(k, x - 1.3 + j * .62, -4.9, .1, .5, .7, .55 + .1 * (j % 2), "crate"); [k.lathe([(0, 0), (.09, .05), (.09, .12), (0, .17)], ("awn", "green", "yellow")[(i + j) % 3], (x - 1.45 + j * .62 + .15 * (q % 3), -5.1 + .18 * (q // 3), .66 + .1 * (j % 2)), 7) for q in range(8)]
        b(k, x + 2.5, -3.9, .3, .24, .3, 7.4, "clay")
    tank(k, 8, 1.5, 8); plant(k, -8, 2, 8.1, 2); A.append(k.done("shops", 9, 1.6)); k = Kit() # the pharmacy on its corner
    b(k, 0, 0, 0, 14, 12, .3, "stone"); block(k, -6, 6, -5, 5, .3, 8.4, "cream"); b(k, 0, -5.05, .4, 11, .1, 3.2, "lit"); [b(k, -5.5 + 1.1 * i, -5.12, .4, .08, .1, 3.2, "dark") for i in range(11)]; b(k, 0, -5.5, 3.8, 12.6, 1.4, .5, "green"); [b(k, -4.4 + 2.2 * i, -5.04, 5.4, 1.4, .08, 1.9, "lit" if i % 3 else "glass") for i in range(5)]
    b(k, 6.05, 0, .4, .1, 8, 3.2, "lit"); [b(k, 6.12, -4 + i, .4, .1, .08, 3.2, "dark") for i in range(9)]; b(k, 4.2, -5.7, 6.1, .7, .3, 2.1, "green", .03); b(k, 4.2, -5.7, 6.8, 2.1, .3, .7, "green", .03); [b(k, -3.6 + 1.8 * j, -3.9, .5, 1.4, .5, 2.4, "crate") for j in range(5)]; plant(k, -4, 2, 8.7, 3); A.append(k.done("pharmacy", 9, 1.6)); k = Kit() # the steel works: saw-tooth roof, wide doors
    b(k, 0, 0, 0, 34, 20, .25, "concrete")
    for a, c in (((-16, -9), (16, -9)), ((16, -9), (16, 9)), ((16, 9), (-16, 9)), ((-16, 9), (-16, -9))): wallf(k, *a, *c, .25, 9, "sheet")
    for i in range(4):
        x = -16 + 8 * i; k.face([k.b.verts.new(p) for p in ((x, -9.2, 9), (x + 8, -9.2, 9), (x + 8, 9.2, 9), (x, 9.2, 9))], [(0, 0), (8, 0), (8, 18), (0, 18)], "dark"); k.face([k.b.verts.new(p) for p in ((x, -9.2, 12.4), (x + 8, -9.2, 9.05), (x + 8, 9.2, 9.05), (x, 9.2, 12.4))], [(0, 0), (8.6, 0), (8.6, 18), (0, 18)], "sheet2"); k.face([k.b.verts.new(p) for p in ((x, 9.2, 9), (x, -9.2, 9), (x, -9.2, 12.4), (x, 9.2, 12.4))], [(0, 0), (18, 0), (18, 3.4), (0, 3.4)], "lit"); [b(k, x - .05, -8.8 + 2.2 * j, 9, .1, .1, 3.4, "steel") for j in range(9)]
        for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((x, s * 9.2, 9), (x + 8, s * 9.2, 9), (x, s * 9.2, 12.4))][::-s], [(0, 0), (8, 0), (0, 3.4)], "sheet")
    for x in (-8, 8): b(k, x, -9.06, .25, 7.4, .12, 6.4, "dark"); b(k, x - 2.4, -9.1, .3, 2.2, .08, 5, "lit"); b(k, x + 4.4, -9.3, .25, 3.2, .16, 6.6, "yellow", .01); b(k, x, -9.3, 6.75, 12, .3, .25, "steel")
    for i in range(9): b(k, -16 + 4 * i, -9.1, .25, .24, .24, 8.8, "steel")
    for x in (3, 9): k.lathe([(.55, 0), (.55, 5), (.8, 5.1), (.8, 5.5), (0, 5.9)], "steel", (x, 5, 10), 14)
    A.append(k.done("works", 8, 2.4)); k = Kit() # the depot: four docks under one canopy
    b(k, 0, 1, 0, 38, 21, 1.1, "concrete")
    for a, c in (((-18, -7), (18, -7)), ((18, -7), (18, 11)), ((18, 11), (-18, 11)), ((-18, 11), (-18, -7))): wallf(k, *a, *c, 1.1, 10.4, "sheet2")
    b(k, 0, 2, 10.4, 36.6, 18.6, .5, "sheet"); [b(k, -12 + 8 * i, 2, 10.9, 3, 12, .3, "lit") for i in range(4)]; b(k, 0, -9.2, 6.2, 36, 4.6, .24, "steel"); [k.tube([(x, -7, 9), (x, -11.3, 6.4)], .06, "steel", 5) for x in range(-16, 17, 8)]
    for i in range(4): x = -12 + 8 * i; b(k, x, -7.08, 1.15, 4, .1, 4.2, "lit" if i in (1, 2) else "dark"); [b(k, x + s * 2.3, -7.4, .9, .5, .8, 4.6, "dark", .03) for s in (-1, 1)]; b(k, x, -7.4, 5.4, 5.1, .8, .6, "dark", .03); b(k, x, -7.2, 7.2, 1.6, .1, 1.3, "sign")
    for i in range(7): b(k, 14 + .9 * (i % 3), -5.4 + 1.2 * (i // 3), 1.1, .8, 1, .9, "crate")
    A.append(k.done("depot", 8, 2.4)); return A
def yard():
    A = []; k = Kit() # gantry legs and beam, 22 m between the rails
    for s in (-1, 1): [k.tube([(s * 11 + q * .0, q * 2.2, .5), (s * 11, q * .7, 9.4)], .2, "yellow", 6) for q in (-1, 1)]; b(k, s * 11, 0, .25, .5, 5.4, .5, "yellow", .03); [k.lathe([(0, -.14), (.32, -.14), (.32, .14), (0, .14)], "dark", (s * 11, q * 2.1, .32), 14, (0, pi / 2, 0)) for q in (-1, 1)]
    for y in (-.75, .75): b(k, 0, y, 9.4, 25, .45, 1.3, "yellow", .02)
    [b(k, -12 + 2 * i, 0, 9.5, .16, 1.2, .16, "yellow") for i in range(13)]; b(k, -9.6, -1.6, 7.6, 1.6, 1.6, 1.8, "glass", .03); b(k, -9.6, -1.6, 9.35, 1.8, 1.8, .12, "yellow"); A.append(k.done("gantry", 8, 1)); k = Kit()
    b(k, 0, 0, 0, 1.8, 2.4, .8, "dark", .03); k.tube([(-.3, 0, .1), (-.3, 0, -3.4)], .03, "dark", 4); k.tube([(.3, 0, .1), (.3, 0, -3.4)], .03, "dark", 4); b(k, 0, 0, -3.9, .9, .5, .5, "yellow", .04); k.tube([(0, 0, -3.9), (0, 0, -4.5), (.2, 0, -4.7), (.3, 0, -4.5)], .07, "dark", 6); A.append(k.done("trolley")); k = Kit() # a coil on its cradle
    k.lathe([(.42, -.72), (.5, -.75), (1.0, -.75), (1.05, -.7), (1.05, .7), (1.0, .75), (.5, .75), (.42, .72), (.42, -.72)], "coil", (0, 0, 1.08), 30, (pi / 2, 0, 0)); [b(k, 0, s * .4, 1.05 - 1.08 * 0, .02, .05, 1.08, "dark") for s in (-1, 1)]; [b(k, s * .55, 0, 0, .4, 1.3, .3, "wood") for s in (-1, 1)]; A.append(k.done("coil", 10, .5)); k = Kit() # beams and tubes in stacks
    for r in range(4):
        for i in range(7 - r % 2): x = -1.8 + .58 * i + .29 * (r % 2); z = .25 + r * .44; b(k, x, 0, z, .3, 8, .03, "rust"); b(k, x, 0, z + .33, .3, 8, .03, "rust"); b(k, x, 0, z + .03, .03, 8, .3, "rust")
        [b(k, 0, y, .13 + r * .44, 4.4, .12, .1, "wood") for y in (-2.6, 2.6)]
    for r in range(4):
        for i in range(8 - r): k.lathe([(.2, -4), (.24, -4), (.24, 4), (.2, 4)], "steel", (3.6 + .5 * i + .25 * r, 0, .4 + .43 * r), 9, (pi / 2, 0, 0))
    A.append(k.done("stock", 8, .5)); return A
def moving():
    A = [lorry("lorry", 8.4), saloon("car")]; k = Kit() # a bus
    hull(k, [[(x, y, z) for x, z in rrect(1.22, 1.16, .45, 3.05, .18, 3)] for y in (-5, -4.8, 4.8, 5)], "paint"); b(k, 0, 0, 1.45, 2.5, 9.2, 1.05, "glass"); [b(k, 0, -4.2 + 1.68 * i, 1.4, 2.52, .12, 1.15, "paint") for i in range(6)]; b(k, 0, -5.02, 1.3, 2.1, .06, 1.35, "glass"); b(k, 0, 5.02, 1.3, 2.1, .06, 1.35, "glass"); [wheel(k, (s * 1.08, y, .46), .46, .26, s) for s in (-1, 1) for y in (-3.1, 3.2)]; [b(k, s * .8, 5.04, .8, .3, .06, .18, "head") for s in (-1, 1)]; [b(k, s * .8, -5.04, .8, .3, .06, .18, "tail") for s in (-1, 1)]; A.append(k.done("bus", 8, .6)); k = Kit() # one railway carriage
    hull(k, [[(x, y, z) for x, z in rrect(1.45, 1.38, .9, 3.9, .35, 3)] for y in (-9.6, -9.4, 9.4, 9.6)], "train"); b(k, 0, 0, 2.15, 2.96, 17.6, .95, "lit"); [b(k, 0, -8.6 + 2.15 * i, 2.1, 2.98, .5, 1.05, "train") for i in range(9)]; [b(k, 0, s * 6.4, .3, 2.2, 2.6, .6, "dark") for s in (-1, 1)]; A.append(k.done("carriage", 6, .6)); k = Kit() # someone on foot
    O = lambda w, d, z, y=0, x=0: [(x + w / 2 * math.cos(2 * pi * i / 8), y + d / 2 * math.sin(2 * pi * i / 8), z) for i in range(8)]
    for s in (-1, 1): hull(k, [O(.11, .24, 0, s * .16, s * .09), O(.12, .14, .12, s * .14, s * .09), O(.15, .17, .5, s * .08, s * .09), O(.19, .21, .88, 0, s * .08)], "dark"); k.tube([(s * .23, 0, 1.42), (s * .27, -s * .06, 1.15), (s * .26, -s * .16, .92)], .045, "cloth", 5)
    hull(k, [O(.36, .24, .82), O(.4, .26, 1.1), O(.46, .25, 1.4), O(.2, .16, 1.5), O(.12, .12, 1.56)], "cloth"); k.lathe([(0, 0), (.09, .04), (.105, .13), (.08, .23), (0, .27)], "skin", (0, 0, 1.53), 9); k.lathe([(.108, .12), (.1, .22), (0, .285)], "dark", (0, -.01, 1.53), 9); A.append(k.done("person", 6, .3)); return A
def ground():
    A = []; k = Kit() # a kiosk of glass, one for each product
    b(k, 0, 0, 0, 5, 5, .3, "stone"); [b(k, x, y, .3, .16, .16, 3.4, "dark") for x in (-2, 2) for y in (-2, 2)]; b(k, 0, 0, .3, 3.9, 3.9, 3.3, "glass"); b(k, 0, 0, .3, 2.0, 2.0, .9, "wood"); b(k, 0, 0, 1.2, 1.5, .1, 1.1, "lit"); b(k, 0, 0, 3.7, 5.2, 5.2, .24, "slab"); b(k, 0, 0, 3.94, 1.6, 1.6, .5, "lamp"); A.append(k.done("kiosk", 10, 1.2)); k = Kit() # the hearth in the middle of the square
    k.lathe([(0, 0), (3.6, 0), (3.6, .16), (3.1, .18), (3.1, .34), (2.6, .36), (2.6, .52), (0, .52)], "stone", (0, 0, 0), 40); k.lathe([(0, .5), (.8, .5), (.55, .62), (.32, .9), (.3, 1.6), (.62, 1.86), (1.25, 2.1), (1.5, 2.42), (1.42, 2.44), (1.1, 2.2), (0, 2.12)], "dark", (0, 0, 0), 32); A.append(k.done("hearth", 14, .8)); k = Kit(); import mathutils
    t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=5, radius=1) # the ember: a lump of burning wood
    for v in t.verts: p = v.co.copy(); n = mathutils.noise; q = n.fractal(p * 1.3 + Vector((3, 1, 7)), 1, 2, 4) * .34; c = n.cell(p * 2.4) * .12; v.co = Vector((p.x * 1.35, p.y * .86, p.z * .72)) * (1 + q + c * .4)
    M = {v: k.b.verts.new(v.co) for v in t.verts}; [k.face([M[v] for v in f.verts], [(v.co.x + v.co.y * .4, v.co.z + v.co.y * .3) for v in f.verts], "coal") for f in t.faces]; A.append(k.done("ember", 18, .5)); k = Kit(); b(k, 0, 0, .42, 1.9, .5, .07, "wood", .01); [b(k, x, 0, 0, .1, .44, .42, "stone") for x in (-.7, .7)]; A.append(k.done("bench")); k = Kit()
    k.tube([(0, 0, 0), (0, 0, 5.4), (0, -.4, 5.9), (0, -1.1, 6)], .06, "dark", 6); b(k, 0, -1.2, 5.88, .26, .7, .1, "lamp", .02); A.append(k.done("lamppost")); k = Kit() # the bridge, 26 m
    b(k, 0, 0, .1, 9, 28, .8, "concrete"); [b(k, s * 4.3, 0, .9, .25, 28, .9, "cream") for s in (-1, 1)]; [b(k, 0, y, -3, 8, 1.4, 3.2, "concrete") for y in (-7, 7)]
    for s in (-1, 1): k.tube([(s * 4.5, -14 + i * 1.75, 1 + 6.4 * math.sin(pi * i / 16)) for i in range(17)], .26, "dark", 7); [k.tube([(s * 4.5, -14 + i * 1.75, 1), (s * 4.5, -14 + i * 1.75, 1 + 6.4 * math.sin(pi * i / 16))], .05, "dark", 4) for i in range(1, 16)]
    A.append(k.done("bridge", 6, 1.2)); k = Kit(); hull(k, [[(x * w, y, z * h + .1) for x, z in ((-1, 1), (-.8, .3), (0, 0), (.8, .3), (1, 1))] for y, w, h in ((-3.4, .1, 1.1), (-2.4, .8, .9), (0, 1.1, .8), (2.6, 1.0, .85), (3.0, .9, .9))], "awn", False); b(k, 0, .9, .8, 1.5, 2.2, 1.1, "cream", .03); b(k, 0, .9, 1.3, 1.54, 1.8, .4, "glass"); b(k, 0, 0, .7, 1.7, 5, .08, "wood"); A.append(k.done("boat", 6, .5))
    A += [tree("tree", 7, 2.4, 620, .62, "bark", "leaf", 4, .16, 6, .2), tree("tree2", 9, 2.1, 560, .62, "bark", "leaf", 9, .15, 6, .1)]; k = Kit()
    k.tube([(0, 0, 0), (.05, 0, 2.6)], .2, "bark", 5); [leafball(k, c, r, 46, 1.3, "leaf", R) for c, r in (((0, 0, 4.6), 2), ((1, .3, 3.7), 1.5), ((-1, -.2, 3.8), 1.5))]; A.append(k.done("fartree", 6, 1)); return A
clear(); A = [*homes(), *offices(), *trade(), *yard(), *moving(), *ground()]
print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "origin.glb")
