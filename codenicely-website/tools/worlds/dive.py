"""
Builds the dive for /case-studies in Blender 5.3 (headless).

    blender -b -P tools/worlds/dive.py -- <sources> <out> <step>
<step>  assets | reef | garden     (each needs the .blend of the one before)

A rock pinnacle stands on the seabed and stops just short of the surface. Four
buoys float around it, one per case study; their tethers run down past the
studies and are tied into one block on the bottom. The pinnacle, kelp, sponges,
fish, lamps, chain and block are modelled here; the seabed, boulders and buoy are
CC0 scans (Poly Haven). Ambient light is baked per vertex with Cycles.

Blender: z up, the surface at 0. The site: x, z, -y.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import bmesh
from mathutils import Vector, Quaternion, Matrix

FLOOR = -44.0

def h3(i, j, k, s):
    n = np.sin(i * 127.1 + j * 311.7 + k * 74.7 + s * 19.19) * 43758.5453
    return n - np.floor(n)

def noise3(p, s=0):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                r = r + w * h3(i[..., 0] + a, i[..., 1] + b, i[..., 2] + c, s)
    return r

def cells(p, s=0):
    """Distance to the nearest and second nearest of scattered points: boulders and the cracks between them."""
    i = np.floor(p); d1 = np.full(p.shape[:-1], 9.); d2 = d1.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + np.array([a, b, c]); o = np.stack([h3(q[..., 0], q[..., 1], q[..., 2], s + k) for k in (1, 2, 3)], -1)
                d = np.linalg.norm(q + o - p, axis=-1); d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    return d1, d2

def grid_mesh(name, V, nu, nv, wrap):
    f = []
    i = np.arange((nv - 1) * nu).reshape(nv - 1, nu)
    r = np.roll(i, -1, 1) if wrap else None
    a = i if wrap else i[:, :-1]; b = r if wrap else i[:, 1:]
    F = np.stack([a, b, b + nu, a + nu], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.from_pydata(V.reshape(-1, 3).tolist(), [], F.tolist()); me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def named(o, mat):
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat)
    o.data.materials.clear(); o.data.materials.append(m)

def plain_uv(o, u, v):
    me = o.data; l = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    li = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", li)
    l.data.foreach_set("uv", np.stack([u[li], v[li]], 1).astype("f").ravel())

def from_bm(name, build, mat):
    me = bpy.data.meshes.new(name); b = bmesh.new(); build(b); b.to_mesh(me); b.free(); me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); named(o, mat)
    return o

def tube(b, pts, rad, seg=6, cap=True):
    P = [Vector(p) for p in pts]; R = rad if hasattr(rad, "__len__") else [rad] * len(P); rings = []; u = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        u = (t.cross(Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))) if u is None else u - t * u.dot(t)).normalized(); v = t.cross(u)
        rings.append([b.verts.new(p + (u * math.cos(a) + v * math.sin(a)) * R[i]) for a in [2 * math.pi * k / seg for k in range(seg)]])
    for p, q in zip(rings, rings[1:]):
        for k in range(seg): b.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
    if cap: b.faces.new(rings[0][::-1]); b.faces.new(rings[-1])
    return rings

# ---------------------------------------------------------------- the pinnacle
def pinnacle():
    nu, nv = 440, 330
    th = np.linspace(0, 2 * math.pi, nu, endpoint=False); t = np.linspace(0, 1, nv)
    T, K = np.meshgrid(th, t); Z = FLOOR - 1.5 + K * (-FLOOR + 1.5 - 4.2)
    # narrow neck, shoulders at two depths, wide foot
    base = 3.1 + 5.2 * (1 - K) ** 2.3 + 1.1 * np.exp(-((Z + 12) / 3.2) ** 2) + 1.5 * np.exp(-((Z + 27) / 4.5) ** 2) - 1.0 * np.exp(-((Z + 19) / 3) ** 2)
    base *= 1 + .16 * np.sin(T * 2 + Z * .09) + .1 * np.sin(T * 3 - Z * .13 + 1)
    D = np.stack([np.cos(T), np.sin(T), np.zeros_like(T)], -1); P = D * base[..., None]; P[..., 2] = Z
    q = P * np.array([1, 1, 1.25])
    warp = np.stack([noise3(q / 3.4, s) - .5 for s in (1, 2, 3)], -1) * 2.2
    a1, a2 = cells((q + warp) / 3.1, 5); b1, b2 = cells((q + warp * .6) / 1.15, 9)
    big = np.clip(a2 - a1, 0, .7) / .7; small = np.clip(b2 - b1, 0, .6) / .6
    f = noise3(q / 1.7, 11) * .5 + noise3(q / .8, 12) * .25 + noise3(q / .38, 13) * .13 + noise3(q / .19, 14) * .06
    ledge = (Z / 2.6 + noise3(q / 4, 21) * 1.4) % 1.0; ledge = smooth(.0, .16, ledge) * (1 - .55 * ledge)
    r = base + 1.5 * (big ** .6 - .6) + .42 * (small ** .7 - .5) + .75 * (f - .45) + .85 * (ledge - .5)
    top = smooth(.93, 1, K); r = r * (1 - top ** 2.2 * .97)
    V = D * np.maximum(r, .05)[..., None]; V[..., 2] = Z + 1.2 * (big - .5) * smooth(.5, 1, K) * (1 - top)
    o = grid_mesh("pinnacle", V, nu, nv, True); named(o, "reef"); decimate(o, .3)
    return o

# ---------------------------------------------------------------- what grows
def kelp(name, seed, H, n):
    r = np.random.default_rng(seed); O = []
    def build(b):
        pts = [(math.sin(k * .55 + seed) * .16 * k / 12, math.cos(k * .43 + seed) * .13 * k / 12, H * k / 14) for k in range(15)]
        for x, y in ((0, 0), (.09, .05)):
            tube(b, [(p[0] + x, p[1] + y, p[2] * (1 if x == 0 else .8)) for p in pts], [.014 - .008 * k / 14 for k in range(15)], 5)
        for i in range(n):
            k = .08 + .92 * (i + r.random()) / n; j = min(int(k * 14), 13); f = k * 14 - j; c = Vector(pts[j]).lerp(Vector(pts[j + 1]), f)
            a = i * 2.4 + r.uniform(-.4, .4); L = r.uniform(.55, 1.0) * (1.25 - .5 * abs(k - .55)); W = L * .15
            d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); prev = None; droop = r.uniform(-.1, .75)
            for m in range(8):
                u = m / 7; e = c + d * (L * (u - .12 * u * u)) + Vector((0, 0, L * (.55 * u - droop * u * u))); w = W * math.sin(math.pi * min(u * .93 + .06, 1)) ** .7
                q = [b.verts.new(e + s * w * x + Vector((0, 0, .32 * w * math.sin(u * 17 + x * 1.5 + i)))) for x in (-1, 0, 1)]
                if prev: b.faces.new((prev[0], prev[1], q[1], q[0])); b.faces.new((prev[1], prev[2], q[2], q[1]))
                prev = q; O.append((u, k))
    o = from_bm(name, build, "kelp"); v = verts(o); z = v[:, 2]
    rr = np.hypot(v[:, 0], v[:, 1]); plain_uv(o, np.clip(rr / 1.0, 0, 1), z / H); second_uv(o, np.clip(z / H, 0, 1), np.clip(.45 + .55 * rr / .5, 0, 1))
    print("ASSET", name, tris(o)); return o

def sponge(name, seed, n):
    r = np.random.default_rng(seed)
    def build(b):
        for i in range(n):
            a = i * 2.4; d = .05 + .11 * math.sqrt(i); H = r.uniform(.3, .85) * (1 - .06 * i); R = r.uniform(.045, .085); lean = Vector((math.cos(a), math.sin(a), 0)) * r.uniform(.1, .35)
            c = Vector((math.cos(a) * d, math.sin(a) * d, -.05)); prof = [(k / 9, R * (.75 + .55 * (k / 9) ** 1.6 + .1 * math.sin(k * 2.1 + i))) for k in range(10)]
            P = [c + Vector((0, 0, H * u)) + lean * H * u * u for u, _ in prof]; rings = tube(b, P, [q for _, q in prof], 12, False)
            inner = [b.verts.new(v.co.lerp(P[-1], .28)) for v in rings[-1]]; deep = [b.verts.new(v.co.lerp(P[-3], .5) - Vector((0, 0, H * .12))) for v in inner]
            for k in range(12): b.faces.new((rings[-1][k], rings[-1][(k + 1) % 12], inner[(k + 1) % 12], inner[k])); b.faces.new((inner[k], inner[(k + 1) % 12], deep[(k + 1) % 12], deep[k]))
            b.faces.new(deep)
    o = from_bm(name, build, "sponge"); v = verts(o); plain_uv(o, np.arctan2(v[:, 1], v[:, 0]) / 6.283 + .5, v[:, 2]); second_uv(o, np.clip(v[:, 2], 0, 1), .4 + .6 * smooth(0, .4, v[:, 2]))
    print("ASSET", name, tris(o)); return o

def tuft(name, seed, n, H):
    """Short weed and soft coral: a tuft of curved blades."""
    r = np.random.default_rng(seed)
    def build(b):
        for i in range(n):
            a = r.uniform(0, 6.283); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); c = d * r.uniform(0, .13); L = H * r.uniform(.5, 1); w = r.uniform(.007, .013); prev = None; out = r.uniform(.25, .9)
            for m in range(4):
                u = m / 3; e = c + d * L * out * u * u + Vector((0, 0, L * (u - .28 * out * u * u))); q = [b.verts.new(e + s * w * (1 - u * .85) * x) for x in (-1, 1)]
                if prev: b.faces.new((prev[0], prev[1], q[1], q[0]))
                prev = q
    o = from_bm(name, build, "tuft"); v = verts(o); plain_uv(o, v[:, 0], v[:, 2] / H); second_uv(o, np.clip(v[:, 2] / H, 0, 1), .3 + .7 * np.clip(v[:, 2] / H, 0, 1))
    print("ASSET", name, tris(o)); return o

def fan():
    o = grid_mesh("fan", np.stack([*[a.astype(float) for a in np.meshgrid(np.linspace(-.5, .5, 7), np.linspace(0, 1, 7))][:1], np.zeros((7, 7)), np.meshgrid(np.linspace(-.5, .5, 7), np.linspace(0, 1, 7))[1]], -1), 7, 7, False)
    v = verts(o); v[:, 1] = .22 * v[:, 0] ** 2 + .05 * np.sin(v[:, 2] * 4); o.data.vertices.foreach_set("co", v.ravel()); named(o, "fan"); plain_uv(o, v[:, 0] + .5, v[:, 2]); second_uv(o, v[:, 2], .5 + .5 * v[:, 2]); return o

def fish():
    """A small silver fish, nose at +x. uv.x runs nose to tail for the swimming."""
    prof = [(0, .004, .006), (.05, .02, .03), (.14, .034, .058), (.28, .042, .082), (.42, .04, .086), (.56, .032, .072), (.7, .02, .046), (.8, .01, .024), (.86, .006, .018)]
    def build(b):
        rings = []
        for u, w, h in prof:
            rings.append([b.verts.new((.5 - u, w * math.cos(a) , h * math.sin(a) * (1.1 if math.sin(a) < 0 else 1))) for a in [2 * math.pi * k / 8 for k in range(8)]])
        for p, q in zip(rings, rings[1:]):
            for k in range(8): b.faces.new((p[k], q[k], q[(k + 1) % 8], p[(k + 1) % 8]))
        b.faces.new(rings[0][::-1])
        def flat(*p): b.faces.new([b.verts.new(x) for x in p])
        flat((-.34, 0, 0), (-.5, 0, .1), (-.455, 0, 0)); flat((-.34, 0, 0), (-.455, 0, 0), (-.5, 0, -.1))
        flat((.2, 0, .078), (.02, 0, .128), (-.16, 0, .06)); flat((.0, 0, -.085), (-.1, 0, -.12), (-.17, 0, -.06))
        flat((.2, .035, -.02), (.08, .1, -.06), (.1, .04, -.035)); flat((.2, -.035, -.02), (.08, -.1, -.06), (.1, -.04, -.035))
    o = from_bm("fish", build, "fish"); v = verts(o); plain_uv(o, .5 - v[:, 0], v[:, 2] / .13 * .5 + .5); second_uv(o, .5 - v[:, 0], np.ones(len(v))); print("ASSET fish", tris(o)); return o

# ---------------------------------------------------------------- what we put there
def lamp():
    """A sealed lamp clipped to a tether: glass in an iron cage, the line through its middle."""
    def lathe(b, prof, seg):
        R = [[b.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in [2 * math.pi * k / seg for k in range(seg)]] for r, z in prof]
        for p, q in zip(R, R[1:]):
            for k in range(seg): b.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
        b.faces.new(R[0][::-1]); b.faces.new(R[-1])
    def iron(b):
        for s in (1, -1):
            p = [(.03, .24), (.05, .235), (.085, .21), (.095, .185), (.095, .155), (.08, .15)]
            lathe(b, [(r, z * s) for r, z in (p[::-1] if s > 0 else p)], 20)
        for k in range(6):
            a = math.pi * k / 3; tube(b, [(.088 * math.cos(a), .088 * math.sin(a), z) for z in (-.17, .17)], .0055, 6)
        for z in (-.06, .06): tube(b, [(.09 * math.cos(a), .09 * math.sin(a), z) for a in [2 * math.pi * k / 24 for k in range(25)]], .005, 6, False)
    a = from_bm("lamp", iron, "iron"); g = from_bm("glow", lambda b: lathe(b, [(.05, -.155), (.066, -.12), (.07, 0), (.066, .12), (.05, .155)], 18), "glow")
    return [a, g]

def block():
    """The one thing everything is tied to: a cast block with four rings, and a length of chain."""
    def cast(b):
        bmesh.ops.create_cube(b, size=1)
        for v in b.verts: v.co = Vector((v.co.x * (3.5 if v.co.z < 0 else 3.0), v.co.y * (3.5 if v.co.z < 0 else 3.0), v.co.z * 1.15 + .575))
        bmesh.ops.bevel(b, geom=b.edges[:], offset=.07, segments=2, affect="EDGES"); bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .5], cuts=14, use_grid_fill=True)
        for v in b.verts:
            p = np.array(v.co)[None]; n = float(noise3(p * 1.7, 3)[0] * .6 + noise3(p * 5, 4)[0] * .4) - .5
            v.co += v.co.normalized() * n * .1
    c = from_bm("block", cast, "cast"); print("ASSET block", tris(c))
    def ring(b, R, r, m, seg=20): 
        pts = [(R * math.cos(a), 0, R * math.sin(a)) for a in [2 * math.pi * k / seg for k in range(seg + 1)]]
        n = len(b.verts); tube(b, pts, r, 8, False); b.verts.ensure_lookup_table()
        for v in b.verts[n:]: v.co = m @ v.co
    def rings(b):
        for sx in (-1, 1):
            for sy in (-1, 1): ring(b, .17, .028, Matrix.Translation((sx * .85, sy * .85, 1.28)) @ Matrix.Rotation(sx * sy * .8, 4, "Z"))
        for sx in (-1, 1):
            for sy in (-1, 1): tube(b, [(sx * .85, sy * .85, 1.08), (sx * .85, sy * .85, 1.16)], .1, 12)
    i = from_bm("rings", rings, "iron")
    def link(b):
        pts = [(math.copysign(max(abs(math.cos(a)) * .055, 0), math.cos(a)), 0, math.sin(a) * .055 + (.045 if math.sin(a) > 0 else -.045)) for a in [2 * math.pi * k / 20 for k in range(21)]]
        tube(b, pts, .017, 6, False)
    l = from_bm("link", link, "iron"); return [c, i, l]

def assets():
    clear()
    p = pinnacle()
    bed = bring("coast_rocks_01", ["coast_rocks_01_LOD3"])[0]; only(bed); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); decimate(bed, .2)
    v = verts(bed); lo, hi = v.min(0), v.max(0); v[:, :2] -= (lo[:2] + hi[:2]) / 2; v[:, :2] *= 1.5; v[:, 2] = (v[:, 2] - np.median(v[:, 2])) * 1.6 + FLOOR
    bed.data.vertices.foreach_set("co", v.ravel()); bed.name = bed.data.name = "bed"; named(bed, "bed")
    low = [simple("coast_rocks_05", "coast_rocks_05_LOD3", "outcrop", .035, .12)] + [simple("namaqualand_boulders_01", f"namaqualand_boulders_01_{k}_LOD3", f"boulder_{k}", .55, .1) for k in "ab"]
    b = simple("ocean_buoy", "ocean_buoy", "buoy", .6)
    v = verts(b); v[:, 2] -= .72; b.data.vertices.foreach_set("co", v.ravel())
    for o, n in ((low[0], "outcrop"), (low[1], "boulder"), (low[2], "boulder"), (b, "buoy")): named(o, n)
    grow = [kelp("kelp_a", 1, 7.5, 40), kelp("kelp_b", 4, 5.5, 30), sponge("sponge_a", 2, 6), sponge("sponge_b", 7, 4), tuft("tuft_a", 3, 26, .34), tuft("tuft_b", 8, 18, .5), fan(), fish()]
    made = lamp() + block()
    for o in made:
        v = verts(o); plain_uv(o, v[:, 0] + v[:, 1], v[:, 2]); second_uv(o, np.zeros(len(v)), np.ones(len(v)))
    print("ASSET pinnacle", tris(p), "bed", tris(bed)); export(low + [b] + grow + made, "life.glb")
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/assets.blend")

def reef():
    """Plant the pinnacle and the seabed, then bake how much light each vertex sees."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/assets.blend"); D = {o.name: o for o in bpy.data.objects}
    items = {}
    def put(kind, p, n, s, lean=.6, spin=None):
        up = Vector((0, 0, 1)).lerp(Vector(n), lean).normalized(); q = Vector((0, 0, 1)).rotation_difference(up) @ Quaternion((0, 0, 1), rng.uniform(0, 6.283) if spin is None else spin)
        items.setdefault(kind, []).append((Vector(p), q, float(s)))
    def spots(o):
        me = o.data; n = len(me.polygons); c = np.zeros(n * 3); me.polygons.foreach_get("center", c); N = np.zeros(n * 3); me.polygons.foreach_get("normal", N); a = np.zeros(n); me.polygons.foreach_get("area", a)
        return c.reshape(-1, 3), N.reshape(-1, 3), a
    c, N, a = spots(D["pinnacle"]); z = c[:, 2]
    def pick(w, n):
        w = w * a; k = np.nonzero(w > 0)[0]; return rng.choice(k, min(n, len(k)), replace=False, p=w[k] / w[k].sum())
    up = N[:, 2]; patch = noise3(c / 2.2, 41)
    for i in pick(smooth(.25, .7, up) * smooth(-19, -15, z) * smooth(-3.5, -6, z) * (patch > .42), 58): put("kelp_" + "ab"[rng.integers(2)], c[i] - N[i] * .05, N[i], rng.uniform(.65, 1.1) * min(1, (-z[i] - 1.2) / 8.6 + .25), .1)
    for i in pick((np.abs(up) < .75) * smooth(-10, -15, z) * smooth(-43, -38, z) * (patch > .4), 120):
        put("fan", c[i] - N[i] * .06, N[i], rng.uniform(.6, 1.7), .75, math.atan2(N[i][1], N[i][0]) + math.pi / 2 + rng.uniform(-.5, .5))
    for i in pick(smooth(.05, .6, up) * smooth(-8, -13, z), 110): put("sponge_" + "ab"[rng.integers(2)], c[i] - N[i] * .04, N[i], rng.uniform(.5, 1.25), .5)
    for i in pick(smooth(-.15, .5, up) * (.25 + (patch > .5)), 900): put("tuft_" + "ab"[rng.integers(2)], c[i] - N[i] * .02, N[i], rng.uniform(.6, 1.6) * (1.2 if z[i] > -20 else .8), .6)
    for i in pick(smooth(.35, .8, up) * smooth(-6, -9, z), 46): put("boulder_" + "ab"[rng.integers(2)], c[i], N[i], rng.uniform(.8, 3.4), .5)
    c, N, a = spots(D["bed"]); d = np.hypot(c[:, 0], c[:, 1]); up = N[:, 2]
    for i in pick((d > 7) * (d < 34) * (up > .5), 46): put("boulder_" + "ab"[rng.integers(2)], c[i], N[i], rng.uniform(1.2, 7), .5)
    for i in pick((d > 9) * (d < 30) * (up > .7), 13): put("outcrop", c[i], N[i], rng.uniform(.8, 2.4), .4)
    for i in pick((d > 7) * (d < 24) * (up > .6), 260): put("tuft_" + "ab"[rng.integers(2)], c[i], N[i], rng.uniform(.6, 1.3), .4)
    for i in pick((d > 8) * (d < 24) * (up > .6), 26): put("sponge_" + "ab"[rng.integers(2)], c[i], N[i], rng.uniform(.6, 1.4), .3)
    C = bpy.data.collections.new("planted"); bpy.context.scene.collection.children.link(C)
    for k, L in items.items():
        for p, q, s in L:
            if k.startswith(("tuft", "fan")): continue
            o = bpy.data.objects.new(k, D[k].data); o.location = p; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; o.scale = (s,) * 3; C.objects.link(o)
    for n, o in D.items(): o.hide_render = n not in ("pinnacle", "bed")
    s = gpu(); w = bpy.data.worlds.new("w"); s.world = w; w.light_settings.distance = 3.5; s.cycles.samples = 96; s.render.bake.target = "VERTEX_COLORS"
    for n in ("pinnacle", "bed"):
        o = D[n]; at = o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color = at; o.data.materials[0].use_nodes = True
        only(o); bpy.ops.object.bake(type="AO"); q = np.zeros(len(o.data.vertices) * 4, "f"); at.data.foreach_get("color", q); q = q.reshape(-1, 4)[:, 0]
        o.data.color_attributes.remove(at); v = verts(o)
        if not o.data.uv_layers: plain_uv(o, v[:, 0] * .1, v[:, 2] * .1)
        second_uv(o, np.zeros(len(v)), q); print("BAKE", n, q.min(), q.mean(), q.max())
    export([D["pinnacle"], D["bed"]], "reef.glb")
    # to the site's axes: (x, z, -y)
    out = {k: [[round(v, 3) for v in (p.x, p.z, -p.y, q.x, q.z, -q.y, q.w, s)] for p, q, s in L] for k, L in items.items()}
    # where the block sits: on the bottom, on the side the camera ends up on
    from mathutils.bvhtree import BVHTree
    bvh = BVHTree.FromObject(D["bed"], bpy.context.evaluated_depsgraph_get()); A = 4.9; bx, by = 10.6 * math.cos(A), 10.6 * math.sin(A)
    hit = bvh.ray_cast(Vector((bx, by, -20)), Vector((0, 0, -1)))[0]; out["block"] = [[round(bx, 3), round(hit.z - .18, 3), round(-by, 3), 0, 0, 0, 1, 1]]
    json.dump({"floor": FLOOR, "items": out}, open(f"{OUT}/layout.json", "w"), separators=(",", ":")); print("PLANT", {k: len(v) for k, v in out.items()})
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/reef.blend")

