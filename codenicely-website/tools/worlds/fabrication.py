"""
"Piece mark by piece mark": the fabrication shop, its yard and the frame.
    blender -b -P tools/worlds/fabrication.py -- <scans> <out> build|bake|look
Everything is laid out in site axes (x along the shop, y up, z towards the camera)
and turned to Blender's on the way in. The surfaces that carry the page's text are
modelled here and written to layout.json, so the words and the steel always agree.
Light is baked in four layers the site mixes live: night, lamps, welding arc, dawn.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import bmesh
R = random.Random(11)
X0, X1, Z, H = -10., 54., 9., 8.2
DOOR = (4.2, 6.4)                       # half width, height
SAW, DRILL, WELD, LIFT = 22., 29., 38., 45.
ROLL = .95                              # top of the rollers
places = {}
G = {}                                  # group -> kind -> [(verts, faces, smooth)]

# ---------------------------------------------------------------- solids, in site axes
def rot(ax=0, ay=0, az=0):
    c, s = math.cos, math.sin
    x = np.array([[1, 0, 0], [0, c(ax), -s(ax)], [0, s(ax), c(ax)]]); y = np.array([[c(ay), 0, s(ay)], [0, 1, 0], [-s(ay), 0, c(ay)]]); z = np.array([[c(az), -s(az), 0], [s(az), c(az), 0], [0, 0, 1]])
    return y @ x @ z

def add(g, k, v, f, smooth_=False): G.setdefault(g, {}).setdefault(k, []).append((np.asarray(v, float), f, smooth_))

def box(g, k, c, d, bev=.008, r=None):
    h = np.array(d, float) / 2; b = min(bev, h.min() * .45); v = []; f = []
    for i in range(8):
        s = np.array([1 if i & 1 else -1, 1 if i & 2 else -1, 1 if i & 4 else -1])
        for a in range(3):
            p = s * (h - b); p[a] = s[a] * h[a]; v.append(p)
    I = lambda i, a: i * 3 + a
    for a in range(3):
        b1, b2 = [1 << t for t in range(3) if t != a]
        for s in (0, 1 << a): f.append([I(s, a), I(s | b1, a), I(s | b1 | b2, a), I(s | b2, a)])
    if b > 0:
        for a in range(3):
            o1, o2 = [t for t in range(3) if t != a]
            for i in range(4):
                e = (1 << o1 if i & 1 else 0) | (1 << o2 if i & 2 else 0); f.append([I(e, o1), I(e, o2), I(e | 1 << a, o2), I(e | 1 << a, o1)])
        f += [[I(i, 0), I(i, 1), I(i, 2)] for i in range(8)]
    v = np.array(v); out = []
    for q in f:
        n = np.cross(v[q[1]] - v[q[0]], v[q[2]] - v[q[0]]); out.append(q if n @ v[q].mean(0) > 0 else q[::-1])
    add(g, k, (v if r is None else v @ r.T) + np.array(c, float), out)

def cyl(g, k, a, b, r, n=14, r2=None, caps=True):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u)
    t = np.arange(n) * 2 * np.pi / n; ring = np.cos(t)[:, None] * u + np.sin(t)[:, None] * w; r2 = r if r2 is None else r2
    v = np.concatenate([a + ring * r, b + ring * r2]); add(g, k, v, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], True)
    if caps: add(g, k, v, [list(range(n))[::-1], [n + i for i in range(n)]])

def hose(g, k, pts, r=.02, n=8):
    p = [np.array(q, float) for q in pts]; P = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for t in np.linspace(0, 1, 7)[: 6 if i < len(p) - 2 else 7]: P.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    for a, b in zip(P, P[1:]): cyl(g, k, a, b, r, n, caps=False)

def section(kind, h, w, tf, tw):
    """Outlines of rolled steel, (y, z) counter-clockwise."""
    r = min(.014, tf)
    if kind == "I":
        q = [(-h/2, -w/2), (-h/2, w/2), (-h/2 + tf, w/2), (-h/2 + tf, tw/2 + r), (-h/2 + tf + r, tw/2), (h/2 - tf - r, tw/2), (h/2 - tf, tw/2 + r), (h/2 - tf, w/2), (h/2, w/2)]
        return q + [(-a, -b) for a, b in q[1:]][:-1] if False else q + [(h/2, -w/2), (h/2 - tf, -w/2), (h/2 - tf, -tw/2 - r), (h/2 - tf - r, -tw/2), (-h/2 + tf + r, -tw/2), (-h/2 + tf, -tw/2 - r), (-h/2 + tf, -w/2)]
    if kind == "C": return [(-h/2, 0), (-h/2, w), (-h/2 + tf, w), (-h/2 + tf, tw), (h/2 - tf, tw), (h/2 - tf, w), (h/2, w), (h/2, 0)]
    if kind == "L": return [(0, 0), (0, w), (tf, w), (tf, tf), (h, tf), (h, 0)]
def bar(g, k, c, L, kind="I", h=.31, w=.165, tf=.0097, tw=.0058, r=None):
    """A length of rolled steel centred on c, along x unless turned by r."""
    tf, tw = max(tf, .012), max(tw, .009); q = np.array(section(kind, h, w, tf, tw)); n = len(q); r = np.eye(3) if r is None else r
    v = np.concatenate([np.c_[np.full(n, s * L / 2), q] for s in (-1, 1)]); area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])
    f = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]; f = f if area < 0 else [a[::-1] for a in f]
    add(g, k, v @ r.T + np.array(c, float), f); e = [list(range(n)), [n + i for i in range(n)]]; add(g, k, v @ r.T + np.array(c, float), [e[0] if area < 0 else e[0][::-1], e[1][::-1] if area < 0 else e[1]])
def tube(g, k, c, L, h, w, t=.008, r=None):
    r = np.eye(3) if r is None else r
    for dy, dz, a, b in ((h/2 - t/2, 0, t, w), (-h/2 + t/2, 0, t, w), (0, w/2 - t/2, h - 2 * t, t), (0, -w/2 + t/2, h - 2 * t, t)): box(g, k, np.array(c) + r @ np.array([0, dy, dz]), (L, a, b), 0, r)

def place(name, c, w, h, yaw=0., lift=.012):
    n = np.array([math.sin(yaw), 0, math.cos(yaw)]); places[name] = {"c": [round(float(t), 4) for t in np.array(c) + n * lift], "yaw": yaw, "w": w, "h": h}
def board(name, k, c, w, h, yaw=0., rim="mach", t=.05, g="props"):
    """A flat surface for the page's text, with a frame round it."""
    r = rot(0, yaw); box(g, k, c, (w, h, t), .004, r); n = r @ np.array([0, 0, 1.])
    for s in (-1, 1):
        box(g, rim, np.array(c) + r @ np.array([0, s * (h / 2 + .03), .006]), (w + .12, .06, t + .03), .008, r); box(g, rim, np.array(c) + r @ np.array([s * (w / 2 + .03), 0, .006]), (.06, h, t + .03), .008, r)
    place(name, np.array(c) + n * t / 2, w, h, yaw)

