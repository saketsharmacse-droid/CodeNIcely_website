"""One order's way through a small-town pharmacy and out of its door, for the HealthPotli case study: a prescription desk, a wall
of pigeonholes with a picking arm, a checking gate, a bottle wheel, a packing table, the belt that joins them, then the street,
a scooter with its rider, houses and a doorstep. The belt runs along +x; the back wall lies towards +y; the floor is z = 0."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "tile", "floor", "white", "green", "steel", "brass", "belt", "roller", "wood", "carton", "sheet", "amber", "glass", "lamp", "dark", "strip", "kraft", "ribbon", "house", "trim", "shut", "pane", "roof", "road", "leaf", "bark", "wire", "paint", "tyre", "skin", "shirt", "jean", "door", "step", "pot", "lintel", "liquid"]
R = random.Random(11)
def b(k, x, y, z, w, d, h, m, bev=.004, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def cyl(k, x, y, z, r, h, m, seg=16): k.lathe([(0, 0), (r * .94, 0), (r, r * .08), (r, h - r * .08), (r * .94, h), (0, h)], m, (x, y, z), seg)
def bottle(k, x, y, z, r=.035, h=.1, m="amber", cap="white", s=10): k.lathe([(0, 0), (r, 0), (r, h * .68), (r * .55, h * .8), (r * .5, h * .86), (0, h * .86)], m, (x, y, z), s); k.lathe([(0, h * .84), (r * .62, h * .84), (r * .62, h * 1.02), (0, h * 1.02)], cap, (x, y, z), s)
def inside():
    A = []; k = Kit(); X0, X1 = -7, 44; n = 17; bay = (X1 - X0) / n; Y = 5.2
    b(k, (X0 + X1) / 2, Y + .3, 0, X1 - X0, .3, 3.5, "wall", 0); b(k, (X0 + X1) / 2, Y + .3, 5.9, X1 - X0, .3, 1.0, "wall", 0); b(k, (X0 + X1) / 2, Y + .13, 0, X1 - X0, .05, 1.3, "tile", 0); b(k, X0 - .15, 2, 0, .3, 7, 6.9, "wall", 0)
    for i in range(n + 1): x = X0 + i * bay; b(k, x, Y + .05, 0, .34, .5, 6.9, "white", .02); b(k, x, Y - .2, 3.4, .42, .3, .12, "white", .02)
    for i in range(n): # the high windows
        x = X0 + (i + .5) * bay; b(k, x, Y + .25, 3.5, bay, .34, .08, "white", .01); [b(k, x + (j - 1.5) * bay / 4.2, Y + .25, 3.5, .05, .08, 2.4, "green", 0) for j in range(4)]; [b(k, x, Y + .25, z, bay, .08, .05, "green", 0) for z in (4.3, 5.1, 5.86)]
    b(k, X1 + .1, 3.7, 0, .3, 3.6, 3.5, "wall", 0); b(k, X1 + .1, 3.7, 5.9, .3, 3.6, 1.0, "wall", 0); b(k, X1 + .1, -.25, 3.3, .3, 4.3, 3.6, "wall", 0); [b(k, X1 + .1, y, 0, .4, .22, 3.4, "green", .02) for y in (1.9, -2.3)]; b(k, X1 + .1, -.2, 3.25, .44, 4.6, .24, "green", .02); b(k, X1 + 1.0, -.2, 3.6, 1.9, 5, .08, "green", .01)
    A.append(k.done("hall", 9, 1.4)); k = Kit() # one truss of the roof, repeated
    for y in (-3, 1, 5): b(k, 0, y, 6.1, .1, .1, .75, "green", 0)
    b(k, 0, 1, 6.05, .14, 9, .1, "green", 0); b(k, 0, 1, 6.8, .14, 9, .1, "green", 0); [k.tube([(0, -3 + i, 6.1), (0, -2 + i, 6.8)] if i % 2 else [(0, -3 + i, 6.8), (0, -2 + i, 6.1)], .03, "green", 5) for i in range(8)]; A.append(k.done("truss", 6, .5)); k = Kit() # a pendant
    k.lathe([(.03, .16), (.05, .14), (.09, .08), (.3, -.06), (.31, -.08), (.29, -.07), (.08, .05), (0, .07)], "green", (0, 0, 0), 24); k.lathe([(0, .02), (.07, 0), (.08, -.05), (0, -.1)], "lamp", (0, 0, 0), 14); k.tube([(0, 0, .15), (0, 0, 2.6)], .008, "dark", 5); A.append(k.done("pendant")); k = Kit() # two metres of belt
    for s in (-1, 1): b(k, 0, s * .36, .8, 2, .05, .16, "green", .01); b(k, 0, s * .36, .97, 2, .07, .02, "steel", .004); [b(k, x, s * .33, 0, .07, .07, .8, "steel", .006) for x in (-.7, .7)]; b(k, 0, s * .33, .25, 1.4, .04, .05, "steel")
    b(k, 0, 0, .875, 2, .64, .03, "belt", 0); [k.lathe([(0, -.33), (.045, -.33), (.045, .33), (0, .33)], "roller", (-1 + .125 + i * .25, 0, .84), 10, (pi / 2, 0, 0)) for i in range(8)]; [b(k, x, 0, .3, .05, .66, .05, "steel") for x in (-.7, .7)]; A.append(k.done("belt", 8, .4)); k = Kit() # the order's own box
    w, d, h = .56, .4, .26
    b(k, 0, 0, 0, w, d, .02, "green"); [b(k, s * w / 2, 0, 0, .02, d, h, "green", .006) for s in (-1, 1)]; [b(k, 0, s * d / 2, 0, w, .02, h, "green", .006) for s in (-1, 1)]; b(k, 0, 0, h - .02, w + .05, d + .05, .03, "green", .01) if 0 else None
    [b(k, 0, s * (d / 2 + .012), h - .035, w + .06, .03, .035, "green", .008) for s in (-1, 1)]; [b(k, s * (w / 2 + .012), 0, h - .035, .03, d, .035, "green", .008) for s in (-1, 1)]; b(k, 0, -d / 2 - .014, .07, .2, .008, .1, "sheet", 0); A.append(k.done("tote", 10, .3)); k = Kit() # what goes in it
    for x, y, a, q, z in ((-.16, .08, .1, (.16, .09, .2), .02), (-.17, -.07, -.05, (.14, .08, .24), .02), (.0, .06, .2, (.1, .13, .17), .02), (.17, .1, 0, (.15, .07, .22), .02)): b(k, x, y, z, *q, "carton", .004, (0, 0, a))
    bottle(k, .03, -.1, .02, .05, .2, s=16); bottle(k, .15, -.07, .02, .042, .17, s=16); b(k, .19, -.0, .02, .13, .02, .15, "sheet", 0, (.2, 0, .1)); A.append(k.done("order", 10, .2)); k = Kit(); return A
def stations():
    A = []; k = Kit(); D = .95 # the desk where a prescription is read
    b(k, 0, 0, D - .05, 2.3, .9, .05, "wood", .01); [b(k, x, y, 0, .07, .07, D - .05, "wood") for x in (-1.08, 1.08) for y in (-.38, .38)]; b(k, 0, .2, .5, 2.1, .4, .4, "wood"); [b(k, -.7 + .7 * i, -.02, .54, .62, .02, .32, "white", .01) for i in range(3)]; [cyl(k, -.7 + .7 * i, -.05, .68, .018, .02, "brass", 8) for i in range(3)]
    for i, (x, y, a) in enumerate(((-.3, -.1, .12), (-.27, -.08, -.1), (.02, .1, .3))): b(k, x, y, D + i * .002, .21, .297, .002, "sheet", 0, (0, 0, a))
    x, y = .78, .1; k.lathe([(0, 0), (.09, 0), (.1, .012), (.05, .03), (.03, .05), (.09, .1), (.125, .2), (.135, .24), (.125, .24), (.1, .12), (0, .07)], "brass", (x, y, D), 28); k.tube([(x, y, D + .1), (x + .12, y + .03, D + .36)], lambda t: .03 - .014 * t, "brass", 10)
    x = -.85; k.lathe([(0, 0), (.09, 0), (.09, .02), (.02, .03), (.013, .5)], "brass", (x, .2, D), 16); k.tube([(x, .2, D + .5), (x + .12, .16, D + .62), (x + .32, .08, D + .6)], .012, "brass", 7); k.lathe([(.02, .06), (.05, .04), (.13, -.05), (.125, -.05), (0, .03)], "green", (x + .34, .07, D + .57), 20, (0, .25, 0)); k.lathe([(0, .0), (.04, -.01), (0, -.05)], "lamp", (x + .34, .07, D + .57), 10)
    for i in range(5): bottle(k, .25 + .1 * i, .32, D, .036, .14 + .02 * (i % 3), "amber" if i % 2 else "white", "white", 12)
    b(k, .3, -.2, D, .2, .13, .012, "dark", .004); b(k, .3, -.2, D + .012, .18, .11, .002, "strip", 0); k.tube([(.02, -.22, D + .01), (.12, -.1, D + .016)], .005, "brass", 6); A.append(k.done("desk", 12, .3)); k = Kit() # one bay of pigeonholes, 3 m wide
    W, H, nx, nz = 3.0, 3.1, 12, 11
    b(k, 0, .3, 0, W, .03, H + .1, "white", 0); [b(k, -W / 2 + i * W / nx, 0, 0, .022, .56, H + .1, "white", 0) for i in range(nx + 1)]; [b(k, 0, 0, .1 + j * (H / nz), W, .56, .022, "white", 0) for j in range(nz + 1)]
    for i in range(nx):
        for j in range(nz):
            x = -W / 2 + (i + .5) * W / nx; z = .122 + j * H / nz; r = R.random()
            if r < .72: h = R.uniform(.13, .23); n = 1 + (r < .3); [b(k, x + (q - (n - 1) / 2) * .1, -.1 + R.uniform(-.05, .05), z, .19 / n - .01, .3, h, "carton", 0) for q in range(n)]
            elif r < .9: [bottle(k, x - .06 + q * .06, -.2, z, .027, .15, "amber" if R.random() < .7 else "white", "white", 7) for q in range(3)]
    A.append(k.done("holes", 6, .25)); k = Kit() # the picking arm: a mast on a rail, its carriage
    b(k, 0, 0, .05, .5, .5, .12, "green", .02); b(k, 0, 0, .1, .14, .14, 3.6, "steel", .01); [b(k, s * .1, 0, .1, .03, .06, 3.6, "green") for s in (-1, 1)]; [cyl(k, x, y, 0, .06, .06, "dark", 12) for x in (-.2, .2) for y in (-.2, .2)]; A.append(k.done("mast", 8, .3)); k = Kit()
    b(k, 0, 0, -.12, .4, .3, .24, "green", .03); b(k, 0, .3, -.03, .1, .6, .06, "steel"); b(k, 0, .62, -.06, .2, .06, .12, "steel", .01); [k.lathe([(0, 0), (.03, 0), (.045, .05), (.02, .05)], "dark", (x, .66, 0), 12, (-pi / 2, 0, 0)) for x in (-.06, .06)]; b(k, 0, .1, .12, .3, .5, .02, "steel"); b(k, 0, -.16, -.03, .16, .01, .06, "strip", 0); A.append(k.done("arm", 8, .3)); k = Kit() # the gate that checks
    for s in (-1, 1): b(k, 0, s * .62, 0, .5, .24, 2.0, "white", .04); b(k, 0, s * .49, .95, .3, .015, .7, "strip", 0); b(k, 0, s * .62, .0, .56, .3, .08, "dark", .01)
    b(k, 0, 0, 1.9, .5, 1.48, .3, "white", .05); b(k, 0, 0, 1.885, .3, .9, .015, "strip", 0); b(k, -.262, 0, 2.0, .01, .5, .1, "strip", 0); A.append(k.done("gate", 10, .4)); k = Kit() # the bottle wheel
    cyl(k, 0, 0, 0, .5, .75, "white", 32); cyl(k, 0, 0, .75, .16, .5, "steel", 20); A.append(k.done("wheelbase", 8, .4)); k = Kit(); cyl(k, 0, 0, .8, .95, .04, "steel", 40); k.lathe([(.93, .84), (.97, .84), (.97, .9), (.93, .9), (.93, .84)], "green", (0, 0, 0), 40)
    for i in range(20): a = 2 * pi * i / 20; bottle(k, math.cos(a) * .8, math.sin(a) * .8, .84, .07, .24, "amber", "white" if i > 6 else "amber", 14)
    A.append(k.done("wheel", 10, .2)); k = Kit(); k.tube([(0, 0, 1.2), (0, 0, 2.1), (0, -.1, 2.25), (0, -.7, 2.25), (0, -.8, 2.15), (0, -.8, 1.3)], .025, "steel", 8); k.lathe([(0, 0), (.02, 0), (.05, .1), (0, .1)], "steel", (0, -.8, 1.2), 12)
    for i, x in enumerate((-.7, 0, .7)): k.lathe([(0, 0), (.05, 0), (.2, .16), (.24, .34), (.2, .52), (.07, .62), (.06, .78), (.08, .8)], "glass", (x, .55, 1.75), 24); k.lathe([(0, .01), (.05, .01), (.19, .16), (.225, .32 + .04 * i), (0, .32 + .04 * i)], "liquid", (x, .55, 1.75), 20); k.tube([(x, .55, 1.75), (x, .55, 1.5), (x * .4, .2, 1.4), (0, .05, 1.4)], .014, "glass", 6); k.lathe([(.25, 0), (.28, 0), (.28, .03), (.25, .03), (.25, 0)], "steel", (x, .55, 1.98), 20)
    b(k, 0, .8, 1.96, 2.2, .05, .05, "steel"); [b(k, s * 1.1, .8, 0, .06, .06, 2.0, "steel") for s in (-1, 1)]; A.append(k.done("still", 9, .3)); k = Kit() # where it is packed
    b(k, 0, 0, D - .05, 2.6, .9, .05, "wood", .01); [b(k, x, y, 0, .07, .07, D - .05, "wood") for x in (-1.2, 1.2) for y in (-.38, .38)]; k.lathe([(.03, -.35), (.14, -.35), (.14, .35), (.03, .35)], "kraft", (-1.0, .1, D + .22), 24, (pi / 2, 0, 0)); [b(k, -1.0, s * .38 + .1, D, .06, .04, .26, "steel") for s in (-1, 1)]; b(k, -.45, .1, D + .001, .8, .68, .002, "kraft", 0)
    for i, (x, y, z, a) in enumerate(((.5, .15, 0, .05), (.85, .12, 0, -.1), (.68, .14, .27, .2), (1.1, -.1, 0, .3))): A_ = (x, y, D + z); parcel(k, *A_, a)
    A.append(k.done("packing", 10, .3)); k = Kit(); parcel(k, 0, 0, 0, 0); A.append(k.done("parcel", 10, .2)); return A
def parcel(k, x, y, z, a, w=.3, d=.2, h=.25):
    b(k, x, y, z, w, d, h, "kraft", .008, (0, 0, a)); b(k, x, y, z - .001, w + .004, .022, h + .003, "ribbon", .001, (0, 0, a)); b(k, x, y, z - .001, .022, d + .004, h + .003, "ribbon", .001, (0, 0, a))
    for s in (-1, 1): k.tube([(x, y, z + h), (x + s * .05, y + .015, z + h + .035), (x + s * .075, y, z + h + .02), (x + s * .045, y - .012, z + h + .004), (x, y, z + h)], .005, "ribbon", 5)
def scooter():
    """Rides towards +x."""
    A = []; k = Kit(); P = Vector
    hull(k, [[(x, y * w, z) for y, z in ((-1, .36), (-1.05, .56), (-.7, .74 * h), (.7, .74 * h), (1.05, .56), (1, .36))] for x, w, h in ((-.84, .07, .86), (-.66, .16, 1.02), (-.3, .18, 1.04), (-.05, .15, .92), (.02, .1, .7))], "paint"); b(k, .18, 0, .27, .5, .32, .05, "paint", .015)
    hull(k, [[(x + (z - .3) * -.12, y * (1 - .15 * (z > .9)), z) for y, z in ((-.2, .3), (.2, .3), (.24, .6), (.16, 1.0), (-.16, 1.0), (-.24, .6))] for x in (.46, .54)], "paint"); hull(k, [[(x, y, z) for y, z in ((-.06, .3), (-.08, .52), (0, .58), (.08, .52), (.06, .3))] for x in (.45, .62, .86)], "paint")
    b(k, -.38, 0, .76, .74, .27, .1, "dark", .035); k.tube([(.62, 0, .24), (.42, 0, 1.0)], .035, "steel", 8); k.tube([(.34, -.34, 1.1), (.37, -.2, 1.07), (.4, 0, 1.05), (.37, .2, 1.07), (.34, .34, 1.1)], .016, "dark", 7); hull(k, [[(x, y * w, z) for y, z in ((-1, .92), (-1, 1.08), (0, 1.14), (1, 1.08), (1, .92))] for x, w in ((.36, .15), (.44, .14), (.5, .1))], "paint"); k.lathe([(0, .03), (.06, .02), (.075, -.02)], "lamp", (.5, 0, 1.02), 16, (0, pi / 2, 0))
    for s in (-1, 1): k.tube([(.35, s * .26, 1.08), (.33, s * .34, 1.24)], .007, "dark", 5); k.lathe([(0, .01), (.05, .01), (.05, -.01), (0, -.01)], "dark", (.33, s * .36, 1.28), 12, (0, pi / 2, 0))
    b(k, -.9, 0, .6, .02, .12, .05, "ribbon", .005); b(k, -.74, 0, .86, .3, .34, .04, "steel"); b(k, -.8, 0, .9, .46, .46, .42, "green", .03); b(k, -.8, 0, 1.3, .49, .49, .05, "green", .015); b(k, -.8, -.236, 1.0, .26, .006, .18, "sheet", 0) # its box
    A.append(k.done("scooter", 12, .4)); k = Kit(); k.lathe([(.12, -.05), (.21, -.055), (.235, -.03), (.235, .03), (.21, .055), (.12, .05)], "tyre", (0, 0, 0), 26, (pi / 2, 0, 0)); k.lathe([(0, -.035), (.13, -.03), (.13, .03), (0, .035)], "steel", (0, 0, 0), 18, (pi / 2, 0, 0)); [k.box((math.cos(a) * .075, 0, math.sin(a) * .075), (.02, .085, .02), "dark", bev=.002) for a in [2 * pi * i / 5 for i in range(5)]]; A.append(k.done("swheel", 8, .1)); k = Kit() # who rides it: helmet on, visor down
    hull(k, [[(x + math.cos(t) * d * .5, math.sin(t) * w * .5, z) for t in [2 * pi * i / 12 for i in range(12)]] for z, x, w, d in ((.82, -.3, .32, .26), (.95, -.3, .33, .25), (1.12, -.26, .36, .24), (1.3, -.22, .42, .25), (1.42, -.2, .4, .21), (1.48, -.19, .2, .16))], "shirt"); k.tube([(-.19, 0, 1.46), (-.17, 0, 1.56)], .055, "skin", 8)
    k.lathe([(0, -.15), (.09, -.14), (.125, -.08), (.135, 0), (.125, .07), (.08, .125), (0, .14)], "white", (-.15, 0, 1.67), 22); hull(k, [[(-.15 + math.cos(t) * r, math.sin(t) * r, 1.67 + z) for t in [-1.0 + 2 * i / 8 for i in range(9)]] + [(-.15 + math.cos(t) * (r - .02), math.sin(t) * (r - .02), 1.67 + z) for t in [1.0 - 2 * i / 8 for i in range(9)]] for z, r in ((-.045, .137), (.0, .142), (.045, .137))], "dark")
    for s in (-1, 1): k.tube([(-.21, s * .2, 1.38), (-.12, s * .28, 1.16), (.08, s * .29, 1.08), (.3, s * .3, 1.1)], lambda t: .058 - .024 * t, "shirt", 9); k.lathe([(0, -.045), (.035, -.03), (.04, .02), (0, .045)], "skin", (.33, s * .31, 1.1), 10); k.tube([(-.3, s * .1, .88), (-.05, s * .17, .86), (.16, s * .16, .78), (.17, s * .15, .55), (.14, s * .14, .36)], lambda t: .085 - .035 * t, "jean", 10); b(k, .2, s * .14, .31, .27, .1, .08, "dark", .03)
    A.append(k.done("rider", 12, .3)); return A
def houses():
    """Small-town houses, 7 m wide, fronts towards -y."""
    A = []
    for q, (W, D, H, fl) in enumerate(((7, 9, 6.6, 2), (6.4, 8, 3.6, 1), (7.4, 10, 9.6, 3))):
        k = Kit(); wallbox(k, -W / 2, W / 2, 0, D, 0, H, "house"); b(k, 0, D / 2, H, W + .3, D + .3, .16, "trim", 0); [b(k, x, .08, H + .1, .12, .12, .7, "trim", 0) for x in (-W / 2 + .1, 0, W / 2 - .1)]; b(k, 0, .08, H + .75, W, .14, .1, "trim", 0)
        for f in range(fl):
            z = f * 3.1
            if f == 0:
                b(k, -W * .24, -.03, .3, 1.15, .1, 2.15, "door", .01); b(k, -W * .24, -.06, 2.48, 1.5, .5, .08, "trim", 0); b(k, -W * .24, -.5, 0, 1.6, .9, .15, "step", .02); b(k, -W * .24, -.3, .15, 1.6, .5, .15, "step", .02); win = [W * .22]
            else: b(k, 0, -.55, z - .06, W * .84, 1.1, .12, "trim", 0); [b(k, -W * .41 + i * W * .82 / 22, -1.06, z, .03, .03, .85, "wire", 0) for i in range(23)]; b(k, 0, -1.06, z + .85, W * .84, .06, .05, "wire", 0); win = [-W * .26, W * .24]; b(k, 0, -.03, z + .1, .9, .08, 2.05, "door", 0)
            for x in win: b(k, x, -.02, z + 1.05, 1.15, .08, 1.25, "pane", 0); [b(k, x + s * .87, -.07, z + 1.02, .56, .05, 1.3, "shut", .005) for s in (-1, 1)]; b(k, x, -.12, z + .95, 1.4, .26, .07, "trim", 0); b(k, x, -.2, z + 2.42, 1.7, .5, .07, "trim", 0); [b(k, x - .4 + .27 * i, -.08, z + 1.05, .025, .02, 1.25, "wire", 0) for i in range(4)]
        if q == 0: cyl(k, 1.6, D * .6, H + .15, .75, 1.3, "dark", 14)
        if q == 2: b(k, -1.5, D * .5, H, 2.6, 3, 2.4, "house", 0)
        A.append(k.done(f"house_{'abc'[q]}", 6, 1.2))
    k = Kit(); k.lathe([(.11, 0), (.09, 3), (.07, 7.2), (0, 7.25)], "bark", (0, 0, 0), 9); b(k, 0, 0, 6.6, .1, 1.7, .1, "bark"); [k.lathe([(0, 0), (.05, 0), (.03, .12), (0, .14)], "white", (0, y, 6.7), 8) for y in (-.7, 0, .7)]; k.tube([(0, 0, 5.6), (0, -.7, 5.9), (0, -1.3, 5.85)], .03, "wire", 6); k.lathe([(0, .06), (.2, 0), (.19, -.02)], "green", (0, -1.35, 5.85), 14); k.lathe([(0, -.1), (.08, -.06), (.09, 0), (0, 0)], "lamp", (0, -1.35, 5.85), 12)
    for y in (-.7, 0, .7): k.tube([(24 * i / 10, y, 6.84 - 1.0 * (1 - (2 * i / 10 - 1) ** 2)) for i in range(11)], .012, "wire", 4)
    A.append(k.done("pole", 6, .4)); A.append(tree("neem", 7.5, 2.8, 420, .55, seed=4, balls=6)); k = Kit() # the door it was all for
    W = 9; b(k, 0, .3, 0, W, .5, 4.4, "house", 0); b(k, 0, .02, 0, W, .1, .9, "trim", 0); b(k, 0, .06, .45, 1.9, .2, 2.75, "lintel", .02); [b(k, s * .28, -.05, .47, .52, .06, 2.3, "door", .015) for s in (-1, 1)]; [b(k, s * .28, -.09, .47 + z, .34, .03, h, "door", .015) for s in (-1, 1) for z, h in ((.2, .8), (1.2, .85))]; [k.lathe([(0, 0), (.035, .0), (.03, .03), (0, .035)], "brass", (s * .07, -.1, 1.5), 12, (pi / 2, 0, 0)) for s in (-1, 1)]; b(k, 0, -.04, 2.82, 1.1, .05, .28, "pane", 0)
    b(k, 0, -.75, 3.35, 2.6, 1.6, .1, "trim", .01); b(k, 0, -.65, 0, 2.5, 1.4, .15, "step", .03); b(k, 0, -.45, .15, 2.2, 1.0, .15, "step", .03); b(k, 0, -.25, .3, 1.9, .6, .15, "step", .03)
    k.tube([(.95, -.02, 2.5), (.95, -.22, 2.62), (.95, -.3, 2.55)], .012, "brass", 6); k.lathe([(0, .05), (.05, .04), (.09, -.06), (.08, -.07), (0, -.02)], "green", (.95, -.3, 2.5), 14); k.lathe([(0, 0), (.04, -.03), (0, -.09)], "lamp", (.95, -.3, 2.46), 10)
    for x, h, c in ((-1.55, .42, 1), (-2.05, .3, 2), (1.75, .5, 3)): k.lathe([(0, 0), (.14, 0), (.19, h * .8), (.21, h * .8), (.21, h), (.17, h), (.16, h * .85), (0, h * .85)], "pot", (x, -.5, 0), 18); leafball(k, (x, -.5, h + .3), .34, 90, .2, "leaf", random.Random(c))
    for s in (-1, 1): b(k, s * 2.9, -.02, 1.3, 1.2, .08, 1.35, "pane", 0); [b(k, s * 2.9 + q * .92, -.06, 1.27, .6, .05, 1.4, "shut", .005) for q in (-1, 1)]; b(k, s * 2.9, -.1, 1.2, 1.5, .26, .07, "trim", 0); b(k, s * 2.9, -.2, 2.75, 1.8, .5, .07, "trim", 0); [b(k, s * 2.9 - .4 + .27 * i, -.08, 1.3, .025, .02, 1.35, "wire", 0) for i in range(4)]
    A.append(k.done("doorstep", 10, .6)); return A
clear(); A = [*inside(), *stations(), *scooter(), *houses()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "dispensary.glb")
