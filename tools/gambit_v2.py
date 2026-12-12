#!/usr/bin/env python3
"""Gambit 16-bit sprite, 64x64 grid, side view facing right (v2, thinner).  python3 gambit.py [out_dir]  -> gambit_v1.svg + gambit_v1_x10.png"""
import sys, os, math

W = H = 64
PAL = {
    'O': '#0f0b14',                                                     # outline
    'a': '#34321c', 'b': '#55532b', 'c': '#77743f', 'd': '#98955a',     # trench coat (dark .. highlight)
    'h': '#5a1f10', 'i': '#9c421c', 'j': '#cf6428', 'k': '#ec8a4a',     # auburn hair
    'S': '#eec7b4', 'T': '#fbe3d4', 'U': '#d1a08f', 'V': '#a06d68',     # skin
    'p': '#8a1f3a', 'q': '#c93a5a', 'r': '#ee5c7e',                     # pink suit
    'u': '#1b3a82', 'v': '#2d5fc0', 'w': '#5a92e6', 'x': '#a0c8ff',     # blue boots and belt
    'y': '#16162a', 'z': '#262642', 'Z': '#3c3c62',                     # trousers
    'l': '#3d4868', 'm': '#5f6f94', 'n': '#8b9cc4',                     # steel collar
    'G': '#1b1826', 'g': '#2f2a40',                                     # gloves, headband
    'X': '#0e0b12', 'R': '#ff3a5a', 'E': '#ffb0bc',                     # eye
    'W': '#fff6fc', 'P': '#c026a8', 'Q': '#ff5cd6', 'F': '#ffb0ee',     # charged card and glow
}
grid = [['.'] * W for _ in range(H)]
lock = [[False] * W for _ in range(H)]


def put(c, r, ch):
    if 0 <= c < W and 0 <= r < H:
        grid[r][c] = ch


def get(c, r):
    return grid[r][c] if 0 <= c < W and 0 <= r < H else '.'


def inside(pts, x, y):
    n, k, j = len(pts), False, len(pts) - 1
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            k = not k
        j = i
    return k


def poly(pts, ch, only=None):
    for r in range(H):
        for c in range(W):
            if inside(pts, c + 0.5, r + 0.5) and (only is None or get(c, r) in only):
                put(c, r, ch)


def cap(x0, y0, x1, y1, r0, r1, ch, only=None):
    dx, dy = x1 - x0, y1 - y0
    L2 = dx * dx + dy * dy or 1
    for r in range(H):
        for c in range(W):
            px, py = c + 0.5, r + 0.5
            t = max(0, min(1, ((px - x0) * dx + (py - y0) * dy) / L2))
            d = math.hypot(px - (x0 + dx * t), py - (y0 + dy * t))
            if d <= r0 + (r1 - r0) * t and (only is None or get(c, r) in only):
                put(c, r, ch)


def ell(cx, cy, rx, ry, ch, only=None):
    for r in range(H):
        for c in range(W):
            if ((c + 0.5 - cx) / rx) ** 2 + ((r + 0.5 - cy) / ry) ** 2 <= 1 and (only is None or get(c, r) in only):
                put(c, r, ch)


FAM = {'a': 'abcd', 'b': 'abcd', 'c': 'abcd', 'd': 'abcd', 'h': 'hijk', 'i': 'hijk', 'j': 'hijk', 'k': 'hijk',
       'p': 'pqr', 'q': 'pqr', 'r': 'pqr', 'u': 'uvwx', 'v': 'uvwx', 'w': 'uvwx', 'x': 'uvwx', 'y': 'yzZ', 'z': 'yzZ', 'Z': 'yzZ'}
TONES = {'abcd': 'abcd', 'hijk': 'hijk', 'pqr': 'pqr', 'uvwx': 'uvwx', 'yzZ': 'yzZ'}


def shade(chars, light=1, dark=1):
    """The base tone of a material gets a lighter top edge and a darker bottom edge."""
    f = TONES[chars]
    base = f[1] if len(f) > 2 else f[0]
    snap = [row[:] for row in grid]
    for r in range(H):
        for c in range(W):
            if snap[r][c] != base:
                continue
            up = snap[r - 1][c] if r else '.'
            dn = snap[r + 1][c] if r < H - 1 else '.'
            lf = snap[r][c - 1] if c else '.'
            rt = snap[r][c + 1] if c < W - 1 else '.'
            if up not in f or (lf not in f and up != base):
                put(c, r, f[min(len(f) - 1, f.index(base) + light)])
            elif dn not in f or rt not in f:
                put(c, r, f[max(0, f.index(base) - dark)])


