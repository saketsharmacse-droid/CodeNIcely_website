"""A corner shop seen from behind its counter, for the GimBooks case study: shelves of goods on both sides, a roller shutter
and the street beyond it, the things on the counter, and one storey of the building its bills turn into. The counter top is z = 0; the street lies towards +y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "teal", "floor", "wood", "woodd", "iron", "slat", "brass", "tin", "carton", "label", "jar", "sweet", "sack", "grain", "cloth", "steel", "dark", "bulb", "sheets", "lantern", "string", "shopf", "road", "paint", "tyre", "chrome", "awn", "tile", "glassy", "screen", "key", "leafy", "spice"]
R = random.Random(4); F = -.98
def b(k, x, y, z, w, d, h, m, bev=.003, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def cyl(k, x, y, z, r, h, m, seg=16): k.lathe([(0, 0), (r * .96, 0), (r, r * .06), (r, h - r * .06), (r * .96, h), (0, h)], m, (x, y, z), seg)
def jar(k, x, y, z, r=.055, h=.16, fill="sweet", s=18):
    k.lathe([(0, .004), (r * .92, .004), (r * .92, h * .66), (0, h * .7)], fill, (x, y, z), s - 4); k.lathe([(0, 0), (r * .95, 0), (r, .01), (r, h * .84), (r * .72, h * .93), (r * .72, h)], "jar", (x, y, z), s); k.lathe([(0, h + .02), (r * .74, h + .02), (r * .78, h + .012), (r * .78, h - .012), (r * .72, h - .014)], "tin", (x, y, z), s - 2)
def goods(k, x, y0, y1, z, side, deep=.26, high=.3):
    """One shelf's worth: tins, cartons, jars and packets, in runs of the same thing the way a shop stacks them."""
    y = y0 + .03
    while y < y1 - .1:
        t = R.random(); n = R.randint(2, 4)
        if t < .3:
            r = R.uniform(.035, .055); h = R.uniform(.1, .17)
            for i in range(n):
                if y + r * 2 > y1: break
                [cyl(k, x + side * d, y + r, z, r, h, "tin" if R.random() < .5 else "label", 9) for d in (.05, -.06)]; b(k, x + side * .05, y + r, z + h * .25, 0, 0, 0, "label") if 0 else None; y += r * 2.08
        elif t < .72:
            w = R.uniform(.06, .13); h = R.uniform(.12, min(.26, high)); d = R.uniform(.1, .2)
            for i in range(n):
                if y + w > y1: break
                b(k, x + side * R.uniform(0, .02), y + w / 2, z, d, w * .96, h * R.uniform(.98, 1), "carton" if n % 2 else "label", 0); y += w
        else:
            for i in range(n):
                if y + .11 > y1: break
                jar(k, x + side * .02, y + .055, z, .05, .15, R.choice(["sweet", "grain", "spice"]), 10); y += .113
        y += R.uniform(.01, .05)
