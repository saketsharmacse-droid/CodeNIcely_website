"""The engine upgrade (/scaleups): an open vertical engine in parts that repeat and move,
and one bay of the hall it stands in. Metres; the shaft runs along x, the visitor is at -y."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import kit
from kit import *
MATS[:] = ["enamel", "cream", "steel", "brass", "iron", "oxide", "copper", "plinth", "tile", "wall", "frame", "lamp", "yellow", "tread"]
SH, R, L = 2.0, .33, 1.35 # shaft height, crank throw, rod length: the same three numbers are in engine.ts
X = (0, pi / 2, 0); Y = (pi / 2, 0, 0)
def cyl(k, c, r, h, m, rot=(0, 0, 0), seg=28, b=.006):
    k.lathe([(0, -h / 2), (r - b, -h / 2), (r, -h / 2 + b), (r, h / 2 - b), (r - b, h / 2), (0, h / 2)], m, c, seg, rot)
def bolts(k, c, r, n, m="steel", s=.018, axis=None):
    for i in range(n):
        a = 2 * pi * i / n
        if axis is None: k.lathe([(s, 0), (s, .022), (s * .55, .026), (s * .55, .036), (0, .038)], m, (c[0] + math.cos(a) * r, c[1] + math.sin(a) * r, c[2]), 6)
        else: k.lathe([(s, 0), (s, .022), (0, .026)], m, (c[0], c[1] + math.cos(a) * r, c[2] + math.sin(a) * r), 6, X)

def bed():
    k = Kit(); x0, x1 = -2.55, 5.55; cx = (x0 + x1) / 2
    k.box((cx, 0, .3), (x1 - x0, 2.7, .6), "plinth", bev=.03, seg=2); k.box((cx, 0, .05), (x1 - x0 + .16, 2.86, .1), "plinth", bev=.02, seg=2)
    for i in range(3): k.box((5.55 + .16 + i * .3, 0, .5 - i * .2 - .1), (.32, 1.3, .2), "plinth", bev=.012)
    # bedplate: two long girders, cross ties and a main bearing between every pair of throws
    for y in (-.86, .86): k.box((2.28, y, .98), (6.3, .3, .56), "enamel", bev=.025, seg=2); k.box((2.28, y, .72), (6.4, .46, .06), "enamel", bev=.012); k.box((2.28, y, 1.27), (6.4, .4, .05), "enamel", bev=.012)
    for x in (-.75, .75, 2.25, 3.75, 5.25):
        k.box((x, 0, 1.0), (.24, 1.5, .5), "enamel", bev=.02); k.box((x, 0, 1.52), (.26, .5, .62), "enamel", bev=.03, seg=2)
        cyl(k, (x, 0, SH), .2, .28, "enamel", X); cyl(k, (x, 0, SH), .15, .32, "brass", X); k.box((x, 0, SH + .02), (.2, .56, .07), "enamel", bev=.012)
        for y in (-.23, .23): k.lathe([(.024, 0), (.024, .05), (.014, .055), (.014, .09), (0, .092)], "steel", (x, y, SH + .055), 6)
        k.lathe([(0, 0), (.022, 0), (.022, .05), (.034, .06), (.034, .11), (.01, .13), (0, .13)], "brass", (x, 0, SH + .2), 14)
    k.box((-2.5, 0, 1.3), (.24, .62, 1.4), "enamel", bev=.03, seg=2); cyl(k, (-2.5, 0, SH), .19, .3, "enamel", X)
    for i in range(9):
        for y in (-1.06, 1.06): k.lathe([(.03, 0), (.03, .03), (.016, .035), (.016, .07), (0, .072)], "steel", (-.7 + i * .74, y, .75), 6)
    k.box((2.25, -1.075, .99), (1.1, .012, .2), "brass", bev=.004)
    return k.done("bed", 26, .5)

def unit():
    """One cylinder on its own two frames: the thing that is lowered on."""
    k = Kit()
    for e in (-1, 1): # the frames, each a tapered column with a web and a foot
        for x in (-.3, .3): k.tube([(x, e * .86, 1.3), (x, e * .8, 2.0), (x, e * .64, 3.0), (x, e * .52, 3.86)], lambda t: .085 - .02 * t, "enamel", 14)
        k.box((0, e * .86, 1.32), (.9, .36, .06), "enamel", bev=.012)
        for z, y, w in ((1.95, .81, .07), (2.75, .68, .07), (3.5, .575, .06)): k.box((0, e * y, z), (.56, .05, w), "enamel", bev=.012)
        for x in (-.38, .38): k.lathe([(.03, 0), (.03, .03), (.016, .035), (.016, .07), (0, .072)], "steel", (x, e * .96, 1.35), 6)
        k.box((0, e * .2, 3.1), (.2, .045, 1.55), "steel", bev=.006); k.box((0, e * .36, 3.3), (.07, .3, .06), "enamel", bev=.01); k.box((0, e * .46, 2.62), (.07, .5, .06), "enamel", bev=.01) # crosshead guides
    k.box((0, 0, 3.9), (1.2, 1.36, .12), "enamel", bev=.03, seg=2)
    k.lathe([(.12, -.12), (.12, 0), (.1, 0)], "brass", (0, 0, 3.84), 20) # the gland the rod runs through
    # cylinder: flanges, painted barrel lagged in slats, brass bands, domed head
    k.lathe([(.2, 3.96), (.56, 3.96), (.56, 4.03), (.5, 4.05), (.49, 4.12)], "enamel", (0, 0, 0), 40)
    k.lathe([(.49, 4.12), (.49, 5.0)], "cream", (0, 0, 0), 40)
    for z in (4.2, 4.56, 4.92): k.lathe([(.488, -.022), (.5, -.018), (.5, .018), (.488, .022)], "brass", (0, 0, z), 40)
    k.lathe([(.49, 5.0), (.5, 5.07), (.56, 5.09), (.56, 5.18), (.52, 5.2), (.42, 5.2), (.36, 5.26), (.2, 5.33), (0, 5.35)], "enamel", (0, 0, 0), 40); bolts(k, (0, 0, 5.19), .485, 16, s=.022)
    k.lathe([(0, 0), (.05, 0), (.05, .06), (.03, .08), (.03, .16), (.055, .18), (.055, .2), (0, .22)], "brass", (0, 0, 5.34), 16)
    # valve chest at the back, its rod, and the steam pipe that feeds it
    k.box((0, .62, 4.55), (.5, .34, .86), "enamel", bev=.04, seg=3); k.box((0, .8, 4.55), (.4, .03, .74), "enamel", bev=.01)
    for i in range(4):
        for x in (-.17, .17): k.lathe([(.018, 0), (.018, .02), (0, .024)], "steel", (x, .815, 4.27 + i * .19), 6, (-pi / 2, 0, 0))
    k.tube([(0, .62, 4.95), (0, .62, 5.3), (0, .7, 5.5), (0, .95, 5.58), (0, 1.3, 5.58)], .1, "copper", 16); k.lathe([(.1, -.03), (.16, -.03), (.16, .03), (.1, .03)], "brass", (0, .62, 5.06), 20)
    # drain cocks and an oil line down the front
    k.tube([(.2, -.52, 4.12), (.2, -.62, 4.12), (.2, -.64, 4.0), (.2, -.7, 3.2), (.2, -.84, 2.2), (.2, -.98, 1.4)], .012, "copper", 7); k.box((.2, -.6, 4.12), (.05, .06, .05), "brass", bev=.008); k.tube([(.14, -.63, 4.15), (.26, -.63, 4.15)], .009, "brass", 6)
    k.lathe([(0, 0), (.03, 0), (.03, .03), (.05, .04), (.05, .13), (.02, .16), (0, .16)], "brass", (-.3, -.5, 3.96), 16)
    return k.done("unit", 30, .5)

def moving():
    o = []
    # crosshead and piston rod: origin at the wrist pin
    k = Kit(); k.box((0, 0, 0), (.2, .32, .26), "steel", bev=.02, seg=2)
    for e in (-1, 1): k.box((0, e * .165, 0), (.17, .03, .36), "brass", bev=.006)
    cyl(k, (0, 0, 0), .06, .34, "steel", X, 20); k.lathe([(.075, .12), (.075, .2), (.05, .22), (.05, 1.75)], "steel", (0, 0, 0), 20); o.append(k.done("cross", 20, .2))
    # connecting rod: origin at the wrist pin, the crank end L below
    k = Kit(); k.lathe([(.055, -.12), (.05, -.3), (.062, -.7), (.075, -L + .22)], "steel", (0, 0, 0), 18)
    for e in (-1, 1): k.box((e * .11, 0, -.06), (.05, .16, .26), "steel", bev=.02, seg=2)
    k.box((0, 0, -.19), (.27, .15, .07), "steel", bev=.015); k.box((0, 0, -L + .13), (.17, .34, .12), "steel", bev=.015, seg=2); k.box((0, 0, -L - .13), (.17, .34, .1), "steel", bev=.015, seg=2); k.lathe([(.1, -.085), (.15, -.085), (.15, .085), (.1, .085)], "brass", (0, 0, -L), 24, X)
    for e in (-1, 1): k.lathe([(.022, -.24), (.022, .22), (0, .22)], "steel", (0, e * .14, -L), 8); k.lathe([(.034, 0), (.034, .04), (0, .042)], "steel", (0, e * .14, -L + .19), 6)
    o.append(k.done("rod", 20, .25))
    # one throw of the crank: origin on the shaft, pin up
    k = Kit()
    for e in (-1, 1):
        k.box((e * .15, 0, .1), (.1, .3, .72), "steel", bev=.05, seg=3); k.box((e * .15, 0, -.34), (.1, .56, .3), "steel", bev=.06, seg=3)
    cyl(k, (0, 0, R), .095, .24, "steel", X, 24); 
    for e in (-1, 1): cyl(k, (e * .47, 0, 0), .11, .56, "steel", X, 24)
    o.append(k.done("crank", 20, .25))
    # flywheel: a heavy rim, six curved spokes, a tooth ring to bar it round by
    k = Kit(); k.lathe([(1.42, -.17), (1.7, -.19), (1.72, -.17), (1.72, .17), (1.7, .19), (1.42, .17), (1.4, .1), (1.4, -.1), (1.42, -.17)], "oxide", (0, 0, 0), 96, X); k.lathe([(1.722, -.12), (1.735, -.11), (1.735, .11), (1.722, .12)], "steel", (0, 0, 0), 96, X)
    for s in (-.18, .18): k.lathe([(1.53, -.008), (1.6, -.008), (1.6, .008), (1.53, .008)], "cream", (s, 0, 0), 96, X)
    cyl(k, (0, 0, 0), .32, .46, "oxide", X, 40, .03); cyl(k, (0, 0, 0), .15, 1.6, "steel", X, 28); bolts(k, (.225, 0, 0), .24, 8, axis=1, s=.024)
    for i in range(6):
        a = 2 * pi * i / 6; P = []
        for j in range(9): t = j / 8; q = a + .42 * math.sin(t * pi * .5) ; r = .28 + 1.15 * t; P.append((0, math.cos(q) * r, math.sin(q) * r))
        k.tube(P, lambda t: .1 - .03 * math.sin(t * pi) + .02 * t, "oxide", 12)
    o.append(k.done("wheel", 24, .5))
    # governor: origin at the foot of the spindle; the arms are drawn at a fair lift
    k = Kit(); k.lathe([(.1, 0), (.1, .04), (.05, .07), (.03, .1), (.025, .74), (.045, .76), (.045, .82), (0, .84)], "brass", (0, 0, 0), 20)
    for e in (-1, 1): k.tube([(e * .03, 0, .78), (e * .27, 0, .5)], .012, "steel", 8); k.lathe([(0, -.08), (.045, -.066), (.075, -.03), (.08, 0), (.075, .03), (.045, .066), (0, .08)], "brass", (e * .28, 0, .48), 22); k.tube([(e * .24, 0, .54), (e * .05, 0, .3)], .008, "steel", 6)
    k.lathe([(.05, -.03), (.06, -.02), (.06, .02), (.05, .03), (.03, .03)], "brass", (0, 0, .3), 20); o.append(k.done("governor", 20, .2))
    return o

def extras():
    o = []
    # the gallery that runs along the back of the cylinders, once there are four of them
    k = Kit(); x0, x1, y0, y1, z = -1.1, 5.6, 1.0, 1.9, 3.7
    k.box(((x0 + x1) / 2, (y0 + y1) / 2, z), (x1 - x0, y1 - y0, .05), "tread", bev=.006)
    for y in (y0, y1): k.box(((x0 + x1) / 2, y, z - .06), (x1 - x0, .06, .14), "enamel", bev=.01)
    for i in range(6): x = x0 + .06 + i * (x1 - x0 - .12) / 5; k.tube([(x, y1, z), (x, y1, z + 1.0)], .018, "steel", 8); k.lathe([(0, -.03), (.03, 0), (0, .03)], "brass", (x, y1, z + 1.0), 12)
    for h in (.5, 1.0): k.tube([(x0, y1, z + h), (x1, y1, z + h)], .016, "brass" if h == 1.0 else "steel", 8)
    for x in (x0 + .2, x1 - .2): k.tube([(x, y1 - .05, 0), (x, y1 - .05, z)], .05, "enamel", 12)
    o.append(k.done("gallery", 20, .4))
    # the main that all four draw from
    k = Kit(); k.tube([(-1.0, 1.3, 5.58), (5.6, 1.3, 5.58)], .17, "copper", 24)
    for i in range(5): k.lathe([(.17, -.05), (.25, -.05), (.25, -.01), (.25, .01), (.25, .05), (.17, .05)], "brass", (-.9 + i * 1.6, 1.3, 5.58), 26, X)
    k.lathe([(0, 0), (.17, .02), (.17, .05)], "copper", (-1.02, 1.3, 5.58), 24, X); o.append(k.done("main", 14, .3))
    # hanging lamp, 0 = where the cord meets the roof
    k = Kit(); k.tube([(0, 0, 0), (0, 0, -3.1)], .012, "iron", 6); k.lathe([(.04, -3.0), (.09, -3.05), (.1, -3.2), (.14, -3.26), (.52, -3.52), (.54, -3.56), (.5, -3.55), (.13, -3.3)], "enamel", (0, 0, 0), 36); k.lathe([(0, -3.3), (.12, -3.32), (.15, -3.44), (.1, -3.55), (0, -3.58)], "lamp", (0, 0, 0), 20); o.append(k.done("pendant"))
    # travelling crane: the bridge (0 = its middle), and the hook on its fall
    k = Kit()
    for x in (-.5, .5):
        k.box((x, 0, 0), (.22, 30, .06), "yellow", bev=.01); k.box((x, 0, .7), (.22, 30, .06), "yellow", bev=.01); k.box((x, 0, .35), (.05, 30, .66), "yellow", bev=.004)
        for i in range(20): k.box((x, -14.25 + i * 1.5, .35), (.17, .03, .66), "yellow", bev=.003)
    k.box((0, 3.6, .95), (1.5, 1.4, .44), "iron", bev=.04, seg=2); cyl(k, (0, 3.6, 1.0), .3, 1.0, "yellow", X, 28); o.append(k.done("crane", 16, .5))
    k = Kit(); k.box((0, 0, .3), (.3, .16, .4), "yellow", bev=.04, seg=2); k.tube([(math.sin(t) * .13, 0, -.08 + math.cos(t) * .13) for t in [-.2 + 4.3 * i / 18 for i in range(19)]], lambda t: .034 - .018 * t, "iron", 10)
    for e in (-1, 1): k.tube([(0, 0, -.2), (e * .42, 0, -.82)], .012, "iron", 6)
    for x in (-.09, .09): k.tube([(x, 0, .5), (x, 0, 12)], .012, "iron", 6)
    o.append(k.done("hook")); return o

def bay():
    """Five metres of the hall: white tile below, cream above, one tall window, half a roof truss."""
    k = Kit(); W, H, w, sill, sp = 5.0, 11.0, 1.35, 2.7, 7.4; n = 20
    def quad(x0, x1, z0, z1, m): k.face([k.b.verts.new(p) for p in ((x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1))], [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], m)
    a = W / 2
    for z0, z1, m in ((0, sill - .1, "tile"), (sill - .1, sp, "wall")): 
        for x0, x1 in ((-a, -w), (w, a)): quad(x0, x1, z0, z1, m)
    quad(-w, w, 0, sill, "tile")
    xs = [-w + 2 * w * i / n for i in range(n + 1)]; top = [sp + math.sqrt(max(0, w * w - x * x)) for x in xs]
    k.grid([[(x, 0, t) for x, t in zip(xs, top)], [(x, 0, H) for x in xs]], [[(x, t) for x, t in zip(xs, top)], [(x, H) for x in xs]], "wall"); quad(-a, -w, sp, H, "wall"); quad(w, a, sp, H, "wall")
    c = [(-w, sill), (-w, sp)] + [(-w * math.cos(pi * i / n), sp + w * math.sin(pi * i / n)) for i in range(1, n)] + [(w, sp), (w, sill)]
    k.grid([[(x, .5 * j / 2, z) for x, z in c] for j in range(3)][::-1], [[(i * .3, j * .2) for i in range(len(c))] for j in range(3)][::-1], "wall"); k.box((0, .2, sill - .04), (2 * w + .3, .62, .09), "plinth", bev=.02, seg=2)
    for x in (-w * .5, 0, w * .5): t = sp + math.sqrt(w * w - x * x); k.box((x, .3, (sill + t) / 2), (.045 if x else .07, .07, t - sill), "frame", bev=.004)
    for i in range(9): z = sill + .06 + i * (sp - sill) / 8; k.box((0, .3, z), (2 * w, .05, .035 if i % 4 else .07), "frame", bev=.004)
    k.tube([(x * .985, .3, z) for x, z in c[1:-1]], .035, "frame", 6)
    for x in (-a,): # the pier between two windows, and the rail the crane runs on
        k.box((x, -.12, H / 2), (.62, .26, H), "wall", bev=.02); k.box((x, -.13, 1.3), (.64, .28, 2.6), "tile", bev=.02); k.box((x, -.16, .1), (.72, .36, .2), "plinth", bev=.02); k.box((x, -.3, 8.9), (.3, .6, .4), "enamel", bev=.03); k.box((x, -.16, 8.6), (.7, .34, .1), "plinth", bev=.02)
    k.box((0, -.02, 2.62), (W, .06, .16), "enamel", bev=.01); k.box((0, -.02, .14), (W, .05, .28), "enamel", bev=.01); k.box((0, -.42, 9.16), (W, .22, .1), "enamel", bev=.01); k.box((0, -.42, 9.3), (W, .07, .16), "steel", bev=.01)
    o = k.done("bay", 20, .6)
    k = Kit(); S = 34.0 # a whole truss, wall to wall; 0 = its back end
    def z_(y): return H + 3.2 * (1 - abs(y / (S / 2) - 1))
    for A, B, r in [((0, 0, H), (0, -S / 2, H + 3.2), .09), ((0, -S / 2, H + 3.2), (0, -S, H), .09), ((0, 0, H), (0, -S, H), .06)]: k.tube([A, B], r, "enamel", 6)
    for i in range(1, 12):
        y = S * i / 12; k.tube([(0, -y, H), (0, -y, z_(y))], .035, "enamel", 6)
        if i < 11: q = S * (i + 1) / 12; k.tube([(0, -y, H if i < 6 else z_(y)), (0, -q, z_(q) if i < 6 else H)], .03, "enamel", 6)
    return [o, k.done("truss")]

clear(); A = [bed(), unit(), *moving(), *extras(), *bay()]
if STEP == "kit": export(A, "engine.glb")
