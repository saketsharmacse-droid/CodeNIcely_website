"""A steel service centre's coil hall, for the Metals distribution page: columns, roof, overhead crane, coils on their cradles, the
quoting desk, the weighing table, the checking arch, the rack of remnants, the loading door. x runs across the hall; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["coil", "tag", "wood", "steel", "hazard", "dark", "chrome", "clad", "sky", "concrete", "paper", "oak", "glass", "lampglow", "beam", "ring", "scan", "paint", "tyre", "head", "tail", "rope", "remnant", "rubber", "screen"]
R = random.Random(6); b = slab
def ibeam(k, p, q, s=.3, m="steel", w=.9):
    p, q = Vector(p), Vector(q); d = q - p; L = d.length; e = d.to_track_quat("Z", "Y").to_euler(); c = (p + q) / 2; r = e.to_matrix()
    k.box(c, (s * .1, s, L), m, tuple(e), 0); [k.box(c + r @ Vector((0, o * s / 2, 0)), (s * w, s * .12, L), m, tuple(e), .004) for o in (-1, 1)]
def reel(name, seg, r=.86, w=1.35, fine=True):
    """A coil with the wraps showing on its faces, straps, a bright band that lights when it is known, and its cradle."""
    k = Kit(); a = .3; q = (0, pi / 2, 0); at = (0, 0, r + .16); n = 9 if fine else 2; P = []
    for s in (-1, 1):
        f = [(a + (r - a) * i / n, s * (w / 2 + (R.uniform(-.012, .012) if 0 < i < n else -.01))) for i in range(n + 1)]; k.lathe(f[::-1] if s > 0 else f, "coil", at, seg, q)
    k.lathe([(r, -w / 2 - .01), (r, w / 2 + .01)], "coil", at, seg, q); k.lathe([(a, w / 2), (a, -w / 2)], "coil", at, seg, q)
    if fine:
        [k.lathe([(r + .004, z - .022), (r + .009, z - .022), (r + .009, z + .022), (r + .004, z + .022)], "dark", at, seg, q) for z in (-.38, .38)]
        for t in (0, pi / 2, pi, -pi / 2): k.tube([(x, math.cos(t + .4) * c, r + .16 + math.sin(t + .4) * c) for x, c in ((-w / 2 - .018, a - .008), (-w / 2 - .018, r + .006), (w / 2 + .018, r + .006), (w / 2 + .018, a - .008), (-w / 2 - .018, a - .008))], .012, "dark", 4)
    for s in (-1, 1): k.lathe([(a + .035, 0), (a + .085, 0), (a + .085, .012), (a + .035, .012), (a + .035, 0)], "tag", (s * (w / 2 + .012) - (.012 if s < 0 else 0), 0, r + .16), seg, q)
    for s in (-1, 1): k.box((0, s * .5, .14), (w * 1.05, .3, .26), "wood", (s * -.5, 0, 0), .02 if fine else 0)
    [b(k, x, 0, 0, .12, 1.5, .07, "wood", 0) for x in (-.45, .45)]; return k.done(name, 6 if fine else 0, .5)
def hall():
    A = []; k = Kit(); ibeam(k, (0, 0, -.1), (0, 0, 8.2), .62, "steel"); ibeam(k, (.42, 0, 8), (.42, 0, 12.2), .4, "steel"); b(k, 0, 0, 0, 1.0, 1.0, .5, "concrete", .04); b(k, 0, 0, .5, .74, .74, 1.1, "hazard", .03); b(k, -.2, 0, 7.7, 1.3, .5, .36, "steel", .02); A.append(k.done("column", 6, .8)); k = Kit()
    for s in (-1, 1): pass
    b(k, -.45, 0, 8.06, .34, 12, .12, "steel", 0); b(k, -.45, 0, 8.18, .08, 12, .7, "steel", 0); b(k, -.45, 0, 8.86, .42, 12, .1, "steel", 0); b(k, -.45, 0, 8.96, .1, 12, .12, "chrome", 0); [b(k, -.45, y, 8.18, .3, .03, .7, "steel", 0) for y in (-4, -2, 0, 2, 4)]; A.append(k.done("runway", 4, .6)); k = Kit(); W = 17.4 # a runway bay; the roof truss, span 34.8
    top = lambda x: 13.6 - abs(x) / W * 1.7
    ibeam(k, (-W, 0, 10.6), (W, 0, 10.6), .2, "steel"); [ibeam(k, (0, 0, 13.6), (s * W, 0, 11.9), .2, "steel") for s in (-1, 1)]; X = [-W + W * i / 6 for i in range(13)]
    for i, x in enumerate(X): rod(k, (x, 0, 10.6), (x, 0, top(x)), .05, "steel", 5); (rod(k, (x, 0, 10.6 if (i % 2) else top(x)), (X[i + 1], 0, top(X[i + 1]) if i % 2 else 10.6), .045, "steel", 5) if i < 12 else None)
    A.append(k.done("truss", 0)); k = Kit(); a = math.atan2(1.7, W)
    for s in (-1, 1):
        for x0, x1, m in ((.4, 4.2, "clad"), (4.2, 7.0, "sky"), (7.0, 11.6, "clad"), (11.6, 14.4, "sky"), (14.4, 18.2, "clad")): c = (x0 + x1) / 2; k.box((s * c, 0, 13.76 - c / W * 1.7), ((x1 - x0) / math.cos(a), 12, .07), m, (0, s * a, 0), 0)
        [b(k, s * x, 0, 13.52 - x / W * 1.7, .1, 12, .2, "steel", 0) for x in (.4, 4.2, 7, 9.3, 11.6, 14.4, 17)]; [k.box((s * x, y, 13.7 - x / W * 1.7), (.06, .06, .1), "steel", (0, 0, 0), 0) for x in (5.6, 13) for y in (-3, 0, 3)]
        b(k, s * 18, 0, 0, .3, 12, 2.4, "concrete", .02); b(k, s * 18, 0, 2.4, .1, 12, 5.8, "clad", 0); b(k, s * 18.02, 0, 8.2, .06, 12, 2.6, "sky", 0); b(k, s * 18, 0, 10.8, .1, 12, 1.4, "clad", 0); [b(k, s * 17.93, y, 8.2, .06, .07, 2.6, "steel", 0) for y in (-4.5, -3, -1.5, 0, 1.5, 3, 4.5)]; b(k, s * 17.93, 0, 9.46, .06, 12, .07, "steel", 0)
    A.append(k.done("bay", 5, 3)); k = Kit(); w = 16.4 # the crane bridge
    for y in (-.95, .95): b(k, 0, y, 9.2, w * 2, .46, 1.0, "hazard", .02); b(k, 0, y, 10.2, w * 2, .1, .08, "chrome", 0)
    [b(k, s * (w + .2), 0, 9.02, .6, 3.6, .5, "hazard", .04) for s in (-1, 1)]; [k.lathe([(0, -.08), (.26, -.08), (.26, .08), (0, .08)], "dark", (s * (w + .24), y, 9.1), 14, (0, pi / 2, 0)) for s in (-1, 1) for y in (-1.4, 1.4)]
    for y in (-1.5,): [rod(k, (x, y, 10.2), (x, y, 11.1), .025, "hazard", 4) for x in [-15 + 2.5 * i for i in range(13)]]; [rod(k, (-15, y, z), (15, y, z), .025, "hazard", 4) for z in (10.65, 11.1)]; b(k, 0, -1.4, 10.16, 31, .7, .05, "dark", 0)
    b(k, 13, -1.7, 6.9, 1.9, 1.7, .12, "hazard", .02); b(k, 13, -1.7, 7.02, 1.8, 1.6, 1.0, "hazard", .03); b(k, 13, -1.7, 8.02, 1.74, 1.54, .95, "glass", .02); b(k, 13, -1.7, 8.97, 1.9, 1.7, .1, "hazard", .02); A.append(k.done("bridge", 5, .8)); k = Kit()
    b(k, 0, 0, 10.26, 2.0, 2.5, .3, "dark", .03); k.lathe([(.4, -.8), (.46, -.8), (.46, -.74), (.36, -.72), (.36, .72), (.46, .74), (.46, .8), (.4, .8)], "steel", (0, 0, 10.9), 20, (0, pi / 2, 0)); b(k, 1.1, 0, 10.56, .5, .8, .8, "hazard", .04); b(k, -.6, .9, 10.56, .8, .5, .6, "chrome", .04); A.append(k.done("hoist", 5, .5)); k = Kit() # hangs from its origin: block, C-hook
    b(k, 0, 0, -.1, .5, .34, .62, "hazard", .05); [k.lathe([(0, -.05), (.24, -.05), (.24, .05), (0, .05)], "dark", (s * .12, 0, .3), 16, (0, pi / 2, 0)) for s in (-1, 1)]; rod(k, (0, 0, -.1), (0, 0, -.5), .06, "dark", 8); k.box((.2, 0, -.62), (2.0, .3, .28), "hazard", (0, 0, 0), .03); k.box((1.06, 0, -1.4), (.28, .3, 1.8), "hazard", (0, 0, 0), .03); k.box((.2, 0, -2.36), (2.0, .3, .26), "hazard", (0, 0, 0), .04); A.append(k.done("hook", 6, .5)); k = Kit(); rod(k, (0, 0, 0), (0, 0, 1), .018, "rope", 6); A.append(k.done("rope", 0)); return A
def work():
    A = []; k = Kit() # the quoting desk: papers, a phone, a lamp, a calculator, a mug
    k.box((0, 0, .75), (1.9, .85, .05), "oak", (0, 0, 0), .012); [k.box((s * .86, 0, .37), (.06, .78, .72), "oak", (0, 0, 0), .008) for s in (-1, 1)]; k.box((.55, .06, .55), (.5, .7, .34), "oak", (0, 0, 0), .01); [k.box((.55, -.3, .47 + .16 * i), (.44, .02, .13), "oak", (0, 0, 0), .006) for i in range(2)]; [k.box((.55, -.32, .47 + .16 * i), (.12, .02, .02), "chrome", (0, 0, 0), .004) for i in range(2)]
    [k.sheet((R.uniform(-.6, .25), R.uniform(-.26, .25), .778 + .002 * i), (.21, .297), "paper", R.uniform(-.7, .7), lambda u, v: .006 * (u - .5) ** 2, (3, 3)) for i in range(15)]; [k.sheet((.62, .1, .78 + .004 * i), (.21, .297), "paper", .1 + R.uniform(-.06, .06), n=(2, 2)) for i in range(12)]
    k.lathe([(0, 0), (.1, 0), (.1, .015), (.02, .025), (.014, .03)], "dark", (-.72, .24, .775), 20); k.tube([(-.72, .24, .8), (-.76, .3, 1.08), (-.5, .12, 1.3)], .011, "dark", 7); k.lathe([(.03, .1), (.05, .08), (.115, -.06), (.108, -.06), (.045, .07)], "dark", (-.46, .09, 1.25), 20, (.35, .3, 0)); k.lathe([(0, 0), (.06, 0), (.05, .03), (0, .05)], "lampglow", (-.46, .07, 1.19), 14, (.35, .3, 0))
    b(k, .26, .26, .775, .2, .24, .05, "dark", .015); k.tube([(.17, .16, .85), (.17, .2, .875), (.17, .32, .875), (.17, .36, .85)], .022, "dark", 8); [k.box((.27 + .035 * (i % 3), .2 + .035 * (i // 3), .83), (.022, .022, .01), "paper", (0, 0, 0), .003) for i in range(12)]; k.lathe([(0, 0), (.04, 0), (.043, .09), (.038, .09), (.036, .012), (0, .012)], "paper", (-.2, .3, .775), 20); k.box((-.02, -.26, .785), (.09, .15, .018), "dark", (0, 0, .2), .004)
    chair(k, .05, .9, pi, "oak"); k.tube([(-.25, -.22, .787), (-.1, -.15, .787)], .004, "hazard", 6); A.append(k.done("desk", 12, .5)); k = Kit(); k.sheet((0, 0, 0), (.21, .297), "paper", 0, lambda u, v: .012 * math.sin(u * 3 + v), (4, 5)); A.append(k.done("sheet", 0)); k = Kit() # boxes of certificates
    for i, (x, y, z, a) in enumerate(((0, 0, 0, .05), (.46, .03, 0, -.08), (.95, -.02, 0, .1), (.2, .02, .3, -.12), (.72, 0, .3, .06), (.5, .02, .6, .2))):
        k.box((x, y, z + .14), (.42, .33, .27), "wood", (0, 0, a), .006); [k.box((x + R.uniform(-.17, .17), y + R.uniform(-.02, .02), z + .3), (.004, .29, .22), "paper", (R.uniform(-.1, .1), R.uniform(-.25, .25), a), 0) for _ in range(9 if i in (1, 2, 5) else 0)]
    A.append(k.done("boxes", 10, .3)); k = Kit(); b(k, 0, 0, 0, 3.6, 3.0, .16, "hazard", .03); b(k, 0, 0, .16, 3.2, 2.6, .05, "steel", .01); [k.lathe([(0, 0), (.09, 0), (.09, .1), (0, .1)], "chrome", (sx * 1.4, sy * 1.1, .2), 12) for sx in (-1, 1) for sy in (-1, 1)]; ibeam(k, (2.4, -.6, 0), (2.4, -.6, 1.5), .16, "dark"); k.box((2.4, -.68, 1.62), (.7, .1, .46), "dark", (-.2, 0, 0), .03); k.box((2.4, -.735, 1.63), (.6, .02, .36), "screen", (-.2, 0, 0), 0); A.append(k.done("scale", 8, .6)); k = Kit()
    n = 60; r = 1.5; k.tube([(0, math.cos(2 * pi * i / n) * r, math.sin(2 * pi * i / n) * r) for i in range(n)], .022, "ring", 8, True); A.append(k.done("ring", 0)); k = Kit() # the checking arch, astride the rails
    for s in (-1, 1): b(k, s * 1.9, 0, 0, .5, .8, 3.7, "dark", .04); b(k, s * 1.64, 0, .2, .03, .34, 3.3, "scan", 0); b(k, s * 1.9, 0, 0, .8, 1.2, .24, "hazard", .03)
    b(k, 0, 0, 3.4, 4.3, .8, .5, "dark", .05); b(k, 0, 0, 3.37, 3.2, .34, .03, "scan", 0); b(k, 0, -.44, 3.52, 1.7, .06, .26, "screen", .01); A.append(k.done("portal", 8, .7)); k = Kit(); b(k, 0, 0, .18, 2.0, 2.2, .3, "hazard", .04); [k.lathe([(0, -.05), (.16, -.05), (.16, .05), (0, .05)], "dark", (sx * .75, sy * .8, .17), 14, (0, pi / 2, 0)) for sx in (-1, 1) for sy in (-1, 1)]; [k.box((0, s * .52, .62), (1.7, .26, .36), "rubber", (s * -.6, 0, 0), .03) for s in (-1, 1)]; A.append(k.done("car", 6, .4)); k = Kit()
    for s in (-1, 1): b(k, s * .75, 0, .0, .07, 12, .05, "chrome", 0); b(k, s * .75, 0, -.005, .2, 12, .015, "dark", 0)
    A.append(k.done("rails", 0)); k = Kit() # remnants: short coils, cut plate, slit strip, all on one rack
    for x in (-3, -1, 1, 3):
        for y in (-.5, .5): ibeam(k, (x, y, 0), (x, y, 3.5), .11, "steel")
    for z in (.3, 1.35, 2.4, 3.42): [b(k, 0, y, z, 6.1, .07, .11, "hazard", 0) for y in (-.5, .5)]; b(k, 0, 0, z + .11, 6.0, 1.06, .03, "steel", 0)
    for z in (.44, 1.49, 2.54):
        x = -2.85
        while x < 2.6:
            c = R.random(); w = .3 + R.random() * .4
            if c < .5: rr = R.uniform(.24, .42); coil(k, (x + w / 2, 0, z + rr), rr, w * .8, "remnant", 0, 22, "dark"); k.lathe([(rr * .55, 0), (rr * .68, 0)], "tag", (x + w / 2 + w * .4 + .006, 0, z + rr), 18, (0, pi / 2, 0)); k.lathe([(rr * .55, 0), (rr * .68, 0)][::-1], "tag", (x + w / 2, -.0, z + rr), 3, (0, pi / 2, 0)); k.box((x + w / 2, -.5, z + .1), (w * .6, .015, .05), "tag", (0, 0, 0), 0)
            else: n = R.randint(3, 8); w += .35; [k.box((x + w / 2, 0, z + .03 + i * .045), (w * R.uniform(.7, .95), R.uniform(.6, .92), .032), "remnant", (0, 0, R.uniform(-.04, .04)), 0) for i in range(n)]; k.box((x + w / 2, -.5, z + .1), (w * .5, .015, .05), "tag", (0, 0, 0), 0)
            x += w + .14
    A.append(k.done("rack", 8, .5)); k = Kit(); w = 6 # the far wall, with the door to the yard open
    for s in (-1, 1): b(k, s * (w / 2 + 7.5), 0, 0, 15, .3, 13.6, "clad", 0); b(k, s * (w / 2 + .2), -.2, 0, .4, .5, 5.7, "hazard", .03)
    b(k, 0, 0, 5.6, w, .3, 8, "clad", 0); b(k, 0, -.3, 5.4, w + .8, .7, .7, "dark", .04); [b(k, x, -.22, 7.4, 3.4, .08, 3.0, "sky", 0) for x in (-12, -7, 0, 7, 12)]; A.append(k.done("endwall", 5, 1.5)); k = Kit(); b(k, 0, 0, 0, 6, 3, .1, "steel", .01); return A
clear(); A = [reel("reel", 40), reel("reel_far", 18, fine=False), *hall(), *work(), lorry("lorry", 9.6, None, "paint")]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "coilhall.glb")
