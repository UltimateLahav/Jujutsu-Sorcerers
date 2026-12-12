"""Flash: the pixel pictures of the game (tools/flash_sheet.png), drawn from the approved art art/flash_v6.svg.
64 x 64 pictures in one strip, side view facing right, his middle on column 32 and his soles on row 62 (like everyone's):
  16 IDLE (a ready bounce: the knees dip and rise twice, the fists bob), 10 WALK (a loop: 5 pictures planted, 5 swinging).
Usage: python3 flash_game.py [out.png] [preview.png]
"""
import math, sys
from PIL import Image
W = H = 64
OUT = '#1a0709'
P = {'red': ('#d3201f', '#f2503f', '#9c1416', '#5a0a0e'), 'gold': ('#f5c518', '#ffe98a', '#c08e0a', '#7a5206'),
     'skin': ('#ecbb98', '#f8d8bc', '#c58e6c', '#8a5a42'), 'dkred': ('#a51a1a', '#c8302b', '#72100f', '#44070a')}
R, G, SK, DK = P['red'], P['gold'], P['skin'], P['dkred']
grid = None

def newgrid(): return [[None] * W for _ in range(H)]
def cap(x1, y1, r1, x2, y2, r2):
    m = set(); n = int(max(abs(x2 - x1), abs(y2 - y1)) * 3) + 1
    for i in range(n + 1):
        t = i / n; cx = x1 + (x2 - x1) * t; cy = y1 + (y2 - y1) * t; r = r1 + (r2 - r1) * t
        for y in range(int(cy - r) - 1, int(cy + r) + 2):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r and 0 <= x < W and 0 <= y < H: m.add((x, y))
    return m
