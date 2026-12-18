"""v1.308 GAMBIT'S ROD MODE pictures: python3 -B tools/gambit_rod.py <outdir> -> gambit_rod_sheet.png (a strip of 64 x 64 pictures, the near arm and the body from the rig, NO far arm) + gambit_rod.json (RODS).
The rod and the far arm are NOT in the pictures: the game draws them (a purple rod with an aura, the sleeve and glove of the far arm) from RODS, one record per picture:
[butt x, butt y, tip x, tip y, near glove x, y, far glove x, y, far shoulder x, y] in picture pixels (a butt that is on the floor of a picture that is lifted lies below it: y > 63).
Sets (in this order): IDLE 8, WALK 10, BLOCK 6, CROUCH DOWN 5, CROUCH IDLE 6, VAULT 10, PERCH 6 = 51 pictures; v1.313: M1 SLAM 6, M1 LUNGE 5, DASH 9, ULTIMATE 12 = 32 more (83)."""
import os, sys, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gambit_game as G
import gambit_rig as rig
from gambit_game import punch, cr_pose, walk_pose, jump_pose, moving
from PIL import Image, ImageDraw

ROD_L = 46      # the rod's length in px
ROD_H = 44      # the height of its top above the floor when it is planted straight up (he perches on it)
SETS = {}; ORDER = ['idle', 'walk', 'block', 'crd', 'cri', 'vault', 'perch', 'rm1a', 'rm1b', 'rdash', 'rult']; LIFTS = []


def make(base, G1, hd=None, ne=None, tipbut=None):
    """a picture: `base` pose dict with the near glove at G1 (the picture's hd rows are added), the far arm left out"""
    P = dict(base, noarm=True); hd = P.get('hd', 0) if hd is None else hd; P['hd'] = hd
    P['arm'] = (round(G1[0] - 2 - 41.5), round(G1[1] - hd - 28))
    sh = (30.5 + rig.shear(P, 18), 18.5 + hd)
    P['near_e'] = ne or ((sh[0] + G1[0] - 2) / 2 - 0.5, (sh[1] - hd + G1[1] - hd) / 2 + 2.5)
    return P, sh


def rec(P, sh, B, G1, F, tip=None):
    d = (G1[0] - B[0], G1[1] - B[1]); n = math.hypot(*d); d = (d[0] / n, d[1] / n)
    T = tip or (B[0] + d[0] * ROD_L, B[1] + d[1] * ROD_L)
    return [round(B[0], 1), round(B[1], 1), round(T[0], 1), round(T[1], 1), round(G1[0], 1), round(G1[1], 1), round(F[0], 1), round(F[1], 1), round(sh[0], 1), round(sh[1], 1)]


def along(B, G1, k):      # a point k px further along the rod from the near glove
    d = (G1[0] - B[0], G1[1] - B[1]); n = math.hypot(*d); return (G1[0] + d[0] / n * k, G1[1] + d[1] / n * k)


def add(name, P, sh, B, G1, F, lift=0, tip=None):
    SETS.setdefault(name, []).append((P, rec(P, sh, B, G1, F, tip))); LIFTS.append((name, lift))


# ---- IDLE (8): bracing, the rod slanted up across the front, knees bent, a slow breath
for i in range(8):
    b = 1 if 2 <= i <= 5 else 0; G1 = (43, 25.5 + 3 - b * 0.5); F = (40, 32 + 3 - b * 0.5)
    P, sh = make(punch(None, None, hd=3 - b, lean=-1, bx=(24, 38), sw=-2 - b * 0.5, coat=0.6), G1)
    add('idle', P, sh, (35, 44 - b), G1, F)
# ---- WALK (10): the same hold with the legs of the walk (the glove bobs on each step)
for i in range(10):
    w = walk_pose(i); bob = 0.8 if i % 5 in (1, 2) else 0; G1 = (43, 28.5 + w['hd'] + bob); F = (40, 35 + w['hd'] + bob)
    P, sh = make(dict(w, lean=-1), G1)
    add('walk', P, sh, (35, 46 + w['hd']), G1, F)
