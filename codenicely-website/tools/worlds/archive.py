"""A reading hall that is still being filled, for the Resources Hub page: bays of shelves on three storeys, the galleries in
front of them, a vault with a strip of sky, the great window, and what stands on its floor. Fronts look along -y; z = 0 is each
part's own foot; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["oak", "case", "back", "plaster", "stone", "iron", "brass", "green", "bulb", "page", "book", "leather", "cloth", "card", "steel", "glass", "crate", "cover", "c1", "c2", "c3"]
b = slab
def soft(k, x, y, z, w, d, h, m, r=.05, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, r, 4)
BW, BH, SH = 1.1, 2.62, 6 # a bay's width and height, and its shelves
def built():
    A = []; k = Kit() # a bay: its front edge at y = 0, books stand on shelves at .12 + .405 j
    for x in (-1, 1): b(k, x * (BW / 2), .16, 0, .07, .34, BH, "case", 0); b(k, x * (BW / 2), -.015, 0, .1, .04, BH, "case", .006); b(k, x * (BW / 2), -.022, 0, .13, .06, .14, "case", 0)
    b(k, 0, .17, 0, BW, .32, .115, "case", 0); [b(k, 0, .17, .092 + .405 * j, BW - .07, .32, .028, "case", 0) for j in range(1, SH)]; b(k, 0, .17, BH - .09, BW, .34, .09, "case", 0); b(k, 0, -.03, BH - .1, BW, .1, .05, "case", .012); b(k, 0, -.05, BH - .05, BW, .16, .05, "case", .012); k.grid([[(-BW / 2, .325, 0), (BW / 2, .325, 0)], [(-BW / 2, .325, BH), (BW / 2, .325, BH)]], [[(0, 0), (BW, 0)], [(0, BH), (BW, BH)]], "back"); A.append(k.done("bay", 10, .5)); k = Kit() # the gallery, one bay of it; its lip at y = 0
    b(k, 0, .4, -.1, BW, .84, .1, "oak", .006); b(k, 0, 0, -.2, BW, .07, .24, "case", 0); k.box((0, -.02, .98), (BW, .075, .045), "oak", (0, 0, 0), .012); k.box((0, 0, .1), (BW, .03, .02), "iron", (0, 0, 0), 0)
    for i in range(6): x = -BW / 2 + BW * (i + .5) / 6; rod(k, (x, 0, .04), (x, 0, .96), .008, "iron", 4); k.lathe([(0, -.03), (.02, 0), (0, .03)], "brass", (x, 0, .56), 6)
    for x in (-1, 1): k.box((x * BW / 2, .2, -.24), (.07, .44, .1), "case", (0, 0, 0), 0)
    A.append(k.done("gallery", 8, .4)); k = Kit() # the vault over two bays (2.2 m), its springing at z = 0
    R0, L = 3.62, 2.2; P = lambda a, y, r=R0: (math.cos(a) * r, y, math.sin(a) * r * .84); E = math.radians(62); n = 10
    for s in (0, 1):
        aa = [E * i / n if s == 0 else pi - E * i / n for i in range(n + 1)]; g = [[P(a, y) for y in (-L / 2, 0, L / 2)][::1 if s == 0 else -1] for a in aa]; k.grid(g, [[(p[1], i * .35) for p in r] for i, r in enumerate(g)], "plaster")
        a = aa[-1]; k.box(P(a, 0, R0 - .02), (.2, L, .26), "case", (0, 0, 0), .02)
        for i in range(1, 5): k.box(P(aa[i * 2], 0, R0 - .03), (.06, L, .06), "case", (0, -aa[i * 2] if s == 0 else -aa[i * 2], 0), .01)
        for i in range(n): p, q = Vector(P(aa[i], 0, R0 - .06)), Vector(P(aa[i + 1], 0, R0 - .06)); m = (p + q) / 2; k.box(m, ((q - p).length * 1.05, .2, .16), "case", (0, -math.atan2(q.z - p.z, q.x - p.x), 0), .012)
    for i in range(5): a = E + (pi - 2 * E) * i / 4; k.box(P(a, 0, R0), (.03, L, .06), "iron", (0, 0, 0), .003)
    for y in (-L / 2, 0): k.tube([P(E + (pi - 2 * E) * i / 8, y) for i in range(9)], .018, "iron", 6)
    k.grid([[P(E + (pi - 2 * E) * i / 6, y, R0 + .02) for y in (-L / 2, L / 2)] for i in range(7)], [[(y, i * .5) for y in (0, L)] for i in range(7)], "glass"); b(k, -3.62, 0, -.18, .22, L, .24, "case", .03); b(k, 3.62, 0, -.18, .22, L, .24, "case", .03); A.append(k.done("vault", 10, .8)); k = Kit() # the great window's wall; its inner face at y = 0
    W, H0, H1, Zs, RW = 4.0, 0, 12, 7.0, 1.75; m = 16; arch_ = [(-RW, 1.5)] + [(-RW * math.cos(pi * i / m), Zs + RW * math.sin(pi * i / m)) for i in range(m + 1)] + [(RW, 1.5)]; out = [(-W, 1.5)] + [(-W, Zs), (-W, 8.4), (-W, 9.8), (-W, 11), (-W, H1), (-2.8, H1), (-1.6, H1), (-.8, H1), (0, H1), (.8, H1), (1.6, H1), (2.8, H1), (W, H1), (W, 11), (W, 9.8), (W, 8.4), (W, Zs)] + [(W, 1.5)]
    k.grid([[(x, 0, z) for x, z in out], [(x, 0, z) for x, z in arch_]], [out, arch_], "plaster"); k.grid([[(-W, 0, 0), (0, 0, 0), (W, 0, 0)], [(-W, 0, 1.5), (0, 0, 1.5), (W, 0, 1.5)]], [[(-W, 0), (0, 0), (W, 0)], [(-W, 1.5), (0, 1.5), (W, 1.5)]], "plaster"); k.grid([[(x, 0, z) for x, z in arch_], [(x, .5, z) for x, z in arch_]], [[(0, i * .4) for i in range(len(arch_))], [(.5, i * .4) for i in range(len(arch_))]], "plaster"); b(k, 0, .2, 1.38, 3.9, .7, .12, "stone", .02)
    [k.box(((x0 + x1) / 2, -.03, (z0 + z1) / 2), (.16 if abs(x0 - x1) < .01 else math.hypot(x1 - x0, z1 - z0) * 1.06, .14, math.hypot(x1 - x0, z1 - z0) if abs(x0 - x1) < .01 else .16), "case", (0, 0 if abs(x0 - x1) < .01 else -math.atan2(z1 - z0, x1 - x0), 0), .015) for (x0, z0), (x1, z1) in zip(arch_[:-1], arch_[1:])]
    for x in (-RW / 3, RW / 3): b(k, x, .3, 1.5, .07, .1, 5.5 + 1.62, "case", .01)
    [b(k, 0, .3, 1.5 + 1.1 * i, RW * 2, .06, .05, "case", .006) for i in range(1, 6)]; k.tube([(-RW * .5 * math.cos(pi * i / 14), .3, Zs + RW * .5 * math.sin(pi * i / 14)) for i in range(15)], .03, "case", 6); b(k, 0, .3, Zs - .04, RW * 2, .1, .08, "case", .01); A.append(k.done("window", 10, 1)); k = Kit()
    # ---- on the floor ----
    b(k, 0, 0, .70, 1.05, 3.6, .05, "oak", .012); b(k, 0, 0, .60, .86, 3.4, .1, "oak", .008); [k.lathe([(.05, 0), (.055, .06), (.034, .1), (.05, .3), (.036, .5), (.05, .56), (.05, .6)], "oak", (x, y, 0), 16) for x in (-.4, .4) for y in (-1.6, 0, 1.6)]; b(k, 0, 0, .12, .06, 3.2, .05, "oak", .008); A.append(k.done("table", 10, .4)); k = Kit()
    k.lathe([(.085, 0), (.085, .015), (.03, .03), (.012, .05), (.012, .34), (.02, .36)], "brass", seg=24); k.tube([(-.13, 0, .41), (-.13 * .8, 0, .455), (0, 0, .475), (.13 * .8, 0, .455), (.13, 0, .41)], .006, "brass", 6); k.grid([[(x, math.cos(a) * .075, .385 + math.sin(a) * .07) for x in (-.16, 0, .16)][::-1] for a in [pi * i / 8 for i in range(9)]], [[(x, i * .03) for x in (0, .16, .32)] for i in range(9)], "green"); k.box((0, 0, .385), (.27, .05, .03), "bulb", (0, 0, 0), .01); A.append(k.done("lamp", 0)); k = Kit() # an open book and one of its leaves
    def leafpage(s, z0, n=10): return [[(s * .23 * i / n, y, z0 + .028 * math.sin(pi * min(1, i / n * 1.05)) ** .6 * (1 - .35 * i / n)) for i in range(n + 1)][::s] for y in (-.155, .155)]
    for s in (-1, 1): k.grid(leafpage(s, .008), [[(.5 + s * .5 * i / 10, y) for i in range(11)][::s] for y in (0, 1)], "page"); b(k, s * .118, 0, 0, .236, .325, .008, "leather", .002); [k.box((s * .115, y, .012), (.22, .002, .012), "page", (0, 0, 0), 0) for y in (-.153, .153)]
    A.append(k.done("open", 0)); k = Kit(); k.grid([[(.225 * i / 10, y, 0) for i in range(11)] for y in (-.15, .15)], [[(.5 + .5 * i / 10, y) for i in range(11)] for y in (0, 1)], "page"); A.append(k.done("leaf", 0)); k = Kit() # one book standing, 1 x 1 x 1, its back towards -y
    n = 2; sp = [(-.5 + i / n, -.5 - .08 * math.sin(pi * i / n)) for i in range(n + 1)]; k.grid([[(x, y, z) for x, y in sp] for z in (0, 1)], [[(x + .5, z) for x, y in sp] for z in (0, 1)], "book"); k.grid([[(-.5, .5, 1), (.5, .5, 1)], [(-.5, -.5, 1), (.5, -.5, 1)]][::-1], [[(2, 0), (3, 0)], [(2, 1), (3, 1)]], "book"); [k.grid([[(s * .5, y, z) for y in ((-.5, .5) if s > 0 else (.5, -.5))] for z in (0, 1)], [[(4 + y, z) for y in (0, 1)] for z in (0, 1)], "book") for s in (-1, 1)]; A.append(k.done("volume", 0)); k = Kit() # a ladder leaning on its rail, feet at y = -.75
    for x in (-.22, .22): rod(k, (x, -.75, .05), (x, 0, 2.62), .022, "oak", 7); k.lathe([(0, -.012), (.045, -.012), (.045, .012), (0, .012)], "iron", (x, -.75, .045), 14, (0, pi / 2, 0))
    [k.box((0, -.75 + .75 * t, .05 + 2.57 * t), (.44, .085, .022), "oak", (0, 0, 0), .005) for t in [(i + 1) / 10 for i in range(9)]]; A.append(k.done("ladder", 0)); k = Kit() # a crate of books just come in
    for y in (-.21, .21): [b(k, 0, y, .03 + .125 * i, .66, .016, .105, "crate", 0) for i in range(3)]
    for x in (-.33, .33): [b(k, x, 0, .03 + .125 * i, .016, .42, .105, "crate", 0) for i in range(3)]; b(k, x * .94, -.19, 0, .035, .035, .4, "crate", 0); b(k, x * .94, .19, 0, .035, .035, .4, "crate", 0)
    b(k, 0, 0, .02, .64, .4, .02, "crate", 0); R = random.Random(7); x = -.29
    while x < .25: w = R.uniform(.026, .05); h = R.uniform(.24, .33); b(k, x + w / 2, R.uniform(-.02, .02), .05, w, R.uniform(.3, .37), h, R.choice(("c1", "c2", "c3")), 0); x += w + .002
    A.append(k.done("crate", 8, .3)); k = Kit(); z = 0
    for i in range(5): h = R.uniform(.028, .05); k.box((R.uniform(-.02, .02), R.uniform(-.02, .02), z + h / 2), (.2 + .02 * (4 - i) * .6, .28 + .015 * (4 - i), h), ("c1", "c3", "c2", "c1", "c3")[i], (0, 0, R.uniform(-.3, .3)), .003); z += h + .001
    A.append(k.done("stack", 0)); k = Kit() # the card cabinet: 8 across, 5 down, openings .235 x .15; drawers are apart
    CW, CH = 2.0, 1.02; b(k, 0, .3, 0, CW + .04, .56, .1, "case", .01); b(k, 0, .3, .98, CW + .1, .66, .04, "case", .012); b(k, 0, .58, .1, CW, .03, .88, "case", .002)
    for i in range(9): b(k, -CW / 2 + CW * i / 8, .3, .1, .022, .56, .88, "case", .003)
    for j in range(6): b(k, 0, .3, .1 + .172 * j, CW, .555, .02, "case", .003)
    A.append(k.done("cabinet", 8, .4)); k = Kit() # one drawer, its front at y = 0, its foot z = 0
    b(k, 0, -.004, 0, .222, .018, .146, "oak", .004); b(k, 0, .25, .004, .21, .5, .008, "oak", .001); [b(k, x, .25, .004, .008, .5, .09, "oak", .001) for x in (-.105, .105)]; b(k, 0, -.016, .082, .09, .006, .036, "brass", .002); b(k, 0, -.0195, .087, .076, .002, .026, "card", 0); k.lathe([(.012, 0), (.012, .006), (.007, .014), (.013, .024), (0, .03)], "brass", (0, -.012, .04), 14, (pi / 2, 0, 0)); [k.box((0, .05 + .025 * i, .062), (.19, .012, .1 + .008 * R.random()), "card", (-.12, 0, 0), 0) for i in range(15)]; [k.box((-.07 + .035 * (i % 5), .06 + .044 * i, .12), (.03, .003, .018), "c1", (-.12, 0, 0), 0) for i in range(8)]; A.append(k.done("drawer", 0)); k = Kit()
    # tools on the cabinet: dividers standing open, a square, a rule, a pair of curves
    for s in (-1, 1): rod(k, (0, 0, .30), (s * .075, 0, .10), .0075, "brass", 8); k.tube([(s * .075, 0, .10), (s * .108, 0, .0)], lambda t: .005 * (1 - .85 * t), "steel", 8)
    k.lathe([(0, -.012), (.02, -.012), (.02, .012), (0, .012)], "brass", (0, 0, .305), 20, (pi / 2, 0, 0)); k.lathe([(.006, .32), (.008, .36), (0, .362)], "steel", seg=10); A.append(k.done("dividers", 0)); k = Kit(); t = .006
    for p, q in (((0, 0), (.36, 0)), ((.36, 0), (0, .24)), ((0, .24), (0, 0))): p, q = Vector((*p, 0)), Vector((*q, 0)); d = q - p; k.box((p + q) / 2 + Vector((0, 0, t)), (d.length + .02, .034, t), "oak", (0, 0, math.atan2(d.y, d.x)), .001)
    A.append(k.done("square", 0)); k = Kit(); b(k, 0, 0, 0, .62, .045, .007, "brass", .001); A.append(k.done("rule", 0)); k = Kit(); [k.tube([(x0, 0, r), (x1, 0, r)], r, "page", 12) for x0, x1, r in ((-.3, .3, .024),)]; k.box((0, 0, .024), (.05, .052, .052), "leather", (0, 0, 0), .012, 2); A.append(k.done("scroll", 0)); k = Kit()
    # ---- the seat by the window ----
    soft(k, 0, 0, .2, .86, .82, .18, "leather"); soft(k, 0, -.05, .36, .58, .66, .15, "leather"); [soft(k, x, 0, .24, .15, .82, .40, "leather") for x in (-.37, .37)]; soft(k, 0, .34, .24, .86, .17, .86, "leather", .06, (-.1, 0, 0)); [soft(k, x, .27, .62, .12, .2, .4, "leather", .045) for x in (-.36, .36)]; [rod(k, (x * .8, y * .8, .22), (x, y, 0), .02, "oak", 8) for x in (-.36, .36) for y in (-.33, .33)]; A.append(k.done("armchair", 12, .5)); k = Kit()
    k.lathe([(0, .52), (.26, .52), (.28, .535), (.28, .55), (.265, .56), (0, .56)], "oak", seg=40); k.lathe([(.17, 0), (.17, .02), (.04, .06), (.03, .3), (.045, .5), (.08, .52)], "oak", seg=24); A.append(k.done("side", 0)); k = Kit()
    k.lathe([(.15, 0), (.15, .02), (.02, .035), (.012, .05), (.012, 1.42)], "brass", seg=28); k.lathe([(.24, 1.30), (.13, 1.58), (.125, 1.58), (.235, 1.30)], "cloth", seg=36); k.lathe([(0, 1.36), (.035, 1.39), (.04, 1.43), (.02, 1.48), (0, 1.48)], "bulb", seg=14); A.append(k.done("standard", 0)); k = Kit() # a rack that shows covers, three high
    for x in (-.8, .8): b(k, x, 0, 0, .05, .34, 1.72, "case", .008)
    for j in range(3): b(k, 0, -.02, .28 + .5 * j, 1.6, .3, .025, "case", .004); b(k, 0, -.16, .305 + .5 * j, 1.6, .014, .035, "case", .003); k.box((0, .1, .53 + .5 * j), (1.6, .012, .46), "back", (-.2, 0, 0), 0)
    b(k, 0, 0, 1.70, 1.7, .4, .04, "case", .01); A.append(k.done("rack", 8, .4)); k = Kit(); b(k, 0, 0, 0, .27, .03, .37, "cover", .004); A.append(k.done("cover", 0)); A.append(chairs()); return A
def chairs(): k = Kit(); chair(k, 0, 0, pi, "oak", "leather"); return k.done("chair", 6, .4)
clear(); A = built()
if STEP == "kit": export(A, "archive.glb")
