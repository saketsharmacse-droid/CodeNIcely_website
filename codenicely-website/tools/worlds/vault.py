"""A bank vault for the Privacy page: the round door on its hinge, the wheel that drives its bolts, the wall it closes, and one
small locked box. The doorway's middle is x = 0, z = 1.6; fronts look along -y; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["steel", "bright", "brass", "iron", "stone", "box", "plate", "lamp", "oak", "floor", "leather", "dark"]
b = slab; R = 1.3
def ring(k, prof, m, y=0, seg=96): k.lathe(prof, m, (0, y, 0), seg, (pi / 2, 0, 0)) # profile (radius, forward), turned to look along -y
def built():
    A = []; k = Kit() # the door, its middle at the origin, back at y = +.42; the collar steps down to the plug
    ring(k, [(1.18, -.40), (1.18, -.24), (1.24, -.23), (1.24, -.10), (1.30, -.09), (1.30, .0), (1.36, .01), (1.36, .10), (1.33, .13), (1.12, .13), (1.10, .10), (.86, .10), (.84, .13), (.62, .13), (.60, .16), (.30, .16), (.28, .20), (0, .20)], "steel"); ring(k, [(0, -.40), (.9, -.40), (.92, -.37), (1.1, -.37), (1.12, -.40), (1.18, -.40)], "steel")
    for i in range(24): a = 2 * pi * i / 24; k.lathe([(0, .13), (.026, .13), (.03, .14), (.026, .155), (0, .158)][::-1][::-1], "bright", (math.cos(a) * 1.225, 0, math.sin(a) * 1.225), 14, (pi / 2, 0, 0))
    for i in range(12): a = 2 * pi * (i + .5) / 12; k.box((math.cos(a) * .73, -.118, math.sin(a) * .73), (.2, .03, .06), "bright", (0, -a, 0), .008); k.lathe([(0, 0), (.032, 0), (.032, .05), (.026, .056), (0, .056)], "brass", (math.cos(a) * .98, -.1, math.sin(a) * .98), 18, (pi / 2, 0, 0)); rod(k, (math.cos(a) * .32, -.17, math.sin(a) * .32), (math.cos(a) * .98, -.135, math.sin(a) * .98), .016, "bright", 10)
    for s in (-1, 1): k.box((1.44, -.02, s * .62), (.42, .26, .34), "steel", (0, 0, 0), .03, 2); k.lathe([(0, -.24), (.085, -.24), (.085, .24), (0, .24)], "bright", (1.62, .02, s * .62), 24)
    A.append(k.done("vdoor", 14, .5)); k = Kit(); k.lathe([(0, 0), (.052, 0), (.052, .24), (.044, .255), (0, .255)], "bright", (0, 0, 0), 26, (0, pi / 2, 0)); A.append(k.done("bolt", 0)); k = Kit() # one bolt, sliding out along +x
    ring(k, [(0, .0), (.075, .0), (.075, .07), (.06, .085), (0, .09)][::-1][::-1], "brass", seg=30)
    P = [(math.cos(2 * pi * i / 60) * .33, -.075, math.sin(2 * pi * i / 60) * .33) for i in range(61)]; k.tube(P, .02, "bright", 12); [rod(k, (math.cos(a) * .06, -.05, math.sin(a) * .06), (math.cos(a) * .45, -.075, math.sin(a) * .45), .014, "bright", 10) for a in [2 * pi * i / 5 + .3 for i in range(5)]]; [k.lathe([(0, -.03), (.022, -.028), (.027, 0), (.022, .028), (0, .03)], "brass", (math.cos(a) * .47, -.075, math.sin(a) * .47), 14) for a in [2 * pi * i / 5 + .3 for i in range(5)]]; A.append(k.done("wheel", 0)); k = Kit()
    # ---- the wall: stone slabs, and a steel throat stepping in ----
    n = 72; W0, W1, H1 = -6, 5, 4.4; a_ = [2 * pi * i / n for i in range(n + 1)]
    def edge(a):
        c, s = math.cos(a), math.sin(a); q = min((2.1 / abs(c)) if abs(c) > 1e-6 else 99, ((2.1 if s > 0 else 1.6) / abs(s)) if abs(s) > 1e-6 else 99); return (c * q, 0, 1.6 + s * q)
    k.grid([[edge(a) for a in a_], [(math.cos(a) * 1.62, 0, 1.6 + math.sin(a) * 1.62) if 1.6 + math.sin(a) * 1.62 > 0 else (math.cos(a) * 1.62, 0, 0) for a in a_]][::-1], [[(edge(a)[0], edge(a)[2]) for a in a_], [(math.cos(a) * 1.62, 1.6 + math.sin(a) * 1.62) for a in a_]][::-1], "stone")
    for x0, x1, z0, z1 in ((W0, -2.1, 0, H1), (2.1, W1, 0, H1), (-2.1, 2.1, 3.7, H1)): k.grid([[(x, 0, z) for x in (x0, (x0 + x1) / 2, x1)] for z in (z0, (z0 + z1) / 2, z1)], [[(x, z) for x in (x0, (x0 + x1) / 2, x1)] for z in (z0, (z0 + z1) / 2, z1)], "stone")
    k.lathe([(1.20, -.50), (1.20, -.26), (1.26, -.25), (1.26, -.12), (1.32, -.11), (1.32, -.01), (1.38, .0), (1.38, .06), (1.42, .09), (1.60, .09), (1.63, .06), (1.63, -.02)], "steel", (0, 0, 1.6), 96, (pi / 2, 0, 0)); [k.lathe([(0, .09), (.03, .09), (.034, .1), (.03, .115), (0, .118)], "bright", (math.cos(a) * 1.51, 0, 1.6 + math.sin(a) * 1.51), 14, (pi / 2, 0, 0)) for a in [2 * pi * i / 28 for i in range(28)]]
    for s in (-1, 1): k.box((1.62, -.1, 1.6 + s * .97), (.26, .3, .2), "steel", (0, 0, 0), .025, 2)
    A.append(k.done("wall", 12, .6)); k = Kit(); w, h = .30, .19 # a locked box, w x h
    k.box((0, 0, 0), (w - .012, .02, h - .012), "box", (0, 0, 0), 0); k.box((0, -.012, .045), (.11, .004, .034), "plate", (0, 0, 0), 0); [k.lathe([(0, 0), (.0165, 0), (.0165, .006), (.013, .009), (0, .009)], "brass", (x, -.01, -.03), 9, (pi / 2, 0, 0)) for x in (-.034, .034)]; [k.box((x, -.0195, -.03), (.003, .002, .013), "dark", (0, 0, 0), 0) for x in (-.034, .034)]; A.append(k.done("locker", 0)); k = Kit()
    b(k, 0, 0, .72, 1.1, .6, .045, "oak", .01); b(k, 0, 0, .64, .96, .5, .08, "oak", .006); [b(k, x, y, 0, .055, .055, .64, "oak", .006) for x in (-.46, .46) for y in (-.21, .21)]; b(k, .1, 0, .765, .28, .56 * .7, .1, "box", .006); b(k, -.32, .05, .765, .2, .28, .02, "leather", .004); A.append(k.done("table", 8, .4)); k = Kit()
    k.lathe([(.0, 0), (.03, 0), (.03, -.02), (.008, -.03), (.008, -.7), (.03, -.72), (.17, -.82), (.175, -.835), (.165, -.835), (.03, -.74)][::-1], "iron", seg=30); k.lathe([(0, -.88), (.035, -.86), (.045, -.82), (.03, -.77), (0, -.76)], "lamp", seg=16); A.append(k.done("hang", 0)); return A
clear(); A = built()
if STEP == "kit": export(A, "vault.glb")
