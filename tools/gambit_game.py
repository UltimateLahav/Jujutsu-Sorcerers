"""Gambit's pictures for the game, 64 x 64 each, from the approved art (tools/gambit_v8.py), as one strip: 16 IDLE (v1.271) + 10 WALK + 12 JUMP (v1.272) + 5 CROUCH + 12 CROUCH IDLE + 5 CROUCH JUMP + 5 JUMP TO CROUCH (v1.273).
python3 gambit_game.py [out_dir] -> gambit_sheet.png (2432 x 64, transparent: what the game embeds as GB_PNG) + gambit_idle_x6.png, gambit_walk_x5.png, gambit_jump_x5.png, gambit_crouch_x5.png (a look at them)
IDLE: picture 0 is the art exactly. Then: a breath (chest and head up 1 px for half of the loop), the card floats 1 px and its edge glows, the sparkles twinkle and drift,
the red eye flares (and blinks once), the hem of the coat sways 1 px behind him.
WALK: 10 pictures of a loop (two steps): the legs are made by tools/gambit_rig.py (a foot goes back on the floor for 60% of the loop, then swings forward and up), the body drops a row at each
contact, the coat trails and swings, the far hand swings. He walks backward on the same pictures played backward. JUMP: 12 pictures over the whole jump (up: the feet kick up behind, the front
knee comes up, the far hand goes back; the top: tucked; down: the legs reach for the floor, the hem of the coat trails up; the last picture is the knees bending on landing)."""
import os, sys, base64, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gambit_v8 as g
import gambit_rig as rig
from PIL import Image

N, W, H = 16, 64, 64
rig.CARD = False      # v1.275 the user: "Remove the cards from his hands for now": no card, no glow and no sparkles in any picture (tools/gambit_rig.py CARD)
BASE0 = [row[:] for row in rig.build(rig.STAND)[:43]] + [row[:] for row in g.grid[43:]]
BASE_NA = [row[:] for row in rig.build(dict(rig.STAND, noarm=True))[:43]] + [row[:] for row in g.grid[43:]]      # (v1.302 the same without the far arm)      # the approved art without the card (the head and body from the rig's own STAND pose, the boots as drawn in the art)
CARD = {(r, c) for r in range(23, 28) for c in range(43, 46)}      # the card itself: rows 23 - 27, columns 43 - 45
LAYER = [(r, c, BASE0[r][c]) for r in range(H) for c in range(W) if BASE0[r][c] in 'WPQF']       # card + sparkles
HEM = range(44, 50)                                                # the rows of the coat that sway
EYE = (9, 36), (9, 37)


def frame(t, base=None):
    BASE = base or BASE0
    G = [row[:] for row in BASE]
    for r, c, _ in LAYER: G[r][c] = '.'                            # the card layer is lifted off and put back after the body has moved
    s = 1 if 5 <= t <= 12 else 0                                   # the breath: up for 8 pictures, down for 8
    if s:
        for r in range(1, 29): G[r] = G[r + 1][:]                  # rows 2 - 29 one row up, row 29 is there twice (the body is a little taller for a moment)
    # the eye: it flares on 3 pictures and blinks once
    er = 9 - s
    if t in (3, 4, 10): G[er][37] = 'E'
    if t == 14: G[er][36] = G[er][37] = 'U'
    # the hem of the coat sways: 0, 0, 1, 1, 0 ... a column to the left and back (rows 46 - 51, columns 18 - 31), a little behind the breath
    d = [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, -1, -1, 0, 0][t]
    if d:
        for r in HEM:
            seg = G[r][18:31]
            G[r][18:31] = (seg[1:] + [seg[-1]]) if d > 0 else (['.'] + seg[:-1])
    # the card: floats up 1 px on 4 of the 16 pictures, its edge (P) glows (Q) on 6 of them
    fl = -1 if t in (6, 7, 8, 9) else 0
    for r, c, ch in LAYER:
        if (r, c) in CARD:
            if ch == 'P' and t in (2, 3, 4, 10, 11, 12): ch = 'Q'
            G[r - s + fl][c] = ch if G[r - s + fl][c] == '.' else G[r - s + fl][c]
        else:
            i = r * 7 + c                                          # a sparkle: bright for 5 of 8 pictures, off for 3 (picture 0 has them all), it drifts up 1 px before it goes
            ph = (t + i % 5) % 8
            if ph >= 5: continue
            ch2 = 'W' if (t + i) % 16 == 1 else ch
            rr = r - s - (1 if ph == 4 and t else 0)
            if 0 <= rr < H and G[rr][c] == '.': G[rr][c] = ch2
    return G


