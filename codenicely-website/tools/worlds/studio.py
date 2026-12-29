"""One studio over one day for /what-its-like. The room is 16 x 12 m, 4.3 high, windows along the far side (+y). A model lighthouse is built on the middle table."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["plaster", "floor", "beam", "frame", "timber", "oak", "iron", "steel", "brass", "paper", "note", "ink", "screen", "bulb", "cloth", "wool", "leaf", "bark", "dark", "red", "green", "enamel", "cork", "book", "tower", "band", "rock", "lens", "glassy", "pot", "rug", "face"]
R = random.Random(8); X, Y, H = 8.0, 6.0, 4.3
def panel(k, P0, P1, z0, z1, m):
    L = math.hypot(P1[0] - P0[0], P1[1] - P0[1]); n = max(1, round(L / .7)); h = max(1, round((z1 - z0) / .7)); k.grid([[(P0[0] + (P1[0] - P0[0]) * i / n, P0[1] + (P1[1] - P0[1]) * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], [[(L * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], m)
def room():
    A = []; k = Kit(); n = 20
    k.grid([[(-X + 2 * X * i / n, -Y + 2 * Y * j / 16, 0) for i in range(n + 1)] for j in range(17)], [[(-X + 2 * X * i / n, -Y + 2 * Y * j / 16) for i in range(n + 1)] for j in range(17)], "floor")
    k.grid([[(-X + 2 * X * i / n, Y - 2 * Y * j / 12, H) for i in range(n + 1)] for j in range(13)], [[(-X + 2 * X * i / n, 2 * Y * j / 12) for i in range(n + 1)] for j in range(13)], "plaster")
    for i in range(6): k.box((-6.6 + i * 2.64, 0, H - .16), (.2, 2 * Y, .32), "beam", bev=.015)
    for x in (-3.96, 3.96): k.box((x, -2.4, (H - .3) / 2), (.22, .22, H - .3), "beam", bev=.02); k.tube([(x, -2.4, 3.2), (x + .7, -2.4, H - .34)], .07, "beam", 6)
    panel(k, (-X, -Y), (-X, Y), 0, H, "plaster"); panel(k, (X, Y), (X, -Y), 0, H, "plaster"); panel(k, (X, -Y), (-X, -Y), 0, H, "plaster")
    W = [(-5.3, 4.0), (0, 5.0), (5.3, 4.0)]; e = [-X] + [v for x, w in W for v in (x - w / 2, x + w / 2)] + [X]; z0, z1 = .75, 3.75
    for a, b in zip(e[::2], e[1::2]): panel(k, (a, Y), (b, Y), 0, H, "plaster")
    for x, w in W:
        panel(k, (x - w / 2, Y), (x + w / 2, Y), 0, z0, "plaster"); panel(k, (x - w / 2, Y), (x + w / 2, Y), z1, H, "plaster"); k.box((x, Y - .1, z0 - .03), (w + .2, .5, .07), "timber", bev=.012)
        for s in (-1, 1): k.box((x + s * w / 2, Y + .1, (z0 + z1) / 2), (.1, .3, z1 - z0 + .1), "frame", bev=.012)
        k.box((x, Y + .1, z1), (w + .1, .3, .1), "frame", bev=.012); n = round(w / .85); [k.box((x - w / 2 + w * i / n, Y + .18, (z0 + z1) / 2), (.045, .06, z1 - z0), "frame", bev=0) for i in range(1, n)]; [k.box((x, Y + .18, z0 + (z1 - z0) * i / 4), (w, .06, .045), "frame", bev=0) for i in range(1, 4)]
    for x, y, L, r in ((0, -Y + .03, 2 * X, 0), (-X + .03, 0, 2 * Y, pi / 2), (X - .03, 0, 2 * Y, pi / 2)): k.box((x, y, .09), (L, .05, .18), "frame", (0, 0, r), bev=.01)
    A.append(k.done("room", 18, 1.4)); k = Kit() # +x wall: the board of cards. -x wall: shelves. -y wall: door, coats, coffee
    k.box((X - .06, 0, 2.0), (.07, 5.6, 2.2), "timber", bev=.012); k.box((X - .1, 0, 2.0), (.02, 5.44, 2.04), "cork", bev=0); [k.box((X - .115, -1.36 + i * 1.36, 2.0), (.012, .02, 2.0), "timber", bev=0) for i in range(3)]
    for z in (.4, 1.0, 1.6, 2.2, 2.8, 3.4): k.box((-X + .19, 0, z), (.38, 7.2, .04), "oak", bev=.005)
    for y in (-3.6, -1.8, 0, 1.8, 3.6): k.box((-X + .19, y, 1.72), (.38, .05, 3.44), "oak", bev=.005)
    for z in (.42, 1.02, 1.62, 2.22, 2.82):
        y = -3.5
        while y < 3.45:
            if abs((y + 3.6) % 1.8) < .08: y += .09; continue
            t = R.random()
            if t < .84: w = .025 + .035 * R.random(); h = .24 + .2 * R.random(); k.box((-X + .2, y + w / 2, z + h / 2), (.24, w * .95, h), "book", (.0 if R.random() < .93 else .16, 0, 0), bev=0); y += w
            elif t < .9: r = .07 + .05 * R.random(); k.lathe([(0, 0), (r * .6, 0), (r, r * .9), (r * .8, r * 1.9), (r * .5, r * 2.2), (r * .55, r * 2.4), (r * .4, r * 2.3)], R.choice(["enamel", "pot", "green"]), (-X + .2, y + r + .02, z), 16); y += 2 * r + .08
            else: k.box((-X + .2, y + .17, z + .13), (.28, .32, .26), "cloth" if t < .95 else "timber", bev=.012); y += .37
    k.box((4.6, -Y + .06, 1.1), (1.1, .08, 2.2), "green", bev=.012); k.box((4.6, -Y + .05, 1.12), (1.3, .06, 2.34), "frame", bev=.012); k.box((4.6, -Y + .11, 1.6), (.7, .02, .8), "glassy", bev=.004); k.lathe([(0, .05), (.03, .04), (.03, 0)], "brass", (4.18, -Y + .1, 1.05), 12, (-pi / 2, 0, 0))
    k.box((2.7, -Y + .05, 1.75), (1.5, .05, .12), "oak", bev=.01)
    for i in range(5): x = 2.1 + i * .3; k.tube([(x, -Y + .08, 1.72), (x, -Y + .17, 1.72), (x, -Y + .19, 1.78)], .01, "iron", 5)
    for x, m in ((2.1, "wool"), (2.72, "cloth")): hull(k, [[(x + a * w, -Y + .16 + b * .09, z) for a, b in [(math.cos(t), math.sin(t)) for t in [2 * pi * i / 12 for i in range(12)]]] for w, z in ((.05, 1.72), (.17, 1.6), (.2, 1.3), (.24, .8), (.25, .62))][::-1], m)
    k.box((-1.6, -Y + .36, .46), (3.6, .62, .92), "green", bev=.012); k.box((-1.6, -Y + .37, .945), (3.7, .68, .05), "oak", bev=.012); [k.box((-3.1 + i * .6, -Y + .685, .5), (.55, .02, .74), "green", bev=.012) for i in range(6)]; [k.box((-1.6, -Y + .16, z), (3.4, .28, .035), "oak", bev=.006) for z in (1.6, 2.0)]
    for z in (1.62, 2.02):
        for i in range(15): x = -3.15 + i * .22; r = .045; k.lathe([(0, 0), (r * .7, 0), (r, .09), (r * .9, .09), (r * .6, .01)], R.choice(["enamel", "enamel", "pot", "green", "red"]), (x, -Y + .16, z), 12)
    k.box((-2.5, -Y + .36, 1.18), (.5, .42, .42), "steel", bev=.03, seg=2); k.box((-2.5, -Y + .5, .99), (.42, .3, .04), "dark", bev=.008); k.tube([(-2.62, -Y + .6, 1.15), (-2.62, -Y + .74, 1.12)], .022, "dark", 8); k.lathe([(0, 0), (.09, 0), (.1, .1), (.075, .16), (.05, .17), (.02, .2), (0, .21)], "enamel", (-1.5, -Y + .4, .97), 20); k.lathe([(0, 0), (.14, 0), (.19, .07), (.18, .07), (.12, .015)], "pot", (-.7, -Y + .4, .97), 22); [k.lathe([(math.sin(pi * j / 7) * .042, .042 - math.cos(pi * j / 7) * .042) for j in range(8)], "red" if i % 2 else "green", (-.7 + .06 * math.cos(i * 1.3), -Y + .4 + .06 * math.sin(i * 1.3), 1.0 + .02 * (i % 3)), 10) for i in range(6)]
    A.append(k.done("walls", 12, .5)); return A
def table():
    k = Kit(); k.box((0, 0, .735), (4.4, 1.7, .07), "oak", bev=.014, seg=2); [k.box((x, y, .35), (.11, .11, .7), "oak", bev=.012) for x in (-2.0, 2.0) for y in (-.68, .68)]; k.box((0, .7, .64), (3.9, .05, .12), "oak", bev=.008); k.box((0, -.7, .64), (3.9, .05, .12), "oak", bev=.008)
    for x, y, a in ((-1.5, -1.25, 0), (1.4, -1.3, .15), (-1.35, 1.3, pi), (1.55, 1.25, pi - .2), (-2.75, .1, -pi / 2)): chair(k, x, y, a, "timber", "cloth")
    k.box((-.2, .1, .005), (7.4, 4.6, .012), "rug", bev=.004); A = [k.done("table", 14, .6)]; k = Kit() # the first morning: cups, a notebook, sheets
    def cup(x, y, m="enamel"): k.lathe([(0, 0), (.055, 0), (.075, .012), (.074, .016), (0, .01)], m, (x, y, .77), 18); k.lathe([(0, 0), (.028, 0), (.043, .065), (.039, .065), (.024, .01)], m, (x, y, .782), 16); k.lathe([(0, .055), (.038, .055)], "bark", (x, y, .782), 12); k.tube([(x + .04, y, .84), (x + .068, y, .828), (x + .036, y, .803)], .005, m, 5)
    cup(-1.15, -.42); cup(1.2, -.5, "pot"); cup(-1.05, .5, "green"); k.lathe([(0, 0), (.09, 0), (.1, .1), (.075, .16), (.05, .17), (.02, .2), (0, .21)], "enamel", (1.75, .3, .77), 20); k.tube([(1.84, .3, .85), (1.93, .3, .91), (1.95, .3, .95)], .014, "enamel", 6)
    for x, y, a in ((-1.6, -.42, .15), (1.62, -.44, -.2)): k.box((x, y, .777), (.36, .25, .012), "paper", (0, 0, a), bev=.002); k.box((x, y, .7845), (.004, .25, .002), "ink", (0, 0, a), bev=0); k.tube([(x + .1, y - .04, .79), (x + .2, y + .07, .79)], .004, "red", 5)
    A.append(k.done("morning", 10, .3)); k = Kit() # planning: the big plan and its cards
    k.sheet((0.0, .02, .7715), (1.5, .95), "note", .04, n=(6, 4)); k.sheet((-1.35, .12, .7712), (.62, .44), "note", -.12, n=(3, 3)); k.box((.72, -.42, .775), (.5, .035, .006), "timber", (0, 0, .5), bev=0); [k.tube([(.5 + i * .05, .55, .776), (.56 + i * .05, .7, .776)], .0045, ("red", "green", "ink")[i % 3], 5) for i in range(5)]
    k.lathe([(.05, 0), (.053, 0), (.053, .11), (.05, .11)], "steel", (.9, .52, .77), 16); [k.tube([(.9 + .02 * math.cos(i), .52 + .02 * math.sin(i), .78), (.9 + .06 * math.cos(i), .52 + .06 * math.sin(i), .96)], .0045, ("red", "green", "timber")[i % 3], 5) for i in range(7)]; A.append(k.done("plan", 8, .2)); k = Kit() # building: screens, tools
    for x, a in ((-1.45, .5), (1.5, -.5)): c, s = math.cos(a), math.sin(a); k.box((x, .35, .78), (.36, .25, .016), "steel", (0, 0, a + pi), bev=.004); k.box((x - s * -.13 * -1, .35 - c * -.13 * -1 + .25, .9), (.36, .008, .235), "steel", (-.25, 0, a), bev=.003); k.box((x - s * -.13 * -1, .35 - c * -.13 * -1 + .244, .9), (.34, .004, .215), "screen", (-.25, 0, a), bev=0)
    for i in range(5): k.box((.75 + i * .07, -.35, .78), (.018, .16, .016), "steel", (0, 0, .1 * i), bev=.002); k.box((.75 + i * .07, -.47, .782), (.024, .1, .024), "red" if i % 2 else "timber", (0, 0, .1 * i), bev=.005)
    k.lathe([(0, 0), (.06, 0), (.06, .09), (.05, .1), (0, .1)], "red", (-.75, -.45, .77), 16); k.lathe([(0, 0), (.05, 0), (.05, .07), (0, .07)], "enamel", (-.6, -.52, .77), 16); k.box((-.72, .5, .8), (.26, .1, .06), "green", (0, 0, .5), bev=.012); A.append(k.done("tools", 8, .2)); return A
def lighthouse():
    """Five stages, each its own part, standing where they belong."""
    A = []; k = Kit(); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=4, radius=1)
    for v in b.verts: n = v.co.normalized(); q = 1 + .32 * fbm(np.array(n.x * 2.2 + 5), np.array(n.y * 2.2 + n.z * 2.7), 4); v.co = Vector((n.x * q * .46, n.y * q * .38, max(0, n.z * q * .17)))
    M = {v: k.b.verts.new(v.co) for v in b.verts}; [k.face([M[v] for v in f.verts], [(v.co.x * 4, v.co.y * 4) for v in f.verts], "rock") for f in b.faces]
    for i in range(9): a = -1.3 + i * .16; k.box((math.cos(a) * (.44 - i * .022), math.sin(a) * (.40 - i * .02), .035 + i * .018), (.1, .045, .018), "paper", (0, 0, a), bev=.002)
    A.append(k.done("light_rock", 12, .15)); k = Kit(); z = .17; k.lathe([(.2, 0), (.2, .03), (.175, .04), (.17, .2), (.158, .36)], "tower", (0, 0, z), 40); k.box((0, -.172, z + .1), (.07, .02, .13), "green", bev=.004); k.box((0, -.19, z + .035), (.09, .03, .015), "paper", bev=.002)
    for a, h in ((.9, .2), (2.4, .27)): k.box((math.cos(a) * .166, math.sin(a) * .166, z + h), (.012, .034, .05), "dark", (0, 0, a), bev=.002)
    A.append(k.done("light_low", 12, .15)); k = Kit(); k.lathe([(.158, .36), (.146, .55)], "band", (0, 0, z), 40); k.lathe([(.146, .55), (.134, .74)], "tower", (0, 0, z), 40); k.lathe([(.134, .74), (.126, .9)], "band", (0, 0, z), 40); [k.box((math.cos(a) * r, math.sin(a) * r, z + h), (.012, .03, .045), "dark", (0, 0, a), bev=.002) for a, r, h in ((-.7, .143, .62), (1.6, .148, .5), (3.6, .134, .8))]
    A.append(k.done("light_high", 12, .15)); k = Kit(); z = 1.07; k.lathe([(.126, 0), (.185, .03), (.2, .035), (.2, .05), (0, .05)], "dark", (0, 0, z), 40); [k.tube([(math.cos(2 * pi * i / 24) * .19, math.sin(2 * pi * i / 24) * .19, z + .05), (math.cos(2 * pi * i / 24) * .19, math.sin(2 * pi * i / 24) * .19, z + .125)], .0022, "dark", 4) for i in range(24)]; [k.tube([(math.cos(2 * pi * i / 40) * .19, math.sin(2 * pi * i / 40) * .19, z + h) for i in range(40)], .003, "dark", 4, True) for h in (.09, .125)]
    k.lathe([(.1, .05), (.1, .1), (.105, .105), (.09, .11)], "tower", (0, 0, z), 32); [k.tube([(math.cos(2 * pi * i / 10) * .092, math.sin(2 * pi * i / 10) * .092, z + .1), (math.cos(2 * pi * i / 10) * .092, math.sin(2 * pi * i / 10) * .092, z + .27)], .003, "dark", 4) for i in range(10)]
    k.lathe([(.115, .265), (.118, .275), (.1, .3), (.07, .335), (.03, .36), (.014, .365), (.014, .385), (.022, .395), (.01, .41), (.004, .47), (0, .475)], "band", (0, 0, z), 32); A.append(k.done("light_top", 12, .12)); k = Kit()
    k.lathe([(.0, .02), (.03, .02)] + [(.045 + .012 * (i % 2), .03 + i * .013) for i in range(10)] + [(.03, .17), (0, .17)], "lens", (0, 0, z + .09), 20); A.append(k.done("light_lens")); return A
def small():
    A = []; k = Kit(); k.box((0, 0, 0), (.006, .19, .13), "note", bev=0); k.lathe([(0, .012), (.012, .006), (.01, 0)], "red", (-.003, 0, .05), 8, (0, -pi / 2, 0)); A.append(k.done("card")); k = Kit() # a lamp over the table
    k.tube([(0, 0, 0), (0, 0, -1.35)], .008, "dark", 5); k.lathe([(.02, -1.3), (.05, -1.33), (.06, -1.38), (.32, -1.53), (.33, -1.55), (.31, -1.54), (.05, -1.4)], "green", (0, 0, 0), 28); k.lathe([(0, -1.41), (.06, -1.45), (.06, -1.51), (0, -1.55)], "bulb", (0, 0, 0), 14); A.append(k.done("lamp", 8, .2)); k = Kit() # a desk by the window, with its screen and chair
    k.box((0, 0, .73), (1.7, .8, .045), "oak", bev=.012, seg=2); [k.tube([(x * .78, y * .32, .71), (x * .8, y * .36, 0)], .02, "iron", 7) for x in (-1, 1) for y in (-1, 1)]; k.box((-.1, .16, 1.14), (.68, .03, .4), "dark", bev=.01); k.box((-.1, .142, 1.14), (.64, .004, .36), "screen", bev=0); k.box((-.1, .19, .86), (.05, .03, .24), "steel", bev=.004); k.box((-.1, .2, .762), (.24, .18, .012), "steel", bev=.004); k.box((-.1, -.18, .765), (.4, .13, .018), "enamel", bev=.005); k.box((.5, -.05, .765), (.2, .28, .02), "paper", (0, 0, .2), bev=.002); chair(k, -.05, -.72, 0, "timber", "cloth")
    k.lathe([(0, 0), (.05, 0), (.06, .1), (.05, .1), (0, .08)], "pot", (.65, .22, .755), 14); leafball(k, (.65, .22, .95), .12, 40, .1, "leaf", R, 1.0); A.append(k.done("desk", 12, .4)); k = Kit(); k.lathe([(0, 0), (.24, 0), (.3, .46), (.26, .46), (0, .4)], "pot", (0, 0, 0), 24)
    for i in range(16):
        a = i * 2.4; L = .9 + .5 * R.random(); d = Vector((math.cos(a), math.sin(a), 0)); P = [Vector((0, 0, .42)) + d * L * t * .75 + Vector((0, 0, L * 1.35 * math.sin(t * 1.9) * (1 - .15 * (i % 4)))) for t in [j / 6 for j in range(7)]]; k.tube(P[:5], .012, "bark", 5); s = d.cross(Vector((0, 0, 1))); g = R.random(); S = [(0, .0), (.2, .13), (.45, .2), (.7, .16), (.9, .07), (1, .0)]; o = P[4]; u = (P[6] - P[4]).normalized()
        V = [[o + u * t * .62 + s * w * q + Vector((0, 0, -.12 * t * t + .03 * abs(q))) for q in (-1, 0, 1)] for t, w in S]; U = [[(g, t) for q in (-1, 0, 1)] for t, w in S]; k.grid(V, U, "leaf"); k.grid([r[::-1] for r in V], U, "leaf")
    A.append(k.done("plant", 10, .5)); k = Kit(); k.lathe([(0, .02), (.3, .02), (.32, .0), (.32, -.03), (0, -.03)], "dark", (0, 0, 0), 36, (0, -pi / 2, 0)); k.lathe([(0, .024), (.29, .024)], "face", (0, 0, 0), 36, (0, -pi / 2, 0)); [k.box((-.027, math.sin(a) * .24, math.cos(a) * .24), (.004, .014, .05 if i % 3 == 0 else .025), "dark", (-a, 0, 0), bev=0) for i, a in enumerate([pi / 6 * j for j in range(12)])]
    A.append(k.done("clock")); return A
clear(); A = [*room(), *table(), *lighthouse(), *small()]
if STEP == "kit": export(A, "studio.glb")
