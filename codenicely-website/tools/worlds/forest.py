"""
Builds the forest world for /non-tech-founders in Blender 5.3 (headless).

    blender -b -P tools/worlds/forest.py -- <sources> <out> <step>

<sources>  folder holding the Poly Haven .blend files (CC0), one folder each
<out>      where the raw GLBs, the layout and the bakes are written
<step>     assets | props | plant | bake | cards | look  (plant writes forest.blend, which
           bake and look open)

The raw GLBs are then compressed by tools/worlds/pack.mjs. Nothing here runs in
the site; it is kept so that the assets can be rebuilt.

Blender: x right, y along the trail, z up. The site: x, z, -y.
"""
import bpy, sys, os, math, json, random
import numpy as np

SRC, OUT, STEP = sys.argv[sys.argv.index("--") + 1:][:3]
OUT = OUT.replace("\\", "/"); SRC = SRC.replace("\\", "/")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20)

# ---------------------------------------------------------------- the land
def _hash(i, j, s):
    n = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
    return n - np.floor(n)

def vnoise(x, y, s=0):
    i, j = np.floor(x), np.floor(y)
    u, v = x - i, y - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    a, b, c, d = _hash(i, j, s), _hash(i + 1, j, s), _hash(i, j + 1, s), _hash(i + 1, j + 1, s)
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v

def fbm(x, y, s=0, o=4):
    t, a, f = 0, .5, 1
    for k in range(o):
        t = t + a * (vnoise(x * f, y * f, s + k * 9) - .5); a *= .5; f *= 2.03
    return t

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def trail_x(y):
    y = np.asarray(y, float)
    k = 1 - smooth(84, 104, y)          # it straightens as it reaches the lookout
    return (5.6 * np.sin(y * .078) + 2.6 * np.sin(y * .031 + 1)) * k

def trail_d(x, y):
    """Distance from the middle of the trail."""
    s = (trail_x(np.asarray(y) + .5) - trail_x(np.asarray(y) - .5))
    return np.abs(x - trail_x(y)) / np.sqrt(1 + s * s)

EDGE = 104.0                            # the lookout: beyond it the land falls away
def height(x, y):
    d = trail_d(x, y)
    z = 1.5 * fbm(x / 17, y / 17, 3) + .34 * fbm(x / 3.1, y / 3.1, 5) * smooth(.7, 2.6, d)
    z = z * smooth(.2, 5, d) * .9 + .25 * fbm(x / 9, y / 9, 8)
    z = z + .5 * smooth(.9, 4.2, d) + .035 * np.maximum(d - 4, 0) + .02 * np.clip(y, 0, EDGE)
    lip = EDGE + 2.4 * fbm(x / 7, x / 5, 4) * 2 - .012 * x * x * .3
    f = np.maximum(y - lip, 0)
    return z - 1.1 * smooth(0, 2.2, f) - 25 * (1 - np.exp(-f / 15)) * smooth(0, 5, f) + 5 * fbm(x / 34, y / 34, 6) * smooth(10, 40, f)

# ---------------------------------------------------------------- helpers
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def bring(asset, names):
    f = f"{SRC}/{asset}/{asset}.blend"
    with bpy.data.libraries.load(f) as (s, d):
        d.objects = [n for n in s.objects if n in names]
    for o in d.objects:
        bpy.context.scene.collection.objects.link(o)
        o.parent = None; o.location = (0, 0, 0); o.hide_render = False; o.hide_viewport = False
        for m in list(o.modifiers): o.modifiers.remove(m)
    return [o for o in d.objects]

