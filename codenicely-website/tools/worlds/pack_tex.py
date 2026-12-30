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
def sea_fan(seed):
    """A branching colony, grown outwards from its foot and drawn flat, colour in RGB and shape in alpha."""
    from PIL import ImageDraw
    r = np.random.default_rng(seed); N = 2048; m = Image.new("L", (N, N)); c = Image.new("L", (N, N), 120); dm, dc = ImageDraw.Draw(m), ImageDraw.Draw(c)
    ends = [(N / 2, N - 4, -np.pi / 2 + a, 30.0, 0) for a in (-.35, 0, .3)]; taken = np.zeros((128, 128), bool)
    while ends:
        x, y, a, w, g = ends.pop(0); L = r.uniform(26, 44); x2, y2 = x + np.cos(a) * L, y + np.sin(a) * L; cx, cy = int(x2 / 16), int(y2 / 16)
        ex, ey = (x2 / N - .5) / .49, (y2 / N - .53) / .5
        if ex * ex + ey * ey > 1 + .08 * np.sin(a * 9) or not (0 <= cx < 128 and 0 <= cy < 128): continue
        if g > 3 and taken[cy, cx]: continue
        taken[cy, cx] = True; w2 = max(w * .965, 6.5)
        dm.line((x, y, x2, y2), fill=255, width=int(w)); dm.ellipse((x2 - w2 / 2, y2 - w2 / 2, x2 + w2 / 2, y2 + w2 / 2), fill=255); dc.line((x, y, x2, y2), fill=int(np.clip(90 + g * 2.2 + r.uniform(-14, 14), 60, 235)), width=int(w) + 6)
        out = np.arctan2(y2 - N * .97, x2 - N / 2); a2 = a * .8 + out * .2
        ends.append((x2, y2, a2 + r.uniform(-.22, .22), w2, g + 1))
        if r.random() < (.62 if g < 40 else .4): ends.append((x2, y2, a2 + r.choice([-1, 1]) * r.uniform(.45, .85), max(w2 * .72, 6.5), g + 1))
    c = np.asarray(c).astype("f"); col = np.stack([c, c, c], -1)
    return leaf(Image.fromarray(np.clip(col, 0, 255).astype("uint8")), np.asarray(m))

def dive():
    put(ph("tex/dark_rock_02_Diffuse.jpg").convert("RGB"), "rock", 1024, 74); put(ph("tex/dark_rock_02_nor_gl.jpg").convert("RGB"), "rock_n", 1024, 72)
    put(ph("tex/coral_mud_01_Diffuse.jpg").convert("RGB"), "crust", 1024, 70); put(ph("tex/coral_mud_01_nor_gl.jpg").convert("RGB"), "crust_n", 512, 74)
    put(ph("coast_rocks_01/textures/coast_rocks_01_diff_1k.jpg").convert("RGB"), "bed", 1024, 76)
    put(ph("ocean_buoy/textures/ocean_buoy_diff_1k.jpg").convert("RGB"), "buoy", 1024, 76)
    put(ph("tex/concrete_floor_worn_001_Diffuse.jpg").convert("RGB"), "cast", 512, 74)
    put(sea_fan(5), "fan", 768, 56, 60)
def fabrication():
    grey_ = lambda p: Image.open(f"{SRC}/{p}").convert("L").convert("RGB")
    put(grey_("tex/concrete_floor_worn_001_Diffuse.jpg"), "concrete", 1024, 76); put(ph("tex/concrete_floor_worn_001_nor_gl.jpg").convert("RGB"), "concrete_n", 512, 78)
    put(ph("tex/corrugated_iron_02_nor_gl.jpg").convert("RGB"), "sheet_n", 512, 82); put(ph("tex/rust_coarse_01_Diffuse.jpg").convert("RGB"), "rust", 1024, 72); put(grey_("tex/green_metal_rust_Diffuse.jpg"), "wear", 512, 76)
    for a, f, k in (("flood_lights", "flood_lights", "flood"), ("propane_tank",) * 2 + ("propane",), ("metal_toolbox",) * 2 + ("tool",), ("steel_frame_shelves_01",) * 2 + ("shelf",), ("ladder_sectioned_01",) * 2 + ("ladder",), ("utility_box_01",) * 2 + ("utility",)):
        put(ph(f"{a}/textures/{f}_diff_1k.jpg").convert("RGB"), "s_" + k, 512, 74)
    lights()
def lights():
    """The four baked layers: night in colour, then lamps, arc and dawn as one channel each. Stored as square roots of a share of each layer's brightest level."""
    import json
    L = json.load(open(RAW + "/layout.json")); L["gain"] = {}
    def layer(g, n):
        a = np.load(f"{RAW}/{g}_{n}.npy").astype("f"); a = np.nan_to_num(a)
        # One pass of a small edge-keeping average: takes the sampling noise, keeps shadow edges.
        s = np.pad(a, ((1, 1), (1, 1), (0, 0)), "edge"); acc, w = np.zeros_like(a), np.zeros(a.shape[:2] + (1,), "f"); l0 = np.sqrt(a.mean(2, keepdims=True) + 1e-4)
        for y in (0, 1, 2):
            for x in (0, 1, 2): b = s[y:y + a.shape[0], x:x + a.shape[1]]; k = np.exp(-((np.sqrt(b.mean(2, keepdims=True) + 1e-4) - l0) / (.10 * l0 + .02)) ** 2); acc += b * k; w += k
        a = acc / w; hi = float(np.percentile(a, 99.7)); return np.sqrt(np.clip(a / hi, 0, 1)), hi
    def save(img, n, q): Image.fromarray((img[::-1] * 255 + .5).astype("uint8")).save(OUT + n + ".webp", quality=q, method=6); print(f"{n:18s}{os.path.getsize(OUT + n + '.webp') // 1024:5d} KB")
    for g in ("shell", "props"):
        n, a = layer(g, "night"); save(n, g + "_night", 82); ch, gains = [], [a]
        for k in ("lamps", "arc", "dawn"): m, h = layer(g, k); ch.append(m.mean(2)); gains.append(h)
        save(np.stack(ch, 2), g + "_mix", 88); L["gain"][g] = gains
    d, h = layer("yard", "dawn"); save(d, "yard_dawn", 82); L["gain"]["yard"] = [h]
    json.dump(L, open(OUT + "layout.json", "w"))
if __name__ == "__main__": globals()[W]()
