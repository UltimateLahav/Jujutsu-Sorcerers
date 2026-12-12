#!/usr/bin/env python3
"""Gambit 16-bit sprite, 64x64 grid, side view facing right (v8, a full-height head with better hair).  python3 gambit.py [out_dir]  -> gambit_v1.svg + gambit_v1_x10.png"""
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


# ---------------------------------------------------------------- legs (standing still: straight, a little apart)
cap(30, 34, 29.5, 45, 2.5, 2.1, 'z')                     # back thigh
cap(29.5, 45, 29.3, 50, 2.9, 2.6, 'v')                   # back knee guard
cap(29.3, 50, 29, 58, 2.1, 1.9, 'v')                     # back shin
poly([(26, 58.5), (30.5, 58.5), (35, 60), (35, 61.8), (26, 61.8)], 'v')
cap(34, 34, 35, 45, 2.6, 2.2, 'z')                       # front thigh
cap(35, 45, 35.2, 50, 3.0, 2.6, 'v')                     # front knee guard
cap(35.2, 50, 35, 58, 2.2, 2.0, 'v')                     # front shin
poly([(31.5, 58.5), (36, 58.5), (40.5, 60), (40.5, 61.8), (31.5, 61.8)], 'v')

# ---------------------------------------------------------------- the trench coat hanging straight down behind him
poly([(34, 15), (33.5, 19), (33, 27), (32.5, 34), (32.5, 41), (32.2, 47), (31, 51), (26, 52.5), (21, 52), (23, 46), (25, 40),
      (26.5, 32), (27.5, 24), (28.5, 18), (30, 14.5)], 'b')

# ---------------------------------------------------------------- the suit: pink chest with a dark web, belt, hips
poly([(32.5, 15.5), (36.5, 16), (37.8, 18), (37.8, 24), (37, 29), (35.5, 31), (32, 31), (31.5, 24), (32, 17)], 'q')
for p in [(34, 18), (35, 19), (34, 20), (33, 21), (34, 22), (35, 23), (36, 24), (35, 25), (34, 26)]:
    put(p[0], p[1], 'p')
poly([(31.5, 30.5), (37.5, 30.5), (37.5, 32.5), (31.5, 32.5)], 'v')      # belt
poly([(35, 30.5), (36.8, 30.5), (36.8, 32.5), (35, 32.5)], 'x')          # buckle
poly([(32, 32.5), (37, 32.5), (37, 35), (32, 35)], 'z')

# ---------------------------------------------------------------- collars
poly([(29, 12), (32, 12), (33, 15.5), (30.5, 16.5), (28, 14.5)], 'c')    # the coat collar standing up behind his head
poly([(32.8, 14), (37, 14), (37, 16.5), (33.2, 16.8), (32, 15.4)], 'm')   # the steel collar
for c in range(32, 38):
    if get(c, 14) == 'm':
        put(c, 14, 'n')

# ---------------------------------------------------------------- head (drawn pixel by pixel: hair, headband, red eye, nose, mouth, ear)
def blk(r0, c0, rows):
    for dr, line in enumerate(rows):
        for dc, ch in enumerate(line):
            if ch != '.':
                put(c0 + dc, r0 + dr, ch)


blk(3, 25, [
    ".....hijjkj....",    # hair: a tall swept-back mass in clumps, with bright strands
    "...hiijkjjkjji.",
    "..hiiijjkjjjiih",
    ".gghigggggjihg.",     # the thin headband with its knot; a lock of hair falls over it at the front
    "..ghiiSSSSSSjh.",     # the forehead, with a lock of hair over it
    "..hiiiUSSSShhh.",     # the brow
    "..hiiiUUSSSXRS.",     # his eye: black with a red glow
    "..hiiiUUSSSSSST",     # the nose
    "...hiiUUSSSSSS.",     # the cheek
    "...hhiUUSSSSVV.",     # the mouth
    "....hiiUUSSSS..",     # the chin
])
for p, ch in [((28, 14), 'i'), ((29, 14), 'i'), ((28, 15), 'h'), ((27, 15), 'h'), ((29, 15), 'i'), ((27, 16), 'h'), ((28, 16), 'h'),
              ((26, 9), 'i'), ((26, 10), 'h'), ((25, 11), 'h'), ((26, 12), 'i'), ((25, 13), 'h'), ((29, 9), 'h'), ((28, 10), 'h'), ((29, 11), 'h'), ((30, 8), 'k'), ((29, 10), 'j'), ((28, 11), 'j'), ((36, 11), 'T')]:
    put(p[0], p[1], ch)

# ---------------------------------------------------------------- far arm (hanging at his side) with its black glove
cap(30.5, 18.5, 30, 26, 1.8, 1.6, 'a')
cap(30, 26, 30.5, 30.5, 1.6, 1.5, 'a')
ell(30.6, 31.7, 1.6, 1.7, 'G')

