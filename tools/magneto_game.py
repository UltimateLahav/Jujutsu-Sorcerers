"""v1.317 adds his CROUCH, JUMP, CROUCH -> JUMP and JUMP -> CROUCH pictures (the strip is now 109 pictures: 12 idle, 10 walk, 15 crouch down, 12 crouch idle, 15 jump, 15 spring, 15 crouch landing, 15 block; the first 22 are unchanged). v1.318: every animation has 15 pictures, the jump is a LEVITATION (arms out, fingers spread), and the BLOCK is his hand lifted forward with the fingers spread.
v1.315 MAGNETO's pictures for the game, 64 x 64 each, as one strip: 12 IDLE (a breath, the cape, the hem and the hair sway, one blink) + 10 WALK (a loop of two steps: the feet go back and forth under the long robe, the cape trails, the near arm swings a little, a bob).
python3 magneto_game.py [out_dir] -> magneto_sheet.png (109 x 64 = 6976 x 64, transparent; what the game embeds as MG_PNG) + magneto_preview.png (a look at them x4)
He faces right (towards the enemy), thin, no helmet (the look of the posters): long white-grey hair and beard, a deep red robe to his boots, a dark grey-blue cape, hands at his sides. His middle is column 32 and his soles are on row 61."""
import os, sys, math
from PIL import Image

W = H = 64
OUT = '#140b16'
SKIN, SKS, SKH = '#e6b394', '#bf866a', '#f5d0b4'
HAIR, HAM, HAS = '#e4e6f0', '#b4b8cc', '#7f849c'
ROB, ROH, ROS, ROD = '#8c1b2c', '#b83145', '#5e1020', '#3e0a15'
CAP, CAH, CAS, CAI = '#2e3b52', '#45597b', '#1b2434', '#4e1022'
BELT, BUCK, TRO, BOOT, BOOH = '#1c1220', '#c2bad2', '#241824', '#1b1b27', '#3b3b50'


def inpoly(pts, x, y):
    c = False; n = len(pts); j = n - 1
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi: c = not c
        j = i
    return c