# ---------------------------------------------------------------- the cave
def track(pts):
    """The site's own curve (runtime.ts), so the cave is built round exactly the path the camera takes."""
    x = [p[0] for p in pts]; y = [p[1] for p in pts]; n = len(x); d = [(y[i + 1] - y[i]) / (x[i + 1] - x[i]) for i in range(n - 1)]
    m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) for i in range(1, n - 1)] + [d[-1]]
    def f(q):
        i = min(max(int(np.searchsorted(x, q)) - 1, 0), n - 2); h = x[i + 1] - x[i]; t = (q - x[i]) / h; a, b = t * t, t * t * t
        return y[i] * (2 * b - 3 * a + 1) + h * m[i] * (b - 2 * a + t) + y[i + 1] * (3 * a - 2 * b) + h * m[i + 1] * (b - a)
    return f
DEPTH = track(list(enumerate((-1.05, 1.0, 8.2, 16.8, 25.6, 34.2, 41.3, 41.2)))); ORBIT = track(list(enumerate((.02, .1, .5, 1.7, 2.9, 4.1, 4.9, 4.98))))
SKYLIGHT = (4.0, 11.2)  # angle and distance from the axis

def cave():
    """A room in the foot of the pinnacle with a mouth at each end; one closed skin, inside and out."""
    nu, n1, n2_ = 150, 170, 90; th = np.linspace(0, 2 * math.pi, nu, endpoint=False)
    k = np.concatenate([np.linspace(0, 1, n1), np.linspace(1, 0, n2_ + 2)[1:-1]]); inner = np.arange(len(k)) < n1
    sp = 4.5 + .94 * k; a = np.array([ORBIT(v) for v in sp]); y = np.array([-DEPTH(v) for v in sp])
    mid = np.sin(np.pi * k) ** .7; R = np.where(inner, 3.75 + 1.75 * mid, 4.15 + 3.4 * mid)
    C = np.stack([np.cos(a) * 13.1, np.sin(a) * 13.1, y - .35 * mid], -1); out = np.stack([np.cos(a), np.sin(a), 0 * a], -1); up = np.array([0, 0, 1.])
    D = np.cos(th)[None, :, None] * out[:, None] + np.sin(th)[None, :, None] * up; P = C[:, None] + D * R[:, None, None]
    q = P * np.array([1, 1, 1.3]); warp = np.stack([noise3(q / 3, s) - .5 for s in (31, 32, 33)], -1) * 2
    a1, a2 = cells((q + warp) / 2.5, 35); b1, b2 = cells((q + warp * .5) / 1.0, 39); big = np.clip(a2 - a1, 0, .7) / .7; small = np.clip(b2 - b1, 0, .6) / .6
    f = noise3(q / 1.4, 41) * .5 + noise3(q / .6, 42) * .25 + noise3(q / .28, 43) * .13; ledge = (P[..., 2] / 1.9 + noise3(q / 3.5, 45) * 1.3) % 1; ledge = smooth(0, .18, ledge) * (1 - .5 * ledge)
    bump = 1.0 * (big ** .6 - .55) + .36 * (small ** .7 - .5) + .7 * (f - .44) + .5 * (ledge - .5)
    r = R[:, None] + np.where(inner[:, None], -bump, bump * 1.5); V = C[:, None] + D * r[..., None]
    # a floor to stand things on
    fl = (C[:, 2] - 3.15)[:, None] + .35 * (f - .4); low = V[..., 2] < fl; V[..., 2] = np.where(low & inner[:, None], fl + (V[..., 2] - fl) * .12, V[..., 2])
    nv = len(k); i = np.arange(nv * nu).reshape(nv, nu); n = np.roll(i, -1, 0); r_ = np.roll(i, -1, 1); rn = np.roll(n, -1, 1); F = np.stack([i, n, rn, r_], -1).reshape(-1, 4)
    # daylight comes in through the roof
    hx, hy = math.cos(SKYLIGHT[0]) * SKYLIGHT[1], math.sin(SKYLIGHT[0]) * SKYLIGHT[1]; W = V.reshape(-1, 3); c = W[F].mean(1); wob = 1.35 + .5 * (noise3(c / 1.1, 51) - .5)
    gone = (np.hypot(c[:, 0] - hx, c[:, 1] - hy) < wob) & (c[:, 2] > np.interp(0, [0, 1], [-34.5, 0])); F = F[~gone]
    me = bpy.data.meshes.new("cave"); me.from_pydata(W.tolist(), [], F.tolist()); o = bpy.data.objects.new("cave", me); bpy.context.scene.collection.objects.link(o)
    b = bmesh.new(); b.from_mesh(me); rims = [e for e in b.edges if e.is_boundary]
    loops = bmesh.ops.bridge_loops(b, edges=rims); bmesh.ops.subdivide_edges(b, edges=[e for e in loops["edges"] if e.calc_length() > .5], cuts=5)
    bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context="VERTS"); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); me.shade_smooth(); named(o, "reef"); decimate(o, .42); print("ASSET cave", tris(o)); return o

