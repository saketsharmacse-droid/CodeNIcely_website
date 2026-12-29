"""One morning road in India for /ai-development-company-india: a town gate, a market street, a metro line, new towers. Road along +y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["plaster", "trim", "shutter", "dark", "sign", "steel", "tank", "iron", "stone", "cloth_a", "cloth_b", "cloth_c", "brass", "sack", "seed", "paper", "paint", "canvas", "glass", "tyre", "chrome", "tail", "head", "leaf", "bark", "lamp", "tube", "concrete", "coach", "facade", "glazing", "slab", "flag", "marigold", "green", "red", "yellow", "wood", "inside", "screen", "rust", "cross"]

def window(k, x, y, z, w=.95, h=1.5):
    """Shuttered window facing +x: teak or painted leaves standing open, a hood over it."""
    k.box((x - .04, y, z + h / 2), (.1, w, h), "dark", bev=0)
    for s in (-1, 1):
        k.box((x + .05, y + s * (w / 2 + .05), z + h / 2), (.12, .1, h + .1), "trim", bev=.01); a = s * .5; k.box((x + .22, y + s * (w / 2 + .23), z + h / 2), (.04, .46, h - .04), "shutter", (0, 0, -s * 1.0), bev=.008)
        for i in range(7): k.box((x + .24, y + s * (w / 2 + .23), z + .2 + i * (h - .35) / 6), (.05, .36, .05), "shutter", (0, .5, -s * 1.0), bev=0)
    for i in range(4): k.box((x + .01, y - w / 2 + w * (i + .5) / 4, z + h / 2), (.02, .02, h), "iron", bev=0)
    k.box((x + .05, y, z - .05), (.2, w + .3, .09), "trim", bev=.015); k.box((x + .3, y, z + h + .16), (.68, w + .7, .07), "trim", (0, .16, 0), bev=.015)
def shop(name, w, storeys, seed, balcony=True):
    """A shop with rooms above it, facing +x. The shop is a real room, three and a half metres deep."""
    rnd = random.Random(seed); k = Kit(); D = 8.0; W = w / 2; g = 3.35; H = g + .75 + storeys * 3.1
    k.box((-D / 2, 0, .22), (D, w, .44), "stone", bev=.02); k.box((.35, 0, .11), (.7, w * .7, .22), "stone", bev=.02)
    for s in (-1, 1): k.box((-.22, s * (W - .22), .44 + g / 2), (.44, .44, g), "plaster", bev=.02); k.box((-.1, s * (W - .22), .75), (.3, .5, .6), "trim", bev=.02)
    I = [((-.4, -W + .1), (-3.6, -W + .1)), ((-3.6, -W + .1), (-3.6, W - .1)), ((-3.6, W - .1), (-.4, W - .1))]
    for a, b in I[::-1]: # inside walls, facing in
        n = 5; k.grid([[(b[0] + (a[0] - b[0]) * i / n, b[1] + (a[1] - b[1]) * i / n, .44 + g * j / 4) for i in range(n + 1)] for j in range(5)], [[(i / n * 3.4, g * j / 4) for i in range(n + 1)] for j in range(5)], "inside")
    k.box((-2, 0, .44 + g + .02), (3.6, w - .1, .06), "inside", bev=0); k.box((-1.6, 0, g + .3), (.06, 1.25, .06), "tube", bev=.02, seg=2)
    k.tube([(-.12, -W + .5, g + .22), (-.12, W - .5, g + .22)], .19, "steel", 10); k.box((.02, 0, g + .52), (.14, w - .3, .78), "sign", bev=.02); k.box((.05, 0, g + .94), (.2, w - .2, .07), "trim", bev=.01)
    wallbox(k, -D, 0, -W, W, .44 + g, H, "plaster"); k.box((.12, 0, g + 1.12), (.4, w + .06, .16), "trim", bev=.03); k.box((.06, 0, H + .02), (.3, w + .06, .18), "trim", bev=.03); k.box((-.12, 0, H + .5), (.22, w, .9), "plaster", bev=.02); k.box((-.12, 0, H + .97), (.32, w + .04, .1), "trim", bev=.02)
    n = 2 if w < 5.2 else 3
    for f in range(storeys):
        z = g + .75 + f * 3.1 + .95
        for i in range(n): window(k, 0, -W + w * (i + .5) / n, z, .9, 1.45)
        if balcony and f == 0:
            z0 = z - .5; k.box((.55, 0, z0), (1.1, w - .7, .12), "trim", bev=.02)
            for i in range(4): k.box((.35, -W + .8 + (w - 1.6) * i / 3, z0 - .22), (.62, .12, .3), "trim", (0, .4, 0), bev=.02)
            for i in range(int((w - .8) / .16)): k.lathe([(.022, 0), (.03, .08), (.016, .2), (.034, .42), (.016, .66), (.024, .82)], "iron", (1.02, -W + .42 + i * .16, z0 + .06), 6)
            k.box((1.02, 0, z0 + .92), (.07, w - .66, .06), "wood", bev=.012)
            for s in (-1, 1): k.box((.55, s * (W - .38), z0 + .92), (1.0, .06, .06), "wood", bev=.012); [k.tube([(.15 + i * .2, s * (W - .38), z0), (.15 + i * .2, s * (W - .38), z0 + .9)], .014, "iron", 4) for i in range(5)]
            for i in range(3): y = -W + .9 + i * (w - 1.8) / 2; k.lathe([(0, 0), (.11, 0), (.15, .22), (.13, .22), (0, .2)], "red", (.8, y, z0 + .06), 12); leafball(k, (.8, y, z0 + .42), .24, 60, .16, "leaf", rnd)
    k.lathe([(0, 1.25), (.3, 1.25), (.32, 1.15), (.6, 1.05), (.66, .9), (.66, .1), (.62, 0)], "tank", (-3.2, W * .3, H + .4), 18); k.box((-3.2, W * .3, H + .2), (1.4, 1.4, .4), "concrete", bev=.02); k.tube([(-1, -W + .3, H), (-1, -W + .3, H + 2.4), (-.4, -W + .3, H + 2.6)], .02, "iron", 5)
    return k.done(name, 12, 1.0)
def awning(name="awning", w=4.6):
    """Striped cloth on two poles; hung at the top of the shop opening."""
    k = Kit(); n = 14; P = [[(.1 + 2.1 * i / 6, -w / 2 + w * j / n, -.02 - .62 * (i / 6) - .1 * math.sin(pi * i / 6) * (1 + .3 * math.cos(j * 2))) for i in range(7)] for j in range(n + 1)]; k.grid(P, [[(p[1] + 9, p[0]) for p in r] for r in P], "canvas")
    F = [[(2.2, -w / 2 + w * j / n, -.64 - z * (.75 + .25 * abs(math.sin(j * pi / 2)))) for z in (0, .26)] for j in range(n + 1)]; k.grid(F, [[(p[1] + 9, p[2]) for p in r] for r in F], "canvas")
    for s in (-1, 1): k.tube([(2.15, s * (w / 2 - .08), -.66), (2.2, s * (w / 2 - .06), -3.7)], .028, "wood", 6)
    k.tube([(2.18, -w / 2, -.66), (2.18, w / 2, -.66)], .022, "wood", 6); return k.done(name, 8, .5)
def gate():
    """The town gate: three storeys of pale stone, one great cusped arch, four domed kiosks. Road passes along y."""
    k = Kit(); W = 9.5; D = 2.4; n = 28
    def cusp(r, t): return r * (1 + .06 * abs(math.sin(t * 4.5)))
    A = [(math.cos(t) * cusp(3.7, t), 4.6 + math.sin(t) * cusp(3.7, t) * (1.0 + .22 * math.sin(t) ** 6)) for t in [pi * i / n for i in range(n + 1)]]
    for s in (-1, 1): # both faces with the arch cut out of them
        P = [[(x, s * D, z), (x, s * D, 11)] for x, z in A]; P = P if s > 0 else P[::-1]; k.grid(P[::-1], [[(p[0], p[2]) for p in r] for r in P[::-1]], "stone")
        for q in (-1, 1): k.grid([[(q * x, s * D, z) for x in ((3.7, 6.6) if q * s < 0 else (6.6, 3.7))] for z in (0, 1.5, 3, 4.6)], [[(q * x, z) for x in ((3.7, 6.6) if q * s < 0 else (6.6, 3.7))] for z in (0, 1.5, 3, 4.6)], "stone"); k.grid([[(q * x, s * D, z) for x in ((3.7, 6.6) if q * s < 0 else (6.6, 3.7))] for z in (4.6, 8, 11)], [[(q * x, z) for x in ((3.7, 6.6) if q * s < 0 else (6.6, 3.7))] for z in (4.6, 8, 11)], "stone")
        k.tube([(x * 1.05, s * (D + .06), 4.6 + (z - 4.6) * 1.05) for x, z in A], .13, "trim", 6); k.box((0, s * (D + .05), 9.7), (12.6, .3, .22), "trim", bev=.04); k.box((0, s * (D + .1), 11.05), (13.6, .7, .3), "trim", bev=.06)
        for i in range(7): k.box(((i - 3) * 1.72, s * (D - .02), 10.35), (.9, .14, .8), "dark", bev=0); k.tube([((i - 3) * 1.72 + math.cos(a) * .48, s * (D + .06), 10.35 + math.sin(a) * .5) for a in [pi * j / 8 for j in range(9)]], .05, "trim", 5)
        for q in (-1, 1): k.lathe([(0, .1), (.5, .08), (.56, 0)], "trim", (q * 4.9, s * (D + .02), 8.4), 20, (-s * pi / 2, 0, 0)); k.box((q * 5.2, s * (D - .05), 5.6), (1.2, .2, 2.4), "dark", bev=0); k.box((q * 5.2, s * (D + .16), 4.3), (1.8, .5, .16), "trim", bev=.03); k.box((q * 5.2, s * (D + .3), 7.0), (1.9, .8, .12), "trim", (s * .2, 0, 0), bev=.03)
    I = [[(x, y, z) for y in (-D, 0, D)] for x, z in [(3.7, 0), (3.7, 2.3)] + A + [(-3.7, 2.3), (-3.7, 0)]]; k.grid(I, [[(p[1], j * .4) for p in r] for j, r in enumerate(I)], "stone")
    for q in (-1, 1):
        k.lathe([(1.9, 0), (1.9, .5), (1.65, .7), (1.6, 11.2), (1.9, 11.4), (1.9, 11.8), (1.6, 11.85)], "stone", (q * 7.6, 0, 0), 8); k.lathe([(1.72, 3.4), (1.85, 3.5), (1.72, 3.6)], "trim", (q * 7.6, 0, 0), 8); k.lathe([(1.7, 7.6), (1.95, 7.7), (1.7, 7.9)], "trim", (q * 7.6, 0, 0), 8)
        k.box((q * 14.5, 0, 2.6), (11, 1.2, 5.2), "stone", bev=.05); [k.box((q * (9.6 + i * 1.1), 0, 5.5), (.66, 1.1, .8), "stone", bev=.08, seg=2) for i in range(10)]
    def chhatri(x, y, z, r):
        for i in range(8): a = pi / 4 * i; k.lathe([(.12, 0), (.08, .1), (.07, 1.5), (.13, 1.62)], "trim", (x + math.cos(a) * r * .8, y + math.sin(a) * r * .8, z), 8)
        k.lathe([(r * 1.25, 1.62), (r * 1.3, 1.7), (r * .95, 1.86), (r * .98, 2.1), (r * 1.0, 2.5), (r * .8, 3.0), (r * .4, 3.36), (r * .12, 3.55), (.05, 3.7), (.09, 3.85), (.02, 4.0), (0, 4.5)], "trim", (x, y, z), 20); k.lathe([(0, .1), (r, .1), (r * 1.05, 0)], "trim", (x, y, z), 16)
    for q in (-1, 1): chhatri(q * 7.6, 0, 11.85, 1.5); chhatri(q * 3.2, 0, 11.2, 1.0)
    chhatri(0, 0, 11.2, 1.7); return k.done("gate", 12, 1.5)
def rickshaw():
    """A three-wheeler, front to +y."""
    k = Kit()
    body(k, [(-1.3, .6, .58, .42, .9), (-1.22, .66, .62, .36, .98), (-.2, .66, .62, .3, .95), (.1, .64, .6, .3, .55), (.75, .5, .46, .32, .62), (1.12, .36, .3, .4, 1.02), (1.3, .2, .16, .5, .9)], "green", .1)
    H = [(-1.24, .9), (-1.28, 1.3), (-1.2, 1.66), (-.9, 1.78), (0, 1.82), (.62, 1.76), (.92, 1.62)]; k.grid([[(x * (1 - .06 * abs(x)), y, z - .1 * abs(x) ** 3) for y, z in H] for x in (-.66, -.4, 0, .4, .66)], [[(i * .3, j * .4) for j in range(7)] for i in range(5)], "yellow")
    for s in (-1, 1):
        P = [[(s * .625, y, z) for y, z in H[:5]], [(s * .66, y, z - .16) if i > 1 else (s * .66, y + .02, z) for i, (y, z) in enumerate(H[:5])]]; k.grid(P if s < 0 else P[::-1], [[(j, i) for j in range(5)] for i in range(2)], "yellow")
        k.tube([(s * .6, -.2, .9), (s * .6, -.22, 1.75)], .025, "dark", 6); k.tube([(s * .4, 1.02, 1.0), (s * .52, .86, 1.62)], .022, "dark", 6); wheel(k, (s * .56, -.86, .2), .2, .12, s); k.box((s * .42, -1.31, .72), (.14, .03, .08), "tail", bev=.01); k.box((s * .7, -.86, .46), (.12, .56, .05), "green", bev=.02); k.box((s * .5, .98, 1.18), (.03, .1, .09), "dark", bev=.01); k.box((s * .66, -.72, 1.32), (.02, .8, .5), "glass", bev=.01)
    k.box((0, .94, 1.34), (.78, .03, .54), "glass", (.28, 0, 0), bev=.02); wheel(k, (.06, 1.02, .2), .2, .12, 1); k.box((0, 1.02, .42), (.22, .5, .06), "green", bev=.03); k.lathe([(0, .05), (.09, .04), (.11, 0)], "head", (0, 1.24, .84), 14, (-pi / 2, 0, 0))
    k.box((0, -.72, .66), (1.1, .5, .14), "dark", bev=.05, seg=2); k.box((0, -1.02, .98), (1.1, .12, .56), "dark", (.16, 0, 0), bev=.05, seg=2); k.box((0, .12, .68), (.5, .4, .12), "dark", bev=.05, seg=2); k.tube([(-.3, .66, 1.06), (0, .6, 1.02), (.3, .66, 1.06)], .018, "dark", 6); k.tube([(0, .6, 1.02), (0, .86, .6)], .02, "dark", 6); return k.done("rickshaw", 18, .4)
def spokes(k, c, r, m="chrome", n=18):
    """A bicycle wheel standing along y."""
    c = Vector(c); k.tube([c + Vector((0, math.cos(a) * r, math.sin(a) * r)) for a in [2 * pi * i / 30 for i in range(30)]], .022, "tyre", 6, True)
    for i in range(n): a = 2 * pi * i / n; k.tube([c + Vector((.025 * (-1) ** i, 0, 0)), c + Vector((0, math.cos(a) * r, math.sin(a) * r))], .0035, m, 3)
    k.lathe([(0, .05), (.03, .05), (.03, -.05), (0, -.05)], m, c, 10, (0, pi / 2, 0))
def carts():
    A = []; k = Kit(); rnd = random.Random(2) # the greengrocer's barrow
    for x in (-.5, .5): [spokes(k, (x, y, .34), .33) for y in (-.72, .72)]
    k.box((0, 0, .72), (1.15, 2.3, .07), "wood", bev=.01); [k.box((s * .57, 0, .82), (.04, 2.3, .16), "wood", bev=.01) for s in (-1, 1)]; [k.box((0, s * 1.14, .82), (1.15, .04, .16), "wood", bev=.01) for s in (-1, 1)]; [k.tube([(0 + x, y, .34), (x, y, .72)], .02, "iron", 5) for x in (-.5, .5) for y in (-.72, .72)]
    for (y, m, r, n, f) in ((-.86, "red", .062, 34, 1), (-.4, "yellow", .056, 36, .9), (.1, "green", .066, 30, 1.2), (.55, "marigold", .06, 34, 1), (.92, "cloth_c", .062, 18, 1.4)):
        for i in range(n): a = i * 2.4; q = math.sqrt(i / n); k.lathe([(math.sin(pi * j / 4) * r, -math.cos(pi * j / 4) * r * f) for j in range(5)], m, (math.cos(a) * q * .44, y + math.sin(a) * q * .2, .8 + (1 - q) * .22 + rnd.random() * .02), 7, (rnd.random(), rnd.random(), 0))
    for x, y in ((-.52, -1.1), (.52, -1.1), (-.52, 1.1), (.52, 1.1)): k.tube([(x, y, .72), (x, y, 2.1)], .022, "wood", 5)
    P = [[(x, y, 2.1 + .22 * (1 - (x / .85) ** 2) - .05 * math.sin((y + 1.4) * 2.2) ** 2) for x in (-.85, -.45, 0, .45, .85)] for y in [-1.4 + i * .28 for i in range(11)]]; k.grid(P, [[(p[1] + 5, p[0]) for p in r] for r in P], "canvas")
    k.box((.61, .1, 1.12), (.02, .34, .44), "paper", (0, -.12, 0), bev=.006); k.box((.625, .1, 1.1), (.006, .27, .27), "screen", (0, -.12, 0), bev=0); A.append(k.done("barrow", 10, .4)); k = Kit() # the tea stall
    k.box((0, 0, .46), (.75, 1.9, .92), "shutter", bev=.02); k.box((0, 0, .95), (.9, 2.05, .05), "steel", bev=.01); [k.box((.385, -.6 + i * .6, .46), (.02, .5, .7), "sign", bev=.006) for i in range(3)]
    k.lathe([(0, 0), (.16, 0), (.17, .1), (.1, .13)], "iron", (0, -.5, .97), 16); k.lathe([(0, 0), (.17, 0), (.21, .08), (.2, .2), (.12, .29), (.08, .3), (.09, .33), (.03, .36), (.03, .39), (0, .4)], "steel", (0, -.5, 1.1), 22); k.tube([(0, -.7, 1.17), (0, -.82, 1.25), (0, -.87, 1.36)], .022, "steel", 7); k.tube([(0, -.36, 1.38), (0, -.4, 1.52), (0, -.5, 1.57), (0, -.6, 1.52), (0, -.64, 1.38)], .012, "wood", 6)
    k.lathe([(0, 0), (.15, 0), (.2, .16), (.21, .17), (0, .13)], "brass", (.02, .02, .97), 20)
    for i in range(12): k.lathe([(0, 0), (.028, 0), (.036, .085), (.032, .085), (.026, .01)], "glass", (.18 - .09 * (i % 3), .42 + (i // 3) * .09, .975), 10); k.lathe([(0, .06), (.03, .06)], "cloth_b", (.18 - .09 * (i % 3), .42 + (i // 3) * .09, .975), 10)
    for i in range(3): k.lathe([(0, 0), (.09, 0), (.1, .2), (.08, .24), (.085, .28), (0, .29)], ("glass", "glass", "steel")[i], (-.2, .2 + i * .25, .97), 14); k.lathe([(0, .02), (.085, .02), (.085, .16 - i * .02), (0, .16 - i * .02)], "seed", (-.2, .2 + i * .25, .97), 12)
    for x, y in ((-.42, -1), (.42, -1), (-.42, 1), (.42, 1)): k.tube([(x, y, .95), (x, y, 2.35)], .022, "iron", 5)
    P = [[(x, y, 2.35 + (.42 - x) * .3) for x in (-.7, 0, .95)] for y in [-1.4 + i * .1 for i in range(29)]]; P = [[(x, y, z + .025 * (-1) ** i) for x, y, z in r] for i, r in enumerate(P)]; k.grid(P, [[(p[1], p[0]) for p in r] for r in P], "steel")
    k.lathe([(.0, .1), (.07, .06), (.1, 0), (.09, 0), (.05, .06)], "steel", (.3, 0, 2.1), 14); k.lathe([(0, .0), (.035, .02), (.03, .07)], "lamp", (.3, 0, 2.05), 10); k.tube([(.3, 0, 2.2), (.3, 0, 2.38)], .006, "iron", 4)
    k.box((.95, 0, .42), (.32, 1.7, .06), "wood", bev=.012); [k.box((.95, s * .7, .2), (.28, .06, .4), "wood", bev=.01) for s in (-1, 1)]; A.append(k.done("teastall", 14, .4)); k = Kit() # a bicycle
    spokes(k, (0, -.52, .33), .32); spokes(k, (0, .55, .33), .32); J = {"b": (0, -.02, .3), "s": (0, -.2, .82), "h": (0, .36, .84), "r": (0, -.52, .33), "f": (0, .55, .33)}
    for a, b in ("bs", "bh", "sh", "sr", "br", "hf"): k.tube([J[a], J[b]], .016, "dark", 6)
    k.tube([(0, .36, .84), (0, .33, 1.0)], .014, "chrome", 6); k.tube([(-.27, .16, 1.02), (-.2, .3, 1.04), (0, .33, 1.0), (.2, .3, 1.04), (.27, .16, 1.02)], .012, "chrome", 6); k.box((0, -.24, .92), (.17, .26, .06), "dark", bev=.025, seg=2); k.tube([(0, -.2, .82), (0, -.23, .9)], .012, "chrome", 5); k.box((0, -.6, .74), (.18, .42, .02), "iron", bev=.004); k.lathe([(0, .01), (.09, .01), (.09, -.01), (0, -.01)], "chrome", (.03, -.02, .3), 16, (0, pi / 2, 0)); A.append(k.done("bicycle", 8, .3)); return A
def goods():
    """What fills a shop: 4.4 m along y, against a back wall at x = -1.5, seen from +x, floor at 0."""
    A = []; rnd = random.Random(6)
    def shelf(k, zs, m="wood", d=.36, x=-1.3, w=4.4):
        for z in zs: k.box((x, 0, z - .02), (d, w, .035), m, bev=.004)
        for y in (-w / 2, -w / 6, w / 6, w / 2): k.box((x, y, max(zs) / 2 + .2), (d, .04, max(zs) + .5), m, bev=.004)
    def counter(k, m="wood", top="steel"): k.box((.25, 0, .46), (.55, 3.0, .92), m, bev=.02); k.box((.27, 0, .94), (.66, 3.1, .05), top, bev=.01); [k.box((.535, -1.12 + i * .75, .46), (.02, .62, .72), "trim", bev=.008) for i in range(4)]
    k = Kit(); shelf(k, (.5, .95, 1.4, 1.85, 2.3)); counter(k) # bills and ledgers
    for z in (.5, .95, 1.4, 1.85, 2.3):
        y = -2.1
        while y < 2.05:
            w = .05 + .05 * rnd.random(); h = .28 + .1 * rnd.random(); k.box((-1.28, y + w / 2, z + h / 2), (.27, w * .94, h), rnd.choice(["cloth_a", "cloth_a", "red", "green", "cloth_c", "paper"]), bev=0); y += w + (.0 if rnd.random() < .9 else .16)
    for i in range(3): [k.box((.24, -1.1 + i * .34, .975 + j * .006), (.21, .29, .005), "paper", (0, 0, (rnd.random() - .5) * .16), bev=0) for j in range(12 - i * 3)]
    k.tube([(.3, .15, .96), (.3, .15, 1.24)], .004, "steel", 4); [k.box((.3 + (rnd.random() - .5) * .02, .15, .985 + j * .011), (.11, .19, .002), "paper", (0, 0, rnd.random() * 6), bev=0) for j in range(9)]; k.lathe([(0, 0), (.06, 0), (.05, .015)], "steel", (.3, .15, .965), 14)
    k.box((.2, .75, .99), (.2, .3, .03), "dark", bev=.01); k.box((.12, .75, 1.13), (.02, .34, .24), "dark", (0, -.25, 0), bev=.01); k.box((.133, .75, 1.13), (.004, .31, .2), "screen", (0, -.25, 0), bev=0)
    [k.box((.34 + (i % 4) * .035, .52 + (i // 4) * -.035, 1.006), (.025, .025, .012), "trim", bev=.004) for i in range(16)]; k.box((.39, .46, .985), (.2, .17, .03), "dark", bev=.008); chair(k, -.5, 0, -pi / 2, "wood"); A.append(k.done("goods_ledger", 12, .4)); k = Kit() # steel sections
    def ibeam(x, y, z, L, s=.1): k.box((x, y, z + s), (s * .9, L, s * .12), "rust", bev=0); k.box((x, y, z - s), (s * .9, L, s * .12), "rust", bev=0); k.box((x, y, z), (s * .13, L, s * 2), "rust", bev=0)
    for r in range(4): [ibeam(-1.2 + i * .13, 0 + .06 * rnd.random(), .16 + r * .26, 4.0, .1) for i in range(5 - r)]; k.box((-.95, 0, .29 + r * .26), (.7, .08, .05), "wood", bev=0)
    for y in (-1.9, 1.9): k.box((-1.36, y, 1.3), (.12, .12, 2.6), "iron", bev=.01); [k.box((-1.05, y, z), (.6, .08, .08), "iron", bev=.01) for z in (1.35, 1.75, 2.15)]
    for z in (1.4, 1.8, 2.2):
        for i in range(8): (k.tube([(-1.28 + i * .065, -2.1, z + .04), (-1.28 + i * .065, 2.1, z + .04)], .03, "steel" if z > 2 else "rust", 8) if z != 1.8 else k.box((-1.28 + i * .066, 0, z + .04), (.055, 4.2, .055), "steel", bev=.004))
    k.box((.1, .5, .72), (.8, 1.9, .06), "steel", bev=.01); [k.box((.1 + sx * .33, .5 + sy * .85, .35), (.07, .07, .7), "iron", bev=.01) for sx in (-1, 1) for sy in (-1, 1)]
    for a, b, h in ((-.1, 1.2, .05), (.25, 1.2, .05), (.1, .0, .05)): k.box((a, .5 if h else b, .8), (.06, 1.5, .06), "rust", bev=.004)
    for y in (0, .35, .7, 1.05): k.box((.07, y, .8), (.4, .05, .05), "rust", bev=.003)
    k.lathe([(0, .3), (.09, .3), (.1, .27), (.1, 0)], "yellow", (.15, -.72, 0), 14); k.box((.0, -.9, .35), (.36, .55, .5), "red", bev=.03); k.tube([(.15, -.7, .55), (.4, -.4, .5), (.35, .0, .85), (.2, .3, .9)], .014, "dark", 6); A.append(k.done("goods_steel", 12, .4)); k = Kit() # a chemist
    shelf(k, (.45, .8, 1.15, 1.5, 1.85, 2.2, 2.55), "trim"); k.box((.25, 0, .46), (.5, 3.0, .92), "glass", bev=.02); k.box((.27, 0, .94), (.6, 3.1, .05), "trim", bev=.01)
    for z in (.45, .8, 1.15, 1.5, 1.85, 2.2, 2.55):
        y = -2.12
        while y < 2.05:
            if rnd.random() < .7: w = .07 + .08 * rnd.random(); h = .1 + .17 * rnd.random(); m = rnd.choice(["paper", "paper", "green", "red", "cloth_c", "screen", "yellow"]); [k.box((-1.2, y + w / 2, z + h * (j + .5)), (.2, w * .94, h * .97), m, bev=0) for j in range(1 if h > .15 else 2)]
            else: w = .1; k.lathe([(0, 0), (.04, 0), (.042, .14), (.02, .17), (.02, .2), (0, .2)], rnd.choice(["paper", "cloth_c", "seed"]), (-1.18, y + .05, z), 10)
            y += w + .012
    k.box((.3, -.9, 1.0), (.3, .4, .06), "steel", bev=.01); k.lathe([(0, 0), (.09, 0), (.06, .05), (.1, .1), (.14, .19), (.12, .19), (0, .1)], "trim", (.25, .9, .965), 18); k.tube([(.25, .9, 1.06), (.34, 1.02, 1.24)], .016, "trim", 6); k.box((.24, .1, 1.05), (.3, .42, .16), "paper", (0, 0, .2), bev=.006); k.box((.24, .1, 1.132), (.07, .42, .004), "green", (0, 0, .2), bev=0)
    for d in ((.5, .16), (.16, .5)): k.box((.72, 2.05, 2.5), (.1, d[0], d[1]), "cross", bev=.01)
    A.append(k.done("goods_pharmacy", 12, .4)); k = Kit() # a seed merchant
    for i in range(6):
        x = .35 if i < 3 else -.45; y = -1.5 + (i % 3) * 1.15 + (.5 if i > 2 else 0); h = .55 if i < 3 else .75; k.lathe([(.27, 0), (.35, .1), (.36, h * .6), (.32, h * .9), (.345, h), (.38, h + .02), (.37, h - .05), (.3, h - .03)], "sack", (x, y, 0), 20, wob=.03); k.lathe([(.31, h - .06), (.24, h + .03), (.1, h + .12), (0, h + .15)], ("seed", "yellow", "green", "seed", "cloth_c", "marigold")[i], (x, y, 0), 18)
        k.lathe([(0, 0), (.05, .02), (.06, .06)], "brass", (x + .08, y, h + .1), 10, (0, .5, 0))
    k.box((-1.25, 0, 1.4), (.42, 4.3, 2.4), "wood", bev=.01)
    for r in range(6):
        for c in range(11): y = -1.95 + c * .39; z = .36 + r * .4; k.box((-1.03, y, z), (.03, .35, .35), "shutter" if (r * 3 + c) % 7 else "yellow", bev=.012); k.lathe([(0, .025), (.018, .02), (.02, 0)], "brass", (-1.012, y, z - .06), 8, (0, pi / 2, 0)); k.box((-1.01, y, z + .07), (.006, .17, .09), "paper", bev=0)
    k.box((.3, 1.95, .8), (.3, .06, 1.6), "iron", bev=.01); k.tube([(.3, 1.95, 1.55), (.3, 1.95, 1.7)], .02, "brass", 6); A.append(k.done("goods_seeds", 12, .4)); k = Kit() # cloth
    shelf(k, (.45, .95, 1.45, 1.95, 2.45)); cl = ["cloth_a", "cloth_b", "cloth_c", "red", "green", "yellow", "marigold", "paper"]
    for z in (.45, .95, 1.45, 1.95):
        for i in range(10): [k.box((-1.26, -1.96 + i * .435, z + .035 + j * .065), (.32, .38, .058), rnd.choice(cl), bev=.016) for j in range(3 + int(rnd.random() * 4))]
    k.box((.1, 0, .2), (1.4, 3.6, .3), "trim", bev=.06, seg=2)
    for i in range(6): y = -1.5 + i * .6; P = [[(-.5 + .14 * j, y + (.12 + .1 * j / 8) * (s - 1.5) * .9 + .02 * math.sin(j * 2 + s), .37 + .03 * math.sin(s * 2.2 + j) + .1 * math.exp(-(j - 1) ** 2)) for s in range(4)] for j in range(9)]; k.grid(P, [[(p[1], p[0]) for p in r] for r in P], cl[i])
    A.append(k.done("goods_cloth", 10, .4)); k = Kit() # brass and steel vessels
    shelf(k, (.45, .95, 1.45, 1.95)); 
    for z in (.45, .95, 1.45, 1.95):
        for i in range(11): r = .11 + .06 * rnd.random(); h = r * (1.2 + rnd.random()); k.lathe([(0, 0), (r * .5, 0), (r, h * .35), (r * .92, h * .62), (r * .5, h * .84), (r * .62, h), (r * .55, h)], rnd.choice(["brass", "steel", "steel", "rust"]), (-1.26, -1.98 + i * .395, z), 18)
    for i in range(7): r = .3 - .015 * i; k.lathe([(0, 0), (r * .7, 0), (r, .22), (r * 1.06, .22), (r * .98, .2)], "steel" if i % 2 else "brass", (.2, -1.2, .05 + i * .09), 24)
    for i in range(3): r = .24 - i * .04; k.lathe([(0, 0), (r * .6, 0), (r, r * .8), (r * .9, r * 1.3), (r * .45, r * 1.6), (r * .5, r * 1.8), (r * .62, r * 1.85)], "brass", (.25, -.3 + i * .55, .02), 24)
    A.append(k.done("goods_pots", 12, .4)); return A
def street():
    A = []; k = Kit(); k.lathe([(.16, 0), (.11, 8.4), (0, 8.42)], "concrete", (0, 0, 0), 8); k.box((0, 0, 7.9), (1.7, .1, .12), "iron", bev=.01); k.box((0, 0, 7.2), (1.3, .1, .1), "iron", bev=.01); k.tube([(0, 0, 6.6), (1.4, 0, 7.0), (1.9, 0, 6.95)], .035, "iron", 6); k.box((2.05, 0, 6.9), (.6, .2, .1), "iron", bev=.03); k.box((2.05, 0, 6.845), (.5, .15, .02), "lamp", bev=0)
    for x, z in ((-.75, 8.0), (-.3, 8.0), (.3, 8.0), (.75, 8.0), (-.55, 7.3), (.55, 7.3)): k.lathe([(.03, 0), (.045, .04), (.03, .09), (.04, .12), (0, .16)], "trim", (x, 0, z), 7); k.tube([(x, 24 * i / 12, z + .1 - .75 * (1 - (2 * i / 12 - 1) ** 2)) for i in range(13)], .01, "dark", 3)
    A.append(k.done("wirepole", 8, .5)); k = Kit(); rnd = random.Random(9) # a string of paper flags across fourteen metres
    P = [(-7 + 14 * i / 40, 0, -1.0 * (1 - (2 * i / 40 - 1) ** 2)) for i in range(41)]; k.tube(P, .008, "dark", 3)
    for i in range(1, 40): x, _, z = P[i]; V = [(x - .13, 0, z), (x + .13, 0, z), (x + .02 * rnd.random(), .02, z - .34)]; g = rnd.random(); [k.face([k.b.verts.new(v) for v in (V if q else V[::-1])], [(g, 0), (g, 0), (g, 1)], "flag") for q in (0, 1)]
    A.append(k.done("bunting")); k = Kit() # marigolds on a string, two metres long
    for i in range(34): k.lathe([(0, .02), (.035, .024), (.05, 0), (.035, -.024), (0, -.02)], "marigold", (0, .01 * math.sin(i), -.03 - i * .058), 8, (rnd.random() * .4, rnd.random() * .4, 0))
    A.append(k.done("garland", 6, .08)); k = Kit() # a rope bed and two stools
    for x in (-.42, .42): k.tube([(x, -.95, .42), (x, .95, .42)], .035, "wood", 8); [k.lathe([(.03, 0), (.045, .06), (.03, .12), (.045, .42), (.05, .5), (0, .54)], "wood", (x, y, 0), 10) for y in (-.92, .92)]
    for y in (-.92, .92): k.tube([(-.42, y, .42), (.42, y, .42)], .035, "wood", 8)
    for i in range(24): y = -.88 + i * .0765; k.tube([(-.42, y, .455), (0, y, .425), (.42, y, .455)], .012, "sack", 4)
    for i in range(11): x = -.38 + i * .076; k.tube([(x, -.9, .46), (x, 0, .432), (x, .9, .46)], .012, "sack", 4)
    A.append(k.done("cot", 10, .3)); k = Kit(); t = Kit() # an old spreading tree with a plinth round it
    k.lathe([(2.3, 0), (2.3, .5), (2.4, .52), (2.4, .62), (0, .62)], "trim", (0, 0, 0), 26); R = random.Random(12); k.tube([(0, 0, .4), (.05, .1, 1.3), (-.1, .1, 2.6), (0, .1, 3.6)], lambda q: .85 * (1.35 if q == 0 else 1 - .3 * q), "bark", 14)
    for i in range(9): a = i * .7; k.tube([(math.cos(a) * .7, math.sin(a) * .7, .5), (math.cos(a) * .72, math.sin(a) * .72, 1.8), (math.cos(a) * .5, math.sin(a) * .5, 3.2)], .2, "bark", 6)
    for i in range(12):
        a = i * 2.4; L = 2.4 + R.random() * 2.2; c = Vector((math.cos(a) * L, math.sin(a) * L, 5.2 + R.random() * 2)); k.tube([(0, .1, 3.2 + R.random() * .4), (c.x * .5, c.y * .5, 4.6), c], lambda q: .3 * (1 - .7 * q), "bark", 7); leafball(k, c, 1.75, 230, .42, "leaf", R, .7)
        if i % 2: [k.tube([(c.x * q, c.y * q, 4.7), (c.x * q + .05, c.y * q, 3.4), (c.x * q, c.y * q + .06, 2.2 + R.random())], .022, "bark", 4) for q in (.55, .7, .85)]
    A.append(k.done("oldtree", 10, 1.6)); return A
def metro():
    A = []; k = Kit(); L = 24 # a span along y, rail level 9.6
    k.box((0, 0, 3.9), (2.0, 1.6, 7.8), "concrete", bev=.12, seg=2); hull(k, [[(-1.0, y, 6.4), (1.0, y, 6.4), (3.4, y, 8.0), (3.4, y, 8.4), (-3.4, y, 8.4), (-3.4, y, 8.0)] for y in (-.9, .9)], "concrete")
    hull(k, [[(-2.2, y, 8.4), (2.2, y, 8.4), (4.6, y, 9.3), (4.6, y, 10.5), (4.4, y, 10.5), (4.3, y, 9.6), (-4.3, y, 9.6), (-4.4, y, 10.5), (-4.6, y, 10.5), (-4.6, y, 9.3)] for y in [L * i / 6 for i in range(7)]], "concrete", False)
    for s in (-1, 1): [k.box((s * 2 + q * .72, L / 2, 9.72), (.08, L, .16), "steel", bev=0) for q in (-1, 1)]
    A.append(k.done("viaduct", 10, 1.5)); k = Kit(); S = [[(x, y, z) for x, z in ((-1.4, 10.2), (1.4, 10.2), (1.5, 11.0), (1.45, 12.9), (1.1, 13.35), (-1.1, 13.35), (-1.45, 12.9), (-1.5, 11.0))] for y in (.15, 21.4)]; hull(k, S, "coach")
    for s in (-1, 1): k.box((s * 1.485, 10.8, 12.0), (.05, 20.4, .95), "glazing", bev=.01); k.box((s * 1.515, 10.8, 10.9), (.02, 21, .22), "cloth_c", bev=0); [k.box((s * 1.5, y, 11.75), (.06, 1.5, 2.1), "coach", bev=.02) for y in (3.5, 10.8, 18.1)]; [k.box((s * 1.53, y + q * .37, 12.0), (.03, .6, .9), "glazing", bev=.01) for y in (3.5, 10.8, 18.1) for q in (-1, 1)]
    k.box((0, 21.42, 12.15), (2.3, .06, 1.3), "glazing", bev=.02); k.box((0, .13, 12.15), (2.3, .06, 1.3), "glazing", bev=.02); [k.box((s * .95, 21.44, 10.8), (.4, .06, .16), "head", bev=.01) for s in (-1, 1)]; A.append(k.done("coach", 14, .6)); k = Kit() # a tower floor: a rounded slab with fins
    def ring(w, d, r, z, n=6): return [(x, y, z) for cx, cy, a0 in ((w - r, d - r, 0), (-w + r, d - r, pi / 2), (-w + r, -d + r, pi), (w - r, -d + r, 3 * pi / 2)) for x, y in [(cx + math.cos(a0 + pi / 2 * i / n) * r, cy + math.sin(a0 + pi / 2 * i / n) * r) for i in range(n + 1)]]
    hull(k, [ring(13, 9, 5, z) for z in (.3, 3.8)], "glazing", False); hull(k, [ring(13.7, 9.7, 5.6, z) for z in (-.02, .32)], "slab"); R1 = ring(13.4, 9.4, 5.4, 0, 9); 
    for i in range(0, len(R1)): x, y, _ = R1[i]; k.box((x, y, 2.0), (.12, .12, 3.6), "slab", bev=0)
    for s in (-1, 1): [k.box((x, s * 9.4, 2.0), (.12, .5, 3.6), "slab", bev=0) for x in range(-7, 8, 2)]
    A.append(k.done("floor", 6, 2)); q = lambda a, b, z: [(a, b, z), (-a, b, z), (-a, -b, z), (a, -b, z)]
    for name, a, b, h in (("block_a", 11, 9, 34), ("block_b", 9, 9, 62)): k = Kit(); hull(k, [q(a, b, z) for z in (0, h)], "facade"); k.box((0, 0, h + 1), (a, b, 2), "slab", bev=.1); k.lathe([(1.4, 0), (1.4, 2.4), (0, 2.6)], "tank", (a * .4, b * .3, h), 12); A.append(k.done(name))
    return A
clear(); A = [shop("shop_a", 5.6, 1, 1), shop("shop_b", 5.0, 2, 2, False), shop("shop_c", 6.4, 2, 3), awning(), gate(), rickshaw(), *carts(), *goods(), *street(), *metro(), lorry("truck", 7.6, None, "marigold"), saloon("car"), tree("neem", 8.5, 3.0, 1200, .4, seed=8, trunk=.22, balls=7), palm("palm", 10, 5, 22), lamppost("post", 6.0, 1.2)]
if STEP == "kit": export(A, "bazaar.glb")
