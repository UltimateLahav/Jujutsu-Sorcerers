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
def arm(sx, sy, a1, a2, near, wrist=True, palm=False):
    """shoulder, upper arm angle a1 and forearm angle a2 (degrees from straight down, + = forward). Returns its mask"""
    r1, r2 = math.radians(a1), math.radians(a2); ex, ey = sx + 7.9 * math.sin(r1), sy + 7.9 * math.cos(r1); fx, fy = ex + 6.8 * math.sin(r2), ey + 6.8 * math.cos(r2)
    gx, gy = fx + 1.7 * math.sin(r2), fy + 1.7 * math.cos(r2)
    up = cap(sx, sy, 2.4, ex, ey, 1.9); fo = cap(ex, ey, 1.9, fx, fy, 1.7); fi = ell(gx, gy - 0.4, 1.7, 3.0) if palm else ell(gx, gy, 2.4, 2.3); m = up | fo | fi      # (palm: an open hand held up flat, facing the enemy)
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

def kleg(hx, hy, ax, ay):
    """the near leg in a kick: the boot is drawn along the shin (the sole forward), not hanging down"""
    kx, ky = ik(hx, hy, ax, ay); thigh = cap(hx, hy, 3.4, kx, ky, 2.5); shin = cap(kx, ky, 2.5, ax, ay, 1.9); lg = thigh | shin
    paint(lg, 'red', back=2)
    n = math.hypot(ax - kx, ay - ky) or 1; ux, uy = (ax - kx) / n, (ay - ky) / n
    boot = cap(ax - ux * 4.8, ay - uy * 4.8, 2.3, ax + ux * 3.4, ay + uy * 3.4, 2.6); paint(boot, 'gold', back=2)
    for (x, y) in boot:
        t = (x + .5 - ax) * ux + (y + .5 - ay) * uy
        if t > 4.0: grid[y][x] = G[3]      # (the sole)
        elif -2.2 < t < -1.2: grid[y][x] = G[1]      # (the lit cuff)
    sep(boot | lg)
    return boot, lg

# ---------------- one picture
def frame(by, hy, near_leg, far_leg, near_arm, far_arm, lean=0.0, tx=0, palm=False, kick=False, ol=True):
    """by: the body's height offset (+ = down); hy: the head's extra offset; legs = (ankle x, ankle y, foot pitch); arms = (upper, forearm angle);
    lean: how far the top of the body is bent forward (px); tx: the whole upper body slides forward or back (px). The feet stay where the ground is: only the hips move."""
    global grid
    grid = newgrid()
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31, 15.5 + by
    hx = tx + round(lean * (33 - 7) / 31)
    arm(sx - 2.4, sy, far_arm[0], far_arm[1], False, wrist=False, palm=palm)
    leg(31.8 + tx, 33 + by, far_leg[0], far_leg[1], far_leg[2], False)
    blit(shear(TORSO, lean), tx, by)
    if kick: kleg(34 + tx, 33 + by, near_leg[0], near_leg[1])
    else: leg(34 + tx, 33 + by, near_leg[0], near_leg[1], near_leg[2], True)
    arm(sx, sy, near_arm[0], near_arm[1], True, palm=palm)
    blit(HEAD, hx, by + hy); sep(shift(HMASK, hx, by + hy))
    boots = set()
    for y in range(H):
        for x in range(W):
            if grid[y][x] in set(R + DK) and y >= 48 and grid[y][x] is not None: pass
    if ol: outline(grid)
    return grid
def outline(g):      # (the dark 1 px edge round everything that is drawn)
    filled = {(x, y) for y in range(H) for x in range(W) if g[y][x]}
    for (x, y) in filled:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if (nx, ny) not in filled and 0 <= nx < W and 0 <= ny < H: g[ny][nx] = OUT

def smooth(u): return u * u * (3 - 2 * u)
def idle(i):      # a ready bounce: the knees dip twice in the loop, the fists float on their own slower beat, his weight rocks a little from foot to foot (every one of the 16 pictures is different)
    ph = i / 16; b = 0.5 - 0.5 * math.cos(2 * math.pi * 2 * ph); by = round(b * 1.6); T = 2 * math.pi
    n = (12 + 5 * math.sin(T * ph + 0.5), 122 + 7 * math.sin(T * 2 * ph + 1.0)); f = (4 + 4 * math.sin(T * ph + 2.5), 150 + 6 * math.sin(T * 2 * ph + 2.0))
    rock = 0.7 * math.sin(T * ph)
    return frame(by, 0, (39.2 + rock, 55, 0), (29.2 - rock, 55, 0), n, f)
def walk(i, N=10, S=21.0):
    ph = i / N; cx = 34.2; T = 2 * math.pi
    def foot(p):                                  # (ankle x, ankle y, pitch) of a foot at phase p (0 - 1): 0 - 0.5 planted (moves back), 0.5 - 1 swinging
        p %= 1.0
        if p < 0.5: return (cx + 3 + S / 2 - S * (p / 0.5), 55, 0)
        u = (p - 0.5) / 0.5; lift = 8.5 * math.sin(math.pi * u) ** 0.85
        return (cx + 3 - S / 2 + S * smooth(u), 55 - lift, round((0.5 - u) * 4))
    n, f = foot(ph), foot(ph + 0.5)
    step = math.cos(T * 2 * ph)                                           # +1 = both feet on the floor (the heel strike), -1 = one foot under him
    by = round(3.5 + 1.5 * step)                                          # (v1.288 a RUN, 3 x the speed: the whole body dips 5 px at the heel strike and rises 2 px over the planted foot)
    hy = -1 if by == 5 else 0                                             # the head stays up a little when the body dips (it is steadier than the chest)
    lean = 4.6 + 1.4 * math.cos(T * 2 * ph - 0.7)                         # the chest leans well forward, a little more at the push-off
    tx = round(1.2 * math.cos(T * 2 * ph - 0.9))                          # the body surges forward and back a pixel with each step
    sw = math.sin(T * ph)                                                 # arm swing: the near arm goes opposite to the near leg; the elbow bends more when the arm is forward
    na = (-sw * 52 + 2, -sw * 52 + 2 + 84 + 12 * max(0, -sw)); fa = (sw * 52 + 2, sw * 52 + 2 + 84 + 12 * max(0, sw))      # (the arms pump: the elbows bent, 52 degrees each way)
    return frame(by, hy, n, f, na, fa, lean, tx)

