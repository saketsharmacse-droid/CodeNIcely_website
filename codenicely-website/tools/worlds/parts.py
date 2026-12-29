"""Things more than one world needs, each lit, scaled and dressed again where it is used:
vehicles, posts, planting, furniture. All stand on z = 0 and face +y."""
from kit import *

def rrect(w0, w1, z0, z1, r=.06, n=3):
    """A rounded rectangle, w0 half-wide at the foot and w1 at the head: points in (x, z)."""
    o = []
    for cx, cz, a in ((w0 - r, z0 + r, -pi / 2), (w1 - r, z1 - r, 0), (-w1 + r, z1 - r, pi / 2), (-w0 + r, z0 + r, pi)):
        for i in range(n + 1): t = a + pi / 2 * i / n; o.append((cx + math.cos(t) * r, cz + math.sin(t) * r))
    return o
def hull(k, secs, m, caps=True):
    """Joins closed loops of equal length into one skin."""
    P = [[tuple(p) for p in s] for s in secs]; U = []; L = 0
    for i, s in enumerate(P):
        if i: L += (Vector(s[0]) - Vector(P[i - 1][0])).length
        a = 0; u = []
        for j, p in enumerate(s):
            if j: a += (Vector(p) - Vector(s[j - 1])).length
            u.append((a, L))
        U.append(u)
    k.grid(P, U, m, True)
    if caps:
        for s, e in ((P[0], -1), (P[-1], 1)):
            c = sum((Vector(p) for p in s), Vector()) / len(s); n = len(s); vs = [k.b.verts.new(p) for p in s]; o = k.b.verts.new(c)
            for j in range(n): f = (vs[j], vs[(j + 1) % n], o); k.face(f if e > 0 else f[::-1], [(p.co.x, p.co.z + p.co.y) for p in (f if e > 0 else f[::-1])], m)
def body(k, secs, m, r=.08):
    """secs = (y, half-width foot, half-width head, z0, z1)"""
    hull(k, [[(x, y, z) for x, z in rrect(a, b, z0, z1, min(r, (z1 - z0) * .45))] for y, a, b, z0, z1 in secs][::-1], m)
def cabin(k, rings, glass, roof):
    """rings = (z, y back, y front, half-width back, half-width front): glass up to the last but one, then the roof."""
    def loop(z, y0, y1, a, b, r=.1):
        o = []
        for cx, cy, t0 in ((b - r, y1 - r, 0), (-b + r, y1 - r, pi / 2), (-a + r, y0 + r, pi), (a - r, y0 + r, 3 * pi / 2)):
            for i in range(4): t = t0 + pi / 2 * i / 3; o.append((cx + math.cos(t) * r, cy + math.sin(t) * r, z))
        return o
    L = [loop(*q) for q in rings]; hull(k, L[:-1], glass, False); hull(k, L[-2:], roof, True)
    a, b = rings[0], rings[-2]
    for s in (-1, 1):
        for q in (.0, .48, 1.0):
            p = lambda c: (s * ((c[3] + (c[4] - c[3]) * q) - (.035 if q in (0, 1) else -.004)), c[1] + (c[2] - c[1]) * q + (.035 if q == 0 else -.035 if q == 1 else 0), c[0]); k.tube([p(a), p(b)], .032, roof, 6)
def wheel(k, at, r=.36, w=.24, side=1, tyre="tyre", hub="chrome"):
    k.lathe([(r * .55, -w / 2), (r * .92, -w / 2), (r, -w / 2 + .03), (r, w / 2 - .03), (r * .92, w / 2), (r * .62, w / 2), (r * .58, w / 2 - .04)], tyre, at, 26, (0, side * pi / 2, 0))
    k.lathe([(0, w / 2 - .02), (r * .16, w / 2 - .02), (r * .2, w / 2 - .06), (r * .5, w / 2 - .05), (r * .6, w / 2 - .02), (r * .6, w / 2 - .09)], hub, at, 18, (0, side * pi / 2, 0))
def arch(k, x, y, r, m="dark", lip=None):
    s = 1 if x > 0 else -1; k.lathe([(0, 0), (r, 0), (r, .01)], m, (x, y, r * .82), 24, (0, s * pi / 2, 0))
    if lip: k.tube([(x + s * .012, y + math.cos(t) * r, r * .82 + math.sin(t) * r) for t in [pi * i / 12 for i in range(13)]], .02, lip, 5)