# ---------------------------------------------------------------- the garden
def staghorn(name, seed):
    r = np.random.default_rng(seed); tips = []
    def build(b):
        def grow(p, d, L, w, depth_):
            n = 4; P = [p]; dd = d
            for _ in range(n): dd = (dd + Vector(r.normal(0, .13, 3)) + Vector((0, 0, .1))).normalized(); P.append(P[-1] + dd * L / n)
            tube(b, P, [w * (1 - .34 * i / n) for i in range(n + 1)], 6)
            if depth_ == 0: return
            for _ in range(2 + (r.random() < .45)):
                k = P[r.integers(2, n + 1)]; q = (dd + Vector(r.normal(0, .62, 3))).normalized(); q.z = abs(q.z) * .7 + .15; grow(k, q.normalized(), L * r.uniform(.62, .85), w * .68, depth_ - 1)
        for i in range(5): a = i * 1.3 + r.uniform(0, .6); grow(Vector((math.cos(a) * .05, math.sin(a) * .05, -.04)), Vector((math.cos(a) * .8, math.sin(a) * .8, .8)).normalized(), r.uniform(.2, .29), .036, 2)
    o = from_bm(name, build, "coral"); v = verts(o); h = np.clip(v[:, 2] / v[:, 2].max(), 0, 1); plain_uv(o, h, np.hypot(v[:, 0], v[:, 1])); second_uv(o, h, .35 + .65 * h); print("ASSET", name, tris(o)); return o

