"""Extract sharp face frames from a video. Usage: extract.py VIDEO OUTDIR PREFIX RANGES(e.g. 1-15,25-31) [N]"""
import sys, cv2, numpy as np, os
vid, out, pre, ranges = sys.argv[1:5]; N = int(sys.argv[5]) if len(sys.argv) > 5 else 14
det = cv2.FaceDetectorYN.create(os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "yunet.onnx"), "", (320, 320), 0.8)
def faces(fr):
    det.setInputSize((fr.shape[1], fr.shape[0]))
    _, f = det.detect(fr)
    return [] if f is None else [r for r in f if r[2] >= 90]
cap = cv2.VideoCapture(vid); fps = cap.get(cv2.CAP_PROP_FPS)
cands = []
for r in ranges.split(","):
    a, b = [float(x) for x in r.split("-")]
    t = a
    while t <= b:
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, fr = cap.read()
        t += 0.25
        if not ok: continue
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        fs = faces(fr)
        if fs:
            r = fs[0]; le, re_, nose = r[4:6], r[6:8], r[8:10]
            # yaw cue: nose offset from the eyes' midpoint, relative to eye distance
            yaw = (nose[0] - (le[0] + re_[0]) / 2) / max(1, abs(re_[0] - le[0]))
            kind = "front" if abs(yaw) < 0.12 else ("turnL" if yaw < 0 else "turnR")
        fs = [tuple(int(v) for v in r[:4]) for r in fs]
        if len(fs) != 1: continue  # one face only, so the frame is unambiguous
        x, y, w, h = fs[0]
        sharp = cv2.Laplacian(g[y:y + h, x:x + w], cv2.CV_64F).var()
        cands.append((sharp * (w / 200) ** 0.5, t - 0.25, kind, (x, y, w, h), fr))
cands.sort(key=lambda c: -c[0])
picked = []
for c in cands:
    if all(abs(c[1] - p[1]) > 1.2 for p in picked): picked.append(c)
    if len(picked) >= N: break
os.makedirs(out, exist_ok=True)
for c in sorted(picked, key=lambda c: c[1]):
    sc, t, kind, (x, y, w, h), fr = c
    H, W = fr.shape[:2]; m = int(w * 0.75)
    crop = fr[max(0, y - m):min(H, y + h + m // 2 + m), max(0, x - m):min(W, x + w + m)]
    name = f"{pre}-{t:06.2f}s-{kind}.jpg"
    cv2.imwrite(os.path.join(out, name), crop, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(name, int(sc), w)