# ---- BLOCK (6): the rod across in front of him, nearly flat, braced
for i, (G1, F, hd) in enumerate([((42, 29), (38, 33), 3), ((43, 25), (36, 28), 4), ((44, 24), (35, 26), 4), ((44, 24.5), (35, 26.5), 4), ((44, 24), (35, 26), 4), ((44, 24.5), (35, 26.5), 4)]):
    P, sh = make(punch(None, None, hd=hd, lean=-1, bx=(23, 38), sw=-2.5, coat=0.8), G1)
    add('block', P, sh, (G1[0] - 22, G1[1] + 4.5), G1, F)
# ---- CROUCH DOWN (5): he sinks on one knee and plants the rod in front of him
for i, (hd, gx, gy) in enumerate([(3, 43, 29), (6, 44, 33), (8, 44.5, 37), (10, 45, 40), (11, 45, 43)]):
    P, sh = make(cr_pose(hd, fe=(31, 28), fh=(31, 30)), (gx, gy))
    add('crd', P, sh, (45.5, 59), (gx, gy), (gx, gy - 6), tip=(gx + 0.5 - i * 0.3, 59 - ROD_L + 4))
# ---- CROUCH IDLE (6): on one knee, the rod planted in front of him, a slow breath
for i in range(6):
    b = 1 if 2 <= i <= 4 else 0; G1 = (45, 43 - b * 0.5)
    P, sh = make(cr_pose(11 - b, fe=(31, 28), fh=(31, 30)), G1)
    add('cri', P, sh, (45.5, 59), G1, (45, 36 - b * 0.5), tip=(45.5, 59 - ROD_L + 4))
# ---- VAULT (10): he coils, plants the rod, is pulled up it (his legs trail), and comes down in a crouch on its top
VL = [0, 0, 7, 17, 28, 38, 46, 46, 45, 44]      # the lift of each picture (px); the rod stays where it was planted: its butt is on the floor, 61 + lift below the top of the picture
VSX = [0, 0, 1, 3, 6, 9, 11, 13, 13.5, 13.5]         # how far the body has moved forward in the world (px): the butt of the rod moves back in the picture by the same amount
VP = [(cr_pose(8, fe=(31, 28), fh=(31, 30)), (41, 40)), (cr_pose(5, fe=(31, 27), fh=(31, 29)), (42, 33)), (jump_pose(1), (43, 28)), (jump_pose(3), (42, 24)), (jump_pose(4), (41, 22)),
      (jump_pose(5), (39, 22)), (jump_pose(6), (37, 28)), (cr_pose(12, ox=-1, fe=(31, 30), fh=(31, 32)), (37, 44)), (cr_pose(12, ox=-1, fe=(31, 30), fh=(31, 32)), (37, 45)), (cr_pose(12, ox=-1, fe=(31, 30), fh=(31, 32)), (37, 46))]
for i, (base, G1) in enumerate(VP):
    P, sh = make(base, G1); L = VL[i]; B = (47 - VSX[i], 61 + L)
    if i >= 6: add('vault', P, sh, B, G1, (G1[0], G1[1] - 7), L, tip=(B[0], B[1] - ROD_H))
    else: add('vault', P, sh, B, G1, along(B, G1, 7), L)
# ---- PERCH (6): crouched on the top of the rod, the rod straight down under his feet, a slow breath
for i in range(6):
    b = 1 if 2 <= i <= 4 else 0; G1 = (38, 46 - b * 0.5)
    P, sh = make(cr_pose(12 - b, ox=-1, fe=(31, 30), fh=(31, 32)), G1)
    add('perch', P, sh, (33.5, 61 + ROD_H), G1, (G1[0] - 2, G1[1] + 1), ROD_H, tip=(33.5, 60.5))