def ell(cx, cy, rx, ry): return {(x, y) for y in range(H) for x in range(W) if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
def poly(pts):
    m = set()
    for y in range(H):
        for x in range(W):
            px, py = x + .5, y + .5; ins = False; j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi: ins = not ins
                j = i
            if ins: m.add((x, y))
    return m
def paint(mask, pal, rim=True, inner=None, back=2):
    c = P[pal]
    for (x, y) in mask:
        col = c[0]
        if rim:
            if ((x + 1, y) not in mask) or ((x, y - 1) not in mask): col = c[1]
            if not all((x - k, y) in mask for k in range(1, back + 1)) or ((x, y + 1) not in mask and (x, y + 2) not in mask): col = c[2]
            if (x - 1, y) not in mask and (x, y + 1) not in mask: col = c[3]
        if inner: col = inner(x, y, col, c) or col
        grid[y][x] = col
def setp(x, y, col):
    if 0 <= x < W and 0 <= y < H: grid[y][x] = col
def put(pts, col, inside):
    for (x, y) in pts:
        if (x, y) in inside: grid[y][x] = col
def sep(mask, col=None):
    col = col or R[3]
    for (x, y) in mask:
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            n = (x + dx, y + dy)
            if n not in mask and 0 <= n[0] < W and 0 <= n[1] < H and grid[n[1]][n[0]] is not None and grid[n[1]][n[0]] != OUT: grid[y][x] = col; break
def shift(m, dx, dy): return {(x + dx, y + dy) for (x, y) in m}
def layer(fn):
    global grid
    old = grid; grid = newgrid(); r = fn(); l = grid; grid = old; return l, r
def blit(l, dx, dy):
    for y in range(H):
        for x in range(W):
            if l[y][x] is not None: setp(x + dx, y + dy, l[y][x])

def shear(l, lean, ref=33.0, top=2.0):
    """lean the upper body forward: every row above the hips slides forward a little more the higher it is (lean = the shift, in px, at the very top)"""
    o = newgrid()
    for y in range(H):
        d = round(lean * (ref - y) / (ref - top)) if y < ref else 0
        for x in range(W):
            if l[y][x] is not None and 0 <= x + d < W: o[y][x + d] = l[y][x]
    return o

# ---------------- the body parts that only move as one piece (drawn once, at rest)
def torso_part():
    torso = poly([(28.8, 13), (36.4, 13), (38.6, 15.5), (39.1, 19), (37.4, 24), (36.2, 29), (37, 33.5), (29, 33.5), (28.2, 28), (28, 22), (27.4, 17.5)])
    paint(torso, 'red', back=3)
    for (x, y) in ell(37.5, 18, 2.2, 2.9) & torso: grid[y][x] = '#f6f6f6'
    for (x, y) in [(38, 15), (37, 16), (38, 17), (37, 18), (38, 19), (37, 20)]: setp(x, y, G[0])
    setp(37, 16, G[1]); setp(38, 18, G[2])
    for (x, y) in [(33, 18), (34, 19), (35, 19), (34, 24), (35, 24), (34, 27), (35, 27)]:
        if (x, y) in torso: grid[y][x] = R[2]
    paint({(x, y) for (x, y) in torso if 29 <= y <= 31}, 'gold', back=1)
    for (x, y) in [(36, 32), (35, 32), (35, 33), (34, 33)]: setp(x, y, G[0])
    paint(cap(33.4, 11.6, 1.8, 33.9, 14.5, 2.0), 'red', back=1)
def head_part():
    head = ell(34.0, 7.2, 5.0, 4.9); paint(head, 'red', back=2)
    face = {(x, y) for y, (x0, x1) in {6: (35, 38), 7: (35, 38), 8: (35, 39), 9: (35, 38), 10: (35, 38), 11: (35, 38)}.items() for x in range(x0, x1 + 1)}
    paint(face, 'skin', rim=False)
    paint(poly([(29.8, 5.4), (27.2, 2.8), (27.8, 5.2), (25.8, 5.4), (28.4, 8.0), (29.6, 8.6)]), 'gold', back=1)
    for (x, y) in [(31, 3), (32, 3), (33, 3), (34, 4)]: setp(x, y, R[1])
    sep(head | face)
    for x in (36, 37, 38): setp(x, 5, R[0])
    setp(39, 6, R[0]); setp(39, 7, R[1])
    for x in (35, 36, 37, 38): setp(x, 12, DK[1])
    setp(35, 6, R[2]); setp(36, 6, '#ffffff'); setp(37, 6, '#4aa8ee')
    setp(35, 7, SK[0]); setp(36, 7, SK[0]); setp(39, 8, SK[0]); setp(37, 10, '#cf7b6c'); setp(38, 10, '#cf7b6c')
    return head | face
TORSO, _ = layer(torso_part)
HEAD, HMASK = layer(head_part)

# ---------------- the limbs, from the pose
def ik(hx, hy, ax, ay, l1=11.8, l2=11.0):
    """two-bone leg: the knee bends forward (+x)"""
    dx, dy = ax - hx, ay - hy; d = math.hypot(dx, dy); d = min(d, l1 + l2 - 0.05)
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - a * a)); ux, uy = dx / math.hypot(dx, dy), dy / math.hypot(dx, dy)
    return hx + ux * a + uy * h, hy + uy * a - ux * h