def only(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.hide_set(False); o.select_set(True); bpy.context.view_layer.objects.active = o

def uv_layer(o):
    """Geometry-nodes trees keep their UVs as a plain attribute. Make it a layer."""
    me = o.data
    a = me.attributes.get("UVMap")
    if a is None or a.name in me.uv_layers: return
    n = len(me.loops); v = np.zeros(n * 3, "f"); a.data.foreach_get("vector", v)
    me.attributes.remove(a)
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", v.reshape(-1, 3)[:, :2].ravel())

def islands(me):
    """A label for every vertex: which loose part it belongs to."""
    e = np.zeros(len(me.edges) * 2, int); me.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
    lab = np.arange(len(me.vertices))
    while True:
        m = np.minimum(lab[e[:, 0]], lab[e[:, 1]]); new = lab.copy()
        np.minimum.at(new, e[:, 0], m); np.minimum.at(new, e[:, 1], m)
        new = new[new]
        if (new == lab).all(): return lab
        lab = new

def decimate(o, ratio):
    only(o); m = o.modifiers.new("d", "DECIMATE"); m.ratio = ratio
    bpy.ops.object.modifier_apply(modifier="d")

def thin(o, keep, grow):
    """Fewer needle cards, each a little larger, so the crown keeps its mass."""
    me = o.data; lab = islands(me); ids, inv = np.unique(lab, return_inverse=True)
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    n = np.bincount(inv); c = np.stack([np.bincount(inv, co[:, k]) / n for k in range(3)], 1)
    k = rng.random(len(ids)) < keep
    co = c[inv] + (co - c[inv]) * grow
    me.vertices.foreach_set("co", co.ravel())
    import bmesh
    b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[b.verts[i] for i in np.nonzero(~k[inv])[0]], context="VERTS")
    b.to_mesh(me); b.free()

def boughs(o, keep):
    """Keep the longest branches and let the smallest go."""
    import bmesh
    me = o.data; lab = islands(me); ids, inv = np.unique(lab, return_inverse=True); v = verts(o)
    ext = np.zeros(len(ids))
    for k in range(3):
        a = np.full(len(ids), -1e9); np.maximum.at(a, inv, v[:, k]); b = np.full(len(ids), 1e9); np.minimum.at(b, inv, v[:, k]); ext += (a - b) ** 2
    gone = ext < np.quantile(ext, 1 - keep)
    b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[b.verts[i] for i in np.nonzero(gone[inv])[0]], context="VERTS")
    b.to_mesh(me); b.free()

def tris(o):
    o.data.calc_loop_triangles(); return len(o.data.loop_triangles)

def split(o):
    only(o); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="MATERIAL"); bpy.ops.object.mode_set(mode="OBJECT")
    return list(bpy.context.selected_objects)

def second_uv(o, mask, shade):
    """TEXCOORD_1 carries two shading values: x = plain bark, y = light inside the crown."""
    me = o.data
    l = me.uv_layers.get("shade") or me.uv_layers.new(name="shade")
    li = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", li)
    l.data.foreach_set("uv", np.stack([mask[li], shade[li]], 1).astype("f").ravel())

def join(parts, name):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
    o.name = o.data.name = name
    return o

def verts(o):
    c = np.zeros(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", c); return c.reshape(-1, 3)

# ---------------------------------------------------------------- assets
def tree(asset, src, name, trunk, bark, keep, grow, card=.6, limbs=1.):
    o = bring(asset, [src])[0]; uv_layer(o)
    c = verts(o); top = c[:, 2].max()
    out = []
    for p in split(o):
        m = p.data.materials[0].name if len(p.data.materials) == 1 else p.material_slots[p.data.polygons[0].material_index].name
        kind = "twig" if "twig" in m else "trunk" if "trunk" in m else "bark"
        if kind == "trunk": decimate(p, trunk)
        elif kind == "bark": boughs(p, limbs); decimate(p, bark)
        else:
            thin(p, keep, grow)
            if card < 1: decimate(p, card)
        v = verts(p); r = np.hypot(v[:, 0], v[:, 1]); z = v[:, 2]
        mask = np.zeros(len(v))
        if kind == "trunk":
            a = p.data.color_attributes.get("Col")
            if a is not None:
                n = len(a.data); q = np.zeros(n * 4, "f"); a.data.foreach_get("color", q); q = q.reshape(-1, 4)[:, 0]
                if a.domain == "POINT": mask = q
                else:
                    li = np.zeros(len(p.data.loops), int); p.data.loops.foreach_get("vertex_index", li); mask[li] = q
        for a in list(p.data.color_attributes): p.data.color_attributes.remove(a)
        # needles near the trunk and low in the crown sit in shade
        shade = np.clip(.35 + .65 * smooth(.2, 2.6, r), 0, 1) * (.7 + .3 * smooth(.3, 1, z / top)) if kind == "twig" else np.full(len(v), 1.)
        if kind == "trunk": shade = .45 + .55 * smooth(0, 1.2, z)
        second_uv(p, mask, shade)
        out.append((kind, p))
    t = {k: sum(tris(p) for q, p in out if q == k) for k in ("trunk", "bark", "twig")}
    o = join([p for _, p in out], name)
    print("ASSET", name, t, "total", tris(o), "top", round(float(top), 1))
    return o

def simple(asset, src, name, ratio, sink=0.):
    o = bring(asset, [src])[0]; uv_layer(o)
    only(o); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if ratio < 1: decimate(o, ratio)
    v = verts(o); lo, hi = v.min(0), v.max(0)
    v = v - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2] + sink * (hi[2] - lo[2])]
    o.data.vertices.foreach_set("co", v.ravel()); o.data.update()
    for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
    second_uv(o, np.zeros(len(v)), .55 + .45 * smooth(0, .5, v[:, 2]))
    o.name = o.data.name = name
    print("ASSET", name, tris(o), (hi - lo).round(2))
    return o

