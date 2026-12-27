"""paint.py WHO — the v2 face maps, in the canonical mesh's UV layout, at 2048².

The photographic bake (bake.py) carries what the sources carry well at 120–180 px
per face: skin tone, the beard's real extent, light and shade. Fine features are
then laid over it crisply at the landmark positions measured from the same
frames: brows as hair strokes inside the measured brow outline, lash lines along
the measured lid edges, the lips inside their measured contour with a seam, the
nostrils, the beard and moustache as strands inside the region the photographs
show dark. A height map of the face's creases (lip seam and border, philtrum,
nostrils, alar and nasolabial creases, eyelid creases, brow ridge, chin crease)
gives a normal map and, blurred, the geometry's displacement. Nothing is
sharpened: detail is drawn, at 2048, where the landmarks say it is.

Outputs (mp/): WHO-col2.jpg, WHO-nrm2.png (8-bit RGB normal), WHO-h2.png (16-bit).
"""
import json, sys, math, numpy as np, cv2

S = "C:/Users/saket/AppData/Local/Temp/claude/s/155751043452/scratchpad/p7/mp"
who = sys.argv[1]
T = 2048
SH = json.load(open(S + "/shapes.json"))
UV = np.array(SH["uv"])  # per vertex, v up
PX = np.c_[UV[:, 0] * T, (1 - UV[:, 1]) * T]  # pixel coords
rng = np.random.default_rng(7 if who == "meghal" else 11)

def P(i): return PX[i].copy()
def pts(ix): return np.array([PX[i] for i in ix])
def lerp(a, b, t): return a + (b - a) * t
def poly(img, ix_or_pts, val, closed=True, w=None):
    p = ix_or_pts if isinstance(ix_or_pts, np.ndarray) else pts(ix_or_pts)
    q = np.round(p * 16).astype(np.int32)
    if w is None: cv2.fillPoly(img, [q], val, cv2.LINE_AA, shift=4)
    else: cv2.polylines(img, [q], closed, val, int(w), cv2.LINE_AA, shift=4)
def blur(a, s): return cv2.GaussianBlur(a, (0, 0), s) if s > 0 else a
def curve(a, c, b, n=40):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * c + t ** 2 * b

# ---------------------------------------------------------------- landmarks
LIP_UP_O = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291]
LIP_LO_O = [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61]
LIP_UP_I = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308]
LIP_LO_I = [308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 78]
EYES = {  # upper lid (outer → inner), lower lid, brow upper, brow lower
    "R": dict(up=[33, 246, 161, 160, 159, 158, 157, 173, 133], lo=[33, 7, 163, 144, 145, 153, 154, 155, 133],
              bu=[70, 63, 105, 66, 107], bl=[46, 53, 52, 65, 55]),
    "L": dict(up=[263, 466, 388, 387, 386, 385, 384, 398, 362], lo=[263, 249, 390, 373, 374, 380, 381, 382, 362],
              bu=[300, 293, 334, 296, 336], bl=[276, 283, 282, 295, 285]),
}

# ---------------------------------------------------------------- base colour
base = cv2.imread(f"{S}/{who}-tex.jpg").astype(np.float32)
base = cv2.resize(base, (T, T), interpolation=cv2.INTER_CUBIC)
# remove JPEG blocking and noise but keep edges (an edge-preserving smooth, not a sharpen)
base = cv2.bilateralFilter(base, 9, 18, 7)
skinJ = json.load(open(f"{S}/{who}-skin.json"))["skin"]  # RGB
skin = np.array(skinJ[::-1], np.float32)  # BGR

if who == "ujjwal":
    # a hair strand lies across the forehead in one source photo: inpaint dark thin marks above the brows
    lab = cv2.cvtColor(base.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB)
    browTop = min(P(i)[1] for i in EYES["R"]["bu"] + EYES["L"]["bu"])
    L = lab[..., 0].astype(np.float32)
    dark = (blur(L, 21) - L) > 3.5
    zone = np.zeros((T, T), bool); zone[: int(browTop - 40)] = True
    m = (dark & zone).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); m = cv2.dilate(m, np.ones((11, 11), np.uint8))
    base = cv2.inpaint(base.clip(0, 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32)
    # the two photos were colour-matched into a grey cast: warm the skin back towards the cheek colour
    hsv = cv2.cvtColor(base.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.22, 0, 255)
    base = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)