# ---------------------------------------------------------------- the building
def shell():
    L, m = X1 - X0, (X0 + X1) / 2; g = "shell"
    box(g, "floor", (m, -.1, 0), (L, .2, 2 * Z), 0)
    for s in (-1, 1):
        box(g, "wall", (m, 2.75, s * (Z + .06)), (L, 5.5, .12), 0); box(g, "wall", (m, 7.75, s * (Z + .06)), (L, .9, .12), 0)
        box(g, "conc", (m, .5, s * (Z - .02)), (L, 1., .1), .02)
        for i in range(int(L / 1.2) + 1): box(g, "mull", (X0 + i * 1.2, 6.4, s * (Z + .05)), (.05, 1.8, .06), 0)
        for y in (5.5, 6.1, 6.7, 7.3): box(g, "mull", (m, y, s * (Z + .05)), (L, .05, .06), 0)
        for i in range(14):                                                       # columns and the crane's runway
            x = X0 + .6 + i * (L - 1.2) / 13; bar(g, "colm", (x, 4., s * (Z - .28)), 8., "I", .4, .3, .02, .014, rot(0, 0, math.pi / 2) @ rot(math.pi / 2)); box(g, "colm", (x, 5.62, s * (Z - .68)), (.26, .3, .5), .01); box(g, "colm", (x, .02, s * (Z - .28)), (.55, .04, .5), .005)
        bar(g, "colm", (m, 6., s * (Z - .85)), L, "I", .46, .26, .02, .012); box(g, "galv", (m, 6.26, s * (Z - .85)), (L, .06, .07), .004)
    box(g, "roof", (m, H + .5, 0), (L, .1, 2 * Z + .3), 0)
    for i in range(14):                                                           # trusses
        x = X0 + .6 + i * (L - 1.2) / 13; tube(g, "colm", (x, 7.35, 0), 2 * Z - .5, .12, .12, .012, rot(0, math.pi / 2)); tube(g, "colm", (x, H + .36, 0), 2 * Z - .5, .12, .12, .012, rot(0, math.pi / 2))
        for j in range(10):
            a, b = -Z + .4 + j * 1.72, -Z + .4 + (j + 1) * 1.72; cyl(g, "colm", (x, 7.4 if j % 2 else H + .32, a), (x, H + .32 if j % 2 else 7.4, b), .035, 8, caps=False)
    for z in np.linspace(-Z + .8, Z - .8, 9): box(g, "colm", (m, H + .43, z), (L, .07, .06), 0)
    w, h = DOOR                                                                   # end walls, one with the big door
    box(g, "wall", (X0 - .06, H / 2, 0), (.12, H, 2 * Z), 0)
    for s in (-1, 1): box(g, "wall", (X1 + .06, H / 2, s * (Z + w) / 2), (.12, H, Z - w), 0); box(g, "crane", (X1 - .12, h / 2, s * (w + .12)), (.25, h, .22), .01)
    box(g, "wall", (X1 + .06, (H + h) / 2, 0), (.12, H - h, 2 * w), 0); cyl(g, "galv", (X1 - .35, h + .4, -w - .1), (X1 - .35, h + .4, w + .1), .32, 24)
    for z in (-3.2, 3.2): box(g, "line", (m, .002, z * .75), (L - 3, .004, .1), 0)   # walkway lines
    for i in range(13):                                                           # lamps: two rows
        for z in (-4.4, 4.4):
            x = X0 + 3 + i * (L - 6) / 12; cyl(g, "mach", (x, 6.98, z), (x, 7.2, z), .3, 20, .1); cyl(g, "mach", (x, 7.2, z), (x, 7.9, z), .012, 6); cyl(g, "bay", (x, 6.96, z), (x, 6.975, z), .27, 20)
    r_ = -Z + .34                                                                 # ducts and pipes along the back wall
    cyl(g, "galv", (X0 + 1, 5.05, r_ + .3), (X1 - 1, 5.05, r_ + .3), .26, 20)
    for x in np.arange(X0 + 2, X1 - 1, 2.4): cyl(g, "galv", (x, 5.05, r_ + .3), (x + .05, 5.05, r_ + .3), .285, 20)
    for y, q, k in ((4.45, .05, "crane"), (4.3, .035, "galv"), (4.18, .035, "colm")): cyl(g, k, (X0 + 1, y, r_ + .1), (X1 - 1, y, r_ + .1), q, 10)

# ---------------------------------------------------------------- stock
def stock_line(g, x0, x1, y, z0, z1, kind):
    """A level of the rack filled front to back, ends not quite in line."""
    z = z0
    while z < z1:
        L = (x1 - x0) * R.uniform(.9, 1.08); c = (x0 + x1) / 2 + R.uniform(-.25, .25)
        if kind == "I": s = R.choice([(.31, .165), (.26, .15), (.36, .17)]); bar(g, "raw", (c, y + s[0] / 2, z + s[1] / 2), L, "I", s[0], s[1], .013, .009); z += s[1] + R.uniform(.01, .04)
        elif kind == "H": bar(g, "raw", (c, y + .1, z + .13), L, "I", .2, .2, .014, .01, rot(math.pi / 2) if False else None); z += .22
        elif kind == "T": h = R.choice([.1, .15]); tube(g, "raw", (c, y + h / 2, z + h / 2), L, h, h); tube(g, "raw", (c + R.uniform(-.2, .2), y + h * 1.5 + .004, z + h / 2), L, h, h); z += h + .008
        elif kind == "C": bar(g, "raw", (c, y + .1, z), L, "C", .2, .075, .012, .009); z += .085
        else: [bar(g, "raw", (c + R.uniform(-.1, .1), y + .006 + j * .014, z), L, "L", .09, .09, .01, .01) for j in range(3)]; z += .1

