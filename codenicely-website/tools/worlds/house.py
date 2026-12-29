"""A house of workshops cut open at the front, for the Careers page: one room's shell, a stair, a lift of trays that never stops, and
what stands in the rooms: desks, a rack, a drawing board, a round table under a map, a robot at a bench, a wall of cards, a roof terrace.
A room is 6 m wide, 3.5 m high, 7 m deep; the open side faces the viewer (-y), y = 0 is the cut; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["wall", "boards", "cut", "frame", "oak", "dark", "steel", "brass", "screen", "shade", "bulb", "paper", "cloth", "leaf", "pot", "books", "ember", "led", "map", "cards", "white", "tile", "brick", "glass", "rubber", "wood"]
R = random.Random(21)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def rod(k, p, q, r, m, seg=7): k.tube([p, q], r, m, seg)
def cyl(k, x, y, z, r, h, m, seg=20): k.lathe([(0, 0), (r * .95, 0), (r, r * .06), (r, h - r * .06), (r * .95, h), (0, h)], m, (x, y, z), seg)
def legs(k, x, y, w, d, h, m, r=.025, z=0): [rod(k, (x + sx * w / 2 * 1.04, y + sy * d / 2 * 1.04, z), (x + sx * (w / 2 - .06), y + sy * (d / 2 - .06), z + h), r, m) for sx in (-1, 1) for sy in (-1, 1)]
def mug(k, x, y, z): k.lathe([(0, .004), (.034, 0), (.04, .01), (.041, .09), (.036, .09), (.035, .015), (0, .012)], "white", (x, y, z), 14); k.tube([(x + .04, y, z + .075), (x + .068, y, z + .06), (x + .062, y, z + .03), (x + .038, y, z + .022)], .006, "white", 5)
def screen(k, x, y, z, w=.62, h=.36, a=0): k.box((x, y, z + .3 + h / 2 - .08), (w, .025, h), "dark", (0, 0, a), .008); k.box((x + math.sin(a) * .0145, y - math.cos(a) * .0145, z + .3 + h / 2 - .08), (w - .03, .003, h - .03), "screen", (0, 0, a), 0); rod(k, (x, y + .03, z + .01), (x, y + .03, z + .32), .015, "dark"); b(k, x, y + .02, z, .2, .15, .012, "dark", .004)
def lampd(k, x, y, z, a=0):
    c, s = math.cos(a), math.sin(a); P = lambda r, h: (x + c * r, y + s * r, z + h)
    k.lathe([(0, 0), (.075, 0), (.08, .012), (.02, .025), (0, .025)], "brass", (x, y, z), 18); rod(k, P(0, .02), P(-.12, .3), .008, "brass"); rod(k, P(-.12, .3), P(.14, .5), .008, "brass"); k.lathe([(.018, .1), (.03, .09), (.095, 0), (.09, 0), (.025, .08)], "shade", P(.17, .41), 20); k.lathe([(0, -.0), (.03, .01), (.032, .035), (0, .06)], "bulb", P(.17, .405), 10)
def shell():
    A = []; k = Kit(); W, H, D = 3.0, 3.5, 7.0
    k.grid([[(x, y, 0) for x in (-W, W)] for y in (0, D)], [[(x, y) for x in (0, 6)] for y in (0, D)], "boards")
    k.grid([[(x, y, H - .32) for x in (W, -W)] for y in (0, D)], [[(x, y) for x in (0, 6)] for y in (0, D)], "wall")
    b(k, 0, .02, H - .32, 6, .06, .32, "cut", 0); b(k, 0, .2, H - .02, 6, .4, .02, "cut", 0)
    for y in (1.6, 3.5, 5.4): b(k, 0, y, H - .52, 5.76, .16, .2, "oak", .01) # beams
    for s in (-1, 1): k.grid([[(s * (W - .12), y, z) for y in ((D, 0) if s > 0 else (0, D))] for z in (0, H - .32)], [[(y, z) for y in (0, D)] for z in (0, H)], "wall"); b(k, s * (W - .06), .02, 0, .12, .06, H - .3, "cut", 0); b(k, s * (W - .135), D / 2, 0, .03, D, .14, "oak", 0)
    w, z0, z1 = 1.35, .95, 2.7 # the back wall and its window
    for x0, x1, a, c in ((-W, -w, 0, H - .32), (w, W, 0, H - .32), (-w, w, 0, z0), (-w, w, z1, H - .32)): k.grid([[(x, D, z) for x in (x0, x1)] for z in (a, c)], [[(x, z) for x in (x0, x1)] for z in (a, c)], "wall")
    for x in (-w, 0, w): b(k, x, D + .04, z0, .07, .1, z1 - z0, "frame", .006)
    for z in (z0, z0 + .6, z1 - .07): b(k, 0, D + .04, z, 2 * w, .08, .06, "frame", .006)
    b(k, 0, D - .08, z0 - .05, 2 * w + .24, .22, .045, "oak", .008); b(k, 0, D - .015, 0, 6, .03, .14, "oak", 0); A.append(k.done("room", 10, 1.4)); k = Kit()
    k.tube([(0, 0, 1.1), (0, 0, .25)], .008, "dark", 5); k.lathe([(0, .27), (.035, .27), (.05, .2), (.21, .02), (.22, 0), (.2, .005), (.045, .17), (0, .18)], "shade", (0, 0, 0), 26); k.lathe([(0, .12), (.04, .1), (.055, .04), (.03, -.01), (0, -.02)], "bulb", (0, 0, 0), 14); A.append(k.done("pendant", 6, .2)); return A
def hall():
    A = []; k = Kit() # the middle bay of one storey: a stair along the back, a gallery with a rail, the shaft open in front
    k.grid([[(x, y, 0) for x in (-3, 3)] for y in (4.6, 7)], [[(x, y) for x in (0, 6)] for y in (0, 2.4)], "boards"); b(k, 0, 4.6, -.2, 6, .08, .2, "cut", 0)
    for x in (-2.7, 2.7): k.grid([[(x + d, y, 0) for d in (-.3, .3)] for y in (0, 4.6)], [[(d, y) for d in (0, .6)] for y in (0, 4.6)], "boards"); b(k, x, .02, -.3, .6, .06, .32, "cut", 0)
    n = 18
    for i in range(n): x = -2.2 + 4.1 * i / n; z = 3.5 * (i + 1) / n; b(k, x, 6.35, z - .05, .3, 1.1, .05, "oak", .006); b(k, x + .11, 6.35, z - .2, .03, 1.1, .16, "cut", 0)
    for y in (5.82, 6.88): rod(k, (-2.35, y, .0), (1.95, y, 3.42), .05, "steel")
    rod(k, (-2.3, 5.82, 1.0), (1.9, 5.82, 4.42), .022, "brass"); [rod(k, (-2.3 + 4.2 * i / 14, 5.82, 3.42 * i / 14), (-2.3 + 4.2 * i / 14, 5.82, 1 + 3.42 * i / 14), .009, "steel", 5) for i in range(15)]
    rod(k, (-2.4, 4.64, 1.0), (2.4, 4.64, 1.0), .022, "brass"); [rod(k, (-2.4 + .3 * i, 4.64, 0), (-2.4 + .3 * i, 4.64, 1), .008, "steel", 5) for i in range(17)]
    for s in (-1, 1): k.grid([[(s * 2.99, y, z) for y in ((7, 0) if s < 0 else (0, 7))[::-1]] for z in (0, 3.5)], [[(y, z) for y in (0, 7)] for z in (0, 3.5)], "wall"); b(k, s * 2.98, .02, 0, .1, .06, 3.5, "cut", 0)
    k.grid([[(x, 7, z) for x in (-3, 3)] for z in (0, 3.5)], [[(x, z) for x in (0, 6)] for z in (0, 3.5)], "wall"); A.append(k.done("hall", 10, 1.2)); k = Kit()
    # the machine: two chains over two pairs of wheels, a frame; trays run on it. 0 is its foot, wheels at 0.6 and 10.6.
    for y in (-.75, .75):
        for x in (-.95, .95): rod(k, (x * 1.0, y * 1.18, 0), (x * 1.0, y * 1.18, 11.4), .05, "steel", 8)
        for z in (.6, 10.6): rod(k, (-.95, y * 1.18, z), (.95, y * 1.18, z), .045, "steel")
        for z in (4, 7.4): rod(k, (-.95, y * 1.18, z), (.95, y * 1.18, z), .03, "steel")
        for s in (-1, 1): rod(k, (s * .62, y, .6), (s * .62, y, 10.6), .016, "brass", 5)
    for z in (.6, 10.6): rod(k, (0, -1.0, z), (0, 1.0, z), .05, "brass", 12)
    b(k, 0, 0, 0, 2.3, 2.2, .1, "steel", .02); k.lathe([(0, -.16), (.26, -.16), (.3, -.1), (.3, .3), (.26, .36), (0, .36)], "ember", (1.35, 1.0, .5), 26, (pi / 2, 0, 0)); b(k, 1.35, .9, .02, .5, .5, .24, "steel"); A.append(k.done("liftframe", 8, .5)); k = Kit(); r = .62; n = 88
    prof = [(math.cos(2 * pi * i / n) * (r if i % 4 in (1, 2) else r - .05), math.sin(2 * pi * i / n) * (r if i % 4 in (1, 2) else r - .05)) for i in range(n)]; inn = [(math.cos(2 * pi * i / n) * .5, math.sin(2 * pi * i / n) * .5) for i in range(n)]
    for P, Q, s in ((prof, prof, 1), (inn, inn, -1)): k.grid([[(x, -.03, z) for x, z in P][::s], [(x, .03, z) for x, z in Q][::s]], [[(i * .04, 0) for i in range(n)], [(i * .04, .06) for i in range(n)]], "brass", True)
    for s in (1, -1): k.grid([[(x, s * .03, z) for x, z in (prof if s > 0 else inn)], [(x, s * .03, z) for x, z in (inn if s > 0 else prof)]], [[(x, z) for x, z in prof], [(x, z) for x, z in inn]], "brass", True)
    for i in range(6): a = 2 * pi * i / 6; k.box((math.cos(a) * .28, 0, math.sin(a) * .28), (.46, .035, .06), "brass", (0, -a, 0), .006)
    k.lathe([(0, -.07), (.09, -.07), (.09, .07), (0, .07)], "steel", (0, 0, 0), 16, (pi / 2, 0, 0)); A.append(k.done("wheel", 6, .2)); k = Kit()
    b(k, 0, 0, -.42, .62, 1.3, .035, "oak", .006); b(k, 0, -.66, -.42, .62, .025, .09, "oak", .004); [k.tube([(-.3, y, -.4), (0, y, 0), (.3, y, -.4)], .012, "steel", 6) for y in (-.7, .7)]; A.append(k.done("tray", 6, .3)); k = Kit() # three things it carries
    for i, (h, d) in enumerate(((.05, .3), (.04, .27), (.06, .29), (.035, .25))): z = [0, .05, .09, .15][i]; k.box((0, .02 * (i % 2), z + h / 2), (.22, d, h * .94), "books", (0, 0, .2 * (i % 3) - .2), .004)
    k.lathe([(0, 0), (.09, 0), (.115, .13), (.1, .13), (.09, .1), (0, .1)], "pot", (.02, .4, 0), 18); [k.grid([[(.02 + math.cos(a) * r - math.sin(a) * w * e, .4 + math.sin(a) * r + math.cos(a) * w * e, .11 + h) for e in (-1, 1)] for r, h, w in ((0, 0, .012), (.06, .15, .035), (.13, .22, .03), (.2, .2, .004))], [[(e, i / 3) for e in (0, 1)] for i in range(4)], "leaf") for a in [j * 2.4 for j in range(7)]]
    A.append(k.done("cargo_a", 8, .2)); k = Kit(); b(k, 0, 0, 0, .42, .5, .02, "white", .003) # a small model of a house
    b(k, -.06, .03, .02, .2, .3, .16, "white", .002); k.box((-.06, .03, .225), (.17, .34, .012), "ember", (0, .6, 0), .002); k.box((-.06, .03, .225), (.012, .34, .01), "white", (0, 0, 0), .001); b(k, .11, -.08, .02, .12, .16, .1, "white", .002); [cyl(k, .12, .1 + .07 * i, .02, .022, .07, "leaf", 8) for i in range(3)]; [k.tube([(-.2 + .03 * i, -.5, .03 + .05 * (i % 2)), (.16 + .02 * i, -.36, .03 + .05 * (i % 2))], .024, "paper", 10) for i in range(3)]
    A.append(k.done("cargo_b", 8, .2)); k = Kit(); [b(k, x, y, 0, .24, .3, .2, "wood", .004) for x, y in ((-.1, -.2), (.12, .22))]; [k.lathe([(0, 0), (.028, 0), (.028, .13), (.01, .16), (.01, .19), (0, .19)], m, (x, y, .02), 12) for x, y, m in ((.14, -.2, "ember"), (.2, -.12, "steel"), (-.16, .16, "brass"))]; lampd(k, -.1, .42, 0, .6); A.append(k.done("cargo_c", 8, .2)); return A
def seat():
    A = []; k = Kit() # a good chair, facing +y (towards the desk), empty
    for i in range(5): a = 2 * pi * i / 5; k.tube([(0, 0, .11), (math.cos(a) * .27, math.sin(a) * .27, .06)], .018, "steel", 6); k.lathe([(0, -.02), (.03, -.02), (.03, .02), (0, .02)], "rubber", (math.cos(a) * .28, math.sin(a) * .28, .03), 10, (pi / 2, 0, a))
    rod(k, (0, 0, .1), (0, 0, .44), .025, "steel", 10); k.box((0, 0, .48), (.48, .46, .075), "cloth", (0, 0, 0), .03, 3)
    k.grid([[(x, -.2 - .06 * t + .05 * (x / .22) ** 2 * (1 if 1 else 0), .56 + .5 * t) for x in [-.22 + .44 * j / 6 for j in range(7)]] for t in [i / 6 for i in range(7)]], [[(j * .07, i * .08) for j in range(7)] for i in range(7)], "cloth"); k.grid([[(x, -.225 - .06 * t + .05 * (x / .22) ** 2, .56 + .5 * t) for x in [.22 - .44 * j / 6 for j in range(7)]] for t in [i / 6 for i in range(7)]], [[(j * .07, i * .08) for j in range(7)] for i in range(7)], "cloth")
    k.tube([(0, -.1, .46), (0, -.27, .5), (0, -.28, .75)], .018, "steel", 7); A.append(k.done("chair", 10, .3)); k = Kit(); cyl(k, 0, 0, .55, .17, .04, "oak"); legs(k, 0, 0, .34, .34, .55, "steel", .012); A.append(k.done("stool", 6, .3)); return A
def rooms():
    A = []; k = Kit() # the developer's desk, long, against nothing: seen from the side; two screens, a keyboard, a lamp
    b(k, 0, 0, .72, 1.9, .8, .04, "oak", .008); legs(k, 0, 0, 1.8, .7, .72, "steel"); screen(k, -.32, .2, .76, .66, .4, -.12); screen(k, .38, .2, .76, .66, .4, .14); b(k, -.02, -.16, .76, .42, .14, .018, "white", .005); b(k, .32, -.15, .76, .06, .1, .022, "white", .008); mug(k, -.66, -.1, .76); lampd(k, .8, .18, .76, 3.3); b(k, -.72, -.28, .76, .16, .22, .015, "paper", 0, (0, 0, .2)); b(k, .62, 0, .1, .4, .55, .58, "white", .01); [b(k, .62, -.285, .14 + .19 * i, .36, .012, .17, "wall", .004) for i in range(3)]; A.append(k.done("desk", 12, .5)); k = Kit()
    b(k, 0, 0, 0, .72, .8, 2.1, "dark", .015) # a rack with its lights
    for i in range(14): b(k, 0, -.405, .12 + i * .138, .62, .014, .122, "steel", .003); b(k, .18, -.414, .165 + i * .138, .2, .004, .02, "led", 0); [b(k, -.26 + .06 * j, -.414, .15 + i * .138, .035, .004, .06, "dark", 0) for j in range(5)]
    A.append(k.done("rack", 6, .3)); k = Kit(); a = .62 # the drawing board, a stool's height, tilted
    k.box((0, 0, 1.05), (1.5, 1.0, .035), "oak", (a, 0, 0), .006); k.box((0, -.014, 1.072), (1.2, .8, .003), "paper", (a, 0, 0), 0); k.box((0, .04, 1.1), (1.46, .035, .014), "brass", (a, 0, 0), .003); [rod(k, (s * .6, .35, 0), (s * .55, .1, 1.05), .025, "steel") for s in (-1, 1)]; [rod(k, (s * .6, -.35, 0), (s * .55, -.1, .95), .025, "steel") for s in (-1, 1)]; rod(k, (-.58, .0, .4), (.58, .0, .4), .02, "steel"); lampd(k, .66, .42, 1.32, 3.6); A.append(k.done("board", 10, .5)); k = Kit()
    b(k, 0, .02, .9, 2.6, .03, 1.5, "white", .004) # swatches and layouts pinned on a wall
    for i in range(6):
        for j in range(3): b(k, -1.05 + i * .42, 0, 1.02 + j * .46, .34, .008, .38, ["paper", "ember", "cards", "paper", "map", "cloth"][(i * 2 + j * 3) % 6], .001)
    A.append(k.done("pins", 6, .2)); k = Kit(); cyl(k, 0, 0, .7, .72, .045, "oak", 40); k.lathe([(.3, 0), (.32, .02), (.05, .06), (.04, .12), (.04, .7), (.12, .7)], "steel", (0, 0, 0), 24); mug(k, .3, -.3, .745); mug(k, -.35, .1, .745); b(k, .1, .28, .745, .3, .21, .012, "paper", 0, (0, 0, .4)) # a round table, a telephone on it
    b(k, -.12, -.3, .745, .2, .22, .05, "ember", .02); k.tube([(-.24, -.3, .83), (-.18, -.3, .85), (-.06, -.3, .85), (0, -.3, .83)], .02, "ember", 8); cyl(k, -.12, -.33, .795, .06, .012, "white", 18); A.append(k.done("round", 10, .5)); k = Kit(); b(k, 0, .02, .85, 3.0, .03, 1.62, "oak", .005); b(k, 0, 0, .9, 2.9, .012, 1.52, "map", 0); A.append(k.done("mapwall", 4, .2)); k = Kit()
    b(k, 0, .03, .62, 3.2, .04, 2.0, "white", .005); [b(k, -1.2 + .8 * i, 0, .7, .012, .01, 1.84, "dark", 0) for i in range(5) if 0 < i < 4] # a wall of cards in four columns
    for c in range(4):
        for j in range((6, 4, 5, 3)[c]): b(k, -1.2 + .8 * c + R.uniform(-.05, .05), 0, 2.24 - j * .29, .5, .012, .22, "cards", .002, (0, R.uniform(-.05, .05), 0))
    A.append(k.done("cardwall", 6, .2)); k = Kit(); b(k, 0, 0, 1.0, 1.7, .75, .045, "oak", .008); legs(k, 0, 0, 1.6, .66, 1.0, "steel"); screen(k, .35, .12, 1.045, .6, .36, .15); mug(k, -.55, -.1, 1.045); [b(k, -.2 + .1 * i, -.1 + .05 * (i % 2), 1.045, .09, .13, .004, "cards", 0, (0, 0, .3 * i)) for i in range(4)]; lampd(k, -.7, .2, 1.045, .2); A.append(k.done("tall", 10, .5)); k = Kit()
    b(k, 0, 0, .82, 2.4, .85, .06, "oak", .01); [b(k, x, 0, 0, .1, .7, .82, "steel", .01) for x in (-1.1, 1.1)]; b(k, 0, 0, .3, 2.1, .6, .03, "oak", .006); screen(k, -.8, .2, .88, .56, .34, -.2); cyl(k, .55, .0, .88, .2, .06, "dark"); cyl(k, .55, 0, .94, .13, .16, "white") # a bench with a jointed arm building something
    P = [(.55, 0, 1.12), (.42, 0, 1.62), (.02, -.02, 1.75), (-.12, -.04, 1.42)]
    for i, (p, q) in enumerate(zip(P, P[1:])): k.tube([p, q], lambda t, i=i: (.075 - .017 * i) * (1 - .2 * t), "white", 12); k.lathe([(0, -.1), (.075 - .012 * i, -.1), (.075 - .012 * i, .1), (0, .1)], "ember", p, 16, (pi / 2, 0, 0))
    k.tube([(-.12, -.04, 1.42), (-.13, -.04, 1.3)], .025, "dark", 8); [k.tube([(-.13, -.04, 1.3), (-.13 + s * .05, -.04, 1.25), (-.13 + s * .03, -.04, 1.19)], .01, "steel", 5) for s in (-1, 1)]; [b(k, -.13 + .0 * i, -.04, .88 + .07 * i, .16 - .03 * i, .16 - .03 * i, .066, ["ember", "paper", "brass", "ember"][i], .004) for i in range(4)]; [b(k, .05 + .11 * i, -.3, .88, .08, .08, .05, ["brass", "ember", "paper"][i], .004) for i in range(3)]; b(k, -.95, -.2, .88, .3, .2, .1, "wood", .005); A.append(k.done("robot", 12, .5)); k = Kit()
    b(k, 0, .19, 0, 2.4, .02, 2.3, "oak", 0); [b(k, x, 0, 0, .03, .36, 2.3, "oak", .004) for x in (-1.2, -.4, .4, 1.2)]; [b(k, 0, 0, z, 2.4, .36, .03, "oak", .004) for z in (.06, .5, .94, 1.38, 1.82, 2.27)] # shelves of books and boxes
    for z in (.09, .53, .97, 1.41, 1.85):
        for c in (-.8, 0, .8):
            x = c - .36
            while x < c + .3:
                if R.random() < .14: x += .1; continue
                w = R.uniform(.03, .06); b(k, x + w / 2, R.uniform(-.03, .01), z, w * .94, R.uniform(.2, .26), R.uniform(.24, .34), "books", .002); x += w
    A.append(k.done("shelves", 6, .3)); k = Kit(); k.box((0, 0, .3), (1.8, .8, .28), "cloth", (0, 0, 0), .06, 3); k.box((0, .34, .6), (1.8, .2, .55), "cloth", (-.12, 0, 0), .07, 3); [k.box((s * .92, 0, .42), (.18, .82, .42), "cloth", (0, 0, 0), .06, 3) for s in (-1, 1)]; k.box((-.5, .16, .55), (.42, .14, .4), "ember", (-.3, .1, 0), .06, 3); legs(k, 0, 0, 1.6, .7, .18, "oak"); A.append(k.done("sofa", 10, .5)); k = Kit()
    k.lathe([(0, 0), (.17, 0), (.22, .34), (.23, .38), (.2, .38), (.18, .33), (0, .33)], "pot", (0, 0, 0), 22) # a big plant
    for j in range(15):
        a = j * 2.39996; h = .7 + .75 * R.random(); r = .28 + .3 * R.random(); k.tube([(0, 0, .33), (math.cos(a) * r * .25, math.sin(a) * r * .25, .33 + h * .6), (math.cos(a) * r * .6, math.sin(a) * r * .6, .33 + h)], .008, "leaf", 4); o = Vector((math.cos(a) * r * .6, math.sin(a) * r * .6, .33 + h)); u = Vector((math.cos(a), math.sin(a), -.25)); s = Vector((-math.sin(a), math.cos(a), 0))
        k.grid([[tuple(o + u * (.42 * t) + s * (e * .13 * math.sin(pi * min(1, t * .92 + .06))) + Vector((0, 0, .06 * abs(e) - .12 * t * t))) for e in (-1, 0, 1)] for t in [i / 5 for i in range(6)]], [[(e, i / 5) for e in (0, .5, 1)] for i in range(6)], "leaf")
    A.append(k.done("plant", 8, .4)); k = Kit(); b(k, 0, 0, .74, 3.4, 1.1, .05, "oak", .01); [b(k, x, 0, 0, .1, .8, .74, "steel", .01) for x in (-1.3, 1.3)]; [mug(k, -1.2 + .8 * i, .3 - .6 * (i % 2), .79) for i in range(4)]; b(k, .2, 0, .79, .5, .36, .01, "paper", 0, (0, 0, .2)); b(k, -.7, .1, .79, .3, .21, .012, "paper", 0, (0, 0, -.3)); A.append(k.done("long", 10, .5)); k = Kit()
    b(k, 0, 0, 0, 2.6, .62, .88, "white", .008); b(k, 0, -.02, .88, 2.66, .68, .04, "oak", .008); [b(k, -.97 + .65 * i, -.32, .1, .6, .015, .74, "wall", .004) for i in range(4)]; [b(k, 0, .22, z, 2.4, .22, .03, "oak", .005) for z in (1.5, 1.95)]; [mug(k, -1 + .16 * i, .2, 1.53) for i in range(9)]; [k.lathe([(0, 0), (.05, 0), (.055, .16), (.04, .2), (0, .2)], ["ember", "white", "brass"][i % 3], (.6 + .14 * i, .2, 1.53), 12) for i in range(4)]; [cyl(k, -1 + .2 * i, .2, 1.98, .06, .15 + .03 * (i % 3), ["wood", "white", "ember"][i % 3], 12) for i in range(9)]
    b(k, .7, .05, .92, .36, .42, .4, "steel", .03); k.tube([(.7, -.18, 1.12), (.7, -.26, 1.1), (.7, -.26, 1.04)], .015, "dark", 6); mug(k, .7, -.12, .92); k.lathe([(0, 0), (.09, 0), (.1, .05), (.08, .17), (.05, .19), (0, .19)], "ember", (-.3, 0, .92), 18); A.append(k.done("kitchen", 10, .4)); k = Kit()
    for s in (-1, 1): k.lathe([(.31, -.018), (.335, -.012), (.34, 0), (.335, .012), (.31, .018), (.305, 0), (.31, -.018)], "rubber", (s * .52, 0, .34), 32, (pi / 2, 0, 0)); [rod(k, (s * .52, 0, .34), (s * .52 + math.cos(a) * .31, 0, .34 + math.sin(a) * .31), .003, "steel", 3) for a in [2 * pi * i / 12 for i in range(12)]]
    for p, q in (((-.52, 0, .34), (-.12, 0, .32)), ((-.12, 0, .32), (.36, 0, .76)), ((-.12, 0, .32), (-.24, 0, .82)), ((-.22, 0, .74), (.34, 0, .8)), ((-.52, 0, .34), (-.22, 0, .74)), ((.52, 0, .34), (.34, 0, .94))): rod(k, p, q, .016, "ember")
    k.box((-.25, 0, .87), (.24, .13, .05), "dark", (0, 0, 0), .02, 2); k.tube([(.38, -.24, .98), (.33, -.16, .97), (.34, 0, .95), (.33, .16, .97), (.38, .24, .98)], .012, "dark", 6); A.append(k.done("bicycle", 0)); return A
def outside():
    A = []; k = Kit() # parapet and roof of one bay; the street front; a string of lamps; a telescope
    k.grid([[(x, y, 0) for x in (-3, 3)] for y in (0, 7)], [[(x, y) for x in (0, 6)] for y in (0, 7)], "tile"); b(k, 0, .06, -.02, 6, .14, .34, "brick", .01); b(k, 0, 6.94, -.02, 6, .14, .34, "brick", .01); A.append(k.done("roof", 6, .5)); k = Kit()
    b(k, 0, .05, 0, 6, .08, .1, "steel", .005); rod(k, (-3, .05, 1.0), (3, .05, 1.0), .025, "brass"); [rod(k, (-3 + .25 * i, .05, .1), (-3 + .25 * i, .05, 1), .008, "steel", 5) for i in range(25)]; A.append(k.done("rail", 4, .2)); k = Kit()
    P = [(-3 + 6 * i / 24, 0, -.45 * (1 - (2 * i / 24 - 1) ** 2)) for i in range(25)]; k.tube(P, .008, "dark", 5)
    for i in range(1, 24, 3): x, y, z = P[i]; k.lathe([(0, 0), (.012, 0), (.014, -.03), (.035, -.06), (.03, -.1), (0, -.115)], "bulb", (x, y, z), 10)
    A.append(k.done("string", 0)); k = Kit(); [rod(k, (0, 0, 1.15), (math.cos(a) * .45, math.sin(a) * .45, 0), .018, "oak") for a in (.4, 2.5, 4.6)]; k.lathe([(0, -.5), (.045, -.5), (.05, -.1), (.062, -.1), (.066, .45), (.075, .46), (.075, .56), (0, .56)], "brass", (0, 0, 1.25), 18, (1.0, 0, .5)); A.append(k.done("telescope", 8, .3)); k = Kit()
    b(k, 0, 0, 0, 6.24, 7.1, .5, "brick", 0); b(k, 0, 0, .5, 6.3, 7.2, .06, "cut", 0); A.append(k.done("plinth", 0)); k = Kit()
    for s in (-1, 1): b(k, s * .56, 0, 0, .1, .16, 2.35, "frame", .008); b(k, 0, 0, 2.3, 1.22, .16, .1, "frame", .008); k.box((-.02, .02, 1.16), (1.02, .05, 2.28), "ember", (0, 0, 0), .006); [k.box((-.02 + s * .24, -.012, z), (.38, .02, h), "ember", (0, 0, 0), .008) for s in (-1, 1) for z, h in ((.6, .8), (1.6, .9))]; k.lathe([(0, 0), (.035, .01), (.035, .04), (0, .055)], "brass", (.4, -.02, 1.08), 12, (pi / 2, 0, 0)); A.append(k.done("door", 6, .2)); return A
clear(); A = [*shell(), *hall(), *seat(), *rooms(), *outside(), tree("tree", 7.5, 2.4, 620, .42, "wood", "leaf", 5), lamppost("street", 4.6, 0, "steel", "bulb")]
print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "house.glb")