def leg(hx, hy, ax, ay, pt, near):
    """hip, ankle (ay = 55 flat on the floor), foot pitch pt (+ toe down). Draws the leg and its boot; returns its mask"""
    kx, ky = ik(hx, hy, ax, ay)
    thigh = cap(hx, hy, 3.4 if near else 3.0, kx, ky, 2.5); shin = cap(kx, ky, 2.5, ax, ay - 0.3, 1.8)
    lg = thigh | shin; pal = 'red' if near else 'dkred'; c = P[pal]; back = 2 if near else 1
    def inner(x, y, col, c):
        if col != c[0]: return None
        s, t = (x + .5 - hx) * (ky - hy) - (y + .5 - hy) * (kx - hx), 0      # (a stripe down the lit front of the thigh and calf)
        n = math.hypot(kx - hx, ky - hy) or 1; f = ((x + .5 - hx) * (ky - hy) - (y + .5 - hy) * (kx - hx)) / n      # (+ = in front of the thigh's axis)
        if (x, y) in thigh and (x, y) not in shin and f > 1.4: return c[1] if near else None
        n2 = math.hypot(ax - kx, ay - ky) or 1; f2 = ((x + .5 - kx) * (ay - ky) - (y + .5 - ky) * (ax - kx)) / n2
        if (x, y) in shin and f2 < -0.9: return c[2]      # (the calf: a darker back)
        return None
    paint(lg, pal, back=back, inner=inner)
    sole = ay + 6                                                     # the bottom of the sole: 61 flat on the floor
    shaft = cap(ax + 1.1, ay - 5.5, 2.3, ax, ay + 1, 1.9)
    tu, hu = max(0, -pt) * 1.5, max(0, pt) * 1.5      # (toe up at the heel strike, heel up at the push-off: the toe or the heel stays on the sole line)
    foot = poly([(ax - 2.1, ay + 0.5), (ax + 1.7, ay + 0.5), (ax + 5.5, ay + 2.5 - tu * .5), (ax + 7.1, sole - tu), (ax - 2.1, sole - hu)])
    boot = shaft | foot; paint(boot, 'gold', back=back)
    both = boot | lg
    put([(x, round(ay - 7)) for x in range(round(ax) - 2, round(ax) + 3)], G[1], both); put([(x, round(ay - 6)) for x in range(round(ax) - 2, round(ax) + 2)], G[0], both)
    put([(x, round(ay - 5)) for x in range(round(ax) - 2, round(ax) + 2)], G[2], both)
    put([(round(ax), round(ay - 3)), (round(ax) + 1, round(ay - 3)), (round(ax), round(ay - 2)), (round(ax) + 1, round(ay - 2))], G[2], boot)
    put([(x, round(ay)) for x in range(round(ax) - 2, round(ax) + 2)], G[2], boot)
    for (x, y) in foot:      # a dark sole: the two bottom rows of every column; a lit edge on the toe
        if (x, y + 1) not in foot or (x, y + 2) not in foot: grid[y][x] = G[3]
        elif (x, y - 1) not in foot and x > round(ax) + 2: grid[y][x] = G[1]
    if near:                 # a lit kneecap
        for (x, y) in ((round(kx) + 1, round(ky) - 1), (round(kx) + 1, round(ky)), (round(kx), round(ky) - 1)):
            if (x, y) in lg and grid[y][x] == R[0]: grid[y][x] = R[1]
    sep(boot | lg)
    return boot, lg
def arm(sx, sy, a1, a2, near, wrist=True):
    """shoulder, upper arm angle a1 and forearm angle a2 (degrees from straight down, + = forward). Returns its mask"""
    r1, r2 = math.radians(a1), math.radians(a2); ex, ey = sx + 7.9 * math.sin(r1), sy + 7.9 * math.cos(r1); fx, fy = ex + 6.8 * math.sin(r2), ey + 6.8 * math.cos(r2)
    gx, gy = fx + 1.7 * math.sin(r2), fy + 1.7 * math.cos(r2)
    up = cap(sx, sy, 2.4, ex, ey, 1.9); fo = cap(ex, ey, 1.9, fx, fy, 1.7); fi = ell(gx, gy, 2.4, 2.3); m = up | fo | fi
    pal = 'red' if near else 'dkred'; paint(m, pal, back=2 if near else 1)
    if wrist and near:
        n = math.hypot(fx - ex, fy - ey)
        for (x, y) in fo:
            t = ((x + .5 - ex) * (fx - ex) + (y + .5 - ey) * (fy - ey)) / (n * n)
            if 0.5 <= t <= 0.85: grid[y][x] = G[1] if (x, y - 1) not in fo else G[2] if (x, y + 1) not in fo else G[0]
        for (x, y) in fi:
            if (x + 1, y) not in fi and grid[y][x] and grid[y][x] != OUT: grid[y][x] = R[2]
    if near: sep(m)
    return m