def pickup():
    k = Kit()
    body(k, [(-2.62, .84, .82, .52, .9), (-2.54, .92, .9, .45, .97), (-.4, .95, .92, .42, .99), (.9, .95, .92, .42, 1.02), (2.1, .93, .88, .44, .99), (2.5, .9, .82, .48, .92), (2.62, .8, .74, .55, .84)], "paint", .1)
    cabin(k, [(1.0, -.5, 1.12, .88, .84), (1.42, -.42, .62, .79, .75), (1.5, -.4, .52, .77, .73), (1.6, -.34, .4, .68, .66)], "glass", "paint")
    k.box((0, -1.55, .985), (1.6, 1.95, .03), "dark", bev=.005)
    for s in (-1, 1):
        k.box((s * .86, -1.55, 1.05), (.1, 2.0, .1), "paint", bev=.03, seg=2)
        for y in (-1.62, 1.62): arch(k, s * .94, y, .43, "dark", "paint"); wheel(k, (s * .86, y, .36), side=s)
        k.box((s * .74, -2.625, .8), (.16, .03, .2), "tail", bev=.01); k.lathe([(0, .02), (.1, .015), (.115, 0)], "head", (s * .64, 2.6, .76), 16, (-pi / 2, 0, 0)); k.box((s * .97, 1.0, 1.18), (.1, .05, .12), "chrome", bev=.02)
        k.box((s * .945, .2, .72), (.012, 3.2, .03), "chrome", bev=.004)
    k.box((0, -1.55 + .98 - .02, 1.05), (1.7, .05, .1), "paint", bev=.01); k.box((0, -2.55, 1.05), (1.7, .06, .1), "paint", bev=.02)
    k.box((0, -2.68, .52), (1.8, .1, .13), "chrome", bev=.03, seg=2); k.box((0, 2.68, .5), (1.78, .12, .14), "chrome", bev=.04, seg=2)
    for i in range(6): k.box((0, 2.63, .66 + i * .035), (1.0, .02, .014), "chrome", bev=.003)
    return k.done("pickup", 24, .5)
def saloon(name="car"):
    k = Kit()
    body(k, [(-2.2, .72, .7, .5, .82), (-2.1, .85, .8, .38, .92), (-1.2, .9, .86, .3, .98), (.6, .9, .86, .3, .95), (1.6, .88, .8, .32, .86), (2.1, .8, .7, .38, .74), (2.2, .68, .6, .46, .68)], "paint", .12)
    cabin(k, [(.93, -1.55, 1.1, .8, .82), (1.3, -1.05, .35, .66, .68), (1.38, -.95, .2, .62, .64), (1.44, -.8, .05, .52, .54)], "glass", "paint")
    for s in (-1, 1):
        for y in (-1.35, 1.38): arch(k, s * .895, y, .38); wheel(k, (s * .8, y, .32), .32, .2, s)
        k.box((s * .64, -2.19, .74), (.26, .04, .08), "tail", bev=.01); k.box((s * .6, 2.13, .64), (.26, .1, .08), "head", bev=.02)
    return k.done(name, 20, .5)
def lorry(name="lorry", L=8.4, box="canvas", cab="paint"):
    """A rigid lorry: cab, chassis, and a load bed with a covered body."""
    k = Kit(); f = L / 2; b = -L / 2
    body(k, [(f - 1.75, 1.18, 1.16, .75, 1.75), (f - .25, 1.2, 1.16, .72, 1.75), (f - .04, 1.14, 1.08, .8, 1.68), (f, 1.02, .98, .9, 1.55)], cab, .1)
    cabin(k, [(1.72, f - 1.78, f - .05, 1.16, 1.1), (2.42, f - 1.72, f - .4, 1.08, 1.0), (2.55, f - 1.7, f - .5, 1.06, .98), (2.72, f - 1.6, f - .75, .92, .86)], "glass", cab)
    for s in (-1, 1): k.box((s * .42, -.4, .86), (.12, L - 1.6, .22), "dark", bev=.01); k.box((s * 1.1, f - .02, .98), (.24, .06, .16), "head", bev=.02); k.box((s * 1.0, b - .02, .95), (.3, .05, .13), "tail", bev=.01); k.box((s * 1.32, f - .55, 2.1), (.07, .16, .42), "dark", bev=.02)
    k.box((0, f + .06, .66), (2.4, .16, .26), "chrome", bev=.04, seg=2)
    for i in range(5): k.box((0, f + .012, 1.06 + i * .1), (1.4, .03, .035), "chrome", bev=.006)
    y0, y1 = b, f - 2.0; k.box((0, (y0 + y1) / 2, 1.08), (2.46, y1 - y0, .14), "dark", bev=.02)
    n = 9
    if box: hull(k, [[(x * (1 + .012 * math.sin(i * pi)), y, z + .02 * math.sin(i * 1.7)) for x, z in rrect(1.22, 1.16, 1.16, 3.35, .28, 4)] for i, y in ((i, y0 + (y1 - y0) * i / n) for i in range(n + 1))][::-1], box)
    if box:
        for i in range(n + 1): y = y0 + (y1 - y0) * i / n; k.tube([(1.235, y, 1.2), (1.235, y, 1.5)], .012, "chrome", 4); k.tube([(-1.235, y, 1.2), (-1.235, y, 1.5)], .012, "chrome", 4)
    for s in (-1, 1):
        for y, d in ((f - .95, 0), (b + 1.5, 1), (b + 2.65, 1)): wheel(k, (s * 1.05, y, .5), .5, .3, s); k.box((s * 1.06, y, 1.06), (.36, 1.16, .04), "dark", bev=.01)
        k.box((s * 1.18, -.1, .72), (.05, 2.6, .3), "chrome", bev=.01)
    return k.done(name, 20, .8)

