"""The American highway: what stands beside one road from the desert to the city. Road along +y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["paint", "glass", "dark", "chrome", "tyre", "tail", "head", "wood", "wire", "steel", "cactus", "stone", "enamel", "red", "window", "neon", "bulb", "concrete", "cable", "tower", "crown", "tank"]
def pole():
    k = Kit(); k.lathe([(.17, 0), (.15, 3), (.11, 9.2), (0, 9.22)], "wood", (0, 0, 0), 9); k.box((0, .1, 8.5), (2.5, .1, .13), "wood", bev=.01); k.box((0, .1, 7.7), (1.9, .1, .12), "wood", bev=.01)
    for x in (-1.1, -.55, .55, 1.1): k.lathe([(.03, 0), (.055, .03), (.04, .1), (.055, .13), (0, .2)], "glass", (x, .1, 8.56), 8)
    for s in (-1, 1): k.tube([(0, .05, 7.9), (s * .6, .1, 8.46)], .018, "steel", 4)
    k.lathe([(0, 0), (.2, 0), (.22, .1), (.22, .8), (.18, .9), (0, .94)], "steel", (.3, -.12, 6.4), 14)
    o = k.done("pole", 8, .6); k = Kit()
    for x, z, g in ((-1.1, 8.74, 1.1), (-.55, 8.74, 1.25), (.55, 8.74, 1.15), (1.1, 8.74, 1.05), (-.8, 7.8, 1.3), (.8, 7.8, 1.2)): k.tube([(x, 36 * i / 14, z - g * (1 - (2 * i / 14 - 1) ** 2)) for i in range(15)], .012, "wire", 4)
    return [o, k.done("span")]
def desert():
    A = []; k = Kit(); R = random.Random(4)
    def rib(c, r, top, pts):
        n = 26; P = []; U = []
        for i, (p, q) in enumerate(pts): P.append([(p[0] + math.cos(2 * pi * j / n) * q * (1 + .1 * math.cos(j * pi)), p[1] + math.sin(2 * pi * j / n) * q * (1 + .1 * math.cos(j * pi)), p[2]) for j in range(n)]); U.append([(j / n, p[2]) for j in range(n)])
        k.grid(P, U, "cactus", True)
    def arm(a, z, h, r):
        d = Vector((math.cos(a), math.sin(a), 0)); k.tube([Vector((0, 0, z)), Vector((0, 0, z)) + d * .4 + Vector((0, 0, -.02)), Vector((0, 0, z)) + d * .62 + Vector((0, 0, .16)), Vector((0, 0, z + h * .5)) + d * .66, Vector((0, 0, z + h)) + d * .64, Vector((0, 0, z + h + .1)) + d * .64], lambda t: r * (.2 if t == 1 else .8 if t > .7 else 1), "cactus", 12)
    rib(0, .3, 5, [((0, 0, -.1), .2), ((0, 0, .6), .25), ((0, 0, 2.4), .29), ((0, 0, 4.4), .27), ((0, 0, 5.1), .2), ((0, 0, 5.35), .09), ((0, 0, 5.4), .01)]); arm(.4, 2.0, 1.9, .17); arm(3.3, 2.7, 1.2, .15); A.append(k.done("saguaro", 14, .6))
    k = Kit()
    for i in range(150): # one dry bush
        a = R.random() * 6.28; e = .25 + R.random() * 1.1; L = .35 + R.random() * .4; d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); s = d.cross(Vector((0, 0, 1))).normalized() * .035; p = d * .05; g = R.random(); V = [k.b.verts.new(v) for v in (p - s * .4, p + s * .4, d * L + s * .6, d * L * 1.15, d * L - s * .6)]; k.face((V[0], V[1], V[2], V[3], V[4]), [(g, 0), (g, 0), (g, .8), (g, 1), (g, .8)], "cactus")
    A.append(k.done("bush", 8, .4)); k = Kit(); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1)
    for v in b.verts: n = v.co.normalized(); q = 1 + .35 * fbm(np.array(n.x * 1.7 + 3), np.array(n.y * 1.7 + n.z * 2.1), 3); v.co = Vector((n.x * q * 1.2, n.y * q, max(-.2, n.z * q * .72)))
    M = {v: k.b.verts.new(v.co) for v in b.verts}
    for f in b.faces: k.face([M[v] for v in f.verts], [(v.co.x, v.co.z) for v in f.verts], "stone")
    A.append(k.done("rock", 12, .8)); return A
def pump():
    k = Kit(); H = 9.0
    for a in range(4): c, s = [(1, 1), (-1, 1), (-1, -1), (1, -1)][a]; k.tube([(c * 1.15, s * 1.15, 0), (c * .16, s * .16, H)], .045, "steel", 5)
    for i in range(6):
        z = H * i / 6.5 + .5; w = 1.15 - .99 * z / H; w2 = 1.15 - .99 * (z + H / 6.5) / H; Q = [(w, w), (-w, w), (-w, -w), (w, -w)]; T = [(w2, w2), (-w2, w2), (-w2, -w2), (w2, -w2)]
        for j in range(4): k.tube([(*Q[j], z), (*Q[(j + 1) % 4], z)], .02, "steel", 4); k.tube([(*Q[j], z), (*T[(j + 1) % 4], z + H / 6.5)], .012, "steel", 3)
    k.lathe([(0, 0), (.16, .02), (.16, .3), (0, .34)], "steel", (0, 0, H), 10); k.tube([(0, -.2, H + .16), (0, -2.1, H + .2)], .025, "steel", 5); k.box((0, -2.1, H + .2), (.02, .95, .8), "red", bev=.01)
    k.lathe([(0, .02), (1.6, .02), (1.6, .75), (1.54, .75), (1.54, .5), (0, .5)], "steel", (3.0, .4, 0), 30); o = k.done("pump", 8, .8)
    k = Kit(); n = 18 # the wheel, hub at 0, facing +y
    k.lathe([(0, .1), (.09, .08), (.1, -.1), (0, -.12)], "steel", (0, 0, 0), 10, (-pi / 2, 0, 0))
    for i in range(n):
        a = 2 * pi * i / n; d = Vector((math.cos(a), 0, math.sin(a))); s = Vector((-math.sin(a), .75, math.cos(a))).normalized(); P = [[d * r + s * (w * q) + Vector((0, .03 * (1 - abs(q)), 0)) for q in (-.5, 0, .5)] for r, w in ((.45, .09), (.8, .19), (1.35, .3))]; k.grid(P, [[(q, i * .1) for q in (0, .5, 1)]] * 3, "steel"); k.tube([d * .08, d * .5], .012, "steel", 4)
    for r in (.62, 1.18): k.tube([(math.cos(2 * pi * i / 30) * r, -.03, math.sin(2 * pi * i / 30) * r) for i in range(30)], .014, "steel", 4, True)
    return [o, k.done("fan", 6, .3)]
def diner():
    """Long side along y (the road), front to +x."""
    k = Kit(); W, L, H = 5.2, 17.0, 3.1; r = 1.5
    def ring(e, z): return [(x, y, z) for x, y in [(W / 2 + e - r + math.cos(t) * r, L / 2 + e - r + math.sin(t) * r) for t in [pi / 2 * i / 6 for i in range(7)]] + [(-W / 2 - e, L / 2 + e), (-W / 2 - e, -L / 2 - e)] + [(W / 2 + e - r + math.cos(t) * r, -L / 2 - e + r + math.sin(t) * r) for t in [-pi / 2 + pi / 2 * i / 6 for i in range(7)]]]
    def band(prof, m): hull(k, [ring(e, z) for e, z in prof], m, False)
    band([(.06, 0), (.06, .35)], "concrete"); band([(.02, .35), (.05, .4), (.05, .5), (.02, .55), (.05, .6), (.05, .7), (.02, .75), (.05, .8), (.05, .95), (.0, 1.0)], "chrome"); band([(-.05, 1.0), (-.05, 2.35)], "window"); band([(0, 2.33), (.04, 2.36), (.04, 2.62), (.0, 2.65)], "red"); band([(.07, 2.66), (.11, 2.7), (.07, 2.74)], "neon"); band([(.02, 2.75), (.22, 2.8), (.26, 2.92), (.2, 3.0), (.0, 3.06)], "chrome"); k.box((0, 0, 3.0), (W - .1, L - .5, .1), "concrete", bev=.02)
    for i in range(17):
        y = -L / 2 + 1.2 + i * (L - 2.4) / 16; k.box((W / 2 - .02, y, 1.67), (.09, .07, 1.36), "chrome", bev=.012)
    k.box((W / 2 + .3, 0, 1.2), (.7, 1.7, 2.4), "chrome", bev=.05, seg=2); k.box((W / 2 + .66, 0, 1.2), (.04, 1.1, 2.05), "window", bev=.01); k.box((W / 2 + .5, 0, .15), (1.5, 2.0, .3), "concrete", bev=.03)
    for i in range(9): y = -7.2 + i * 1.8; k.lathe([(0, .5), (.17, .49), (.18, .44), (.05, .42), (.035, 0)], "red", (1.2, y, .55), 12) # stools seen through the glass
    k.box((.5, 0, 1.0), (.6, 14.6, .07), "enamel", bev=.02); k.box((.35, 0, .7), (.3, 14.4, .6), "red", bev=.02); k.box((-W / 2 + .4, 0, 1.8), (.3, 14, 1.2), "enamel", bev=.01); o = k.done("diner", 14, 1)
    k = Kit() # the sign: a tall fin, a swept arrow of bulbs, a star
    k.box((0, 0, 3.4), (.24, .24, 6.8), "steel", bev=.02); k.box((0, .9, 3.4), (.18, .18, 6.8), "steel", bev=.02); hull(k, [[(x, .45 + (y - .45) * 1.0, z) for y, z in ((-1.7, 6.0), (2.5, 6.4), (2.9, 7.6), (.8, 8.2), (-1.7, 7.7))] for x in (-.18, .18)], "red")
    P = [(3.4, 8.7), (.6, 9.5), (-2.4, 8.6), (-3.1, 6.4), (-1.6, 5.0), (.9, 4.7)]; q = [Vector((0, y, z)) for y, z in P]; k.tube(q, .16, "enamel", 6); k.tube([(0, 1.5, 5.5), (0, .5, 4.72), (0, 1.5, 3.95)], .16, "enamel", 6)
    n = 34; seg = [(q[i], q[i + 1]) for i in range(5)]; T = sum((b - a).length for a, b in seg)
    for i in range(n):
        d = T * i / (n - 1); 
        for a, b in seg:
            if d <= (b - a).length + 1e-6: p = a.lerp(b, d / (b - a).length); break
            d -= (b - a).length
        for x in (-.18, .18): k.lathe([(0, .07), (.05, .05), (.06, 0)], "bulb", (x, p.y, p.z), 8, (0, pi / 2 * (1 if x > 0 else -1), 0))
    for x in (-1, 1):
        S = [(x * .2, .55 + math.cos(pi / 2 + i * pi / 5) * (.72 if i % 2 == 0 else .3), 7.1 + math.sin(pi / 2 + i * pi / 5) * (.72 if i % 2 == 0 else .3)) for i in range(10)]; k.tube(S, .045, "neon", 6, True)
    return [o, k.done("sign", 8, .5)]
def forecourt():
    k = Kit()
    hull(k, [[(x, y, z) for x, y in [(math.cos(t) * a, math.sin(t) * b) for t in [2 * pi * i / 36 for i in range(36)]]] for a, b, z in ((4.0, 6.6, 4.3), (4.2, 6.8, 4.36), (4.2, 6.8, 4.62), (4.0, 6.6, 4.68))], "enamel"); hull(k, [[(math.cos(t) * a, math.sin(t) * b, z) for t in [2 * pi * i / 36 for i in range(36)]] for a, b, z in ((4.22, 6.82, 4.42), (4.27, 6.87, 4.49), (4.22, 6.82, 4.56))], "neon", False)
    k.lathe([(0, 0), (.9, 0), (.92, .02)], "bulb", (0, 2.4, 4.28), 20, (pi, 0, 0)); k.lathe([(0, 0), (.9, 0), (.92, .02)], "bulb", (0, -2.4, 4.28), 20, (pi, 0, 0))
    for y in (-3.4, 3.4): k.lathe([(.5, 0), (.5, .2), (.16, .24), (.13, 3.6), (.5, 4.3)], "enamel", (0, y, 0), 20)
    k.box((0, 0, .09), (1.3, 5.4, .18), "concrete", bev=.04, seg=2)
    for y in (-1.5, 1.5):
        k.box((0, y, .9), (.5, .62, 1.5), "red", bev=.08, seg=3); k.box((0, y, 1.35), (.52, .46, .38), "window", bev=.03); k.lathe([(0, .42), (.2, .36), (.24, .2), (.2, .04), (.08, 0)], "bulb", (0, y, 1.66), 16); k.tube([(.28, y + .2, 1.1), (.5, y + .3, .6), (.42, y + .34, .3), (.32, y + .3, .7), (.27, y + .28, 1.0)], .022, "tyre", 6)
    o = k.done("forecourt", 14, 1); k = Kit()
    hull(k, [[(math.cos(2 * pi * i / 28) * r, math.sin(2 * pi * i / 28) * r, z) for i in range(28)] for r, z in ((.8, 13.2), (2.6, 14.0), (3.2, 15.2), (3.2, 18.4), (3.0, 18.7), (.3, 20.4))], "tank")
    for i in range(6): a = pi / 3 * i; k.tube([(math.cos(a) * 4.0, math.sin(a) * 4.0, 0), (math.cos(a) * 3.1, math.sin(a) * 3.1, 14.8)], .13, "steel", 6); b = a + pi / 3; k.tube([(math.cos(a) * 3.6, math.sin(a) * 3.6, 7), (math.cos(b) * 3.6, math.sin(b) * 3.6, 7)], .06, "steel", 4); k.tube([(math.cos(a) * 3.95, math.sin(a) * 3.95, .8), (math.cos(b) * 3.6, math.sin(b) * 3.6, 7)], .03, "steel", 3); k.tube([(math.cos(a) * 3.6, math.sin(a) * 3.6, 7), (math.cos(b) * 3.15, math.sin(b) * 3.15, 14)], .03, "steel", 3)
    k.tube([(0, 0, 0), (0, 0, 13.5)], .3, "steel", 8); k.tube([(math.cos(2 * pi * i / 30) * 3.7, math.sin(2 * pi * i / 30) * 3.7, 15.6) for i in range(30)], .03, "steel", 4, True); k.lathe([(3.1, 0), (3.75, 0), (3.75, .05), (3.1, .05)], "steel", (0, 0, 14.75), 28)
    return [o, k.done("watertower", 8, 1.5)]
def bridge():
    A = []; k = Kit(); w = 7.2 # one tower: 0 = the road
    for s in (-1, 1):
        k.box((s * w, 0, -6), (3.4, 5.4, 12), "stone", bev=.2)
        for z0, z1, a, b in ((0, 14, 2.0, 3.0), (14, 27, 1.7, 2.6), (27, 38, 1.4, 2.2)): k.box((s * w, 0, (z0 + z1) / 2), (a, b, z1 - z0), "steel", bev=.12, seg=2); [k.box((s * w + e * a * .28, 0, (z0 + z1) / 2), (.12, b + .16, z1 - z0 - .8), "steel", bev=.03) for e in (-1, 1)]
        k.box((s * w, 0, 38.4), (1.9, 2.8, .9), "steel", bev=.1)
    for z, h in ((-1.4, 1.6), (13.6, 2.0), (26.6, 1.7), (37.4, 1.4)):
        k.box((0, 0, z), (2 * w, 1.7, h), "steel", bev=.1)
        if z > 0: [k.box((s * (w - 2.0), 0, z - h * .9), (2.6, 1.0, .3), "steel", (0, s * .55, 0), bev=.04) for s in (-1, 1)]
    for s in (-1, 1): k.lathe([(0, .3), (.22, .2), (.25, 0)], "bulb", (s * w, 0, 39), 10)
    A.append(k.done("pylon", 10, 2)); k = Kit(); D = 12.0 # one bay of the deck, from y = 0 to D
    k.box((0, D / 2, -.35), (14.6, D, .3), "concrete", bev=.02)
    for s in (-1, 1):
        x = s * 7.2; k.box((x, D / 2, .1), (.3, D, .55), "steel", bev=.02); k.box((x, D / 2, -3.4), (.3, D, .4), "steel", bev=.02)
        for i in range(2): y = i * D / 2; k.box((x, y, -1.7), (.22, .22, 3.2), "steel", bev=.02); k.tube([(x, y, -3.3), (x, y + D / 4, -.1), (x, y + D / 2, -3.3)], .11, "steel", 5)
        for h in (.7, 1.0): k.tube([(s * 6.1, 0, h), (s * 6.1, D, h)], .04, "steel", 5)
        for i in range(4): k.box((s * 6.1, i * D / 4, .55), (.09, .09, 1.0), "steel", bev=.01)
        k.box((s * 6.55, D / 2, -.12), (1.0, D, .16), "concrete", bev=.02)
    for i in range(3): k.box((0, i * D / 3, -.9), (14, .3, .8), "steel", bev=.03)
    A.append(k.done("deck", 8, 1.5))
    k = Kit(); k.tube([(0, 0, 0), (0, 0, 1)], .035, "cable", 5); A.append(k.done("hanger")); return A
def towers():
    """City towers with set-backs, one unit of base; uvs in metres so windows keep their size. Walls 'tower', tops 'crown'."""
    A = []
    def block(k, x0, x1, y0, y1, z0, z1, m="tower"):
        for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); V = [k.b.verts.new(p) for p in ((*a, z0), (*b, z0), (*b, z1), (*a, z1))]; k.face(V, [(-L / 2, z0), (L / 2, z0), (L / 2, z1), (-L / 2, z1)], m)
        V = [k.b.verts.new(p) for p in ((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]; k.face(V, [(p.co.x, p.co.y) for p in V], "crown")
    sq = lambda k, c, z0, z1, m="tower": block(k, -c, c, -c, c, z0, z1, m)
    k = Kit(); sq(k, 12, 0, 40); sq(k, 10, 40, 74); sq(k, 7.6, 74, 104); sq(k, 5, 104, 118); sq(k, 2.6, 118, 126, "crown"); k.tube([(0, 0, 126), (0, 0, 152)], .35, "steel", 5); k.lathe([(0, .8), (.6, .4), (.7, 0)], "bulb", (0, 0, 152), 8); A.append(k.done("tower_a"))
    k = Kit(); block(k, -14, 14, -9, 9, 0, 92); block(k, -15, 15, -10, 10, 0, 7); block(k, -5, 5, -4, 4, 92, 97, "crown"); block(k, 7, 10, -3, 3, 92, 94.5, "crown"); A.append(k.done("tower_b"))
    k = Kit(); n = 6
    for i in range(n): c = 11 - i * 1.1; sq(k, c, i * 15, i * 15 + 15)
    sq(k, 3.4, 90, 97, "crown"); A.append(k.done("tower_c"))
    k = Kit(); block(k, -11, 11, -11, 11, 0, 26); block(k, -11.4, 11.4, -11.4, 11.4, 26, 27, "crown"); k.lathe([(1.8, 0), (1.8, 3.2), (0, 4.6)], "tank", (4, -3, 28.6), 14); [k.tube([(4 + a * 1.3, -3 + b * 1.3, 27), (4 + a * 1.3, -3 + b * 1.3, 28.8)], .12, "steel", 4) for a in (-1, 1) for b in (-1, 1)]; block(k, -7, -3, 2, 6, 27, 29.6, "crown"); A.append(k.done("tower_d"))
    return A
clear(); A = [pickup(), *pole(), *desert(), *pump(), *diner(), *forecourt(), *bridge(), *towers()]
if STEP == "kit": export(A, "highway.glb")
