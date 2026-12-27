"""Separates the official badge (public/brand/codenicely-badge.png) into the two
layers the loader builds it from, without redrawing anything:

  badge-ground.webp  the green ground, with the white marks filled in by the
                     ground's own gradient (a bilinear fit per channel);
  badge-marks.webp   the white marks alone, as alpha.

Laid back together they reproduce the original (mean error 0.5/255); the
loader lays the untouched original over the top at the end anyway. Also
prints the bounding box of every mark (used in LogoLoader.tsx).

  python scripts/badge-layers.py public/brand/codenicely-badge.png public/brand
Needs numpy and Pillow.
"""
import sys, json
import numpy as np
from PIL import Image
src, outd = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGBA")).astype(np.float64)
H, W = im.shape[:2]
rgb, A = im[..., :3], im[..., 3] / 255.0
ys, xs = np.mgrid[0:H, 0:W]
# Fit the gradient (a plane per channel) on clearly-green, opaque pixels.
green = (A > 0.99) & (rgb.min(axis=2) < 170)
X = np.stack([np.ones(green.sum()), xs[green], ys[green], xs[green] * ys[green]], 1)
G = np.zeros_like(rgb)
for c in range(3):
    coef, *_ = np.linalg.lstsq(X, rgb[..., c][green], rcond=None)
    G[..., c] = coef[0] + coef[1] * xs + coef[2] * ys + coef[3] * xs * ys
G = np.clip(G, 0, 255)
# Whiteness: how far each pixel sits from the gradient towards white.
d = 255 - G
w = ((rgb - G) * d).sum(2) / np.maximum((d * d).sum(2), 1)
w = np.clip(w, 0, 1)
def erode(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            o &= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def dilate(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
inner = erode(A > 0.02, 3)
w[~inner] = 0
w[w < 0.04] = 0
# Ground: the gradient under the marks, the original pixels elsewhere.
ground = np.where(dilate(w > 0, 2)[..., None] & inner[..., None], G, rgb)
gimg = np.dstack([ground, A * 255]).round().clip(0, 255).astype(np.uint8)
mimg = np.dstack([np.full((H, W, 3), 255.0), w * A * 255]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(gimg, "RGBA").save(f"{outd}/badge-ground.webp", quality=92, method=6)
Image.fromarray(mimg, "RGBA").save(f"{outd}/badge-marks.webp", quality=92, method=6)
# Error of the recomposed badge against the original.
comp = ground * (1 - w[..., None]) + 255 * w[..., None]
err = np.abs(comp - rgb)[A > 0.5]
print("recompose error: mean %.2f, p99 %.2f, max %.1f" % (err.mean(), np.percentile(err, 99), err.max()))
# Connected components of the marks.
mask = (w * A) > 0.5
lab = np.zeros((H, W), np.int32); n = 0; boxes = []
for y0 in range(H):
    for x0 in np.nonzero(mask[y0] & (lab[y0] == 0))[0]:
        if lab[y0, x0]: continue
        n += 1; stack = [(y0, x0)]; lab[y0, x0] = n
        mnx = mxx = x0; mny = mxy = y0; cnt = 0
        while stack:
            y, x = stack.pop(); cnt += 1
            mnx, mxx, mny, mxy = min(mnx, x), max(mxx, x), min(mny, y), max(mxy, y)
            for yy, xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; stack.append((yy, xx))
        if cnt > 30: boxes.append(dict(x0=int(mnx), y0=int(mny), x1=int(mxx)+1, y1=int(mxy)+1, n=cnt))
boxes.sort(key=lambda b: (b["y0"] // 120, b["x0"]))
json.dump(boxes, open(f"{outd}/badge-boxes.json", "w"), indent=1)
for b in boxes: print(b)
