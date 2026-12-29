"""What stands on the cliff on the Founder Circle page: a round open pavilion (one twelfth of its roof, rail and posts), eight
kinds of seat, a fire bowl and a trunk. Seats face -y; z = 0 is the deck or each part's own foot; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["oak", "beam", "shingle", "deck", "iron", "brass", "cloth", "canvas", "paint", "bark", "rings", "stone", "bulb", "flame", "coal", "paper", "book", "pine", "rock", "dark"]
b = slab
def soft(k, x, y, z, w, d, h, m, r=.05, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, r, 4)
def arc(r, z, n=7, a0=-pi / 12, a1=pi / 12): return [(math.sin(a0 + (a1 - a0) * i / (n - 1)) * r, math.cos(a0 + (a1 - a0) * i / (n - 1)) * r, z) for i in range(n)]
def band(k, r0, r1, z0, z1, m, n=7):
    """A curved beam over one twelfth: between two radii and two heights."""
    a = [-pi / 12 + pi / 6 * i / (n - 1) for i in range(n)]; P = lambda r, z: [(math.sin(t) * r, math.cos(t) * r, z) for t in a]
    for A_, B_, w in ((P(r1, z0), P(r1, z1), 1), (P(r0, z1), P(r0, z0), 1), (P(r1, z1), P(r0, z1), 0), (P(r0, z0), P(r1, z0), 0)): k.grid([A_[::-1], B_[::-1]], [[(r1 * t, h) for t in a[::-1]] for h in (0, abs(z1 - z0) if w else r1 - r0)], m)
def built():
    A = []; k = Kit() # the deck, one round of it, and what carries it
    k.lathe([(7.2, -.62), (7.9, -.62), (7.9, -.03), (7.87, 0), (0, 0)], "deck", seg=120); A.append(k.done("deck", 0)); k = Kit()
    b(k, 0, 6.9, 0, .34, .34, .05, "iron", .008); b(k, 0, 6.9, .05, .2, .2, 3.32, "beam", .02); [rod(k, (0, 6.9, 2.5), (x, y, 3.32), .055, "beam", 6) for x, y in ((0, 6.0), (0, 7.75), (.85, 6.85), (-.85, 6.85))]; rod(k, (0, 7.4, -.6), (0, 4.6, -5.5), .14, "beam", 8); rod(k, (0, 7.4, -.6), (0, 7.4, -7.5), .13, "beam", 8); A.append(k.done("post", 8, .5)); k = Kit() # a twelfth of the roof, an eye left open in the middle
    band(k, 6.76, 7.04, 3.36, 3.6, "beam"); band(k, 4.18, 4.42, 4.2, 4.5, "beam"); band(k, 8.42, 8.5, 3.02, 3.26, "beam")
    for i in range(3):
        a = -pi / 12 + pi / 6 * (i + .5) / 3; c, s = math.sin(a), math.cos(a); k.box((c * 6.3, s * 6.3, 3.79), (.09, 4.42, .2), "beam", (-.297, 0, -a), .01)
    N = 11
    for j in range(N):
        t0, t1 = j / N, (j + 1) / N; r0, r1 = 8.62 - 4.5 * t0, 8.62 - 4.5 * t1 - .1; z0, z1 = 3.24 + 1.36 * t0, 3.24 + 1.36 * t1; L = lambda r, z, o=0: arc(r, z + o, 7)[::-1]
        k.grid([L(r0, z0, .035), L(r1, z1, .035)], [[(p[0], t0 * 4.7 + h) for p in L(r0, 0)] for h in (0, .46)], "shingle"); k.grid([L(r0, z0, -.01), L(r0, z0, .035)], [[(p[0], h) for p in L(r0, 0)] for h in (0, .045)], "shingle")
    k.grid([arc(8.6, 3.2, 7), arc(4.2, 4.54, 7)], [[(p[0] * 2, h) for p in arc(1, 0)] for h in (0, 4.6)], "beam"); A.append(k.done("roof", 10, .8)); k = Kit()
    [k.tube(arc(7.62, z, 7), r, m, 6) for z, r, m in ((1.02, .035, "oak"), (.72, .008, "iron"), (.46, .008, "iron"), (.2, .008, "iron"))]; [rod(k, (*arc(7.62, 0)[i][:2], 0), (*arc(7.62, 0)[i][:2], 1.02), .02, "iron", 6) for i in (0, 3)]; A.append(k.done("rail", 0))
    # ---- eight seats ----
    k = Kit(); k.box((0, 0, .45), (.44, .43, .035), "oak", (0, 0, 0), .012, 2)
    for x in (-.185, .185): k.box((x, -.17, .22), (.036, .036, .44), "oak", (0, 0, 0), .006); k.box((x, .2, .45), (.036, .036, .9), "oak", (-.06, 0, 0), .006); k.box((x, .02, .2), (.02, .36, .03), "oak", (0, 0, 0), .004)
    [k.box((0, .2 + .06 * (h - .45), h), (.36, .018, .075), "oak", (-.06, 0, 0), .006) for h in (.6, .72, .84)]; A.append(k.done("seat0", 10, .4)); k = Kit() # one to sink into
    [rod(k, (x * .8, y * .8, .2), (x, y, 0), .018, "oak", 8) for x in (-.34, .34) for y in (-.32, .32)]; soft(k, 0, 0, .18, .84, .8, .16, "cloth"); soft(k, 0, -.05, .33, .58, .66, .16, "cloth"); [soft(k, x, 0, .2, .15, .8, .42, "cloth") for x in (-.36, .36)]; soft(k, 0, .33, .22, .84, .17, .68, "cloth"); A.append(k.done("seat1", 10, .5)); k = Kit() # a stool
    k.lathe([(0, .60), (.16, .60), (.185, .615), (.185, .635), (.165, .65), (0, .645)], "oak", seg=36); [rod(k, (math.cos(a) * .1, math.sin(a) * .1, .6), (math.cos(a) * .21, math.sin(a) * .21, 0), .016, "oak", 8) for a in (.5, 2.6, 4.7)]; k.lathe([(.165, .2), (.178, .2), (.178, .22), (.165, .22), (.165, .2)], "iron", seg=30); A.append(k.done("seat2", 8, .4)); k = Kit() # a deck chair
    for x in (-.29, .29): rod(k, (x, -.62, .34), (x, .52, .0), .02, "oak", 6); rod(k, (x * .93, -.36, .0), (x * .93, .58, .98), .02, "oak", 6); rod(k, (x * 1.06, .05, .42), (x * 1.06, .5, .02), .014, "oak", 6)
    [rod(k, (-.3, y, z), (.3, y, z), .017, "oak", 6) for y, z in ((-.62, .34), (.58, .98), (.52, .02))]; C = [(-.62, .345), (-.42, .235), (-.2, .185), (.02, .23), (.22, .42), (.42, .72), (.58, .985)]; [k.grid([[(x, y + o, z + .012 - o) for x in ((-.255, 0, .255) if o == 0 else (.255, 0, -.255))] for y, z in C], [[(x, i * .23) for x in (0, .255, .51)] for i in range(7)], "canvas") for o in (0, .006)]; A.append(k.done("seat3", 8, .4)); k = Kit() # a rocking chair
    for x in (-.25, .25):
        k.tube([(x, -.52, .13), (x, -.3, .045), (x, 0, .02), (x, .3, .05), (x, .6, .15)], .02, "beam", 7); rod(k, (x, -.2, .04), (x, -.21, .64), .018, "beam", 8); rod(k, (x, .2, .04), (x, .24, .42), .018, "beam", 8); k.tube([(x, .22, .42), (x, .29, .8), (x, .36, 1.12)], .018, "beam", 8); k.box((x, .02, .65), (.06, .52, .025), "beam", (.03, 0, 0), .01)
    k.box((0, 0, .42), (.54, .48, .035), "beam", (-.06, 0, 0), .014, 2); k.box((0, .36, 1.1), (.52, .025, .1), "beam", (-.2, 0, 0), .01); [k.tube([(x, .235, .43), (x, .29, .78), (x, .355, 1.06)], .009, "beam", 6) for x in (-.17, -.1, -.034, .034, .1, .17)]; soft(k, 0, -.01, .435, .44, .4, .05, "cloth"); A.append(k.done("seat4", 10, .4)); k = Kit() # a folding chair of cloth
    for y in (-.2, .2): rod(k, (-.27, y, .02), (.27, y, .46), .014, "oak", 6); rod(k, (.27, y, .02), (-.27, y, .46), .014, "oak", 6)
    for x in (-.28, .28): k.box((x, 0, .018), (.035, .5, .03), "oak", (0, 0, 0), .006); k.box((x, 0, .47), (.03, .48, .03), "oak", (0, 0, 0), .006); k.box((x, .2, .68), (.028, .03, .44), "oak", (0, 0, 0), .005); k.box((x, -.2, .57), (.028, .03, .2), "oak", (0, 0, 0), .005); k.box((x, -.01, .68), (.055, .5, .022), "oak", (0, 0, 0), .008)
    k.grid([[(x * .28, y, .48 - .045 * (1 - x * x)) for x in (-1, -.5, 0, .5, 1)] for y in (-.21, .21)], [[(x * .28, y) for x in (-1, -.5, 0, .5, 1)] for y in (0, .42)], "canvas"); k.box((0, .215, .8), (.58, .012, .17), "canvas", (0, 0, 0), .004); A.append(k.done("seat5", 8, .4)); k = Kit() # a round of a tree
    k.lathe([(.235, 0), (.225, .03), (.215, .24), (.222, .43), (.212, .445)], "bark", seg=30); k.lathe([(.212, .445), (.1, .447), (0, .447)], "rings", seg=30); A.append(k.done("seat6", 6, .4)); k = Kit() # painted steel, from a pavement
    for x in (-.19, .19): k.tube([(x, -.22, 0), (x * .92, -.18, .44), (x * .92, .16, .45), (x, .24, .0)], .011, "paint", 7); k.tube([(x * .92, .15, .45), (x * .92, .2, .62), (x * .9, .25, .86)], .011, "paint", 7)
    k.tube([(-.171, .25, .86), (-.1, .262, .9), (.1, .262, .9), (.171, .25, .86)], .011, "paint", 7); [k.box((0, -.17 + .056 * i, .456), (.38, .042, .012), "paint", (0, 0, 0), .003) for i in range(7)]; [k.box((0, .2 + .27 * (z - .62), z), (.35, .01, .05), "paint", (-.2, 0, 0), .003) for z in (.64, .72, .80)]; A.append(k.done("seat7", 10, .4)); k = Kit()
    # ---- the fire ----
    k.lathe([(0, .16), (.28, .18), (.5, .3), (.62, .5), (.645, .5), (.63, .47), (.51, .27), (.29, .14), (0, .12)][::-1], "iron", seg=48); [rod(k, (math.cos(a) * .36, math.sin(a) * .36, .2), (math.cos(a) * .5, math.sin(a) * .5, 0), .022, "iron", 7) for a in (.4, 2.5, 4.6)]; k.lathe([(0, .30), (.3, .31), (.5, .32)][::-1], "coal", seg=36)
    [rod(k, (math.cos(a) * .42, math.sin(a) * .42, .36), (-math.cos(a) * .1, -math.sin(a) * .1, .62), .055, "coal", 9) for a in (0, 1.05, 2.2, 3.3, 4.3, 5.4)]; R = random.Random(4)
    for i in range(20): a = 2 * pi * i / 20; k.box((math.cos(a) * .92, math.sin(a) * .92, .06), (.2, .27, .13 + .03 * R.random()), "stone", (R.uniform(-.1, .1), R.uniform(-.1, .1), a), .03, 2)
    A.append(k.done("bowl", 10, .4)); k = Kit()
    for q in range(4): a = q * pi / 4; c, s = math.cos(a) * .55, math.sin(a) * .55; k.grid([[(-c, -s, .32), (c, s, .32)], [(-c, -s, 1.75), (c, s, 1.75)]], [[(q * 3 + .0, 0), (q * 3 + 1., 0)], [(q * 3 + .0, 1), (q * 3 + 1., 1)]], "flame")
    A.append(k.done("flame", 0)); k = Kit(); k.lathe([(0, -.05), (.022, -.05), (.024, -.005), (0, 0)], "dark", seg=12); k.lathe([(0, -.135), (.022, -.128), (.036, -.1), (.032, -.075), (.02, -.05)], "bulb", seg=14); A.append(k.done("bulb", 0)); k = Kit()
    # ---- the trunk, its lid turning on the back edge ----
    W, D, H = 1.0, .56, .42
    for y in (-1, 1): b(k, 0, y * (D / 2 - .015), .05, W, .03, H, "oak", .004)
    for x in (-1, 1): b(k, x * (W / 2 - .015), 0, .05, .03, D - .06, H, "oak", .004); b(k, x * .34, -D / 2 - .004, .04, .05, .012, H + .01, "iron", .002); b(k, x * .34, D / 2 + .004, .04, .05, .012, H + .01, "iron", .002); k.lathe([(0, 0), (.03, .0), (.03, .03), (.045, .035), (.045, .05), (0, .05)], "brass", (x * (W / 2 + .0), 0, .3), 16, (0, x * pi / 2, 0))
    b(k, 0, 0, .04, W, D, .03, "oak", .004); [b(k, x, y, 0, .07, .07, .05, "iron", .01) for x in (-.44, .44) for y in (-.22, .22)]; b(k, 0, -D / 2 - .008, .37, .12, .018, .11, "brass", .005); x = -W / 2 + .06
    while x < W / 2 - .3: w = R.uniform(.028, .055); h = R.uniform(.27, .35); b(k, x + w / 2, -.02, .07, w, R.uniform(.3, .42), h, "book", .004); x += w + .002
    [rod(k, (.31 + .06 * i, -.18 + .1 * (i % 2), .08), (.30 + .05 * i, -.12 + .1 * (i % 2), .56), .024, "paper", 12) for i in range(3)]; [rod(k, (.30 + .06 * i, .06 + .09 * (i % 2), .08), (.32 + .05 * i, .1 + .06 * (i % 2), .5), .022, "paper", 12) for i in range(3)]; A.append(k.done("trunk", 10, .4)); k = Kit(); n = 10
    P = [[(x, -D / 2 + D / 2 * math.cos(t) * -1 * f, .02 + .17 * math.sin(t) * f) for t in [pi * i / n for i in range(n + 1)]] for x, f in ((-W / 2 - .01, 1), (W / 2 + .01, 1))]; k.grid(P[::-1], [[(x, i * .07) for i in range(n + 1)] for x in (0, W)], "oak"); k.grid([[(p[0] * .97, -D / 2 + (p[1] + D / 2) * .94, p[2] * .9) for p in q] for q in P], [[(x, i * .07) for i in range(n + 1)] for x in (0, W)], "oak")
    for x in (-1, 1): V = [k.b.verts.new(p) for p in (P[0] if x < 0 else P[1])[::-x]]; k.face(V, [(v.co.y, v.co.z) for v in V], "oak"); [k.box((x * .34, -D / 2 - D / 2 * math.cos(t) * 1.01, .02 + .174 * math.sin(t)), (.05, .095, .01), "iron", (pi / 2 - t, 0, 0), .002) for t in [pi * (i + .5) / n for i in range(n)]]
    b(k, 0, -D - .004, -.03, .08, .012, .09, "brass", .004); A.append(k.done("lid", 0)); k = Kit(); b(k, 0, 0, 0, 2.2, .52, .3, "stone", .03); A.append(k.done("step", 0))
    A.append(pine("pine", 9, 2.0, 11, 5)); A.append(pine("pine2", 6.4, 1.6, 9, 8)); A.append(rock("rock", 9)); return A
clear(); A = built()
if STEP == "kit": export(A, "circle.glb")