BL_N = 8       # the BLOCK REACTION (v1.286): his idle stance, and when a blow is blocked the bottom (near) arm comes forward flat to take it, yellow action lines on that arm (0 - 1 on its way, 2 - 3 the blow lands: a flash of lightning, 4 - 5 held, 6 - 7 back)
YEL, YEL_L, YEL_D = '#ffe14a', '#fff9b0', '#d9a40e'
def line(g, x0, y0, x1, y1, col, over=False):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for k in range(n + 1):
        x, y = round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)
        if 0 <= x < W and 0 <= y < H and (over or g[y][x] in (None, OUT)): g[y][x] = col
def bolt(g, x0, y0, ang, ln, flip, spread=44):
    """a jagged yellow lightning line from (x0, y0) going out at ang degrees (0 = right, -90 = up): it zig-zags +- 44 degrees, a bright core and a darker edge"""
    pts = [(x0, y0)]; x, y = x0, y0; steps = max(2, round(ln / 4)); st = ln / steps
    for k in range(steps):
        a = math.radians(ang + (spread if (k + flip) % 2 == 0 else -spread)); x += math.cos(a) * st; y += math.sin(a) * st; pts.append((x, y))
    for (ax, ay), (bx, by) in zip(pts, pts[1:]): line(g, round(ax), round(ay) + 1, round(bx), round(by) + 1, YEL_D)      # (the darker edge, one pixel under the line)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]): line(g, round(ax), round(ay), round(bx), round(by), YEL)
    for (px, py) in pts[1::2]:
        if 0 <= round(px) < W and 0 <= round(py) < H and g[round(py)][round(px)] in (None, OUT, YEL, YEL_D): g[round(py)][round(px)] = YEL_L
def hand_point(sx, sy, a1, a2):
    r1, r2 = math.radians(a1), math.radians(a2); ex, ey = sx + 7.9 * math.sin(r1), sy + 7.9 * math.cos(r1)
    return ex + 8.4 * math.sin(r2), ey + 8.4 * math.cos(r2), ex, ey
RX = ((26, 112), (38, 100), (46, 92), (48, 90), (46, 92), (44, 94), (32, 106), (20, 116))      # (the bottom arm's upper arm / forearm angles in the 8 pictures: from the guard to flat forward and back)
RL = (15, 11, 9, 9, 6, 5, 3, 0)      # (how long the yellow action lines are in each picture)
def block(i):
    lean = 1.6; imp = i in (2, 3); a1, a2 = RX[i]; tx = -1 if i in (2, 3, 4) else 0; by = (0, 0, 1, 1, 1, 0, 0, 0)[i]
    n = (a1, a2); f = (6 + (i % 3), 150 - 2 * (i % 2))      # (the far arm stays up in its guard)
    g = frame(by, 0, (39.6, 55, 0), (28.8, 55, 0), n, f, lean, tx, palm=a1 >= 38)
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31, 15.5 + by
    hx, hy, ex, ey = hand_point(sx, sy, a1, a2); hx, hy, ex, ey = round(hx), round(hy), round(ex), round(ey)
    L = RL[i]
    if L:      # (yellow action lines on the bottom arm: streaks above and below it that trail behind the hand, and a bright dash along the arm itself while it moves)
        for k, dy in enumerate((-6, -4, 4, 6)):
            x1 = hx + 1 - (k % 2) * 2; x0 = x1 - L + (3 if k in (0, 3) else 0)
            line(g, x0, hy + dy, x1, hy + dy, YEL if k % 2 == 0 else YEL_L, over=True)
            if k % 2: line(g, x0 + 2, hy + dy + (1 if dy > 0 else -1), x1 - 2, hy + dy + (1 if dy > 0 else -1), YEL_D, over=True)
        if i < 4: line(g, ex + 3, hy, hx - 3, hy, YEL_L, over=True)
    if imp:      # (the blow lands: lightning flies off the hand)
        for k, a in enumerate((-95, -45, 5, 55, 100)): bolt(g, hx + 2, hy, a + ((i * 17 + k * 29) % 21) - 10, 9 + (i + k) % 3, (i + k) % 2)
    return g

# ---------------- v1.287 THE M1: RIGHT HOOK, LEFT HOOK, KICK, BARRAGE (20 punches), UPPERCUT
RH_N, LH_N, KI_N, BA_N, UP_N = 5, 5, 6, 4, 6
def trail(g, x1, y, L, col=YEL, gap=0):      # (a yellow speed line behind the fist, in the empty air only)
    line(g, x1 - L - gap, y, x1 - gap, y, col)