def shop():
    A = []; k = Kit(); X = 1.75; Y0 = -1.9; Y1 = 2.6; T = 2.05
    b(k, 0, (Y0 + Y1) / 2, F - .1, X * 2 + .6, Y1 - Y0, .1, "floor", 0); b(k, 0, (Y0 + Y1) / 2, T, X * 2 + .6, Y1 - Y0, .12, "wall", 0)
    for s in (-1, 1): b(k, s * (X + .15), (Y0 + Y1) / 2, F, .1, Y1 - Y0, T - F, "wall", 0); b(k, s * (X + .09), (Y0 + Y1) / 2, F, .04, Y1 - Y0, 1.0, "teal", 0); b(k, s * (X + .02), Y1 - .06, F, .34, .26, T - F, "wall", .01)
    b(k, 0, Y1 - .06, 1.52, X * 2, .3, T - 1.52, "wall", .01); b(k, 0, Y1 - .24, 1.42, X * 2, .2, .22, "iron", .02); [b(k, s * (X - .17), Y1 - .16, F, .06, .1, 2.45, "iron", 0) for s in (-1, 1)]
    b(k, 0, Y0 - .05, F, X * 2 + .3, .1, T - F, "wall", 0); b(k, 0, Y0 + .02, F, X * 2, .04, 1.0, "teal", 0); b(k, -.5, Y0 + .03, F, .9, .05, 2.05, "woodd", .01); [b(k, .75, Y0 + .1, z, 1.3, .22, .03, "woodd") for z in (.3, .75)]; [jar(k, .25 + .16 * i, Y0 + .1, z + .03, .055, .17, ("sweet", "grain", "spice")[(i + q) % 3], 12) for i in range(7) for q, z in enumerate((.3, .75))]
    A.append(k.done("room", 10, .8)); k = Kit()
    for s in (-1, 1): # shelves up both walls
        for i, z in enumerate((-.62, -.22, .16, .52, .88, 1.26)): b(k, s * (X - .06), .35, z - .03, .3, 3.9, .028, "woodd"); goods(k, s * (X - .07), -1.5, 2.2, z, -s, high=.33 if i else .36)
        for y in (-1.58, -.3, .98, 2.28): b(k, s * (X - .06), y, F, .3, .03, 2.75, "woodd")
    A.append(k.done("shelves", 7, .3)); k = Kit() # the counter
    n = 6
    for i in range(n): b(k, 0, -.42 + .14 * i + .07, -.045, 2.5, .137, .045, "wood", .004)
    b(k, 0, .40, -.9, 2.42, .03, .84, "teal", .004); [b(k, x, .42, -.9, .06, .02, .84, "woodd", .004) for x in (-1.2, -.6, 0, .6, 1.2)]; [b(k, x, 0, F, .04, .78, .93, "woodd") for x in (-1.22, 1.22)]; b(k, 0, -.43, -.12, 2.5, .02, .1, "woodd"); A.append(k.done("counter", 10, .3)); k = Kit() # a balance, a calculator, a spike of bills, jars, a phone, a cash tin
    x, y = -.62, .1; k.lathe([(0, 0), (.09, 0), (.1, .012), (.06, .03), (.014, .045), (.012, .34), (.02, .35), (0, .37)], "brass", (x, y, 0), 24); k.tube([(x - .19, y, .33), (x - .1, y, .347), (x, y, .35), (x + .1, y, .347), (x + .19, y, .33)], .006, "brass", 8)
    for s in (-1, 1): [k.tube([(x + s * .19, y, .33), (x + s * .19 + math.cos(a) * .07, y + math.sin(a) * .07, .14)], .0014, "brass", 4) for a in (0, 2.09, 4.19)]; k.lathe([(0, .0), (.05, .004), (.078, .022), (.08, .022), (.05, -.002), (0, -.006)], "brass", (x + s * .19, y, .122), 22)
    for i, (r, h) in enumerate(((.022, .05), (.018, .04), (.014, .03))): k.lathe([(0, 0), (r, 0), (r, h * .7), (r * .5, h * .8), (r * .6, h), (0, h)], "brass", (x - .1 + i * .06, y - .16, 0), 14)
    c = Vector((-.2, -.2, 0)); b(k, c.x, c.y, .0, .13, .18, .022, "dark", .006); b(k, c.x, c.y + .055, .022, .105, .036, .002, "glassy", 0); [b(k, c.x - .04 + .027 * i, c.y - .06 + .026 * j, .022, .02, .018, .005, "key" if (i, j) != (3, 0) else "sweet", .002) for i in range(4) for j in range(4)]
    b(k, .84, .16, .0, .26, .18, .1, "paint", .01); b(k, .84, .16, .1, .27, .19, .012, "paint", .005); k.tube([(.78, .16, .115), (.79, .16, .14), (.89, .16, .14), (.9, .16, .115)], .005, "steel", 6)
    for i, f in enumerate(("sweet", "spice", "grain")): jar(k, -1.02 + .15 * i, .28 - .02 * i, 0, .062, .2, f)
    jar(k, 1.08, .22, 0, .065, .22, "sweet"); b(k, .93, -.18, 0, .09, .07, .014, "woodd", .004); b(k, .93, -.165, .012, .078, .01, .155, "dark", .008, (-.2, 0, 0)); b(k, .93, -.1716, .018, .07, .002, .142, "screen", 0, (-.2, 0, 0)); A.append(k.done("things", 10, .12)); k = Kit() # the spike that holds the day's bills
    k.lathe([(0, 0), (.05, 0), (.052, .008), (.012, .014), (.003, .02), (.002, .22), (0, .23)], "brass", (0, 0, 0), 20); A.append(k.done("spike", 8, .1)); k = Kit() # one slat of the shutter
    P = [(.0, 0), (.012, .012), (.016, .035), (.012, .058), (0, .07)]; k.grid([[(-X + .2, -p, z) for p, z in P], [(X - .2, -p, z) for p, z in P]], [[(0, z) for p, z in P], [(3.2, z) for p, z in P]], "slat"); A.append(k.done("slat")); k = Kit() # a lamp with an enamel shade
    k.lathe([(.02, .1), (.03, .09), (.045, .05), (.14, -.02), (.145, -.03), (.135, -.022), (.04, .035), (0, .05)], "paint", (0, 0, 0), 26); k.lathe([(0, .05), (.016, .03), (.03, 0), (.022, -.025), (0, -.034)], "bulb", (0, 0, 0), 14); k.tube([(0, 0, .09), (0, 0, 1.2)], .004, "dark", 5); A.append(k.done("lamp")); k = Kit() # sacks of grain in front of the counter
    for x, m in ((-1.15, "grain"), (-.72, "spice"), (.9, "grain")):
        k.lathe([(0, 0), (.2, .02), (.24, .2), (.22, .42), (.2, .5), (.225, .52), (.215, .47), (.17, .44)], "sack", (x, .85, F), 22, wob=.03); k.lathe([(.2, .44), (.1, .5), (0, .54)], m, (x, .85, F), 20)
    A.append(k.done("sacks", 8, .3)); return A