def leafball(k, c, r, n, size, m, rnd, flat=.8):
    """A crown of folded leaves round c."""
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996; f = math.sqrt(1 - z * z); d = Vector((math.cos(a) * f, math.sin(a) * f, z)); q = .5 + .5 * rnd.random() ** .5; p = Vector(c) + Vector((d.x, d.y, d.z * flat)) * r * q
        t = d.cross(Vector((rnd.random() - .5, rnd.random() - .5, rnd.random() - .2))).normalized(); t = (t + d * (.2 + rnd.random() * .5) + Vector((0, 0, -.2))).normalized(); s = t.cross(d).normalized(); u = s.cross(t).normalized(); l = size * (.7 + rnd.random() * .6); w = l * .34; g = rnd.random()
        V = [k.b.verts.new(v) for v in (p, p + t * l * .4 + s * w + u * w * .3, p + t * l, p + t * l * .4 - s * w + u * w * .3)]; k.face((V[0], V[2], V[1]), [(g, 0), (g, 1), (g, .4)], m); k.face((V[0], V[3], V[2]), [(g, 0), (g, .4), (g, 1)], m)
def tree(name, h=7, r=2.2, n=700, leaf=.42, bark="bark", m="leaf", seed=1, trunk=.16, balls=6, lean=.2):
    """A broad tree: a flared trunk, limbs, and a crown made of several."""
    rnd = random.Random(seed); k = Kit(); t0 = h * .42; top = (lean * h * .12, 0, h * .62)
    k.tube([(0, 0, -.1), (.02, 0, h * .06), (lean * .3, .03, t0 * .6), (lean * .7, 0, t0), top], lambda t: trunk * (1.55 if t == 0 else 1.12 if t < .2 else 1 - .55 * t), bark, 12)
    for i in range(balls):
        a = i * 2.4 + rnd.random(); q = 0 if i == 0 else r * (.45 + .25 * rnd.random()); c = (top[0] + math.cos(a) * q, math.sin(a) * q, h * (.86 if i == 0 else .66 + .14 * rnd.random()))
        k.tube([(lean * .6, 0, t0 * (.85 + .1 * rnd.random())), (c[0] * .5, c[1] * .5, (t0 + c[2]) / 2 + .1), c], lambda t: trunk * (.42 - .3 * t), bark, 6)
        leafball(k, c, r * (.62 if i == 0 else .5 + .14 * rnd.random()), n // balls, leaf, m, rnd)
    return k.done(name, 12, 1.6)
def palm(name="palm", h=9, seed=3, fronds=22):
    rnd = random.Random(seed); k = Kit(); bend = .9
    k.tube([(bend * (i / 9) ** 2, 0, h * i / 9) for i in range(10)], lambda t: .2 * (1.5 if t == 0 else 1) * (1 - .35 * t), "bark", 10)
    c = Vector((bend, 0, h))
    for i in range(fronds):
        a = i * 2.39996; up = .95 - 1.25 * (i / fronds); L = 2.9 + rnd.random() * .5; d = Vector((math.cos(a), math.sin(a), 0)); pts = [c + d * L * t * (1 - .12 * t) + Vector((0, 0, up * L * t * .62 - 1.55 * t * t * L * .42)) for t in [j / 9 for j in range(10)]]
        k.tube(pts, lambda t: .022 * (1 - .8 * t), "bark", 4); s = d.cross(Vector((0, 0, 1)))
        for j in range(1, 27):
            t = j / 27; q = t * 9; e = int(q); p = pts[e].lerp(pts[min(e + 1, 9)], q - e); w = .62 * math.sin(pi * min(1, t * .9 + .12)) ** .6 * (1 - .25 * t); f = (pts[min(e + 1, 9)] - pts[e]).normalized(); g = rnd.random()
            for z in (-1, 1): tip = p + (s * z + f * .75 + Vector((0, 0, -.42))).normalized() * w; b = f * .045; V = [k.b.verts.new(v) for v in (p - b, p + b, tip)]; k.face(V if z > 0 else V[::-1], [(g, 0), (g, 0), (g, 1)], "leaf")
    return k.done(name, 8, 1)
def lamppost(name="lamppost", h=5.2, arm=0, m="iron", glass="lamp"):
    k = Kit(); k.lathe([(.2, 0), (.2, .1), (.15, .14), (.13, .5), (.09, .6), (.065, .8), (.05, h * .7), (.045, h), (.07, h + .03)], m, (0, 0, 0), 14)
    if arm: k.tube([(0, 0, h - .05), (0, arm * .4, h + .35), (0, arm, h + .3)], .035, m, 7); k.lathe([(0, .08), (.13, .06), (.2, -.02), (.22, -.03)], m, (0, arm, h + .28), 18); k.lathe([(0, -.06), (.15, -.045), (.17, -.02)], glass, (0, arm, h + .28), 16)
    else:
        k.lathe([(.06, 0), (.13, .05), (.2, .42), (.19, .44)], glass, (0, 0, h + .04), 6); k.lathe([(.23, .43), (.2, .47), (.09, .62), (.03, .66), (.035, .74), (0, .78)], m, (0, 0, h + .04), 6)
        for i in range(6): a = pi / 3 * i; k.tube([(math.cos(a) * .135, math.sin(a) * .135, h + .08), (math.cos(a) * .205, math.sin(a) * .205, h + .47)], .011, m, 4)
    return k.done(name, 14, .5)
def chair(k, X, Y, a, m="oak", seat=None, z=0):
    c, s = math.cos(a), math.sin(a); P = lambda x, y, h: (X + x * c - y * s, Y + x * s + y * c, z + h)
    k.box(P(0, 0, .45), (.43, .42, .035), seat or m, (0, 0, a), bev=.012, seg=2)
    for x in (-.18, .18): k.box(P(x, .17, .22), (.035, .035, .44), m, (0, 0, a), bev=.005); k.box(P(x, -.19, .44), (.035, .035, .88), m, (0, 0, a), bev=.005)
    for h in (.62, .74, .85): k.box(P(0, -.19, h), (.35, .018, .06), m, (0, 0, a), bev=.005)

def wallbox(k, x0, x1, y0, y1, z0, z1, m="wall"):
    """Walls with enough corners in them to hold soft shade."""
    for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / 1.2)); h = max(1, round((z1 - z0) / 1.2)); k.grid([[(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], [[(L * i / n, z0 + (z1 - z0) * j / h) for i in range(n + 1)] for j in range(h + 1)], m)
    V = [k.b.verts.new(p) for p in ((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]; k.face(V, [(p.co.x, p.co.y) for p in V], m)
def opening(k, x, y, z, w, h, side, arch_=False, shutters=True):
    """A window or door on the face whose outward direction is side = +-1 along x."""
    k.box((x + side * .0, y, z + h / 2), (.16, w, h), "dark", bev=0); 
    for s in (-1, 1): k.box((x + side * .07, y + s * (w / 2 + .05), z + h / 2), (.14, .12, h + .2), "wood", bev=.02)
    k.box((x + side * .07, y, z + h + .06), (.16, w + .3, .14), "wood", bev=.02); k.box((x + side * .09, y, z - .05), (.26, w + .3, .1), "stone", bev=.02)
    if shutters:
        for i in range(max(2, round(h / .13))): k.box((x + side * .085, y, z + .06 + i * .13), (.05, w, .06), "wood", (0, side * .6, 0), bev=.005)
    if arch_: k.grid([[(x + side * .1, y + math.cos(a) * (w / 2 + .14) * q, z + h + .1 + math.sin(a) * (w / 2 + .1) * q) for a in [pi * i / 12 for i in range(13)]] for q in ((1, .72) if side > 0 else (.72, 1))], [[(i * .1, q) for i in range(13)] for q in (1, .72)], "stone"); k.box((x + side * .02, y, z + h + .3), (.1, w * .8, .42), "dark", bev=0)