_cx = (PX[234][0] + PX[454][0]) / 2
_hw = abs(PX[454][0] - PX[234][0]) / 2
_xx = np.abs(np.arange(T, dtype=np.float32) - _cx) / _hw
_w = np.clip((_xx - 0.62) / 0.25, 0, 1)[None, :, None]
base = base * (1 - _w) + blur(base, 28) * _w
col = base.copy()
H = np.zeros((T, T), np.float32)
lum = cv2.cvtColor(base.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255

def over(color, alpha):
    """Composite a flat colour (BGR) with a per-pixel alpha (0..1)."""
    global col
    a = np.clip(alpha, 0, 1)[..., None]
    col = col * (1 - a) + np.array(color, np.float32) * a

def shade(alpha, k):
    """Darken (k<1) or lighten (k>1) by a factor, weighted by alpha."""
    global col
    a = np.clip(alpha, 0, 1)[..., None]
    col = col * (1 - a) + col * k * a

def layer(): return np.zeros((T, T), np.float32)

# ---------------------------------------------------------------- shading cues (soft, anatomical)
noseTip, subN = P(1), P(2)
for side, (ala, alaTop, corner) in {"R": (98, 129, 61), "L": (327, 358, 291)}.items():
    a = P(ala); top = P(alaTop); c = P(corner)
    out = (c - P(0)); out /= np.linalg.norm(out) + 1e-6
    # nasolabial fold: from beside the nose wing, bowing outward, to beyond the mouth corner
    start = lerp(top, a, 0.55) + out * 18
    end = c + out * 46 + np.array([0, 40])
    ctrl = lerp(start, end, 0.5) + out * 34
    nl = layer(); poly(nl, curve(start, ctrl, end), 1.0, False, 7)
    H -= blur(nl, 7) * 2.2
    shade(blur(nl, 16) * 1.6, 0.86)
    # alar crease: an arc around the nose wing
    cen = lerp(a, top, 0.45); r = np.linalg.norm(top - a) * 0.75
    ang = math.atan2(*(a - cen)[::-1])
    arc = np.array([cen + r * np.array([math.cos(ang + s * t), math.sin(ang + s * t)]) for t in np.linspace(-1.4, 1.2, 30)
                    for s in [1 if side == "L" else -1]])
    al = layer(); poly(al, arc, 1.0, False, 5)
    H -= blur(al, 4) * 1.2
    # nostril: between the subnasale and the wing base, tucked under the tip
    nc = lerp(lerp(subN, a, 0.55), noseTip, 0.12)
    ax = a - subN; ang = math.degrees(math.atan2(ax[1], ax[0]))
    nm = layer()
    cv2.ellipse(nm, (int(nc[0] * 16), int(nc[1] * 16)), (int(np.linalg.norm(ax) * 0.3 * 16), int(np.linalg.norm(ax) * 0.13 * 16)), ang, 0, 360, 1.0, -1, cv2.LINE_AA, 4)
    H -= blur(nm, 2.5) * 3.0
    over(skin * 0.34, blur(nm, 3.0) * 0.62)

# philtrum: two soft columns from the lip's peaks to the nose base, a hollow between
for pk, ala in [(37, 98), (267, 327)]:
    ph = layer(); poly(ph, np.array([P(pk), lerp(subN, P(ala), 0.22)]), 1.0, False, 9)
    H += blur(ph, 5) * 0.9
ph = layer(); poly(ph, np.array([P(0), subN]), 1.0, False, 7); H -= blur(ph, 6) * 0.5

# ---------------------------------------------------------------- lips
lipO = layer(); poly(lipO, LIP_UP_O + LIP_LO_O[1:-1], 1.0)
lipUp = layer(); poly(lipUp, np.vstack([pts(LIP_UP_O), pts(LIP_UP_I)[::-1]]), 1.0)
lipLo = layer(); poly(lipLo, np.vstack([pts(LIP_LO_O), pts(LIP_LO_I)[::-1]]), 1.0)
m = cv2.erode((lipO > 0.5).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
lipCol = np.median(base[m], axis=0) if m.any() else skin * 0.8
lipCol = (lipCol * 0.55 + skin * 0.45) * np.array([0.86, 0.86, 0.98])  # a skin-related lip tone, slightly deeper
over(lipCol * 0.8, blur(lipUp, 1.2) * 0.7)  # the upper lip sits in shadow
over(lipCol * 0.86, blur(lipLo, 1.2) * 0.7)
# the band between the inner lip contours is the closed mouth's meeting line on the model:
# the photos show teeth there (both sources smile), so it takes the lip colour instead
inner = layer(); poly(inner, np.vstack([pts(LIP_UP_I), pts(LIP_LO_I)[::-1]]), 1.0)
inner = cv2.dilate(inner, np.ones((5, 5), np.uint8))
over(lipCol * 0.8, blur(inner, 1.0))
# vermilion border: a fine darker edge, then a faint light line just outside the upper lip (the "white roll")
edge = layer(); poly(edge, LIP_UP_O, 1.0, False, 3); poly(edge, LIP_LO_O, 1.0, False, 2)
shade(blur(edge, 1.0) * 0.5, 0.8)
roll = layer(); poly(roll, pts(LIP_UP_O) + np.array([0, -6]), 1.0, False, 4)
shade(blur(roll, 2) * 0.35, 1.08)
H += blur(lipO, 6) * 0.6 + blur(edge, 1.5) * 0.3
# the seam: where the lips meet
sp = (pts(LIP_UP_I) + pts(LIP_LO_I)[::-1]) / 2
sp[:, 1] += 3 * np.sin(np.linspace(0, np.pi, len(sp)))  # a slight downward bow at the centre
seam = layer()
for i in range(len(sp) - 1):
    t = abs((i + 0.5) / (len(sp) - 1) - 0.5) * 2
    poly(seam, sp[i:i + 2], float(1 - 0.55 * t), False, 5)
over(lipCol * 0.32, blur(seam, 1.6) * 0.8)
H -= blur(seam, 2) * 2.4
# a soft highlight on the lower lip
lo_c = pts(LIP_LO_O).mean(0) * 0.4 + pts(LIP_LO_I).mean(0) * 0.6
hl = layer(); cv2.ellipse(hl, (int(lo_c[0] * 16), int(lo_c[1] * 16)), (int(np.ptp(pts(LIP_LO_O)[:, 0]) * 0.22 * 16), 9 * 16), 0, 0, 360, 1.0, -1, cv2.LINE_AA, 4)
shade(blur(hl, 6) * 0.5, 1.12)

# chin crease, below the lower lip
cc = lerp(P(17), P(200), 0.55)
cw = np.ptp(pts(LIP_LO_O)[:, 0]) * 0.36
cr = layer(); poly(cr, curve(cc + np.array([-cw, -10]), cc + np.array([0, 8]), cc + np.array([cw, -10])), 1.0, False, 6)
H -= blur(cr, 6) * 1.2
shade(blur(cr, 10) * 0.8, 0.9)

# ---------------------------------------------------------------- eyes: creases, lash lines, sockets
for k, E in EYES.items():
    up, lo, bu, bl = pts(E["up"]), pts(E["lo"]), pts(E["bu"]), pts(E["bl"])
    # brow ridge: raised under the brows
    br = layer(); poly(br, np.vstack([bu, bl[::-1]]), 1.0)
    H += blur(cv2.dilate(br, np.ones((25, 25), np.uint8)), 14) * 1.2
    # the upper eyelid crease: a line a third of the way from lid to brow, following the lid
    bl_s = np.array([np.interp(np.linspace(0, 1, len(up)), np.linspace(0, 1, len(bl)), bl[:, d]) for d in (0, 1)]).T
    if np.linalg.norm(bl_s[0] - up[0]) > np.linalg.norm(bl_s[-1] - up[0]): bl_s = bl_s[::-1]
    crease = lerp(up, bl_s, 0.3)[1:-1]
    cl = layer(); poly(cl, crease, 1.0, False, 5)
    H -= blur(cl, 3) * 1.6
    shade(blur(cl, 7) * 1.1, 0.84)
    # socket: a little shadow between crease and lid; and below the lower lid
    sock = layer(); poly(sock, np.vstack([up, crease[::-1]]), 1.0)
    shade(blur(sock, 9) * 0.5, 0.9)
    lo_l = layer(); poly(lo_l, lo + np.array([0, 14]), 1.0, False, 5)
    H -= blur(lo_l, 4) * 0.6
    shade(blur(lo_l, 10) * 0.5, 0.9)
    # lash line along the upper lid: heavier towards the outer corner, a slight flick
    n = len(up)
    for i in range(n - 1):
        t = i / (n - 2)
        w = 12 - 7 * t  # outer (index 0) heavier
        seg = layer(); poly(seg, up[i:i + 2], 1.0, False, max(3, int(w)))
        over((22, 18, 16), blur(seg, 0.8) * 0.95)
    out = up[0] - up[1]; out /= np.linalg.norm(out) + 1e-6
    fl = layer(); poly(fl, np.array([up[0], up[0] + out * 16 + np.array([0, -6])]), 1.0, False, 5)
    over((22, 18, 16), blur(fl, 0.8) * 0.8)
    # lower lash line: fine and light
    ll = layer(); poly(ll, lo, 1.0, False, 3)
    over((40, 34, 32), blur(ll, 0.8) * 0.45)

    # ---- brows: hair strokes inside the measured outline ----
    bm = layer(); poly(bm, np.vstack([bu, bl[::-1]]), 1.0)
    bmD = cv2.dilate(bm, np.ones((5, 5), np.uint8))
    inside = bm > 0.5
    browCol = np.percentile(base[inside], 12, axis=0) if inside.any() else np.array([25, 22, 20.0])
    browCol = np.minimum(browCol, skin * 0.35)
    over(browCol * 1.15, blur(bm, 3) * 0.45)  # an underlayer so the brow has body
    ys, xs = np.nonzero(inside)
    inner, outer = bu[-1], bu[0]  # inner end → outer end
    axis = (outer - inner) / (np.linalg.norm(outer - inner) + 1e-6)
    strokes = layer(); sh = layer()
    for _ in range(int(len(xs) / 55)):
        j = rng.integers(len(xs)); p0 = np.array([xs[j], ys[j]], np.float32)
        t = np.clip(np.dot(p0 - inner, axis) / (np.linalg.norm(outer - inner) + 1e-6), 0, 1)
        # hairs at the inner end stand more upright; along the brow they lie towards the tail
        up_v = np.array([0, -1.0])
        d = axis * (0.35 + 0.65 * t) + up_v * (0.85 * (1 - t) + 0.15)
        d /= np.linalg.norm(d)
        L = 14 + rng.random() * 16
        q = np.array([p0, p0 + d * L * 0.5 + np.array([0, 2.0]), p0 + d * L])
        poly(strokes, curve(q[0], q[1], q[2], 8), float(0.55 + rng.random() * 0.45), False, 2 if rng.random() < 0.6 else 3)
    strokes = np.minimum(strokes, blur(bmD, 2) * 1.4)
    over(browCol * 0.85, strokes * 0.95)
    H += strokes * 0.25

# ---------------------------------------------------------------- beard, moustache, stubble
# the region the photographs show dark below the nose, outside the lips
noseY = subN[1]
yy, xx = np.mgrid[0:T, 0:T]
below = np.clip((yy - (noseY - 6)) / 30, 0, 1)
lipKeep = cv2.dilate((lipO > 0.3).astype(np.uint8), np.ones((13, 13), np.uint8)).astype(np.float32)
if who == "meghal":
    thr_hi, thr_lo, density, beardCol = 0.36, 0.2, 1.0, np.array([22, 20, 21.0])
else:
    thr_hi, thr_lo, density, beardCol = 0.42, 0.3, 0.55, np.array([30, 28, 30.0])
L_s = blur(lum, 5)
bm = np.clip((thr_hi - L_s) / (thr_hi - thr_lo), 0, 1) * below * (1 - lipKeep)
bm = cv2.morphologyEx(bm, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
bm = cv2.morphologyEx(bm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (191, 191) if who == "meghal" else (71, 71)))
# the moustache is clear in every source: the band between the nose base and the upper lip
mo = layer()
mo_top = np.array([lerp(P(61), P(98), 0.45), P(98), P(2), P(327), lerp(P(291), P(327), 0.45)])
mo_bot = pts(LIP_UP_O)[::-1] + np.array([0, -5])
poly(mo, np.vstack([mo_top, mo_bot]), 1.0)
bm = np.maximum(bm, blur(mo, 8) * (1.0 if who == "meghal" else 0.9))
bm = bm * (1 - lipKeep)
bm = blur(bm, 6)
# measured extent only: strands are laid where the mask is, never beyond it
over(beardCol * 1.25, bm * (0.55 if who == "meghal" else 0.3))
ys, xs = np.nonzero(bm > 0.15)
cx = (PX[234][0] + PX[454][0]) / 2
strk = layer()
N = int(len(xs) * (0.05 if who == "meghal" else 0.03))
for _ in range(N):
    j = rng.integers(len(xs)); p0 = np.array([xs[j], ys[j]], np.float32)
    a = bm[ys[j], xs[j]]
    if rng.random() > a: continue
    if p0[1] < P(0)[1] + 4:  # moustache: down and out from the philtrum
        d = np.array([np.sign(p0[0] - cx) * 0.55, 1.0])
    else:  # beard: down, drawn towards the chin
        d = np.array([(cx - p0[0]) * 0.0016, 1.0])
    d /= np.linalg.norm(d)
    d = d + rng.normal(0, 0.18, 2); d /= np.linalg.norm(d)
    L = (10 + rng.random() * 14) * (1.0 if who == "meghal" else 0.6)
    poly(strk, np.array([p0, p0 + d * L * (0.55 + 0.45 * a)]), float((0.6 + rng.random() * 0.4) * (0.45 + 0.55 * a)), False, 2)
over(beardCol * 0.75, strk * 0.9)
# a few lighter strands catch the light
hi = layer()
for _ in range(N // 6):
    j = rng.integers(len(xs)); p0 = np.array([xs[j], ys[j]], np.float32)
    d = np.array([rng.normal(0, 0.2), 1.0]); d /= np.linalg.norm(d)
    poly(hi, np.array([p0, p0 + d * (8 + rng.random() * 10)]), 1.0, False, 1)
over(beardCol * 2.6, hi * bm * 0.35)
H += strk * 0.3 * (bm > 0.1)

# ---------------------------------------------------------------- skin micro-relief (normal map only)
pores = rng.normal(0, 1, (T // 2, T // 2)).astype(np.float32)
pores = cv2.resize(blur(pores, 0.8), (T, T), interpolation=cv2.INTER_CUBIC)
skinOnly = (1 - np.clip(bm * 2, 0, 1)) * (1 - blur(lipO, 3))
Hn = (H + pores * 0.05 * skinOnly).astype(np.float32)

# ---------------------------------------------------------------- write
col = col.clip(0, 255).astype(np.uint8)
cv2.imwrite(f"{S}/{who}-col2.jpg", col, [cv2.IMWRITE_JPEG_QUALITY, 90])
# normal map from the detailed height (tangent space: +x right, +y up in UV)
gx = cv2.Sobel(Hn, cv2.CV_32F, 1, 0, ksize=3) / 8
gy = cv2.Sobel(Hn, cv2.CV_32F, 0, 1, ksize=3) / 8
k = 2.2
nx, ny, nz = -gx * k, gy * k, np.ones_like(gx)
nl = np.sqrt(nx * nx + ny * ny + nz * nz)
nrm = np.stack([(nz / nl * 0.5 + 0.5), (ny / nl * 0.5 + 0.5), (nx / nl * 0.5 + 0.5)], -1)  # BGR order
cv2.imwrite(f"{S}/{who}-nrm2.png", (nrm * 255).clip(0, 255).astype(np.uint8))
# coarse height for the geometry (no pores), 16-bit, 0.5 = flat
Hc = blur(H, 4)
cv2.imwrite(f"{S}/{who}-h2.png", ((np.clip(Hc / 8, -0.5, 0.5) + 0.5) * 65535).astype(np.uint16))
print(who, "done; H range", float(H.min()), float(H.max()), "beard px", int((bm > 0.15).sum()))