def sc(pts, k=0.88):                                                      # the head, a little smaller
    return [(33 + (x - 33) * k, 9 + (y - 9) * k) for x, y in pts]


# ---------------------------------------------------------------- legs (a fighting stance: front leg bent forward, back leg behind)
cap(31, 34, 26.5, 45, 2.5, 2.1, 'z')                     # back thigh
cap(26.5, 45, 25.5, 49.5, 2.9, 2.6, 'v')                 # back knee guard
cap(25.5, 49.5, 25, 58, 2.1, 1.9, 'v')                   # back shin
poly([(22, 58.5), (26.5, 58.5), (30.5, 60), (30.5, 61.8), (22, 61.8)], 'v')
cap(34, 34, 38.5, 44, 2.6, 2.2, 'z')                     # front thigh
cap(38.5, 44, 39, 49.5, 3.0, 2.6, 'v')                   # front knee guard
cap(39, 49.5, 38.5, 58, 2.2, 2.0, 'v')                   # front shin
poly([(35.5, 58.5), (40, 58.5), (44.5, 60), (44.5, 61.8), (35.5, 61.8)], 'v')

# ---------------------------------------------------------------- the trench coat streaming out behind him
poly([(34, 15), (33, 19), (32.8, 27), (32.2, 34), (31.5, 41), (29.5, 47), (24, 51), (18, 54), (15, 53), (18, 47), (21, 40), (24, 32),
      (26.5, 24), (28, 18), (30, 14.5)], 'b')

# ---------------------------------------------------------------- the suit: pink chest with a dark web, belt, hips
poly([(32.5, 15.5), (36.5, 16), (37.8, 18), (37.8, 24), (37, 29), (35.5, 31), (32, 31), (31.5, 24), (32, 17)], 'q')
for p in [(34, 18), (35, 19), (34, 20), (33, 21), (34, 22), (35, 23), (36, 24), (35, 25), (34, 26)]:
    put(p[0], p[1], 'p')
poly([(31.5, 30.5), (37.5, 30.5), (37.5, 32.5), (31.5, 32.5)], 'v')      # belt
poly([(35, 30.5), (36.8, 30.5), (36.8, 32.5), (35, 32.5)], 'x')          # buckle
poly([(32, 32.5), (37, 32.5), (37, 35), (32, 35)], 'z')

# ---------------------------------------------------------------- collars
poly([(29, 12), (32, 12), (33, 15.5), (30.5, 16.5), (28, 14.5)], 'c')    # the coat collar standing up behind his head
poly([(32.8, 13.4), (37, 13.4), (37, 16.3), (33.2, 16.8), (32, 15.2)], 'm')   # the steel collar
for c in range(32, 38):
    if get(c, 13) == 'm':
        put(c, 13, 'n')

# ---------------------------------------------------------------- head
poly(sc([(29, 5.5), (36, 5), (38, 6.5), (38.6, 7.6), (38.4, 8.6), (39.1, 9.4), (38.2, 10.2), (38.3, 11.2), (37.6, 12.6), (35, 13.4), (32.5, 13.4), (30.5, 12)]), 'S')
poly(sc([(31, 11), (35, 11.8), (35, 13.4), (32.5, 13.4)]), 'U')          # jaw shadow
put(32, 9, 'U')                                                          # ear
put(34, 8, 'X'); put(35, 8, 'X'); put(36, 8, 'R')                        # his eye: black with a red glow
put(34, 7, 'h'); put(35, 7, 'h'); put(36, 7, 'h')                        # brow
put(36, 10, 'V')                                                         # mouth
poly(sc([(27, 11.5), (26, 7), (27.5, 3.5), (31, 2), (35, 2), (38, 4), (38.4, 6), (36, 5.2), (32, 6), (30.5, 9), (31, 12.5), (28, 13)]), 'i')
poly(sc([(26, 12), (28, 11.5), (29.5, 13), (28, 16), (25.5, 15)]), 'i')  # a lock down his neck
poly(sc([(29, 2.5), (31, 1.5), (32, 3.5), (29.5, 4)]), 'j')              # tufts
poly(sc([(33, 1.8), (36, 2), (36, 3.6), (34, 3.6)]), 'j')
poly(sc([(28.5, 5), (38.2, 5), (38.4, 7), (28.5, 7)]), 'g')              # headband
poly(sc([(26.5, 6.2), (28.5, 6.2), (28.5, 7.8), (24, 10), (23, 8.5)]), 'g')
put(34, 4, 'k'); put(32, 3, 'k'); put(30, 4, 'k')

