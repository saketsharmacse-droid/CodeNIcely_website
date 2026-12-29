"""The coast at Dubai: boats, the old houses with their wind towers, and the floors the new towers are made of."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["timber", "deck", "sail", "rope", "wall", "wood", "dark", "cloth", "stone", "bark", "leaf", "iron", "lamp", "slab", "glazing", "facade", "crown", "yellow", "white", "glass", "brass"]

def boat(k, L, beam, deep, high, sheer, m="timber", n=22, r=9, fine=.62):
    """An open hull, bow at +y. Returns the gunwale."""
    P = []; U = []; G = [[], []]
    for i in range(n + 1):
        t = i / n * 2 - 1; y = t * L / 2; b = beam / 2 * max(.0, 1 - abs(t) ** (2.6 if t < 0 else 1.9)) ** fine + .03; top = high + sheer * (max(0, t) ** 2 * 1.5 + max(0, -t) ** 3 * 1.1); bot = -deep * (1 - max(0, t) ** 5) * (1 - .5 * max(0, -t) ** 6); row = []; ur = []
        rake = .9 * max(0, t) ** 4
        for j in range(-r, r + 1):
            q = j / r; a = abs(q); x = b * (1 - (1 - a) ** 2.1) * (1 if q > 0 else -1 if q < 0 else 0); z = bot + (top - bot) * a ** 1.45; row.append((x, y + rake * a * 1.4, z)); ur.append((q * (top - bot + b), y))
        P.append(row); U.append(ur); G[0].append(Vector(row[0])); G[1].append(Vector(row[-1]))
    k.grid(P, U, m); k.grid([[(x * .965, y, z + .02) for x, y, z in p[::-1]] for p in P], [u[::-1] for u in U], m)
    for g in G: k.tube([p + Vector((0, 0, .02)) for p in g], .07 if L > 10 else .045, "wood", 6)
    return G
def dhow():
    k = Kit(); G = boat(k, 19, 5.6, .9, 1.75, 1.7)
    P = [[(x * .93, G[0][i].y, G[0][i].z - .5) for x in (G[0][i].x, G[0][i].x * .33, G[1][i].x * .33, G[1][i].x)] for i in range(23)]; k.grid(P, [[(p[0], p[1]) for p in r] for r in P], "deck")
    k.box((0, -6.6, 3.0), (3.2, 3.2, .12), "deck", bev=.02); [k.box((s * 1.5, y, 2.4), (.12, .12, 1.3), "wood", bev=.02) for s in (-1, 1) for y in (-8, -5.2)]
    for h in (3.35, 3.65): k.tube([(-1.55, -5.1, h), (-1.55, -8.1, h), (1.55, -8.1, h), (1.55, -5.1, h)], .035, "wood", 6)
    for i in range(9): a = i / 8; p = Vector((-1.55, -5.1, 3.05)).lerp(Vector((-1.55, -8.1, 3.05)), a); k.tube([p, p + Vector((0, 0, .6))], .03, "wood", 5); k.tube([(-p.x, p.y, 3.05), (-p.x, p.y, 3.65)], .03, "wood", 5)
    k.tube([(0, .8, .6), (0, 1.6, 11.4)], lambda t: .19 - .09 * t, "wood", 10) # mast, raked forward
    a, b = Vector((0, 8.6, 4.2)), Vector((0, -5.4, 16.4)); k.tube([a.lerp(b, t / 10) + Vector((0, 0, -.5 * math.sin(pi * t / 10))) for t in range(11)], lambda t: .05 + .09 * math.sin(pi * t), "wood", 8) # yard
    c = Vector((1.2, -7.4, 4.6)); n = 18; P = []; U = [] # the lateen sail, full of wind
    for i in range(n + 1):
        e = a.lerp(b, .03 + .94 * i / n) + Vector((0, 0, -.5 * math.sin(pi * i / n) - .12)); f = a.lerp(c, i / n) if i < n else c; f = a.lerp(c, .03 + .97 * i / n); r = []; u = []
        for j in range(n + 1): t = j / n; p = e.lerp(f, t); r.append((p.x + 1.9 * math.sin(pi * t) ** .8 * math.sin(pi * min(1, i / n * .9 + .08)), p.y, p.z)); u.append((p.y, p.z))
        P.append(r); U.append(u)
    k.grid(P, U, "sail")
    for q in ((1.6, -2, 2.2), (-1.6, -2, 2.2), (0, -7.8, 3.7)): k.tube([(0, 1.6, 11.3), q], .018, "rope", 4)
    k.tube([c, (.6, -8.3, 3.7)], .02, "rope", 4)
    for i, p in enumerate(((-.9, 3.2), (.8, 2.6), (.2, 4.1), (-.7, -.6), (.9, -1.2), (0, -2.4))): k.box((p[0], p[1], 1.75), (.8, .7, .6), "wood" if i % 2 else "cloth", (0, 0, i * .4), bev=.04, seg=2)
    k.lathe([(0, 0), (.32, .04), (.36, .4), (.3, .8), (.2, .86), (0, .86)], "brass", (-.6, 1.6, 1.4), 16); return k.done("dhow", 16, 1.2)
def abra():
    k = Kit(); G = boat(k, 8.6, 2.5, .4, .62, .45)
    P = [[(G[s][i].x * .9, G[0][i].y, .42) for s in (0, 1)] for i in range(23)]; k.grid(P, [[(p[0], p[1]) for p in r] for r in P], "deck")
    k.box((0, 0, .75), (.7, 4.6, .5), "wood", bev=.03); k.box((0, 0, 1.02), (.95, 4.8, .05), "deck", bev=.01)
    for s in (-1, 1):
        for y in (-2.5, -.9, .9, 2.5): k.tube([(s * 1.02, y, .6), (s * 1.0, y, 2.35)], .035, "wood", 6)
    P = [[(1.35 * math.sin(a), y, 2.35 + .3 * math.cos(a * 1.25)) for a in [(-1 + j / 5) for j in range(11)]] for y in (-3.1, -1.5, 0, 1.5, 3.1)]; k.grid(P, [[(p[0], p[1]) for p in r] for r in P], "cloth"); k.grid([r[::-1] for r in P], [[(p[0], p[1]) for p in r[::-1]] for r in P], "cloth")
    for s in (-1, 1): k.tube([(s * 1.13, y, 2.5) for y in (-3.1, 0, 3.1)], .035, "wood", 6); [k.lathe([(.05, .1), (.08, .05), (.09, -.12), (.03, -.16)], "lamp", (s * 1.05, y, 2.3), 8) for y in (-2.5, 2.5)]
    for s in (-1, 1): k.lathe([(.16, -.07), (.26, -.05), (.26, .05), (.16, .07)], "dark", (s * 1.28, .3, .5), 14, (0, pi / 2, 0))
    return k.done("abra", 16, .7)

def tower_of_wind(k, x, y, z, w=3.4, h=6.5):
    wallbox(k, x - w / 2, x + w / 2, y - w / 2, y + w / 2, z, z + h * .42)
    for a in range(4):
        c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][a]
        for i in range(5):
            o = (i / 4 - .5) * (w - .34); k.box((x + c * (w / 2 - .17) - s * o, y + s * (w / 2 - .17) + c * o, z + h * .68), (.34, .34, h * .54), "wall", bev=.03)
        for i in range(4):
            o = ((i + .5) / 4 - .5) * (w - .34); k.box((x + c * (w / 2 - .24) - s * o, y + s * (w / 2 - .24) + c * o, z + h * .46), (.16 if c else w / 4, .16 if s else w / 4, h * .1), "wall", bev=.02)
    k.box((x, y, z + h * .68), (w * .55, .1, h * .54), "dark", (0, 0, pi / 4), bev=0); k.box((x, y, z + h * .68), (w * .55, .1, h * .54), "dark", (0, 0, -pi / 4), bev=0)
    for q, e in ((.955, .0), (.985, .12), (1.02, .02)): k.box((x, y, z + h * q), (w + e, w + e, .24), "wall", bev=.04)
    for i in range(3):
        for s in (-1, 1): k.tube([(x - w / 2 - .5, y + (i - 1) * w * .3, z + h * (.44 + .0)), (x + w / 2 + .5, y + (i - 1) * w * .3, z + h * .44)], .055, "wood", 6)
def houses():
    """Two houses facing +x (the water). Footprint starts at x = 0 and goes back."""
    A = []; k = Kit(); wallbox(k, -9, 0, -7, 7, 0, 7.2)
    for y in (-5.2, -3.1, 3.1, 5.2): opening(k, 0, y, 4.3, 1.0, 1.7, 1); opening(k, 0, y, 1.0, .9, 1.4, 1)
    opening(k, 0, 0, .1, 1.7, 2.7, 1, True, False); [k.box((.05, s * .43, 1.45), (.07, .8, 2.6), "wood", bev=.02) for s in (-1, 1)]; [k.lathe([(0, .03), (.04, .02), (.05, 0)], "brass", (.09, s * (.16 + j * .18), .6 + i * .45), 8, (0, pi / 2, 0)) for s in (-1, 1) for i in range(5) for j in range(4)]
    k.box((1.0, 0, 3.75), (2.0, 5.4, .14), "wood", bev=.02); [k.tube([(1.8, y, 0), (1.8, y, 3.7)], .07, "wood", 7) for y in (-2.5, 2.5)]; [k.tube([(0, y, 3.62), (2.1, y, 3.62)], .05, "wood", 6) for y in (-2.2, -1.1, 0, 1.1, 2.2)]
    for i in range(11): k.box((-.05, -6.6 + i * 1.32, 7.45), (.3, .72, .55), "wall", bev=.05)
    k.box((.03, 0, 7.12), (.12, 14.1, .16), "wall", bev=.03); [k.tube([(-.3, y, 6.5), (.55, y, 6.42)], .06, "wood", 6) for y in [-6 + i * 1.5 for i in range(9)]]
    tower_of_wind(k, -3.2, -4.2, 7.0); A.append(k.done("house_a", 12, 1.4))
    k = Kit(); wallbox(k, -8, 0, -5, 5, 0, 4.6); wallbox(k, -8, -3, -5, 1.5, 4.6, 8.4)
    for y in (-3.4, -1.2, 3.5): opening(k, 0, y, 1.1, .95, 1.6, 1, y == 3.5)
    opening(k, 0, 1.3, .1, 1.3, 2.5, 1, False, False); k.box((.05, 1.3, 1.35), (.07, 1.25, 2.4), "wood", bev=.02)
    for y in (-3.6, -1.8, 0): opening(k, -3, y, 5.7, .9, 1.5, 1, True)
    for i in range(8): k.box((-.05, -4.6 + i * 1.32, 4.85), (.3, .72, .5), "wall", bev=.05)
    P = [[(2.6 * t, y, 3.5 - .8 * t - .16 * math.sin(pi * t) + .04 * math.sin(y * 5) * t) for t in (0, .25, .5, .75, 1)] for y in [-4.8 + i * .5 for i in range(9)]]; k.grid(P, [[(p[0], p[1]) for p in r] for r in P], "cloth"); k.grid([r[::-1] for r in P], [[(p[0], p[1]) for p in r[::-1]] for r in P], "cloth"); [k.tube([(2.55, y, 0), (2.55, y, 2.72)], .045, "wood", 6) for y in (-4.7, -.9)]
    for i in range(6): k.lathe([(0, 0), (.26, .02), (.34, .3), (.3, .55), (.16, .68), (.2, .76)], "crown" if i % 2 else "stone", (1.1 + .5 * (i % 2), -4.2 + i * .62, 0), 14)
    tower_of_wind(k, -5.8, -2.6, 8.2, 3.0, 5.6); A.append(k.done("house_b", 12, 1.4))
    k = Kit(); D = 10.0 # ten metres of quay
    k.box((-1.4, D / 2, .1), (3.0, D, 1.9), "stone", bev=.06, seg=2); k.box((.06, D / 2, 1.0), (.4, D, .22), "stone", bev=.04)
    for i in range(3): k.tube([(.32, 1.4 + i * 3.6, -1.5), (.32, 1.4 + i * 3.6, 1.6)], .13, "wood", 8); k.lathe([(.12, 0), (.12, .3), (.2, .36), (.18, .46), (0, .5)], "iron", (-.5, 3 + i * 3.4, 1.05), 12)
    k.tube([(.3, 1.4 + i * .8, .55 - .22 * math.sin(pi * i / 9 * 2 % pi)) for i in range(10)], .035, "rope", 5); A.append(k.done("quay", 10, 1)); return A
def bridge():
    """A footbridge over the creek, 30 m across, a shallow arch."""
    k = Kit(); n = 26
    for y in (-1.6, 1.6):
        k.tube([(-15 + 30 * i / n, y, 2.2 + 3.6 * math.sin(pi * i / n)) for i in range(n + 1)], .22, "white", 8); k.tube([(-15 + 30 * i / n, y, 1.4 + 9.0 * math.sin(pi * i / n)) for i in range(n + 1)], .26, "white", 8)
        for i in range(2, n - 1): k.tube([(-15 + 30 * i / n, y, 2.3 + 3.6 * math.sin(pi * i / n)), (-15 + 30 * i / n, y, 1.4 + 9.0 * math.sin(pi * i / n))], .028, "white", 5)
        k.tube([(-15 + 30 * i / n, y, 3.3 + 3.6 * math.sin(pi * i / n)) for i in range(n + 1)], .035, "white", 5)
    P = [[(-15 + 30 * i / n, y, 2.36 + 3.6 * math.sin(pi * i / n)) for y in (-1.6, 1.6)] for i in range(n + 1)]; k.grid(P, [[(p[1], p[0]) for p in r] for r in P], "deck"); k.grid([[(p[0], p[1], p[2] - .2) for p in r[::-1]] for r in P], [[(p[1], p[0]) for p in r[::-1]] for r in P], "white")
    return k.done("footbridge", 10, 1)
def floors():
    """One storey each, 3.6 m, floor plate at 0: three plans."""
    A = []
    def storey(name, loop, inset):
        k = Kit(); L = loop(1.0); I = loop(inset)
        hull(k, [[(*p, z) for p in l] for l, z in ((loop(.985), 0), (L, .06), (L, .46), (loop(.985), .52))], "slab"); hull(k, [[(*p, z) for p in I] for z in (.5, 3.62)], "glazing", False)
        for i in range(0, len(I), 2): x, y = I[i]; a = math.atan2(y, x); k.box((x * 1.01, y * 1.01, 2.05), (.14, .1, 3.1), "slab", (0, 0, a), bev=0)
        A.append(k.done(name, 8, 1.2))
    storey("floor_a", lambda q: [((13 * q - (1 - q) * 0) * math.cos(t) * (1 + .13 * math.cos(3 * t)), 13 * q * math.sin(t) * (1 + .13 * math.cos(3 * t))) for t in [2 * pi * i / 48 for i in range(48)]], .94)
    def sq(q):
        o = []; r = 3.4
        for cx, cy, a in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 3 * pi / 2)):
            for i in range(9): t = a + pi / 2 * i / 8; o.append((cx * (11 - r) * q + math.cos(t) * r * q, cy * (11 - r) * q + math.sin(t) * r * q))
        return o
    storey("floor_b", sq, .93)
    storey("floor_c", lambda q: [(17 * q * math.copysign(abs(math.cos(t)) ** .8, math.cos(t)), 8 * q * math.copysign(abs(math.sin(t)) ** .8, math.sin(t))) for t in [2 * pi * i / 44 for i in range(44)]], .93)
    k = Kit() # a tower crane, mast foot at 0
    for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1)): k.tube([(a, b, 0), (a, b, 26)], .14, "yellow", 4)
    for i in range(13): z = i * 2; [k.tube([(*p, z), (*q, z + 2)], .07, "yellow", 4) for p, q in (((1, 1), (-1, 1)), ((-1, 1), (-1, -1)), ((-1, -1), (1, -1)), ((1, -1), (1, 1)))]
    k.box((1.6, .4, 25.4), (1.6, 1.8, 2), "white", bev=.1); k.tube([(0, 0, 26), (0, 0, 33)], .2, "yellow", 5)
    for y, z in ((-.8, 27), (.8, 27), (0, 28.6)): k.tube([(-14, y, z), (42, y, z if z < 28 else 28)], .11, "yellow", 4)
    for i in range(28): x = -14 + i * 2; k.tube([(x, -.8, 27), (x + 1, 0, 28.5), (x + 2, .8, 27)], .05, "yellow", 3)
    k.tube([(0, 0, 33), (30, 0, 28.4)], .05, "iron", 4); k.tube([(0, 0, 33), (-13, 0, 28.4)], .05, "iron", 4); k.box((-12, 0, 25.8), (3, 1.8, 2.4), "stone", bev=.1); k.tube([(31, 0, 27), (31, 0, 13)], .04, "iron", 4); k.box((31, 0, 12.7), (.5, .3, .8), "yellow", bev=.1); A.append(k.done("crane", 6, 1)); return A
def city():
    """Quiet towers for the distance; uvs in metres."""
    A = []; k = Kit(); s = lambda a, b, z, p=.5: [(a * math.copysign(abs(math.cos(t)) ** p, math.cos(t)), b * math.copysign(abs(math.sin(t)) ** p, math.sin(t)), z) for t in [pi / 4 * .0 + 2 * pi * i / 28 for i in range(28)]]
    hull(k, [s(13 * q, 13 * q, z) for z, q in ((0, 1), (60, .98), (110, .82), (150, .5), (170, .2), (188, .03))], "facade"); A.append(k.done("spire")); k = Kit()
    hull(k, [s(15, 9, z, .3) for z in (0, 50, 96)], "facade"); hull(k, [s(12, 7, z, .3) for z in (96, 104)], "crown"); A.append(k.done("slab_tower")); k = Kit()
    hull(k, [[(x + (z / 120) ** 2 * 9 * 0, y * (1 - .75 * (z / 126) ** 2.2), z) for x, y, _ in s(10, 12, 0, .35)] for z in (0, 30, 60, 80, 96, 110, 120, 126)], "facade"); A.append(k.done("fin_tower")); return A
def yacht():
    k = Kit(); body(k, [(-7, 1.6, 2.0, .0, 1.5), (-3, 1.7, 2.2, -.1, 1.6), (2, 1.4, 2.0, -.1, 1.8), (5, .7, 1.2, .1, 2.0), (6.8, .12, .25, .8, 2.15), (7.2, .04, .08, 1.4, 2.15)], "white", .12)
    cabin(k, [(1.6, -4.6, 1.6, 1.6, 1.1), (2.5, -4.2, .4, 1.45, .9), (2.6, -4.6, .3, 1.5, .9), (2.8, -4.6, .1, 1.4, .8)], "glass", "white"); k.box((0, -5.9, 1.62), (3.4, 2.2, .06), "deck", bev=.01); k.tube([(0, -2, 2.8), (0, -2.6, 4.2)], .06, "white", 5); return k.done("yacht", 12, 1)
clear(); A = [dhow(), abra(), *houses(), bridge(), *floors(), *city(), yacht(), palm("palm", 9, 3, 24), palm("palm_b", 6.5, 8, 20), lamppost("lamppost", 4.6)]
if STEP == "kit": export(A, "coast.glb")