def table():
    nu, nv = 40, 12; T, K = np.meshgrid(np.linspace(0, 2 * math.pi, nu, endpoint=False), np.linspace(0, 1, nv)); edge = 1 + .14 * np.sin(T * 3 + 1) + .09 * np.sin(T * 7)
    prof = np.interp(K, [0, .12, .3, .42, .56, .86, .9, 1], [.05, .08, .1, .22, .5, .62, .6, .001]); z = np.interp(K, [0, .12, .3, .42, .56, .86, .9, 1], [-.06, .1, .2, .27, .32, .37, .39, .345])
    r = prof * np.where(prof > .15, edge, 1); V = np.stack([np.cos(T) * r, np.sin(T) * r, z + .02 * np.sin(T * 5) * prof], -1); o = grid_mesh("coral_table", V, nu, nv, True); named(o, "coral"); v = verts(o); h = np.hypot(v[:, 0], v[:, 1]) / .66
    plain_uv(o, h, v[:, 2]); second_uv(o, h, .3 + .7 * smooth(.2, .36, v[:, 2])); print("ASSET table", tris(o)); return o

def brain():
    nu, nv = 44, 20; T, K = np.meshgrid(np.linspace(0, 2 * math.pi, nu, endpoint=False), np.linspace(0, .56 * math.pi, nv)); D = np.stack([np.cos(T) * np.sin(K), np.sin(T) * np.sin(K), np.cos(K)], -1)
    r = .5 * (1 + .16 * (noise3(D * 2.2 + 7, 61) - .5)); V = D * r[..., None] * np.array([1, .92, .78]); o = grid_mesh("coral_brain", V[::-1], nu, nv, True); named(o, "brain"); v = verts(o); plain_uv(o, v[:, 0], v[:, 1]); second_uv(o, np.clip(v[:, 2] * 2.4, 0, 1), .35 + .65 * np.clip(v[:, 2] * 3, 0, 1)); print("ASSET brain", tris(o)); return o