STAND = ((39.6, 55, 0), (28.8, 55, 0)); GUARD = ((14, 124), (6, 150))
def hook(i, far):
    """five pictures: wind-up, swing, IMPACT (the fist at the head), follow-through, back; far = the left hook (the far arm)"""
    ar = ((-30, 60), (52, 100), (92, 128), (98, 134), (40, 112))[i]; lean = (-0.5, 1.5, 3.2, 3.6, 1.6)[i]; tx = (-1, 0, 2, 2, 0)[i]; by = (0, 0, 1, 1, 0)[i]
    nl, fl = STAND; nl = (nl[0] + (0, 0.6, 1.8, 1.8, 0.6)[i], 55, 0); fl = (fl[0] - (0, 0.4, 1.0, 1.0, 0.4)[i], 55, 2 if i in (2, 3) else 0)
    na, fa = (GUARD[0], ar) if far else (ar, GUARD[1])
    g = frame(by, 0, nl, fl, na, fa, lean, tx)
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31 - (2.4 if far else 0), 15.5 + by
    hx, hy, ex, ey = hand_point(sx, sy, *ar); hx, hy = round(hx), round(hy)
    if i in (1, 2, 3):
        for k, dy in enumerate((-3, 0, 3)): trail(g, hx - 3, hy + dy, (9, 12, 7)[i - 1] - 2 * (k % 2), YEL if k % 2 == 0 else YEL_L, k % 2)
    return g
def kick(i):
    """six pictures: chamber, strike, IMPACT (the leg straight out at the waist), hold, pull back, set down"""
    ank = ((38.5, 46.5), (52.0, 36.0), (56.0, 34.0), (55.0, 34.5), (45.0, 42.0), (40.0, 50.0))[i]; lean = (-0.6, -1.8, -2.4, -2.4, -1.2, -0.3)[i]
    g = frame(0, 0, (ank[0], ank[1], 0), (28.2, 55, 0), (14, 124), (6, 150), lean, 0, kick=i < 5) if i < 5 else frame(0, 0, (39.6, 55, 0), (28.8, 55, 0), (14, 124), (6, 150), lean, 0)
    if i in (1, 2):
        for k, dy in enumerate((-4, 0, 4)): trail(g, round(ank[0]) - 5, round(ank[1]) + dy, (8, 11)[i - 1], YEL if k % 2 == 0 else YEL_L)
    return g
def barrage(i):
    """four pictures that are shown five times in turn (20 punches in 0.5 s): right fist out, left fist out, right (a bit higher), left (a bit higher); yellow speed lines behind the fist and in front of the body"""
    right = i % 2 == 0; hi = i >= 2; ar = (84 + 4 * hi, 92 + 8 * hi); by = 1 if hi else 0; lean = 3.0 + hi * 0.4
    na, fa = (ar, (20, 128)) if right else ((22, 122), ar)
    g = frame(by, 0, (40.4, 55, 0), (28.0, 55, 0), na, fa, lean, 1)
    sx, sy = 33.8 + 1 + lean * (33 - 15.5) / 31 - (0 if right else 2.4), 15.5 + by
    hx, hy, ex, ey = hand_point(sx, sy, *ar); hx, hy = round(hx), round(hy)
    for k, dy in enumerate((-6, -4, 4, 6)): trail(g, hx - 3 + (k % 2), hy + dy, 8 + 3 * (k % 2) + 2 * hi, YEL if k % 2 == 0 else YEL_L)
    return g
def upper(i):
    """six pictures: crouch and wind up, drive, IMPACT (the fist up at the chin), follow-through, settle, back"""
    ar = ((-25, 15), (25, 70), (62, 176), (72, 170), (52, 142), (26, 116))[i]; by = (3, 2, 0, 0, 1, 0)[i]; lean = (-0.4, 1.0, 2.6, 3.0, 1.6, 0.6)[i]; tx = (-1, 0, 1, 1, 0, 0)[i]
    nl = (39.6 + (0, 0.5, 1.8, 1.8, 0.6, 0)[i], 55, 0); fl = (28.8 - (0.5, 0.8, 1.2, 1.2, 0.6, 0)[i], 55, 3 if i in (2, 3) else 0)
    g = frame(by, 0, nl, fl, ar, GUARD[1], lean, tx)
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31, 15.5 + by
    hx, hy, ex, ey = hand_point(sx, sy, *ar); hx, hy = round(hx), round(hy)
    if i in (1, 2, 3):
        for k, dx in enumerate((-3, 0, 3)): line(g, hx + dx - 2, hy + 6 + (k % 2), hx + dx - 2 - (k % 2), hy + 12 + 2 * (k % 2) + 2 * (i == 2), YEL if k % 2 == 0 else YEL_L)
    if i == 2: bolt(g, hx + 2, hy - 2, -60, 7, 0); bolt(g, hx + 3, hy, -10, 7, 1)
    return g

# ---------------- v1.288 THE DASH: a sprint far forward, arms swept back, yellow lightning rods behind him
DS_N = 6
def rods_dense(g, i, fade=1.0):
    """v1.290 BLITZ: his whole back is filled with yellow lightning rods: nine zig-zag bolts (a different set every picture) and six straight rods from the top of his head to his heels"""
    n = max(2, round(9 * fade))
    for k in range(n):
        y = 8 + k * 5 + ((i * 7 + k * 3) % 5) - 2; bolt(g, 22 - (i + k) % 4 * 2, y, 180, 14 + (i * 3 + k * 5) % 6, (i + k) % 2, 18)
    for k, y in enumerate((14, 21, 30, 38, 46, 52)[:max(1, round(6 * fade))]):
        y += ((i * 5 + k * 3) % 5) - 2; x1 = 21 - (i + k) % 3 * 2; line(g, x1 - 12 - (i + 2 * k) % 5, y, x1, y, YEL_L if k % 2 else YEL); line(g, x1 - 9, y + 1, x1 - 2, y + 1, YEL_D)