def rack(x0, x1, zf, depth, gap):
    """Cantilever rack. The empty level is the page's first problem, and carries its words."""
    levels = [(.32, "I"), (.98, "T"), (3.14, "C"), (3.62, "T"), (4.1, "L")] if gap else [(.32, "I"), (.98, "C"), (1.55, "H"), (2.72, "I"), (3.42, "T"), (4.0, "L")]; n = 4
    for i in range(n):
        x = x0 + i * (x1 - x0) / (n - 1); bar("props", "colm", (x, 2.35, zf - depth), 4.7, "I", .3, .2, .016, .012, rot(0, 0, math.pi / 2) @ rot(math.pi / 2)); box("props", "colm", (x, .08, zf - depth / 2), (.2, .16, depth + .3), .01)
        for y, _ in levels:
            box("props", "crane", (x, y - .06, zf - depth / 2 + .02), (.1, .11, depth), .008); box("props", "crane", (x, y + .02, zf + .0), (.1, .14, .03), .006)
    for y, k in levels:
        if y: stock_line("props", x0 - .9, x1 + .9, y, zf - depth + .2, zf - .35 if (gap and y == .98) else zf - .06, k)

def props():
    g = "props"
    rack(2., 8.4, -2.9, 1.5, True); rack(2., 8.4, -6.4, 1.5, False)
    place("gap", (5.2, 1.88, -2.98), 5.4, 1.36, 0, 0); box(g, "enamel", (5.2, 2.1, -4.2), (7.4, 1.96, .03), 0)
    place("wall", (-2.6, 3.0, -4.35), 7.2, 4.6, .16, 0)
    for x in (3.2, 7.2): box(g, "galv", (x, .9, -1.5), (.12, .08, 2.6), .008); [box(g, "galv", (x, .44, z), (.08, .86, .08), .006) for z in (-2.4, -.5)]
    # rollers
    for a, b in ((2.6, 21.), (23.1, 27.9), (30.2, 47.)):
        for s in (-1, 1): bar(g, "mach", ((a + b) / 2, ROLL - .1, s * .42), b - a, "C", .16, .06, .01, .008, None if s > 0 else rot(0, math.pi)); box(g, "crane", ((a + b) / 2, ROLL + .0, s * .47), (b - a, .035, .02), .004)
        x = a + .15
        while x < b: cyl(g, "galv", (x, ROLL - .06, -.4), (x, ROLL - .06, .4), .055, 12); x += .42
        x = a + .3
        while x < b:
            for s in (-1, 1): box(g, "mach", (x, .42, s * .42), (.09, .84, .07), .006); box(g, "mach", (x, .015, s * .42), (.2, .03, .18), .004)
            box(g, "mach", (x, .3, 0), (.06, .06, .8), .004); x += 1.9
    # offcuts, and a blackboard over them
    bx = 11.9
    for s in (-1, 1): box(g, "mach", (bx, .5, -3.4 + s * .62), (2.5, .85, .035), .004); box(g, "mach", (bx + s * 1.25, .5, -3.4), (.035, .85, 1.24), .004); [box(g, "mach", (bx + s * .9, .06, z), (.16, .12, .16), .01) for z in (-3.8, -3.)]
    box(g, "mach", (bx, .1, -3.4), (2.5, .03, 1.24), 0)
    for i in range(46):
        L = R.uniform(.25, .85); y = .25 + .8 * (i / 46) + R.uniform(0, .1); p = (bx + R.uniform(-.85, .85), y, -3.4 + R.uniform(-.38, .38)); t = rot(R.uniform(-.5, .5) + (math.pi / 2 if R.random() < .4 else 0), R.uniform(-.5, .5) + R.choice([0, 0, 1.4]), R.uniform(-.3, .3))
        k = R.random(); bar(g, "raw", p, L, "I", R.choice([.2, .26, .31]), .14, .012, .009, t) if k < .55 else tube(g, "raw", p, L, .12, .12, .009, t) if k < .8 else bar(g, "raw", p, L, "L", .1, .1, .011, .01, t)
    # the whiteboard nobody trusts, and a floor full of look-alike steel
    wx = 15.5; box(g, "white", (wx, 1.95, -4.4), (2.3, 1.4, .05), .004)            # ruled into stages, and nothing up to date on it
    for s in (-1, 1): box(g, "galv", (wx, 1.95 + s * .72, -4.39), (2.4, .05, .08), .008); box(g, "galv", (wx + s * 1.17, 1.95, -4.39), (.05, 1.4, .08), .008); cyl(g, "galv", (wx + s * 1.05, 0, -4.47), (wx + s * 1.05, 2.7, -4.47), .025, 10); box(g, "galv", (wx + s * 1.05, .06, -4.4), (.06, .05, .9), .01)
    for i in range(5): box(g, "mach", (wx - .62 + i * .36, 1.95, -4.373), (.012, 1.3, .004), 0)
    for j in range(7): box(g, "mach", (wx, 2.42 - j * .17, -4.373), (2.2, .008, .004), 0)
    for i, j in ((0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (0, 2), (0, 3), (1, 3), (0, 5)): cyl(g, "crane" if (i + j) % 3 else "macp", (wx - .44 + i * .36, 2.335 - j * .17, -4.373), (wx - .44 + i * .36, 2.335 - j * .17, -4.35), .035, 16)
    for i in range(7): bar(g, "raw", (17.2 + R.uniform(-.2, .2), .28 + (i // 4) * .33, -2.5 + (i % 4) * .22 + (i // 4) * .1), 3.6, "I", .31, .165, .012, .009)
    for x in (15.9, 18.4): box(g, "wood", (x, .06, -2.15), (.1, .1, 1.1), .008); box(g, "wood", (x, .455, -2.15), (.1, .02, 1.1), 0)
    # pendant lamps over the two things that go wrong
    r = -math.pi / 2
    for x, z in ((12.1, -1.7), (15.7, -1.4)): cyl(g, "crane", (x, 4.66, z), (x, 4.9, z), .2, 20, .07); cyl(g, "mach", (x, 4.9, z), (x, 7.3, z), .01, 6); cyl(g, "bulb", (x, 4.645, z), (x, 4.66, z), .18, 20)
    # saw
    s = SAW; box(g, "mach", (s, .45, 0), (1.1, .9, 1.5), .03); box(g, "macp", (s, .5, .9), (1.3, .95, .5), .03); box(g, "macp", (s, .5, -.95), (1.3, .95, .5), .03)
    for z in (-1.02, 1.02): cyl(g, "galv", (s + .35, .9, z), (s + .35, 3.0, z), .075, 18); cyl(g, "galv", (s - .35, .9, z), (s - .35, 3.0, z), .05, 16); box(g, "mach", (s, 3.03, z), (1.1, .14, .3), .02)
    box(g, "mach", (s, 3.08, 0), (.4, .16, 2.3), .02); box(g, "crane", (s, .98, .52), (.8, .12, .18), .015); box(g, "mach", (s, 1.16, .5), (.5, .34, .08), .01); box(g, "mach", (s, 1.16, -.5), (.5, .34, .08), .01)
    hose(g, "rub", [(s + .4, .8, 1.2), (s + .7, .5, 1.45), (s + .9, 1.6, 1.4), (s + .3, 2.6, 1.15)]); hose(g, "rub", [(s - .5, .6, -1.2), (s - .9, .2, -1.7), (s - 1.2, .8, -2.2), (s - 1., 2., -2.3)], .025)
    box(g, "macp", (s + 1.5, 1., -1.7), (.9, 2., .5), .03); [box(g, "mach", (s + 1.5, 1.5 - j * .07, -1.44), (.6, .025, .02), 0) for j in range(6)]
    # drill
    d = DRILL
    for z in (-1.35, 1.35): box(g, "macp", (d, 1.5, z), (1.7, 3., .7), .04); box(g, "mach", (d, 3.05, z), (1.75, .1, .75), .015); box(g, "mach", (d, 1.7, z - math.copysign(.36, z)), (1.1, 1.7, .03), .01); box(g, "crane", (d, 2.75, z + math.copysign(.352, z)), (1.7, .12, .01), 0)
    box(g, "macp", (d, 2.85, 0), (1.5, .55, 2.1), .04); box(g, "mach", (d, .4, 0), (1.5, .8, 1.5), .02)
    for x in (-.5, .5): cyl(g, "galv", (d + x, 2.6, -.9), (d + x, 2.6, .9), .035, 12)
    [cyl(g, "crane" if j == 1 else "mach", (d - .55 + j * .22, 2.3, 1.7), (d - .55 + j * .22, 2.3, 1.725), .035, 14) for j in range(4)]
    hose(g, "rub", [(d + .7, 3.1, -1.3), (d + 1., 3.9, -1.6), (d + .6, 4.4, -4.), (d + .4, 4.4, -8.4)], .04)
    # weld bay
    w = WELD
    for x in (w - 1.9, w + 1.9): box(g, "mach", (x, .86, 0), (.16, .16, 1.1), .01); [box(g, "mach", (x, .42, z), (.1, .8, .1), .008) for z in (-.45, .45)]
    box(g, "mach", (w + .1, .8, -2.05), (1.9, .06, .85), .008); [box(g, "mach", (w + .1 + a * .85, .4, -2.05 + b * .35), (.07, .78, .07), .006) for a in (-1, 1) for b in (-1, 1)]
    for j in range(3):                                                             # curtains
        n = 40; x = np.linspace(w - 1.7 + j * 1.35, w - .45 + j * 1.35, n); z = -3.1 + .05 * np.sin(x * 21 + j) + .025 * np.sin(x * 47); v = np.concatenate([np.c_[x, np.full(n, .25), z], np.c_[x, np.full(n, 2.25), z * 1. + .02 * np.sin(x * 9)]])
        add(g, "curtain", v, [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)], True)
    cyl(g, "galv", (w - 1.9, 2.3, -3.1), (w + 2.5, 2.3, -3.1), .022, 10); [cyl(g, "galv", (x, 0, -3.1), (x, 2.3, -3.1), .025, 10) for x in (w - 1.9, w + 2.5)]
    hose(g, "galv", [(w + 1.5, 4.9, -7.9), (w + 1.3, 3.9, -4.5), (w + .9, 2.9, -2.), (w + .45, 1.95, -.6)], .09, 14); cyl(g, "galv", (w + .45, 1.98, -.62), (w + .34, 1.74, -.42), .09, 18, .2, False)
    for a, c in enumerate(("patina", "bone")): cyl(g, "colm" if a == 0 else "macp", (w + 2.9 + a * .3, 0, -2.4), (w + 2.9 + a * .3, 1.35, -2.4), .115, 20); cyl(g, "macp", (w + 2.9 + a * .3, 1.35, -2.4), (w + 2.9 + a * .3, 1.5, -2.4), .115, 20, .05); cyl(g, "crane", (w + 2.9 + a * .3, 1.5, -2.4), (w + 2.9 + a * .3, 1.62, -2.4), .03, 10)
    welder(w + .05, -.78)
    # yard goods along the back wall, bundles seen end-on, tables
    for x, n, m_ in ((12.5, 6, 3), (24.5, 5, 4), (33., 6, 3), (43.5, 5, 4), (49.5, 4, 5)):
        for i in range(n):
            for j in range(m_): bar(g, "raw", (x + i * .2, .3 + j * .33, -7.1 + R.uniform(-.12, .12)), 2.6, "I", .31, .17, .013, .009, rot(0, math.pi / 2))
        for z in (-7.9, -6.4): box(g, "wood", (x + n * .1 - .1, .07, z), (n * .22, .12, .1), .008)
    for x in (-5, 6.5, 19.5, 40.): box(g, "mach", (x, .85, 6.9), (2.6, .07, .95), .008); [box(g, "mach", (x + a * 1.15, .42, 6.9 + b * .38), (.08, .84, .08), .006) for a in (-1, 1) for b in (-1, 1)]; [box(g, "raw", (x + R.uniform(-1, 1), .92, 6.9 + R.uniform(-.3, .3)), (R.uniform(.2, .5), R.uniform(.02, .12), R.uniform(.15, .3)), .004, rot(0, R.uniform(0, 3))) for _ in range(6)]
    for x in (21., 34.5, 47.):                                                    # plates stood in a rack
        for j in range(7): box(g, "raw", (x + j * .09, .85, -5.4), (.014 + .01 * (j % 3), 1.5, 2.1), 0, rot(0, 0, -.08))
        for z in (-6.2, -4.6): box(g, "crane", (x + .25, .08, z), (1.1, .14, .1), .01); box(g, "crane", (x - .2, .7, z), (.07, 1.3, .07), .008, rot(0, 0, -.08))

def welder(x, z):
    """Bent over the seam, mask down. Limbs are tapered solids melted into one suit."""
    def limb(a, b, r1, r2):
        for t in np.linspace(0, 1, 9): suit.append((np.array(a) * (1 - t) + np.array(b) * t, r1 * (1 - t) + r2 * t))
    suit = []; P = lambda *q: (x + q[0], q[1], z + q[2])
    for s in (-1, 1):
        limb(P(s * .15, .9, -.1), P(s * .2, .5, .04), .115, .085); limb(P(s * .2, .5, .04), P(s * .21, .13, -.1), .085, .07)
        limb(P(s * .21, .37, .4), P(s * .23, 1.32, .02), .001, .001) if False else None
        limb(P(s * .21, 1.38, .07), P(s * .32, 1.14, .24), .078, .066); limb(P(s * .32, 1.14, .24), P(s * .09 + .02, 1.17, .56), .066, .05)
    limb(P(0, .93, -.12), P(0, 1.2, -.02), .165, .175); limb(P(0, 1.2, -.02), P(0, 1.4, .08), .18, .165); limb(P(-.16, 1.4, .07), P(.16, 1.4, .07), .1, .1); limb(P(0, 1.45, .1), P(0, 1.54, .16), .07, .065)
    mb = bpy.data.metaballs.new("suit"); mb.resolution = mb.render_resolution = .032; mb.threshold = .32
    for c, r in suit: e = mb.elements.new(); e.co = (c[0], -c[2], c[1]); e.radius = r * 1.62
    o = bpy.data.objects.new("suit", mb); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); nn = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("normal", nn); nn = nn.reshape(-1, 3)
    v += nn * (.011 * np.sin(v[:, 2] * 58 + 5 * np.sin(v[:, 0] * 11)) * smooth(.2, .5, np.abs(np.sin(v[:, 2] * 5))))[:, None]; f = [list(p.vertices) for p in me.polygons]
    add("props", "leather", np.c_[v[:, 0], v[:, 2], -v[:, 1]], f, True)
    # mask: a shell with a dark window, tipped towards the work
    t = rot(.62); c = np.array(P(0, 1.63, .235)); n, m = 24, 14; q = []
    for i in range(m + 1):
        for j in range(n): a, b = i / m * math.pi, j / n * 2 * math.pi; p = np.array([math.sin(a) * math.cos(b) * .135, math.cos(a) * .175, math.sin(a) * math.sin(b) * .15]); p[2] = max(p[2] * (1.1 if p[2] > 0 else .95), -.13); p[0] *= 1 - .18 * max(0, -p[1] / .175); q.append(t @ p + c)
    add("props", "mask", np.array(q), [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m) for j in range(n)], True)
    box("props", "mach", c + t @ np.array([0, .035, .158]), (.125, .085, .02), .008, t); box("props", "visor", c + t @ np.array([0, .035, .169]), (.1, .06, .006), .002, t)
    for s in (-1, 1): box("props", "rub", P(s * .21, .06, -.02), (.12, .12, .3), .04); box("props", "mask", P(s * .09 + .02, 1.16, .58), (.09, .08, .11), .03)
    cyl("props", "mach", P(.11, 1.17, .6), P(.03, 1.13, .78), .014, 10); cyl("props", "galv", P(.03, 1.13, .78), P(.0, 1.1, .84), .01, 10, .006); hose("props", "rub", [P(.13, 1.18, .55), P(.4, .9, .45), P(.7, .25, .1), P(1.5, .04, -.6), P(2.6, .05, -1.4)], .017)

# ---------------------------------------------------------------- moving parts, each round its own origin
def truck():
    """A forklift, nose at +x, with a bundle on its forks. It goes up and down the far aisle."""
    g = "truck"
    box(g, "crane", (-.25, .52, 0), (1.75, .5, 1.02), .09); box(g, "crane", (-.98, .78, 0), (.5, .72, 1.0), .16); box(g, "mach", (-.2, .25, 0), (1.9, .16, .9), .03); box(g, "mach", (-.45, .86, 0), (.62, .14, .56), .06); box(g, "mach", (-.74, 1.16, 0), (.14, .52, .52), .06)
    for x, r, w in ((.52, .33, .26), (-.86, .27, .2)):
        for s in (-1, 1): cyl(g, "rub", (x, r, s * .52 - w / 2), (x, r, s * .52 + w / 2), r, 24); cyl(g, "macp", (x, r, s * (.525 + w / 2)), (x, r, s * (.53 + w / 2)), r * .5, 18)
    for s in (-1, 1): cyl(g, "mach", (.42, .8, s * .46), (.12, 2.12, s * .42), .03, 10); cyl(g, "mach", (-1.02, 1.1, s * .44), (-.72, 2.12, s * .42), .03, 10)
    box(g, "mach", (-.3, 2.14, 0), (.94, .05, .92), .015); [box(g, "mach", (-.3 + x, 2.18, 0), (.03, .04, .86), 0) for x in np.linspace(-.4, .4, 7)]
    hose(g, "mach", [(.4, .8, 0), (.24, 1.06, 0), (.16, 1.12, 0)], .02); cyl(g, "rub", (.15, 1.1, 0), (.12, 1.15, 0), .17, 20)
    for s in (-1, 1): box(g, "mach", (.92, 1.28, s * .3), (.12, 2.3, .09), .01); box(g, "galv", (1.02, 1.2, s * .3), (.06, 2.0, .06), .008); box(g, "mach", (1.62, .36, s * .26), (1.12, .045, .12), .008); box(g, "mach", (1.08, .72, s * .26), (.05, .76, .12), .008); cyl(g, "galv", (.94, .5, s * .13), (.94, 2.2, s * .13), .028, 10)
    for y in (.5, 1.02, 2.4): box(g, "mach", (.98, y, 0), (.08, .1, .84), .01)
    for i in range(4):
        for j in range(3): tube(g, "raw", (1.6, .46 + j * .154, -.24 + i * .154), 1.7, .15, .15, .008, rot(0, math.pi / 2))
    box(g, "crane", (-1.0, 1.2, 0), (.2, .06, .3), .02); cyl(g, "bulb", (-.62, 2.17, .3), (-.62, 2.27, .3), .05, 14)
def movers():
    truck()
    B = ("I", .31, .165, .0125, .009)
    bar("beam", "steel", (0, .155, 0), 6., *B); bar("drop", "steel", (0, .155, 0), .8, *B)
    for x in (-2.985, 2.985): box("cleat", "steel", (x, .155, 0), (.03, .42, .24), .004)
    for x in (-2.55, 2.55): box("cleat", "steel", (x, .155, .05), (.014, .284, .078), .003); box("cleat", "steel", (x, .155, -.05), (.014, .284, .078), .003)
    [cyl("holes", "hole", (x + a, .155 + b, .0048), (x + a, .155 + b, .0062), .013, 14) for x in (-2.2, -.9, .9, 2.2) for a in (-.045, .045) for b in (-.07, 0, .07)]
    # saw bow: two wheels, the band between them
    for z in (-1.02, 1.02):
        box("bow", "macp", (0, .4, z), (.26, .92, .86), .13); box("bow", "mach", (.134, .4, z), (.012, .7, .64), .004); box("bow", "macp", (.142, .4, z), (.012, .66, .6), .004)
        box("bow", "crane", (.155, .4, z - math.copysign(.24, z)), (.03, .16, .03), .008); [box("bow", "mach", (.15, .2 + j * .045, z), (.006, .016, .34), 0) for j in range(4)]; [cyl("bow", "galv", (.14, .4 + q * .27, z + r * .24), (.158, .4 + q * .27, z + r * .24), .014, 8) for q in (-1, 1) for r in (-1, 1)]
    box("bow", "mach", (0, .72, 0), (.2, .2, 2.), .03); box("bow", "crane", (.106, .72, 0), (.012, .07, 1.2), 0); box("bow", "galv", (0, .02, 0), (.0025, .045, 1.9), 0)
    for z in (-.42, .42): box("bow", "mach", (0, .28, z), (.12, .55, .06), .01)
    cyl("bow", "mach", (-.1, .9, .2), (-.1, 1.25, .2), .13, 18)
    # drill heads: one from above, two from the sides
    box("spindle", "macp", (0, .5, 0), (.34, .5, .34), .03); cyl("spindle", "galv", (0, .25, 0), (0, .06, 0), .055, 16); cyl("spindle", "mach", (0, .06, 0), (0, -.2, 0), .013, 10); cyl("spindle", "mach", (0, .75, 0), (0, 1.05, 0), .11, 18)
    # crane: bridge, trolley with its drum, hook block and spreader
    L = 2 * (Z - .85)
    for x in (-.5, .5): box("bridge", "crane", (x, .35, 0), (.28, .62, L), .015); box("bridge", "mach", (x, .68, 0), (.07, .05, L - .4), 0)
    for s in (-1, 1): box("bridge", "crane", (0, .14, s * L / 2), (2.6, .26, .28), .02); [cyl("bridge", "mach", (x, .06, s * L / 2 - .08), (x, .06, s * L / 2 + .08), .13, 20) for x in (-1., 1.)]
    [box("bridge", "crane", (.7, 1.15, z), (.03, .9, .03), 0) for z in np.arange(-L / 2 + .4, L / 2, 1.3)]; box("bridge", "crane", (.7, 1.6, 0), (.035, .035, L - .8), 0); box("bridge", "crane", (.7, 1.2, 0), (.03, .03, L - .8), 0)
    box("trolley", "mach", (0, .85, 0), (1.3, .16, .9), .02); cyl("trolley", "galv", (-.35, 1.08, 0), (.35, 1.08, 0), .16, 22); box("trolley", "macp", (.52, 1.12, .0), (.3, .4, .4), .02); box("trolley", "mach", (-.5, 1.08, 0), (.2, .32, .5), .02)
    box("hook", "crane", (0, .92, 0), (.26, .42, .2), .03); cyl("hook", "mach", (0, .95, -.14), (0, .95, .14), .15, 22); hose("hook", "mach", [(0, .72, 0), (0, .62, 0), (.09, .54, 0), (.06, .44, 0), (-.05, .43, 0), (-.09, .5, 0)], .028, 10)
    box("hook", "crane", (0, .33, 0), (3.6, .16, .12), .015); cyl("hook", "mach", (0, .33, 0), (0, .48, 0), .03, 10)
    for x in (-1.6, 1.6):
        for s in (-1, 1): cyl("hook", "galv", (x, .3, 0), (x, -.02, s * .06), .009, 8)
        box("hook", "mach", (x, -.05, 0), (.09, .07, .2), .01)
    cyl("cable", "galv", (-.07, 0, 0), (-.07, 1, 0), .009, 8); cyl("cable", "galv", (.07, 0, 0), (.07, 1, 0), .009, 8)
    w, h = DOOR
    for i in range(32): box("door", "galv", (0, .1 + i * h / 32, 0), (.05, h / 32 - .012, 2 * w + .1), .012)
    box("door", "crane", (0, .06, 0), (.09, .12, 2 * w), .01)

# ---------------------------------------------------------------- the yard at dawn
FX, BAY, ST = 69., 3.1, 3.9
def yard():
    g = "yard"; box(g, "slab", (X1 + 36, -.1, 0), (72, .19, 90), 0); box(g, "conc", (FX + 3.2, .06, 0), (8.4, .16, 4 * BAY + 1.6), .02)
    for x in (FX, FX + 6.4):
        for i in range(5):
            z = (i - 2) * BAY; t = ST if i % 2 == 0 else ST / 2; bar(g, "steelg", (x, t, z), 2 * t, "I", .3, .3, .018, .012, rot(0, 0, math.pi / 2)); box(g, "galv", (x, .16, z), (.5, .04, .5), .004)
            for y in ((ST, 2 * ST) if i % 2 == 0 else (ST,)): box(g, "steelg", (x, y - .16, z), (.34, .4, .34), .004)
        for i in range(4):
            bar(g, "steelg", (x, ST - .16, (i - 1.5) * BAY), BAY - .3, "I", .31, .165, .014, .01, rot(0, math.pi / 2))
        for z in (-BAY, BAY):
            if x != FX or z < 0: bar(g, "steelg", (x, 2 * ST - .16, z), 2 * BAY - .2, "I", .31, .165, .014, .01, rot(0, math.pi / 2))   # one is still missing
    for i in range(5):
        for y in ((ST, 2 * ST) if i % 2 == 0 else (ST,)): bar(g, "steelg", (FX + 3.2, y - .16, (i - 2) * BAY), 6.1, "I", .31, .165, .014, .01)
    for z in (-1.5 * BAY, 1.5 * BAY): [cyl(g, "steelg", (FX + 6.4, .2 if s > 0 else ST - .3, z - BAY / 2 + .2), (FX + 6.4, ST - .3 if s > 0 else .2, z + BAY / 2 - .2), .035, 8) for s in (-1, 1)]
    r = -math.pi / 2
    for i in range(4):                                                            # wall panels in the lower bays: the four steps
        c = (FX - .02, 1.98, (i - 1.5) * BAY); box(g, "panel", c, (.06, 3.3, BAY - .36), .006); place(f"bay-{i}", (FX - .055, 1.98, c[2]), BAY - .36, 3.3, r)
        [box(g, "panel", (FX - .052, 1.98, c[2] + q), (.012, 3.3, .025), 0) for q in (-1.655, 1.655)]
    box(g, "enamel", (FX - .26, ST + .52, 0), (.07, 1.15, 4 * BAY + .2), .008); place("fascia", (FX - .3, ST + .52, 0), 4 * BAY, 1.15, r)
    for i in range(46): z = (i - 23) * 1.9; box(g, "mach", (X1 + 55, 1., z), (.05, 2., .05), 0)
    for y in (.3, 1.1, 1.9): box(g, "mach", (X1 + 55, y, 0), (.03, .04, 88), 0)
    for i in range(6): bar(g, "raw", (FX - 5.5, .3 + (i // 3) * .33, -8.2 - (i % 3) * .24), 6, "I", .31, .165, .013, .009)
    for x in (FX - 7.5, FX - 3.5): box(g, "wood", (x, .07, -8.4), (.1, .12, 1.), .008)
    box(g, "hall", (X1 + .2, H / 2, 0), (.05, .1, .1), 0)
    places["missing"] = {"c": [FX, 2 * ST - .16, BAY], "yaw": math.pi / 2, "w": 6., "h": .31}

# ---------------------------------------------------------------- into Blender
ALB = dict(floor=(.2, .2, .195), wall=(.075, .088, .083), roof=(.07, .075, .072), conc=(.3, .29, .27), colm=(.045, .12, .098), mull=(.05, .05, .05), galv=(.36, .36, .35), crane=(.5, .31, .08), mach=(.07, .068, .064), macp=(.52, .48, .4), raw=(.13, .11, .1), rub=(.02, .02, .02), wood=(.32, .22, .13),
    chalk=(.03, .04, .037), white=(.7, .69, .65), screen=(.012, .015, .015), enamel=(.02, .018, .016), curtain=(.6, .12, .03), leather=(.09, .06, .04), mask=(.05, .05, .05), visor=(.02, .05, .03), line=(.55, .36, .1), bay=(.8, .8, .8), bulb=(.8, .8, .8), slab=(.24, .235, .225), steelg=(.24, .24, .235), panel=(.68, .63, .55), hall=(.1, .1, .1), steel=(.2, .19, .18), hole=(.01, .01, .01))
def realise(name):
    parts = G[name]; V, F, M, S, n = [], [], [], [], 0; kinds = list(parts)
    for mi, k in enumerate(kinds):
        for v, f, s in parts[k]: V.append(v); F += [[i + n for i in q] for q in f]; M += [mi] * len(f); S += [s] * len(f); n += len(v)
    v = np.concatenate(V); me = bpy.data.meshes.new(name); me.from_pydata(np.c_[v[:, 0], -v[:, 2], v[:, 1]].tolist(), [], F); me.polygons.foreach_set("material_index", M); me.polygons.foreach_set("use_smooth", S)
    for k in kinds:
        m = bpy.data.materials.get(k) or bpy.data.materials.new(k); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*ALB.get(k, (.3, .3, .3)), 1); b.inputs["Roughness"].default_value = .6; me.materials.append(m)
    me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    # Metres, projected along each face's main axis: real texture scale everywhere, no unwrapping.
    nl = len(me.loops); li = np.zeros(nl, int); me.loops.foreach_get("vertex_index", li); np_ = len(me.polygons); no = np.zeros(np_ * 3); me.polygons.foreach_get("normal", no); no = np.abs(no.reshape(-1, 3)); tot = np.zeros(np_, int); me.polygons.foreach_get("loop_total", tot); ax = np.repeat(no.argmax(1), tot); c = verts(o)[li]
    uv = np.where(ax[:, None] == 0, c[:, [1, 2]], np.where(ax[:, None] == 1, c[:, [0, 2]], c[:, [0, 1]])); me.uv_layers.new(name="UVMap").data.foreach_set("uv", uv.astype("f").ravel())
    return o

SCANS = [("flood_lights", "stand", "flood", [(.3, 0, -.9, 2.3), (WELD + 3.1, 0, 1.5, 2.6)]), ("propane_tank", "propane_tank", "propane", [(WELD + 3.7, 0, -2.6, 0), (WELD + 4.1, 0, -2.9, 1), (14.3, 0, -6.2, 0)]), ("metal_toolbox", "metal_toolbox", "tool", [(WELD + .6, .83, -2.05, .3), (6.2, .89, 6.9, 2.)]),
    ("steel_frame_shelves_01", "steel_frame_shelves_01", "shelf", [(20.5, 0, -8.2, 0), (21.7, 0, -8.2, 0), (30.5, 0, -8.2, 0), (31.7, 0, -8.2, 0), (41., 0, -8.2, 0)]), ("ladder_sectioned_01", "ladder_section_01", "ladder", [(10.6, 0, -8.5, 0), (46.5, 0, -8.5, 0)]), ("utility_box_01", "utility_box_01_box_low", "utility", [(18.6, 1., -8.75, 0), (39.6, 1., -8.75, 0), (28.2, 1., -8.75, 0)])]
def scans():
    out = []
    for asset, src, kind, at in SCANS:
        names = [src] if src != "stand" else ["flood_lights_standing_double_a_" + n for n in ("bar", "handle_01", "handle_02", "light_01", "light_02", "stand", "support_01", "support_02")]
        got = bring(asset, names); keep = [o.matrix_world.copy() for o in got]
        if src == "stand":                                                       # these keep their own offsets
            f = f"{SRC}/{asset}/{asset}.blend"
            with bpy.data.libraries.load(f) as (a, b): b.objects = [n for n in a.objects if n in names]
            for o in got: bpy.data.objects.remove(o)
            got = list(b.objects); [bpy.context.scene.collection.objects.link(o) for o in got]
            for o in got: o.hide_render = o.hide_viewport = False
            bpy.context.view_layer.update(); [setattr(o, "matrix_world", o.matrix_world.copy()) for o in got]
        for o in got: uv_layer(o); [o.data.uv_layers.remove(l) for l in list(o.data.uv_layers)[1:]]; o.data.uv_layers[0].name = "UVMap"
        o = join(got, kind) if len(got) > 1 else got[0]; only(o); bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        if tris(o) > 3600: decimate(o, 3600 / tris(o))
        v = verts(o); lo, hi = v.min(0), v.max(0); v -= [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]; o.data.vertices.foreach_set("co", v.ravel()); print("ASSET", kind, tris(o), (hi - lo).round(2))
        for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
        m = bpy.data.materials.new("s_" + kind); m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.3, .25, .18, 1); o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set("material_index", np.zeros(len(o.data.polygons), int))
        for x, y, z, a in at: d = o.copy(); d.data = o.data.copy(); bpy.context.scene.collection.objects.link(d); d.location = (x, -z, y); d.rotation_euler = (0, 0, a); only(d); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); out.append(d)
        bpy.data.objects.remove(o)
    return out

def build():
    clear(); shell(); props(); movers(); yard(); objs = {n: realise(n) for n in G}
    extra = scans(); objs["props"] = join([objs["props"], *extra], "props")
    for n in ("shell", "props", "yard"):
        o = objs[n]; o.data.uv_layers.new(name="light"); o.data.uv_layers.active = o.data.uv_layers["light"]; only(o); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0008, area_weight=0); bpy.ops.object.mode_set(mode="OBJECT")
    for n, o in objs.items(): print("ASSET", n, tris(o))
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/shop.blend"); json.dump({"places": places}, open(f"{OUT}/layout.json", "w"))
    export([objs[n] for n in ("shell", "props", "yard")], "shop.glb"); export([o for n, o in objs.items() if n not in ("shell", "props", "yard")], "parts.glb")