def anemone():
    r = np.random.default_rng(5)
    def build(b):
        tube(b, [(0, 0, -.06), (0, 0, .05), (0, 0, .11)], [.13, .11, .15], 14)
        for i in range(64):
            a = i * 2.39996; d = .15 * math.sqrt((i + .5) / 64); o = Vector((math.cos(a), math.sin(a), 0)); L = r.uniform(.17, .27); lean = .25 + 3.2 * d
            tube(b, [Vector((0, 0, .09)) + o * d + o * L * lean * u * u + Vector((0, 0, L * (u - .3 * lean * u * u))) for u in (0, .35, .7, 1)], [.011, .0105, .010, .012], 5)
    o = from_bm("anemone", build, "anemone"); v = verts(o); h = np.clip((v[:, 2] - .08) / .24, 0, 1); plain_uv(o, h, h); second_uv(o, h, .3 + .7 * h); print("ASSET anemone", tris(o)); return o

def starfish():
    nu, nv = 60, 6; T, K = np.meshgrid(np.linspace(0, 2 * math.pi, nu, endpoint=False), np.linspace(0, 1, nv)); arm = .055 + .135 * np.abs(np.cos(T * 2.5)) ** 2.4; r = arm * (1 - K); V = np.stack([np.cos(T) * r, np.sin(T) * r, .032 * (1 - (1 - K) ** 2.2) - .004], -1)
    o = grid_mesh("starfish", V, nu, nv, True); named(o, "star"); v = verts(o); plain_uv(o, np.hypot(v[:, 0], v[:, 1]) / .19, v[:, 2]); second_uv(o, np.ones(len(v)), np.ones(len(v))); return o