def dash(i, dense=False):
    """six pictures spread over the dash: the start (crouched, both feet down) and a flying stride that changes legs every picture; yellow rods trail behind"""
    lean = (4.0, 7.0, 7.4, 7.0, 7.4, 7.0)[i]; by = (4, 4, 3, 4, 3, 4)[i]; tx = (0, 2, 3, 2, 3, 2)[i]
    legs = (((40.0, 55, 0), (27.0, 55, 2)), ((49.0, 47.0, 0), (19.0, 53.5, 3)), ((36.0, 50.5, 0), (31.0, 51.5, 2)), ((21.0, 53.0, 3), (47.0, 46.0, 0)), ((49.0, 47.0, 0), (19.0, 53.5, 3)), ((21.0, 53.0, 3), (47.0, 46.0, 0)))[i]
    na, fa = (((-30, -5), (-62, -38)), ((-48, -20), (-70, -52)), ((-55, -30), (-66, -45)), ((-70, -50), (-52, -28)), ((-62, -38), (-70, -52)), ((-70, -50), (-58, -34)))[i]
    g = frame(by, 0, legs[0], legs[1], na, fa, lean, tx)
    if i > 0 and dense: rods_dense(g, i)
    elif i > 0:      # (yellow lightning rods behind him: two zig-zag bolts and three straight rods, a different set every picture)
        for k, y in enumerate((17, 28, 41)):
            y += ((i * 5 + k * 7) % 7) - 3; bolt(g, 21 - (i + k) % 3 * 2, y, 180, 15 + (i * 3 + k) % 4, (i + k) % 2, 20)
        for k, y in enumerate((22, 35)):
            y += ((i * 3 + k * 5) % 5) - 2; x1 = 19 - (i + k) % 2 * 3; line(g, x1 - 10 - (i + k) % 3, y, x1, y, YEL_L if k else YEL); line(g, x1 - 8, y + 1, x1 - 2, y + 1, YEL_D)
    return g

# ---------------- v1.289 JUMP, CROUCH, CROUCH WALK, CROUCH JUMP (the spring) and JUMP TO CROUCH (the landing)
JP_N, CR_N, CI_N, CW_N, CJ_N, JC_N = 12, 5, 12, 8, 5, 5
CROUCH_BY = 9      # (how far the hips are down in a full crouch)
CARM = ((28, 112), (10, 142))      # (the fists of the crouch guard)
def fjump(i):
    """twelve pictures spread over the whole jump (the game lifts him; these are his poses): the load, the push-off, the rise, the tuck at the top, the fall, the touch-down and the knees taking it"""
    P = ((4, 1.0, (39.6, 55, 0), (28.8, 55, 0), (-20, 40), (-30, 30)), (0, 2.0, (38.0, 55, 2), (30.0, 55, 3), (55, 120), (40, 100)), (0, 2.0, (38.5, 52.5, 0), (30.5, 53.5, 1), (60, 150), (45, 130)),
         (0, 1.6, (40.0, 49.0, 0), (32.0, 50.0, 0), (65, 160), (50, 140)), (0, 1.2, (41.0, 46.5, 0), (33.0, 47.5, 0), (60, 155), (50, 145)), (0, 0.8, (41.0, 45.0, 0), (33.0, 46.0, 0), (50, 140), (45, 135)),
         (0, 0.8, (41.0, 45.0, 0), (33.0, 46.0, 0), (45, 130), (40, 125)), (0, 1.0, (40.0, 47.0, 0), (32.0, 48.0, 0), (40, 120), (35, 110)), (0, 1.4, (39.5, 50.5, 0), (30.0, 51.5, 0), (45, 115), (30, 100)),
         (0, 1.6, (39.6, 53.5, -2), (29.0, 54.5, 0), (50, 100), (25, 90)), (3, 1.0, (39.6, 55, 0), (28.8, 55, 0), (25, 100), (15, 90)), (4, 0.6, (39.6, 55, 0), (28.8, 55, 0), (20, 100), (10, 95)))[i]
    return frame(P[0], 0, P[2], P[3], P[4], P[5], P[1], 0)
def fcr(i):      # standing -> crouch (5 pictures; the same backwards stands him up)
    return frame((2, 4, 6, 8, CROUCH_BY)[i], 0, (39.6, 55, 0), (28.8, 55, 0), (20 + 2 * i, 118 - 2 * i), (6, 146 - i), (0.6, 1.4, 2.4, 3.4, 4.0)[i], 0)
def fci(i):      # the crouch idle: a loop of 12, he breathes (the hips rise and fall a pixel) and the fists float
    T = 2 * math.pi; ph = i / CI_N; by = CROUCH_BY + round(math.sin(T * ph)); sw = math.sin(T * ph + 0.6)
    return frame(by, 0, (39.6 + 0.4 * math.sin(T * ph), 55, 0), (28.8, 55, 0), (CARM[0][0] + 3 * sw, CARM[0][1] + 4 * sw), (CARM[1][0] + 2 * sw, CARM[1][1] + 4 * math.sin(T * ph + 1.6)), 4.0 + 0.3 * sw, 0)
def fcw(i, N=CW_N, S=8.6):      # the crouch walk: low, a short stride, the hips hardly bob
    ph = i / N; cx = 34.2; T = 2 * math.pi
    def foot(p):
        p %= 1.0
        if p < 0.5: return (cx + 3 + S / 2 - S * (p / 0.5), 55, 0)
        u = (p - 0.5) / 0.5; return (cx + 3 - S / 2 + S * smooth(u), 55 - 3.2 * math.sin(math.pi * u) ** 0.85, 0)
    n, f = foot(ph), foot(ph + 0.5); by = CROUCH_BY + round(0.8 * math.cos(T * 2 * ph)); sw = math.sin(T * ph)
    return frame(by, 0, n, f, (CARM[0][0] - 6 * sw, CARM[0][1] - 4 * sw), (CARM[1][0] + 6 * sw, CARM[1][1] + 4 * sw), 4.0, 0)
