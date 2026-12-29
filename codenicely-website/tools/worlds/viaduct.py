"""A masonry viaduct and the way it is built, for the Clients page: a course of a pier, its cap, a wedge of an arch, the wall and deck
over one span, a parapet, lamps, the timber centring an arch is laid on, scaffolding, a derrick, a foundation; and pines for the valley.
x runs along the bridge, z = 0 is the road; a span is 14 m from pier to pier, an arch 5.5 m in radius springing at -7.2; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["brick", "stone", "road", "timber", "rope", "iron", "lantern", "pine", "bark", "rock", "earth", "canvas"]
R = random.Random(9)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def rod(k, p, q, r, m, seg=6): k.tube([p, q], r, m, seg)
SP, RA, ZS = 14, 5.5, -7.2
def masonry():
    A = []; k = Kit(); b(k, 0, 0, 0, 3.0, 3.6, 1.98, "brick", .05); [k.box((sx * 1.46, sy * 1.76, .99), (.34, .34, 1.98), "stone", (0, 0, 0), .04) for sx in (-1, 1) for sy in (-1, 1)]; A.append(k.done("course", 6, .5)); k = Kit()
    b(k, 0, 0, -.9, 3.3, 3.9, .3, "stone", .06); b(k, 0, 0, -.6, 3.66, 4.26, .34, "stone", .07); b(k, 0, 0, -.26, 3.3, 3.9, .26, "stone", .05); A.append(k.done("cap", 8, .5)); k = Kit(); N = 15; a = pi / N / 2 * .985
    P = [(math.cos(t) * r, math.sin(t) * r) for r, t in ((RA, -a), (RA + .86, -a), (RA + .86, a), (RA, a))]; Y = (-1.86, 1.86) # one wedge of the arch, at three o'clock from the middle of its circle
    k.grid([[(x, y, z) for x, z in P] for y in Y], [[(i * .7, y) for i in range(4)] for y in (0, 3.7)], "stone", True); [k.face([k.b.verts.new((x, y, z)) for x, z in (P if y < 0 else P[::-1])], [(x, z) for x, z in P], "stone") for y in Y]; A.append(k.done("wedge", 4, .4)); k = Kit()
    n = 24; ro = RA + .86; T = [pi - pi * i / n for i in range(n + 1)]; low = [(-7, ZS)] + [(math.cos(t) * ro, ZS + math.sin(t) * ro) for t in T] + [(7, ZS)]; top = -.42
    for s in (-1, 1): Q = [[(x, s * 1.78, z) for x, z in low], [(max(-7, min(7, x)), s * 1.78, top) for x, z in low]]; k.grid(Q if s < 0 else [r[::-1] for r in Q], [[(x, z) for x, z in low], [(x, top) for x, z in low]] if s < 0 else [[(x, z) for x, z in low][::-1], [(x, top) for x, z in low][::-1]], "brick")
    b(k, 0, 0, -.42, 14, 4.3, .16, "stone", .03); b(k, 0, 0, -.26, 14, 4.0, .24, "stone", 0); k.grid([[(x, y, .0) for x in (-7, 7)] for y in (-1.7, 1.7)], [[(x, y) for x in (0, 14)] for y in (0, 3.4)], "road"); [k.box((-6.3 + 1.4 * i, s * 1.98, -.55), (.42, .3, .26), "stone", (0, 0, 0), .03) for i in range(10) for s in (-1, 1)]
    A.append(k.done("wall", 10, 1.2)); k = Kit()
    for s in (-1, 1): b(k, 0, s * 1.86, 0, 14, .3, .82, "brick", .01); b(k, 0, s * 1.86, .82, 14, .44, .14, "stone", .04); [b(k, x, s * 1.86, 0, .6, .5, 1.06, "stone", .04) for x in (-7, 0)]
    A.append(k.done("parapet", 8, .4)); k = Kit(); k.lathe([(0, 0), (.16, 0), (.17, .05), (.07, .16), (.045, .3), (.038, 2.3), (.07, 2.34), (.03, 2.42), (0, 2.42)], "iron", (0, 0, 1.06), 12); k.lathe([(.05, 0), (.17, .42), (.15, .44), (0, .44)], "lantern", (0, 0, 3.46), 6); k.lathe([(.2, .43), (.17, .48), (.05, .62), (.02, .72), (0, .72)], "iron", (0, 0, 3.46), 6); A.append(k.done("lamp", 8, .4)); return A
def works():
    A = []; k = Kit(); r = RA - .14 # the timber centring: a fan of struts under a ring of boards, on two posts
    for y in (-1.3, 0, 1.3):
        P = [(math.cos(pi * i / 14) * (r - .1), y, ZS + math.sin(pi * i / 14) * (r - .1)) for i in range(15)]; [k.tube([p, q], .12, "timber", 6) for p, q in zip(P, P[1:])]; rod(k, (-r, y, ZS), (r, y, ZS), .14, "timber"); [rod(k, (x, y, ZS), P[i], .09, "timber", 5) for x, i in ((-2.6, 12), (-2.6, 9), (0, 9), (0, 7), (0, 5), (2.6, 5), (2.6, 2))]
    for i in range(29): t = pi * (i + .5) / 29; k.box((math.cos(t) * r, 0, ZS + math.sin(t) * r), (.1, 3.5, .5), "timber", (0, -t, 0), .01)
    for x in (-r + .2, r - .2): [rod(k, (x, y, ZS), (x * .93, y, ZS - 2.6), .13, "timber") for y in (-1.3, 1.3)]
    A.append(k.done("centring", 6, .8)); k = Kit(); w, d, h = 2.5, 2.8, 4.0 # one lift of scaffold round a pier
    for x in (-w, 0, w):
        for y in (-d, d): rod(k, (x + R.uniform(-.05, .05), y, -.3), (x + R.uniform(-.05, .05), y, h + .4), .065, "timber")
    for z in (.1, 2.1): [rod(k, (-w - .4, y, z), (w + .4, y, z + R.uniform(-.06, .06)), .05, "timber", 5) for y in (-d, d)]; [rod(k, (x, -d - .4, z), (x, d + .4, z + R.uniform(-.06, .06)), .05, "timber", 5) for x in (-w, w)]
    for y in (-d + .35, d - .35): [b(k, -1.9 + 1.28 * i, y, .16, 1.24, .62, .05, "timber", .008) for i in range(4)]
    [rod(k, (-w, s * d, .1), (0, s * d, 2.1), .04, "timber", 5) for s in (-1, 1)]; [rod(k, (s * .22 + 1.2, -d - .1, -1.6), (s * .22 + 1.0, -d + .1, 2.7), .035, "timber", 5) for s in (-1, 1)]; [rod(k, (.95 + .03 * i * 0, -d - .1 + .045 * i, -1.4 + .42 * i), (1.42, -d - .1 + .045 * i, -1.4 + .42 * i), .022, "timber", 4) for i in range(10)]; A.append(k.done("scaffold", 4, .5)); k = Kit()
    for s in (-1, 1): rod(k, (-2.2, s * 1.3, .05), (0, 0, 7.4), .12, "timber", 8); b(k, -1.0, s * .9, .02, 3.6, .24, .22, "timber", .01) # the derrick, its jib swinging about the mast
    rod(k, (0, 0, 0), (0, 0, 8.2), .16, "timber", 10); b(k, -2.1, 0, .2, .9, 1.7, .5, "timber", .02); k.lathe([(0, -.5), (.36, -.5), (.36, -.44), (.24, -.42), (.24, .42), (.36, .44), (.36, .5), (0, .5)], "iron", (-1.2, 0, .72), 18, (pi / 2, 0, 0)); k.lathe([(.44, .56), (.5, .56), (.5, .62), (.44, .62), (.44, .56)], "iron", (-1.2, 0, .72), 22, (pi / 2, 0, 0)); [b(k, -2.1 + R.uniform(-.2, .2), y, .7, .6, .46, .42, "stone", .04) for y in (-.5, .1, .6)]; A.append(k.done("derrick", 8, .6)); k = Kit()
    rod(k, (.1, 0, .5), (9.4, 0, 6.6), .11, "timber", 8); rod(k, (9.4, 0, 6.6), (0, 0, 8.1), .025, "rope", 5); rod(k, (5, 0, 3.72), (0, 0, 8.1), .018, "rope", 4); k.lathe([(0, -.07), (.17, -.07), (.13, 0), (.17, .07), (0, .07)], "iron", (9.4, 0, 6.6), 14, (pi / 2, 0, 0)); A.append(k.done("jib", 0)); k = Kit()
    k.box((0, 0, 0), (.92, 1.1, .72), "stone", (0, 0, 0), .05); [k.tube([(x, -.57, -.36), (x, -.57, .36), (0, 0, 1.3), (x, .57, .36), (x, .57, -.36)], .022, "rope", 5) for x in (-.24, .24)]; k.tube([(0, 0, 1.3), (0, 0, 1.55), (.09, 0, 1.62), (0, 0, 1.7)], .03, "iron", 6); A.append(k.done("load", 0)); k = Kit(); rod(k, (0, 0, 0), (0, 0, 1), .02, "rope", 5); A.append(k.done("line", 0)); k = Kit()
    b(k, 0, 0, -1.2, 5.6, 6.2, 1.2, "stone", .08); b(k, 0, 0, 0, 4.4, 5.0, .6, "stone", .07) # a footing in its cutting, the first stones by it, a stake with a lamp
    for i in range(9): a = R.random() * 6.28; q = R.uniform(3.6, 5.0); k.box((math.cos(a) * q, math.sin(a) * q, -.85 + R.uniform(0, .1)), (.92, .7, .6), "stone", (0, 0, R.random() * 3), .05)
    A.append(k.done("footing", 8, .8)); k = Kit(); [rod(k, (sx * 1.9, sy * 2.2, .3), (sx * 1.9, sy * 2.2, 3.0), .05, "timber", 6) for sx in (-1, 1) for sy in (-1, 1)]
    for z in (2.0, 2.9): [rod(k, (-1.9, s * 2.2, z), (1.9, s * 2.2, z), .012, "rope", 4) for s in (-1, 1)]; [rod(k, (s * 1.9, -2.2, z), (s * 1.9, 2.2, z), .012, "rope", 4) for s in (-1, 1)]
    k.lathe([(0, 0), (.13, 0), (.13, .3), (0, .3)], "lantern", (1.9, -2.2, 3.06), 8); k.lathe([(.16, .3), (.05, .42), (0, .42)], "iron", (1.9, -2.2, 3.06), 8); A.append(k.done("stakes", 0)); k = Kit()
    b(k, 0, 0, .55, 2.0, 1.15, .1, "timber", .01); [b(k, 0, s * .56, .65, 2.0, .05, .3, "timber", .005) for s in (-1, 1)]; [k.lathe([(.38, -.05), (.46, -.05), (.46, .05), (.38, .05), (.38, -.05)], "iron", (x, s * .68, .46), 20, (pi / 2, 0, 0)) for x in (-.55, .55) for s in (-1, 1)]; [k.tube([(x + math.cos(a) * .4, s * .68, .46 + math.sin(a) * .4), (x, s * .68, .46)], .025, "timber", 5) for x in (-.55, .55) for s in (-1, 1) for a in [i * pi / 4 for i in range(8)]]; [b(k, -.6 + .6 * i, R.uniform(-.1, .1), .65, .5, .8, .4, "stone", .04) for i in range(3)]; [rod(k, (1, s * .4, .6), (2.4, s * .4, .5), .035, "timber", 5) for s in (-1, 1)]; A.append(k.done("cart", 8, .4)); k = Kit()
    [b(k, 0, -.75 + .36 * i, .1 + .3 * j, 4.4, .3, .26, "timber", .01, (0, 0, R.uniform(-.02, .02))) for j in range(4) for i in range(5 - j)]; [b(k, x, 0, 0, .2, 2.0, .1, "timber", 0) for x in (-1.4, 1.4)]; A.append(k.done("beams", 6, .4)); return A
def pine(name, h, r, tiers, seed):
    rnd = random.Random(seed); k = Kit(); k.tube([(0, 0, -.3), (0, 0, h * .96)], lambda t: .2 * (1 - .92 * t), "bark", 7)
    for i in range(tiers):
        t = i / (tiers - 1); z = h * (.16 + .78 * t); q = r * (1 - t) ** .85 + .25; m = max(5, int(11 * (1 - t * .55)))
        for j in range(m):
            a = 2 * pi * (j + rnd.random() * .6) / m; l = q * rnd.uniform(.78, 1.12); w = .34 * l + .1; c, s = math.cos(a), math.sin(a); dz = -l * rnd.uniform(.28, .46)
            k.grid([[(c * l * u - s * w * v * (1 - .75 * u), s * l * u + c * w * v * (1 - .75 * u), z + dz * u + .12 * l * u * (1 - u) - abs(v) * w * .32) for v in (-1, 0, 1)] for u in (0, .4, .75, 1)], [[(v, u) for v in (0, .5, 1)] for u in (0, .4, .75, 1)], "pine")
    return k.done(name, 6, 1.4)
def rock():
    k = Kit(); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); o = bpy.context.object; me = o.data
    for v in me.vertices: q = v.co; f = .8 + .25 * math.sin(q.x * 3 + 1) * math.cos(q.y * 2.7) + R.uniform(-.09, .09); v.co = (q.x * f * 1.3, q.y * f, max(-.4, q.z * f * .8))
    mp = {v.index: k.b.verts.new(v.co) for v in me.vertices}; [k.face([mp[i] for i in p.vertices], [(me.vertices[i].co.x, me.vertices[i].co.z) for i in p.vertices], "rock") for p in me.polygons]; return [k.done("rock", 6, .8)]
clear(); A = [*masonry(), *works(), pine("pine_a", 13, 2.7, 13, 1), pine("pine_b", 9, 2.2, 10, 2), pine("pine_far", 11, 2.6, 5, 3), *rock()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "viaduct.glb")
