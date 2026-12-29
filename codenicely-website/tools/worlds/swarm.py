"""The round laboratory of the AI Studio page: the stage the swarm hangs over, the ring above it, four jointed arms, and the room:
ribs, racks, a gallery with a rail, desks and stools. z = 0 is the floor; the middle of the room is the middle of the stage; metres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
MATS[:] = ["enamel", "joint", "ember", "copper", "glow", "panel", "rib", "screen", "led", "rubber", "seat", "deck", "glass", "tip", "wood", "warm"]
R = random.Random(5)
def b(k, x, y, z, w, d, h, m, bev=.01, rot=(0, 0, 0)): k.box((x, y, z + h / 2), (w, d, h), m, rot, bev)
def rod(k, p, q, r, m, seg=8): k.tube([p, q], r, m, seg)
def drum(k, at, r, h, m, axis="y", seg=24, e=.02):
    k.lathe([(0, -h / 2), (r - e, -h / 2), (r, -h / 2 + e), (r, h / 2 - e), (r - e, h / 2), (0, h / 2)], m, at, seg, {"y": (pi / 2, 0, 0), "x": (0, pi / 2, 0), "z": (0, 0, 0)}[axis])
def ring(k, z, r0, r1, h, m, seg=72): k.lathe([(r0, z), (r0, z + h), (r1, z + h), (r1, z), (r0, z)], m, (0, 0, 0), seg)
def stage():
    A = []; k = Kit(); k.lathe([(0, .5), (2.3, .5), (2.34, .47)], "deck", (0, 0, 0), 72); k.lathe([(2.34, .47), (2.42, .47), (2.42, .5), (2.5, .5), (2.56, .44), (2.56, .1), (2.9, .06), (2.94, 0)], "joint", (0, 0, 0), 72)
    for r in (.7, 1.4, 2.1): k.lathe([(r - .02, .503), (r - .02, .508), (r + .02, .508), (r + .02, .503)], "copper", (0, 0, 0), 72)
    k.lathe([(2.35, .485), (2.35, .512), (2.41, .512), (2.41, .485)], "glow", (0, 0, 0), 96)
    for i in range(24): a = 2 * pi * i / 24; k.box((math.cos(a) * 2.565, math.sin(a) * 2.565, .28), (.03, .34, .2), "rib", (0, 0, a), .006); k.lathe([(0, 0), (.02, 0), (.02, .012), (0, .016)], "copper", (math.cos(a + .06) * 2.74, math.sin(a + .06) * 2.74, .08), 6)
    ring(k, 0, 3.55, 3.61, .03, "copper", 96); ring(k, 0, 4.35, 4.41, .03, "copper", 96) # the rails the arms stand between
    A.append(k.done("stage", 10, .6)); k = Kit() # the ring overhead with its lenses, hung on four rods
    k.lathe([(2.2, 0), (2.16, .1), (2.2, .34), (2.7, .34), (2.76, .2), (2.7, 0), (2.2, 0)], "joint", (0, 0, 0), 72); k.lathe([(2.38, -.012), (2.38, .02), (2.52, .02), (2.52, -.012), (2.38, -.012)], "glow", (0, 0, 0), 96)
    for i in range(16): a = 2 * pi * i / 16; k.lathe([(.05, 0), (.09, -.02), (.09, -.16), (.075, -.17), (.07, -.1), (0, -.1)], "copper", (math.cos(a) * 2.28, math.sin(a) * 2.28, .02), 14)
    for i in range(4): a = 2 * pi * (i + .5) / 4; rod(k, (math.cos(a) * 2.45, math.sin(a) * 2.45, .3), (math.cos(a) * 3.3, math.sin(a) * 3.3, 4.4), .035, "rib", 8)
    for i in range(3): a = 1.2 + i * 2.1; k.tube([(math.cos(a) * 2.5, math.sin(a) * 2.5, .34), (math.cos(a) * 2.9, math.sin(a) * 2.9, 1.1), (math.cos(a + .2) * 4.4, math.sin(a + .2) * 4.4, 1.5), (math.cos(a + .3) * 7, math.sin(a + .3) * 7, 3.4)], .07, "rubber", 10)
    A.append(k.done("crown", 8, .5)); return A
def arm():
    A = []; k = Kit() # carriage and turntable; shoulder pivot at z = 1.05
    b(k, 0, 0, .03, .95, 1.1, .16, "joint", .04); [drum(k, (sx * .4, s * .42, .06), .07, .08, "copper", "x", 14) for s in (-1, 1) for sx in (-1, 1)]; k.lathe([(.44, .19), (.44, .3), (.4, .34), (.36, .36), (.33, .62), (.3, .72), (0, .72)], "enamel", (0, 0, 0), 36); k.lathe([(.445, .22), (.455, .225), (.455, .265), (.445, .27)], "ember", (0, 0, 0), 36)
    for s in (-1, 1): k.box((0, s * .24, .9), (.36, .09, .62), "enamel", (0, 0, 0), .06, 2); drum(k, (0, s * .3, 1.05), .17, .05, "joint")
    k.tube([(-.3, .1, .5), (-.5, .12, .7), (-.42, .1, 1.1), (-.2, .05, 1.25)], .035, "rubber", 8); A.append(k.done("arm_base", 12, .5)); k = Kit(); L = 2.0
    drum(k, (0, 0, 0), .19, .36, "joint"); drum(k, (0, 0, 0), .14, .42, "copper") # upper arm, along +x
    secs = [(.05, .13, .14), (.3, .135, .17), (1.0, .12, .15), (1.7, .1, .12), (1.95, .1, .11)]; k.grid([[(x, math.copysign(abs(math.cos(t)) ** .6, math.cos(t)) * w, math.copysign(abs(math.sin(t)) ** .6, math.sin(t)) * h) for t in [2 * pi * j / 20 for j in range(20)]] for x, w, h in secs], [[(j * .05, x) for j in range(20)] for x, w, h in secs], "enamel", True)
    for x in (.62, 1.42): k.grid([[(x + d, math.copysign(abs(math.cos(t)) ** .6, math.cos(t)) * .131, math.copysign(abs(math.sin(t)) ** .6, math.sin(t)) * .163) for t in [2 * pi * j / 20 for j in range(20)]] for d in (-.02, .02)], [[(j * .05, d) for j in range(20)] for d in (0, .04)], "ember" if x < 1 else "joint", True)
    k.tube([(.1, 0, .22), (.5, .02, .27), (1.3, .02, .23), (1.8, 0, .2), (2, 0, .16)], .028, "rubber", 8); [b(k, x, 0, .16, .06, .1, .07, "joint", .01) for x in (.5, 1.3)]; A.append(k.done("arm_upper", 12, .4)); k = Kit()
    drum(k, (0, 0, 0), .16, .34, "joint"); drum(k, (0, 0, 0), .11, .39, "copper"); k.box((.2, 0, 0), (.34, .22, .24), "enamel", (0, 0, 0), .06, 2) # forearm, 1.9
    k.lathe([(0, .3), (.12, .3), (.13, .34), (.11, .8), (.085, 1.5), (.08, 1.6), (0, 1.6)], "enamel", (0, 0, 0), 24, (0, pi / 2, 0)); k.lathe([(.118, .5), (.122, .5), (.12, .56), (.116, .56)], "ember", (0, 0, 0), 24, (0, pi / 2, 0)); drum(k, (1.66, 0, 0), .09, .12, "joint", "x"); drum(k, (1.8, 0, 0), .065, .18, "copper", "x")
    k.tube([(.05, .1, .1), (.4, .16, .12), (1.1, .12, .08), (1.6, .08, .05)], .02, "rubber", 7); A.append(k.done("arm_fore", 12, .4)); k = Kit() # the hand: a small lamp with three fingers, pointing along +x
    k.lathe([(0, 0), (.08, 0), (.095, .05), (.095, .14), (.07, .2), (.05, .21), (.05, .16), (0, .16)], "joint", (0, 0, 0), 20, (0, pi / 2, 0)); k.lathe([(0, .17), (.045, .175), (.045, .2), (0, .215)], "tip", (0, 0, 0), 16, (0, pi / 2, 0))
    for i in range(3): a = 2 * pi * i / 3 + .5; c, s = math.cos(a), math.sin(a); k.tube([(.12, c * .09, s * .09), (.24, c * .13, s * .13), (.36, c * .10, s * .10), (.42, c * .06, s * .06)], lambda t: .018 * (1 - .4 * t), "copper", 7)
    A.append(k.done("arm_hand", 10, .2)); return A
NB, RB = 20, 12.0
def room():
    A = []; k = Kit(); a = pi / NB; w = RB * math.tan(a) # one bay of the wall at x = 12, facing the middle; 7.6 m high, a gallery at 3.4
    def pan(z0, z1, m, inset=0, bev=.02): b(k, RB + .1 + inset, 0, z0, .16, 2 * w - .34, z1 - z0, m, bev)
    pan(.0, .42, "joint"); pan(3.05, 3.3, "joint", -.05)
    for i in range(6): # a rack of machines, their small lights on
        z = .5 + i * .42; b(k, RB + .02, 0, z, .12, 2 * w - .42, .38, "panel", .012); [b(k, RB - .045, -w + .36 + j * .11, z + .08, .012, .07, .22, "rib", 0) for j in range(5)]; b(k, RB - .046, .35, z + .16, .012, .9 if i % 3 else 1.1, .025, "led", 0); b(k, RB - .046, .18, z + .27, .012, .24, .02, "led", 0)
    for s in (-1, 1): b(k, RB - .06, s * (w - .02), 0, .34, .2, 7.7, "rib", .03); b(k, RB - .24, s * (w - .02), 0, .05, .06, 3.2, "copper", .005)
    b(k, RB - .7, 0, 3.3, 1.7, 2 * w + .3, .12, "rib", .01); b(k, RB - 1.53, 0, 3.27, .05, 2 * w * .87, .06, "glow", 0) # the gallery floor, lit along its edge
    rod(k, (RB - 1.5, -w * .88, 4.42), (RB - 1.5, w * .88, 4.42), .03, "copper"); rod(k, (RB - 1.5, -w * .88, 3.9), (RB - 1.5, w * .88, 3.9), .014, "rib", 6); [rod(k, (RB - 1.5, y, 3.4), (RB - 1.5, y, 4.42), .02, "rib", 6) for y in (-w * .8, 0, w * .8)]
    b(k, RB + .25, 0, 3.5, .06, 2 * w - .3, 2.9, "warm", 0); [b(k, RB + .16, y, 3.5, .06, .05, 2.9, "rib", 0) for y in (-w * .33, w * .33)]; [b(k, RB + .16, 0, z, .06, 2 * w - .3, .05, "rib", 0) for z in (4.5, 5.6)]
    pan(6.4, 7.7, "panel"); A.append(k.done("bay", 8, .8)); k = Kit() # one rib of the ceiling, from the wall to an open eye
    P = [(RB, 7.6), (9, 8.9), (6, 9.7), (3.4, 10)]
    for p, q in zip(P, P[1:]): k.tube([(p[0], 0, p[1]), (q[0], 0, q[1])], .09, "rib", 6)
    k.grid([[(x, s * x * math.tan(a), z + .12) for s in (1, -1)] for x, z in P], [[(s, x) for s in (0, 1)] for x, z in P], "panel"); A.append(k.done("ceiling", 0)); k = Kit()
    # a desk bent to the room, two screens, a stool
    n = 12; r0, r1 = 6.9, 7.8; T0 = .3
    for z, m in ((.74, "wood"), (.70, "joint")): k.grid([[(math.cos(t) * r, math.sin(t) * r, z + (.04 if m == "wood" else 0)) for t in [-T0 + 2 * T0 * i / n for i in range(n + 1)]] for r in ((r0, r1) if m == "wood" else (r1, r0))], [[(j * .9, i * .35) for i in range(n + 1)] for j in range(2)], m)
    for r in (r0, r1): k.grid([[(math.cos(t) * r, math.sin(t) * r, z) for t in [-T0 + 2 * T0 * i / n for i in range(n + 1)]][::1 if r == r1 else -1] for z in (.70, .78)], [[(z, i * .35) for i in range(n + 1)] for z in (0, .08)], "wood")
    for t in (-.26, .26): c, s = math.cos(t), math.sin(t); k.box((c * 7.35, s * 7.35, .35), (.8, .06, .7), "joint", (0, 0, t), .01)
    for t in (-.12, .1): c, s = math.cos(t), math.sin(t); k.box((c * 7.1, s * 7.1, 1.22), (.035, .78, .46), "joint", (0, .08, t), .012); k.box((c * 7.121, s * 7.121, 1.222), (.004, .73, .41), "screen", (0, .08, t), 0); rod(k, (c * 7.08, s * 7.08, .78), (c * 7.09, s * 7.09, 1.05), .025, "joint"); b(k, c * 7.1, s * 7.1, .78, .2, .26, .012, "joint", .004)
    b(k, 7.42, -.1, .782, .16, .42, .018, "rib", .004); A.append(k.done("desk", 10, .5)); k = Kit()
    k.lathe([(0, .02), (.24, .02), (.25, .04), (.05, .08), (.035, .1), (.035, .5), (.06, .52), (.19, .54), (.205, .57), (.2, .61), (.12, .625), (0, .62)], "seat", (0, 0, 0), 24); k.lathe([(.15, .2), (.165, .2), (.165, .215), (.15, .215), (.15, .2)], "copper", (0, 0, 0), 20); A.append(k.done("stool", 8, .3)); return A
clear(); A = [*stage(), *arm(), *room()]; print("TOTAL", sum(tris(o) for o in A))
if STEP == "kit": export(A, "swarm.glb")
