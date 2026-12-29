"""What the world build scripts share: arguments, noise, mesh helpers, export."""
import bpy, sys, os, math, json, random
import numpy as np

SRC, OUT, STEP = sys.argv[sys.argv.index("--") + 1:][:3]
OUT = OUT.replace("\\", "/"); SRC = SRC.replace("\\", "/")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20)

# ---------------------------------------------------------------- noise
def hash2(i, j, s):
    n = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
    return n - np.floor(n)

def vnoise(x, y, s=0):
    i, j = np.floor(x), np.floor(y)
    u, v = x - i, y - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    a, b, c, d = hash2(i, j, s), hash2(i + 1, j, s), hash2(i, j + 1, s), hash2(i + 1, j + 1, s)
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v

def fbm(x, y, s=0, o=4):
    t, a, f = 0, .5, 1
    for k in range(o):
        t = t + a * (vnoise(x * f, y * f, s + k * 9) - .5); a *= .5; f *= 2.03
    return t

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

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

def gpu():
    s = bpy.context.scene; s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "HIP"; p.get_devices()
    for d in p.devices: d.use = d.type == "HIP"
    s.cycles.device = "GPU"
    return s