# ---------------------------------------------------------------- near arm: relaxed, a charged card turning between the fingers
cap(34.5, 17.5, 37.5, 24.5, 2.2, 2.0, 'b')
cap(37.5, 24.5, 41.5, 28, 2.0, 1.8, 'b')
cap(41, 28, 43.3, 28.3, 1.8, 1.7, 'G')                                     # fingerless glove
put(45, 27, 'S'); put(45, 28, 'S')
poly([(43, 22.5), (46.5, 23.2), (46, 28), (42.5, 27.3)], 'P')            # the card
poly([(43.5, 23.5), (46, 24), (45.4, 27.2), (43, 26.7)], 'W')
put(44, 25, 'Q'); put(45, 25, 'P')
cx, cy = 44.5, 25.3                                                      # its glow
for r in range(H):
    for c in range(W):
        d = math.hypot(c + 0.5 - cx, r + 0.5 - cy)
        if get(c, r) == '.' and d < 6:
            if 4 <= d < 5 and (c + r) % 2 == 0: put(c, r, 'Q')
            elif d < 4 and (c + 2 * r) % 3 == 0: put(c, r, 'F')
            elif 5 <= d and (c * 3 + r) % 5 == 0: put(c, r, 'F')
put(48, 22, 'W'); put(42, 20, 'W')

# ---------------------------------------------------------------- shading, details
for fam in ('abcd', 'hijk', 'pqr', 'uvwx', 'yzZ'):
    shade(fam)
for (c, r) in [(30, 36), (28, 40), (26, 44), (24, 48), (29, 30), (27, 28), (31, 44), (29, 48)]:
    if get(c, r) in 'bcd':
        put(c, r, 'a')                                                    # folds
for (c, r) in [(31, 20), (30, 26), (29, 34), (28, 40), (27, 46)]:
    if get(c, r) in 'bc':
        put(c, r, 'd')
for (c, r) in [(29, 53), (29, 55), (34, 53), (34, 55), (29, 46), (30, 46), (34, 46), (35, 46), (36, 46)]:
    if get(c, r) in 'uvw':
        put(c, r, 'w')                                                    # bands on the boots
for c in range(26, 39):
    if get(c, 49) in 'vwx': put(c, 49, 'u')                              # a dark line between the knee guards and the shins

# ---------------------------------------------------------------- clothing details (v6)
# the suit: dark flank, a web of dark lines on the pink chest
for r in range(17, 32):
    if get(31, r) in 'pqr':
        put(31, r, 'y')
for (c, r) in [(34, 26), (35, 27), (36, 26), (34, 28), (35, 29), (36, 28), (35, 25)]:
    if get(c, r) in 'pqr': put(c, r, 'y')
for (c, r) in [(33, 27), (33, 28), (37, 27), (37, 28), (36, 22), (36, 23)]:
    if get(c, r) in 'pqr': put(c, r, 'p')
# the steel collar: a seam and rivets
for c in range(33, 37):
    if get(c, 15) in 'mn': put(c, 15, 'l')
for c in (33, 36):
    if get(c, 16) in 'mn': put(c, 16, 'n')
# the belt: a big buckle and a brown card pouch on the hip
for (c, r, ch) in [(35, 31, 'x'), (36, 31, 'u'), (37, 31, 'x'), (35, 32, 'x'), (36, 32, 'u'), (37, 32, 'x')]:
    put(c, r, ch)
for r in range(33, 37):
    for c in (32, 33, 34):
        if get(c, r) in 'yzZ': put(c, r, 'h')
for c in (32, 33, 34):
    if get(c, 33) == 'h': put(c, 33, 'i')
put(33, 35, 'x')
# a strap with a buckle round the near cuff
cap(41.65, 25.25, 38.75, 28.55, 0.6, 0.6, 'a', only='abcd')
for (c, r) in [(40, 27)]:
    if get(c, r) in 'abcd': put(c, r, 'd')
# the hem of the coat: a dark lining and a line of stitches
for c in range(18, 34):
    for r in range(56, 38, -1):
        if get(c, r) in 'abcd':
            put(c, r, 'a'); put(c, r - 1, 'a')
            if c % 2 == 0 and get(c, r - 3) in 'abcd': put(c, r - 3, 'c')
            break
# studs on the coat collar and shoulder
for (c, r) in [(30, 13), (29, 16), (33, 17), (34, 19)]:
    if get(c, r) in 'abcd': put(c, r, 'd')
# the trousers: a lit front edge and a crease at the knee
for r in range(36, 42):
    if get(36, r) == 'z': put(36, r, 'Z')
for c in range(33, 38):
    if get(c, 42) in 'zZ': put(c, 42, 'y')
# the boots: domed knee guards, ribs down the shins, a toe cap, a dark sole
for (c, r, ch) in [(34, 44, 'x'), (35, 44, 'x'), (33, 45, 'w'), (34, 45, 'w'), (28, 46, 'x'), (29, 46, 'x'), (28, 47, 'w')]:
    if get(c, r) in 'uvwx': put(c, r, ch)
for r in (52, 54, 56):
    for c in range(25, 40):
        if get(c, r) in 'vwx': put(c, r, 'u')
for r in (53, 55, 57):
    for c in range(25, 40):
        if get(c, r) == 'v' and get(c - 1, r) not in 'uvwx': put(c, r, 'w')
for (c, r) in [(37, 59), (38, 59), (39, 60), (33, 60), (28, 60), (29, 60), (31, 60)]:
    if get(c, r) in 'uvwx': put(c, r, 'w')
for c in range(25, 42):
    if get(c, 61) in 'vwx': put(c, 61, 'u')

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
           '<title>Gambit v8 (16-bit, side view facing right)</title>']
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
    open(os.path.join(d, 'gambit_v8.svg'), 'w').write(svg())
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
    bg = Image.new('RGBA', im.size, (118, 118, 134, 255)); bg.alpha_composite(im); bg.save(os.path.join(d, 'gambit_v8_x10.png'))
    print('ok')
