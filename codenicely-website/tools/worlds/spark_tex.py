"""The First Spark's pictures: the drawing on the bench, and the workshop's wood and plaster.
    python tools/worlds/spark_tex.py <sources>
The drawing keeps, beside the ink itself, when each stroke was made, so the page can draw it."""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = sys.argv[1]; OUT = "public/3d/worlds/spark/"; os.makedirs(OUT, exist_ok=True)
W, L = .5, .66; K = 4096 / L; w, h = int(W * K), 4096
ink = Image.new("L", (w, h), 0); when = Image.new("L", (w, h), 0); di, dw = ImageDraw.Draw(ink), ImageDraw.Draw(when); r = random.Random(8)
def stroke(pts, t0, t1, wide=.0009, dark=1., shake=.0004, twice=False):
    """pts in metres from the middle of the sheet, y towards the reader."""
    q = []
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.dist(a, b) / .004)); q += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    q.append(pts[-1]); f = r.random() * 9
    q = [(x + shake * math.sin(i * .31 + f), y + shake * math.cos(i * .23 + f * 2)) for i, (x, y) in enumerate(q)]; px = [((x + W / 2) * K, (y + L / 2) * K) for x, y in q]; n = max(1, len(px) - 1)
    for i in range(n):
        p = .62 + .38 * math.sin(3.1 * (i + .5) / n) + .12 * (r.random() - .5); u = int(255 * (t0 + (t1 - t0) * i / n))
        dw.line([px[i], px[i + 1]], fill=u, width=int(wide * K * 3.2)); di.line([px[i], px[i + 1]], fill=int(255 * min(1, dark * p)), width=max(2, int(wide * K * (.8 + .3 * p))))
    if twice: stroke([(x + .0011, y - .0008) for x, y in pts], t0, t1, wide * .7, dark * .5, shake * 1.6)
def ell(c, a, b, u=0, v=2 * math.pi, n=48): return [(c[0] + math.cos(u + (v - u) * i / n) * a, c[1] + math.sin(u + (v - u) * i / n) * b) for i in range(n + 1)]
def prof(t, R=.155):
    if t > .45: a = (t - .45) / .55 * math.pi / 2; return R * math.cos(a), .245 + .155 * math.sin(a)
    u = t / .45; return .024 + (R - .024) * math.sin(u * math.pi / 2) ** 1.15, u * .245
def bag(c, s, t0, t1, d=1., wide=.0008):
    P = [prof(i / 30) for i in range(31)]
    for k, m in enumerate((1, -1, .55, -.55, .12)): stroke([(c[0] + p[0] * m * s, c[1] - p[1] * s) for p in P], t0 + (t1 - t0) * k * .18, t0 + (t1 - t0) * (k * .18 + .28), wide * (1 if abs(m) == 1 else .7), d * (1 if abs(m) == 1 else .6))
    b = .03 * s; stroke([(c[0] - b, c[1] + .09 * s), (c[0] + b, c[1] + .09 * s), (c[0] + b * .85, c[1] + .125 * s), (c[0] - b * .85, c[1] + .125 * s), (c[0] - b, c[1] + .09 * s)], t1 - .06, t1, wide, d)
    for m in (-1, 1): stroke([(c[0] + m * .024 * s, c[1]), (c[0] + m * b, c[1] + .09 * s)], t1 - .1, t1 - .05, wide * .6, d * .7)
# centre lines and setting-out, faint
stroke([(0, .29), (0, -.3)], 0, .1, .0006, .42); foot = .15
for y in (foot, foot - .245 * .95, foot - .4 * .95): stroke([(-.2, y), (.2, y)], .05, .16, .0005, .36)
for a in (.1, .13, .155): stroke(ell((0, foot - .245 * .95), a, a * .95), .08, .24, .0005, .3)
# measured heights and widths
for x, a, b in ((.205, foot, foot - .38), (.19, foot, foot - .233)):
    stroke([(x, a), (x, b)], .2, .3, .0007, .75)
    for y, e in ((a, -1), (b, 1)): stroke([(x - .004, y + e * .008), (x, y), (x + .004, y + e * .008)], .28, .31, .0007, .8)
