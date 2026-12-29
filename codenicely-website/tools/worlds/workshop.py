"""The growing workshop for /smb: one room opens into the next, all of them cut open along the front. Rooms are 8 m along x and 6 m deep (y); you look along +y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["plaster", "boards", "brick", "trim", "timber", "iron", "steel", "brass", "paper", "card", "screen", "bulb", "belt", "cloth", "leaf", "bark", "glazing", "dark", "red", "green", "blue", "tile", "board", "rubber", "enamel", "tape", "paint", "tyre", "chrome", "tail", "head", "glass", "canvas", "earth"]
R = random.Random(5)
def cyl(k, c, r, h, m, rot=(0, 0, 0), seg=18): k.lathe([(0, 0), (r * .94, 0), (r, r * .06), (r, h - r * .06), (r * .94, h), (0, h)], m, c, seg, rot)
def shell(name, win=(), door=True, H=3.6):
    """Floor, ceiling, back wall with windows (x, width, sill, height), and the wall on the left with a way through."""
    k = Kit(); W, D = 8.0, 6.0; T = .28
    def wall(P0, P1, z0, z1, m): # a panel with its face to the left of P0 -> P1
        L = math.hypot(P1[0] - P0[0], P1[1] - P0[1]); n = max(1, round(L / .7)); h = max(1, round((z1 - z0) / .7)); k.grid([[(P0[0] + (P1[0] - P0[0]) * i / n, P0[1] + (P1[1] - P0[1]) * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], [[(L * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], m)
    k.grid([[(x, y, 0) for x in [W * i / 12 for i in range(13)]] for y in [D * j / 9 for j in range(10)]], [[(x, y) for x in [W * i / 12 for i in range(13)]] for y in [D * j / 9 for j in range(10)]], "boards")
    k.grid([[(x, y, H) for x in [W * i / 10 for i in range(11)]] for y in [D * (1 - j / 7) for j in range(8)]], [[(x, y) for x in [W * i / 10 for i in range(11)]] for y in [D * (1 - j / 7) for j in range(8)]], "plaster")
    for i in range(5): k.box((.8 + i * 1.6, D / 2, H - .11), (.16, D, .22), "timber", bev=.012)
    k.box((W / 2, -.0, -.16), (W, .3, .32), "brick", bev=.01); k.box((W / 2, 0, H + .16), (W, .3, .32), "brick", bev=.01) # the cut
    xs = [T] + [v for x, w, z, h in win for v in (x - w / 2, x + w / 2)] + [W]
    for a, b in zip(xs[::2], xs[1::2]): wall((a, D), (b, D), 0, H, "plaster")
    for x, w, z, h in win:
        wall((x - w / 2, D), (x + w / 2, D), 0, z, "plaster"); wall((x - w / 2, D), (x + w / 2, D), z + h, H, "plaster"); k.box((x, D + .2, z + h / 2), (w, .02, h), "glazing", bev=0)
        for s in (-1, 1): k.box((x + s * (w / 2 - .0), D + .08, z + h / 2), (.09, .24, h + .1), "trim", bev=.01)
        for q in (0, 1): k.box((x, D + .04 - (.05 if q == 0 else 0), z + h * q), (w + .16, .34 if q == 0 else .24, .08), "trim", bev=.012)
        n = max(2, round(w / .55)); [k.box((x - w / 2 + w * i / n, D + .16, z + h / 2), (.035, .05, h), "trim", bev=0) for i in range(1, n)]; r = max(2, round(h / .55)); [k.box((x, D + .16, z + h * i / r), (w, .05, .035), "trim", bev=0) for i in range(1, r)]
    k.box((W / 2, D - .02, .08), (W, .05, .16), "trim", bev=.01)
    a, b, dh = 1.5, 3.1, 2.45 # the way through
    for y0, y1, z0, z1 in ((0, a, 0, H), (b, D, 0, H), (a, b, dh, H)) if door else ((0, D, 0, H),): wall((T, y1), (T, y0), z0, z1, "plaster"); wall((0, y0), (0, y1), z0, z1, "plaster")
    if door:
        for y in (a, b): k.box((T / 2, y, dh / 2), (T + .1, .1, dh), "timber", bev=.012)
        k.box((T / 2, (a + b) / 2, dh), (T + .1, b - a + .1, .1), "timber", bev=.012)
    k.box((T / 2, 0, H / 2), (T, .3, H), "brick", bev=.01); return k.done(name, 18, 1.4)
def lamp(name="pendant"):
    k = Kit(); k.tube([(0, 0, 0), (0, 0, -.95)], .008, "dark", 5); k.lathe([(.02, -.9), (.05, -.93), (.06, -1.0), (.26, -1.14), (.27, -1.16), (.25, -1.145), (.05, -1.02)], "enamel", (0, 0, 0), 24); k.lathe([(0, -1.03), (.05, -1.07), (.05, -1.13), (0, -1.17)], "bulb", (0, 0, 0), 12); return k.done(name, 8, .2)
def papers(k, x, y, z, n, w=.21, d=.297, mess=.2):
    for i in range(n): k.box((x + (R.random() - .5) * .03 * mess * 5, y + (R.random() - .5) * .03 * mess * 5, z + .004 + i * .008), (w, d, .007), "paper", (0, 0, (R.random() - .5) * mess), bev=0)
def office():
    """Where it begins: one desk, and everything on paper."""
    k = Kit(); X, Y = 4.6, 3.4; k.box((X, Y, .74), (2.1, .95, .05), "timber", bev=.012, seg=2); [k.box((X + s * .82, Y, .36), (.44, .86, .72), "timber", bev=.012) for s in (-1, 1)]
    for s in (-1, 1): [k.box((X + s * .82, Y - .44, .16 + i * .22), (.38, .02, .19), "timber", bev=.008) or k.tube([(X + s * .82 - .06, Y - .455, .17 + i * .22), (X + s * .82 + .06, Y - .455, .17 + i * .22)], .008, "brass", 5) for i in range(3)]
    for x, y, n in ((-.85, .15, 34), (-.6, -.18, 22), (-.86, -.24, 14), (.35, .22, 46), (.62, -.05, 18), (.9, .2, 30), (.1, -.28, 3)): papers(k, X + x, Y + y, .765, n)
    k.box((X - .2, Y + .22, .98), (.4, .34, .34), "enamel", bev=.03, seg=2); k.box((X - .2, Y + .04, .99), (.33, .02, .25), "screen", bev=.004); k.box((X - .2, Y + .22, .79), (.22, .2, .05), "enamel", bev=.01); k.box((X - .22, Y - .16, .785), (.42, .15, .03), "enamel", bev=.008)
    k.lathe([(0, 0), (.09, 0), (.09, .02), (.015, .03)], "green", (X + .98, Y - .24, .765), 18); k.tube([(X + .98, Y - .24, .78), (X + 1.02, Y - .2, 1.1), (X + .74, Y - .16, 1.28)], .01, "brass", 6); k.lathe([(.03, .1), (.05, .08), (.11, -.03), (.1, -.03), (.03, .06)], "green", (X + .72, Y - .16, 1.24), 18, (0, .5, 0)); k.lathe([(0, .04), (.035, .01), (0, -.02)], "bulb", (X + .715, Y - .16, 1.23), 10)
    k.lathe([(0, 0), (.035, 0), (.04, .09), (.035, .09), (.032, .01)], "red", (X + .3, Y - .34, .765), 14); k.lathe([(0, .07), (.034, .07)], "dark", (X + .3, Y - .34, .765), 12)
    k.box((X + .56, Y + .3, .8), (.2, .22, .06), "dark", bev=.02, seg=2); k.tube([(X + .46, Y + .3, .86), (X + .56, Y + .3, .9), (X + .66, Y + .3, .86)], .022, "dark", 7); chair(k, X - .1, Y - .95, .25, "timber")
    for i, x in enumerate((6.6, 7.15)): # filing cabinets, a drawer standing open
        k.box((x, 5.6, .68), (.5, .62, 1.36), "steel", bev=.012); [k.box((x, 5.28, .2 + j * .33), (.45, .02, .3), "steel", bev=.01) or k.box((x, 5.262, .26 + j * .33), (.14, .015, .05), "paper", bev=.003) for j in range(4)]
    k.box((6.6, 5.0, 1.19), (.44, .56, .02), "steel", bev=0); k.box((6.6, 4.72, 1.24), (.45, .02, .3), "steel", bev=.01); [k.box((6.6, 4.78 + i * .03, 1.33), (.38, .006, .26 + .03 * R.random()), "paper" if i % 3 else "card", (.1 * (R.random() - .5), 0, 0), bev=0) for i in range(16)]; papers(k, 7.15, 5.6, 1.36, 26); papers(k, 6.62, 5.7, 1.36, 12)
    k.box((4.0, 5.96, 1.85), (2.0, .05, 1.2), "card", bev=.01); k.box((4.0, 5.95, 1.85), (2.1, .03, 1.3), "timber", bev=.012)
    for i in range(30): x = 3.12 + (i % 8) * .25 + .05 * R.random(); z = 1.42 + (i // 8) * .28 + .05 * R.random(); k.box((x, 5.925 - .004 * (i % 3), z), (.16 + .06 * R.random(), .003, .14 + .1 * R.random()), ("paper", "paper", "paper", "tape")[i % 4], (.06, (R.random() - .5) * .3, 0), bev=0); k.lathe([(0, .012), (.01, .008), (.008, 0)], "red", (x, 5.92, z + .07), 6, (pi / 2, 0, 0))
    k.lathe([(.13, 0), (.17, .34), (.165, .34), (.12, .01)], "iron", (6.05, 2.7, 0), 16)
    for i in range(16): p = (6.05 + (R.random() - .5) * (.2 if i < 7 else 1.1), 2.7 + (R.random() - .5) * (.2 if i < 7 else 1.0), .32 if i < 7 else .05); k.lathe([(math.sin(pi * j / 4) * .055 * (1 + .3 * R.random()), -math.cos(pi * j / 4) * .055) for j in range(5)], "paper", p, 6, (R.random() * 3, R.random() * 3, 0), wob=.2)
    k.box((1.1, 5.7, 1.0), (1.3, .34, 2.0), "timber", bev=.01); z = .1 # a case of box files
    for r in range(5):
        x = .52
        while x < 1.62: w = .07 + .02 * R.random(); k.box((x + w / 2, 5.5, .1 + r * .39 + .15), (w * .95, .26, .3), R.choice(["dark", "dark", "blue", "red", "card"]), bev=.004); k.box((x + w / 2, 5.367, .1 + r * .39 + .2), (w * .5, .004, .09), "paper", bev=0); x += w
    return k.done("office", 14, .5)
def stores():
    """Everything counted, in its place, on one screen."""
    k = Kit()
    for b in range(3):
        x0 = 1.0 + b * 2.2
        for x in (x0, x0 + 2.12): [k.box((x, y, 1.45), (.05, .05, 2.9), "iron", bev=0) for y in (5.15, 5.8)]
        for r in range(5):
            z = .18 + r * .62; k.box((x0 + 1.06, 5.48, z), (2.14, .7, .04), "timber", bev=.004); x = x0 + .06
            while x < x0 + 2.0:
                if r in (1, 2): w = .26; [k.box((x + w / 2, 5.4, z + .02 + .11), (w * .95, .5, .22), ("blue", "green", "red")[(b + r) % 3], bev=.012), k.box((x + w / 2, 5.14, z + .1), (w * .6, .01, .08), "paper", bev=0)]
                else: w = .34 + .16 * R.random(); h = .26 + .22 * R.random(); k.box((x + w / 2, 5.45, z + .02 + h / 2), (w * .95, .52, h), "card", bev=.006); k.box((x + w / 2, 5.45, z + .024 + h), (.05, .52, .003), "tape", bev=0); k.box((x + w / 2 + .05, 5.187, z + .02 + h * .5), (.13, .004, .09), "paper", bev=0)
                x += w + .02
    k.box((4.4, 2.9, .48), (2.4, .7, .96), "timber", bev=.012); k.box((4.4, 2.9, .985), (2.6, .86, .05), "timber", bev=.012, seg=2); [k.box((3.5 + i * .6, 2.54, .48), (.52, .02, .8), "timber", bev=.012) for i in range(4)]
    k.box((4.3, 3.0, 1.38), (.92, .035, .56), "dark", bev=.012); k.box((4.3, 2.98, 1.38), (.87, .004, .51), "screen", bev=0); k.box((4.3, 3.05, 1.1), (.07, .03, .2), "steel", bev=.004); k.box((4.3, 3.05, 1.018), (.28, .2, .015), "steel", bev=.006); k.box((4.25, 2.68, 1.02), (.44, .15, .02), "dark", bev=.006)
    k.box((5.2, 2.75, 1.05), (.07, .1, .07), "red", (.3, 0, .4), bev=.015); k.box((5.2, 2.8, 1.03), (.05, .16, .04), "dark", (0, 0, .4), bev=.012); k.box((3.45, 2.9, 1.14), (.4, .3, .26), "card", (0, 0, .2), bev=.006); k.box((3.45, 2.9, 1.272), (.4, .05, .003), "tape", (0, 0, .2), bev=0)
    k.box((6.9, 2.4, .2), (.62, .95, .04), "timber", bev=.01); k.tube([(6.62, 2.86, .2), (6.62, 3.0, 1.0), (7.18, 3.0, 1.0), (7.18, 2.86, .2)], .016, "iron", 6); [wheel(k, (6.9 + sx * .24, 2.4 + sy * .36, .09), .09, .04, sx) for sx in (-1, 1) for sy in (-1, 1)]
    for i, (x, y, z, w) in enumerate(((6.8, 2.2, .22, .46), (6.98, 2.62, .22, .4), (6.86, 2.3, .56, .4))): k.box((x, y, z + .16), (w, .38, .32), "card", (0, 0, .1 * i), bev=.006); k.box((x, y, z + .322), (.05, .38, .003), "tape", (0, 0, .1 * i), bev=0)
    return k.done("stores", 12, .5)
def machines():
    """One shaft under the ceiling drives everything on the floor."""
    A = []; k = Kit()
    for x in (1.2, 4.0, 6.9): k.box((x, 3.6, 3.36), (.12, .3, .5), "iron", bev=.012); k.lathe([(.09, -.06), (.09, .06), (0, .06)], "brass", (x, 3.6, 3.08), 14, (0, pi / 2, 0))
    def bench(x, w): k.box((x, 3.7, .82), (w, .8, .08), "timber", bev=.012); [k.box((x + s * (w / 2 - .1), 3.7 + t * .3, .39), (.1, .1, .78), "iron", bev=.01) for s in (-1, 1) for t in (-1, 1)]
    bench(1.9, 1.9); k.box((1.9, 3.7, .96), (1.6, .2, .16), "green", bev=.02); k.box((1.3, 3.7, 1.16), (.34, .3, .34), "green", bev=.04, seg=2); cyl(k, (1.47, 3.7, 1.18), .1, .1, "steel", (0, pi / 2, 0)); k.box((2.5, 3.7, 1.12), (.22, .2, .26), "green", bev=.03, seg=2); k.tube([(2.35, 3.7, 1.18), (2.62, 3.7, 1.18)], .03, "steel", 8); k.box((1.95, 3.62, 1.1), (.24, .3, .1), "steel", bev=.01); k.tube([(1.57, 3.7, 1.18), (2.35, 3.7, 1.18)], .028, "brass", 10); k.lathe([(.08, 0), (.09, .01), (.08, .02)], "steel", (1.95, 3.42, 1.1), 16, (pi / 2, 0, 0))
    k.box((3.75, 3.75, .06), (.6, .75, .12), "green", bev=.02); cyl(k, (3.75, 3.95, .1), .07, 1.9, "steel"); k.box((3.75, 3.72, 1.95), (.3, .7, .34), "green", bev=.05, seg=2); cyl(k, (3.75, 3.5, 1.45), .035, .4, "steel"); cyl(k, (3.75, 3.5, 1.28), .012, .18, "steel", seg=8); k.box((3.75, 3.55, 1.02), (.46, .46, .05), "steel", bev=.01); [k.tube([(3.9, 3.5, 1.9), (3.9 + math.cos(a) * .22, 3.5 + 0, 1.9 + math.sin(a) * .22)], .008, "steel", 5) for a in (.5, 2.6, 4.7)]
    bench(5.6, 1.5); k.box((5.35, 3.7, 1.0), (.3, .26, .28), "green", bev=.04, seg=2); [k.lathe([(0, -.03), (.15, -.03), (.155, -.02), (.155, .02), (.15, .03), (0, .03)], "tile", (5.35 + s * .24, 3.7, 1.02), 22, (0, pi / 2, 0)) for s in (-1, 1)]; k.box((6.05, 3.62, .93), (.3, .24, .14), "blue", bev=.02); k.box((6.05, 3.62, 1.1), (.09, .24, .2), "blue", bev=.02)
    k.box((7.2, 4.0, .72), (.8, .8, .06), "timber", bev=.01); [k.box((7.2 + s * .34, 4.0 + t * .34, .35), (.06, .06, .7), "iron", bev=0) for s in (-1, 1) for t in (-1, 1)]; k.lathe([(0, 0), (.1, .0), (.12, .03), (.1, .06), (.1, .24), (.06, .3), (0, .3)], "dark", (7.35, 4.05, .75), 12); k.box((7.12, 4.05, 1.0), (.42, .12, .1), "dark", bev=.03, seg=2); k.box((6.95, 4.05, .87), (.08, .1, .22), "dark", bev=.02); k.box((7.1, 3.95, .77), (.5, .34, .015), "cloth", bev=0)
    for i in range(16): x = 1.0 + i * .24; h = .12 + .12 * ((i * 7) % 5) / 5; k.tube([(x, 5.93, 1.9), (x, 5.93, 1.9 - h)], .012, "steel", 5); k.box((x, 5.93, 1.9 - h), (.05, .02, .06), "steel", bev=.004)
    k.box((2.8, 5.95, 1.93), (4.2, .04, .1), "timber", bev=.01); A.append(k.done("machines", 12, .5)); k = Kit() # the shaft, turning about x
    k.tube([(-3.8, 0, 0), (3.6, 0, 0)], .032, "steel", 10); [k.lathe([(0, -.05), (r, -.05), (r * 1.03, 0), (r, .05), (0, .05)], "timber", (x, 0, 0), 24, (0, pi / 2, 0)) for x, r in ((-2.75, .2), (-.25, .16), (1.35, .2), (3.15, .15))]; [k.box((x + .055, 0, 0), (.006, r * 1.7, .05), "dark", (a, 0, 0), bev=0) for x, r in ((-2.75, .2), (-.25, .16), (1.35, .2), (3.15, .15)) for a in (0, pi / 2)]
    A.append(k.done("shaft", 6, .2)); k = Kit() # belts down to each machine
    for x, y1, z1, r0, r1 in ((1.25, 3.7, 1.2, .2, .12), (3.75, 3.75, 2.05, .16, .1), (5.35, 3.7, 1.02, .2, .1), (7.15, 4.05, 1.0, .15, .07)):
        a, b = Vector((x, 3.6, 3.08)), Vector((x, y1, z1)); P = [a + Vector((0, -math.cos(t) * r0, math.sin(t) * r0)) for t in [pi * i / 10 for i in range(11)]] + [b + Vector((0, math.cos(t) * r1, -math.sin(t) * r1)) for t in [pi * i / 8 for i in range(9)]]; P.append(P[0]); L = 0; U = []
        for i, p in enumerate(P): L += (p - P[i - 1]).length if i else 0; U.append(L)
        for f in (1, -1): k.grid([[p + Vector((s * f * .035, 0, 0)) for s in (-1, 1)] for p in P], [[(s, u) for s in (0, 1)] for u in U], "belt")
    A.append(k.done("belts")); return A
def packing():
    """A line that runs itself, and a chair with nobody working in it."""
    k = Kit(); y = 4.4
    for s in (-1, 1): k.box((4.1, y + s * .36, .84), (7.0, .05, .12), "steel", bev=.008); [k.box((1.0 + i * 1.55, y + s * .36, .4), (.07, .06, .8), "iron", bev=0) for i in range(5)]
    for i in range(46): cyl(k, (.68 + i * .15, y - .34, .84), .038, .68, "steel", (-pi / 2, 0, 0), 9)
    k.box((2.6, y + .1, 1.7), (.5, 1.1, .3), "blue", bev=.03, seg=2); [k.box((2.6, y + s * .52, 1.2), (.14, .08, 1.0), "blue", bev=.015) for s in (-1, 1)]; k.box((2.6, y - .46, 1.72), (.3, .01, .14), "screen", bev=0); k.box((2.6, y, 1.5), (.24, .3, .14), "dark", bev=.02)
    k.box((5.2, y + .75, 1.1), (.4, .3, 2.2), "red", bev=.03, seg=2); k.box((5.2, y + .3, 1.55), (.12, .8, .12), "red", bev=.02); k.box((5.2, y, 1.42), (.2, .22, .2), "dark", bev=.02); cyl(k, (5.2, y + .3, 1.72), .14, .06, "paper", (0, pi / 2, 0)); k.lathe([(0, .05), (.03, .04), (.035, 0)], "bulb", (5.2, y + .75, 2.2), 10)
    k.box((6.2, 1.9, .42), (.72, .7, .14), "cloth", bev=.05, seg=2); k.box((6.2, 2.24, .78), (.74, .16, .72), "cloth", (.2, 0, 0), bev=.06, seg=2); [k.box((6.2 + s * .38, 1.94, .55), (.1, .66, .1), "timber", bev=.03, seg=2) for s in (-1, 1)]; [k.tube([(6.2 + s * .3, 1.94 + t * .28, .38), (6.2 + s * .34, 1.94 + t * .32, 0)], .02, "timber", 7) for s in (-1, 1) for t in (-1, 1)]
    k.lathe([(0, .5), (.24, .5), (.25, .48), (.24, .46), (.02, .45), (.02, .03), (.15, 0)], "timber", (5.45, 1.8, 0), 22); k.lathe([(0, 0), (.06, 0), (.07, .012), (.07, .016), (0, .01)], "enamel", (5.45, 1.8, .5), 18); k.lathe([(0, 0), (.025, .0), (.042, .06), (.038, .06), (.02, .008)], "enamel", (5.45, 1.8, .512), 16); k.lathe([(0, .05), (.037, .05)], "timber", (5.45, 1.8, .512), 12); k.box((5.6, 1.7, .507), (.14, .2, .014), "blue", (0, 0, .4), bev=.002)
    k.lathe([(0, 0), (.28, 0), (.29, .02), (.29, .05), (.27, .05)], "dark", (6.4, 5.97, 2.55), 30, (pi / 2, 0, 0)); k.lathe([(0, .03), (.262, .03)], "enamel", (6.4, 5.97, 2.55), 30, (pi / 2, 0, 0)); [k.box((6.4 + math.sin(a) * .22, 5.937, 2.55 + math.cos(a) * .22), (.012, .004, .04), "dark", (0, a, 0), bev=0) for a in [pi / 6 * i for i in range(12)]]
    A = [k.done("packing", 12, .5)]; k = Kit(); k.box((0, 0, .15), (.42, .36, .3), "card", bev=.006); k.box((0, 0, .3012), (.055, .36, .003), "tape", bev=0); k.box((.1, -.1815, .16), (.14, .003, .1), "paper", bev=0); k.box((0, -.1815, .27), (.055, .003, .06), "tape", bev=0); A.append(k.done("carton")); return A
def fitted():
    """A bench and a wall made to fit these tools and no others."""
    k = Kit(); k.box((4.3, 5.0, .9), (5.4, .85, .09), "timber", bev=.014, seg=2); k.box((4.3, 5.05, .42), (5.2, .74, .78), "timber", bev=.01)
    x = 1.8
    for i, w in enumerate((.9, .45, .45, 1.1, .6, .6, .9)): n = (2, 4, 4, 1, 3, 3, 2)[i]; [k.box((x + w / 2, 4.665, .06 + .76 * (j + .5) / n), (w - .035, .03, .76 / n - .03), "timber", bev=.008) or k.lathe([(0, .03), (.018, .026), (.022, .012), (.012, 0)], "brass", (x + w / 2, 4.65, .06 + .76 * (j + .5) / n), 10, (pi / 2, 0, 0)) for j in range(n)]; x += w + .03
    k.box((4.3, 5.93, 1.95), (5.2, .06, 1.7), "timber", bev=.01); k.box((4.3, 5.895, 1.95), (5.04, .012, 1.56), "green", bev=0); y = 5.86
    def saw(x, z): hull(k, [[(x + a, y - .01 + q * .004, z + b) for a, b in ((0, .06), (.52, .03), (.52, .09), (0, .2))][::1 if q else -1] for q in (0,)] * 1 + [[(x + a, y - .016, z + b) for a, b in ((0, .06), (.52, .03), (.52, .09), (0, .2))]], "steel"); k.box((x - .06, y - .012, z + .13), (.14, .03, .17), "timber", bev=.02, seg=2)
    saw(2.1, 2.3); saw(2.1, 1.96); saw(2.1, 1.62)
    for i in range(7): X = 3.0 + i * .12; L = .22 + i * .025; k.tube([(X, y - .012, 2.55), (X, y - .012, 2.55 - L)], .011 + .001 * i, "steel", 6); k.lathe([(.018 + .002 * i, -.02), (.026 + .002 * i, 0), (.018 + .002 * i, .02)], "steel", (X, y - .012, 2.55 - L), 10, (pi / 2, 0, 0)); k.lathe([(.016 + .002 * i, -.018), (.024 + .002 * i, 0), (.016, .018)], "steel", (X, y - .012, 2.57), 10, (pi / 2, 0, 0))
    for i in range(6): X = 3.02 + i * .14; k.tube([(X, y - .02, 1.95), (X, y - .02, 1.8)], .016, "timber", 8); k.tube([(X, y - .02, 1.8), (X, y - .02, 1.66)], .007, "steel", 5); k.box((X, y - .02, 1.62), (.014 + .006 * i, .006, .1), "steel", bev=0)
    for i in range(3): X = 4.2 + i * .32; k.tube([(X, y - .02, 1.62), (X, y - .02, 1.98)], .016, "timber", 8); k.box((X, y - .03, 2.02), (.16 + .02 * i, .05, .055 + .01 * i), "dark", bev=.01)
    for i in range(2): X = 4.24 + i * .5; k.lathe([(.11 + .03 * i, -.01), (.14 + .03 * i, -.01), (.14 + .03 * i, .01), (.11 + .03 * i, .01), (.11 + .03 * i, -.01)], "brass", (X, y - .01, 2.42), 26, (pi / 2, 0, 0))
    k.tube([(5.3, y - .02, 1.4), (5.3, y - .02, 2.5)], .012, "steel", 5); k.box((5.55, y - .02, 1.42), (.52, .01, .03), "steel", bev=0); [k.box((5.7 + .16 * i, y - .02, 2.1 + .1 * (i % 2)), (.05, .03, .7), "timber", bev=.008) for i in range(5)]; cyl(k, (6.45, y, 2.3), .1, .05, "tape", (pi / 2, 0, 0)); cyl(k, (6.45, y, 1.8), .13, .05, "red", (pi / 2, 0, 0))
    k.box((2.6, 4.95, 1.0), (.26, .07, .09), "timber", bev=.02); k.box((2.68, 4.95, 1.07), (.04, .05, .08), "timber", bev=.015); k.box((5.6, 4.85, 1.0), (.16, .24, .12), "iron", bev=.02); k.box((5.6, 4.6, 1.0), (.18, .05, .12), "iron", bev=.015); k.tube([(5.6, 4.85, .97), (5.6, 4.46, .97)], .02, "steel", 8); k.tube([(5.46, 4.46, .97), (5.74, 4.46, .97)], .009, "steel", 5)
    for i in range(60): k.tube([(3.6 + R.random() * 1.0, 4.66 + R.random() * .5, .95), (3.6 + R.random() * 1.0, 4.66 + R.random() * .5, .96)], .003, "tape", 3) if i % 6 == 0 else None
    k.box((4.1, 4.85, .97), (.9, .16, .035), "tape", (0, 0, .1), bev=.004); k.lathe([(0, .55), (.17, .55), (.18, .53), (.17, .5), (0, .5)], "timber", (3.4, 3.7, .1), 20); [k.tube([(3.4 + math.cos(a) * .1, 3.7 + math.sin(a) * .1, .62), (3.4 + math.cos(a) * .18, 3.7 + math.sin(a) * .18, 0)], .015, "timber", 6) for a in (0, 2.1, 4.2)]; return k.done("fitted", 14, .45)
def shopfront():
    """The last room meets the street."""
    k = Kit(); k.box((3.2, 3.9, .5), (2.6, .7, 1.0), "green", bev=.015); k.box((3.2, 3.88, 1.03), (2.8, .86, .06), "timber", bev=.014, seg=2); [k.box((2.2 + i * .66, 3.535, .5), (.56, .02, .78), "green", bev=.014) for i in range(4)]
    k.box((3.8, 3.8, 1.24), (.3, .02, .22), "dark", (-.35, 0, 0), bev=.01); k.box((3.8, 3.787, 1.245), (.27, .004, .19), "screen", (-.35, 0, 0), bev=0); k.box((3.8, 3.88, 1.09), (.16, .16, .05), "steel", bev=.01); k.lathe([(0, 0), (.055, 0), (.05, .03), (.02, .05), (0, .055)], "brass", (2.6, 3.7, 1.06), 16)
    k.box((2.9, 3.85, 1.1), (.42, .3, .08), "paper", (0, 0, .1), bev=.008); k.tube([(2.7, 3.85, 1.145), (3.1, 3.88, 1.145)], .006, "red", 4)
    for z in (.9, 1.45, 2.0, 2.55): k.box((3.0, 5.78, z), (4.6, .36, .04), "timber", bev=.006)
    for z in (.92, 1.47, 2.02, 2.57):
        x = .85
        while x < 5.1:
            t = R.random(); w = .12 + .1 * R.random(); h = .2 + .16 * R.random()
            if t < .5: k.box((x + w / 2, 5.76, z + h / 2), (w * .92, .2, h), R.choice(["red", "blue", "green", "card", "enamel", "tape"]), bev=.006)
            else: k.lathe([(0, 0), (w * .4, 0), (w * .46, h * .1), (w * .46, h * .7), (w * .24, h * .86), (w * .24, h), (0, h)], R.choice(["enamel", "brass", "blue", "tape", "green"]), (x + w / 2, 5.76, z), 14)
            x += w + .025
    k.box((6.7, 5.93, 1.25), (1.1, .08, 2.5), "timber", bev=.012); k.box((6.7, 5.88, 1.55), (.82, .03, 1.5), "glazing", bev=0); k.box((6.7, 5.87, .42), (.82, .03, .5), "timber", bev=.012); k.lathe([(.0, .05), (.03, .04), (.03, 0)], "brass", (7.12, 5.87, 1.1), 12, (pi / 2, 0, 0)); k.box((6.2, 4.4, .01), (1.6, 1.2, .015), "cloth", bev=.004)
    k.lathe([(0, 0), (.16, 0), (.2, .3), (.17, .3), (0, .26)], "red", (7.5, 5.2, 0), 18); leafball(k, (7.5, 5.2, .75), .42, 150, .2, "leaf", R, 1.0); return k.done("shopfront", 12, .5)
def upstairs():
    A = []; k = Kit() # two desks facing, used twice
    for i, x in enumerate((2.0, 4.6)):
        k.box((x, 3.6, .73), (1.9, 1.5, .045), "timber", bev=.012, seg=2); [k.tube([(x + s * .86, 3.6 + t * .66, .72), (x + s * .9, 3.6 + t * .7, 0)], .022, "iron", 7) for s in (-1, 1) for t in (-1, 1)]
        for s in (-1, 1): X = x + s * .42; k.box((X, 3.7, 1.12), (.6, .03, .37), "dark", bev=.01); k.box((X, 3.682, 1.12), (.56, .004, .33), "screen", bev=0); k.box((X, 3.73, .85), (.05, .03, .22), "steel", bev=.004); k.box((X, 3.74, .76), (.22, .16, .012), "steel", bev=.004); k.box((X, 3.34, .765), (.38, .13, .018), "enamel", bev=.005); chair(k, X, 2.75, 0, "timber", "cloth")
        k.lathe([(0, 0), (.035, 0), (.04, .09), (.035, .09), (.032, .01)], "blue", (x, 3.15, .755), 14); papers(k, x + .02, 3.5, .755, 3)
    A.append(k.done("desks", 12, .5)); k = Kit(); k.box((4.0, 5.95, 1.85), (3.9, .05, 1.7), "timber", bev=.012); k.box((4.0, 5.92, 1.85), (3.74, .01, 1.54), "board", bev=0); k.box((4.0, 5.88, .98), (3.7, .1, .03), "timber", bev=.006)
    k.lathe([(0, .74), (.72, .74), (.74, .72), (.72, .7), (.06, .69), (.05, .05), (.3, 0)], "timber", (4.3, 3.2, 0), 36); [chair(k, 4.3 + math.cos(a) * 1.05, 3.2 + math.sin(a) * 1.05, a + pi / 2, "timber", "cloth") for a in (.4, 1.9, 3.6, 5.2)]; k.box((4.2, 3.1, .755), (.34, .24, .015), "dark", (0, 0, .3), bev=.005); [k.lathe([(0, 0), (.035, 0), (.04, .09), (.035, .09), (.032, .01)], ("red", "enamel")[i], (4.6 - .7 * i, 3.45, .745), 12) for i in range(2)]
    k.lathe([(0, 0), (.2, 0), (.25, .42), (.21, .42), (0, .36)], "enamel", (7.1, 5.3, 0), 20); k.tube([(7.1, 5.3, .3), (7.12, 5.3, .9), (7.05, 5.28, 1.3)], .025, "bark", 6); leafball(k, (7.08, 5.28, 1.55), .55, 200, .3, "leaf", R, 1.1); A.append(k.done("meeting", 12, .5)); return A
def van():
    k = Kit(); body(k, [(-2.3, .92, .9, .45, 2.1), (-2.2, .98, .94, .36, 2.2), (.6, .98, .94, .34, 2.2), (.75, .97, .9, .34, 2.1), (1.3, .95, .88, .34, 1.2), (2.05, .9, .8, .38, 1.02), (2.2, .78, .7, .46, .9)], "paint", .14); k.box((0, 1.12, 1.55), (1.56, .04, .72), "glass", (-.72, 0, 0), bev=.02)
    for s in (-1, 1):
        for y in (-1.45, 1.4): arch(k, s * .97, y, .4); wheel(k, (s * .88, y, .34), .34, .22, s)
        k.box((s * .985, .62, 1.6), (.02, .8, .56), "glass", bev=.02); k.box((s * .985, -1.0, 1.35), (.02, 1.9, .7), "green", bev=.01); k.box((s * .66, 2.17, .8), (.26, .06, .12), "head", bev=.02); k.box((s * .86, -2.3, 1.0), (.1, .04, .34), "tail", bev=.01)
    return k.done("van", 16, .5)
def outside():
    """Brick ends, a roof, and the front step of the street door."""
    k = Kit(); hull(k, [[(x, y, z) for x, z in ((-.1, 0), (8.1, 0), (8.1, .22), (-.1, .22))] for y in (-.35, 6.5)], "trim")
    for y0, y1, z0, z1 in ((-.3, 3.1, .22, 1.9), (3.1, 6.5, 1.9, .22)): k.grid([[(x, y0 + (y1 - y0) * j / 4, z0 + (z1 - z0) * j / 4) for x in (-.12, 4, 8.12)] for j in range(5)], [[(x, y0 + (y1 - y0) * j / 4) for x in (-.12, 4, 8.12)] for j in range(5)], "tile")
    k.grid([[(x, -.28, z) for x in (0, 8)] for z in (.2, .3)], [[(x, z) for x in (0, 8)] for z in (.2, .3)], "trim"); A = [k.done("roof")]; k = Kit()
    for s, x in ((-1, 0), (1, .3)): k.grid([[(x, y if s > 0 else 6.2 - y, z) for y in (0, 3.1, 6.2)] for z in (0, 1.8, 3.92)], [[(y, z) for y in (0, 3.1, 6.2)] for z in (0, 1.8, 3.92)], "brick")
    k.grid([[(x, 0, z) for x in (0, .3)] for z in (0, 3.92)], [[(x, z) for x in (0, .3)] for z in (0, 3.92)], "brick"); k.grid([[(x, 6.2, z) for x in (.3, 0)] for z in (0, 3.92)], [[(x, z) for x in (.3, 0)] for z in (0, 3.92)], "brick"); A.append(k.done("gable")); return A
clear(); A = [shell("room_a", ((2.2, 1.0, 1.05, 1.5),), False), shell("room_b"), shell("room_c", ((4.0, 5.6, 2.15, 1.15),)), shell("room_d", ((1.6, 1.5, .95, 1.8), (4.2, 1.5, .95, 1.8))), shell("room_e", ((1.05, .9, 1.1, 1.5), (7.4, .8, 1.1, 1.5))), shell("room_up", ((1.6, 1.5, .95, 1.8), (4.0, 1.5, .95, 1.8), (6.4, 1.5, .95, 1.8))), lamp(), office(), stores(), *machines(), *packing(), fitted(), shopfront(), *upstairs(), van(), *outside(), tree("street_tree", 7.5, 2.4, 900, .42, seed=4, trunk=.16, balls=6), lamppost("post", 5.0, 0, "iron", "bulb")]
if STEP == "kit": export(A, "workshop.glb")