def street():
    A = []; k = Kit(); b(k, 0, 6.2, F - .12, 26, 7.4, .1, "road", 0); y = 9.6
    for i in range(5): # the row across the road
        x = -9.6 + 4.8 * i; h = 6.2 + (i % 3) * .7; b(k, x, y + 1.5, F, 4.7, 3, h, "shopf", .01); b(k, x, y - .02, F, 3.9, .06, 2.5, "dark" if i != 2 else "slat", 0); b(k, x, y - .12, F + 2.6, 4.3, .2, .6, ("teal", "paint", "awn", "brass", "teal")[i], .02); b(k, x, y - .6, F + 2.5, 4.2, 1.1, .05, "awn" if i % 2 else "tile", 0, (.35, 0, 0))
        for q in (-1.1, 1.1): b(k, x + q, y - .03, F + 3.9, 1, .1, 1.5, "dark", 0); b(k, x + q, y - .09, F + 3.8, 1.3, .3, .1, "wall", 0); b(k, x + q - .62, y - .1, F + 3.9, .5, .04, 1.5, "teal", 0); b(k, x + q + .62, y - .1, F + 3.9, .5, .04, 1.5, "teal", 0)
        [b(k, x - 1.5 + .5 * q, y - .5, F, .42, .4, .4 + .12 * (q % 3), ("carton", "sack", "label")[q % 3], .01) for q in range(7)] if i != 2 else None
    A.append(k.done("street", 7, 1)); k = Kit(); O = Vector((-1.6, 6.4, F)) # a scooter
    for y in (-.62, .62): k.lathe([(.12, -.05), (.21, -.05), (.23, 0), (.21, .05), (.12, .05)], "tyre", O + Vector((y, 0, .23)), 20, (pi / 2, 0, 0)); k.lathe([(0, -.03), (.12, -.03), (.12, .03), (0, .03)], "chrome", O + Vector((y, 0, .23)), 12, (pi / 2, 0, 0))
    hull(k, [[(O.x + x, O.y + y * w, O.z + z) for y, z in ((-1, .3), (-1, .55), (-.6, .72 * h), (.6, .72 * h), (1, .55), (1, .3))] for x, w, h in ((-.85, .06, .85), (-.6, .17, 1.05), (-.2, .17, 1.05), (.0, .13, .8))], "paint"); hull(k, [[(O.x + x + t * .1, O.y + y, O.z + z) for y, z in ((-.2, .28), (.2, .28), (.17, .85), (-.17, .85))] for x, t in ((.36, 0), (.42, 0))], "paint"); b(k, O.x + .2, O.y, O.z + .26, .5, .3, .05, "paint", .01); b(k, O.x - .42, O.y, O.z + .76, .62, .26, .09, "dark", .03); k.tube([O + Vector((.6, 0, .25)), O + Vector((.38, 0, .95))], .03, "chrome", 6); k.tube([O + Vector((.34, -.3, 1.0)), O + Vector((.38, 0, .98)), O + Vector((.34, .3, 1.0))], .016, "dark", 6); k.lathe([(0, .03), (.07, .02), (.08, 0)], "chrome", O + Vector((.46, 0, .88)), 14, (0, pi / 2, 0)); A.append(k.done("scooter", 8, .4)); return A