def export(objs, file):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.hide_set(False); o.select_set(True)
    # The site makes its own materials; it only needs to know which part is which.
    kept = [[s.material for s in o.material_slots] for o in objs]
    for o in objs:
        for s in o.material_slots:
            n = s.material.name if s.material else o.name
            k = next((k for k in ("trunk_a", "trunk_b", "trunk_c", "twig") if k in n), None) or ("bark" if "bark" in n or "branch" in n else n)
            m = bpy.data.materials.get("~" + k) or bpy.data.materials.new("~" + k)
            m.use_nodes = False; s.material = m
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{file}", export_format="GLB", use_selection=True,
        export_materials="EXPORT", export_tangents=False, export_animations=False, export_yup=True)
    for o, k in zip(objs, kept):
        for s, m in zip(o.material_slots, k): s.material = m

def assets():
    clear()
    T = [("a", .11, .30), ("b", .12, .30), ("c", .16, .34)]
    near = [tree("fir_tree_01", f"fir_tree_01_{k}_LOD2", f"near_{k}", tr, br, .62, 1.28, .5, .5) for k, tr, br in T]
    mid = [tree("fir_tree_01", f"fir_tree_01_{k}_LOD2", f"mid_{k}", tr * .3, br * .4, .3, 1.75, .35, .13) for k, tr, br in T]
    sap = [tree("fir_sapling_medium", f"fir_sapling_medium_{k}_LOD1", f"sapling_{k}", -1, .4, .6, 1.25, .6, .45) for k in "ab"]
    sap += [tree("fir_sapling_medium", f"fir_sapling_medium_{k}_LOD1", f"far_sapling_{k}", -1, .3, .28, 1.75, .45, .15) for k in "ab"]
    low = [simple("fern_02", f"fern_02_{k}", f"fern_{k}", r) for k, r in (("a", 1), ("b", .6), ("c", .6))]
    low += [simple("fern_02", f"fern_02_{k}", f"far_fern_{k}", r) for k, r in (("a", .4), ("b", .16), ("c", .16))]
    low += [simple("rock_moss_set_01", f"rock_moss_set_01_rock0{i}", f"rock_{i}", 2200 / n, .22) for i, n in ((1, 22000), (3, 10000), (4, 21000), (6, 18000))]
    low += [simple("dead_tree_trunk_02", "dead_tree_trunk_02_LOD3", "log", .3, .1), simple("tree_stump_01", "tree_stump_01", "stump", .05, .03)]
    export(near + mid + sap, "trees.glb"); export(low, "floor.glb")
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/assets.blend")

