"""v1.317 adds his CROUCH, JUMP, CROUCH -> JUMP and JUMP -> CROUCH pictures (the strip is now 64 pictures: 12 idle, 10 walk, 5 crouch down, 12 crouch idle, 15 jump, 5 spring, 5 crouch landing; the first 22 are unchanged).
v1.315 MAGNETO's pictures for the game, 64 x 64 each, as one strip: 12 IDLE (a breath, the cape, the hem and the hair sway, one blink) + 10 WALK (a loop of two steps: the feet go back and forth under the long robe, the cape trails, the near arm swings a little, a bob).
python3 magneto_game.py [out_dir] -> magneto_sheet.png (64 x 64 = 4096 x 64, transparent; what the game embeds as MG_PNG) + magneto_preview.png (a look at them x4)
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


def frame(bob=0, cs=0, hs=0, arm=0, fb=(0, 0), ff=(0, 0), hair=0, blink=False, sink=0, lean=0, kn=0, cl=0, hu=0):
    """one picture (v1.317: sink = rows the body is lowered, a crouch, negative = stretched up; lean = how far head and chest lean forward at full sink; kn = how far the knee pushes the front of the robe out; cl = rows the foot of the cape is lifted, it streams up in the air; hu = rows the hem of the robe is lifted, so the boots under it show when the legs are tucked): bob = rows the upper body is up (0 or 1), cs = how far the foot of the cape is moved sideways, hs = the hem of the robe, arm = how far the hand of the near arm is forward, fb / ff = (dx, lift) of the far and the near foot, hair = the end of the hair"""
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
    up = lambda y: -bob * (1 if y < 30 else max(0.0, (38 - y) / 8)) + sink * sk(y)      # (the upper body goes up with the breath, the belt and below stay; a crouch lowers it)
    lx = lambda y: lean * sk(y)
    kc = 46 + 0.2 * sink      # (the row of the knee, after the robe has folded)
    U = lambda pts: [(x + lx(y), y + up(y)) for x, y in pts]
    cape = lambda pts: [(x + cs * ((y - 17) / 42) ** 1.4 + lx(y), y + up(y) - cl * ((y - 17) / 42) ** 1.4) for x, y in pts]
    hemx = lambda pts: [(x + hs * max(0.0, (y - 40) / 13) + (kn * max(0.0, 1 - abs(y - kc) / 9) if x >= 40 else 0), y - hu * max(0.0, (y - 40) / 13)) for x, y in pts]
    hairx = lambda pts: [(x + hair * max(0.0, (y - 14) / 14) + lx(y), y + up(y)) for x, y in pts]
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


def crouch_down(i):      # v1.317 going down into the crouch (5 pictures; played backwards he stands up): the body sinks, leans forward, the knee pushes the robe out, the cape bunches
    s = [2, 5, 8, 11, 13][i]
    return frame(sink=s, lean=.2 * s, kn=.3 * s, cs=round(.15 * s), hair=[1, 1, 0, -1, -1][i], hs=[0, 0, 1, 1, 0][i])


def crouch_idle(i, n=12):      # a loop of 1 s crouched: a breath, the cape, the hem and the hair sway, one blink
    ph = 2 * math.pi * i / n; s = 13 - (1 if 3 <= i <= 8 else 0)
    return frame(sink=s, lean=.2 * s, kn=.3 * s, cs=round(2 + math.sin(ph)), hs=round(0.7 * math.sin(ph + 1)), hair=round(1.2 * math.sin(ph + 1.4)), blink=(i == 10))


def jump(i):      # 15 pictures: the push-off (3: down, lower, up on his toes), the flight (9: the legs tuck under the robe, the cape and the hair stream, they come up as he falls), the landing (3: a heavy squat and up)
    if i < 3:
        return [frame(sink=6, lean=1.2, kn=1.8, cs=1), frame(sink=10, lean=2, kn=3, cs=1, hair=-1), frame(sink=-1, lean=.6, cs=2, hair=-2, fb=(-1, 2), ff=(1, 2), hu=1)][i]
    if i >= 12:
        return [frame(sink=4, lean=.8, kn=1.2, cl=4, hair=2, hu=1), frame(sink=9, lean=1.8, kn=2.7, cl=2, hair=1), frame(sink=5, lean=1, kn=1.5)][i - 12]
    k = i - 3; tuck = [.5, .8, 1, 1, 1, .9, .7, .45, .25][k]
    return frame(bob=1 if k < 4 else 0, cs=[2, 2, 1, 0, -1, -2, -2, -2, -1][k], hs=[1, 1, 0, 0, -1, -1, -2, -2, -1][k], arm=[1, 2, 2, 2, 2, 2, 2, 1, 1][k],
                 fb=(round(-4 * tuck), round(6 * tuck)), ff=(round(3 * tuck), round(5 * tuck)), hair=[-2, -2, -1, 0, 1, 2, 2, 2, 2][k], cl=[0, 0, 1, 3, 5, 8, 10, 10, 8][k], hu=round(4 * tuck))


def spring(i):      # 5 pictures, CROUCH -> JUMP: out of the deep crouch, stretching up, the boots leave the floor
    return [frame(sink=12, lean=2.4, kn=3.6, cs=2), frame(sink=6, lean=1.2, kn=1.8, cs=2, hair=-1), frame(bob=1, cs=2, hair=-2, ff=(1, 1), fb=(-1, 1)),
            frame(bob=2, cs=2, hair=-2, fb=(-2, 3), ff=(2, 3), cl=1, hu=2), frame(bob=1, cs=2, hair=-2, hs=1, arm=1, fb=(-3, 5), ff=(3, 4), hu=3)][i]


def land_crouch(i):      # 5 pictures, JUMP -> CROUCH: touch down with the cape still up, squat deeper than the crouch, settle into it (the last one is the crouch idle's pose)
    return [frame(sink=3, lean=.6, cl=6, hair=2, fb=(-1, 2), ff=(1, 2), hu=2), frame(sink=9, lean=1.8, kn=2.7, cl=2, hair=1), frame(sink=14.5, lean=2.9, kn=4.4, cs=1),
            frame(sink=13.6, lean=2.7, kn=4.1, cs=2, hair=-1), frame(sink=13, lean=2.6, kn=3.9, cs=2)][i]


def all_frames():
    return [idle(i) for i in range(12)] + [walk(i) for i in range(10)] + [crouch_down(i) for i in range(5)] + [crouch_idle(i) for i in range(12)] + [jump(i) for i in range(15)] + [spring(i) for i in range(5)] + [land_crouch(i) for i in range(5)]


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(d, exist_ok=True); F = all_frames()
    strip = Image.new('RGBA', (W * len(F), H), (0, 0, 0, 0))
    for t, G in enumerate(F): strip.paste(rgba(G), (t * W, 0))
    strip.save(os.path.join(d, 'magneto_sheet.png'), optimize=True)
    k = 3; cols = 16; pre = Image.new('RGBA', (W * k * cols, H * k * ((len(F) + cols - 1) // cols)), (40, 44, 70, 255))
    for t, G in enumerate(F): pre.alpha_composite(rgba(G).resize((W * k, H * k), Image.NEAREST), ((t % cols) * W * k, (t // cols) * H * k))
    pre.save(os.path.join(d, 'magneto_preview.png')); print('ok', len(F), 'pictures')
