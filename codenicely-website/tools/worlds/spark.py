"""The First Spark (/startups): a balloon maker's bench by a window, and what lies outside it.
    blender -b -P tools/worlds/spark.py -- <sources> <out> kit|show
Metres, z up; the bench top is z = 0 and its front edge faces -y (towards the visitor).
Every part has its UVs in metres along its own grain, and soft shading between the
parts (worked out here, once, by casting rays) in the second UV set."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
MATS[:] = ["wood", "beam", "wall", "brass", "steel", "paper", "cloth", "thread", "leather", "dark", "coal", "roof", "stone", "pane", "leaf"]

R_ = random.Random(5)

def bench():
    k = Kit()
    # The top: five boards that have moved a little over the years, with a tool well behind.
    y = -.42
    for i, w in enumerate((.17, .2, .16, .19, .15)):
        k.box((0, y + w / 2, -.021 - (i % 2) * .0012), (2.5, w - .0022, .042), "wood", bev=.003, seg=2); y += w
    k.box((0, .47, -.012), (2.5, .022, .06), "wood", bev=.003); k.box((0, -.405, -.085), (2.36, .03, .085), "wood", bev=.003)
    for x in (-1.12, 1.12):
        for yy in (-.36, .38): k.box((x, yy, -.47), (.085, .085, .86), "wood", bev=.004)
        k.box((x, 0, -.74), (.05, .7, .08), "wood", bev=.004)
    # Everyday things, each where a hand would have left it.
    k.box((-.33, .285, .0035), (.52, .034, .005), "wood", (0, 0, .06)) # a rule
    for i in range(26): k.box((-.33 - .235 * math.cos(.06) + i * .0188, .285 + .0118 - .0141 + i * .0188 * .06, .0064), (.0007, .011 if i % 5 == 0 else .006, .0004), "dark", (0, 0, .06), bev=0)
    def pencil(x, y, a, l=.16, z=.0042, m="thread"):
        d = Vector((math.cos(a), math.sin(a), 0)); p = Vector((x, y, z)); k.tube([p, p + d * l], .0037, m, 6); k.tube([p + d * l, p + d * (l + .014), p + d * (l + .017)], lambda t: .0037 * (1 - t) + .0004, "paper", 6); k.tube([p + d * (l + .0125), p + d * (l + .019)], lambda t: .0011 * (1 - t) + .0002, "dark", 5); k.tube([p - d * .012, p], .0039, "brass", 10)
    pencil(.36, -.14, .72); pencil(-.29, .12, 2.7, .12, m="leather")
    # scissors
    for e in (-1, 1):
        a = .22 * e; q = Matrix.Rotation(-1.1 + a, 3, "Z"); c = Vector((.52, .06, .004 + .003 * e))
        k.box(c + q @ Vector((.055, 0, 0)), (.125, .011, .0022), "steel", (0, 0, -1.1 + a), bev=.0008); L = [c + q @ Vector((-.052 + math.cos(t) * .03, -.012 * e + math.sin(t) * .017, 0)) for t in [2 * pi * i / 22 for i in range(22)]]; k.tube(L, .0036, "dark", 7, True)
    k.lathe([(0, .006), (.005, .006), (.005, .0095), (0, .0105)], "brass", (.52, .06, .004), 12)
    # spools of thread
    for x, y_, h, m in ((-.56, .17, .05, "cloth"), (-.485, .205, .05, "thread"), (-.53, .1, .05, "leather"), (.62, .25, .062, "cloth")):
        k.lathe([(0, 0), (.021, 0), (.022, .002), (.021, .006), (.011, .009), (.011, h - .009), (.021, h - .006), (.022, h - .002), (.021, h), (.004, h), (.004, h - .01), (0, h - .01)], "wood", (x, y_, 0), 22)
        P = [(.0165 + .0008 * math.sin(i * 2.9), .009 + (h - .018) * i / 16) for i in range(17)]; k.lathe([(.011, .009)] + P + [(.011, h - .009)], m, (x, y_, 0), 20)
    k.tube([(-.56 + .0165 * math.cos(-1.2), .17 - .0165, .012)] + [(-.54 + i * .017 + .012 * math.sin(i * 1.2), .148 - i * .011 - .012 * math.sin(i * .8), .001) for i in range(14)], .0006, "cloth", 5)
    # brushes in a tin
    k.lathe([(0, .001), (.034, .001), (.036, .003), (.036, .1), (.0375, .102), (.036, .104), (.034, .102), (.034, .008), (0, .008)], "steel", (.73, .3, 0), 32)
    for i in range(7):
        a = i * 2.4; b = Vector((.73 + math.cos(a) * .014, .3 + math.sin(a) * .014, .01)); t = Vector((math.cos(a) * .2 + .05, math.sin(a) * .2, 1)).normalized(); l = .17 + .05 * (i * .37 % 1)
        k.tube([b, b + t * l * .6, b + t * l], lambda u: .003 + .0014 * math.sin(u * 3), ["wood", "leather", "thread"][i % 3], 7); e = b + t * l; k.tube([e, e + t * .014], .0042, "brass", 8); k.tube([e + t * .014, e + t * .024, e + t * .036, e + t * .042], lambda u: .0044 + .002 * math.sin(u * 3.1) - .0042 * u ** 3, "dark", 8)
    # dividers, standing open
    for e in (-1, 1): k.tube([(.44 + .035 * e, .3, .0), (.44 + .016 * e, .3, .07), (.44 + .004 * e, .3, .118)], lambda u: .0013 + .002 * u, "brass", 8)
    k.lathe([(0, 0), (.007, .001), (.008, .006), (.004, .012), (.0045, .024), (0, .026)], "brass", (.44, .3, .114), 14)
    # rolls of cloth for the skin, stacked at the left
    for i, (y_, z, r) in enumerate(((.18, .034, .034), (.255, .036, .036), (.218, .097, .032))):
        n = 40; k.tube([(-1.12 + .5 * t / 8, y_ + .004 * math.sin(t + i), z) for t in range(9)], r, ["cloth", "paper", "thread"][i], n)
        for t in range(3): k.tube(arc((0, 0), r * (.8 - t * .24), 0, 6.1, 26), .0011, "dark", 4) if False else None
        k.lathe([(0, 0), (.008, 0), (.009, .003), (.009, .011), (0, .012)], "wood", (-.62, y_, z), 14, (0, pi / 2, 0))
    # books, one open face down... no: shut, and leaned on
    for i, (w, l, h, a, m) in enumerate(((.2, .27, .034, .1, "leather"), (.18, .25, .026, -.05, "cloth"), (.165, .225, .03, .17, "dark"))):
        z = [.0, .034, .06][i]; c = (.98, .19, 0)
        k.box((c[0], c[1], z + .0015), (w, l, .003), m, (0, 0, a)); k.box((c[0], c[1], z + h - .0015), (w, l, .003), m, (0, 0, a)); k.box((c[0] + .003, c[1], z + h / 2), (w - .012, l - .01, h - .005), "paper", (0, 0, a), bev=0); k.box((c[0] - w / 2 * math.cos(a), c[1] - w / 2 * math.sin(a), z + h / 2), (.004, l, h), m, (0, 0, a), bev=.0018)
    # a desk lamp, off: tonight the ember is the light
    k.lathe([(0, 0), (.075, 0), (.078, .004), (.074, .012), (.03, .018), (.012, .026), (.009, .034), (0, .034)], "brass", (.92, -.12, 0), 36)
    J = [Vector((.92, -.12, .03)), Vector((1.02, -.02, .29)), Vector((.8, -.06, .5))]
    for a, b in zip(J, J[1:]):
        for e in (-.007, .007): k.tube([a + Vector((0, e, 0)), b + Vector((0, e, 0))], .0036, "brass", 8)
    for j in J: k.lathe([(0, -.013), (.0095, -.013), (.0105, -.01), (.0105, .01), (.0095, .013), (0, .013)], "brass", j, 14, (pi / 2, 0, 0))
    k.lathe([(0, .068), (.014, .068), (.018, .06), (.022, .05), (.05, .026), (.066, 0), (.068, -.002), (.066, .001), (.048, .024), (.02, .046), (0, .05)], "dark", (.785, -.063, .455), 34, (.25, .5, 0))
    # paper: the drawing, scraps, and two that went wrong
    k.sheet((-.38, -.17), (.2, .28), "paper", .35, lambda u, v: .012 * max(0, u - .75) * 4 * max(0, v - .5) + .0006) if False else k.sheet((-.4, -.16, 0), (.19, .27), "paper", .35, lambda u, v: .05 * max(0, u + v - 1.6) ** 1.5)
    k.sheet((-.46, -.1, .0006), (.17, .24), "paper", -.18, lambda u, v: .06 * max(0, 1.2 - u - v - .85) ** 1.3)
    for c, r in (((-.18, .24), .026), ((.83, .06), .022), ((-.72, -.12), .03)):
        t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=3, radius=r); mp = {}
        for v in t.verts:
            d = v.co.normalized(); f = 1 - .34 * abs(math.sin(d.x * 7 + r * 900) * math.sin(d.y * 6 + 2) + .6 * math.sin(d.z * 9 + d.x * 4)); mp[v] = s_ = k.b.verts.new((c[0] + v.co.x * f, c[1] + v.co.y * f, r * .72 + v.co.z * f * .85))
        for f in t.faces: k.face([mp[v] for v in f.verts], [(v.co.x * 5, v.co.y * 5) for v in f.verts], "paper")
        t.free()
    # the dish the ember was carried in on, with a little ash
    k.lathe([(0, .002), (.03, .002), (.036, .004), (.046, .011), (.0475, .0118), (.046, .0128), (.036, .0068), (.03, .0052), (0, .0052)], "brass", (.33, -.02, 0), 44)
    k.lathe([(.026, .0053), (.02, .0072), (.012, .0083), (0, .0088)], "coal", (.33, -.02, 0), 30, wob=.12)
    # matches, one used
    k.box((.47, -.2, .008), (.056, .036, .015), "leather", (0, 0, -.5)); k.box((.445, -.187, .008), (.056, .031, .011), "paper", (0, 0, -.5), bev=.0004)
    for i in range(3): a = .4 + i * .9; k.box((.4 + i * .012, -.235 + i * .013, .0014), (.042, .0021, .0021), "wood", (0, 0, a), bev=0)
    return k.done("bench", 40)

def room():
    k = Kit(); Y = 1.08; X0, X1, Z0, Z1 = -.78, .78, .2, 1.52
    # wall behind, round the window; thick, so the opening has a reveal
    for a, b, c, d in ((-3.2, X0, -.92, 2.3), (X1, 3.2, -.92, 2.3), (X0, X1, -.92, Z0), (X0, X1, Z1, 2.3)):
        nx = max(2, int((b - a) / .16)); nz = max(2, int((d - c) / .16)); P = [[(a + (b - a) * j / nx, Y, c + (d - c) * i / nz) for j in range(nx + 1)] for i in range(nz + 1)]; k.grid(P, [[(p[0], p[2]) for p in r] for r in P], "wall")
    D = .2
    for P in ([(X0, Y, Z0), (X0, Y + D, Z0), (X0, Y + D, Z1), (X0, Y, Z1)], [(X1, Y, Z1), (X1, Y + D, Z1), (X1, Y + D, Z0), (X1, Y, Z0)], [(X0, Y, Z1), (X0, Y + D, Z1), (X1, Y + D, Z1), (X1, Y, Z1)]): k.face([k.b.verts.new(p) for p in P], [(p[1] * 1. + p[0], p[2]) for p in P], "wall")
    k.box((0, Y + .06, Z0 - .02), (1.72, .34, .04), "beam", bev=.006, seg=2) # sill
    for x in (X0 + .025, X1 - .025): k.box((x, Y + .13, (Z0 + Z1) / 2), (.05, .06, Z1 - Z0), "beam", bev=.004)
    k.box((0, Y + .13, Z1 - .025), (X1 - X0, .06, .05), "beam", bev=.004)
    # beams overhead, side walls, floor
    for x in (-1.5, -.5, .5, 1.5): k.box((x, .1, 2.12), (.13, 2.4, .17), "beam", bev=.01)
    for x, e in ((-1.95, 1), (1.95, -1)):
        P = [[(x, -1.4 + 2.5 * j / 14, -.92 + 3.2 * i / 14) for j in range(15)][::e] for i in range(15)]; k.grid(P, [[(p[1], p[2]) for p in r] for r in P], "wall")
    for i in range(20): k.box((-1.9 + i * .2, 0, -.93), (.196, 2.6, .03), "beam", bev=.002)
    # shelves at the right with jars, boxes and rolled drawings; frames of cane hung at the left
    for z in (.52, .9, 1.28):
        k.box((1.42, .95, z), (.92, .22, .022), "wood", bev=.002)
        for x in (1.02, 1.82): k.box((x, 1.0, z - .06), (.02, .13, .1), "beam", bev=.002)
        x = 1.0
        while x < 1.82:
            t = R_.random(); r = .03 + .02 * R_.random(); h = .09 + .13 * R_.random(); y = .95 + .03 * R_.random()
            if t < .4: k.lathe([(0, 0), (r, 0), (r * 1.04, .006), (r * 1.04, h * .72), (r * .7, h * .86), (r * .7, h * .92), (r * .78, h * .93), (r * .78, h), (0, h)], R_.choice(["brass", "dark", "leather", "steel"]), (x + r, y, z + .011), 22)
            elif t < .7: k.box((x + r, y, z + .011 + h * .4), (r * 2, .15, h * .8), R_.choice(["leather", "cloth", "wood", "paper"]), bev=.002)
            else:
                for i in range(4): k.box((x + .012 + i * .022, y, z + .011 + h * .6), (.019, .14, h * 1.2), R_.choice(["leather", "cloth", "dark", "thread"]), bev=.002)
                r = .046
            x += r * 2 + .02
    for (x, z, r) in ((-1.25, 1.18, .26), (-1.62, .82, .17)): # cane hoops and half-made frames
        for j in range(3): k.tube([(x + math.cos(a) * r * (1 - j * .23), 1.05 - j * .012, z + math.sin(a) * r * (1 - j * .23)) for a in [2 * pi * i / 40 for i in range(40)]], .0045, "wood", 6, True)
        for j in range(6): a = j * pi / 6; k.tube([(x - math.cos(a) * r, 1.035, z - math.sin(a) * r), (x + math.cos(a) * r, 1.035, z + math.sin(a) * r)], .003, "wood", 6)
    for i in range(5): k.tube([(-1.0 + i * .035, 1.0, .02), (-1.05 + i * .05, 1.05, .74 + i * .05)], .017, ["paper", "cloth", "paper", "thread", "paper"][i], 14)
    return k.done("room", 28, .7)

def casement():
    """One leaf, hinged on x = 0; hung twice."""
    k = Kit(); w, h = .72, 1.22
    for x in (.025, w - .02): k.box((x, 0, h / 2), (.045, .036, h), "beam", bev=.004)
    for z in (.024, h - .024): k.box((w / 2, 0, z), (w, .035, .048), "beam", bev=.004)
    k.box((w / 2, 0, h / 2), (.02, .026, h), "beam", bev=.003)
    for z in (h / 3, h * 2 / 3): k.box((w / 2, 0, z), (w, .026, .02), "beam", bev=.003)
    k.tube([(w - .02, -.03, h * .47), (w - .02, -.05, h * .5), (w - .02, -.03, h * .53)], .005, "brass", 8)
    return k.done("casement", 20, .1)

def car():
    """What hangs under the envelope: a woven basket, its burner, and the ring the lines are tied to. Origin at the foot of the basket."""
    k = Kit(); n = 28
    def ring(t, i): a = 2 * pi * i / n; q = (abs(math.cos(a)) ** 6 + abs(math.sin(a)) ** 6) ** (-1 / 6); r = (.0235 + .003 * t) * q; return math.cos(a) * r, math.sin(a) * r
    for j in range(13): # weave: each course goes over and under the stakes
        t = j / 12; k.tube([(*[c * (1 + (.045 if (i + j) % 2 else -.03)) for c in ring(t, i)], .002 + t * .031) for i in range(n)], .0015, "wood", 5, True)
    for i in range(n): k.tube([(*ring(0, i), .001), (*ring(1, i), .035)], .0011, "leather", 4)
    k.tube([(*[c * 1.03 for c in ring(1, i)], .0355) for i in range(n)], .0027, "leather", 8, True); k.box((0, 0, .0016), (.045, .045, .002), "wood", bev=.0005)
    for a in (45, 135, 225, 315): a = math.radians(a); k.tube([(math.cos(a) * .029, math.sin(a) * .029, .034), (math.cos(a) * .017, math.sin(a) * .017, .068)], .0012, "brass", 6)
    k.tube(arc((0, 0), .0175, 0, 2 * pi * 23 / 24, 23, .069), .0016, "brass", 7, True)
    k.lathe([(0, .056), (.004, .056), (.006, .059), (.006, .068), (.0115, .073), (.0125, .0765), (.0112, .0765), (.0095, .0735), (0, .072)], "brass", (0, 0, 0), 22)
    for e in (0, pi / 2): k.tube([(math.cos(e) * -.017, math.sin(e) * -.017, .069), (math.cos(e) * .017, math.sin(e) * .017, .069)], .0009, "brass", 5)
    return k.done("car", 28, .03)

def houses():
    out = []
    for name, w, l, h, r, wing in (("cottage", 7, 10, 3.2, 3.4, 0), ("farm", 8, 14, 4.6, 4.2, 1), ("tall", 7.5, 9, 7.2, 3.8, 0), ("chapel", 7, 15, 5.5, 5.5, 2)):
        k = Kit()
        def body(cx, cy, w, l, h, r, turn=False):
            q = (lambda x, y, z: (cx + y, cy + x, z)) if turn else (lambda x, y, z: (cx + x, cy + y, z)); o = -1 if turn else 1
            def poly(P, m, uv): v = [k.b.verts.new(q(*p)) for p in P]; k.face(v[::o], uv[::o], m)
            a, b = w / 2, l / 2
            for sx in (-1, 1): poly([(sx * a, -sx * b, 0), (sx * a, sx * b, 0), (sx * a, sx * b, h), (sx * a, -sx * b, h)], "stone", [(0, 0), (l, 0), (l, h), (0, h)])
            for sy in (-1, 1): poly([(sy * a, sy * b, 0), (-sy * a, sy * b, 0), (-sy * a, sy * b, h), (0, sy * b, h + r), (sy * a, sy * b, h)], "stone", [(0, 0), (w, 0), (w, h), (w / 2, h + r), (0, h)])
            e = .55; d = r / a * e
            for sx in (-1, 1):
                poly([(sx * (a + e), -sx * (b + e), h - d), (sx * (a + e), sx * (b + e), h - d), (0, sx * (b + e), h + r + .25), (0, -sx * (b + e), h + r + .25)], "roof", [(0, 0), (l, 0), (l, 5), (0, 5)])
            # windows, set a hair proud so they can be lit on their own
            for sx in (-1, 1):
                for f in range(max(1, int(h // 3))):
                    for i in range(int(l // 3)):
                        y = -b + 1.6 + i * 3; z = 1.1 + f * 2.7
                        poly([(sx * (a + .05), y - sx * .55, z), (sx * (a + .05), y + sx * .55, z), (sx * (a + .05), y + sx * .55, z + 1.4), (sx * (a + .05), y - sx * .55, z + 1.4)], "pane", [(0, 0), (1, 0), (1, 1), (0, 1)])
            for sy in (-1, 1):
                for i in range(int(w // 3)):
                    x = -a + 1.9 + i * 3
                    for z in [1.1 + 2.7 * f for f in range(max(1, int((h + r * .4) // 3)))]: poly([(x + sy * .55, sy * (b + .05), z), (x - sy * .55, sy * (b + .05), z), (x - sy * .55, sy * (b + .05), z + 1.4), (x + sy * .55, sy * (b + .05), z + 1.4)], "pane", [(0, 0), (1, 0), (1, 1), (0, 1)])
        body(0, 0, w, l, h, r)
        if wing == 1: body(0, 2, 6, 14, h * .8, r * .8, True)
        if wing == 2:
            k.box((0, -l / 2 - 1.6, 6.5), (4, 4, 13), "stone", bev=0); k.lathe([(3.1, 13), (.05, 23)], "roof", (0, -l / 2 - 1.6, 0), 4, (0, 0, pi / 4))
            for a in range(4): v = Euler((0, 0, a * pi / 2)).to_matrix(); k.face([k.b.verts.new(v @ Vector(p) + Vector((0, -l / 2 - 1.6, 0))) for p in ((-.5, -2.05, 9), (.5, -2.05, 9), (.5, -2.05, 11.4), (-.5, -2.05, 11.4))], [(0, 0), (1, 0), (1, 1), (0, 1)], "pane")
        else: k.box((w * .22, l * .2, h + r * .75), (.9, .9, 2.6), "stone", bev=0)
        out.append(k.done(name, 24, 6))
    return out

def trees():
    out = []
    for name, n, H, W in (("fir", 9, 13, 3.1), ("round", 1, 9, 4.2)):
        k = Kit(); k.tube([(0, 0, 0), (0, 0, H * .3)], .3, "leather", 5)
        if n > 1:
            for i in range(n):
                t = i / n; z = H * (.12 + .88 * t); r = W * (1 - t) ** .85 + .15; h = H * .2
                P = [[(math.cos(2 * pi * j / 10 + i) * r * (1.0 if j % 2 else .66), math.sin(2 * pi * j / 10 + i) * r * (1.0 if j % 2 else .66), z - (.45 if j % 2 else 0)) for j in range(10)], [(0, 0, z + h)] * 10]
                k.grid(P, [[(j / 10, 0) for j in range(10)], [(j / 10, 1) for j in range(10)]], "leaf", True)
        else:
            for c, r in (((0, 0, 6), 3.3), ((1.7, .6, 5), 2.3), ((-1.5, 1, 5.2), 2.4), ((.2, -1.7, 4.9), 2.2), ((.4, .4, 7.9), 2)):
                t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=2, radius=r); mp = {v: k.b.verts.new(Vector(c) + v.co * (1 + .16 * math.sin(v.co.x * 3 + v.co.z * 4) * math.sin(v.co.y * 3.7))) for v in t.verts}
                for f in t.faces: k.face([mp[v] for v in f.verts], [(0, 0)] * 3, "leaf")
                t.free()
        out.append(k.done(name, 16, 4))
    return out

clear()
if STEP == "kit":
    a = [bench(), room(), casement(), car()]; b = houses() + trees(); export(a, "shop.glb"); export(b, "valley.glb")
else:
    objs = [bench(), room()]; c = car(); c.location = (.08, .0, 0); w = casement(); w.location = (-.75, 1.2, .24); w.rotation_euler = (0, 0, 2.1); s = gpu(); s.cycles.samples = 48; s.render.resolution_x, s.render.resolution_y = 1500, 850
    C = {"wood": (.35, .2, .1), "beam": (.12, .07, .04), "wall": (.5, .45, .38), "brass": (.6, .42, .16), "steel": (.4, .4, .42), "paper": (.8, .74, .62), "cloth": (.55, .13, .06), "thread": (.12, .2, .17), "leather": (.25, .13, .07), "dark": (.03, .03, .03), "coal": (.1, .1, .1)}
    for n, c_ in C.items():
        m = bpy.data.materials[n]; m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = (*c_, 1); p.inputs["Roughness"].default_value = .35 if n in ("brass", "steel") else .6; p.inputs["Metallic"].default_value = 1 if n in ("brass", "steel") else 0
    W = bpy.data.worlds.new("w"); s.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.25, .32, .45, 1)
    l = bpy.data.objects.new("s", bpy.data.lights.new("s", "POINT")); l.data.energy = 8; l.data.color = (1, .6, .3); l.data.shadow_soft_size = .01; l.location = (.33, -.02, .3); s.collection.objects.link(l)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(cam); s.camera = cam; cam.data.clip_start = .01
    for i, (p, t, f) in enumerate((((.05, -1.25, .75), (.1, .4, .25), 26), ((.2, -.4, .22), (.3, .1, .03), 30))):
        cam.location = p; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = f; s.render.filepath = f"{OUT}/show{i}.png"; bpy.ops.render.render(write_still=True)