def frame(bob=0, cs=0, hs=0, arm=0, fb=(0, 0), ff=(0, 0), hair=0, blink=False, sink=0, lean=0, kn=0, cl=0, hu=0, arm2=None, far2=None, hf=0):
    """one picture (v1.317: sink = rows the body is lowered, a crouch, negative = stretched up; lean = how far head and chest lean forward at full sink; kn = how far the knee pushes the front of the robe out; cl = rows the foot of the cape is lifted, it streams up in the air; hu = rows the hem of the robe is lifted, so the boots under it show when the legs are tucked; v1.318 arm2 / far2 = (shoulder angle, forearm angle, how open the hand is 0 - 1) of the near / far arm, angles in degrees: 0 hangs down, 90 points forward, an open hand has its fingers spread; hf = rows the long hair floats up): bob = rows the upper body is up (0 or 1), cs = how far the foot of the cape is moved sideways, hs = the hem of the robe, arm = how far the hand of the near arm is forward, fb / ff = (dx, lift) of the far and the near foot, hair = the end of the hair"""
    g = [[None] * W for _ in range(H)]

    def poly(pts, col):
        for y in range(H):
            for x in range(W):
                if inpoly(pts, x + 0.5, y + 0.5): g[y][x] = col

    def rect(x0, y0, x1, y1, col):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < W and 0 <= y < H: g[y][x] = col

    def px(x, y, col):
        if 0 <= x < W and 0 <= y < H: g[y][x] = col

    def line(x0, y0, x1, y1, col, only=None):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
            if 0 <= x < W and 0 <= y < H and (only is None or g[y][x] in only): g[y][x] = col

    sk = lambda y: max(0.0, min(1.0, (52 - y) / 28))      # (v1.317 how much of the sink and the lean a row gets: all of it for the head and the chest, none at the hem, so the long robe folds up)
    def quad(p0, p1, w0, w1):
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        return [(p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2), (p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2), (p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2), (p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2)]
    dirv = lambda a: (math.sin(math.radians(a)), math.cos(math.radians(a)))      # (0 = down, 90 = forward, 180 = up)

    def open_hand(w, a, op, near):      # a palm, then four fingers fanned out (op = how far), and a thumb
        dx, dy = dirv(a); sk_, hl_ = (SKIN, SKH) if near else (SKS, SKS)
        if op < .2:      # (a closed hand: a fist, no fingers)
            poly(quad(w, (w[0] + dx * 5, w[1] + dy * 5), 3.6, 3.4), sk_); line(round(w[0] + dx * 3.5), round(w[1] + dy * 3.5), round(w[0] + dx * 3.5 + dy * 1.2), round(w[1] + dy * 3.5 - dx * 1.2), SKS) if near else None; return
        pe = (w[0] + dx * 3, w[1] + dy * 3); poly(quad(w, pe, 3.4, 3.6), sk_)
        for f, ln in zip((-40, -14, 14, 40), (3.4, 4.4, 4.4, 3.6)):
            ax_, ay_ = dirv(a + f * op); line(round(pe[0] - dx), round(pe[1] - dy), round(pe[0] - dx + ax_ * (ln + 1)), round(pe[1] - dy + ay_ * (ln + 1)), sk_)
        tx, ty = dirv(a - 85 - 20 * op); line(round(w[0] + dx * 1.5), round(w[1] + dy * 1.5), round(w[0] + dx * 1.5 + tx * 3), round(w[1] + dy * 1.5 + ty * 3), sk_)
        px(round(pe[0] + dx * (3.8 + 0.6 * op)), round(pe[1] + dy * (3.8 + 0.6 * op)), hl_) if near else None

    def draw_arm(sh, a1, a2, op, near):      # sleeve (shoulder to elbow, elbow to wrist), a cuff, then the hand
        e = (sh[0] + dirv(a1)[0] * 8.5, sh[1] + dirv(a1)[1] * 8.5); w = (e[0] + dirv(a2)[0] * 8.5, e[1] + dirv(a2)[1] * 8.5)
        c1, c2, c3 = (ROB, ROH, ROS) if near else (ROS, ROS, ROD)
        poly(quad(sh, e, 5, 4.6), c1); poly(quad(e, w, 4.6, 4.0), c1)
        poly(quad((sh[0] + (e[0] - sh[0]) * .1, sh[1] + (e[1] - sh[1]) * .1 - 1.2), (e[0], e[1] - 1.2), 1.4, 1.2), c2)      # (the light edge on the upper side)
        d2 = dirv(a2); poly(quad((w[0] - d2[0] * 1.6, w[1] - d2[1] * 1.6), w, 4.2, 4.2), '#6e6a86' if near else '#4a4660')
        open_hand(w, a2, op, near)

    up = lambda y: -bob * (1 if y < 30 else max(0.0, (38 - y) / 8)) + sink * sk(y)      # (the upper body goes up with the breath, the belt and below stay; a crouch lowers it)
    lx = lambda y: lean * sk(y)
    kc = 46 + 0.2 * sink      # (the row of the knee, after the robe has folded)
    U = lambda pts: [(x + lx(y), y + up(y)) for x, y in pts]
    cape = lambda pts: [(x + cs * ((y - 17) / 42) ** 1.4 + lx(y), y + up(y) - cl * ((y - 17) / 42) ** 1.4) for x, y in pts]
    hemx = lambda pts: [(x + hs * max(0.0, (y - 40) / 13) + (kn * max(0.0, 1 - abs(y - kc) / 9) if x >= 40 else 0), y - hu * max(0.0, (y - 40) / 13)) for x, y in pts]
    hairx = lambda pts: [(x + hair * max(0.0, (y - 14) / 14) + lx(y), y + up(y) - hf * max(0.0, (y - 14) / 14)) for x, y in pts]
    hl = round(lean)      # (the head features are single pixels: they lean by whole pixels)
    # the cape (behind him)
    poly(cape([(32, 17), (29, 17), (27, 20), (24, 30), (21, 41), (18, 52), (17, 58), (21, 59), (27, 57), (32, 58), (33, 52), (34, 30)]), CAP)
    poly(cape([(28, 21), (26, 27), (23, 38), (20, 49), (19, 56), (22, 55), (25, 45), (28, 34), (30, 24)]), CAH)
    poly(cape([(31, 28), (30, 40), (28, 52), (26, 57), (32, 57), (33, 50), (34, 36)]), CAS)
    poly(cape([(17, 53), (17, 58), (21, 59), (20, 56)]), CAI)
    # the legs: trousers under the hem and two thin boots under the robe (the far foot, the near foot)
    rect(32, 50, 40, 55, TRO)
    bx, bl = 30 + fb[0], fb[1]; fx, fl = 37 + ff[0], ff[1]
    poly([(bx - 3, 54 - bl), (bx + 2, 54 - bl), (bx + 3, 61 - bl), (bx - 4, 61 - bl), (bx - 4, 58 - bl)], BOOT); rect(bx - 2, 54 - bl, bx + 1, 55 - bl, BOOH)
    poly([(fx - 3, 54 - fl), (fx + 2, 54 - fl), (fx + 3, 58 - fl), (fx + 6, 60 - fl), (fx + 6, 61 - fl), (fx - 4, 61 - fl)], BOOT); rect(fx - 2, 54 - fl, fx + 1, 55 - fl, BOOH)
    if far2 is not None:      # (v1.318 the far arm, behind the robe: only the part that reaches out in front of it shows)
        draw_arm(U([(36, 20)])[0], far2[0], far2[1], far2[2], False)
    # the robe (thin), its light front edge and its dark back
    poly(hemx(U([(31, 17), (39, 17), (41, 20), (41, 31), (42, 44), (42, 52), (30, 53), (31, 44), (32, 30)])), ROB)
    poly(hemx(U([(40, 20), (41, 22), (41, 31), (42, 44), (42, 52), (40, 52), (40, 44), (40, 31)])), ROH)
    poly(hemx(U([(31, 30), (34, 30), (34, 44), (35, 52), (30, 53), (31, 44)])), ROS)
    for x in range(30, 43): px(round(x + hs), 52 - round(hu), ROD)
    bs, bl_ = round(sink * sk(33.5)), round(lean * sk(33.5))      # (the belt goes down and forward with the body: it did not move with the breath, and still does not)
    rect(31 + bl_, 33 + bs, 41 + bl_, 34 + bs, BELT); px(40 + bl_, 33 + bs, BUCK); px(40 + bl_, 34 + bs, BUCK)
    poly(U([(33, 16), (38, 16), (38, 18), (33, 18)]), CAS)
    # the head: face, hair (long, white-grey, hanging down behind), eye, brow, beard
    poly(U([(34, 5), (38, 4), (42, 6), (42, 10), (43, 12), (41, 14), (36, 15), (34, 12), (33, 8)]), SKIN)
    rect(35 + hl, round(14 + up(14)), 38 + hl, round(17 + up(17)), SKS)
    px(43 + hl, round(11 + up(11)), SKIN); px(42 + hl, round(11 + up(11)), SKIN); px(43 + hl, round(12 + up(12)), SKS)
    poly(hairx([(34, 3), (39, 2), (43, 4), (43, 7), (40, 7), (37, 6), (35, 8), (35, 14), (34, 20), (32, 26), (29, 28), (29, 24), (30, 18), (31, 11), (31, 6)]), HAIR)
    poly(hairx([(34, 9), (34, 17), (32, 24), (30, 27), (29, 25), (31, 17), (32, 11)]), HAM)
    poly(hairx([(33, 16), (32, 22), (30, 26), (29, 25), (31, 20)]), HAS)
    for t in range(0, 12, 3): line(round(34 - t // 4 + hair * t / 28) + hl, round(9 + t + up(9 + t)), round(32 - t // 3 + hair * (t + 7) / 28) + hl, round(16 + t + up(16 + t)), HAS, {HAIR, HAM})
    e = lambda y: round(y + up(y))
    rect(36 + hl, e(5), 42 + hl, e(5), HAIR)
    if blink: rect(39 + hl, e(9), 42 + hl, e(9), SKS)
    else: px(40 + hl, e(9), '#1f2f4e'); px(41 + hl, e(9), '#6aa0dc')
    rect(39 + hl, e(8), 41 + hl, e(8), HAS); px(42 + hl, e(9), SKS)
    poly(U([(37, 12), (43, 12), (44, 14), (43, 18), (40, 21), (37, 19), (36, 15)]), HAIR)
    poly(U([(37, 15), (36, 18), (38, 20), (40, 21), (39, 17)]), HAM)
    rect(40 + hl, e(13), 43 + hl, e(13), HAS); px(42 + hl, e(15), HAM); px(43 + hl, e(16), HAM)
    line(39 + hl, e(16), 41 + hl, e(19), HAS, {HAIR, HAM}); line(41 + hl, e(15), 42 + hl, e(18), HAM, {HAIR})
    if arm2 is not None:      # (v1.318 the near arm out in front of the robe)
        draw_arm(U([(38, 20)])[0], arm2[0], arm2[1], arm2[2], True)
    else:
        # the near arm hangs at his side: a sleeve, a cuff, a short hand (it swings a little)
        ax = lambda pts: [(x + arm * max(0.0, (y - 20) / 18) + lx(y), y + up(y)) for x, y in pts]
        poly(ax([(34, 18), (39, 18), (41, 22), (41, 31), (41, 37), (37, 37), (36, 30), (35, 23)]), ROB)
        poly(ax([(38, 19), (40, 21), (41, 25), (41, 36), (39, 36), (39, 26)]), ROH)
        poly(ax([(34, 19), (36, 19), (36, 30), (37, 37), (35, 37), (35, 25)]), ROS)
        for y in range(20, 36): px(round(36 + arm * (y - 20) / 18 + lx(y)), round(y + up(y)), ROD)
        hy, hx_ = round(sink * sk(40)), round(lean * sk(40))      # (the cuff and the hand go down and forward with the body)
        rect(round(37 + arm) + hx_, 36 + hy, round(41 + arm) + hx_, 37 + hy, '#6e6a86')
        poly([(round(37 + arm) + hx_, 38 + hy), (round(42 + arm) + hx_, 38 + hy), (round(42 + arm) + hx_, 41 + hy), (round(41 + arm) + hx_, 43 + hy), (round(38 + arm) + hx_, 43 + hy), (round(37 + arm) + hx_, 41 + hy)], SKIN)
        rect(round(37 + arm) + hx_, 41 + hy, round(40 + arm) + hx_, 42 + hy, SKS); rect(round(38 + arm) + hx_, 38 + hy, round(40 + arm) + hx_, 38 + hy, SKH)
    # the outline: a dark pixel round everything
    base = [row[:] for row in g]
    for y in range(H):
        for x in range(W):
            if base[y][x] is None:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and base[ny][nx] is not None: g[y][x] = OUT; break
    return g


def rgba(G):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for y in range(H):
        for x in range(W):
            if G[y][x]: im.putpixel((x, y), tuple(int(G[y][x][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im


def idle(i, n=12):
    ph = 2 * math.pi * i / n
    return frame(bob=1 if 3 <= i <= 8 else 0, cs=round(1.2 * math.sin(ph)), hs=round(0.7 * math.sin(ph + 1)), hair=round(1.2 * math.sin(ph + 1.4)), blink=(i == 10))


def walk(i, n=10):
    ph = 2 * math.pi * i / n
    fb = (round(5 * math.cos(ph + math.pi)), round(2 * max(0, math.sin(ph + math.pi))))
    ff = (round(5 * math.cos(ph)), round(2 * max(0, math.sin(ph))))
    return frame(bob=1 if abs(math.cos(ph)) < 0.55 else 0, cs=round(-2.2 * math.cos(ph - 0.8)), hs=round(0.9 * math.sin(ph)), arm=round(-2.2 * math.cos(ph)), fb=fb, ff=ff, hair=round(-1.5 * math.cos(ph - 0.6)))


def _ease(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def _lerp(a, b, t): return a + (b - a) * t


def crouch_down(i):      # v1.318 15 pictures (v1.317 had 5): going down into the crouch, smoothly; played backwards he stands up. The body sinks, leans forward, the knee pushes the robe out, the cape bunches, the hair lags a little
    t = _ease(i / 14); sk_ = 13 * t
    return frame(sink=sk_, lean=.2 * sk_, kn=.3 * sk_, cs=round(.15 * sk_), hair=round(1.2 * math.sin(math.pi * i / 14)) - round(t), hs=round(math.sin(math.pi * i / 14)))


def crouch_idle(i, n=12):      # a loop of 1 s crouched: a breath, the cape, the hem and the hair sway, one blink
    ph = 2 * math.pi * i / n; s = 13 - (1 if 3 <= i <= 8 else 0)
    return frame(sink=s, lean=.2 * s, kn=.3 * s, cs=round(2 + math.sin(ph)), hs=round(0.7 * math.sin(ph + 1)), hair=round(1.2 * math.sin(ph + 1.4)), blink=(i == 10))


# the LEVITATION flight (v1.318): he does not tuck his legs, his power holds him up: both arms out in front, the fingers spread, the robe lifting off his boots, the cape and the long hair floating
FL_A1 = [62, 76, 86, 90, 92, 92, 84, 70, 54]      # the shoulder angle of the near arm in the nine pictures of the flight (0 = hanging, 90 = straight forward)
FL_A2 = [76, 88, 96, 100, 100, 98, 92, 80, 66]
FL_CL = [3, 6, 9, 11, 12, 12, 11, 9, 7]
FL_HU = [1, 2, 3, 3, 3, 3, 3, 2, 2]
FL_HF = [1, 3, 5, 6, 6, 6, 5, 4, 3]
FL_CS = [2, 1, 0, -1, -2, -2, -2, -1, 0]
FL_HS = [1, 0, -1, -2, -2, -2, -1, 0, 0]
FL_HAIR = [-2, -2, -1, 0, 0, 1, 1, 1, 1]


def _fly(k, sink=0, **extra):      # picture k (0 - 8) of the flight
    return frame(bob=1, lean=-.6, cs=FL_CS[k], hs=FL_HS[k], hair=FL_HAIR[k], hf=FL_HF[k], cl=FL_CL[k], hu=FL_HU[k], fb=(-1, 1 + (k in (3, 4, 5))), ff=(1, 1 + (k in (3, 4, 5))),
                 arm2=(FL_A1[k], FL_A2[k], .9 if k == 0 else 1.0), far2=(FL_A1[k] - 9, FL_A2[k] - 5, .9), **extra)


def jump(i):      # 15 pictures: the push-off (3: down, lower with the arms swung back, up with the hands starting to open), the flight (9: LEVITATION), the landing (3: the arms come down, a heavy squat and up)
    if i < 3:
        return [frame(sink=6, lean=1.2, kn=1.8, cs=1, arm2=(-12, -6, 0)), frame(sink=10, lean=2, kn=3, cs=1, hair=-1, arm2=(-28, -18, 0)),
                frame(sink=-1, lean=.4, cs=2, hair=-2, hf=1, fb=(-1, 2), ff=(1, 2), hu=1, cl=1, arm2=(46, 64, .5))][i]
    if i >= 12:
        return [frame(sink=4, lean=.8, kn=1.2, cl=6, hair=1, hf=2, hu=1, arm2=(34, 48, .5)), frame(sink=9, lean=1.8, kn=2.7, cl=2, hair=1, hf=1, arm2=(12, 20, 0)), frame(sink=5, lean=1, kn=1.5, arm2=(0, 0, 0))][i - 12]
    return _fly(i - 3)


def spring(i):      # 15 pictures, CROUCH -> JUMP: out of the deep crouch (the arms swing back), up, the arms swing forward and the hands open, the boots leave the floor: it ends in the first picture of the levitation
    sink = 12 * (1 - _ease(i / 9)) if i <= 9 else 0; bob = 1.4 * (i - 9) / 5 if i > 9 else 0; ar = _ease((i - 2) / 12)
    lift = 0 if i < 10 else round(1 + (i - 10) * .5)
    return frame(sink=sink, bob=bob, lean=.2 * sink - (.6 if i > 9 else 0), kn=.3 * sink, cs=2, hair=-1 if i < 8 else -2, hf=round(2 * max(0, (i - 8) / 6)), cl=round(3 * max(0, (i - 8) / 6)), hu=0 if i < 10 else min(2, i - 9),
                 fb=(-1, lift), ff=(1, lift), arm2=(_lerp(-26, FL_A1[0], ar), _lerp(-12, FL_A2[0], ar), _ease((i - 6) / 7) * .9))


def land_crouch(i):      # 15 pictures, JUMP -> CROUCH: touch down with the arms still out and the cape up, the arms come down as he squats deeper than the crouch, then he settles into it (the last pictures are the crouch idle's pose)
    if i <= 3:
        k = i / 3; sink = _lerp(3, 9, k)
        return frame(sink=sink, lean=.2 * sink, kn=.3 * sink, cl=round(_lerp(7, 2, k)), hf=round(_lerp(3, 1, k)), hu=round(_lerp(2, 0, k)), hair=1, hs=0, fb=(-1, round(_lerp(1, 0, k))), ff=(1, round(_lerp(1, 0, k))),
                     arm2=(_lerp(54, 20, k), _lerp(66, 30, k), _lerp(.8, .2, k)), far2=(_lerp(46, 14, k), _lerp(62, 24, k), _lerp(.7, .1, k)))
    if i <= 9:
        k = _ease((i - 3) / 3) if i <= 6 else 1 - .09 * _ease((i - 6) / 3); sink = _lerp(9, 14.5, k); a = _ease((i - 3) / 6)
        return frame(sink=sink, lean=.2 * sink, kn=.3 * sink, cs=round(_lerp(0, 2, a)), hair=0, arm2=(_lerp(20, 0, a), _lerp(30, 0, a), _lerp(.2, 0, a)) if i < 9 else None)
    sink = _lerp(13.2, 13, (i - 9) / 5); return frame(sink=sink, lean=.2 * sink, kn=.3 * sink, cs=2, hair=-1 if i < 12 else 0)


def block(i):      # 15 pictures, BLOCK: he lifts his near hand forward, the fingers spread out wide like he is about to catch something; the cape and the long hair lift as his power gathers. The last picture is held while the button is held.
    t = _ease(i / 8); op = _ease((i - 2) / 6); g_ = _ease((i - 6) / 8)
    return frame(lean=_lerp(0, 1.4, t), cl=round(6 * g_), hf=round(3 * g_), hair=-round(2 * g_), cs=round(2 * g_), hu=0, arm2=(_lerp(0, 78, t), _lerp(0, 122, t), op * 1.2))      # (the forearm rises past the horizontal: the open hand stands up in front of him, the palm to the enemy)


def all_frames():
    return ([idle(i) for i in range(12)] + [walk(i) for i in range(10)] + [crouch_down(i) for i in range(15)] + [crouch_idle(i) for i in range(12)] + [jump(i) for i in range(15)]
            + [spring(i) for i in range(15)] + [land_crouch(i) for i in range(15)] + [block(i) for i in range(15)])


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(d, exist_ok=True); F = all_frames()
    strip = Image.new('RGBA', (W * len(F), H), (0, 0, 0, 0))
    for t, G in enumerate(F): strip.paste(rgba(G), (t * W, 0))
    strip.save(os.path.join(d, 'magneto_sheet.png'), optimize=True)
    k = 3; cols = 16; pre = Image.new('RGBA', (W * k * cols, H * k * ((len(F) + cols - 1) // cols)), (40, 44, 70, 255))
    for t, G in enumerate(F): pre.alpha_composite(rgba(G).resize((W * k, H * k), Image.NEAREST), ((t % cols) * W * k, (t // cols) * H * k))
    pre.save(os.path.join(d, 'magneto_preview.png')); print('ok', len(F), 'pictures')
