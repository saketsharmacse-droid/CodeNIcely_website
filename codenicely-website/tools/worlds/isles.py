"""Seven islands on one causeway, for the Offerings page: the gate each is entered by, and what stands on each: trees that carry
light, a glider on its ramp, a gear works, a floating market, a winter camp, windmills, two trees grown into one. z = 0 is the path."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["stone", "inlay", "slab", "bark", "bud", "wood", "cloth", "rope", "iron", "brass", "steel", "awning", "goods", "lantern", "hull", "tent", "canvasin", "ember", "log", "plaster", "sail", "roof", "leaf", "bench", "pine", "rock", "pane", "crate"]
R = random.Random(7)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def cyl(k, x, y, z, r, h, m, seg=16): k.lathe([(0, 0), (r * .95, 0), (r, r * .05), (r, h - r * .05), (r * .95, h), (0, h)], m, (x, y, z), seg)
def gate():
    A = []; k = Kit(); r = 2.6; zs = 4.2; n = 13; t = 1.25; D = 1.5
    for s in (-1, 1): # courses of big stones up to the springing, then voussoirs
        z = -.4; i = 0
        while z < zs - .05: h = min(.62, zs - z); j = R.uniform(-.03, .03); b(k, s * (r + t / 2 + .06 * (i % 2)), j, z, t + .1 * (i % 2), D + R.uniform(-.06, .06), h - .02, "stone", .05); z += h; i += 1
        b(k, s * (r + t / 2), 0, -.5, t + .7, D + .7, .7, "stone", .07); b(k, s * (r + t / 2 + .02), 0, zs - .12, t + .34, D + .3, .24, "stone", .05)
        b(k, s * (r - .012), 0, .3, .03, .16, zs - .4, "inlay", 0)
    for i in range(n):
        a = pi * (i + .5) / n; q = t * (1.18 if i == n // 2 else 1); c = (math.cos(a) * (r + q / 2), 0, zs + math.sin(a) * (r + q / 2)); k.box(c, (q, D + (.16 if i == n // 2 else 0), (r + .5) * pi / n - .03), "stone", (0, -a, 0), .05)
    k.tube([(math.cos(pi * i / 24) * (r - .0), 0, zs + math.sin(pi * i / 24) * (r - .0)) for i in range(25)], .06, "inlay", 6)
    A.append(k.done("gate", 12, 1)); k = Kit()
    for i in range(4): # four metres of causeway: kerbs and worn slabs
        for x in (-1.25, 0, 1.25): b(k, x + R.uniform(-.02, .02), -1.5 + i, -.2, 1.22, .97, .2 + R.uniform(-.012, .012), "slab", .02)
    for s in (-1, 1): b(k, s * 2.1, 0, -.5, .42, 3.96, .72, "stone", .04)
    b(k, 0, 0, -1.6, 4.4, 4, 1.4, "stone", 0); A.append(k.done("way", 8, .5)); return A
def grove():
    A = []; K = [Kit()]; k = K[0]; rnd = random.Random(3)
    def grow(p, d, L, r, n):
        q = p + d * L; m = p + d * L * .5 + Vector((rnd.uniform(-.1, .1), rnd.uniform(-.1, .1), .05)) * L; k.tube([p, m, q], lambda t: r * (1 - .35 * t), "bark", 7 if n > 2 else 5)
        if n == 0: k.lathe([(0, -.13), (.06, -.1), (.1, -.02), (.075, .06), (.02, .13), (0, .15)], "bud", q + d * .1, 9); return
        for i in range(3 if n > 1 else 2):
            a = rnd.random() * 6.28; s = d.cross(Vector((math.cos(a), math.sin(a), .3))).normalized(); grow(q, (d * .78 + s * .62 + Vector((0, 0, .16))).normalized(), L * rnd.uniform(.62, .78), r * .62, n - 1)
    grow(Vector((0, 0, -.2)), Vector((.04, 0, 1)), 2.1, .17, 4); A.append(k.done("lighttree", 6, .6)); return A
def glider():
    A = []; k = Kit() # the ramp: a trestle climbing towards -y, 16 m long
    L = 16
    for i in range(9): y = L / 2 - i * 2; h = .4 + 3.4 * (i / 8) ** 1.6; [k.tube([(s * 1.0, y, -.5), (s * .7, y, h)], .07, "wood", 6) for s in (-1, 1)]; b(k, 0, y, h - .06, 1.8, .14, .14, "wood"); (k.tube([(-1, y, .1), (.75, y, h - .1)], .035, "wood", 5) if h > 1 else None)
    P = [(L / 2 - i * .5, .4 + 3.4 * (i / 32) ** 1.6) for i in range(33)]
    for s in (-.62, .62): k.tube([(s, y, z + .1) for y, z in P], .06, "steel", 6)
    for y, z in P: b(k, 0, y, z + .02, 1.7, .16, .05, "wood")
    A.append(k.done("ramp", 8, .6)); k = Kit() # the glider, nose towards +y, wing 9 m
    for s in (-1, 1):
        for z, m in ((.42, 1), (1.55, 1)):
            k.grid([[(s * 4.5 * i / 10, y * (1 - .1 * (i / 10) ** 3) + .05, z + .09 * math.sin((.75 - y) / 1.5 * pi * .8) + .12 * (i / 10)) for y in (-.75, -.35, .05, .45, .75)][::s] for i in range(11)], [[(.45 * i, y) for y in (0, .4, .8, 1.2, 1.5)] for i in range(11)], "cloth")
            for y in (-.72, .72): k.tube([(0, y, z), (s * 4.5, y * .9 + .05, z + .12)], .025, "wood", 5)
        for i in (1.2, 2.7, 4.2): [k.tube([(s * i, y, .45), (s * i, y, 1.6)], .02, "wood", 5) for y in (-.6, .6)]; k.tube([(s * i, -.6, .45), (s * (i - 1.2), .6, 1.6)], .006, "rope", 3); k.tube([(s * i, .6, 1.6), (s * (i - 1.2), -.6, .45)], .006, "rope", 3)
        k.tube([(s * .35, -.7, .5), (s * .2, -3.3, .75)], .025, "wood", 5); k.tube([(s * .35, .9, .1), (s * .35, -.6, .12)], .03, "wood", 5); [k.tube([(s * .35, y, .1), (s * .35, y, .45)], .02, "wood", 5) for y in (-.5, .6)]
        k.grid([[(s * 1.2 * i / 4, y, .85) for y in (-3.8, -3.1)][::-s] for i in range(5)], [[(i * .3, y) for y in (0, .7)] for i in range(5)], "cloth")
    k.grid([[(0, -3.8 + .5 * j, .75 + .7 * i) for j in range(2)] for i in range(2)], [[(j * .5, i * .7) for j in range(2)] for i in range(2)], "cloth"); k.lathe([(0, -.1), (.12, -.08), (.12, .08), (0, .1)], "iron", (0, .3, .55), 12); A.append(k.done("glider", 8, .4)); return A
def gear(name, r, teeth, w, spokes):
    k = Kit(); n = teeth * 4; prof = []
    for i in range(n): a = 2 * pi * i / n; q = r if i % 4 in (1, 2) else r - .16 * min(1, r); prof.append((math.cos(a) * q, math.sin(a) * q))
    ri = r * .8; inn = [(math.cos(2 * pi * i / n) * ri, math.sin(2 * pi * i / n) * ri) for i in range(n)]
    k.grid([[(x, -w / 2, z) for x, z in prof], [(x, w / 2, z) for x, z in prof]], [[(i * .1, 0) for i in range(n)], [(i * .1, w) for i in range(n)]], "iron", True); k.grid([[(x, w / 2, z) for x, z in inn], [(x, -w / 2, z) for x, z in inn]], [[(i * .1, 0) for i in range(n)], [(i * .1, w) for i in range(n)]], "iron", True)
    for s in (1, -1): k.grid([[(x, s * w / 2, z) for x, z in (prof if s > 0 else inn)], [(x, s * w / 2, z) for x, z in (inn if s > 0 else prof)]], [[(x, z) for x, z in prof], [(x, z) for x, z in inn]], "iron", True)
    for i in range(spokes): a = 2 * pi * i / spokes; k.box((math.cos(a) * r * .48, 0, math.sin(a) * r * .48), (r * .74, w * .5, r * .09), "iron", (0, -a, 0), .01)
    k.lathe([(0, -w * .9), (r * .12, -w * .9), (r * .14, -w * .6), (r * .2, -w * .6), (r * .2, w * .6), (r * .14, w * .6), (r * .12, w * .9), (0, w * .9)], "brass", (0, 0, 0), 24, (pi / 2, 0, 0)); return k.done(name, 8, .3)
def works():
    A = [gear("gear_a", 2.6, 40, .34, 6), gear("gear_b", 1.45, 22, .34, 5), gear("gear_c", .8, 12, .4, 4)]; k = Kit() # an open iron hall that holds the wheels
    for x in (-6, 0, 6):
        for y in (0, 5): b(k, x, y, -.3, .34, .34, 7.4, "steel", .02); b(k, x, y, -.3, .8, .8, .5, "stone", .04); [k.tube([(x, y, 6), (x + s * 1.2, y, 7)], .06, "steel", 5) for s in (-1, 1)]
        k.tube([(x, 0, 7), (x, 2.5, 8.7), (x, 5, 7)], .1, "steel", 6); k.tube([(x, 0, 7), (x, 5, 7)], .07, "steel", 6)
    for y in (0, 5): b(k, 0, y, 6.95, 12.4, .26, .3, "steel", .02)
    b(k, 0, 2.5, 8.6, 12.6, .3, .2, "steel", .02); [b(k, x, 5.2, 1.4 + 1.3 * j, 5.5, .08, 1.15, "pane", 0) for x in (-3, 3) for j in range(4)]; b(k, 0, 5.2, -.2, 12, .3, 1.5, "stone", .02); A.append(k.done("ironhall", 8, .8)); return A
def market():
    A = []; k = Kit(); L = 5.4 # a flat-bottomed boat, its load, an awning on hoops
    secs = []
    for i in range(9): t = i / 8 * 2 - 1; w = .78 * (1 - abs(t) ** 3 * .75); lift = .42 * abs(t) ** 2.4; secs.append([(-w * .7, t * L / 2, lift - .12), (w * .7, t * L / 2, lift - .12), (w, t * L / 2, lift + .34), (w * .92, t * L / 2, lift + .35), (w * .62, t * L / 2, lift + .02), (-w * .62, t * L / 2, lift + .02), (-w * .92, t * L / 2, lift + .35), (-w, t * L / 2, lift + .34)])
    hull(k, secs[::-1], "hull"); [b(k, 0, y, .22, 1.2, .24, .04, "wood") for y in (-1.8, 1.7)]
    k.grid([[(math.cos(pi * j / 10) * .82, y, .4 + math.sin(pi * j / 10) * 1.15) for j in range(11)][::-1] for y in (-1.2, -.6, 0, .6, 1.1)], [[(j * .28, y) for j in range(11)] for y in (0, .6, 1.2, 1.8, 2.3)], "awning"); [k.tube([(math.cos(pi * j / 10) * .8, y, .38 + math.sin(pi * j / 10) * 1.13) for j in range(11)], .02, "wood", 5) for y in (-1.2, 0, 1.1)]
    for x, y in ((-.3, 1.5), (.25, 1.6), (0, 1.95), (-.25, -1.5), (.3, -1.55)): k.lathe([(0, 0), (.2, 0), (.27, .2), (.25, .22), (0, .2)], "crate", (x, y, .1), 12); [k.lathe([(0, 0), (.07, .02), (.08, .08), (0, .15)], "goods", (x + math.cos(a) * .12, y + math.sin(a) * .12, .28), 7) for a in (0, 1.3, 2.6, 3.9, 5.2)]
    k.tube([(0, -2.3, .5), (0, -2.35, 1.9), (0, -1.95, 2.05)], .02, "wood", 5); k.lathe([(0, .2), (.08, .18), (.12, .08), (.1, -.06), (0, -.1)], "lantern", (0, -1.95, 1.85), 12); A.append(k.done("boat", 10, .4)); k = Kit() # a jetty with stalls
    for i in range(22): b(k, 0, -5.25 + i * .5, .0, 2.6, .47, .06, "wood", .008)
    [b(k, s * 1.15, -5 + i * 2.5, -2, .16, .16, 2.9 if i % 2 else 2.2, "wood") for s in (-1, 1) for i in range(5)]; A.append(k.done("jetty", 8, .4)); k = Kit()
    for x in (-1.2, 1.2): [b(k, x, y, 0, .08, .08, 2.3, "wood") for y in (-.8, .8)]
    k.grid([[(-1.5 + 3 * i / 6, y, 2.62 - .5 * abs(y) + .03 * math.sin(i * 2)) for y in (-1.3, -.6, 0, .6, 1.3)] for i in range(7)][::-1], [[(.5 * i, y) for y in (0, .7, 1.3, 2, 2.6)] for i in range(7)][::-1], "awning"); b(k, 0, .1, .7, 2.3, 1.1, .06, "wood")
    for i in range(7): x = -.95 + i * .32; b(k, x, .1, .76, .28, .8, .12, "crate", .01); [k.lathe([(0, 0), (.06, .02), (.065, .07), (0, .12)], "goods", (x + R.uniform(-.07, .07), -.2 + .2 * q, .86), 7) for q in range(4)]
    k.lathe([(0, .2), (.09, .18), (.13, .08), (.11, -.06), (0, -.1)], "lantern", (0, -1.1, 1.95), 12); A.append(k.done("booth", 8, .5)); return A
def camp():
    A = []; k = Kit(); n = 8; W, H, L = 2.0, 2.7, 4.4 # a canvas tent with an open front towards +y, and its poles
    for s in (-1, 1): k.grid([[(s * W * (1 - j / n) ** .92, y, H * (j / n) + .05 * math.sin(j * 1.1 + y)) for j in range(n + 1)][::-s] for y in (-L / 2, -L / 4, 0, L / 4, L / 2)], [[(j * .4, y) for j in range(n + 1)] for y in (0, 1.1, 2.2, 3.3, 4.4)], "tent")
    k.grid([[(-W * (1 - j / n), -L / 2, H * j / n), (W * (1 - j / n), -L / 2, H * j / n)] for j in range(n + 1)], [[(0, j * .3), (4, j * .3)] for j in range(n + 1)], "canvasin")
    for s in (-1, 1): k.grid([[(s * (W * (1 - j / n)), L / 2, H * j / n), (s * (W * (1 - j / n) * .45 + .05), L / 2 + .12, H * j / n)][::-s] for j in range(n + 1)], [[(0, j * .3), (1, j * .3)] for j in range(n + 1)], "tent")
    [k.tube([(0, y, 0), (0, y, H + .25)], .04, "wood", 6) for y in (-L / 2 + .05, L / 2 - .05)]; [k.tube([(s * W * .5, y, H * .52), (s * W * 1.5, y * 1.1, -.05)], .01, "rope", 4) for s in (-1, 1) for y in (-L / 2, 0, L / 2)]; k.lathe([(0, .16), (.07, .14), (.1, .05), (.08, -.05), (0, -.08)], "lantern", (0, .6, 2.1), 12); b(k, 0, -.4, .02, 1.6, 2.2, .1, "cloth", .04); A.append(k.done("tent", 9, .8)); k = Kit()
    for i in range(7): a = 2 * pi * i / 7; k.tube([(math.cos(a) * .5, math.sin(a) * .5, .02), (math.cos(a) * .06, math.sin(a) * .06, .5)], .055, "log", 6)
    [k.lathe([(0, 0), (.14, .02), (.15, .12), (0, .17)], "rock", (math.cos(a) * .8, math.sin(a) * .8, -.03), 7) for a in [2 * pi * i / 11 for i in range(11)]]; k.lathe([(0, .02), (.34, .03), (.2, .2), (0, .3)], "ember", (0, 0, 0), 12); [k.tube([(math.cos(a) * 1.9 - math.sin(a) * .8, math.sin(a) * 1.9 + math.cos(a) * .8, .2), (math.cos(a) * 1.9 + math.sin(a) * .8, math.sin(a) * 1.9 - math.cos(a) * .8, .2)], .2, "log", 9) for a in (0, 1.6, 3.2, 4.7)]; A.append(k.done("fire", 9, .4)); k = Kit(); h = 7
    k.tube([(0, 0, -.3), (0, 0, h * .9)], lambda t: .16 * (1 - .85 * t), "bark", 6)
    for i in range(8):
        t = i / 7; z = h * (.14 + .76 * t); r = h * .27 * (1 - t) ** .85 + .12; m = 12; o = R.random() * 3; c = k.b.verts.new((0, 0, z + h * .16)); V = []
        for j in range(m): a = o + 2 * pi * j / m; q = r * (1 if j % 2 else .62) * R.uniform(.85, 1.12); V.append(k.b.verts.new((math.cos(a) * q, math.sin(a) * q, z - r * .28 * (1 if j % 2 else .2))))
        for j in range(m): k.face((V[j], V[(j + 1) % m], c), [(0, 0), (.5, 0), (.2, 1)], "pine")
    A.append(k.done("fir", 8, 1.2)); return A
def mills():
    A = []; k = Kit(); k.lathe([(2.1, -.3), (2.05, 0), (1.45, 6.2), (1.55, 6.25), (1.55, 6.45)], "plaster", (0, 0, 0), 20); k.lathe([(1.75, 6.4), (1.6, 6.9), (1.05, 7.6), (.4, 8.0), (0, 8.1)], "roof", (0, 0, 0), 20); b(k, 0, -1.98, 0, 1.0, .3, 2.0, "wood"); [b(k, x, -1.66 + .1 * j, 3 + 1.7 * j, .55, .2, .8, "pane") for j in range(2) for x in (0,)]
    k.tube([(0, 0, 6.95), (0, -2.35, 7.05)], .16, "wood", 8); A.append(k.done("mill", 10, 1)); k = Kit()
    for i in range(4):
        a = pi / 2 * i; c, s = math.cos(a), math.sin(a); P = lambda x, z, y=0: (x * c - z * s, y, x * s + z * c); k.tube([P(0, 0), P(0, 5.4)], .07, "wood", 5)
        k.grid([[P(.05 + .95 * u, 1.2 + 4.1 * v / 6, -.05 - .16 * u) for u in (0, .5, 1)] for v in range(7)], [[(u, v * .7) for u in (0, .5, 1)] for v in range(7)], "sail"); [k.tube([P(0, 1.2 + 4.1 * v / 6), P(1.0, 1.2 + 4.1 * v / 6, -.2)], .02, "wood", 4) for v in range(7)]; k.tube([P(1, 1.2, -.2), P(1, 5.3, -.2)], .02, "wood", 4)
    k.lathe([(0, -.3), (.2, -.25), (.24, 0), (.2, .2), (0, .25)], "brass", (0, 0, 0), 14, (pi / 2, 0, 0)); A.append(k.done("sails", 6, .4)); return A
def twins():
    rnd = random.Random(12); k = Kit()
    for s in (-1, 1): # two trunks that lean together, twine, and hold one crown
        T = [(s * 1.5, 0, -.3), (s * 1.05, .15 * s, .9), (s * .35, .35 * s, 2.0), (-s * .3, .1 * s, 3.0), (-s * .45, -.3 * s, 3.9), (s * .1, -.35 * s, 4.8), (s * .9, -.1, 5.9), (s * 1.9, .2, 7.0)]; k.tube(T, lambda t: .46 * (1.35 if t == 0 else 1 - .62 * t), "bark", 11)
        for i in range(5): a = i * 1.3 + (0 if s > 0 else .6); c = (s * 1.3 + math.cos(a) * 2.7, math.sin(a) * 2.5, 7.2 + 1.3 * rnd.random()); k.tube([(s * .9, -.1, 5.9 + .2 * i), (s * 1.1 + math.cos(a) * 1.2, math.sin(a) * 1.1, 6.7), c], lambda t: .19 * (1 - .75 * t), "bark", 6); leafball(k, c, 1.75, 230, .5, "leaf", rnd)
        k.tube([(s * 1.5, 0, 0), (s * 2.3, .4, -.1), (s * 3.1, .3, -.35)], lambda t: .3 * (1 - .8 * t), "bark", 7); k.tube([(s * 1.4, 0, .1), (s * 1.7, -.9, -.1), (s * 1.9, -1.7, -.35)], lambda t: .28 * (1 - .8 * t), "bark", 7)
    leafball(k, (0, 0, 8.7), 2.2, 420, .5, "leaf", rnd); A = [k.done("twins", 10, 2)]; k = Kit(); b(k, 0, 0, .42, 2.0, .42, .07, "bench", .02); [b(k, s * .8, 0, 0, .3, .38, .42, "stone", .04) for s in (-1, 1)]; A.append(k.done("bench", 8, .3)); return A
def rock():
    k = Kit(); me = bmesh.new(); bmesh.ops.create_icosphere(me, subdivisions=2, radius=1); mp = {}
    for v in me.verts: q = 1 + .22 * math.sin(v.co.x * 5 + v.co.y * 3) + .16 * math.sin(v.co.z * 7 + v.co.x * 2); mp[v] = k.b.verts.new((v.co.x * q, v.co.y * q * .8, max(v.co.z * q * .75, -.4)))
    for f in me.faces: k.face([mp[v] for v in f.verts], [(v.co.x, v.co.z) for v in f.verts], "rock")
    return [k.done("rock", 8, .8)]
clear(); A = [*gate(), *grove(), *glider(), *works(), *market(), *camp(), *mills(), *twins(), *rock()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "isles.glb")
