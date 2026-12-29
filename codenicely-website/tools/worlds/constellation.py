"""Four installations in a shallow lake, one for each CodeNicely product: a steel frame with its stock, tall panels in rows and a doorway,
a mobile hung from three legs, and glass cabins about a stone with a closed laptop on it. Fronts look along -y; z = 0 is the water; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["steel", "coil", "dark", "weld", "panel", "edge", "bronze", "sheet", "red", "glass", "core", "stone", "alu", "timber", "lamp", "iron", "rock", "wire", "plane"]
b = slab
def ibeam(k, p, q, h=.4, w=.24, m="steel", t=.03):
    """A rolled section from p to q, its web standing."""
    p, q = Vector(p), Vector(q); d = q - p; L = d.length; d.normalize(); c = (p + q) / 2; ry = -math.asin(max(-1, min(1, d.z))); rz = math.atan2(d.y, d.x); M = Euler((0, ry, rz)).to_matrix()
    for o, s in ((Vector((0, 0, 0)), (L, t, h)), (Vector((0, 0, h / 2)), (L, w, t)), (Vector((0, 0, -h / 2)), (L, w, t))): k.box(tuple(c + M @ o), s, m, (0, ry, rz), .004)
def post(k, x, y, z0, z1, h=.42, w=.42, m="steel", t=.035): b(k, x, y, z0, t, h, z1 - z0, m, .004); [b(k, x + s * w / 2, y, z0, t, h, z1 - z0, m, .004) for s in (-1, 1)]; b(k, x, y, z0, w + .3, h + .3, .05, m, .006)
def built():
    A = []; k = Kit(); R = random.Random(2) # the steel: stock on the left, a frame made of it on the right
    b(k, 0, 0, -1, 19, 9, 1.35, "stone", .05)
    for x in (-8, -4.4, -.8): [post(k, x, y, .35, 5.4, .24, .24) for y in (-1.4, 1.4)]
    for z in (1.0, 2.7, 4.4): [ibeam(k, (-8.3, y, z), (-.5, y, z), .2, .16) for y in (-1.4, 1.4)]
    for z in (1.1, 2.8, 4.5):
        for i in range(5):
            if (i, z) in ((3, 4.5),): continue
            coil(k, (-7.3 + 1.42 * i, 0, z + .68), R.uniform(.6, .68), 1.5, "coil", 1, 34)
    for i in range(7): b(k, -4.6 + R.uniform(-.06, .06), -3.3, .35 + .075 * i, 6.4, 1.5, .07, "steel", .004, (0, 0, R.uniform(-.012, .012)))
    for y in (-2.2, 2.2):
        for x in (2, 8.4): post(k, x, y, .35, 6.6); [k.box((x + s * .26, y, .44), (.06, .06, .12), "dark", (0, 0, 0), .01) for s in (-1, 1)]
        ibeam(k, (2, y, 6.7), (5.2, y, 8.1), .4); ibeam(k, (5.2, y, 8.1), (8.4, y, 6.7), .4); ibeam(k, (2, y, 6.6), (8.4, y, 6.6), .3); n = 5
        for i in range(n): x = 2 + 6.4 * (i + 1) / (n + 1); h = 6.7 + 1.4 * (1 - abs(x - 5.2) / 3.2); rod(k, (x, y, 6.6), (x, y, h), .05, "steel", 7); rod(k, (x, y, 6.6), (2 + 6.4 * (i + (2 if x < 5.2 else 0)) / (n + 1), y, 6.7 + 1.4 * (1 - abs(2 + 6.4 * (i + (2 if x < 5.2 else 0)) / (n + 1) - 5.2) / 3.2)), .04, "steel", 7)
        for x, z in ((2, 6.6), (8.4, 6.6), (5.2, 8.05)): k.box((x, y - .14, z), (.7, .03, .7), "steel", (0, .3, 0), .005); [k.lathe([(0, 0), (.03, 0), (.03, .03), (0, .035)], "weld", (x + dx, y - .155, z + dz), 6, (pi / 2, 0, 0)) for dx in (-.2, .2) for dz in (-.2, .2)]
    [ibeam(k, (x, -2.2, z), (x, 2.2, z), .3) for x, z in ((2, 6.75), (8.4, 6.75), (5.2, 8.1), (3.6, 7.4), (6.8, 7.4))]; [ibeam(k, (x, -2.2, 3.4), (x, 2.2, 3.4), .26) for x in (2, 8.4)]; [ibeam(k, (2, y, 3.4), (8.4, y, 3.4), .3) for y in (-2.2, 2.2)]
    for x in (2, 8.4): k.tube([(x, -2.2, 3.5), (x, 2.2, 6.4)], .035, "steel", 7); k.tube([(x, 2.2, 3.5), (x, -2.2, 6.4)], .035, "steel", 7)
    [b(k, 5.2, -1.6 + .8 * i, 3.55, 6.2, .76, .05, "sheet", .004) for i in range(5)]; k.box((8.4, -2.42, 3.4), (.5, .02, .03), "weld", (0, 0, 0), 0); k.box((2, -2.42, 6.6), (.5, .02, .03), "weld", (0, 0, 0), 0); A.append(k.done("steel", 6, .8)); k = Kit() # one panel of ninety-six
    k.box((0, 0, 1.32), (.62, .018, 2.1), "panel", (0, 0, 0), 0); [k.box((s * .325, 0, 1.32), (.03, .05, 2.16), "edge", (0, 0, 0), .006) for s in (-1, 1)]; [k.box((0, 0, 1.32 + s * 1.065), (.68, .05, .03), "edge", (0, 0, 0), .006) for s in (-1, 1)]; k.lathe([(.022, -.9), (.022, .26)], "edge", seg=8); A.append(k.done("panel", 0)); k = Kit() # the way in
    [b(k, s * 1.45, 0, -.8, .5, .8, 5.4, "bronze", .02) for s in (-1, 1)]; b(k, 0, 0, 4.6, 3.4, .8, .5, "bronze", .02); [k.box((s * 1.17, 0, 2.4), (.05, .5, 4.36), "core", (0, 0, 0), 0) for s in (-1, 1)]; k.box((0, 0, 4.57), (2.36, .5, .05), "core", (0, 0, 0), 0); b(k, 0, 0, -.8, 4.4, 2.2, .98, "stone", .04); A.append(k.done("door", 6, .8)); k = Kit() # three legs
    for i in range(3): a = i * 2 * pi / 3 + .5; k.tube([(math.cos(a) * 5.2, math.sin(a) * 5.2, -.8), (math.cos(a) * 2.8, math.sin(a) * 2.8, 5.6), (math.cos(a) * .22, math.sin(a) * .22, 12.2)], lambda t: .2 - .1 * t, "bronze", 12); b(k, math.cos(a) * 5.2, math.sin(a) * 5.2, -.8, 1.1, 1.1, 1.05, "stone", .04)
    k.lathe([(0, 11.95), (.34, 12.0), (.36, 12.25), (.2, 12.45), (0, 12.5)], "bronze", seg=24); rod(k, (0, 0, 12), (0, 0, 11), .03, "iron", 8); A.append(k.done("legs", 6, .8)); k = Kit() # an arm of the mobile, one metre long, hung at its middle
    k.tube([(-.5 + i / 16, 0, .075 * math.sin(pi * i / 16) - .075) for i in range(17)], .5, "iron", 8); A.append(k.done("arm", 0)); k = Kit(); k.tube([(0, 0, 0), (0, 0, -1)], .5, "wire", 5); A.append(k.done("wire", 0))
    for name, prof, m in (("disc", [(0, -.03), (.6, -.03), (.62, 0), (.6, .03), (0, .03)], "red"), ("ring", [(.44, -.035), (.6, -.035), (.6, .035), (.44, .035), (.44, -.035)], "bronze")): k = Kit(); k.lathe(prof, m, (0, 0, -.62), 44, (pi / 2, 0, 0)); A.append(k.done(name, 0))
    k = Kit(); n = 20; P = lambda t: (math.sin(pi * t) ** .8 * .42 * (1 - .25 * t), -1.35 * t); g = [[(s * P(i / n)[0], y, P(i / n)[1]) for i in range(n + 1)] for y, s in ((-.02, -1), (-.02, 1))]; k.grid(g, [[(j, i / n) for i in range(n + 1)] for j in (0, 1)], "sheet"); g = [[(s * P(i / n)[0], .02, P(i / n)[1]) for i in range(n + 1)] for s in (1, -1)]; k.grid(g, [[(j, i / n) for i in range(n + 1)] for j in (0, 1)], "sheet"); A.append(k.done("leaf", 0)); k = Kit(); k.lathe([(0, 0), (.1, -.05), (.24, -.3), (.3, -.55), (.24, -.8), (0, -.92)], "core", seg=26); k.lathe([(.04, .02), (.1, -.05), (.11, -.02), (.0, .05)], "bronze", seg=16); A.append(k.done("bulb", 0)); k = Kit() # a glass cabin on its post
    b(k, 0, 0, -.9, .34, .34, 2.1, "bronze", .02); b(k, 0, 0, 1.2, 2.3, 2.3, .12, "bronze", .02); b(k, 0, 0, 3.5, 2.3, 2.3, .1, "bronze", .02); [b(k, x * 1.1, y * 1.1, 1.3, .06, .06, 2.2, "bronze", .006) for x in (-1, 1) for y in (-1, 1)]; [k.box((x * 1.08, y * 1.08, 2.4), (.02 if x else 2.14, .02 if y else 2.14, 2.2), "glass", (0, 0, 0), 0) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    b(k, 0, .25, 1.32, 1.3, .5, .74, "dark", .02); k.box((0, .3, 2.5), (1.35, .05, .85), "dark", (0, 0, 0), .01); k.box((0, .268, 2.5), (1.27, .012, .77), "core", (0, 0, 0), 0); rod(k, (0, 0, 3.6), (0, 0, 4.6), .02, "iron", 6); k.lathe([(0, 0), (.05, .04), (0, .1)], "lamp", (0, 0, 4.6), 10); A.append(k.done("cabin", 6, .6)); k = Kit() # the stone, and the laptop that is shut
    b(k, 0, 0, -.9, 3.4, 2.6, 1.3, "stone", .06); b(k, 0, 0, .4, 1.5, 1.2, .95, "stone", .03); k.box((0, 0, 1.362), (.96, .68, .022), "alu", (0, 0, 0), .009, 2); k.box((0, 0, 1.386), (.96, .68, .016), "alu", (0, 0, 0), .007, 2); k.box((0, -.341, 1.374), (.14, .004, .008), "dark", (0, 0, 0), 0); A.append(k.done("shut", 8, .4)); k = Kit() # one bowl for every answer
    k.lathe([(.4, -.9), (.34, .2), (.5, .36), (1.6, .68), (2.24, 1.2), (2.2, 1.27), (2.1, 1.25), (1.5, .8), (.5, .52), (0, .5)], "bronze", seg=56); k.lathe([(0, .56), (1.0, .66), (1.5, .84), (0, .86)][:3], "core", seg=40); A.append(k.done("bowl", 6, .6)); k = Kit() # a folded paper plane
    for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((0, .3, 0), (s * .2, -.24, .04), (s * .02, -.24, 0))][::s], [(0, 1), (1, 0), (.5, 0)], "plane"); k.face([k.b.verts.new(p) for p in ((0, .3, 0), (s * .02, -.24, 0), (0, -.24, -.1))][::s], [(0, 1), (1, 0), (.5, 0)], "plane")
    A.append(k.done("plane", 0)); k = Kit() # two metres of the way between them
    for i in range(7): k.box((0, -.857 + .286 * i, .3), (1.7, .265, .05), "timber", (0, 0, R.uniform(-.006, .006)), .008)
    [k.box((s * .7, 0, .22), (.09, 2.0, .12), "timber", (0, 0, 0), .006) for s in (-1, 1)]; [rod(k, (s * .7, 0, -.9), (s * .7, 0, .2), .06, "timber", 8) for s in (-1, 1)]; [k.box((s * .87, 0, .27), (.025, 2.0, .025), "lamp", (0, 0, 0), 0) for s in (-1, 1)]; A.append(k.done("walk", 5, .4)); A += [rock("rock", 5), rock("rock_b", 11)]; return A
clear(); A = built()
if STEP == "kit": export(A, "constellation.glb")