def front():
    """The shop from the street: its sign and awning, the wall above it and the neighbours on either side."""
    k = Kit(); Y = 2.72
    for s in (-1, 1): b(k, s * 5.4, Y + .1, F, 7.1, .3, 6.6, "wall", 0); b(k, s * 3.9, Y - .0 + .28, F, 2.9, .1, 2.45, "slat", 0); b(k, s * 3.9, Y + .3, F + 2.55, 3.3, .22, .62, "teal" if s > 0 else "awn", .02); b(k, s * 3.9, Y + .8, F + 2.45, 3.2, 1.1, .05, "tile", 0, (-.35, 0, 0)); b(k, s * 1.98, Y + .2, F, .3, .3, 6.6, "teal", .02)
    b(k, 0, Y + .1, 1.6, 3.7, .3, 4.0, "wall", 0); b(k, 0, Y + .34, 1.62, 3.5, .14, .56, "paint", .02); b(k, 0, Y + .42, 1.7, 3.2, .02, .4, "brass", .01); b(k, 0, Y + .95, 1.45, 3.5, 1.3, .04, "awn", 0, (-.3, 0, 0))
    for x in (-4.9, -2.9, -.85, .85, 2.9, 4.9): b(k, x, Y + .27, 3.0, .95, .06, 1.45, "lantern" if abs(x) < 1 else "dark", 0); [b(k, x + q * .72, Y + .3, 3.0, .46, .05, 1.45, "teal", 0) for q in (-1, 1)]; b(k, x, Y + .36, 2.92, 1.2, .3, .07, "wall", 0)
    b(k, 0, Y + 1.0, F - .02, 12, 2.0, .1, "floor", 0); return k.done("front", 8, .8)
def building():
    """One storey, .36 x .26 on plan and .165 high: a floor of stacked bills between brass posts, round a lit core."""
    A = []; k = Kit(); w, d, h = .36, .26, .165
    for i in range(9): b(k, R.uniform(-.004, .004), R.uniform(-.004, .004), i * .0032, w + .03 + R.uniform(-.006, .006), d + .03 + R.uniform(-.006, .006), .0029, "sheets", 0, (0, 0, R.uniform(-.018, .018)))
    for x in (-w / 2, -w / 6, w / 6, w / 2):
        for y in (-d / 2, d / 2): cyl(k, x, y, .028, .0042, h - .028, "brass", 8)
    for x in (-w / 2, w / 2): cyl(k, x, 0, .028, .0042, h - .028, "brass", 8)
    b(k, 0, 0, .028, w * .62, d * .56, h - .03, "lantern", .002); A.append(k.done("storey", 10, .1)); k = Kit()
    for i in range(12): b(k, 0, 0, i * .0032, .39 - .006 * i, .29 - .006 * i, .0029, "sheets", 0, (0, 0, R.uniform(-.012, .012)))
    for s in (-1, 1): k.grid([[(x, s * (.12 - .12 * j / 4), .038 + .085 * j / 4) for x in (-.17, 0, .17)][::s] for j in range(5)], [[(x, .15 * j / 4) for x in (0, .17, .34)] for j in range(5)], "sheets")
    for s in (-1, 1): k.face([k.b.verts.new(p) for p in ((s * .17, -.12, .038), (s * .17, .12, .038), (s * .17, 0, .123))][::s], [(0, 0), (.2, 0), (.1, .1)], "sheets")
    k.lathe([(0, 0), (.012, 0), (.012, .01), (.004, .016), (.003, .06), (.012, .07), (.012, .085), (0, .1)], "brass", (0, 0, .12), 12); A.append(k.done("roof", 10, .1)); return A
clear(); A = [*shop(), *street(), front(), *building()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "ledger.glb")
