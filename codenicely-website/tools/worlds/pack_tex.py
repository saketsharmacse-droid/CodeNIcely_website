"""
Packs a world's textures as WebP (needs Pillow and numpy; never runs in the site).
    python tools/worlds/pack_tex.py <sources> <raw> <world>
Leaf textures carry their cut-out in the alpha channel, with the colour bled past
the edge so that mipmaps don't pick up a dark or white rim.
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
SRC, RAW, W = sys.argv[1:4]
OUT = f"public/3d/worlds/{W}/"; os.makedirs(OUT, exist_ok=True)
def ph(p): return Image.open(f"{SRC}/{p}")
def put(im, name, size, q=78, alpha_q=80):
    im = im.resize(size if isinstance(size, tuple) else (size, size), Image.LANCZOS)
    im.save(OUT + name + ".webp", quality=q, method=6, alpha_quality=alpha_q, exact=im.mode == "RGBA")
    print(f"{name:18s}{os.path.getsize(OUT + name + '.webp') // 1024:5d} KB")
def grey(p):
    a = np.asarray(ph(p)); a = a[..., 0] if a.ndim == 3 else a
    return (a / (65535 if a.dtype != np.uint8 else 255) * 255).astype("uint8")
def leaf(diff, alpha):
    c = ph(diff).convert("RGB") if isinstance(diff, str) else diff; a = grey(alpha) if isinstance(alpha, str) else alpha
    a = np.asarray(Image.fromarray(a).resize(c.size)); f = np.asarray(c).astype("f"); m = (a > 110).astype("f")[..., None]
    col, w = f * m, m
    for r in (2, 4, 8, 16, 32, 64):
        b = np.stack([np.asarray(Image.fromarray(np.clip((f * m)[..., k], 0, 255).astype("uint8")).filter(ImageFilter.BoxBlur(r))) for k in range(3)], -1).astype("f")
        n = np.asarray(Image.fromarray((m[..., 0] * 255).astype("uint8")).filter(ImageFilter.BoxBlur(r))).astype("f")[..., None] / 255
        fill = np.where((w < .5) & (n > .02), b / np.maximum(n, .02), 0); col = np.where(w > .5, col, fill); w = np.where(n > .02, 1, w)
    col = np.where(w > .5, col, (f * m).sum((0, 1)) / m.sum())
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), a]).astype("uint8"), "RGBA")

def forest():
    for k in "abc":
        put(ph(f"fir_tree_01/textures/fir_tree_01_trunk_{k}_diff_1k.png").convert("RGB"), f"trunk_{k}", 1024, 74)
        put(ph(f"fir_tree_01/textures/fir_tree_01_trunk_{k}_nor_gl_1k.png").convert("RGB"), f"trunk_{k}_n", 512, 80)
    put(ph("fir_tree_01/textures/fir_tree_01_bark_diff_1k.png").convert("RGB"), "bark", 512)
    put(ph("fir_tree_01/textures/fir_tree_01_bark_nor_gl_1k.png").convert("RGB"), "bark_n", 512)
    put(leaf("fir_tree_01/textures/fir_tree_01_twig_diff_1k.png", "fir_tree_01/textures/fir_tree_01_twig_alpha_1k.png"), "twig", 1024, 76)
    put(leaf("fern_02/textures/fern_02_diff_1k.jpg", "fern_02/textures/fern_02_alpha_1k.png"), "fern", 1024, 76)
    put(ph("rock_moss_set_01/textures/rock_moss_set_01_diff_1k.jpg").convert("RGB"), "rock", 1024, 72)
    put(ph("dead_tree_trunk_02/textures/dead_tree_trunk_02_diff_1k.jpg").convert("RGB"), "log", 512)
    put(ph("tree_stump_01/textures/tree_stump_01_diff_1k.jpg").convert("RGB"), "stump", 512)
    put(Image.open(RAW + "/rock_moss_set_01_nor.png").convert("RGB"), "rock_n", 512)
    for a, n in (("forest_leaves_02", "litter"), ("forrest_ground_01", "moss"), ("forest_ground_04", "earth")):
        put(ph(f"tex/{a}_Diffuse.jpg").convert("RGB"), n, 1024, 70)
    for a, n in (("forest_leaves_02", "litter"), ("forest_ground_04", "earth")):
        put(ph(f"tex/{a}_nor_gl.jpg").convert("RGB"), n + "_n", 1024, 62)
    put(ph("tex/bark_brown_02_Diffuse.jpg").convert("RGB"), "wood", 512)
    put(Image.open(RAW + "/ground_mask.png").convert("RGB"), "ground_mask", (1024, 1424), 88)
    s = Image.new("RGBA", (1536, 1024))
    for i, k in enumerate("abc"):
        c = Image.open(RAW + f"/card_{k}.png").convert("RGBA"); s.paste(leaf(c.convert("RGB"), np.asarray(c)[..., 3]), (i * 512, 0))
    put(s, "cards", (1536, 1024), 76)
globals()[W]()