# ---------------- one picture
def frame(by, hy, near_leg, far_leg, near_arm, far_arm, lean=0.0, tx=0):
    """by: the body's height offset (+ = down); hy: the head's extra offset; legs = (ankle x, ankle y, foot pitch); arms = (upper, forearm angle);
    lean: how far the top of the body is bent forward (px); tx: the whole upper body slides forward or back (px). The feet stay where the ground is: only the hips move."""
    global grid
    grid = newgrid()
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31, 15.5 + by
    hx = tx + round(lean * (33 - 7) / 31)
    arm(sx - 2.4, sy, far_arm[0], far_arm[1], False, wrist=False)
    leg(31.8 + tx, 33 + by, far_leg[0], far_leg[1], far_leg[2], False)
    blit(shear(TORSO, lean), tx, by)
    leg(34 + tx, 33 + by, near_leg[0], near_leg[1], near_leg[2], True)
    arm(sx, sy, near_arm[0], near_arm[1], True)
    blit(HEAD, hx, by + hy); sep(shift(HMASK, hx, by + hy))
    boots = set()
    for y in range(H):
        for x in range(W):
            if grid[y][x] in set(R + DK) and y >= 48 and grid[y][x] is not None: pass
    filled = {(x, y) for y in range(H) for x in range(W) if grid[y][x]}
    for (x, y) in filled:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if (nx, ny) not in filled and 0 <= nx < W and 0 <= ny < H: grid[ny][nx] = OUT
    return grid

def smooth(u): return u * u * (3 - 2 * u)
def idle(i):      # a ready bounce: the knees dip twice in the loop, the fists float on their own slower beat, his weight rocks a little from foot to foot (every one of the 16 pictures is different)
    ph = i / 16; b = 0.5 - 0.5 * math.cos(2 * math.pi * 2 * ph); by = round(b * 1.6); T = 2 * math.pi
    n = (12 + 5 * math.sin(T * ph + 0.5), 122 + 7 * math.sin(T * 2 * ph + 1.0)); f = (4 + 4 * math.sin(T * ph + 2.5), 150 + 6 * math.sin(T * 2 * ph + 2.0))
    rock = 0.7 * math.sin(T * ph)
    return frame(by, 0, (39.2 + rock, 55, 0), (29.2 - rock, 55, 0), n, f)
def walk(i, N=10, S=14.0):
    ph = i / N; cx = 34.2; T = 2 * math.pi
    def foot(p):                                  # (ankle x, ankle y, pitch) of a foot at phase p (0 - 1): 0 - 0.5 planted (moves back), 0.5 - 1 swinging
        p %= 1.0
        if p < 0.5: return (cx + 3 + S / 2 - S * (p / 0.5), 55, 0)
        u = (p - 0.5) / 0.5; lift = 4.6 * math.sin(math.pi * u) ** 0.85
        return (cx + 3 - S / 2 + S * smooth(u), 55 - lift, round((0.5 - u) * 4))
    n, f = foot(ph), foot(ph + 0.5)
    step = math.cos(T * 2 * ph)                                           # +1 = both feet on the floor (the heel strike), -1 = one foot under him
    by = round(1 + step)                                                  # the whole body dips 2 px at the heel strike and rises over the planted foot
    hy = -1 if by == 2 else 0                                             # the head stays up a little when the body dips (it is steadier than the chest)
    lean = 2.4 + 1.2 * math.cos(T * 2 * ph - 0.7)                         # the chest leans forward, a little more at the push-off
    tx = round(0.9 * math.cos(T * 2 * ph - 0.9))                          # the body surges forward and back a pixel with each step
    sw = math.sin(T * ph)                                                 # arm swing: the near arm goes opposite to the near leg; the elbow bends more when the arm is forward
    na = (-sw * 30 + 4, -sw * 30 + 4 + 58 + 28 * max(0, -sw)); fa = (sw * 30 + 4, sw * 30 + 4 + 58 + 28 * max(0, sw))
    return frame(by, hy, n, f, na, fa, lean, tx)

def arm_mask(sx, sy, a1, a2):
    r1, r2 = math.radians(a1), math.radians(a2); ex, ey = sx + 7.9 * math.sin(r1), sy + 7.9 * math.cos(r1); fx, fy = ex + 6.8 * math.sin(r2), ey + 6.8 * math.cos(r2)
    return cap(sx, sy, 2.4, ex, ey, 1.9) | cap(ex, ey, 1.9, fx, fy, 1.7) | ell(fx + 1.7 * math.sin(r2), fy + 1.7 * math.cos(r2), 2.4, 2.3), (fx + 1.7 * math.sin(r2), fy + 1.7 * math.cos(r2))
