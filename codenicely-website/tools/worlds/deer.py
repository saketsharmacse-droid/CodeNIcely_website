"""
The young stag who stands beside the trail on /non-tech-founders, modelled in
Blender 5.3 (headless) as a skeleton with skin over it.

    blender -b -P tools/worlds/deer.py -- <sources> <out> deer

Nose towards +x, feet at 0. What the vertex shader needs to move him is stored in
the two UV sets: how far down a leg and which leg; how far up the neck, and coat.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import bmesh
from mathutils import Vector

BONES = {
    "body": [(-.62, 0, 1.0, .1, .1), (-.5, 0, .985, .15, .165), (-.3, 0, .95, .16, .17), (-.05, 0, .925, .165, .185), (.2, 0, .93, .155, .205), (.38, 0, .985, .125, .185), (.5, 0, 1.12, .085, .135), (.6, 0, 1.28, .066, .1), (.68, 0, 1.43, .06, .075), (.755, 0, 1.54, .07, .075), (.85, 0, 1.52, .058, .064), (.96, 0, 1.455, .037, .04), (1.035, 0, 1.415, .03, .03)],
    "tail": [(-.64, 0, 1.02, .05, .05), (-.725, 0, .97, .03, .036), (-.755, 0, .9, .018, .018)],
}
for s, n in ((1, "l"), (-1, "r")):
    BONES["f" + n] = [(.27, .06 * s, .98, .06, .13), (.32, .085 * s, .8, .058, .1), (.335, .09 * s, .64, .038, .05), (.34, .09 * s, .47, .029, .034), (.335, .09 * s, .38, .021, .023), (.33, .09 * s, .15, .017, .019), (.345, .09 * s, .07, .02, .022), (.365, .09 * s, .0, .024, .03)]
    BONES["h" + n] = [(-.42, .07 * s, .98, .085, .17), (-.42, .1 * s, .8, .075, .15), (-.45, .1 * s, .64, .048, .085), (-.55, .1 * s, .5, .03, .038), (-.615, .1 * s, .43, .023, .028), (-.585, .1 * s, .2, .018, .02), (-.57, .1 * s, .08, .021, .022), (-.545, .1 * s, .0, .025, .031)]
    BONES["e" + n] = [(.735, .05 * s, 1.575, .02, .02), (.71, .11 * s, 1.63, .02, .038), (.685, .165 * s, 1.67, .013, .032), (.67, .2 * s, 1.695, .004, .007)]

def skin(name, pts):
    me = bpy.data.meshes.new(name); me.from_pydata([p[:3] for p in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.modifiers.new("skin", "SKIN").use_smooth_shade = True
    for v, p in zip(me.skin_vertices[0].data, pts): v.radius = p[3:5]
    me.skin_vertices[0].data[0].use_root = True
    s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = 1 if name[0] in "et" else 2
    return o

def antlers():
    b = bmesh.new()
    def tube(P, r0, r1, seg=6):
        P = [Vector(p) for p in P]; R = []; u = None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = (t.cross(Vector((1, 0, 0))) if u is None else u - t * u.dot(t)).normalized(); w = t.cross(u); r = r0 + (r1 - r0) * i / (len(P) - 1)
            R.append([b.verts.new(p + (u * math.cos(a) + w * math.sin(a)) * r) for a in [6.2832 * k / seg for k in range(seg)]])
        for p, q in zip(R, R[1:]):
            for k in range(seg): b.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
        b.faces.new(R[-1])
    for s in (1, -1):
        beam = [(.765, .03 * s, 1.575), (.735, .075 * s, 1.66), (.69, .15 * s, 1.75), (.665, .2 * s, 1.86), (.68, .21 * s, 1.97), (.72, .185 * s, 2.06)]
        tube(beam, .016, .004)
        tube([beam[1], (.8, .1 * s, 1.7), (.86, .11 * s, 1.77)], .01, .003); tube([beam[3], (.73, .235 * s, 1.9), (.79, .25 * s, 1.97)], .01, .003); tube([beam[4], (.64, .24 * s, 2.03), (.62, .25 * s, 2.09)], .008, .003)
    me = bpy.data.meshes.new("antlers"); b.to_mesh(me); b.free(); me.shade_smooth()
    o = bpy.data.objects.new("antlers", me); bpy.context.scene.collection.objects.link(o); return o

def deer():
    clear(); parts = [(k, skin(k, p)) for k, p in BONES.items()] + [("antlers", antlers())]
    # One skin over body, legs and tail; ears and antlers stay thin and separate.
    dg = bpy.context.evaluated_depsgraph_get(); flesh = []
    for k, o in [q for q in parts if q[0][0] not in "ea"]:
        q = bpy.data.objects.new("f_" + k, bpy.data.meshes.new_from_object(o.evaluated_get(dg))); bpy.context.scene.collection.objects.link(q); flesh.append(q)
    for k, o in [q for q in parts if q[0][0] not in "ea"]: bpy.data.objects.remove(o)
    b = join(flesh, "flesh"); m = b.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = .011; m = b.modifiers.new("s", "SMOOTH"); m.iterations = 7; m.factor = .5
    m = b.modifiers.new("d", "DECIMATE"); m.ratio = .16; parts = [("body", b)] + [q for q in parts if q[0][0] in "ea"]; dg = bpy.context.evaluated_depsgraph_get(); done = []
    for k, o in parts:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q = bpy.data.objects.new("d_" + k, me); bpy.context.scene.collection.objects.link(q); bpy.data.objects.remove(o)
        n = len(me.vertices); v = np.zeros(n * 3); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); x, y, z = v.T
        limb = k == "body"; leg = np.clip((.76 - z) / .76, 0, 1) if limb else np.zeros(n); which = np.where(x > 0, np.where(y > 0, .0, .5), np.where(y > 0, .75, .25))
        neck = smooth(.36, .78, x) * smooth(.95, 1.3, z) if k == "body" else np.ones(n) if k[0] in "ea" else np.zeros(n)
        # coat: 0 dark back and legs, 1 pale belly, throat, rump and tail
        pale = np.clip(smooth(-.84, -.77, -z) * smooth(-.09, -.04, -np.abs(y)) * (np.abs(x + .05) < .3) * limb + smooth(.585, .64, -x) * smooth(.78, .85, z) * limb, 0, 1); coat = np.full(n, .0) if k == "antlers" else .3 + .7 * pale
        li = np.zeros(len(me.loops), int); me.loops.foreach_get("vertex_index", li)
        while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
        for nm, a, b in (("UVMap", leg, which), ("two", neck, coat)): me.uv_layers.new(name=nm).data.foreach_set("uv", np.stack([a[li], b[li]], 1).astype("f").ravel())
        me.materials.clear(); me.materials.append(bpy.data.materials.get("coat") or bpy.data.materials.new("coat")); me.shade_smooth(); done.append(q)
    bpy.ops.object.select_all(action="DESELECT")
    for q in done: q.select_set(True)
    bpy.context.view_layer.objects.active = done[0]; bpy.ops.object.join(); o = done[0]; o.name = o.data.name = "deer"
    print("ASSET deer", tris(o)); export([o], "deer.glb")
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); c.lens = 50; co = bpy.data.objects.new("c", c); s.collection.objects.link(co); s.camera = co; co.location = (2.4, -4.2, 1.5); co.rotation_euler = (Vector((.1, 0, 1)) - co.location).to_track_quat("-Z", "Y").to_euler()
    l = bpy.data.lights.new("l", "SUN"); l.energy = 3; lo = bpy.data.objects.new("l", l); s.collection.objects.link(lo); lo.rotation_euler = (.7, .3, 0)
    s.render.engine = "BLENDER_WORKBENCH"; s.render.resolution_x = s.render.resolution_y = 700; s.render.filepath = f"{OUT}/deer.png"; bpy.ops.render.render(write_still=True)

deer()