# ---------------------------------------------------------------- far arm (swung back) with its black glove
cap(30.5, 18.5, 28, 25, 1.8, 1.6, 'a')
cap(28, 25, 26, 29.5, 1.6, 1.5, 'a')
ell(25.6, 30.3, 1.5, 1.5, 'G')

# ---------------------------------------------------------------- near arm: out in front, a charged card between the fingers
cap(34, 17.5, 37.5, 24, 2.2, 2.0, 'b')
cap(37.5, 24, 42.5, 21.5, 2.0, 1.8, 'b')
cap(42, 21.5, 44.5, 20.7, 1.8, 1.7, 'G')                                 # fingerless glove
put(46, 20, 'S'); put(46, 21, 'S')
poly([(45, 12.5), (49, 13.5), (48, 19), (44.2, 18)], 'P')                # the card
poly([(45.6, 13.5), (48.5, 14.2), (47.8, 18.2), (45, 17.5)], 'W')
put(46, 15, 'Q'); put(46, 16, 'Q'); put(47, 16, 'P')
cx, cy = 46.5, 15.8                                                      # its glow
for r in range(H):
    for c in range(W):
        d = math.hypot(c + 0.5 - cx, r + 0.5 - cy)
        if get(c, r) == '.' and d < 7:
            if 4.8 <= d < 6 and (c + r) % 2 == 0: put(c, r, 'Q')
            elif d < 4.8 and (c + 2 * r) % 3 == 0: put(c, r, 'F')
            elif 6 <= d and (c * 3 + r) % 5 == 0: put(c, r, 'F')
put(47, 9, 'W'); put(52, 14, 'W')
for c in range(50, 55):
    put(c, 17 + (c - 50) % 2, 'Q')                                       # a trail of kinetic energy

# ---------------------------------------------------------------- shading, details
for fam in ('abcd', 'hijk', 'pqr', 'uvwx', 'yzZ'):
    shade(fam)
for (c, r) in [(30, 38), (28, 42), (26, 44), (25, 38), (23, 46), (21, 49), (27, 31), (28, 26)]:
    if get(c, r) in 'bcd':
        put(c, r, 'a')                                                    # folds
for (c, r) in [(31, 19), (30, 25), (31, 31), (29, 35), (27, 39)]:
    if get(c, r) in 'bc':
        put(c, r, 'd')
for (c, r) in [(24, 53), (24, 55), (38, 53), (38, 55), (25, 46), (26, 46), (38, 46), (39, 46), (40, 46)]:
    if get(c, r) in 'uvw':
        put(c, r, 'w')                                                    # bands on the boots
for c in range(34, 44):
    if get(c, 49) in 'vwx': put(c, 49, 'u')                              # a dark line between the knee guards and the shins
for c in range(21, 30):
    if get(c, 49) in 'vwx': put(c, 49, 'u')

# ---------------------------------------------------------------- outline: one pixel round everything except the glow
GLOW = set('QFWPY')
lines = []
for r in range(H):
    for c in range(W):
        if grid[r][c] == '.':
            for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if get(c + dc, r + dr) not in ('.', 'O') and get(c + dc, r + dr) not in GLOW:
                    lines.append((c, r)); break
for c, r in lines:
    put(c, r, 'O')
# a dark line between the coat and the pink suit, and under the belt
for r in range(15, 31):
    for c in range(28, 40):
        if get(c, r) in 'bcda' and get(c + 1, r) in 'pqr':
            put(c, r, 'a')


def svg():
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="640" height="640" shape-rendering="crispEdges">',
           '<title>Gambit v2 (16-bit, side view facing right)</title>']
    for r in range(H):
        c = 0
        while c < W:
            ch = grid[r][c]
            if ch == '.':
                c += 1; continue
            e = c
            while e + 1 < W and grid[r][e + 1] == ch:
                e += 1
            out.append(f'<rect x="{c}" y="{r}" width="{e - c + 1}" height="1" fill="{PAL[ch]}"/>')
            c = e + 1
    out.append('</svg>')
    return '\n'.join(out)


if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'gambit_v2.svg'), 'w').write(svg())
    from PIL import Image
    im = Image.new('RGBA', (W * 10, H * 10), (0, 0, 0, 0))
    px = im.load()
    for r in range(H):
        for c in range(W):
            if grid[r][c] != '.':
                col = tuple(int(PAL[grid[r][c]][i:i + 2], 16) for i in (1, 3, 5)) + (255,)
                for y in range(10):
                    for x in range(10):
                        px[c * 10 + x, r * 10 + y] = col
    bg = Image.new('RGBA', im.size, (118, 118, 134, 255)); bg.alpha_composite(im); bg.save(os.path.join(d, 'gambit_v2_x10.png'))
    print('ok')
