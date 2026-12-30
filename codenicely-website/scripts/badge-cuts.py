"""Cuts three pieces of the badge's own layers (see badge-layers.py) out in
advance, so that the loader needs no clip or mask while it moves:

  badge-disc.webp  the disc, from the ground
  badge-ring.webp  the C, from the marks
  badge-diag.webp  the N's diagonal, from the marks

  python scripts/badge-cuts.py public/brand
Needs numpy and Pillow.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
d = sys.argv[1]
load = lambda n: np.asarray(Image.open(f"{d}/{n}.webp").convert("RGBA")).astype(np.float64)
ground, marks = load("badge-ground"), load("badge-marks")
H, W = ground.shape[:2]
ys, xs = np.mgrid[0:H, 0:W] + 0.5
r = np.hypot(xs - 0.265 * W, ys - 0.5 * H)
inside = lambda e: np.clip(e - r + 0.5, 0, 1)
S = 4
poly = Image.new("L", (W * S, H * S))
ImageDraw.Draw(poly).polygon([(x * W * S / 100, y * H * S / 100) for x, y in [(19.231, 32.193), (23.504, 32.193), (33.974, 67.404), (30.342, 67.404)]], fill=255)
diag = np.asarray(poly.resize((W, H), Image.BOX)) / 255
def save(a, m, n):
    o = a.copy()
    o[..., 3] *= m
    Image.fromarray(o.round().astype(np.uint8), "RGBA").save(f"{d}/{n}.webp", quality=92, method=6)
save(ground, inside(0.4955 * H), "badge-disc")
save(marks, inside(0.47 * H) * (1 - inside(0.27 * H)), "badge-ring")
save(marks, diag, "badge-diag")