# ---------------------------------------------------------------- light
def light(layer):
    """One layer of light on its own; everything else is dark."""
    s = bpy.context.scene
    for o in [o for o in bpy.data.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)
    w = s.world or bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]
    def lamp(kind, p, e, col=(1, 1, 1), size=.3, look=None, **k):
        l = bpy.data.lights.new("l", kind); l.energy = e; l.color = col
        if kind == "AREA": l.size = size
        elif kind != "SUN": l.shadow_soft_size = size
        [setattr(l, a, b) for a, b in k.items()]; o = bpy.data.objects.new("l", l); s.collection.objects.link(o); o.location = (p[0], -p[2], p[1])
        if look is not None: from mathutils import Vector; o.rotation_euler = (Vector((look[0], -look[2], look[1])) - o.location).to_track_quat("-Z", "Y").to_euler()
        return o
    sky = {"night": ((.10, .19, .30), 1.), "lamps": ((0, 0, 0), 0), "arc": ((0, 0, 0), 0), "dawn": ((.75, .62, .5), 1.)}[layer]
    bg.inputs[0].default_value = (*sky[0], 1); bg.inputs[1].default_value = sky[1]
    if layer == "night": lamp("SPOT", (12.1, 4.6, -1.7), 760, (1, .84, .62), .15, (12., 1.2, -3.9), spot_size=2.1, spot_blend=.9); lamp("SPOT", (15.7, 4.6, -1.4), 700, (.86, .93, 1), .15, (15.7, 1.4, -4.), spot_size=2.1, spot_blend=.9); lamp("SPOT", (.3, 1.5, -.9), 420, (1, .72, .42), .12, (5.5, 1.5, -3.6), spot_size=2.3, spot_blend=.6); lamp("SPOT", (-1.2, 5.6, -.5), 260, (1, .78, .5), .2, (-2.6, 2.6, -8.8), spot_size=1.9, spot_blend=.8)
    if layer == "lamps":
        for i in range(13):
            for z in (-4.4, 4.4): lamp("SPOT", (X0 + 3 + i * (X1 - X0 - 6) / 12, 6.9, z), 520, (1, 1, 1), .25, (X0 + 3 + i * (X1 - X0 - 6) / 12, 0, z), spot_size=2.5, spot_blend=.7)
    if layer == "arc": lamp("POINT", (WELD, 1.22, .13), 160, size=.03)
    if layer == "dawn": lamp("SUN", (0, 0, 0), 5., (1, 1, 1), look=(-1, -.17, -.32), angle=.02)