# ---- v1.313 THE ROD'S M1 (SLAM 6, LUNGE 5), THE ROD DASH (9) and THE ULTIMATE (12)
def R(B, T, G1t, Ft):      # a rod line from B to T with the near glove G1t and the far glove Ft given as distances along the rod from B
    d = (T[0] - B[0], T[1] - B[1]); n = math.hypot(*d); u = (d[0] / n, d[1] / n)
    return [(B[0] + u[0] * G1t, B[1] + u[1] * G1t), (B[0] + u[0] * Ft, B[1] + u[1] * Ft)]
def put(name, base, B, T, a, b, lift=0, hd=None):
    G1, F = R(B, T, a, b); P, sh = make(base, G1, hd); add(name, P, sh, B, G1, F, lift, tip=T)
_ = lambda hd, lean, bx=(24, 38), sw=-2.0, coat=0.6: punch(None, None, hd=hd, lean=lean, bx=bx, sw=sw, coat=coat)
# M1 SLAM: ready, rod back over the shoulder, overhead, the swing, the blow on the ground in front of him, recover
put('rm1a', _(3, -1), (35, 44), (50, 4), 20, 14); put('rm1a', _(3, -2), (34, 28), (26, -17), 9, 14); put('rm1a', _(2, -2), (37, 22), (31, -24), 10, 5)
put('rm1a', _(4, 1, (23, 39)), (33, 14), (60, 50), 8, 3); put('rm1a', _(6, 2, (22, 40), -3), (26, 22), (58, 58), 14, 8); put('rm1a', _(4, 0), (28, 30), (62, 60), 14, 8)
# M1 LUNGE (a stab): the rod drawn back to the hip, coiled, the thrust, the full thrust, recover
put('rm1b', _(4, -1, (22, 38)), (8, 36), (54, 34), 26, 18); put('rm1b', _(5, -2, (21, 38)), (2, 35), (48, 33), 26, 18); put('rm1b', _(4, 1, (22, 40), -3), (12, 30), (58, 30), 28, 20)
put('rm1b', _(4, 2, (22, 41), -3.5), (22, 27), (68, 27), 24, 16); put('rm1b', _(3, 0), (14, 32), (60, 31), 26, 19)
# DASH: the rod raised and smashed into the ground in front, he leans on it, pulls it out and leaps (the lift of each picture: DLIFT), swings it up and over, and slams it down where he lands
DLIFT = [0, 0, 0, 6, 18, 24, 14, 0, 0]
put('rdash', _(2, -2), (37, 22), (31, -24), 10, 5, 0); put('rdash', _(6, 2, (23, 39)), (46, 61), (44, 15), 31, 38, 0); put('rdash', _(8, 2, (24, 40)), (46, 61), (44.5, 15), 25, 31, 0)
put('rdash', jump_pose(1), (46, 67), (38, 24), 22, 27, 6); put('rdash', jump_pose(3), (40, 68), (20, 24), 20, 26, 18); put('rdash', jump_pose(5), (33, 58), (30, 12), 24, 29, 24)
put('rdash', jump_pose(8), (35, 44), (25, 0), 14, 19, 14); put('rdash', _(6, 2, (22, 40), -3), (26, 22), (58, 58), 14, 8, 0); put('rdash', _(4, 0), (28, 30), (62, 60), 14, 8, 0)
# ULTIMATE (in his normal mode): he pulls the rod out, raises it in ONE hand (the purple sun gathers above it: drawn by the game), both hands bring it down on the ground, recover
put('rult', _(3, -1), (44, 58), (44, 12), 24, 20); put('rult', _(3, -1), (42, 40), (42, -6), 12, 8); put('rult', _(3, -1), (41, 30), (41, -16), 11, 8)
for k in range(4): put('rult', _(3 + (k % 2), -1 - (k % 2) * 0.5), (38, 16 + (k % 2)), (38, -30 + (k % 2)), 8, 6)
put('rult', _(4, 0), (38, 18), (38, -28), 10, 6); put('rult', _(5, 1, (23, 40)), (33, 12), (58, 52), 8, 3); put('rult', _(6, 2, (22, 40), -3), (26, 22), (58, 58), 14, 8)
put('rult', _(5, 1), (27, 26), (60, 58), 14, 8); put('rult', _(3, 0), (31, 40), (50, 5), 14, 8)


