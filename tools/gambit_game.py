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
BASE = g.grid
CARD = {(r, c) for r in range(23, 28) for c in range(43, 46)}      # the card itself: rows 23 - 27, columns 43 - 45
LAYER = [(r, c, BASE[r][c]) for r in range(H) for c in range(W) if BASE[r][c] in 'WPQF']       # card + sparkles
HEM = range(44, 50)                                                # the rows of the coat that sway
EYE = (9, 36), (9, 37)


def frame(t):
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
    core = {(r + oy + hd, c + ox) for r in range(23, 28) for c in range(43, 46)}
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


def all_frames():
    return ([frame(t) for t in range(N)] + [moving(walk_pose(i), i) for i in range(10)] + [moving(jump_pose(i), i, 12) for i in range(12)]
            + [moving(p, i, 5) for i, p in enumerate(CR_DOWN)] + [moving(p, i, 12) for i, p in enumerate(CR_IDLE)]
            + [moving(p, i, 5) for i, p in enumerate(CR_JUMP)] + [moving(p, i, 5) for i, p in enumerate(CR_LAND)])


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
    sheet(F[:16], 8, 6, os.path.join(d, 'gambit_idle_x6.png')); sheet(F[16:26], 5, 5, os.path.join(d, 'gambit_walk_x5.png')); sheet(F[26:38], 6, 5, os.path.join(d, 'gambit_jump_x5.png')); sheet(F[38:], 9, 5, os.path.join(d, 'gambit_crouch_x5.png'))
    assert rgba(F[0]).tobytes() == rgba(BASE).tobytes(), 'picture 0 must be the approved art'
    assert len(F) == 65
    print('ok', len(F), 'pictures', os.path.getsize(p), 'bytes')