def urchin():
    r = np.random.default_rng(6)
    def build(b):
        bmesh.ops.create_icosphere(b, subdivisions=2, radius=.07)
        for i in range(90):
            z = 1 - 1.55 * (i + .5) / 90; a = i * 2.39996; q = math.sqrt(1 - z * z); d = Vector((math.cos(a) * q, math.sin(a) * q, z)); tube(b, [d * .06, d * r.uniform(.16, .23)], [.0045, .0008], 3, False)
    o = from_bm("urchin", build, "urchin"); v = verts(o); plain_uv(o, np.linalg.norm(v, axis=1) / .2, v[:, 2]); second_uv(o, np.ones(len(v)), np.ones(len(v))); print("ASSET urchin", tris(o)); return o

# ---------------------------------------------------------------- who passes by. Noses at +x; uv.x is how far a point swings, uv1.x says which part it is
def blade(b, root, tip, w0, w1, thick, bend, n=7):
    """A flipper: a flat tapering paddle from root to tip, trailing backwards."""
    A, B = Vector(root), Vector(tip); ax = (B - A).normalized(); side = Vector((1, 0, 0)); side = (side - ax * side.dot(ax)).normalized(); nrm = ax.cross(side); prev = None; rows = []
    for i in range(n):
        u = i / (n - 1); c = A.lerp(B, u) + Vector((-bend * u * u, 0, 0)); w = (w0 + (w1 - w0) * u) * (1 if u < .9 else .55); t = thick * (1 - .8 * u); ring = [b.verts.new(c + side * w * math.cos(k * math.pi / 4) * .5 + nrm * t * math.sin(k * math.pi / 4) * .5) for k in range(8)]; rows.append(ring)
        if prev:
            for k in range(8): b.faces.new((prev[k], prev[(k + 1) % 8], ring[(k + 1) % 8], ring[k]))
        prev = ring
    b.faces.new(prev)
    return rows

def turtle():
    nu, nv = 36, 17; T, K = np.meshgrid(np.linspace(0, 2 * math.pi, nu, endpoint=False), np.linspace(0, math.pi, nv)); c, s_ = np.cos(T), np.sin(T); r = np.sin(K) ** .8; z = np.cos(K)
    w = .37 * (1 - .22 * np.clip(-c, 0, 1) ** 2); V = np.stack([c * r * .47, s_ * r * w, np.where(z > 0, z * .19, z * .085) - .02 * (r > .97)], -1); shell = grid_mesh("shell", V[::-1], nu, nv, True); named(shell, "turtle"); v = verts(shell); plain_uv(shell, np.zeros(len(v)), v[:, 1]); second_uv(shell, np.where(v[:, 2] > .01, 1., .8), np.ones(len(v)))
    def soft(b):
        tube(b, [(.36, 0, -.01), (.46, 0, .015), (.54, 0, .035), (.62, 0, .045), (.69, 0, .035), (.735, 0, .012)], [.085, .07, .072, .083, .062, .02], 12)
    head = from_bm("head", soft, "turtle"); v = verts(head); plain_uv(head, np.zeros(len(v)), v[:, 1]); second_uv(head, np.full(len(v), .3), np.ones(len(v)))
    L = [shell, head]
    for s in (1, -1):
        for nm, a, z_, w0, w1, bend in (("f", (.27, .24 * s, -.01), (.10, .86 * s, -.03), .19, .07, .22), ("h", (-.33, .16 * s, -.015), (-.56, .36 * s, -.03), .13, .1, .04)):
            f = from_bm(nm, lambda b: blade(b, a, z_, w0, w1, .045, bend), "turtle"); v = verts(f); u = np.clip((np.abs(v[:, 1]) - abs(a[1])) / (abs(z_[1]) - abs(a[1])), 0, 1); plain_uv(f, u if nm == "f" else u * .45, v[:, 1]); second_uv(f, np.full(len(v), .3), np.ones(len(v))); L.append(f)
    o = join(L, "turtle"); print("ASSET turtle", tris(o)); return o

def manta():
    ns, nc = 41, 13; Y, X = np.meshgrid(np.linspace(-1, 1, ns), np.linspace(0, 1, nc)); a = np.abs(Y); lead = .42 - .62 * a ** 1.35; trail = -.42 + .30 * np.sin(np.clip(a * 1.25, 0, 1) * math.pi * .5) - .34 * a ** 4 + .12 * np.exp(-(a / .1) ** 2); chord = lead + (trail - lead) * X
    th = .13 * np.exp(-(a / .34) ** 2) * np.sin(np.pi * X ** .7) + .018 * (1 - a) * np.sin(np.pi * X); up = np.stack([chord, Y * 1.25, th], -1); dn = up.copy(); dn[..., 2] = -th * .7
    A = grid_mesh("top", up, ns, nc, False); B = grid_mesh("belly", dn[:, ::-1], ns, nc, False); L = []
    for o, k in ((A, 1.), (B, 0.)): named(o, "manta"); v = verts(o); plain_uv(o, np.abs(v[:, 1]) / 1.25, v[:, 0]); second_uv(o, np.full(len(v), k), np.ones(len(v))); L.append(o)
    def extra(b):
        tube(b, [(-.4, 0, .01), (-.7, 0, .015), (-1.05, 0, .01), (-1.5, 0, .0)], [.022, .014, .008, .003], 6)
        for s in (1, -1): blade(b, (.36, .17 * s, 0), (.62, .13 * s, -.04), .02, .06, .1, 0, 5)
    e = from_bm("extra", extra, "manta"); v = verts(e); plain_uv(e, np.zeros(len(v)), v[:, 0]); second_uv(e, np.ones(len(v)), np.ones(len(v))); L.append(e); o = join(L, "manta"); print("ASSET manta", tris(o)); return o