def rgba(G):
    if isinstance(G, Image.Image): return G      # (v1.299 a turned picture is already an image)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
    for r in range(H):
        for c in range(W):
            if G[r][c] != '.':
                px[c, r] = tuple(int(g.PAL[G[r][c]][i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    return im


def smooth(u): return u * u * (3 - 2 * u)


def interp(keys, x):
    for (x0, y0), (x1, y1) in zip(keys, keys[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return keys[-1][1]


FOOT = [(0, -12), (0.1, 0), (0.45, 0), (0.6, 25), (0.75, 15), (0.9, 0), (1.0, -12)]      # the foot's angle over a step: toe up at the heel strike, flat, then the heel lifts at the toe-off
STRIDE = 7.5      # half a step: the foot on the floor goes 15 px back while the body goes on


def walk_pose(i, n=10):
    phi = i / n; P = {}; planted = []
    for name, off in (('front', 0.0), ('back', 0.5)):
        psi = (phi + off) % 1
        if psi < 0.6: dx, lift = STRIDE - 2 * STRIDE * psi / 0.6, 0.0
        else: u = (psi - 0.6) / 0.4; dx, lift = -STRIDE + 2 * STRIDE * smooth(u), 5.5 * math.sin(math.pi * u) ** 0.8
        P[name] = dict(A=(rig.LEG[name]['H'][0] + dx, 58 - lift), ang=interp(FOOT, psi))
        if lift == 0: planted.append(math.hypot(dx, 24) - 24)
    hd = 1 if planted and max(planted) >= 0.45 else 0                      # the body drops a row when both legs are wide
    for q in P.values(): q['A'] = (q['A'][0], q['A'][1] - hd)
    c = math.cos(2 * math.pi * phi); s_ = math.sin(2 * math.pi * phi)
    P.update(hd=hd, coat_sw=-1.5 + 1.5 * s_, coat_lift=0.5, far_e=(30 + 1.2 * c, 26), far_h=(30.5 + 2.6 * c, 30.5 - 0.5 * abs(c)))
    return P


#            back A, ang          front A, ang        coat lift, sw   far elbow, hand                   card hand   hd
JUMP = [((29, 58), 35, (35, 58), 35, 0, -1, (30, 26), (30.5, 30.5), (0, -1), -1),       # 0 pushing off the floor: legs straight, toes pointed
        ((28, 55), 40, (36, 56), 30, 1, -1, (30, 26), (29.5, 29.5), (0, -1), 0),         # 1 the knees start to bend
        ((26, 52), 45, (37, 53), 20, 2.5, -1, (29.5, 25), (28.5, 28), (0, -2), 0),       # 2 the back foot kicks up behind, the front knee rises
        ((24, 50), 50, (38, 50), 5, 3.5, -1, (29, 24.5), (27, 27), (0, -2), 0),          # 3
        ((23, 48), 55, (39, 47), -5, 4.5, -1, (29, 24), (26, 25.5), (0, -3), 0),         # 4
        ((24, 47), 55, (40, 45), -10, 5, -1, (29, 24), (25.5, 25), (0, -3), 0),          # 5 the top: tucked
        ((24, 48), 55, (40, 46), -5, 5, -1, (29, 24), (25.5, 25), (0, -3), 0),           # 6 the top, falling
        ((25, 50), 50, (39, 49), 0, 5.5, -1, (29.5, 24.5), (26.5, 26), (0, -2), 0),      # 7 the legs reach down, the coat is blown up
        ((26, 53), 45, (38, 53), 10, 5.5, -1, (29.5, 25), (27.5, 27.5), (0, -2), 0),     # 8
        ((27, 56), 35, (37, 56), 20, 4.5, -1, (30, 25.5), (28.5, 29), (0, -1), 0),       # 9
        ((28, 58), 20, (36, 58), 15, 3, -1, (30, 26), (29.5, 30), (0, -1), 0),           # 10 the feet are about to touch
        ((27.5, 57), 0, (36.5, 57), 0, 1, -2, (29, 26), (29.5, 30), (0, 0), 1)]          # 11 landing: the knees bend and the body drops a row


def jump_pose(i):
    b, ba, f, fa, cl, sw, fe, fh, arm, hd = JUMP[i]
    return dict(back=dict(A=b, ang=ba), front=dict(A=f, ang=fa), coat_lift=cl, coat_sw=sw, far_e=fe, far_h=fh, arm=arm, hd=hd)


def moving(P, t, period=5):
    """a walk or jump picture: the rig's picture with the card's sparkles twinkling (a sparkle is on for 3 of 5 pictures)."""
    G = rig.build(P); ox, oy = P.get('arm', (0, 0)); hd = P.get('hd', 0)
    core = {(r + oy + hd, c + ox + rig.shear(P, r + oy)) for r in range(23, 28) for c in range(43, 46)}
    spark = [(r, c, G[r][c]) for r in range(H) for c in range(W) if G[r][c] in 'WPQF' and (r, c) not in core]
    for r, c, _ in spark: G[r][c] = '.'
    for r, c, ch in spark:
        i = r * 7 + c
        if (t + i % period) % period >= 3: continue
        G[r][c] = 'W' if (t + i) % 10 == 1 else ch
    return G


# ---- v1.273 CROUCH: 5 pictures down (played backward to stand up), a CROUCH IDLE loop of 12, the CROUCH JUMP spring of 5, the JUMP TO CROUCH landing of 5
def cr_pose(hd, ox=0, coat=3.0, sw=-2.5, arm=(0, 0), fe=(30, 26), fh=(30, 30.5)):
    """a crouch picture: the whole figure is hd rows lower (the hips drop, the knees bend forward), the feet stay on the floor (ankle y = 58 - hd), the hem of the coat is lifted and swept back."""
    return dict(back=dict(A=(28.5 + ox, 58 - hd), ang=0), front=dict(A=(36 + ox, 58 - hd), ang=0), hd=hd, coat_lift=coat, coat_sw=sw, far_e=fe, far_h=fh, arm=arm)


CR_DOWN = [cr_pose(h) for h in (2, 5, 8, 11, 10)]                                                 # standing -> crouched, with a little settling at the bottom
CR_IDLE = [cr_pose(9 if 4 <= i <= 9 else 10, sw=-3.5 if 5 <= i <= 8 else -2.5, arm=(0, -1) if 3 <= i <= 8 else (0, 0)) for i in range(12)]      # a slow breath (up a row for half of the loop), the card floats, the hem sways
CR_JUMP = [cr_pose(10, arm=(0, 1), fh=(29.5, 31)), cr_pose(7, arm=(0, -1), fh=(30, 29.5)), jump_pose(0), jump_pose(2), jump_pose(3)]      # coiled -> the legs drive -> the push-off pictures of the jump
CR_LAND = [cr_pose(4, coat=5, sw=-3), cr_pose(8, coat=5, sw=-4), cr_pose(12, coat=4, sw=-4.5, arm=(0, 1)), cr_pose(11, coat=3, sw=-3.5), cr_pose(10)]      # the feet touch, the knees take the fall (the deepest picture), up to the crouch


# ---- v1.274 THE M1 COMBO: RIGHT HOOK (the near arm), LEFT JAB (the far arm), BACKFIST (the near arm again): 6 pictures each; the impact is on picture 4 (index 3)
def punch(T=None, E=None, fe=(33, 24), fh=(36, 19), hd=2, lean=0, bx=(27, 37), sw=-2.0, coat=0.5):
    """a punch picture: T = the wrist of the near arm (the card hand), E = its elbow, fe / fh = the far elbow and hand, hd = how low (the knees), lean = the body leaning at the head,
    bx = the x of the two ankles (the back foot, the front foot), sw = how far the hem of the coat trails behind him."""
    P = dict(back=dict(A=(bx[0], 58 - hd), ang=0), front=dict(A=(bx[1], 58 - hd), ang=0), hd=hd, lean=lean, coat_lift=coat, coat_sw=sw, far_e=fe, far_h=fh)
    if T: P['arm'] = (round(T[0] - 41.5), round(T[1] - 28))
    if E: P['near_e'] = E
    return P


HOOK = [punch((29, 27), (31, 24.5), hd=2, lean=-1, bx=(26, 36), sw=-1.5),                                  # 0 the right hand is drawn back to the hip
        punch((27, 22), (30, 22.5), (33, 23), (36, 19), hd=3, lean=-2, bx=(25, 36), sw=-1),                 # 1 cocked behind him, the knees bent
        punch((46, 14), (41, 19), (33, 23), (36, 18), hd=2, lean=1, bx=(26, 38), sw=-3),                    # 2 the arm swings round
        punch((50, 12.5), (43, 17.5), (32, 24), (34, 20), hd=2, lean=3, bx=(26, 39), sw=-4.5),               # 3 IMPACT: the fist on the face, the body behind it
        punch((48, 14), (42.5, 17.5), (31, 24), (33, 21), hd=2, lean=4, bx=(26, 39), sw=-4),                # 4 through
        punch((41, 26), (38, 24), hd=1, lean=1, bx=(27, 38), sw=-2.5)]                                      # 5 back to the guard

JAB = [punch((41, 27), (37.5, 24.5), (32, 24), (35, 21), hd=1, lean=0, bx=(27, 37), sw=-1.5),               # 0 the guard
       punch((39, 26), (36.5, 24), (30.5, 23), (32, 20), hd=2, lean=-1, bx=(26, 37), sw=-1),                  # 1 the left hand is drawn back to the chin
       punch((38, 26), (36, 24), (36, 19), (40.5, 18.8), hd=2, lean=1, bx=(26, 38), sw=-3),                  # 2 it shoots out
       punch((38, 26), (36, 24), (37.5, 18.8), (44.5, 18.6), hd=2, lean=3, bx=(26, 39), sw=-4),              # 3 IMPACT: the arm is straight
       punch((38, 26), (36, 24), (37, 18.8), (44, 18.8), hd=2, lean=3, bx=(26, 39), sw=-3.5),               # 4 it stays a moment
       punch((40, 27), (37, 24.5), (33, 23), (36, 20), hd=1, lean=1, bx=(27, 38), sw=-2.5)]                 # 5 back

BACKFIST = [punch((36, 18), (37, 23), (32, 23.5), (34, 20), hd=2, lean=-1, bx=(26, 37), sw=-1.5),            # 0 the right hand is across his chest, the fist at the far shoulder
            punch((33, 17), (36, 24), (31, 24), (33, 21), hd=3, lean=-3, bx=(25, 37), sw=-1),                # 1 turned right round, the fist behind his head
            punch((43, 14), (40, 19), (31, 24), (33, 21), hd=2, lean=2, bx=(26, 38), sw=-3.5),               # 2 the fist whips out
            punch((50, 17), (42, 18), (30, 25), (32, 22), hd=2, lean=5, bx=(25, 40), sw=-5),                 # 3 IMPACT: the back of the fist, the arm straight
            punch((51, 17.5), (43, 18.5), (30, 25), (32, 22), hd=2, lean=6, bx=(25, 40), sw=-4.5),           # 4 it carries on
            punch((42, 25), (38.5, 23.5), (33, 24), (36, 20), hd=1, lean=2, bx=(27, 38), sw=-3)]             # 5 back
PUNCHES = [HOOK, JAB, BACKFIST]


def all_frames():
    return ([frame(t) for t in range(N)] + [moving(walk_pose(i), i) for i in range(10)] + [moving(jump_pose(i), i, 12) for i in range(12)]
            + [moving(p, i, 5) for i, p in enumerate(CR_DOWN)] + [moving(p, i, 12) for i, p in enumerate(CR_IDLE)]
            + [moving(p, i, 5) for i, p in enumerate(CR_JUMP)] + [moving(p, i, 5) for i, p in enumerate(CR_LAND)]
            + [moving(p, i, 6) for L in PUNCHES for i, p in enumerate(L)] + new_frames())


# ---- v1.299 BLOCK (a fighting pose: the fists come up to the face and the knees bend), HURT (A = hit: the head snaps back; B = stagger: doubled over; F = fall and get up) and KO
BLOCK = [punch((41, 27), (37.5, 24.5), (32, 24), (35, 21), hd=1, lean=0, bx=(27, 37), sw=-1.5),                   # 0 the guard begins
         punch((42, 24), (38, 24), (33, 23), (36, 20), hd=2, lean=1, bx=(26, 37), sw=-1.5),                      # 1 the fists come up
         punch((42.5, 21), (38.5, 23), (33, 21.5), (37, 19), hd=3, lean=1, bx=(25, 37.5), sw=-2),                # 2
         punch((43, 19.5), (38.5, 22), (34, 20.5), (38, 18.5), hd=3, lean=2, bx=(25, 38), sw=-2),                # 3 the guard: both fists at the face, the knees bent
         punch((43, 19.5), (38.5, 22), (34, 20.5), (38, 18.5), hd=4, lean=2, bx=(24.5, 38.5), sw=-2.5),          # 4 he settles a row lower
         punch((43, 19), (38.5, 21.5), (34, 20), (38, 18), hd=3, lean=2, bx=(25, 38), sw=-2)]                    # 5 the guard (the picture that stays)

HURT_A = [punch(None, None, (30, 26), (29, 29), hd=1, lean=-2, bx=(27, 37), sw=-2),                              # 0 the blow lands
          punch((38, 25), (36, 24), (27, 23), (24, 21), hd=2, lean=-5, bx=(28, 37), sw=-3.5),                    # 1 the head snaps back, the arms fly out
          punch((37, 24), (35.5, 23.5), (26, 22), (23, 20), hd=2, lean=-7, bx=(28, 38), sw=-4),                  # 2 furthest back
          punch((38, 25), (36, 24), (28, 23), (25, 21), hd=2, lean=-5, bx=(28, 37), sw=-3.5),                    # 3
          punch((40, 27), (37, 24.5), (31, 25), (30, 27), hd=1, lean=-2, bx=(27, 37), sw=-2.5)]                  # 4 he rights himself

HURT_B = [punch((39, 28), (37, 25), (32, 25), (36, 25), hd=2, lean=2, bx=(26, 37), sw=-2),                        # 0 he bends at the blow
          punch((37, 30), (36, 26), (31, 27), (35, 30), hd=3, lean=4, bx=(25, 36), sw=-3),                       # 1 both hands to his stomach
          punch((36.5, 31), (35.5, 26.5), (31, 28), (35, 31), hd=4, lean=6, bx=(24, 35), sw=-3.5),               # 2 doubled over, sliding back
          punch((36.5, 31), (35.5, 26.5), (31, 28), (35, 31), hd=4, lean=6, bx=(23, 34), sw=-3.5),               # 3
          punch((37.5, 30), (36, 26), (31, 27), (35, 29), hd=3, lean=4, bx=(24, 35), sw=-3),                     # 4 he straightens up
          punch((40, 27), (37, 24.5), (32, 25), (34, 27), hd=1, lean=1, bx=(26, 36), sw=-2)]                     # 5

FALL0 = punch((36, 24), (34, 23), (27, 23), (24, 22), hd=1, lean=-6, bx=(28, 38), sw=-3)


def turned(P, ang, dx, dy):
    """the picture of pose P turned `ang` degrees backwards (counter-clockwise: the head goes back) about his feet, then moved dx, dy: a fall or a lie on the floor."""
    big = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); big.paste(rgba(moving(P, 0, 5)), (W // 2, H // 2))      # (on a bigger canvas: the head swings out of the 64 x 64 picture before it is moved back in)
    big = big.rotate(ang, resample=Image.NEAREST, center=(31 + W // 2, 58 + H // 2)); return big.crop((W // 2 - dx, H // 2 - dy, W // 2 - dx + W, H // 2 - dy + H))


FALL = [turned(FALL0, 0, 0, 0), turned(FALL0, 18, 3, 0), turned(FALL0, 42, 11, -5), turned(FALL0, 68, 20, -6), turned(FALL0, 88, 28, -9),
        turned(FALL0, 91, 29, -8), turned(FALL0, 90, 29, -8),                                                    # the fall, the bounce, lying
        turned(FALL0, 70, 22, -4), turned(FALL0, 42, 11, -1), turned(FALL0, 15, 4, 0), moving(CR_DOWN[2], 0, 5)]   # he sits up and gets to his feet (the last: standing up from a crouch)
KO = [moving(HURT_A[1], 0, 5), turned(FALL0, 22, 4, 0), turned(FALL0, 50, 13, -6), turned(FALL0, 78, 24, -8), turned(FALL0, 91, 29, -8), turned(FALL0, 88, 28, -8), turned(FALL0, 90, 29, -8)]      # he is knocked out: back, over, flat; the last picture stays
# ---- v1.301 THE SPECIAL (BLUE): a high KICK and an UPPERCUT (the back special), and the RIP (the neutral special: he tears a scrap off his coat)
def kick_pose(A, ang, lean, hd=1, T=(41, 23), fe=(33, 22), fh=(37, 20)):
    """a kick picture: the back leg stands (ankle 58 - hd), the front ankle A is where the kicking foot is (turned `ang`), the fists stay up."""
    P = punch(T, None, fe, fh, hd=hd, lean=lean, bx=(26, 37), sw=-3.5, coat=1.5)
    P['front'] = dict(A=A, ang=ang); P['back'] = dict(A=(26.5, 58 - hd), ang=0); return P


KICK = [kick_pose((40, 44), 25, -2), kick_pose((45, 34), 15, -4), kick_pose((49, 23), 0, -6), kick_pose((51, 17), -20, -8),            # 0 the knee comes up, 1, 2 the leg extends, 3 IMPACT: the foot at the face
        kick_pose((51, 18), -20, -8), kick_pose((44, 38), 15, -2)]                                                                           # 4 it stays, 5 back
UPPER = [punch((37, 35), (36, 29), (33, 24), (36, 21), hd=3, lean=-1, bx=(25, 36), sw=-2),                                              # 0 he coils: the fist low at the hip
         punch((37, 38), (36, 31), (33, 24), (36, 21), hd=5, lean=-3, bx=(24, 36), sw=-1.5),                                              # 1 the deepest crouch, the fist low behind him
         punch((42, 30), (38, 27), (33, 24), (36, 21), hd=3, lean=0, bx=(26, 38), sw=-3),                                                 # 2 rising
         punch((47, 11), (42, 20), (33, 23), (35, 20), hd=1, lean=4, bx=(27, 40), sw=-4),                                                 # 3 IMPACT: the fist up under the chin, the legs straight
         punch((47, 8), (41, 18), (33, 23), (35, 20), hd=0, lean=5, bx=(27, 40), sw=-4.5),                                                # 4 it carries on up
         punch((42, 24), (38.5, 23.5), (33, 24), (36, 21), hd=1, lean=2, bx=(27, 38), sw=-3)]                                             # 5 back to the guard
RIP = [punch((41, 22), (38, 23), (31, 27), (34, 33), hd=2, lean=0, bx=(26, 37), sw=-1.5),                                                 # 0 the far hand goes to the hem of his coat
       punch((41, 22), (38, 23), (32, 28), (36, 36), hd=2, lean=0, bx=(26, 37), sw=-1),                                                   # 1 it pinches a corner
       punch((41, 22), (38, 23), (35, 29), (41, 35), hd=2, lean=1, bx=(26, 37), sw=-4.5),                                                 # 2 it pulls: the coat is torn
       punch((41, 22), (38, 23), (36, 26), (42, 28), hd=2, lean=1, bx=(26, 37), sw=-2.5),                                                 # 3 the scrap in his fingers
       punch((41, 22), (38, 23), (37, 23), (44, 23), hd=2, lean=2, bx=(26, 37), sw=-2)]                                                   # 4 he holds it up at the height of the enemy's face

NEW = len(BLOCK) + len(HURT_A) + len(HURT_B) + len(FALL) + len(KO) + len(KICK) + len(UPPER) + len(RIP) + 65      # 35 + 6 + 6 + 5 = 52 pictures after the 83 of the strip, then the 65 without the far arm


def noarm_frames():      # v1.302 the idle, walk, jump, crouch ... pictures again with the far arm left out (65): Cards mode puts them on and draws the arm by code
    na = lambda P: dict(P, noarm=True)
    return ([frame(t, BASE_NA) for t in range(N)] + [moving(na(walk_pose(i)), i) for i in range(10)] + [moving(na(jump_pose(i)), i, 12) for i in range(12)]
            + [moving(na(p), i, 5) for i, p in enumerate(CR_DOWN)] + [moving(na(p), i, 12) for i, p in enumerate(CR_IDLE)] + [moving(na(p), i, 5) for i, p in enumerate(CR_JUMP)] + [moving(na(p), i, 5) for i, p in enumerate(CR_LAND)])


def new_frames():
    return ([moving(p, i, 6) for i, p in enumerate(BLOCK)] + [moving(p, i, 5) for i, p in enumerate(HURT_A)] + [moving(p, i, 5) for i, p in enumerate(HURT_B)] + FALL + KO + [moving(p, i, 6) for i, p in enumerate(KICK)] + [moving(p, i, 6) for i, p in enumerate(UPPER)] + [moving(p, i, 5) for i, p in enumerate(RIP)] + noarm_frames())


def sheet(frames, cols, k, path):
    rows = (len(frames) + cols - 1) // cols; im = Image.new('RGBA', (W * k * cols, H * k * rows), (118, 118, 134, 255))
    for t, G in enumerate(frames): im.alpha_composite(rgba(G).resize((W * k, H * k), Image.NEAREST), ((t % cols) * W * k, (t // cols) * H * k))
    im.save(path)


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(d, exist_ok=True)
    F = all_frames(); strip = Image.new('RGBA', (W * len(F), H), (0, 0, 0, 0))
    for t, G in enumerate(F): strip.paste(rgba(G), (t * W, 0))
    p = os.path.join(d, 'gambit_sheet.png'); strip.save(p, optimize=True)
    sheet(F[:16], 8, 6, os.path.join(d, 'gambit_idle_x6.png')); sheet(F[16:26], 5, 5, os.path.join(d, 'gambit_walk_x5.png')); sheet(F[26:38], 6, 5, os.path.join(d, 'gambit_jump_x5.png')); sheet(F[38:65], 9, 5, os.path.join(d, 'gambit_crouch_x5.png')); sheet(F[65:], 6, 6, os.path.join(d, 'gambit_punch_x6.png'))
    diff = [(r, c) for r in range(H) for c in range(W) if rgba(F[0]).getpixel((c, r)) != rgba(g.grid).getpixel((c, r))]
    assert diff and all(16 <= r <= 33 and 36 <= c <= 54 for r, c in diff), 'picture 0 must be the approved art, only the card gone: ' + str(diff[:8])
    assert len(F) == 83 + NEW
    print('ok', len(F), 'pictures', os.path.getsize(p), 'bytes')