def fcj(i):      # the crouch jump spring: from the crouch the legs drive, the arms swing up and he is stretched out
    ar = (((10, 100), (4, 130)), ((40, 130), (20, 135)), ((60, 155), (40, 150)), ((65, 165), (50, 155)), ((60, 155), (45, 145)))[i]
    return frame((8, 5, 2, 0, 0)[i], 0, ((39.6, 55, 0), (39.6, 55, 1), (38.5, 55, 3), (38.0, 54.5, 3), (38.5, 52.5, 0))[i], ((28.8, 55, 0), (29.5, 55, 1), (30.0, 55, 3), (30.0, 54.5, 3), (30.5, 53.5, 1))[i], ar[0], ar[1], (3.5, 2.5, 1.5, 1.0, 1.0)[i], 0)
def fjc(i):      # the landing into a crouch: from the touch-down the knees give way into the crouch idle
    return frame((3, 6, 8, CROUCH_BY, CROUCH_BY)[i], 0, (39.6, 55, 0), (28.8, 55, 0), ((24, 100), (26, 106), (28, 110), CARM[0], CARM[0])[i], ((14, 92), (12, 120), (11, 135), CARM[1], CARM[1])[i], (1.0, 2.2, 3.2, 3.8, 4.0)[i], 0)

# ---------------- v1.290 BLITZ: the run-up (4 pictures, dense rods), the punch to the face (4), the zip past the enemy (2), the landing behind him (3)
BZR_N, BZP_N, BZS_N, BZL_N = 4, 4, 2, 3
def bz_burst(g, x, y, r):      # (the flash of the punch: eight spokes round the fist and a bright core)
    for k in range(8):
        a = math.radians(k * 45 + 22); L = r if k % 2 == 0 else r * 0.62
        line(g, round(x + math.cos(a) * 2), round(y + math.sin(a) * 2), round(x + math.cos(a) * L), round(y + math.sin(a) * L), YEL_L if k % 2 == 0 else YEL, over=True)
    for (dx, dy) in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        if 0 <= round(x) + dx < W and 0 <= round(y) + dy < H: g[round(y) + dy][round(x) + dx] = '#ffffff' if abs(dx) + abs(dy) < 2 else YEL_L
def bz_run(i):      # (a sprint, leaning well forward, the arms swept back, the back full of rods)
    return dash(1 + i, dense=True)
def bz_punch(i):
    ar = ((98, 108), (105, 115), (106, 116), (96, 106))[i]; lean = (8.0, 8.6, 8.8, 8.2)[i]; tx = (4, 5, 5, 4)[i]; by = 3
    g = frame(by, 0, (47.0, 54.5, 0), (17.0, 55, 3), ar, (-40, -20), lean, tx)
    sx, sy = 33.8 + tx + lean * (33 - 15.5) / 31, 15.5 + by; hx, hy, ex, ey = hand_point(sx, sy, *ar); hx, hy = round(hx), round(hy)
    rods_dense(g, 1 + i, 1.0)
    if i == 1: bz_burst(g, hx + 3, hy, 9)
    elif i == 2: bz_burst(g, hx + 3, hy, 12)
    elif i == 3: bz_burst(g, hx + 3, hy, 6)
    return g
def bz_pass(i):      # (zipping past him: stretched out, streaks across the body)
    g = frame(5, 0, ((49.0, 47.5, 0), (21.0, 53.0, 3))[i][0:3] if False else ((49.0, 47.5, 0), (21.0, 53.0, 3))[i], ((19.0, 53.5, 3), (47.0, 46.5, 0))[i], (-75, -55), (-62, -40), 9.4, 4)
    rods_dense(g, 5 + i, 1.0)
    for k, y in enumerate((19, 27, 35)): line(g, 14 + (i + k) % 3 * 3, y, 44 + (i * k) % 4, y, YEL_L if (k + i) % 2 else YEL, over=True)
    return g
def bz_land(i):      # (the braking behind him: skidding, arms out, then the ready stance)
    by, lean = (5, 6, 4)[i], (-1.0, 0.5, 1.5)[i]
    legs = (((46.0, 55, 0), (20.0, 55, 0)), ((43.0, 55, 0), (23.0, 55, 0)), ((39.6, 55, 0), (28.8, 55, 0)))[i]
    arms = (((60, 100), (-30, -10)), ((40, 80), (-20, 10)), (GUARD[0], GUARD[1]))[i]
    g = frame(by, 0, legs[0], legs[1], arms[0], arms[1], lean, 0)
    if i < 2: rods_dense(g, 9 + i, (0.6, 0.35)[i])
    return g

# ---------------- v1.291 BICYCLE KICK (a backflip kick: 8 pictures), AIR FLURRY (4 pictures, 200 punches in 0.4 s), SLIDE BACK (3 pictures)
BK_N, FU_N, SL_N = 8, 4, 3
def rotate(g, deg, p=(34.0, 33.0), q=(32.0, 30.0)):
    """a picture (before its outline) turned about p, with p put on q (nearest neighbour). deg > 0 is a BACKFLIP: the head goes back (to the left) and the feet come up in front of him"""
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); out = newgrid()
    for y in range(H):
        for x in range(W):
            dx, dy = x + .5 - q[0], y + .5 - q[1]; sx, sy = int(math.floor(dx * c - dy * s + p[0])), int(math.floor(dx * s + dy * c + p[1]))
            if 0 <= sx < W and 0 <= sy < H and g[sy][sx]: out[y][x] = g[sy][sx]
    return out
def rot_pt(x, y, deg, p=(34.0, 33.0), q=(32.0, 30.0)):      # (where a point of the upright picture ends up after rotate)
    a = math.radians(deg); dx, dy = x - p[0], y - p[1]
    return q[0] + dx * math.cos(a) + dy * math.sin(a), q[1] - dx * math.sin(a) + dy * math.cos(a)
