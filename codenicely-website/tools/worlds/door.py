"""The Open Door (/contact): a plastered front in morning sun, its door, and the hall behind.
    blender -b -P tools/worlds/door.py -- <sources> <out> kit|show
Metres, z up; the front is the plane y = 0 and faces -y (the visitor); pavement z = 0."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
MATS[:] = ["plaster", "stone", "pave", "door", "brass", "iron", "oak", "limb", "pane", "lamp", "clay", "leaf", "rose", "tile", "inner", "rug", "print", "book", "coir", "lawn", "paper", "soil"]
CX, HW, FL, SP, TOP = 1.9, .65, .34, 2.64, 6.4 # door: middle, half width, floor, spring of the arch; wall top
R_ = random.Random(12)

def wall(k, x0, x1, lo, hi, m, y=0, n=None, flip=False, rows=None):
    """A stretch of wall with a foot that may follow a curve."""
    n = n or max(2, round((x1 - x0) / .15)); P = []; U = []; f = lo if callable(lo) else (lambda x: lo); h = hi if callable(hi) else (lambda x: hi)
    r = rows or max(2, round((h((x0 + x1) / 2) - f((x0 + x1) / 2)) / .15))
    for i in range(r + 1): P.append([(x0 + (x1 - x0) * j / n, y, f(x0 + (x1 - x0) * j / n) + (h(x0 + (x1 - x0) * j / n) - f(x0 + (x1 - x0) * j / n)) * i / r) for j in range(n + 1)]); U.append([(p[0], p[2]) for p in P[-1]])
    if flip: P = [p[::-1] for p in P]; U = [u[::-1] for u in U]
    k.grid(P, U, m)
def flat(k, P, m):
    """A quad subdivided in both directions: P = four corners in order."""
    a, b, c, d = map(Vector, P); nu = max(1, round((b - a).length / .22)); nv = max(1, round((d - a).length / .22)); V = []; U = []
    for i in range(nv + 1): p = a.lerp(d, i / nv); q = b.lerp(c, i / nv); V.append([p.lerp(q, j / nu) for j in range(nu + 1)]); U.append([(j / nu * (b - a).length, i / nv * (d - a).length) for j in range(nu + 1)])
    k.grid(V, U, m)
def leaves(k, spots, size, m="leaf"):
    """Folded leaves: spots = (point, outward)."""
    for p, n in spots:
        p = Vector(p); n = Vector(n).normalized(); t = n.cross(Vector((R_.random() - .5, R_.random() - .5, R_.random() - .2))).normalized(); t = (t + n * (.25 + R_.random() * .5) + Vector((0, 0, -.25))).normalized(); s = t.cross(n).normalized(); u = s.cross(t).normalized(); l = size * (.7 + R_.random() * .6); w = l * .3; q = R_.random()
        a, b, c, d, f, e = [k.b.verts.new(v) for v in (p, p + t * l * .26 + s * w * .92 + u * w * .3, p + t * l * .62 + s * w * .8 + u * w * .2, p + t * l * .26 - s * w * .92 + u * w * .3, p + t * l * .62 - s * w * .8 + u * w * .2, p + t * l - u * w * .3)]
        for g, v in (((a, e, b), (0, 1, .3)), ((b, e, c), (.3, 1, .65)), ((a, d, e), (0, .3, 1)), ((d, f, e), (.3, .65, 1))): k.face(g, [(q, x) for x in v], m)
def ball(c, r, n): 
    o = []
    for i in range(n): z = 1 - 2 * (i + .5) / n; a = i * 2.39996; f = math.sqrt(1 - z * z); d = Vector((math.cos(a) * f, math.sin(a) * f, z)); o.append((Vector(c) + d * r * (.72 + .3 * R_.random()), d))
    return o

def front():
    k = Kit(); arch = lambda x: SP + math.sqrt(max(0, HW ** 2 - (x - CX) ** 2)); a, b = CX - HW, CX + HW; wx0, wx1, wz0, wz1 = 4.75, 5.95, 1.35, 3.15
    wall(k, -9, a, 0, TOP, "plaster"); wall(k, a, b, arch, TOP, "plaster", n=22); wall(k, b, wx0, 0, TOP, "plaster"); wall(k, wx1, 11, 0, TOP, "plaster"); wall(k, wx0, wx1, 0, wz0, "plaster"); wall(k, wx0, wx1, wz1, TOP, "plaster")
    # the thickness of the wall, seen in the doorway and the window
    D = .42; c = [(a, FL)] + [(a, FL + (SP - FL) * i / 8) for i in range(1, 9)] + [(CX - HW * math.cos(pi * i / 20), SP + HW * math.sin(pi * i / 20)) for i in range(1, 20)] + [(b, SP - (SP - FL) * i / 8) for i in range(0, 9)]
    k.grid([[(x, D * j / 3, z) for x, z in c] for j in range(4)][::-1], [[(i * .15, D * j / 3) for i in range(len(c))] for j in range(4)][::-1], "stone")
    for P in ([(wx0, 0, wz0), (wx0, D, wz0), (wx0, D, wz1), (wx0, 0, wz1)], [(wx1, D, wz0), (wx1, 0, wz0), (wx1, 0, wz1), (wx1, D, wz1)], [(wx0, D, wz1), (wx1, D, wz1), (wx1, 0, wz1), (wx0, 0, wz1)]): flat(k, P, "plaster")
    # dressed stone: plinth, jambs long and short, the arch and its key, a course above
    x = -9
    while x < 11:
        w = .8 + R_.random() * .7; x1 = min(x + w, 11)
        if x < a - .3 < x1: x1 = a - .3
        if not (x >= a - .31 and x < b + .3): k.box(((x + x1) / 2, -.02, .26), (x1 - x - .008, .09, .52), "stone", bev=.012, seg=2)
        x = x1 if not (abs(x1 - (a - .3)) < 1e-6) else b + .3
    k.box((1, -.05, 4.72), (20, .13, .1), "stone", bev=.02, seg=2); k.box((1, -.03, 4.62), (20, .08, .1), "stone", bev=.02, seg=2)
    n = 7; h = (SP - FL) / n
    for e in (-1, 1):
        for i in range(n): w = .3 if i % 2 else .2; k.box((CX + e * (HW + w / 2), -.03, FL + h * (i + .5)), (w, .13, h - .008), "stone", bev=.012, seg=2)
    m = 11
    for i in range(m):
        t0, t1 = pi * i / m + .006, pi * (i + 1) / m - .006; key = i == m // 2; r1 = HW + (.36 if key else .27 if i % 2 else .22); y = -.13 if key else -.095
        P = [(CX - math.cos(t) * r, SP + math.sin(t) * r) for r, t in ((HW, t0), (HW, (t0 + t1) / 2), (HW, t1), (r1, t1), (r1, (t0 + t1) / 2), (r1, t0))]; F = [k.b.verts.new((x, y, z)) for x, z in P]; B = [k.b.verts.new((x, .02, z)) for x, z in P]
        k.face(F[::-1], [(x, z) for x, z in P][::-1], "stone")
        for j in range(6): q = (j + 1) % 6; k.face([k.b.verts.new(v.co) for v in (F[j], F[q], B[q], B[j])], [(0, 0), (.2, 0), (.2, .1), (0, .1)], "stone")
    # steps, hollowed a little where people tread
    for w, d, z in ((2.5, .62, FL - .085), (3.1, .98, FL - .255)):
        N = 24; P = []; U = []
        dip = lambda u: -.012 * math.exp(-((u - .5) / .16) ** 2)
        prof = [(0, -.085), (0, .055), (.012, .078), (.03, .085), (d, .085)]
        for y, zz in prof: P.append([(CX + (j / N - .5) * w, -.02 - d + y + .0, z + zz + (dip(j / N) if zz > .05 else 0)) for j in range(N + 1)]); U.append([(j / N * w, y + zz) for j in range(N + 1)])
        k.grid(P, U, "stone")
        for e in (-1, 1): X = CX + e * w / 2; v = [k.b.verts.new(p) for p in ((X, -.02 - d, z - .085), (X, 0, z - .085), (X, 0, z + .085), (X, -.02 - d + .03, z + .085), (X, -.02 - d, z + .055))]; k.face(v[::e], [(p.co.y, p.co.z) for p in v][::e], "stone")
    k.box((CX, .2, FL - .05), (1.32, .52, .1), "stone", bev=.006) # the sill you step over
    # window: frame, glass, shutters folded back
    for x in (wx0 + .03, (wx0 + wx1) / 2, wx1 - .03): k.box((x, .2, (wz0 + wz1) / 2), (.05, .05, wz1 - wz0), "oak", bev=.004)
    for z in (wz0 + .03, wz0 + .62, wz0 + 1.2, wz1 - .03): k.box(((wx0 + wx1) / 2, .2, z), (wx1 - wx0, .045, .045), "oak", bev=.004)
    flat(k, [(wx0, .21, wz0), (wx1, .21, wz0), (wx1, .21, wz1), (wx0, .21, wz1)], "pane"); k.box(((wx0 + wx1) / 2, -.06, wz0 - .05), (1.5, .26, .1), "stone", bev=.014, seg=2)
    for e, x in ((-1, wx0 - .33), (1, wx1 + .33)):
        for dx in (-.27, .27): k.box((x + dx, -.045, (wz0 + wz1) / 2), (.07, .04, wz1 - wz0 + .06), "door", bev=.005)
        for z in (wz0, (wz0 + wz1) / 2, wz1): k.box((x, -.045, z), (.5, .038, .07), "door", bev=.005)
        for i in range(38):
            z = wz0 + .07 + i * (wz1 - wz0 - .1) / 38
            if abs(z - (wz0 + wz1) / 2) > .05: k.box((x, -.045, z), (.48, .01, .036), "door", (.6, 0, 0), bev=0)
    # fanlight: bars like a rising sun
    for i in range(1, 7): t = pi * i / 7; k.tube([(CX - math.cos(t) * .2, .26, SP + .03 + math.sin(t) * .2), (CX - math.cos(t) * .64, .26, SP + .03 + math.sin(t) * .6)], .012, "door", 6)
    k.tube([(CX - math.cos(pi * i / 16) * .2, .26, SP + .03 + math.sin(pi * i / 16) * .2) for i in range(17)], .013, "door", 6); k.tube([(CX - math.cos(pi * i / 24) * .628, .26, SP + .03 + math.sin(pi * i / 24) * .6) for i in range(25)], .026, "door", 8); k.box((CX, .26, SP + .01), (1.3, .1, .09), "door", bev=.012, seg=2)
    P = [k.b.verts.new((CX - math.cos(pi * i / 24) * .63, .262, SP + .04 + math.sin(pi * i / 24) * .6)) for i in range(25)]; k.face(P, [(v.co.x, v.co.z) for v in P], "pane")
    for e in (-1, 1): k.box((CX + e * (HW - .018), .26, (FL + SP) / 2), (.036, .1, SP - FL), "door", bev=.005)
    # lantern
    lx, lz = 2.98, 2.72; k.box((lx, -.02, lz), (.09, .03, .3), "iron", bev=.008); k.tube([(lx, -.03, lz + .06), (lx, -.12, lz + .16), (lx, -.24, lz + .13), (lx, -.26, lz + .05)], .009, "iron", 8); k.tube([(lx, -.03, lz - .08), (lx, -.14, lz - .02), (lx, -.2, lz + .08)], .006, "iron", 7)
    k.lathe([(.0, .06), (.02, .055), (.03, .03), (.095, -.02), (.1, -.03), (.092, -.035)], "iron", (lx, -.26, lz), 6); k.lathe([(.055, -.31), (.06, -.33), (.03, -.345), (.012, -.37), (0, -.375)], "iron", (lx, -.26, lz), 6)
    for i in range(6): t = 2 * pi * i / 6; k.tube([(lx + math.cos(t) * .09, -.26 + math.sin(t) * .09, lz - .03), (lx + math.cos(t) * .056, -.26 + math.sin(t) * .056, lz - .32)], .005, "iron", 5)
    k.lathe([(.0, -.31), (.012, -.3), (.013, -.18), (.0, -.15)], "lamp", (lx, -.26, lz), 10)
    # letters go here, and boots there
    k.box((CX, -.29, FL + .008), (.82, .44, .022), "coir", bev=.005)
    k.tube([(3.35, -.42, 0), (3.35, -.42, .16), (3.45, -.42, .2), (3.62, -.42, .2), (3.72, -.42, .16), (3.72, -.42, 0)], .011, "iron", 8); k.box((3.535, -.42, .1), (.37, .008, .05), "iron", bev=0)
    # a bench under the window
    for i in range(4): k.box((5.4, -.42 - i * .1, .46), (1.7, .085, .035), "oak", bev=.006)
    for i in range(3): k.box((5.4, -.3 + .01 * i, .64 + i * .13), (1.7, .03, .09), "oak", (.14, 0, 0), bev=.006)
    for x in (4.68, 6.12):
        for y in (-.36, -.7): k.box((x, y, .22), (.06, .06, .44), "oak", bev=.006)
        k.box((x, -.27, .5), (.06, .05, 1.0), "oak", (.1, 0, 0), bev=.006); k.box((x, -.52, .66), (.06, .5, .035), "oak", bev=.008)
    return k.done("front", 36, .9)

def pavement():
    k = Kit(); y = -1.02; row = 0
    while y > -8:
        d = .42 + R_.random() * .16; x = -9 + (row % 2) * .4 - R_.random() * .4
        while x < 11: w = .5 + R_.random() * .6; k.box((x + w / 2, y - d / 2, -.03 + R_.random() * .006), (w - .012, d - .012, .06), "pave", ((R_.random() - .5) * .008, (R_.random() - .5) * .008, 0), bev=.007); x += w
        y -= d; row += 1
    for i in range(int(20 / .9)): k.box((-9 + i * .9 + .45, -.5, -.03), (.888, 1.03, .06), "pave", (0, 0, 0), bev=.007)
    flat(k, [(-9, -8, -.055), (11, -8, -.055), (11, 0, -.055), (-9, 0, -.055)], "soil")
    # grass between the stones, where nobody walks
    S = [((R_.uniform(-9, 11), R_.uniform(-7, -.9), -.01), (R_.random() - .5, R_.random() - .5, 1.4)) for _ in range(900)]; leaves(k, [s for s in S if abs(s[0][0] - CX) > .9 or s[0][1] < -3], .05)
    return k.done("pavement", 20, .3)

def pots():
    k = Kit()
    for x, y, s in ((.42, -.5, 1), (3.98, -.52, .82)):
        k.lathe([(0, 0), (.17, 0), (.19, .012), (.245, .34), (.27, .36), (.285, .38), (.285, .44), (.27, .455), (.25, .455), (.245, .4), (0, .39)], "clay", (x, y, 0), 36)
        k.lathe([(.245, .395), (.1, .41), (0, .415)], "soil", (x, y, 0), 18); k.tube([(x, y, .4), (x + .015, y, .8), (x - .01, y + .01, 1.15)], lambda t: .026 - .006 * t, "limb", 8)
        for i in range(9): a = i * 2.4; k.tube([(x, y, 1.0 + i * .02), (x + math.cos(a) * .2 * s, y + math.sin(a) * .2 * s, 1.25 + i * .05)], .008, "limb", 5)
        leaves(k, ball((x, y, 1.36), .36 * s, 720) + ball((x, y, 1.36), .25 * s, 160), .085); leaves(k, [((x + math.cos(i) * .2 * R_.random(), y + math.sin(i) * .2 * R_.random(), .42), (math.cos(i), math.sin(i), 1)) for i in range(60)], .07)
    return k.done("pots", 18, .35)

def climber():
    k = Kit(); lines = [[(3.62, -.05, 0), (3.56, -.07, .7), (3.68, -.06, 1.5), (3.5, -.07, 2.3), (3.55, -.07, 3.0), (3.25, -.1, 3.45), (2.75, -.13, 3.7), (2.1, -.16, 3.72), (1.45, -.12, 3.66), (.95, -.08, 3.42)], [(3.55, -.07, 3.0), (3.9, -.07, 3.5), (4.5, -.07, 3.75), (5.4, -.09, 3.7), (6.3, -.08, 3.85), (7.4, -.07, 3.7)], [(3.9, -.07, 3.5), (3.95, -.07, 4.1), (3.6, -.09, 4.45)], [(1.45, -.12, 3.66), (1.2, -.09, 3.95), (.7, -.07, 4.05)]]
    S = []; B = []
    for l in lines:
        pts = [];
        for a, b in zip(l, l[1:]):
            for i in range(8): t = i / 8; pts.append(Vector(a).lerp(Vector(b), t) + Vector((math.sin(len(pts) * .8) * .02, 0, math.cos(len(pts) * .67) * .02)))
        pts.append(Vector(l[-1])); k.tube(pts, lambda t: .019 - .013 * t, "limb", 7)
        for i, p in enumerate(pts):
            f = min(1, max(.12, (p.z - 1.2) / 1.6))
            for _ in range(int(30 * f)): o = Vector(((R_.random() - .5) * .52 * f + .0, -.02 - R_.random() * .17 * f, (R_.random() - .58) * .5 * f)); S.append((p + o, Vector((o.x, -.4, .2 + o.z))))
            if f > .6 and R_.random() < .42: B.append(p + Vector(((R_.random() - .5) * .36, -.13 - R_.random() * .1, (R_.random() - .6) * .36)))
    leaves(k, S, .075)
    for c in B: # a rose is petals folded round each other
        r = .026 + R_.random() * .016
        for ring, (n, R, up) in enumerate(((4, .35, .9), (5, .7, .55), (6, 1.05, .2))):
            for i in range(n):
                a = 2 * pi * i / n + ring * .6; d = Vector((math.cos(a), -.5 * up - .2, math.sin(a))).normalized(); s = Vector((-math.sin(a), 0, math.cos(a))); w = r * .62; q = c + d * r * R * .4; e = c + d * r * R + Vector((0, -r * up, 0)); o = R_.random() * .3 + ring * .2
                v = [k.b.verts.new(p) for p in (q - s * w * .5, q + s * w * .5, e + s * w, e + d * r * .25, e - s * w)]; k.face(v, [(o, 0)] * 5, "rose")
    print("BLOOMS", len(B)); return k.done("climber", 16, .3)

def leaf():
    """The left leaf of the door: hinged on x = 0, closing towards +x, outside towards -y."""
    k = Kit(); w, h, t = HW - .038, SP - FL - .04, .055
    for x in (.055, w - .055): k.box((x, 0, h / 2), (.11, t, h), "door", bev=.004)
    for z, d in ((.13, .26), (.86, .13), (1.5, .1), (h - .06, .12)): k.box((w / 2, 0, z), (w - .2, t - .002, d), "door", bev=.004)
    for z0, z1 in ((.26, .795), (.925, 1.45), (1.55, h - .12)):
        z, d = (z0 + z1) / 2, z1 - z0; k.box((w / 2, 0, z), (w - .22, .018, d), "door", bev=0)
        for y in (-1, 1): k.box((w / 2, y * .013, z), (w - .3, .016, d - .1), "door", bev=.014, seg=2)
        for y in (-1, 1): # the moulding that holds each panel
            for x in (.118, w - .118): k.box((x, y * .02, z), (.016, .018, d), "door", bev=.006, seg=2)
            for zz in (z0 + .008, z1 - .008): k.box((w / 2, y * .02, zz), (w - .22, .018, .016), "door", bev=.006, seg=2)
    k.box((w / 2, -.031, .13), (w - .04, .004, .2), "brass", bev=.001)
    for z in (.3, 1.1, h - .3): k.lathe([(.011, -.05), (.011, .05), (0, .056)], "brass", (0, -.024, z), 10)
    return k, w

def leaves_():
    k, w = leaf(); k.box((w - .055, -.031, .86), (.055, .005, .24), "brass", bev=.0015); k.lathe([(0, 0), (.014, .0), (.012, .03), (.02, .042), (.031, .056), (.031, .066), (.02, .078), (0, .081)], "brass", (w - .055, -.03, .9), 24, (pi / 2, 0, 0)); k.lathe([(0, .0), (.007, .0), (.007, .004), (0, .005)], "iron", (w - .055, -.033, .8), 12, (pi / 2, 0, 0)); a = k.done("leaf_a", 24, .2)
    k, w = leaf(); k.box((w / 2, -.032, .86), (.27, .008, .075), "brass", bev=.003); k.box((w / 2, -.037, .86), (.21, .004, .032), "iron", bev=.001); k.lathe([(0, 0), (.036, 0), (.034, .008), (.016, .016), (0, .02)], "brass", (w / 2, -.028, 1.5), 24, (pi / 2, 0, 0)); b = k.done("leaf_b", 24, .2)
    k = Kit(); k.tube([(math.sin(t) * .052, -.004, -.05 + math.cos(t) * .052) for t in [2 * pi * i / 30 for i in range(30)]], lambda t: .0065 + .004 * math.cos(2 * pi * (t - .5)) ** 3, "brass", 10, True); k.lathe([(0, -.014), (.012, -.01), (.014, 0), (.012, .01), (0, .014)], "brass", (0, -.004, -.103), 14); c = k.done("knocker")
    return [a, b, c]

def hall():
    k = Kit(); x0, x1, y0, y1, zc = -.7, 4.5, .42, 11.5, 3.75
    flat(k, [(x0, y0, FL), (x1, y0, FL), (x1, y1, FL), (x0, y1, FL)], "tile"); flat(k, [(x0, y1, zc), (x1, y1, zc), (x1, y0, zc), (x0, y0, zc)], "inner")
    flat(k, [(x0, y0, FL), (x0, y1, FL), (x0, y1, zc), (x0, y0, zc)], "inner"); flat(k, [(x1, y1, FL), (x1, y0, FL), (x1, y0, zc), (x1, y1, zc)], "inner")
    for a, b in ((x0, CX - HW), (CX + HW, x1)): flat(k, [(b, y0, FL), (a, y0, FL), (a, y0, zc), (b, y0, zc)], "inner")
    g0, g1, gz = .5, 3.3, 3.05 # the way out to the garden
    for P in ([(x0, y1, FL), (g0, y1, FL), (g0, y1, zc), (x0, y1, zc)], [(g1, y1, FL), (x1, y1, FL), (x1, y1, zc), (g1, y1, zc)], [(g0, y1, gz), (g1, y1, gz), (g1, y1, zc), (g0, y1, zc)]): flat(k, P, "inner")
    for x in (g0 + .03, 1.15, 2.65, g1 - .03): k.box((x, y1, (FL + gz) / 2), (.06, .07, gz - FL), "oak", bev=.004)
    for z in (2.62, gz - .03): k.box((CX, y1, z), (g1 - g0, .06, .06), "oak", bev=.004)
    for x in (.84, 2.96):
        for z in (FL + .12, 1.2, 1.9): k.box((x, y1, z), (.64, .05, .045 if z > .6 else .24), "oak", bev=.004)
    for x in (1.15, 2.65): # the garden doors, folded right back
        for q in (.05, .7): k.box((x, y1 + q, 1.47), (.045, .055, 2.24), "oak", bev=.004)
        for z in (.48, 1.2, 1.9, 2.57): k.box((x, y1 + .375, z), (.04, .62, .045 if z > .6 else .24), "oak", bev=.004)
    for i in range(7): k.box((CX, 1.2 + i * 1.6, zc - .09), (x1 - x0, .16, .18), "oak", bev=.012) # beams
    for X, e in ((x0, 1), (x1, -1)): # dado, rail and skirting
        k.box((X + e * .012, (y0 + y1) / 2, 1.42), (.045, y1 - y0, .055), "door", bev=.008); k.box((X + e * .012, (y0 + y1) / 2, FL + .09), (.035, y1 - y0, .18), "door", bev=.006)
        for i in range(14): k.box((X + e * .006, y0 + .4 + i * .79, .98), (.022, .1, .82), "door", bev=.006)
        flat(k, [(X + e * .004, y0, FL), (X + e * .004, y1, FL), (X + e * .004, y1, 1.4), (X + e * .004, y0, 1.4)][::e], "door")
    # left: a side table, hooks with a coat's worth of space, an umbrella
    k.box((-.42, 2.4, 1.12), (.42, 1.3, .035), "oak", bev=.006)
    for y in (1.82, 2.98):
        for x in (-.6, -.25): k.lathe([(.022, 0), (.026, .1), (.018, .3), (.026, .74), (.028, .77)], "oak", (x, y, FL), 10)
    k.lathe([(0, 0), (.05, 0), (.075, .05), (.085, .12), (.06, .2), (.035, .24), (.045, .27), (.038, .27), (.03, .24), (0, .2)], "clay", (-.42, 2.05, 1.138), 28); leaves(k, [((-.42 + math.cos(i * 2.4) * .05, 2.05 + math.sin(i * 2.4) * .05, 1.4 + R_.random() * .22), (math.cos(i * 2.4), math.sin(i * 2.4), .9)) for i in range(150)], .1)
    for i in range(3): k.box((-.44, 2.62, 1.15 + i * .034), (.2 - i * .015, .27 - i * .02, .032), "book", (0, 0, i * .2), bev=.003)
    k.box((-.67, 4.6, 2.05), (.03, 1.5, .12), "oak", bev=.006)
    for i in range(5): k.tube([(-.655, 4.05 + i * .28, 2.05), (-.58, 4.05 + i * .28, 2.03), (-.565, 4.05 + i * .28, 2.09)], .008, "brass", 7)
    # prints on the walls: colour only
    for x, e, y, z, w, h in ((x0, 1, 2.4, 2.3, .9, 1.1), (x0, 1, 6.6, 2.35, 1.5, 1.1), (x1, -1, 2.2, 2.35, 1.1, 1.3)): k.box((x + e * .03, y, z), (.04, w, h), "oak", bev=.005); flat(k, [(x + e * .052, y - w * .44, z - h * .44), (x + e * .052, y + w * .44, z - h * .44), (x + e * .052, y + w * .44, z + h * .44), (x + e * .052, y - w * .44, z + h * .44)][::e], "print")
    # right: shelves
    for z in (.52, .98, 1.44, 1.9, 2.36, 2.8): k.box((x1 - .17, 6.2, z), (.32, 4.6, .03), "oak", bev=.003)
    for i in range(6): k.box((x1 - .17, 3.92 + i * .912, 1.66), (.32, .03, 2.3), "oak", bev=.003)
    for z in (.535, .995, 1.455, 1.915, 2.375):
        y = 3.98
        while y < 8.4:
            q = R_.random(); w = .025 + .03 * R_.random()
            if q < .84: h = .24 + .12 * R_.random(); k.box((x1 - .17, y + w / 2, z + h / 2), (.21, w - .002, h), "book", bev=0)
            elif q < .9: w = .2; k.lathe([(0, 0), (.06, 0), (.08, .06), (.05, .16), (.03, .2), (.036, .22)], "clay", (x1 - .17, y + .1, z), 16)
            else: w = .16
            y += w
    # the long table, laid for a talk
    k.box((1.75, 6.2, 1.09), (1.05, 3.4, .05), "oak", bev=.008, seg=2)
    for x in (1.36, 2.14):
        for y in (4.7, 7.7): k.box((x, y, FL + .36), (.075, .075, .72), "oak", bev=.006)
    k.box((1.75, 6.2, .52), (.07, 2.9, .07), "oak", bev=.006)
    for e in (-1, 1):
        for i in range(3):
            x, y = 1.75 + e * .72, 5.2 + i * 1.0; k.box((x, y, .8), (.42, .42, .035), "oak", bev=.012, seg=2)
            for dx in (-.17, .17):
                for dy in (-.17, .17): k.tube([(x + dx, y + dy, .79), (x + dx * 1.15, y + dy * 1.15, FL)], .015, "oak", 7)
            for dy in (-.17, -.06, .06, .17): k.tube([(x + e * .17, y + dy, .81), (x + e * .23, y + dy, 1.18)], .009, "oak", 6)
            k.box((x + e * .235, y, 1.2), (.028, .44, .07), "oak", (0, e * .12, 0), bev=.01, seg=2)
    for x, y, a in ((1.5, 5.25, .1), (2.0, 6.15, -.2), (1.5, 7.1, .15)): k.sheet((x, y, 1.115), (.21, .297), "inner", a); k.sheet((x + .04, y + .05, 1.1165), (.21, .297), "inner", a + .25)
    for x, y in ((1.75, 5.7), (2.05, 5.35), (1.45, 6.55)): k.lathe([(0, 0), (.03, 0), (.038, .02), (.04, .08), (.036, .08), (.034, .02), (0, .012)], "clay", (x, y, 1.115), 20)
    k.lathe([(0, 0), (.09, 0), (.15, .05), (.16, .08), (.15, .08), (.13, .05), (0, .02)], "clay", (1.75, 6.45, 1.115), 30)
    for y in (2.6, 5.4, 7.2): # pendants
        k.tube([(1.75, y, zc), (1.75, y, 2.62)], .005, "iron", 5); k.lathe([(0, .16), (.02, .155), (.03, .12), (.07, .1), (.17, .03), (.2, -.02), (.195, -.022), (.165, .02), (.06, .085), (0, .09)], "iron", (1.75, y, 2.5), 32); k.lathe([(0, -.03), (.025, -.022), (.036, 0), (.03, .03), (.014, .06), (0, .062)], "lamp", (1.75, y, 2.51), 16)
    k.sheet((1.75, 2.7, FL + .004), (1.1, 3.0), "rug", 0, lambda u, v: .003 * math.sin(v * 40), n=(8, 40))
    return k.done("hall", 24, 1.2)

def garden():
    k = Kit(); 
    for x, y, r, w in ((.3, 18.4, .115, .06), (3.9, 21.2, .15, -.12)):
        rings = []; U = []
        for i in range(15):
            z = 4.2 * (i / 14) ** 1.25; g = r * (1 + 1.1 * math.exp(-z * 4.5) - .08 * z); cx = x + w * math.sin(z * .9); ring = []
            for j in range(17): a = 2 * pi * j / 16; h = g * (1 + .07 * math.sin(a * 5 + z * .8) + .22 * math.exp(-z * 3) * math.sin(a * 4)); ring.append((cx + math.cos(a) * h, y + math.sin(a) * h, z + .28))
            rings.append(ring); U.append([(j / 16, z / 1.1) for j in range(17)])
        k.grid(rings, U, "limb")
        for t, a, l in ((2.6, .4, 1.3), (3.0, 2.6, 1.2), (3.3, 4.4, 1.0)): p = (x + w * math.sin(t * .9), y, t + .28); k.tube([p, (p[0] + math.cos(a) * l * .5, y + math.sin(a) * l * .5, p[2] + .5), (p[0] + math.cos(a) * l, y + math.sin(a) * l, p[2] + .75)], r * .34, "limb", 7)
    k.grid([[(-9 + 22 * i / 10, 11.5 + 24 * j / 10, .3 + .12 * math.sin(i * 1.3) * min(1, j / 3)) for i in range(11)] for j in range(11)], [[(i * 2.2, j * 2.4) for i in range(11)] for j in range(11)], "lawn")
    y = 11.75
    while y < 21: d = .5 + R_.random() * .2; k.box((CX + .12 * math.sin(y) - .05 * (y - 11), y + d / 2, .335), (1.25 + R_.random() * .2, d - .04, .05), "pave", (0, 0, (R_.random() - .5) * .08), bev=.012); y += d
    k.box((-.05, 15.4, .74), (.42, 1.5, .05), "oak", bev=.008); k.box((-.28, 15.4, 1.0), (.04, 1.5, .34), "oak", bev=.008)
    for q in (14.8, 16.0): k.box((-.05, q, .53), (.36, .07, .4), "oak", bev=.006)
    return k.done("garden", 10, 1)
def table():
    """Where the path ends: a table for two under the trees, a drawing on it. 0 = the table's middle, on the grass."""
    k = Kit()
    for i in range(5): k.box((0, -.36 + i * .18, .75), (1.7, .172, .035), "oak", bev=.005)
    for x in (-.74, .74):
        for y in (-.34, .34): k.box((x, y, .37), (.07, .07, .74), "oak", bev=.006)
        k.box((x, 0, .69), (.05, .64, .08), "oak", bev=.004)
    for y in (-.34, .34): k.box((0, y, .69), (1.42, .03, .08), "oak", bev=.004)
    k.sheet((-.1, .0, .7685), (.98, .66), "paper", rot=.06, lift=lambda u, v: .012 * max(0, abs(u - .5) * 2 - .86) * 7, n=(20, 8))
    k.tube([(.44, -.3, .782), (.48, .36, .782)], .014, "paper", 10)
    for x, y in ((-.56, -.24), (.62, -.2)): # two cups on saucers
        k.lathe([(0, .0), (.055, .004), (.07, .012), (.066, .012), (.03, .008)], "inner", (x, y, .768), 26); k.lathe([(0, .012), (.024, .012), (.036, .03), (.041, .066), (.038, .066), (.033, .034), (0, .056)], "inner", (x, y, .768), 26)
        k.tube([(x + .038, y, .826), (x + .062, y, .82), (x + .06, y, .796), (x + .036, y, .79)], .005, "inner", 7)
    k.tube([(-.66, .1, .776), (-.5, .16, .776)], .0045, "door", 6); k.box((-.6, .27, .79), (.2, .14, .04), "book", (0, 0, .3), bev=.004)
    for X, Y, r in ((-.55, -.86, .25), (.6, -.9, -.12)): # two chairs, one drawn back for you
        c, s = math.cos(r), math.sin(r); P = lambda x, y, z: (X + x * c - y * s, Y + x * s + y * c, z)
        k.box(P(0, 0, .45), (.42, .4, .03), "oak", (0, 0, r), bev=.008)
        for x in (-.18, .18):
            k.box(P(x, .17, .22), (.035, .035, .44), "oak", (0, 0, r), bev=.004); k.box(P(x, -.18, .45), (.035, .035, .9), "oak", (0, 0, r), bev=.004)
        for z in (.62, .74, .86): k.box(P(0, -.18, z), (.36, .018, .055), "oak", (0, 0, r), bev=.004)
    return k.done("table", 26, .4)