stroke([(-.155, .2), (.155, .2)], .22, .32, .0007, .75)
for x, e in ((-.155, 1), (.155, -1)): stroke([(x + e * .008, .196), (x, .2), (x + e * .008, .204)], .3, .33, .0007, .8)
# first thoughts round the edge: a squat one, a long one, crossed out; and the one that was kept
bag((-.198, -.2), .2, .02, .16); bag((-.2, -.045), .16, .1, .24); stroke([(-.24, -.10), (-.165, -.03)], .24, .27, .0013, .95); stroke([(-.17, -.105), (-.235, -.025)], .26, .29, .0013, .95)
bag((.2, -.235), .15, .16, .3); stroke(ell((.2, -.25), .036, .045, -.6, 5.9), .3, .38, .0011, .9, twice=True)
# the shape of one strip of cloth, with its stitches
P = [prof(i / 40) for i in range(41)]; gx = -.2
for m in (-1, 1): stroke([(gx + m * p[0] * .2, .225 - i / 40 * .2) for i, p in enumerate(P)], .34, .48, .0009, .9)
for i in range(2, 40, 2): stroke([(gx + P[i][0] * .2 - .0035, .225 - i / 40 * .2), (gx + P[i][0] * .2 - .0015, .225 - i / 40 * .2 - .002)], .46 + i * .002, .47 + i * .002, .0006, .8)
# burner and flame, studied larger
c = (.19, .235); stroke([(c[0] - .022, c[1]), (c[0] - .015, c[1] + .02), (c[0] + .015, c[1] + .02), (c[0] + .022, c[1])], .42, .5, .0009, .9); stroke(ell(c, .022, .005), .46, .54, .0008, .8)
for m, q in ((1, 1), (.55, .8)): stroke([(c[0] + math.sin(i / 20 * math.pi) * .015 * m * (1 if i < 10 else 1 - (i - 10) / 14), c[1] - i / 20 * .06 * q) for i in range(21)] + [(c[0] - math.sin(i / 20 * math.pi) * .015 * m * (1 if i < 10 else 1 - (i - 10) / 14), c[1] - i / 20 * .06 * q) for i in range(20, -1, -1)], .5, .62, .0008, .85)
# notes to self, too quick to read
for x, y, n, m in ((-.236, .262, 2, .07), (.06, .272, 3, .11), (.155, -.15, 3, .075), (-.236, -.292, 2, .085)):
    for i in range(n): stroke([(x + j * .0016, y + i * .0095 + .0016 * math.sin(j * 1.9 + i) * (1 + .7 * math.sin(j * .7 + i * 3)) * (0 if j % 9 == 8 else 1)) for j in range(int(m * (1 - .25 * (i == n - 1)) / .0016))], .6 + i * .08, .7 + i * .08, .0006, .75, .0002)
# shading under the belly, quick parallel lines
for i in range(26): x = .05 + i * .0036; y = foot - .11 - i * .0028; stroke([(x, y), (x + .02, y - .03)], .72 + i * .008, .73 + i * .008, .0006, .5)
g = np.asarray(ink.filter(ImageFilter.GaussianBlur(1.1))).astype("f"); n = np.random.default_rng(2).random(g.shape) * .5 + .62; ink = Image.fromarray(np.clip(g * n, 0, 255).astype("uint8")) # graphite takes unevenly on paper
S = (1160, 1536); im = Image.merge("RGB", (ink.resize(S, Image.LANCZOS), when.resize(S, Image.BILINEAR), Image.new("L", S))); im.save(OUT + "drawing.webp", quality=80, method=6)
def put(f, name, s, q=74, box=None):
    i = Image.open(f"{SRC}/tex/{f}.jpg").convert("RGB"); i = i.crop(box) if box else i; i.resize((s, s), Image.LANCZOS).save(OUT + name + ".webp", quality=q, method=6)
put("wood_table_worn_Diffuse", "wood", 1024); put("wood_table_worn_nor_gl", "wood_n", 512, 82)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(OUT + f) // 1024, "KB")