def heal(g):
    """tidy a turned picture: fill the 1 px holes the turning leaves (a hole with three filled neighbours takes their commonest colour) and drop the loose specks"""
    out = [row[:] for row in g]
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            nb = [g[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if g[y + dy][x + dx]]
            if g[y][x] is None:
                if len(nb) >= 3: out[y][x] = max(set(nb), key=nb.count)
            elif not nb: out[y][x] = None
    return out
def bk(i):
    """the BICYCLE KICK: a backflip. load, leap (30 degrees), the legs stretch out (75), the KICK (115: the feet are up in front of him, a flash at the boot), on over the top (165), tucked (222, 295), reaching for the floor (345)"""
    th = (0, 30, 75, 115, 165, 222, 295, 345)[i]
    P = (((39.6, 55, 0), (28.8, 55, 0), (-40, -15), (-30, -5), 2.5, 6), ((38.0, 49.0, 0), (31.0, 50.0, 0), (55, 150), (40, 140), 1.0, 0), ((36.0, 55.2, 0), (31.5, 55.2, 0), (80, 160), (60, 150), 0.5, 0),
         ((36.5, 55.4, 0), (31.0, 55.4, 0), (100, 150), (70, 140), 0.0, 0), ((36.5, 55.4, 0), (31.0, 55.4, 0), (60, 120), (40, 100), 0.0, 0), ((39.5, 46.0, 0), (32.0, 47.0, 0), (70, 120), (50, 110), 0.5, 0),
         ((41.0, 44.0, 0), (33.0, 45.0, 0), (50, 100), (40, 90), 1.0, 0), ((39.6, 52.0, -2), (29.0, 53.0, 0), (30, 90), (15, 80), 1.0, 0))[i]
    g = frame(P[5], 0, P[0], P[1], P[2], P[3], P[4], 0, ol=False)
    if th: g = heal(rotate(g, th))
    if i in (2, 3, 4):      # (the yellow flash of the kick at the boot)
        fx, fy = rot_pt(36.5, 55.4, th); bz_burst(g, round(fx) + 2, round(fy) - 1, (5, 11, 6)[i - 2])
    outline(g)
    return g
def fu(i):
    """the AIR FLURRY: hanging in the air, legs tucked, the fists going so fast that there are ghost fists and speed lines in front of him and rods behind"""
    right = i % 2 == 0; hi = i >= 2; ar = (84 + 4 * hi, 92 + 8 * hi); lean = 4.0
    na, fa = (ar, (22, 125)) if right else ((24, 120), ar)
    g = frame(0, 0, (41.5, 45.5, 0), (33.5, 46.5, 0), na, fa, lean, 1)
    sx, sy = 33.8 + 1 + lean * (33 - 15.5) / 31 - (0 if right else 2.4), 15.5; hx, hy, ex, ey = hand_point(sx, sy, *ar); hx, hy = round(hx), round(hy)
    for k in range(4):      # (ghost fists: lighter red balls at other heights, in front)
        gx, gy = hx + 3 + (k * 5 + i * 3) % 9, hy + (k - 2) * 4 + (i % 2) * 2
        m = ell(gx, gy, 2.4, 2.1)
        for (x, y) in m:      # (a light red ball with a yellow edge: a fist that was there a moment ago)
            if 0 <= x < W and 0 <= y < H and g[y][x] in (None, OUT): g[y][x] = YEL if any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) else P['red'][1]
    for k, dy in enumerate((-9, -6, -3, 3, 6, 9)): trail(g, hx + 15 - (k % 2) * 2, hy + dy + (i % 2), 7 + (k + i) % 3 * 2, YEL if k % 2 == 0 else YEL_L)
    rods_dense(g, 3 + i, 0.55)
    return g
def sl(i):
    """SLIDING BACK after the BLITZ: he faces the way he ran but slides backward, leaning back, the feet skidding along the floor in front of him, arms out"""
    P = ((-5.0, 4, (48.0, 55, -3), (35.0, 55, -2), (45, 70), (20, 50)), (-3.5, 3, (45.0, 55, -2), (33.0, 55, -1), (35, 60), (10, 40)), (-1.0, 1, (41.0, 55, 0), (30.0, 55, 0), GUARD[0], GUARD[1]))[i]
    return frame(P[1], 0, P[2], P[3], P[4], P[5], P[0], 0)

# ---------------- v1.292 SLIDE KICK (forward + BLUE on the ground: 8 pictures) and AIR KICK (forward + BLUE in the air: 4 pictures)
SK_N, AK_N = 8, 4
def turned(i, th, q, near, far, na, fa, by=0, lean=0.0, kick=True):      # (an upright pose turned about his hips by th degrees, the hips put on q)
    g = frame(by, 0, near, far, na, fa, lean, 0, kick=kick, ol=False)
    return heal(rotate(g, th, q=q)) if th else g