def reef_fish(name, prof, dorsal, anal, tail):
    """Same frame as fish(): nose at +x, one unit long, uv.x nose to tail."""
    def build(b):
        rings = []
        for u, w, h in prof: rings.append([b.verts.new((.5 - u, w * math.cos(a), h * math.sin(a))) for a in [2 * math.pi * k / 10 for k in range(10)]])
        for p, q in zip(rings, rings[1:]):
            for k in range(10): b.faces.new((p[k], q[k], q[(k + 1) % 10], p[(k + 1) % 10]))
        b.faces.new(rings[0][::-1])
        for P in (dorsal, anal, *tail): b.faces.new([b.verts.new((x, 0, z)) for x, z in P])
        for s in (1, -1): b.faces.new([b.verts.new(p) for p in ((.2, .05 * s, -.02), (.04, .16 * s, -.03), (.05, .12 * s, -.09))])
    o = from_bm(name, build, name); v = verts(o); plain_uv(o, .5 - v[:, 0], v[:, 2] / .6 + .5); second_uv(o, .5 - v[:, 0], np.ones(len(v))); print("ASSET", name, tris(o)); return o

def garden():
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/reef.blend"); D = {o.name: o for o in bpy.data.objects}; pin, bed = D["pinnacle"], D["bed"]
    plan = json.load(open(f"{OUT}/layout.json")); items = {}; rg = np.random.default_rng(77); hole = cave()
    kinds = [staghorn("coral_a", 3), staghorn("coral_b", 11), table(), brain(), anemone(), starfish(), urchin()]; K = {o.name: o for o in kinds}
    swim = [turtle(), manta(), reef_fish("fish_b", [(0, .006, .02), (.07, .03, .07), (.16, .052, .17), (.3, .06, .245), (.45, .052, .25), (.6, .036, .19), (.72, .02, .09), (.8, .012, .05), (.86, .008, .05)], [(.24, .19), (.02, .33), (-.2, .3), (-.27, .1), (0, .22)], [(.1, -.2), (-.08, -.33), (-.24, -.28), (-.27, -.09), (0, -.22)], [[(-.34, .045), (-.5, .15), (-.47, 0), (-.5, -.15), (-.34, -.045)]]),
        reef_fish("fish_c", [(0, .006, .012), (.08, .035, .05), (.2, .058, .1), (.36, .064, .125), (.52, .05, .108), (.68, .03, .068), (.8, .014, .03), (.87, .009, .02)], [(.12, .11), (-.04, .2), (-.3, .05), (-.04, .11)], [(-.02, -.11), (-.12, -.19), (-.32, -.045), (-.1, -.1)], [[(-.35, .015), (-.52, .19), (-.43, 0)], [(-.35, -.015), (-.43, 0), (-.52, -.19)]])]
    def put(kind, p, n, s, lean, sink):
        n = Vector(n); up = Vector((0, 0, 1)).lerp(n, lean).normalized(); q = Vector((0, 0, 1)).rotation_difference(up) @ Quaternion((0, 0, 1), rg.uniform(0, 6.283)); items.setdefault(kind, []).append((Vector(p) - n * sink, q, float(s)))
    def spots(o):
        me = o.data; n = len(me.polygons); c = np.zeros(n * 3); me.polygons.foreach_get("center", c); N = np.zeros(n * 3); me.polygons.foreach_get("normal", N); a = np.zeros(n); me.polygons.foreach_get("area", a); return c.reshape(-1, 3), N.reshape(-1, 3), a
    def pick(w, area, n):
        w = w * area; k = np.nonzero(w > 0)[0]; return rg.choice(k, min(n, len(k)), replace=False, p=w[k] / w[k].sum())
    def turn(c, a): d = np.arctan2(c[:, 1], c[:, 0]) - a; return np.abs(np.arctan2(np.sin(d), np.cos(d)))
    c, N, ar = spots(pin); z = c[:, 2]; up = N[:, 2]
    # The garden proper is on the face you float in front of at the second study; it thins out above and below.
    here = smooth(1.15, .35, turn(c, 1.7)) * smooth(-24, -19, z) * smooth(-9.5, -13, z) + .22 * smooth(1.1, .4, turn(c, .5)) * smooth(-15, -11, z) * smooth(-3.5, -5.5, z) + .3 * smooth(1.1, .4, turn(c, 2.9)) * smooth(-31, -27, z) * smooth(-18, -22, z)
    grow = smooth(-.12, .55, up)
    for i in pick(here * grow, ar, 210): put("coral_" + "ab"[rg.integers(2)], c[i], N[i], rg.uniform(.9, 2.3), .55, .03)
    for i in pick(here * smooth(-.35, .3, up) * smooth(.95, .5, up), ar, 44): put("coral_table", c[i], N[i], rg.uniform(.7, 1.9) * (1 if z[i] < -12 else .55), .18, .04)
    for i in pick(here * smooth(.0, .6, up), ar, 50): put("coral_brain", c[i], N[i], rg.uniform(.5, 1.5) * (1 if z[i] < -12 else .7), .8, .08)
    for i in pick(here * smooth(.0, .6, up), ar, 46): put("anemone", c[i], N[i], rg.uniform(.9, 1.9), .8, .0)
    for i in pick(smooth(-43, -30, z) * (np.abs(up) < .9), ar, 30): put("starfish", c[i], N[i], rg.uniform(.8, 1.7), 1, 0)
    for i in pick(smooth(-43, -36, z) * smooth(.2, .7, up), ar, 26): put("urchin", c[i], N[i], rg.uniform(.8, 1.6), 1, -.04)
    c, N, ar = spots(bed); d = np.hypot(c[:, 0], c[:, 1]); near = smooth(1.3, .3, turn(c, 4.85)) * (d > 8) * (d < 21) * (np.hypot(c[:, 0] - 10.6 * math.cos(4.9), c[:, 1] - 10.6 * math.sin(4.9)) > 2.6)
    for i in pick(near * (N[:, 2] > .5), ar, 60): put("coral_" + "ab"[rg.integers(2)], c[i], N[i], rg.uniform(.9, 2), .5, .03)
    for i in pick(near * (N[:, 2] > .5), ar, 26): put("coral_brain", c[i], N[i], rg.uniform(.8, 2.4), .7, .1)
    for i in pick(near * (N[:, 2] > .5), ar, 22): put("anemone", c[i], N[i], rg.uniform(1, 2), .8, 0)
    for i in pick(near * (N[:, 2] > .5), ar, 18): put("starfish", c[i], N[i], rg.uniform(1, 2), 1, 0)
    # The cave: only what does without much light, on its floor and walls; sponges round its mouths.
    c, N, ar = spots(hole); a_ = np.arctan2(c[:, 1], c[:, 0]) % 6.283; py = np.array([-DEPTH(4.5 + .94 * np.clip((v - ORBIT(4.5)) / (ORBIT(5.44) - ORBIT(4.5)), 0, 1)) for v in a_]); ins = np.hypot(np.hypot(c[:, 0], c[:, 1]) - 13.1, c[:, 2] - py) < 5.4; floor_ = ins * (N[:, 2] > .55)
    for i in pick(floor_, ar, 30): put("anemone", c[i], N[i], rg.uniform(.8, 1.7), .9, 0)
    for i in pick(floor_, ar, 24): put("urchin", c[i], N[i], rg.uniform(.9, 1.7), .9, -.04)
    for i in pick(ins * 1., ar, 34): put("starfish", c[i], N[i], rg.uniform(1, 2), 1, 0)
    for i in pick(ins * (np.abs(N[:, 2]) < .8), ar, 60): put("sponge_" + "ab"[rg.integers(2)], c[i], N[i], rg.uniform(.4, 1), .7, .03)
    for i in pick(~ins * (N[:, 2] > .2), ar, 90): put("tuft_" + "ab"[rg.integers(2)], c[i], N[i], rg.uniform(.8, 1.6), .6, .02)
    for i in pick(~ins * (N[:, 2] > .3), ar, 40): put("coral_" + "ab"[rg.integers(2)], c[i], N[i], rg.uniform(.9, 1.9), .5, .03)
    for i in pick(~ins * (np.abs(N[:, 2]) < .7), ar, 46): put("fan", c[i], N[i], rg.uniform(.7, 1.6), .7, .05)
    for o in kinds + swim:
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    # light: the pinnacle is shaded by the cave now, so both are baked again
    for o in kinds + swim: o.hide_render = True
    s = gpu(); w = s.world; w.light_settings.distance = 3.5; s.cycles.samples = 96; s.render.bake.target = "VERTEX_COLORS"; pin.hide_render = bed.hide_render = hole.hide_render = False
    for o, dist in ((pin, 3.5), (bed, 3.5), (hole, 11)):
        w.light_settings.distance = dist; at = o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color = at; o.data.materials[0].use_nodes = True
        only(o); bpy.ops.object.bake(type="AO"); q = np.zeros(len(o.data.vertices) * 4, "f"); at.data.foreach_get("color", q); q = q.reshape(-1, 4)[:, 0]; o.data.color_attributes.remove(at); v = verts(o)
        if not o.data.uv_layers: plain_uv(o, v[:, 0] * .1, v[:, 2] * .1)
        second_uv(o, np.zeros(len(v)), q); print("BAKE", o.name, q.min(), q.mean(), q.max())
    export([pin, bed, hole], "reef.glb"); export(kinds + swim, "garden.glb")
    for k, L in items.items(): plan["items"].setdefault(k, []).extend([[round(v, 3) for v in (p.x, p.z, -p.y, q.x, q.z, -q.y, q.w, s_)] for p, q, s_ in L])
    json.dump(plan, open(f"{OUT}/layout2.json", "w"), separators=(",", ":")); print("PLANT", {k: len(v) for k, v in items.items()}); bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/garden.blend")

