"""A small modelling kit for the world scripts: rounded boxes, turned and drawn shapes and
sheets, each with UVs in metres along its own grain, and soft shading between parts worked
out by casting rays and kept in the second UV set. A script fills MATS with its materials."""
from common import *
import bmesh
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
MATS = []
pi = math.pi
def arc(c, r, a, b, n=16, z=0, ry=None): return [(c[0] + math.cos(a + (b - a) * i / n) * r, c[1] + math.sin(a + (b - a) * i / n) * (ry or r), z) for i in range(n + 1)]

class Kit:
    def __init__(s): s.b = bmesh.new(); s.uv = s.b.loops.layers.uv.new("UVMap"); s.n = 0
    def face(s, vs, uv, m):
        try: f = s.b.faces.new(vs)
        except ValueError: return
        f.material_index = MATS.index(m); f.smooth = True
        for l, t in zip(f.loops, uv): l[s.uv].uv = t
    def grid(s, P, U, m, wrap=False):
        """P[i][j] points, U[i][j] uvs"""
        V = [[s.b.verts.new(p) for p in r] for r in P]; n = len(V[0])
        for i in range(len(V) - 1):
            for j in range(n if wrap else n - 1):
                k = (j + 1) % n; a = [(i, j), (i, k), (i + 1, k), (i + 1, j)]
                uv = [U[x][y] for x, y in a]
                if wrap and k == 0: uv[1] = (U[i][j][0] + (U[i][1][0] - U[i][0][0]), uv[1][1]); uv[2] = (U[i + 1][j][0] + (U[i + 1][1][0] - U[i + 1][0][0]), uv[2][1])
                s.face([V[x][y] for x, y in a], uv, m)
    def box(s, c, d, m, rot=(0, 0, 0), bev=.0015, seg=1):
        """c: centre. Rounded edges catch the light the way real ones do."""
        t = bmesh.new(); bmesh.ops.create_cube(t, size=1); bmesh.ops.scale(t, vec=d, verts=t.verts)
        if bev: bmesh.ops.bevel(t, geom=t.edges[:], offset=min(bev, min(d) * .4), segments=seg, profile=.6, affect="EDGES")
        M = Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4(); long = max(range(3), key=lambda i: d[i]); s.n += 1; o = (s.n * .37 % 1.7, s.n * .73 % 2.3)
        mp = {v: s.b.verts.new(M @ v.co) for v in t.verts}
        for f in t.faces:
            q = max(range(3), key=lambda i: abs(f.normal[i])); ax = [i for i in range(3) if i != q]
            u = long if long in ax else ax[0]; w = [i for i in ax if i != u][0]
            s.face([mp[v] for v in f.verts], [(v.co[w] + o[0], v.co[u] + o[1]) for v in f.verts], m)
        t.free()
    def lathe(s, prof, m, at=(0, 0, 0), seg=28, rot=(0, 0, 0), wob=0):
        M = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(); L = 0; P = []; U = []
        for i, (r, z) in enumerate(prof):
            if i: L += math.hypot(r - prof[i - 1][0], z - prof[i - 1][1])
            P.append([M @ Vector((max(r, 1e-5) * (1 + wob * math.sin(j * 2.1 + i)) * math.cos(2 * pi * j / seg), max(r, 1e-5) * math.sin(2 * pi * j / seg), z)) for j in range(seg)]); U.append([(j / seg * 2 * pi * max(p[0] for p in prof), L) for j in range(seg)])
        s.grid(P, U, m, True)
    def tube(s, pts, r, m, seg=8, close=False):
        pts = [Vector(p) for p in pts]; n = len(pts); P = []; U = []; L = 0; up = Vector((.13, .21, .97))
        for i, p in enumerate(pts):
            a = pts[(i - 1) % n] if close or i else p; b = pts[(i + 1) % n] if close or i < n - 1 else p; t = (b - a).normalized()
            u = t.cross(up).normalized(); w = t.cross(u).normalized(); R = r(i / (n - 1)) if callable(r) else r
            if i: L += (p - pts[i - 1]).length
            P.append([p + (u * math.cos(2 * pi * j / seg) + w * math.sin(2 * pi * j / seg)) * R for j in range(seg)]); U.append([(j / seg * .05, L) for j in range(seg)])
        if close: P.append(P[0]); U.append([(x, L) for x, _ in U[0]])
        s.grid(P, U, m, True)
        if not close:
            for r_, k in ((P[0], 1), (P[-1], -1)): s.face([s.b.verts.new(q) for q in r_[::k]], [(0, 0)] * seg, m)
    def sheet(s, c, d, m, rot=0, lift=None, n=(16, 16), z=.0006):
        w, l = d; R = Matrix.Rotation(rot, 3, "Z"); P = []; U = []
        for i in range(n[1] + 1):
            y = (i / n[1] - .5) * l; r = []; q = []
            for j in range(n[0] + 1):
                x = (j / n[0] - .5) * w; p = R @ Vector((x, y, 0)); r.append((c[0] + p.x, c[1] + p.y, c[2] + z + (lift(x / w + .5, y / l + .5) if lift else 0))); q.append((j / n[0], i / n[1]))
            P.append(r); U.append(q)
        s.grid(P, U, m)
    def done(s, name, ao=None, reach=.4):
        bmesh.ops.remove_doubles(s.b, verts=s.b.verts, dist=1e-6); s.b.normal_update()
        me = bpy.data.meshes.new(name); 
        for m in MATS: me.materials.append(bpy.data.materials.get(m) or bpy.data.materials.new(m))
        s.b.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        me.shade_smooth(); me.set_sharp_from_angle(angle=.62)
        n = len(me.vertices); v = np.ones(n)
        if ao:
            tree = BVHTree.FromBMesh(s.b); r = np.random.default_rng(3); g = r.normal(size=(ao, 3)); g /= np.linalg.norm(g, axis=1)[:, None]
            nor = np.zeros(n * 3); me.vertices.foreach_get("normal", nor); nor = nor.reshape(-1, 3); co = verts(o)
            for i in range(n):
                h = 0; N = Vector(nor[i]); p = Vector(co[i]) + N * .0012
                for q in g:
                    q = Vector(q) + N * 1.02; q.normalize(); d = tree.ray_cast(p, q, reach)[3]
                    if d is not None: h += 1 - (d / reach) ** .5 * .8
                v[i] = 1 - h / ao
        second_uv(o, np.zeros(n), v); print("ASSET", name, tris(o)); return o
