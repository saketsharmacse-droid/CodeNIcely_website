"""What stands up out of the drawing on the Manifesto page: one stone building in parts (steps, columns, an arch in two halves,
a tower's blocks, a domed room), the tools that set it out, and the small buildings of the plain. Fronts look along -y; z = 0 is
each part's own foot; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["lime", "smooth", "floor", "timber", "iron", "brass", "lamp", "page", "leaf", "bark", "city", "roof", "oak", "rubble", "line"]
b = slab
def wedge(k, c, y0, y1, r0, r1, a0, a1, m, g=.012):
    """One stone of an arch about c = (x, z), between two angles and two radii."""
    k.b.faces.ensure_lookup_table(); first = len(k.b.faces); mid = Vector((c[0] + math.cos((a0 + a1) / 2) * (r0 + r1) / 2, (y0 + y1) / 2, c[1] + math.sin((a0 + a1) / 2) * (r0 + r1) / 2)); P = [[(c[0] + math.cos(a) * r, y, c[1] + math.sin(a) * r) for a, r in ((a0 + g / r0, r0), (a1 - g / r0, r0), (a1 - g / r1, r1), (a0 + g / r1, r1))] for y in (y0, y1)]
    k.grid([P[0], P[1]], [[(t, y) for t in (0, r0 * (a1 - a0), r0 * (a1 - a0) + r1 - r0, 2 * r1 * (a1 - a0) + r1 - r0)] for y in (y0, y1)], m, True)
    for q, p in ((1, P[0]), (-1, P[1])): k.face([k.b.verts.new(v) for v in p[::q]], [(v[0], v[2]) for v in p[::q]], m)
    for f in list(k.b.faces)[first:]:
        f.normal_update()
        if f.normal.dot(f.calc_center_median() - mid) < 0: f.normal_flip()
def built():
    A = []; k = Kit(); b(k, 0, 0, 0, 1.5, 1.5, .3, "smooth", .02); k.lathe([(.74, .3), (.78, .38), (.74, .47), (.64, .5), (.62, .56), (.66, .63), (.62, .7), (.56, .74)], "smooth", seg=40) # a column, 9 m
    P = []; U = []
    for i in range(11): t = i / 10; z = .74 + 7.3 * t; r = .55 - .10 * t ** 1.6; P.append([((r - .05 * abs(math.sin(j * pi / 3)) ** .7 * (1 if 0 < i < 10 else 0)) * math.cos(2 * pi * j / 60), (r - .05 * abs(math.sin(j * pi / 3)) ** .7 * (1 if 0 < i < 10 else 0)) * math.sin(2 * pi * j / 60), z)[:3] for j in range(60)]); U.append([(j / 60 * 3.2, z) for j in range(60)])
    k.grid(P, U, "smooth", True); k.lathe([(.45, 8.04), (.52, 8.08), (.52, 8.16), (.46, 8.2), (.46, 8.36), (.72, 8.62), (.74, 8.68)], "smooth", seg=40); b(k, 0, 0, 8.68, 1.56, 1.56, .32, "smooth", .02); A.append(k.done("column", 12, .5)); k = Kit() # what they carry, 4 m of it along y
    b(k, 0, 0, 0, 1.2, 4, .5, "smooth", .012); b(k, 0, 0, .5, 1.3, 4, .12, "smooth", .01); b(k, 0, 0, .62, 1.14, 4, .62, "smooth", .01); [k.box((s * .66, -1.8 + .4 * i, 1.32), (.2, .2, .18), "smooth", (0, 0, 0), .01) for s in (-1, 1) for i in range(10)]; b(k, 0, 0, 1.24, 1.2, 4, .2, "smooth", 0); b(k, 0, 0, 1.44, 1.9, 4, .16, "smooth", .02); b(k, 0, 0, 1.6, 2.1, 4, .14, "smooth", .03); A.append(k.done("beam", 10, .5)); k = Kit() # half an arch, turning on its own foot
    b(k, 0, 0, 0, 2.7, 3, .5, "lime", .03); [b(k, 0, 0, .5 + .75 * i, 2.2, 2.6, .74, "lime", .03) for i in range(6)]; b(k, 0, 0, 5, 2.6, 2.9, .4, "smooth", .03); n = 8
    for i in range(n): a = pi - (pi / 2 - .075) * i / n; wedge(k, (8, 5.4), -1.3, 1.3, 7, 8.8, a - (pi / 2 - .075) / n, a, "lime")
    A.append(k.done("halfarch", 8, .6)); k = Kit(); wedge(k, (0, 0), -1.42, 1.42, 6.85, 9.2, pi / 2 - .073, pi / 2 + .073, "smooth"); A.append(k.done("keystone", 0)); k = Kit() # the steps, their top edge at y = 0
    for i in range(15): b(k, 0, -.21 - .42 * i, 0, 14, .44, 3 - .2 * i, "smooth", .015)
    for s in (-1, 1): b(k, s * 7.6, -3.3, 0, 1.2, 6.8, 1.5, "lime", .03); b(k, s * 7.6, -6.1, 1.5, 1.4, 1.5, .5, "smooth", .03); b(k, s * 7.6, -.9, 1.5, 1.2, 2.0, 1.5, "lime", .03); b(k, s * 7.6, -.9, 3, 1.4, 2.2, .25, "smooth", .03)
    A.append(k.done("steps", 10, .6)); k = Kit(); b(k, 0, 0, 0, 1.73, .82, .72, "lime", .035); A.append(k.done("block", 0)); k = Kit() # the head of the tower
    b(k, 0, 0, 0, 8.0, 8.0, .35, "smooth", .04); b(k, 0, 0, .35, 7.4, 7.4, .3, "smooth", .03)
    for x in (-1, 1):
        for y in (-1, 1): b(k, x * 2.8, y * 2.8, .65, 1.3, 1.3, 4.4, "lime", .03)
    for q in range(4):
        r = q * pi / 2; c, s_ = math.cos(r), math.sin(r)
        for i in range(9): a = pi * i / 9; w = Kit(); wedge(w, (0, 3.0), -3.4, -2.3, 2.1, 2.75, a, a + pi / 9, "lime"); w.b.verts.ensure_lookup_table(); mp = {v: k.b.verts.new((v.co.x * c - v.co.y * s_, v.co.x * s_ + v.co.y * c, v.co.z + .65)) for v in w.b.verts}; [k.face([mp[v] for v in f.verts], [l[w.uv].uv[:] for l in f.loops], "lime") for f in w.b.faces]
    b(k, 0, 0, 5.9, 7.0, 7.0, .5, "lime", .03); b(k, 0, 0, 6.4, 7.8, 7.8, .35, "smooth", .04); k.lathe([(5.0, 6.75), (.2, 10.2), (.0, 10.3)], "roof", seg=4, rot=(0, 0, pi / 4)); k.lathe([(0, 10.1), (.16, 10.2), (.24, 10.5), (.1, 10.8), (.03, 11.6), (0, 11.7)], "brass", seg=14); k.lathe([(.95, 3.0), (.8, 3.3), (.62, 4.0), (.5, 4.4), (.2, 4.6), (0, 4.62)], "brass", seg=26); rod(k, (0, 0, 4.6), (0, 0, 5.9), .08, "iron", 6); A.append(k.done("belfry", 8, 1)); k = Kit() # the round room: wall, coffered dome, an eye open to the sky
    RI, RO, H = 11, 12.3, 9; D = .235; N = 72; aa = [-pi / 2 + D + (2 * pi - 2 * D) * i / N for i in range(N + 1)]
    for r, o in ((RI, -1), (RO, 1)):
        g = [[(math.cos(a) * r, math.sin(a) * r, z) for a in aa[::1 if o < 0 else -1]] for z in (0, 1.1, 6.6, H)]; k.grid(g[::-1] if False else [q[::-1] for q in g], [[(a * r, z) for a in aa[::1 if o < 0 else -1]][::-1] for z in (0, 1.1, 6.6, H)], "lime")
        top = [[(math.cos(-pi / 2 - D + 2 * D * i / 6) * r, math.sin(-pi / 2 - D + 2 * D * i / 6) * r, z) for i in range(7)][::-o] for z in (6.6, H)]; k.grid(top if o > 0 else top, [[(i * .4, z) for i in range(7)] for z in (6.6, H)], "lime")
    for s in (-1, 1): a = -pi / 2 + s * D; k.box((math.cos(a) * 11.65, math.sin(a) * 11.65, 3.3), (.5, 1.7, 6.6), "smooth", (0, 0, a + pi / 2), .03)
    k.box((0, -11.6, 6.75), (6.6, 1.9, .5), "smooth", (0, 0, 0), .03); k.lathe([(RI + .3, 9.16), (RI - .6, 9.12), (RI - .6, 8.85), (RI - .35, 8.7), (RI - .35, 8.5), (RI + .02, 8.4)], "smooth", seg=96); k.lathe([(RO + .5, 8.7), (RO + .7, 9.0), (RO + .7, 9.2), (RO, 9.25)], "smooth", seg=96); k.lathe([(RO, 9.2), (RO, 10.4), (RO - .8, 10.4), (RO - .8, 11.6), (RO - 1.7, 11.6), (RO - 1.7, 12.8), (RO - 2.7, 12.8)] + [((RO - 2.7) * math.cos(t), 12.8 + 6.6 * math.sin(t)) for t in [i / 12 * 1.33 for i in range(1, 13)]], "roof", seg=72)
    CR, CC, SUB = 5, 24, 6; P = []; U = []
    for i in range(CR * SUB + 1):
        v = i / SUB; th = v / CR * 1.36; row = []; u = []
        for j in range(CC * SUB):
            c = j / SUB; fv, fu = v % 1, c % 1; e = min(fv, 1 - fv, fu, 1 - fu); d = (.32 if e > .3 else .18 if e > .13 else 0) * (1 - v / CR * .3); r = RI + d; a = 2 * pi * j / (CC * SUB)
            row.append((r * math.cos(th) * math.cos(a), r * math.cos(th) * math.sin(a), 9.1 + r * math.sin(th) * .96)); u.append((a * RI, th * RI))
        P.append(row); U.append(u)
    first = len(k.b.faces); k.grid(P, U, "smooth", True)
    for f in list(k.b.faces)[first:]:
        f.normal_update()
        if f.normal.dot(f.calc_center_median() - Vector((0, 0, 9))) > 0: f.normal_flip()
    k.lathe([(2.55, 19.3), (2.28, 19.5), (2.28, 19.9), (2.7, 19.95)], "brass", seg=48)
    for i in range(12):
        a = -pi / 2 + (i + .5) / 12 * 2 * pi; at = (math.cos(a) * (RI - .25), math.sin(a) * (RI - .25)); k.lathe([(.52, 0), (.52, .3), (.42, .36), (.38, 1), (.34, 7.6), (.46, 7.9), (.52, 8.0), (.52, 8.4)], "smooth", (*at, 0), 20)
    A.append(k.done("hall", 8, 1.6)); return A
def small():
    A = []; k = Kit(); [rod(k, (x, y, 0), (x, y, 6.9), .035, "iron", 7) for x in (-1.5, 1.5) for y in (-.6, .6)] # scaffold, one bay
    for z in (2, 4, 6): [k.box((0, -.45 + .3 * i, z), (3.3, .27, .05), "timber", (0, 0, (i - 1.5) * .004), .006) for i in range(4)]; [rod(k, (-1.6, y, z - .06), (1.6, y, z - .06), .028, "iron", 6) for y in (-.6, .6)]; rod(k, (-1.6, .6, z + .95), (1.6, .6, z + .95), .025, "iron", 6)
    rod(k, (-1.5, .62, 0), (1.5, .62, 4), .022, "iron", 6); rod(k, (1.5, .62, 2), (-1.5, .62, 6), .022, "iron", 6); [rod(k, (-1.1 + x, -.75, 0), (-1.1 + x, -.35, 4.7), .025, "timber", 6) for x in (0, .4)]; [rod(k, (-1.1, -.73 + i * .024, .3 + i * .29), (-.7, -.73 + i * .024, .3 + i * .29), .016, "timber", 5) for i in range(15)]; A.append(k.done("scaffold", 4, .3)); k = Kit() # the level that set it all out
    for i in range(3): a = i * 2.094 + .5; p = (math.cos(a) * .55, math.sin(a) * .55, 0); q = (math.cos(a) * .07, math.sin(a) * .07, 1.32); rod(k, p, q, .02, "oak", 7); k.lathe([(0, 0), (.022, .1), (.026, .2), (.0, .2)], "brass", (p[0], p[1], -.02), 8)
    k.lathe([(0, 1.3), (.09, 1.3), (.09, 1.35), (.05, 1.37), (.05, 1.42), (.08, 1.43), (.08, 1.46), (0, 1.46)], "brass", seg=20); [b(k, s * .075, 0, 1.46, .025, .07, .2, "iron", .006) for s in (-1, 1)]; k.lathe([(0, -.17), (.032, -.17), (.032, .1), (.044, .11), (.044, .16), (.03, .165), (0, .15)], "brass", (0, 0, 1.6), 18, (pi / 2, 0, 0)); k.lathe([(.055, -.06), (.055, .06), (0, .06)], "iron", (0, 0, 1.6), 14, (0, pi / 2, 0)); A.append(k.done("level", 8, .2)); k = Kit() # a peg with its line
    k.lathe([(0, -.1), (.03, 0), (.03, .62), (.035, .64), (0, .66)], "oak", seg=8); k.lathe([(.036, .5), (.04, .52), (.036, .56)], "line", seg=8); A.append(k.done("peg", 0)); k = Kit() # a bob
    k.lathe([(0, 0), (.06, .12), (.17, .5), (.19, .62), (.12, .74), (.05, .78), (.05, .86), (0, .88)], "brass", seg=30); A.append(k.done("bob", 0)); k = Kit() # below the ground: what each column stands on
    [b(k, 0, 0, -1.02 * (i + 1), 2.5 + .22 * i, 2.5 + .22 * i, 1.0, "rubble", .07) for i in range(8)]; A.append(k.done("footing", 6, .5)); k = Kit() # a desk, with the page on it
    b(k, 0, 0, .74, 2.0, .95, .05, "oak", .012); [b(k, x, y, 0, .08, .08, .74, "oak", .01) for x in (-.88, .88) for y in (-.38, .38)]; b(k, 0, -.38, .6, 1.7, .03, .14, "oak", .005); b(k, 0, .38, .6, 1.7, .03, .14, "oak", .005); k.sheet((-.1, -.06, .792), (.62, .44), "page", .08, n=(8, 6)); k.lathe([(0, .79), (.045, .79), (.045, .85), (.02, .87), (.02, .88), (0, .88)], "iron", (.42, .16, 0), 16); rod(k, (.43, .16, .86), (.55, .22, 1.07), .004, "brass", 6); k.lathe([(0, .79), (.09, .79), (.09, .805), (.015, .82), (.015, 1.12), (.0, 1.12)], "brass", (-.72, .22, 0), 20); k.lathe([(.15, 1.08), (.07, 1.24), (.0, 1.25)], "brass", (-.72, .22, 0), 22); k.lathe([(0, 1.08), (.04, 1.1), (.045, 1.14), (0, 1.18)], "lamp", (-.72, .22, 0), 12); chair(k, 0, .95, 0); A.append(k.done("desk", 10, .3))
    for n_, w, d, h, r in (("home_a", 7, 6, 4, 2.2), ("home_b", 6, 6, 10, 0), ("home_c", 10, 6, 5.5, 1.6)): # the small buildings of the plain
        k = Kit(); b(k, 0, 0, 0, w, d, h, "city", 0)
        if r: gable(k, 0, 0, h, w, d, r, wall="city", over=.3)
        else: b(k, 0, 0, h, w + .5, d + .5, .4, "roof", 0); b(k, 0, 0, h + .4, w - 2, d - 2, 1.4, "city", 0)
        if n_ == "home_c": b(k, 3.2, 0, h, 2.6, 2.6, 5, "city", 0); k.lathe([(2.0, h + 5), (0, h + 7.4)], "roof", (3.2, 0, 0), 4, (0, 0, pi / 4))
        A.append(k.done(n_, 0))
    k = Kit(); R = random.Random(4); rod(k, (0, 0, -.2), (0, 0, 2), .14, "bark", 7); leafball(k, (0, 0, 4.4), 1.05, 620, .42, "leaf", R, 3.6); A.append(k.done("cypress", 0)); A += [lamppost(h=3.6)]; return A
clear(); A = built() + small()
if STEP == "kit": export(A, "blueprint.glb")
