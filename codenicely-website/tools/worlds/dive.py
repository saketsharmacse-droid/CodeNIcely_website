"""
Builds the dive for /case-studies in Blender 5.3 (headless).

    blender -b -P tools/worlds/dive.py -- <sources> <out> <step>
<step>  assets | reef     (reef needs assets.blend from the first step)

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

def look():
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/reef.blend"); s = gpu()
    w = s.world; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.35, .5, .5, 1)
    l = bpy.data.lights.new("s", "SUN"); l.energy = 3; lo = bpy.data.objects.new("s", l); s.collection.objects.link(lo); lo.rotation_euler = (.3, .2, 0)
    c = bpy.data.cameras.new("c"); c.lens = 26; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co; s.cycles.samples = 16; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 900, 900
    for i, (z, a) in enumerate(((-9, .3), (-24, 2.2), (-39, 4))):
        co.location = (15 * math.cos(a), 15 * math.sin(a), z); co.rotation_euler = (math.radians(86), 0, a + math.pi / 2); s.render.filepath = f"{OUT}/look_{i}.png"; bpy.ops.render.render(write_still=True)

{"assets": assets, "reef": reef, "look": look}[STEP]()