def show():
    """Previews: the models in a row, and three frames along the way through the cave."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/garden.blend"); s = bpy.context.scene; s.render.engine = "BLENDER_WORKBENCH"; s.display.shading.light = "STUDIO"; s.display.shading.show_cavity = True; s.render.resolution_x, s.render.resolution_y = 1200, 700
    c = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co; c.lens = 24
    for i, (q, f) in enumerate(((4.42, 1), (4.62, 1), (5.0, 0))):
        a = ORBIT(q); co.location = (math.cos(a) * 14.6, math.sin(a) * 14.6, -DEPTH(q)); t = Vector((math.cos(ORBIT(q + .22)) * 13.6, math.sin(ORBIT(q + .22)) * 13.6, -DEPTH(q + .22))) if f else Vector((0, 0, -DEPTH(q) - 1)); co.rotation_euler = (t - co.location).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = f"{OUT}/show_{i}.png"; bpy.ops.render.render(write_still=True)
    names = ["coral_a", "coral_table", "coral_brain", "anemone", "starfish", "urchin", "turtle", "manta", "fish_b", "fish_c"]
    for o in bpy.data.objects: o.hide_render = o.name not in names and o != co
    for i, n in enumerate(names): o = bpy.data.objects[n]; o.location = ((i % 5) * 1.9, 100 - (i // 5) * 2.2, 0)
    co.location = (3.8, 92.5, 6.4); co.rotation_euler = (Vector((3.8, 98.8, 0)) - co.location).to_track_quat("-Z", "Y").to_euler(); c.lens = 34; s.render.filepath = f"{OUT}/show_3.png"; bpy.ops.render.render(write_still=True)

def look():
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/reef.blend"); s = gpu()
    w = s.world; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.35, .5, .5, 1)
    l = bpy.data.lights.new("s", "SUN"); l.energy = 3; lo = bpy.data.objects.new("s", l); s.collection.objects.link(lo); lo.rotation_euler = (.3, .2, 0)
    c = bpy.data.cameras.new("c"); c.lens = 26; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co; s.cycles.samples = 16; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 900, 900
    for i, (z, a) in enumerate(((-9, .3), (-24, 2.2), (-39, 4))):
        co.location = (15 * math.cos(a), 15 * math.sin(a), z); co.rotation_euler = (math.radians(86), 0, a + math.pi / 2); s.render.filepath = f"{OUT}/look_{i}.png"; bpy.ops.render.render(write_still=True)

{"assets": assets, "reef": reef, "garden": garden, "show": show, "look": look}[STEP]()