def frames():
    out = []; recs = []
    for nm in ORDER:
        n = len(SETS[nm])
        for i, (P, r) in enumerate(SETS[nm]): out.append(moving(P, i, n)); recs.append(r)
    return out, recs


def deco(im, r, k, lift=0):
    """what the game draws on top of a picture, for a look (the rod with its aura, the far arm, the two gloves)"""
    d = ImageDraw.Draw(im, 'RGBA'); P = lambda x, y: (x * k, y * k)
    sx, sy = r[8], r[9]; fx, fy = r[6], r[7]; ex, ey = (sx + fx) / 2 - 1.5, (sy + fy) / 2 + 2.5
    d.line([P(r[0], r[1]), P(r[2], r[3])], fill=(150, 60, 255, 90), width=int(k * 5)); d.line([P(r[0], r[1]), P(r[2], r[3])], fill=(40, 16, 70, 255), width=int(k * 3)); d.line([P(r[0], r[1]), P(r[2], r[3])], fill=(170, 90, 255, 255), width=max(1, int(k * 1)))
    for a, b in ((P(sx, sy), P(ex, ey)), (P(ex, ey), P(fx, fy))): d.line([a, b], fill=(15, 11, 20, 255), width=int(k * 4)); d.line([a, b], fill=(52, 50, 28, 255), width=int(k * 2.4))
    for gx, gy in ((fx, fy), (r[4], r[5])): d.rectangle([gx * k - 2 * k, gy * k - 1.5 * k, gx * k + 2 * k, gy * k + 1.5 * k], fill=(27, 24, 38, 255), outline=(15, 11, 20, 255))
    return im


if __name__ == '__main__':
    d = [a for a in sys.argv[1:] if not a.startswith('--')][0] if [a for a in sys.argv[1:] if not a.startswith('--')] else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(d, exist_ok=True); F, R = frames()
    strip = Image.new('RGBA', (64 * len(F), 64), (0, 0, 0, 0))
    for t, Gd in enumerate(F): strip.paste(G.rgba(Gd), (t * 64, 0))
    strip.save(os.path.join(d, 'gambit_rod_sheet.png'), optimize=True)
    HERE = os.path.dirname(os.path.abspath(__file__)); sp = os.path.join(HERE, 'gambit_sheet.png')
    if '--install' in sys.argv:      # the rod pictures go after the 200 of the sheet (idle ... arm-less): the game cuts them from index 200
        base = Image.open(sp).convert('RGBA').crop((0, 0, 64 * 200, 64)); full = Image.new('RGBA', (64 * (200 + len(F)), 64), (0, 0, 0, 0)); full.paste(base, (0, 0)); full.paste(strip, (64 * 200, 0)); full.save(sp, optimize=True)
        json.dump(dict(recs=R, lifts=[l for _, l in LIFTS], vsx=VSX, dlift=DLIFT, rodL=ROD_L, rodH=ROD_H), open(os.path.join(HERE, 'gambit_rod.json'), 'w'), separators=(',', ':'))
    json.dump(dict(recs=R, lifts=[l for _, l in LIFTS], counts=[len(SETS[n]) for n in ORDER], rodL=ROD_L, rodH=ROD_H, vsx=VSX), open(os.path.join(d, 'gambit_rod.json'), 'w'))
    k = 5; cols = 10; rows = (len(F) + cols - 1) // cols; pre = Image.new('RGBA', (64 * k * cols, 64 * k * rows), (118, 118, 134, 255))
    for t, Gd in enumerate(F):
        lift = LIFTS[t][1]; im = Image.new('RGBA', (64 * k, 64 * k), (0, 0, 0, 0)); im.alpha_composite(G.rgba(Gd).resize((64 * k, 64 * k), Image.NEAREST)); deco(im, R[t], k); pre.alpha_composite(im, ((t % cols) * 64 * k, (t // cols) * 64 * k))
    pre.save(os.path.join(d, 'gambit_rod_preview.png')); print('ok', len(F), 'pictures')