def post():
    """A hand-cut post with a rope groove, and the lantern that hangs from its hook."""
    import bmesh
    def mesh(name, mat, build):
        me = bpy.data.meshes.new(name); b = bmesh.new(); build(b); b.to_mesh(me); b.free()
        m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); me.materials.append(m); me.shade_smooth()
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        only(o); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.cylinder_project(direction="ALIGN_TO_OBJECT", scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT")
        me.uv_layers[0].name = "UVMap"
        return o
    def lathe(b, prof, seg=20, wob=0.):
        rings = []
        for r_, z in prof:
            rings.append([b.verts.new((r_ * (1 + wob * math.sin(a * 3 + z * 5) + wob * .6 * math.sin(a * 7 + 1)) * math.cos(a), r_ * (1 + wob * math.sin(a * 3 + z * 5) + wob * .6 * math.sin(a * 7 + 1)) * math.sin(a), z)) for a in [2 * math.pi * k / seg for k in range(seg)]])
        for p_, q in zip(rings, rings[1:]):
            for k in range(seg): b.faces.new((p_[k], p_[(k + 1) % seg], q[(k + 1) % seg], q[k]))
        b.faces.new(rings[-1]); b.faces.new(rings[0][::-1])
    def tube(b, pts, r_, seg=8):
        from mathutils import Vector
        P = [Vector(p_) for p_ in pts]; rings = []
        for i, p_ in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))).normalized(); v = t.cross(u)
            rings.append([b.verts.new(p_ + (u * math.cos(a) + v * math.sin(a)) * r_) for a in [2 * math.pi * k / seg for k in range(seg)]])
        for p_, q in zip(rings, rings[1:]):
            for k in range(seg): b.faces.new((p_[k], p_[(k + 1) % seg], q[(k + 1) % seg], q[k]))
        b.faces.new(rings[0][::-1]); b.faces.new(rings[-1])
    wood = mesh("post", "wood", lambda b: lathe(b, [(.062, 0), (.06, .3), (.058, .7), (.0575, .93), (.049, .95), (.049, .985), (.0575, 1.005), (.056, 1.3), (.053, 1.52), (.043, 1.555), (.02, 1.575)], 22, .035))
    def iron(b):
        # bracket and hook, on the trail side (-x)
        tube(b, [(-.03, 0, 1.44), (-.12, 0, 1.475), (-.22, 0, 1.48), (-.30, 0, 1.455), (-.315, 0, 1.42)], .0075)
        tube(b, [(-.04, 0, 1.30), (-.10, 0, 1.36), (-.17, 0, 1.43), (-.2, 0, 1.478)], .006)
        c = (-.315, 1.12)
        def at(prof, seg=16):
            n = len(b.verts); lathe(b, prof, seg); b.verts.ensure_lookup_table()
            for v in b.verts[n:]: v.co.x += c[0]
        at([(.062, 1.135), (.068, 1.14), (.068, 1.158), (.052, 1.166)])
        at([(.05, 1.318), (.074, 1.322), (.071, 1.33), (.045, 1.352), (.026, 1.37), (.026, 1.385), (.012, 1.392)])
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2; x, y = c[0] + .058 * math.cos(a), .058 * math.sin(a)
            tube(b, [(x, y, 1.15), (x, y, 1.325)], .0042, 6)
        tube(b, [(c[0] + .022 * math.sin(a), .022 * 0, 1.405 + .018 * math.cos(a)) for a in [2 * math.pi * k / 12 for k in range(13)]], .0035, 6)
    metal = mesh("lantern", "iron", iron)
    def glass(b):
        lathe(b, [(.03, 1.166), (.047, 1.18), (.052, 1.23), (.048, 1.29), (.036, 1.318)], 18)
        for v in b.verts: v.co.x -= .315
    g = mesh("glass", "glass", glass)
    for o in (wood, metal, g):
        v = verts(o); second_uv(o, np.zeros(len(v)), np.ones(len(v)))
    export([wood, metal, g], "post.glb")
    print("ASSET post", tris(wood), tris(metal), tris(g))

def maps():
    """The scans ship their normal maps as EXR: write them as 8-bit PNG for packing."""
    for a in ("rock_moss_set_01", "dead_tree_trunk_02", "tree_stump_01"):
        i = bpy.data.images.load(f"{SRC}/{a}/textures/{a}_nor_gl_1k.exr"); i.colorspace_settings.name = "Non-Color"
        w, h = i.size; p = np.zeros(w * h * 4, "f"); i.pixels.foreach_get(p)
        r = bpy.data.images.new(a, w, h, alpha=False); r.colorspace_settings.name = "Non-Color"; r.pixels.foreach_set(p)
        r.filepath_raw = f"{OUT}/{a}_nor.png"; r.file_format = "PNG"; r.save()

def props():
    clear(); post(); maps()