def sk(i):
    """the SLIDE KICK: he drops (0), leans back (1), slides on his back and hip with the near leg stretched out in front, the sole forward (2), the kick lands (3, a flash at the boot), the slide slows (4), he rises (5, 6) and is ready again (7)"""
    near = ((45.0, 49.0, 0), (38.5, 55.0, 0), (36.5, 55.4, 0), (36.5, 55.4, 0), (36.5, 55.4, 0), (39.0, 51.0, 0), (39.6, 55, 0), (39.6, 55, 0))[i]
    far = ((30.0, 53.0, 0), (31.0, 50.0, 0), (30.5, 48.0, 0), (30.5, 48.0, 0), (31.0, 49.5, 0), (30.0, 50.0, 0), (28.8, 55, 0), (28.8, 55, 0))[i]
    na = ((-50, -30), (-60, -45), (-62, -48), (-62, -48), (-48, -32), (20, 60), (24, 100), GUARD[0])[i]
    fa = ((80, 120), (45, 65), (50, 72), (52, 75), (45, 62), (60, 90), (8, 140), GUARD[1])[i]
    th = (24, 50, 68, 70, 62, 34, 10, 0)[i]; q = ((33, 40), (33, 47), (33, 52), (33, 52), (33, 51), (33, 42), (33, 34), None)[i]; by = (6, 3, 0, 0, 0, 0, 7, 3)[i]
    if i == 7: return frame(by, 0, near, far, na, fa, 2.0, 0)
    g = turned(i, th, q, near, far, na, fa, by=by, lean=0.0, kick=i < 5)
    if i in (1, 2, 3, 4):      # (yellow speed lines along the floor behind him and a few rods)
        for k, y in enumerate((44, 49, 54, 58)): trail(g, 22 - (k * 2 + i) % 5, y + (i % 2), 9 + (k * 3 + i * 2) % 7, YEL if (k + i) % 2 == 0 else YEL_L)
        if i >= 2: bolt(g, 9, 44, 180, 11, i, 18); bolt(g, 11, 56, 180, 9, i + 1, 18)
    if i == 3:
        fx, fy = rot_pt(36.5, 55.4, th, q=q); bz_burst(g, round(fx) + 2, round(fy) - 1, 10)
    outline(g)
    return g
def ak(i):
    """the AIR KICK: the knee is up (0), then he shoots forward and down with the near leg straight out in front and the body leaning back (1), the boot hits (2, 3: a big flash), the yellow lines trail behind him along the way he came"""
    near = ((38.5, 46.5, 0), (36.5, 55.4, 0), (36.5, 55.4, 0), (36.5, 55.4, 0))[i]
    far = ((31.0, 48.0, 0), (31.5, 48.5, 0), (31.0, 50.0, 0), (31.0, 50.0, 0))[i]
    na = (GUARD[0], (-30, -10), (-50, -30), (-52, -32))[i]; fa = (GUARD[1], (80, 100), (-30, -10), (-32, -12))[i]
    th = (14, 48, 62, 65)[i]
    g = turned(i, th, (33, 32), near, far, na, fa, kick=True)
    if i >= 1:      # (speed lines trailing up and back, along the line of the dive)
        a = math.radians(-28)
        for k, (x0, y0) in enumerate(((14, 10), (9, 17), (19, 5), (6, 25), (22, 14))):
            L = 10 + (k * 3 + i * 2) % 8; line(g, x0, y0, round(x0 + math.cos(a + math.pi) * 0) , y0, YEL, False)
            line(g, x0, y0, x0 + L, y0 + round(L * 0.53), YEL if k % 2 == 0 else YEL_L)
        bolt(g, 12, 22, 210, 12, i, 16); bolt(g, 18, 12, 215, 11, i + 1, 16)
    if i in (2, 3):
        fx, fy = rot_pt(36.5, 55.4, th, q=(33, 32)); bz_burst(g, round(fx) + 2, round(fy) - 1, (12, 9)[i - 2])
    outline(g)
    return g