BL_N, BL_NEAR, BL_FAR = 8, [(12, 122), (44, 92), (26, 165), (-4, 138)], [(4, 150), (36, 112), (14, 172), (-10, 150)]
def block(i):      # SUPER-SPEED BLOCK (the BARRAGE): his idle stance, but his arms are a blur: the arm is in a new guard every picture (high, forward, low, across) and the last three are still there, fading: translucent red copies, white speed streaks behind the fists, gold sparks round the hands
    ph = i / BL_N; lean = 1.6; by = round(0.5 + 0.5 * math.sin(2 * math.pi * 2 * ph)); n = BL_NEAR[i % 4]; f = BL_FAR[(i + 2) % 4]
    g = frame(by, 0, (39.6, 55, 0), (28.8, 55, 0), n, f, lean, 0)
    sx, sy = 33.8 + lean * (33 - 15.5) / 31, 15.5 + by
    def ghost(m, rgb, a):
        for (x, y) in m:
            if 0 <= x < W and 0 <= y < H and g[y][x] is None: g[y][x] = '#%02x%02x%02x%02x' % (rgb + (a,))
    for back, a in ((3, 120), (2, 165), (1, 215)):      # (the three guards before this one, the oldest the faintest)
        ghost(arm_mask(sx - 2.4, sy, *BL_FAR[(i + 2 - back) % 4])[0], (232, 70, 62), a)
        ghost(arm_mask(sx, sy, *BL_NEAR[(i - back) % 4])[0], (255, 98, 78), a)
    fx, fy = arm_mask(sx, sy, *n)[1]
    for k, a in ((1, 255), (2, 235), (3, 190), (4, 140), (5, 90)):      # (white speed streaks trailing behind the near fist)
        for dy in (-1, 1):
            x, y = round(fx) - 3 - k * 2, round(fy) + dy * 2 + (i % 2)
            for dx in (0, 1):
                if 0 <= x + dx < W and 0 <= y < H and g[y][x + dx] is None: g[y][x + dx] = '#ffffff%02x' % a
    seed = i * 7 + 3
    for k in range(5):      # (gold sparks round his hands)
        seed = (seed * 1103515245 + 12345) & 0x7fffffff; x = 34 + (seed >> 8) % 15; seed = (seed * 1103515245 + 12345) & 0x7fffffff; y = 11 + (seed >> 8) % 20
        for (dx, dy) in ((0, 0),) + (((1, 0), (0, 1)) if k % 2 == 0 else ()):
            if 0 <= x + dx < W and 0 <= y + dy < H and g[y + dy][x + dx] is None: g[y + dy][x + dx] = '#ffe98a' + ('f0' if k % 2 == 0 else 'b4')
    return g

def sheet(frames):
    im = Image.new('RGBA', (W * len(frames), H), (0, 0, 0, 0))
    for k, g in enumerate(frames):
        for y in range(H):
            for x in range(W):
                c = g[y][x]
                if c and 0 <= x - 3 and y + 1 < H: im.putpixel((k * W + x - 3, y + 1), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (int(c[7:9], 16) if len(c) == 9 else 255,))      # (3 columns to the left: his middle on column 32; one row down: his soles on row 62)
    return im
if __name__ == '__main__':
    fr = [idle(i) for i in range(16)] + [walk(i) for i in range(10)] + [block(i) for i in range(BL_N)]
    im = sheet(fr); im.save(sys.argv[1] if len(sys.argv) > 1 else 'flash_sheet.png')
    pv = sys.argv[2] if len(sys.argv) > 2 else None
    if pv:
        s = 4; big = Image.new('RGB', (W * s * 13, H * s * 3), (36, 38, 60))
        for k in range(len(fr)):
            c = im.crop((k * W, 0, k * W + W, H)).resize((W * s, H * s), Image.NEAREST); big.paste(c, ((k % 13) * W * s, (k // 13) * H * s), c)
        big.save(pv)