# ---------------------------------------------------------------- planting
def scatter(n, x0, x1, y0, y1, gap, ok, taken=None, tries=40):
    pts = list(taken or []); new = []
    cell = {}
    def put(p): cell.setdefault((int(p[0] // gap), int(p[1] // gap)), []).append(p)
    for p in pts: put(p)
    for _ in range(n * tries):
        if len(new) >= n: break
        p = (rng.uniform(x0, x1), rng.uniform(y0, y1))
        if not ok(*p): continue
        i, j = int(p[0] // gap), int(p[1] // gap)
        if any((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < gap * gap for a in (-1, 0, 1) for b in (-1, 0, 1) for q in cell.get((i + a, j + b), [])): continue
        put(p); new.append(p)
    return new

def layout():
    L = {}
    def add(k, x, y, s, dz=0., tilt=0.):
        L.setdefault(k, []).append([round(float(v), 3) for v in (x, y, float(height(x, y)) + dz, rng.uniform(0, 2 * math.pi), s, tilt)])
    open_ = lambda x, y: y > 92 and abs(x) < 9 + (y - 92) * .5
    trunks = []
    # First the trunks that pass close to the camera: they wipe the view between turns.
    for y in (7, 13.5, 21, 27.5, 35, 43, 50.5, 57, 65, 72, 79, 86):
        side = 1 if (int(y * 10) // 7) % 2 else -1
        x = float(trail_x(y)) + side * rng.uniform(2.0, 2.5)
        trunks.append((x, y)); add("near_" + "abc"[rng.integers(3)], x, y, rng.uniform(1.05, 1.35), -.2, rng.uniform(-.03, .03))
    stand = lambda x, y: vnoise(np.array(x / 7.), np.array(y / 7.), 51) + .5 * vnoise(np.array(x / 2.6), np.array(y / 2.6), 52) > .56
    ok = lambda x, y: trail_d(x, y) > 2.1 and not open_(x, y) and y < EDGE - 1.5 and stand(x, y)
    for x, y in scatter(760, -46, 46, -16, 103, 1.9, ok, trunks):
        d = float(trail_d(x, y)); k = "abc"[rng.integers(3)]
        lod = "near" if d < 6.5 else "mid" if d < 19 else "card"
        add(f"{lod}_{k}", x, y, .72 + .75 * rng.random() ** 1.6, -.2, rng.uniform(-.035, .035)); trunks.append((x, y))
    # Below the lookout: crowns standing in the valley.
    for x, y in scatter(620, -150, 150, 126, 262, 3.6, lambda x, y: abs(x) < 26 + (y - 100) * .85 and (y > 140 or abs(x) > 16)):
        add(("mid_" if y < 158 and abs(x) < 62 else "card_") + "aab"[rng.integers(3)], x, y, rng.uniform(.8, 1.25), -.3)
    for x, y in scatter(70, -16, 16, -2, 98, 1.5, lambda x, y: 3 < trail_d(x, y) < 13 and not open_(x, y), trunks):
        add("sapling_" + "ab"[rng.integers(2)], x, y, rng.uniform(.25, .8), -.04)
    patch = lambda x, y: vnoise(np.array(x / 4.4), np.array(y / 4.4), 31) + .3 * vnoise(np.array(x / 1.3), np.array(y / 1.3), 32) > .52
    for x, y in scatter(2100, -18, 18, -4, 103, .42, lambda x, y: 1.15 < trail_d(x, y) < 15 and patch(x, y) and y < EDGE - .5):
        d = float(trail_d(x, y)); add("fern_" + "abcb"[rng.integers(4)], x, y, rng.uniform(.7, 1.6) * (.75 if d < 2 else 1), -.02)
    for x, y in scatter(60, -15, 15, 0, 101, 1.4, lambda x, y: 1.9 < trail_d(x, y) < 12, trunks):
        add("rock_" + "1346"[rng.integers(4)], x, y, rng.uniform(.25, .75))
    for x, y, s in ((-4.6, EDGE - 2.4, .95), (5.2, EDGE - 1.8, 1.15), (8.4, EDGE - 3.6, .8), (-8.2, EDGE - 3.2, 1.2), (3.6, EDGE - .6, .6)):
        add("rock_" + "1346"[rng.integers(4)], x, y, s)
    for y, s in ((16, 1), (39, -1), (61, 1), (83, -1)):
        add("log", float(trail_x(y)) + s * 3.4, y, 1.15, -.05)
    for y, s in ((10, -1), (31, 1), (47, -1), (69, 1), (90, -1)):
        add("stump", float(trail_x(y)) + s * 2.6, y, rng.uniform(.8, 1.1))
    # The guide rope: a post every six metres on the right of the trail, and a
    # lantern on the ones where the page stops to say something.
    stops = (13, 25, 37, 49, 61, 73, 85, 97)
    for i in range(18):
        y = -5 + 6 * i; s = float(trail_x(y + .5) - trail_x(y - .5)); n = math.hypot(1, s)
        L.setdefault("post", []).append([round(float(v), 3) for v in (float(trail_x(y)) + 1.5 / n, y - 1.5 * s / n, float(height(float(trail_x(y)) + 1.5 / n, y - 1.5 * s / n)) - .12,
            -math.atan(s), 1 if y in stops else 0, rng.uniform(-.05, .05))])
    return L

GX, GY = (-54, 54), (-22, 128)
def land():
    nx, ny = 181, 251
    xs, ys = np.linspace(*GX, nx), np.linspace(*GY, ny)
    X, Y = np.meshgrid(xs, ys); Z = height(X, Y)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel()
    f = np.stack([i, i + 1, i + nx + 1, i + nx], 1)
    me = bpy.data.meshes.new("land"); me.from_pydata(v.tolist(), [], f.tolist()); me.shade_smooth()
    uv = me.uv_layers.new(name="UVMap"); li = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", li)
    q = np.stack([(v[li, 0] - GX[0]) / (GX[1] - GX[0]), (v[li, 1] - GY[0]) / (GY[1] - GY[0])], 1)
    uv.data.foreach_set("uv", q.astype("f").ravel())
    o = bpy.data.objects.new("land", me); bpy.context.scene.collection.objects.link(o)
    # the valley floor, coarse, under the mist
    xs, ys = np.linspace(-170, 170, 60), np.linspace(GY[1] - 1, 330, 40)
    X, Y = np.meshgrid(xs, ys); Z = height(X, Y); v = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i = np.arange(39 * 60).reshape(39, 60)[:, :-1].ravel()
    m2 = bpy.data.meshes.new("valley"); m2.from_pydata(v.tolist(), [], np.stack([i, i + 1, i + 61, i + 60], 1).tolist()); m2.shade_smooth()
    o2 = bpy.data.objects.new("valley", m2); bpy.context.scene.collection.objects.link(o2)
    return o, o2

def plant():
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/assets.blend")
    L = layout(); a, b = land(); export([a, b], "land.glb")
    ys = np.arange(-6, EDGE + 1, 1.0); xs = trail_x(ys)
    json.dump({"trail": [[round(float(x), 3), round(float(y), 2), round(float(height(x, y)), 3)] for x, y in zip(xs, ys)],
               "bounds": [*GX, *GY], "items": L}, open(f"{OUT}/layout.json", "w"), separators=(",", ":"))
    print("PLANT", {k: len(v) for k, v in L.items()})
    src = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
    for o in src.values():
        if o.name not in ("land", "valley"): o.hide_render = True; o.hide_set(True)
    C = bpy.data.collections.new("planted"); bpy.context.scene.collection.children.link(C)
    for k, items in L.items():
        me = src.get(k.replace("card_", "mid_"))
        if not me: continue
        for x, y, z, r, s, t in items:
            o = bpy.data.objects.new(k, me.data); o.location = (x, y, z); o.rotation_euler = (t, 0, r); o.scale = (s,) * 3
            C.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/forest.blend")

def gpu():
    s = bpy.context.scene; s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "HIP"; p.get_devices()
    for d in p.devices: d.use = d.type == "HIP"
    s.cycles.device = "GPU"
    return s

def bake():
    """How much sky each patch of ground sees, with everything planted (red), the
    trail (green) and moss (blue)."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/forest.blend"); s = gpu()
    o = bpy.data.objects["land"]; W, H = 1024, 1424
    img = bpy.data.images.new("ao", W, H, float_buffer=True)
    m = bpy.data.materials.new("land"); m.use_nodes = True
    n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img; m.node_tree.nodes.active = n
    o.data.materials.clear(); o.data.materials.append(m)
    w = bpy.data.worlds.new("w"); s.world = w; w.light_settings.distance = 5
    s.cycles.samples = 48; s.render.bake.margin = 4; s.render.bake.use_clear = True
    only(o); bpy.ops.object.bake(type="AO")
    a = np.zeros(W * H * 4, "f"); img.pixels.foreach_get(a); a = a.reshape(H, W, 4)[..., 0]
    for _ in range(2): a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    X, Y = np.meshgrid(np.linspace(*GX, W), np.linspace(*GY, H))
    d = trail_d(X, Y) + .9 * fbm(X / 1.3, Y / 1.3, 12)
    path = (1 - smooth(.45, 1.25, d)) * (1 - smooth(EDGE - 5, EDGE - 1, Y))
    moss = smooth(.46, .62, vnoise(X / 5, Y / 5, 21) + .35 * fbm(X / .9, Y / .9, 23)) * (1 - path)
    out = np.stack([a, path, moss, np.ones_like(a)], -1).astype("f")
    r = bpy.data.images.new("mask", W, H, alpha=False); r.colorspace_settings.name = "Non-Color"
    r.pixels.foreach_set(out.ravel()); r.filepath_raw = f"{OUT}/ground_mask.png"; r.file_format = "PNG"; r.save()
    print("BAKE", a.min(), a.max(), a.mean())

def cards():
    """Pictures of whole trees for the ones standing far off in the mist."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/assets.blend"); s = bpy.context.scene
    for o in bpy.data.objects: o.hide_render = True
    s.render.engine = "BLENDER_EEVEE"; s.eevee.taa_render_samples = 32; s.render.film_transparent = True
    s.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 1.
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co
    s.render.resolution_x, s.render.resolution_y = 512, 1024
    for k in "abc":
        f = bring("fir_tree_01", [f"fir_tree_01_{k}_LOD2"])[0]
        c.ortho_scale = 20; co.location = (0, -40, 9.9); co.rotation_euler = (math.pi / 2, 0, 0)
        s.render.filepath = f"{OUT}/card_{k}.png"; bpy.ops.render.render(write_still=True); f.hide_render = True

def look():
    """Path-traced frames from the trail: the reference the live scene is held to."""
    bpy.ops.wm.open_mainfile(filepath=f"{OUT}/forest.blend"); s = gpu()
    m = bpy.data.materials.new("ground"); m.use_nodes = True; nt = m.node_tree
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{SRC}/tex/forest_leaves_02_Diffuse.jpg")
    g = nt.nodes.new("ShaderNodeTexCoord"); p = nt.nodes.new("ShaderNodeMapping"); p.inputs["Scale"].default_value = (.45,) * 3
    nt.links.new(g.outputs["Object"], p.inputs[0]); nt.links.new(p.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], nt.nodes["Principled BSDF"].inputs[0])
    for n in ("land", "valley"): bpy.data.objects[n].data.materials.clear(); bpy.data.objects[n].data.materials.append(m)
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.86, .80, .68, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .9
    l = bpy.data.lights.new("sun", "SUN"); l.energy = 9; l.angle = .02; l.color = (1, .84, .62)
    lo = bpy.data.objects.new("sun", l); s.collection.objects.link(lo); lo.rotation_euler = (math.radians(-62), 0, math.radians(-18))
    s.view_layers[0].use_pass_mist = True; w.mist_settings.start = 2; w.mist_settings.depth = 60
    c = bpy.data.cameras.new("c"); c.lens = 24; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co
    s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 1280, 720
    s.view_settings.view_transform = "AgX"
    for i, y in enumerate((0, 44, 97)):
        x = float(trail_x(y)); z = float(height(x, y)) + 1.65; y2 = y + 9; x2 = float(trail_x(y2))
        co.location = (x, y, z); co.rotation_euler = (math.radians(88), 0, -math.atan2(x2 - x, 9))
        s.render.filepath = f"{OUT}/look_{i}.png"; bpy.ops.render.render(write_still=True)

{"assets": assets, "props": props, "plant": plant, "bake": bake, "cards": cards, "look": look}[STEP]()