# ---------------- v1.293 HURT: five reactions of 6 - 8 pictures (the game picks one of ten at random, a heavy blow always the knock-down) and the K.O.
HU_N = {'hu': 6, 'hb': 6, 'hs': 6, 'hf': 8, 'hl': 6}; KO_N = 6
def hpic(kind, i):
    """HEAD SNAP (hu: the head and chest jerk back, the arms fly), DOUBLED OVER (hb: a gut punch), STAGGER (hs: he is pushed back a step), KNOCKED DOWN (hf: he falls on his back, lies, and gets up), LEGS BUCKLE (hl)"""
    GU = (GUARD[0], GUARD[1])
    if kind == 'hu':
        lean = (-2.5, -6.5, -7.0, -5.0, -2.5, -0.5)[i]; tx = (-1, -2, -2, -1, 0, 0)[i]; by = (0, 1, 1, 1, 0, 0)[i]
        na = ((30, 100), (-35, -10), (-45, -20), (-25, 0), (5, 60), GU[0])[i]; fa = ((10, 130), (-20, 40), (-30, 20), (-10, 60), (4, 130), GU[1])[i]
        g = frame(by, 0, ((39.6, 55, 0), (38.5, 55, 0), (37.5, 55, 0), (38.5, 55, 0), (39.6, 55, 0), (39.6, 55, 0))[i], ((28.8, 55, 0), (27.5, 55, 0), (26.5, 55, 0), (27.8, 55, 0), (28.8, 55, 0), (28.8, 55, 0))[i], na, fa, lean, tx)
        if i == 0: bz_burst(g, 44, 9, 5)
        return g
    if kind == 'hb':
        lean = (4.0, 8.0, 10.0, 10.0, 6.0, 2.0)[i]; tx = (-1, -2, -2, -2, -1, 0)[i]; by = (1, 4, 6, 6, 3, 0)[i]
        na = ((25, 110), (30, 120), (32, 125), (32, 125), (28, 115), GU[0])[i]; fa = ((15, 100), (20, 110), (22, 115), (22, 115), (18, 105), GU[1])[i]
        return frame(by, 0, ((39.6, 55, 0), (38.5, 55, 0), (38.0, 55, 0), (38.0, 55, 0), (38.8, 55, 0), (39.6, 55, 0))[i], ((28.8, 55, 0), (29.5, 55, 0), (30.0, 55, 0), (30.0, 55, 0), (29.2, 55, 0), (28.8, 55, 0))[i], na, fa, lean, tx)
    if kind == 'hs':
        lean = (-3.0, -5.0, -4.0, -3.0, -1.0, 0.0)[i]; tx = (-1, -3, -4, -4, -2, 0)[i]
        nl = ((39.6, 55, 0), (35.0, 52.5, 0), (29.0, 55, 0), (27.0, 55, 0), (30.0, 55, 0), (39.6, 55, 0))[i]; fl = ((28.8, 55, 0), (27.0, 55, 0), (23.0, 55, 0), (22.0, 55, 0), (26.0, 55, 0), (28.8, 55, 0))[i]
        na = ((50, 110), (70, 120), (65, 115), (55, 110), (30, 115), GU[0])[i]; fa = ((20, 100), (-20, 40), (-10, 50), (0, 70), (10, 120), GU[1])[i]
        return frame(0, 0, nl, fl, na, fa, lean, tx)
    if kind == 'hl':
        lean = (-1.0, 0.0, 1.0, 2.0, 1.0, 0.0)[i]; by = (2, 5, 8, 9, 5, 1)[i]
        return frame(by, 0, ((41.0, 55, 0), (42.0, 55, 0), (42.5, 55, 0), (42.5, 55, 0), (41.0, 55, 0), (39.6, 55, 0))[i], ((27.5, 55, 0), (26.5, 55, 0), (26.0, 55, 0), (26.0, 55, 0), (27.5, 55, 0), (28.8, 55, 0))[i],
                     ((40, 80), (35, 75), (30, 70), (30, 70), (25, 90), GU[0])[i], ((20, 60), (15, 55), (10, 50), (10, 50), (10, 80), GU[1])[i], lean, -1 if i in (1, 2, 3) else 0)
    # knocked down: 0 the blow, 1 - 3 falling back, 4 lying, 5 lying (a bounce), 6 sitting up, 7 on his feet
    th = (0, 25, 55, 80, 93, 91, 40, 0)[i]; q = (None, (36, 33), (35, 40), (34, 50), (36, 56), (36, 55), (36, 46), None)[i]      # (his head must stay right of column 3: the sheet drops the 3 columns on the left)
    na = ((30, 100), (-35, -10), (-60, -35), (-70, -50), (-80, -60), (-70, -50), (30, 70), GUARD[0])[i]; fa = ((10, 130), (-20, 40), (-40, 0), (-60, -20), (-70, -40), (-60, -30), (50, 90), GUARD[1])[i]
    near = ((39.6, 55, 0), (38.0, 55, 0), (37.0, 55, 0), (36.5, 55.2, 0), (36.5, 55.2, 0), (36.5, 55.2, 0), (38.5, 50, 0), (39.6, 55, 0))[i]; far = ((28.8, 55, 0), (30.0, 54, 0), (31.0, 52, 0), (32.0, 52, 0), (33.0, 52, 0), (33.0, 52, 0), (31.0, 48, 0), (28.8, 55, 0))[i]
    if th == 0: return frame(0 if i == 0 else 6, 0, near, far, na, fa, (-5.0 if i == 0 else 2.0), -1 if i == 0 else 0)
    g = turned(i, th, q, near, far, na, fa, kick=False); outline(g)
    return g
def ko(i):      # (the K.O.: the falling pictures of the knock-down, then he lies there)
    g = hpic('hf', (1, 2, 3, 4, 5, 4)[i])
    return g
HU_ORDER = ('hu', 'hb', 'hs', 'hf', 'hl')

def sheet(frames):
    im = Image.new('RGBA', (W * len(frames), H), (0, 0, 0, 0))
    for k, g in enumerate(frames):
        for y in range(H):
            for x in range(W):
                c = g[y][x]
                if c and 0 <= x - 3 and y + 1 < H: im.putpixel((k * W + x - 3, y + 1), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (int(c[7:9], 16) if len(c) == 9 else 255,))      # (3 columns to the left: his middle on column 32; one row down: his soles on row 62)
    return im
if __name__ == '__main__':
    fr = [idle(i) for i in range(16)] + [walk(i) for i in range(10)] + [block(i) for i in range(BL_N)] + [hook(i, False) for i in range(RH_N)] + [hook(i, True) for i in range(LH_N)] + [kick(i) for i in range(KI_N)] + [barrage(i) for i in range(BA_N)] + [upper(i) for i in range(UP_N)] + [dash(i) for i in range(DS_N)] + [fjump(i) for i in range(JP_N)] + [fcr(i) for i in range(CR_N)] + [fci(i) for i in range(CI_N)] + [fcw(i) for i in range(CW_N)] + [fcj(i) for i in range(CJ_N)] + [fjc(i) for i in range(JC_N)] + [bz_run(i) for i in range(BZR_N)] + [bz_punch(i) for i in range(BZP_N)] + [bz_pass(i) for i in range(BZS_N)] + [bz_land(i) for i in range(BZL_N)] + [bk(i) for i in range(BK_N)] + [fu(i) for i in range(FU_N)] + [sl(i) for i in range(SL_N)] + [sk(i) for i in range(SK_N)] + [ak(i) for i in range(AK_N)] + [hpic(k, i) for k in HU_ORDER for i in range(HU_N[k])] + [ko(i) for i in range(KO_N)]
    im = sheet(fr); im.save(sys.argv[1] if len(sys.argv) > 1 else 'flash_sheet.png')
    pv = sys.argv[2] if len(sys.argv) > 2 else None
    if pv:
        s = 4; big = Image.new('RGB', (W * s * 13, H * s * 3), (36, 38, 60))
        for k in range(len(fr)):
            c = im.crop((k * W, 0, k * W + W, H)).resize((W * s, H * s), Image.NEAREST); big.paste(c, ((k % 13) * W * s, (k // 13) * H * s), c)
        big.save(pv)