def bush():
    """One round of leaves; the garden and the bough are many of it."""
    k = Kit(); leaves(k, ball((0, 0, 0), 1, 900), .15); return k.done("bush", 24, 1)
def bough():
    """The tree behind the visitor: only its shade is ever seen. Open, so that most of the sun comes through."""
    k = Kit(); S = []
    for i in range(17):
        a = i * 2.4; r = math.sqrt((i + .5) / 17); S += ball((math.cos(a) * r * 5.2, math.sin(a) * r * 2.9, R_.uniform(-1, 1)), .34 + R_.random() * .3, 34)
    leaves(k, S, .22); k.tube([(-5, 0, 0), (-2, .3, .2), (1, -.2, .1), (4.6, .5, .3)], .035, "limb", 6); return k.done("bough")

clear(); A = [front(), pavement(), pots(), climber(), *leaves_()]; H = [hall(), garden(), table(), bush(), bough()]
if STEP == "kit": export(A + H, "door.glb")
else:
    for o, x, r in ((A[4], CX - HW + .036, 0), (A[5], CX + HW - .036, 0)): o.location = (x, .26, FL + .02)
    A[5].scale.x = -1; A[4].rotation_euler.z = .9; H[4].location = (-3.5, -5.5, 7); s = gpu(); s.cycles.samples = 40; s.render.resolution_x, s.render.resolution_y = 1500, 850
    C = {"plaster": (.72, .62, .48), "stone": (.55, .5, .42), "pave": (.4, .37, .33), "door": (.028, .07, .054), "brass": (.6, .42, .16), "iron": (.03, .03, .03), "oak": (.3, .18, .09), "limb": (.14, .09, .06), "pane": (.03, .04, .05), "lamp": (1, .8, .5), "clay": (.5, .2, .1), "leaf": (.07, .14, .04), "rose": (.7, .15, .1), "tile": (.5, .45, .38), "inner": (.75, .66, .52), "rug": (.4, .1, .05), "print": (.6, .2, .1), "book": (.3, .12, .08), "coir": (.3, .19, .1), "soil": (.06, .045, .03), "lawn": (.1, .16, .04), "paper": (.8, .75, .65)}
    for n, c_ in C.items():
        m = bpy.data.materials[n]; m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = (*c_, 1); p.inputs["Roughness"].default_value = .3 if n in ("brass", "door") else .8; p.inputs["Metallic"].default_value = 1 if n == "brass" else 0
        if n == "lamp": p.inputs["Emission Color"].default_value = (1, .7, .4, 1); p.inputs["Emission Strength"].default_value = 20
    W = bpy.data.worlds.new("w"); s.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.55, .7, .95, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .7
    l = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); l.data.energy = 4; l.data.color = (1, .85, .65); l.data.angle = .009; l.rotation_euler = (Vector((0, 0, 0)) - Vector((-3.5, -5.5, 6))).to_track_quat("-Z", "Y").to_euler(); s.collection.objects.link(l)
    q = bpy.data.objects.new("q", bpy.data.lights.new("q", "AREA")); q.data.energy = 120; q.data.size = 3; q.location = (1.75, 6, 3.4); q.data.color = (1, .75, .5); s.collection.objects.link(q)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(cam); s.camera = cam; cam.data.clip_start = .05
    for i, (p, t, f) in enumerate((((-.1, -6.6, 1.75), (.2, 0, 2.0), 28), ((1.5, -.2, 1.85), (2.0, 8, 1.4), 22))):
        cam.location = p; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = f; s.render.filepath = f"{OUT}/show{i}.png"; bpy.ops.render.render(write_still=True)