def bake():
    """bake <group> <layer>, from the environment, so several can run in turn."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/shop.blend"); s = gpu(); size = int(os.environ.get("SIZE", 2048)); s.cycles.samples = int(os.environ.get("SPP", 192)); s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 5; s.cycles.sample_clamp_indirect = 4; s.cycles.use_adaptive_sampling = False
    s.render.image_settings.file_format = "OPEN_EXR"
    for n in ("beam", "drop", "cleat", "holes", "bow", "spindle", "bridge", "trolley", "hook", "cable", "door", "truck"): bpy.data.objects[n].hide_render = True
    for job in os.environ["JOBS"].split(","):
        grp, layer = job.split(":"); o = bpy.data.objects[grp]; img = bpy.data.images.new(job, size, size, float_buffer=True, alpha=False); light(layer)
        for m in o.data.materials:
            t = m.node_tree.nodes.get("bake") or m.node_tree.nodes.new("ShaderNodeTexImage"); t.name = "bake"; t.image = img; m.node_tree.nodes.active = t
        o.data.uv_layers.active = o.data.uv_layers["light"]; only(o)
        bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=6, margin_type="EXTEND")
        a = np.zeros(size * size * 4, "f"); img.pixels.foreach_get(a); np.save(f"{OUT}/{grp}_{layer}.npy", a.reshape(size, size, 4)[..., :3].astype("float16")); print("BAKE", job, a.reshape(-1, 4)[:, :3].mean(0).round(3), "p99", np.percentile(a.reshape(-1, 4)[:, :3], 99).round(2), flush=True)

def look():
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/shop.blend"); s = gpu(); s.cycles.samples = 24; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 960, 560; s.view_settings.exposure = 1.5
    c = bpy.data.cameras.new("c"); c.lens = 24; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co; from mathutils import Vector
    for n in ("beam", "drop", "cleat", "holes", "bow", "spindle", "bridge", "trolley", "hook", "cable", "door", "truck"): bpy.data.objects[n].hide_render = n not in os.environ.get("SHOW", "")
    for i, (l, p, t) in enumerate((("night", (-1, 1.8, 4.2), (1.4, 2.0, -4)), ("lamps", (16, 2.3, 3), (26, 3, -1.5)), ("lamps", (21, 1.9, 4.6), (21.3, 1.5, 0)), ("arc", (36.7, 1.7, 3.6), (37.3, 1.4, -1)), ("dawn", (56.5, 3.4, 0), (FX, 3.7, 0)), ("lamps", (12, 1.9, 1.8), (12.4, 1.5, -4)))):
        if os.environ.get("ONLY") and str(i) not in os.environ["ONLY"]: continue
        light(l); co.location = (p[0], -p[2], p[1]); co.rotation_euler = (Vector((t[0], -t[2], t[1])) - co.location).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = f"{OUT}/look_{i}.png"; bpy.ops.render.render(write_still=True); print("BAKE look", i, flush=True)

{"build": build, "bake": bake, "look": look}[STEP]()
