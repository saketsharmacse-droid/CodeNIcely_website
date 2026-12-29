"""
The buildings, streets furniture and traffic of the night city on /enterprises,
modelled in Blender 5.3 (headless). Every building is made at its real size, so
floors and bays stay true; the page repeats and arranges them.

    blender -b -P tools/worlds/metropolis.py -- <sources> <out> kit|show

Materials: wall (punched windows), glass (curtain wall), metal (roofs, frames),
lit (signs, lanterns, lamps). z is up, the street front faces -y, base at 0.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import bmesh
from mathutils import Vector, Matrix

MATS = ["wall", "glass", "metal", "lit", "paint"]

class Kit:
    def __init__(s): s.b = bmesh.new()
    def box(s, c, d, mat, bottom=False, top=True, taper=1., rot=0.):
        """centre of the base, size, material"""
        x, y, z = c; w, l, h = d; m = MATS.index(mat); R = Matrix.Rotation(rot, 3, "Z"); o = Vector((x, y, z)); V = []
        for k, t in ((0, 1.), (h, taper)):
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): V.append(s.b.verts.new(o + R @ Vector((sx * w / 2 * t, sy * l / 2 * t, k))))
        F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] + ([(4, 5, 6, 7)] if top else []) + ([(3, 2, 1, 0)] if bottom else [])
        for f in F: s.b.faces.new([V[i] for i in f]).material_index = m
    def prism(s, c, pts, h, mat, top="metal"):
        x, y, z = c; m = MATS.index(mat)
        a = [s.b.verts.new((x + p[0], y + p[1], z)) for p in pts]; b = [s.b.verts.new((x + p[0], y + p[1], z + (h(p) if callable(h) else h))) for p in pts]
        for i in range(len(pts)):
            j = (i + 1) % len(pts); s.b.faces.new((a[i], a[j], b[j], b[i])).material_index = m
        s.b.faces.new(b).material_index = MATS.index(top)
    def tube(s, c, r, h, mat, seg=10, r2=None, cap=True):
        r2 = r if r2 is None else r2; m = MATS.index(mat); q = [6.28318 * k / seg for k in range(seg)]
        a = [s.b.verts.new((c[0] + math.cos(t) * r, c[1] + math.sin(t) * r, c[2])) for t in q]; b = [s.b.verts.new((c[0] + math.cos(t) * r2, c[1] + math.sin(t) * r2, c[2] + h)) for t in q]
        for i in range(seg): s.b.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i])).material_index = m
        if cap and r2 > .02: s.b.faces.new(b).material_index = m
    def beam(s, p, q, r, mat):
        p, q = Vector(p), Vector(q); d = q - p; t = d.normalized(); u = t.cross(Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))).normalized() * r; w = t.cross(u).normalized() * r; m = MATS.index(mat)
        a = [s.b.verts.new(p + e) for e in (u, w, -u, -w)]; b = [s.b.verts.new(q + e) for e in (u, w, -u, -w)]
        for i in range(4): s.b.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i])).material_index = m
    # -------- the things buildings have
    def piers(s, c, d, n, m, out=.45, wide=.7, mat="metal", rise=0.):
        """upright ribs down all four faces: n across x, m across y"""
        x, y, z = c; w, l, h = d
        for i in range(n + 1):
            u = -w / 2 + w * i / n
            for e in (-1, 1): s.box((x + u, y + e * (l / 2 + out / 2), z), (wide, out, h + rise), mat)
        for i in range(1, m):
            u = -l / 2 + l * i / m
            for e in (-1, 1): s.box((x + e * (w / 2 + out / 2), y + u, z), (out, wide, h + rise), mat)
    def ledge(s, c, d, mat="metal", out=.6, t=.7): s.box((c[0], c[1], c[2]), (d[0] + 2 * out, d[1] + 2 * out, t), mat, bottom=True)
    def parapet(s, c, d, h=1.2, t=.4, mat="metal"):
        x, y, z = c; w, l = d
        for e in (-1, 1): s.box((x, y + e * (l - t) / 2, z), (w, t, h), mat); s.box((x + e * (w - t) / 2, y, z), (t, l - 2 * t, h), mat)
    def plant(s, c, d, seed, tank=False):
        """what stands on a roof: lift housing, chillers with fans, ducts, a mast"""
        r = random.Random(seed); x, y, z = c; w, l = d; s.parapet(c, d)
        s.box((x + w * .12, y + l * .1, z), (w * .34, l * .3, 4.2), "metal"); s.box((x + w * .12, y + l * .1, z + 4.2), (w * .16, l * .16, 2.2), "metal")
        for i in range(r.randint(2, 4)):
            q = (x - w * .32 + i * w * .19, y - l * .28, z); s.box((q[0], q[1], z + .5), (w * .13, l * .15, 1.7), "metal", bottom=True); s.tube((q[0], q[1], z + 2.2), min(w, l) * .05, .35, "metal", 8)
        s.box((x - w * .28, y + l * .2, z + .4), (w * .3, .9, .9), "metal", bottom=True)
        s.tube((x + w * .2, y + l * .16, z + 6.4), .12, r.uniform(5, 11), "metal", 5, .04)
        if tank:
            q = (x - w * .3, y + l * .3, z)
            for a in (-1, 1):
                for b in (-1, 1): s.beam((q[0] + a * 1.5, q[1] + b * 1.5, z), (q[0] + a * 1.3, q[1] + b * 1.3, z + 3.6), .12, "metal")
            s.tube((q[0], q[1], z + 3.6), 2.1, 3.4, "metal", 14); s.tube((q[0], q[1], z + 7.0), 2.25, 1.3, "metal", 14, .05)
    def base(s, d, h=6., mat="glass"):
        """a street front: taller glass, a canopy, columns, a lit fascia"""
        w, l = d; s.box((0, 0, 0), (w - 1.2, l - 1.2, h), mat, top=False)
        s.box((0, 0, h), (w + .8, l + .8, 1.1), "metal", bottom=True)
        for i in range(5):
            u = -w / 2 + .6 + (w - 1.2) * i / 4
            for e in (-1, 1): s.box((u, e * (l / 2 - .3), 0), (.8, .8, h), "metal")
        for e in (-1, 1):
            s.box((0, e * (l / 2 + 1.5), h - 1.6), (w * .44, 3, .28), "metal", bottom=True); s.box((0, e * (l / 2 + 3.02), h - 1.62), (w * .44, .08, .3), "lit", bottom=True)
            s.box((e * (w / 2 + .42), 0, h + .28), (.06, l * .5, .5), "lit", bottom=True)
        return h + 1.1
    def done(s, name):
        me = bpy.data.meshes.new(name); s.b.normal_update(); s.b.to_mesh(me); s.b.free()
        for n in MATS: me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        # Materials nobody uses would come along as empty slots.
        used = {p.material_index for p in me.polygons}
        for i in reversed(range(len(MATS))):
            if i not in used: me.materials.pop(index=i)
        print("ASSET", name, tris(o)); return o

def slab():
    k = Kit(); w, l, h = 30, 19, 112; z = k.base((w, l)); k.box((0, 0, z), (w, l, h - z), "glass", top=False); k.piers((0, 0, z), (w, l, h - z), 10, 5, .55, .45, rise=3.5)
    for f in (.34, .67): k.ledge((0, 0, h * f), (w, l), out=.75, t=1.6)
    k.box((0, 0, h), (w, l, .4), "metal"); k.plant((0, 0, h + .4), (w - 1, l - 1), 1); k.box((0, -l / 2 - .75, h - 7), (w * .36, .3, 4.2), "lit", bottom=True); return k.done("slab")

def deco():
    k = Kit(); z = k.base((34, 30), 7, "wall")
    for w, l, h in ((34, 30, 46), (27, 24, 44), (20, 18, 34), (13, 12, 18)):
        k.box((0, 0, z), (w, l, h), "wall", top=False); k.piers((0, 0, z), (w, l, h), max(4, int(w / 3.4)), max(4, int(l / 3.4)), .6, .8, "metal", 1.8); z += h; k.ledge((0, 0, z), (w, l), out=.5, t=.9)
        for e in (-1, 1): k.box((e * (w / 2 - .8), 0, z), (1.2, 3, 2.6), "metal"); k.box((0, e * (l / 2 - .8), z), (3, 1.2, 2.6), "metal")
    k.box((0, 0, z), (7, 6.4, 9), "lit", top=False); k.piers((0, 0, z), (7, 6.4, 9), 3, 3, .5, .6, "metal"); k.box((0, 0, z + 9), (8.6, 8, 8), "metal", bottom=True, taper=.22); k.tube((0, 0, z + 17), .42, 30, "metal", 6, .05); return k.done("deco")

def shard():
    k = Kit(); z = k.base((27, 27), 8); c = 5.2; q = 13.5
    P = [(-q + c, -q), (q - c, -q), (q, -q + c), (q, q - c), (q - c, q), (-q + c, q), (-q, q - c), (-q, -q + c)]
    k.prism((0, 0, z), P, 128, "glass"); z += 128; k.prism((0, 0, z), [(x * .86, y * .86) for x, y in P], lambda p: 26 + p[0] * 1.15, "glass", top="glass")
    for x, y in P: k.beam((x, y, 9), (x, y, z + 1), .34, "metal")
    for f in range(1, 7): k.prism((0, 0, 9 + f * 18.2), [(x * 1.022, y * 1.022) for x, y in P], .8, "metal")
    k.tube((9.5, 0, z + 30), .2, 16, "metal", 5, .04); return k.done("shard")

def brick():
    k = Kit(); w, l, h = 30, 25, 54; z = k.base((w, l), 5.4, "wall"); k.box((0, 0, z), (w, l, h - z), "wall", top=False); k.box((0, 0, h), (w, l, .3), "metal")
    k.ledge((0, 0, z + 6.6), (w, l), out=.35, t=.5); k.ledge((0, 0, h - 7), (w, l), out=.4, t=.5); k.ledge((0, 0, h - 1), (w, l), out=1.3, t=1.1); k.ledge((0, 0, h - 1.9), (w, l), out=.8, t=.9)
    for i in range(13): # brackets under the cornice, and a balcony stair on the side
        u = -w / 2 + 1 + (w - 2) * i / 12
        for e in (-1, 1): k.box((u, e * (l / 2 + .5), h - 3.1), (.5, .9, 1.3), "metal", bottom=True)
    for f in range(12):
        zz = 9 + f * 3.4; k.box((w / 2 + .8, -3, zz), (1.5, 7, .12), "metal", bottom=True); k.box((w / 2 + 1.5, -3, zz), (.06, 7, 1), "metal"); s = 1 if f % 2 else -1; k.beam((w / 2 + .8, -3 - s * 2.4, zz), (w / 2 + .8, -3 + s * 2.4, zz + 3.4), .12, "metal")
    k.plant((0, 0, h + .3), (w - .6, l - .6), 4, True); return k.done("brick")

def terrace():
    k = Kit(); z = k.base((34, 28), 6)
    for i in range(6): # stepped back on one side, planted ledges
        l = 28 - i * 3.1; y = (28 - l) / 2; k.box((0, y, z), (34, l, 7), "glass" if i % 2 else "wall", top=False); k.box((0, y, z + 7), (35, l + 1, .5), "metal", bottom=True); k.parapet((0, y, z + 7.5), (35, l + 1), 1., .25); z += 7.5
    k.plant((0, 7.6, z), (30, 9), 5); return k.done("terrace")

def low():
    k = Kit(); w, l = 32, 28; z = k.base((w, l), 5); k.box((0, 0, z), (w, l, 9), "wall", top=False); k.box((0, 0, z + 9), (w, l, .3), "metal"); k.ledge((0, 0, z + 8.4), (w, l), out=.5, t=.6)
    for i in range(4): k.box((-w * .36 + i * w * .24, 0, z + 9.3), (4.6, 18, 2.2), "metal", taper=.72); k.box((-w * .36 + i * w * .24, 0, z + 11.5), (3.2, 12.6, .12), "lit", bottom=True)
    k.plant((0, 0, z + 9.3), (w - .5, l - .5), 6); k.box((-w * .3, -l / 2 - .6, 4), (1.1, .5, 9), "lit", bottom=True); return k.done("low")

def twin():
    k = Kit(); z = k.base((36, 22), 7)
    for e, h in ((-1, 92), (1, 76)):
        x = e * 9.6; k.box((x, 0, z), (15.4, 21, h), "glass" if e < 0 else "wall", top=False); k.piers((x, 0, z), (15.4, 21, h), 5, 6, .5, .5, rise=2.4); k.box((x, 0, z + h), (15.4, 21, .4), "metal"); k.plant((x, 0, z + h + .4), (14.8, 20.4), 7 + e)
    k.box((0, 0, z), (4, 15, 70), "glass"); 
    for f in range(1, 7): k.box((0, 0, z + f * 10), (4.4, 16, .7), "metal", bottom=True)
    return k.done("twin")

def hq():
    """The landmark every line in the city leads to."""
    k = Kit(); z = k.base((42, 42), 11)
    for w, h in ((40, 62), (33, 58), (26, 52), (19, 30)):
        k.box((0, 0, z), (w, w, h), "glass", top=False); n = int(w / 3.2); k.piers((0, 0, z), (w, w, h), n, n, .8, .42, rise=5)
        for e in (-1, 1):
            for g in (-1, 1): k.box((e * w / 2, g * w / 2, z), (2.4, 2.4, h + 8), "metal", taper=.8)
            k.box((e * (w / 2 + .84), 0, z + 2), (.12, .5, h - 2), "lit"); k.box((0, e * (w / 2 + .84), z + 2), (.5, .12, h - 2), "lit")
        z += h; k.ledge((0, 0, z), (w, w), out=.9, t=1.2)
    k.box((0, 0, z), (12, 12, 13), "lit", top=False); k.piers((0, 0, z), (12, 12, 13), 5, 5, .7, .5); k.box((0, 0, z + 13), (14, 14, 14), "metal", bottom=True, taper=.12); k.tube((0, 0, z + 27), .5, 34, "metal", 6, .05); return k.done("hq")

def track():
    """24 m of raised railway: a portal pier and a box girder with its rails."""
    k = Kit(); k.box((0, 0, 0), (2.6, 2.2, 11.4), "wall", taper=.78); k.box((0, 0, 11.4), (9.4, 2.4, 1.9), "wall", bottom=True, taper=1.); 
    for e in (-1, 1):
        k.box((e * 2.2, 0, 13.3), (2.5, 24, 1.5), "wall", bottom=True); k.box((e * 2.2, 0, 14.8), (.5, 24, .34), "metal"); k.box((e * 4.0, 0, 13.3), (.16, 24, 1.1), "metal"); 
        k.box((e * 4.1, 0, 14.3), (.09, 24, .09), "lit", bottom=True)
        for i in range(6): k.box((e * 4.0, -10 + i * 4, 14.4), (.1, .1, 1.1), "metal")
    return k.done("track")

def shell(name, prof, W, L, mat, extra):
    """a vehicle body: a side profile (y, z) carried across its width, narrower at the top"""
    k = Kit(); m = MATS.index(mat); lo, hi = min(p[1] for p in prof), max(p[1] for p in prof)
    row = lambda e: [k.b.verts.new((e * W / 2 * (1 - .24 * max(0, (p[1] - lo) / (hi - lo) - .5) * 2), p[0], p[1])) for p in prof]
    a, b = row(-1), row(1); n = len(prof)
    for i in range(n): k.b.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])).material_index = m
    k.b.faces.new(a[::-1]).material_index = m; k.b.faces.new(b).material_index = m; extra(k); bmesh.ops.recalc_face_normals(k.b, faces=k.b.faces[:]); return k.done(name)

def car():
    """A saloon as a lofted skin: cross-sections along its length, then a glazed cabin on top."""
    k = Kit(); N = 20
    # y, half width, sill, shoulder height, crown
    S = [(-2.32, .60, .40, .60, .66), (-2.24, .80, .30, .70, .80), (-1.95, .89, .24, .80, .92), (-1.2, .92, .22, .88, 1.0), (-.6, .93, .22, .90, 1.03), (.6, .93, .22, .92, 1.05), (1.4, .92, .22, .94, 1.06), (1.95, .89, .26, .94, 1.04), (2.22, .82, .34, .90, .98), (2.30, .66, .46, .80, .86)]
    def ring(y, w, lo, sh, top):
        q = []
        for i in range(N):
            t = 6.28318 * (i + .5) / N; c, n = math.cos(t), math.sin(t); e = .42
            x = w * math.copysign(abs(c) ** e, c); z = (sh if n > 0 else (lo + sh) / 2) + (top - sh if n > 0 else (sh - lo) / 2 + 0) * math.copysign(abs(n) ** (e if n < 0 else .8), n)
            if n <= 0: z = lo + (sh - lo) * (1 - abs(n) ** .6)
            q.append(k.b.verts.new((x, y, z)))
        return q
    R = [ring(*v) for v in S]
    for p, q in zip(R, R[1:]):
        for i in range(N): k.b.faces.new((p[i], p[(i + 1) % N], q[(i + 1) % N], q[i])).material_index = 4
    k.b.faces.new(R[0]).material_index = 4; k.b.faces.new(R[-1][::-1]).material_index = 4
    # the cabin: glass all round, a painted roof
    C = [((-1.12, 1.66), (.80, .80), 1.0), ((-.62, 1.28), (.735, .74), 1.24), ((-.32, .92), (.665, .67), 1.42), ((-.12, .72), (.57, .58), 1.47)]
    def cab(v):
        (y0, y1), (w0, w1), z = v; return [k.b.verts.new(c) for c in ((-w0, y0, z), (w0, y0, z), (w1, y1, z), (-w1, y1, z))]
    Q = [cab(v) for v in C]
    for n, (p, q) in enumerate(zip(Q, Q[1:])):
        for i in range(4): k.b.faces.new((p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i])).material_index = 1 if n < 2 else 4
    k.b.faces.new(Q[-1]).material_index = 4
    for y in (-1.42, 1.38):
        for e in (-1, 1):
            q = [6.28318 * i / 14 for i in range(14)]
            for r, x0, x1, m in ((.335, .74, .945, 2), (.2, .94, .955, 1)):
                A = [k.b.verts.new((e * x0, y + math.cos(t) * r, .335 + math.sin(t) * r)) for t in q]; Z = [k.b.verts.new((e * x1, v.co.y, v.co.z)) for v in A]
                for i in range(14): k.b.faces.new((A[i], A[(i + 1) % 14], Z[(i + 1) % 14], Z[i])).material_index = m
                k.b.faces.new(Z).material_index = m
    for e in (-1, 1): k.box((e * .58, -2.27, .60), (.36, .12, .10), "lit", bottom=True, rot=e * .22); k.box((e * .60, 2.27, .74), (.40, .10, .07), "lit", bottom=True, rot=-e * .2)
    bmesh.ops.recalc_face_normals(k.b, faces=k.b.faces[:]); return k.done("car")

def train():
    P = [(-9.8, .3), (-9.9, 1.2), (-9.2, 3.1), (-8.6, 3.5), (8.6, 3.5), (9.2, 3.1), (9.9, 1.2), (9.8, .3)]
    def bits(k):
        for e in (-1, 1):
            for i in range(8): k.box((e * 1.385, -7.4 + i * 2.1, 1.35), (.06, 1.7, 1.15), "glass", bottom=True)
            k.box((e * 1.4, 0, .95), (.05, 18.4, .14), "lit", bottom=True); k.box((0, e * 9.72, .75), (1.7, .2, .22), "lit", bottom=True); k.box((0, e * 9.42, 1.7), (2.1, .5, 1.0), "glass", bottom=True, taper=.86)
    return shell("train", P, 2.8, 19.8, "paint", bits)

def lamp():
    k = Kit(); k.tube((0, 0, 0), .22, .8, "metal", 8, .13); k.tube((0, 0, .8), .1, 8, "metal", 6, .06); k.beam((0, 0, 8.7), (0, -2.1, 9.2), .05, "metal"); k.box((0, -2.3, 9.08), (.36, 1.1, .14), "metal", bottom=True); k.box((0, -2.3, 9.02), (.28, .9, .06), "lit", bottom=True); return k.done("lamp")

def bridge():
    """a glazed footbridge, 1 m long along x: stretched to fit, so only its section matters"""
    k = Kit(); k.box((0, 0, 0), (1, 4.2, .7), "metal", bottom=True); k.box((0, 0, .7), (1, 3.8, 3.2), "glass", top=False); k.box((0, 0, 3.9), (1, 4.3, .5), "metal", bottom=True); 
    for e in (-1, 1): k.box((0, e * 2.16, .32), (1, .07, .1), "lit", bottom=True)
    return k.done("bridge")

def heli():
    P = [(-1.7, .8), (-2.35, 1.15), (-2.45, 1.45), (-2.0, 2.0), (-1.2, 2.45), (-.2, 2.62), (1.0, 2.5), (1.9, 2.12), (3.2, 1.98), (6.9, 2.12), (6.9, 1.88), (3.2, 1.5), (2.0, 1.05), (1.0, .72)]
    def bits(k):
        k.tube((0, .1, 2.6), .16, .55, "metal", 6)
        for i in range(2): k.box((0, .1, 3.12), (.26, 10.4, .05), "metal", bottom=True, rot=i * 1.5708)
        k.box((.1, 6.3, 1.3), (.08, .9, 2.0), "paint", bottom=True); k.box((.2, 6.4, 1.9), (.04, .14, 1.9), "metal", bottom=True)
        for e in (-1, 1): k.beam((e * .95, -1.7, .05), (e * .95, 1.7, .05), .06, "metal"); k.beam((e * .95, -.9, .05), (e * .4, -.7, .9), .05, "metal"); k.beam((e * .95, .9, .05), (e * .4, .7, .9), .05, "metal")
        k.box((0, -1.6, .72), (.34, .34, .16), "lit", bottom=True)
    return shell("heli", P, 1.7, 8, "paint", bits)

ALL = [slab, deco, shard, brick, terrace, low, twin, hq, track, car, train, lamp, bridge, heli]
clear(); objs = [f() for f in ALL]
if STEP == "kit":
    for o in objs:
        o.data.shade_flat()
        if o.name in ("car", "train", "heli"): o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7)
    export(objs, "city.glb")
else:
    s = gpu(); s.cycles.samples = 24; s.render.resolution_x, s.render.resolution_y = 1500, 620; x = 0
    C = {"wall": (.32, .24, .19), "glass": (.12, .2, .24), "metal": (.3, .3, .3), "lit": (1, .5, .2), "paint": (.6, .15, .07)}
    for n in MATS:
        m = bpy.data.materials[n]; m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = (*C[n], 1); p.inputs["Roughness"].default_value = .4
        if n == "lit": p.inputs["Emission Color"].default_value = (*C[n], 1); p.inputs["Emission Strength"].default_value = 3
    for o in objs[:8]: o.location.x = x; x += 48
    for i, o in enumerate(objs[8:]): o.location = (i * 26 - 10, -95, 0)
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.5, .6, .7, 1)
    l = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); l.data.energy = 3; l.rotation_euler = (.9, .2, .6); s.collection.objects.link(l)
    c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(c); s.camera = c; c.location = (165, -330, 120); c.rotation_euler = (1.35, 0, 0); c.data.lens = 28; c.data.clip_end = 2000
    s.render.filepath = f"{OUT}/show.png"; bpy.ops.render.render(write_still=True)
    c.location = (30, -124, 14); c.rotation_euler = (1.32, 0, 0); c.data.lens = 24; s.render.filepath = f"{OUT}/show2.png"; bpy.ops.render.render(write_still=True)
