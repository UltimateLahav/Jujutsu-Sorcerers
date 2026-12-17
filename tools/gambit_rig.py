"""Gambit in other poses (v1.272): the approved art (tools/gambit_v8.py: head, chest, coat, belt, hands, card) is built again for each pose with the LEGS in other places
(a two-bone leg: the hip, the knee found from the ankle, the domed knee guard, the shin, the foot turned about the ankle), the hem of the coat swinging or lifting, the far hand
swinging and the card hand moved. gambit_v8.py is run (exec) with a few pieces of its text swapped for calls into this file, so everything that is not a leg is exactly the art.
build(P) -> the 64 x 64 grid of palette letters; P = the pose:
  back, front : {'A': (x, y) the ankle, 'ang': the foot turned (degrees, + = toe down)}   (hips are (30, 34) and (34, 34); a leg that cannot reach is stretched straight)
  hd          : the whole figure goes DOWN this many rows at the end (his feet stay on the floor: use ankle y = 58 - hd for a foot on the floor)
  coat_sw, coat_lift : the hem swings back (px, negative = further behind him) / lifts (rows)
  far_e, far_h : the far arm's elbow and hand;  arm : (dx, dy) the card hand moves;  near_e : the near elbow (default: half way)
  lean        : v1.274 the body above row 36 leans this many columns at the head (+ = towards the enemy; a shear, the hips stay), for the punches
STAND is the art's own pose: build(STAND) == gambit_v8.grid (checked by the self-test: python3 gambit_rig.py)."""
import os, math

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, 'gambit_v8.py'), encoding='utf-8').read()
H = W = 64
CARD = True      # v1.275: False = no card in his hand (no card, no glow, no sparkles): tools/gambit_game.py switches it off
BO = 'uvwx'      # the blues of the boots

# ---------------------------------------------------------------- the poses
STAND = dict(back=dict(A=(29, 58), K=(29.5, 45), G=(29.3, 50)), front=dict(A=(35, 58), K=(35, 45), G=(35.2, 50)))

LEG = {'back': dict(H=(30, 34), r=((2.5, 2.1), (2.9, 2.6), (2.1, 1.9)), foot=[(-3, .5), (1.5, .5), (6, 2), (6, 3.8), (-3, 3.8)]),
       'front': dict(H=(34, 34), r=((2.6, 2.2), (3.0, 2.6), (2.2, 2.0)), foot=[(-3.5, .5), (1, .5), (5.5, 2), (5.5, 3.8), (-3.5, 3.8)])}
L1, L2 = 11.5, 12.5      # the thigh and the shin (with the foot's ankle): 24 rows from the hip to the ankle, like the art


def ik(Hp, A):
    """the knee of a leg from its hip and ankle: it bends forward (towards +x)."""
    dx, dy = A[0] - Hp[0], A[1] - Hp[1]; d = math.hypot(dx, dy)
    if d > L1 + L2 - 0.02:
        s = (L1 + L2 - 0.02) / d; dx, dy = dx * s, dy * s; d = L1 + L2 - 0.02
    d = max(d, 5.0)
    a = (L1 * L1 - L2 * L2 + d * d) / (2 * d); h = math.sqrt(max(0.0, L1 * L1 - a * a))
    ux, uy = dx / math.hypot(dx, dy or 1e-9), dy / math.hypot(dx, dy or 1e-9)
    return (Hp[0] + ux * a + uy * h, Hp[1] + uy * a - ux * h), (Hp[0] + dx, Hp[1] + dy)


def inside(pts, x, y):
    n, k, j = len(pts), False, len(pts) - 1
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: k = not k
        j = i
    return k


def legs(cap, poly, put, get, P):
    P['_g'] = []
    for name in ('back', 'front'):                                   # the far leg first, then the near one (the coat and the hips are drawn over both)
        L, q = LEG[name], P[name]; Hp = L['H']
        if 'K' in q: K, G, A = q['K'], q['G'], q['A']                # the art's own numbers
        else:
            K, A = ik(Hp, q['A']); sx, sy = A[0] - K[0], A[1] - K[1]; n = math.hypot(sx, sy) or 1
            G = (K[0] + sx / n * min(5.0, n - 0.5), K[1] + sy / n * min(5.0, n - 0.5))
        ang = math.radians(q.get('ang', 0)); ca, sa = math.cos(ang), math.sin(ang)
        cap(Hp[0], Hp[1], K[0], K[1], L['r'][0][0], L['r'][0][1], 'z')       # thigh
        cap(K[0], K[1], G[0], G[1], L['r'][1][0], L['r'][1][1], 'v')         # knee guard
        cap(G[0], G[1], A[0], A[1], L['r'][2][0], L['r'][2][1], 'v')         # shin
        pts = [(A[0] + x * ca - y * sa, A[1] + x * sa + y * ca) for x, y in L['foot']]
        poly(pts, 'v')                                                          # foot (turned about the ankle)
        mask = {(c, r) for r in range(H) for c in range(W) if inside(pts, c + .5, r + .5)}
        P['_g'].append(dict(K=K, G=G, A=A, ca=ca, sa=sa, foot=mask))


COAT = [(34, 15), (33.5, 19), (33, 27), (32.5, 34), (32.5, 41), (32.2, 47), (31, 51), (26, 52.5), (21, 52), (23, 46), (25, 40),
        (26.5, 32), (27.5, 24), (28.5, 18), (30, 14.5)]


def coat(P):
    sw, lift = P.get('coat_sw', 0), P.get('coat_lift', 0); out = []
    for x, y in COAT:
        kx = max(0.0, min(1.0, (y - 34) / 18.0)) ** 1.5                      # the lower, the more it swings
        kl = max(0.0, min(1.0, (33 - x) / 12.0)) * max(0.0, min(1.0, (y - 38) / 12.0))      # the hem further back lifts the most
        out.append((x + sw * kx, y - lift * kl))
    return out


def far(cap, ell, P):
    if P.get('noarm'): return      # v1.302 the far arm left out: Cards mode draws it again by code, wherever the stick puts it
    ex, ey = P.get('far_e', (30, 26)); hx, hy = P.get('far_h', (30.5, 30.5))
    cap(30.5, 18.5, ex, ey, 1.8, 1.6, 'a'); cap(ex, ey, hx, hy, 1.6, 1.5, 'a'); ell(hx + 0.1, hy + 1.2, 1.6, 1.7, 'G')


def near(cap, poly, put, get, P):
    ox, oy = P.get('arm', (0, 0))                                            # the card hand and its glow move; the elbow half as far
    ex, ey = P.get('near_e', (37.5 + ox * .5, 24.5 + oy * .5))              # the elbow: half way, or where the pose puts it (a punch)
    cap(34.5, 17.5, ex, ey, 2.2, 2.0, 'b')
    cap(ex, ey, 41.5 + ox, 28 + oy, 2.0, 1.8, 'b')
    cap(41 + ox, 28 + oy, 43.3 + ox, 28.3 + oy, 1.8, 1.7, 'G')              # fingerless glove
    put(45 + ox, 27 + oy, 'S'); put(45 + ox, 28 + oy, 'S')
    if not CARD: return
    poly([(43 + ox, 22.5 + oy), (46.5 + ox, 23.2 + oy), (46 + ox, 28 + oy), (42.5 + ox, 27.3 + oy)], 'P')            # the card
    poly([(43.5 + ox, 23.5 + oy), (46 + ox, 24 + oy), (45.4 + ox, 27.2 + oy), (43 + ox, 26.7 + oy)], 'W')
    put(44 + ox, 25 + oy, 'Q'); put(45 + ox, 25 + oy, 'P')
    cx, cy = 44.5 + ox, 25.3 + oy                                            # its glow
    for r in range(H):
        for c in range(W):
            d = math.hypot(c + 0.5 - cx, r + 0.5 - cy)
            if get(c, r) == '.' and d < 6:
                if 4 <= d < 5 and (c + r) % 2 == 0: put(c, r, 'Q')
                elif d < 4 and (c + 2 * r) % 3 == 0: put(c, r, 'F')
                elif 5 <= d and (c * 3 + r) % 5 == 0: put(c, r, 'F')
    put(48 + ox, 22 + oy, 'W'); put(42 + ox, 20 + oy, 'W')


def boots(put, get, P):
    allfoot = set()
    for g in P['_g']: allfoot |= g['foot']
    for g in P['_g']:
        K, A = g['K'], g['A']; kx, ky = int(round(K[0])), int(round(K[1]))
        for dx, dy, ch in ((-1, -1, 'x'), (0, -1, 'x'), (-2, 0, 'w'), (-1, 0, 'w')):      # the dome of the knee guard
            if get(kx + dx, ky + dy) in BO: put(kx + dx, ky + dy, ch)
        ax, ay = A[0] - K[0], A[1] - K[1]; n = math.hypot(ax, ay) or 1; ux, uy = ax / n, ay / n
        for r in range(H):
            for c in range(W):
                if get(c, r) not in BO or (c, r) in allfoot: continue
                tau = (c + .5 - K[0]) * ux + (r + .5 - K[1]) * uy; perp = abs(-(c + .5 - K[0]) * uy + (r + .5 - K[1]) * ux)
                if perp > 3.4 or tau < 0 or tau > n: continue
                s = n - tau                                                    # how far above the ankle
                if 4.0 <= tau < 5.0: put(c, r, 'u')                            # a dark line between the knee guard and the shin
                elif s < 6.0 and int(s) in (1, 3, 5): put(c, r, 'u')           # ribs down the shin
                elif s < 6.0 and int(s) in (0, 2, 4) and get(c - 1, r) not in BO and get(c, r) == 'v': put(c, r, 'w')
        ca, sa = g['ca'], g['sa']
        for x, y in ((3.5, 1.4), (4.5, 2.4)):                                  # a light toe cap
            c, r = int(math.floor(A[0] + x * ca - y * sa)), int(math.floor(A[1] + x * sa + y * ca))
            if get(c, r) in BO: put(c, r, 'w')
    for (c, r) in allfoot:                                                     # a dark sole
        if get(c, r) in BO and get(c, r + 1) not in BO: put(c, r, 'u')


# ---------------------------------------------------------------- the build: gambit_v8.py with its leg, coat, arm and boot pieces swapped
def _seg(a, b):
    i = SRC.index(a); j = SRC.index(b, i); return SRC[i:j]


PATCHES = [
    (_seg('# ---------------------------------------------------------------- legs (standing still', '# ---------------------------------------------------------------- the trench coat'), '__legs(cap, poly, put, get, P)\n\n'),
    ("poly([(34, 15), (33.5, 19), (33, 27), (32.5, 34), (32.5, 41), (32.2, 47), (31, 51), (26, 52.5), (21, 52), (23, 46), (25, 40),\n      (26.5, 32), (27.5, 24), (28.5, 18), (30, 14.5)], 'b')", "poly(__coat(P), 'b')"),
    ("cap(30.5, 18.5, 30, 26, 1.8, 1.6, 'a')\ncap(30, 26, 30.5, 30.5, 1.6, 1.5, 'a')\nell(30.6, 31.7, 1.6, 1.7, 'G')", '__far(cap, ell, P)'),
    (_seg('# ---------------------------------------------------------------- near arm', '# ---------------------------------------------------------------- shading, details'), '__near(cap, poly, put, get, P)\n\n'),
    ("cap(41.65, 25.25, 38.75, 28.55, 0.6, 0.6, 'a', only='abcd')", "cap(41.65 + P.get('arm', (0, 0))[0], 25.25 + P.get('arm', (0, 0))[1], 38.75 + P.get('arm', (0, 0))[0], 28.55 + P.get('arm', (0, 0))[1], 0.6, 0.6, 'a', only='abcd')"),
    ("for (c, r) in [(40, 27)]:", "for (c, r) in [(40 + P.get('arm', (0, 0))[0], 27 + P.get('arm', (0, 0))[1])]:"),
    ("for (c, r) in [(29, 53), (29, 55), (34, 53), (34, 55), (29, 46), (30, 46), (34, 46), (35, 46), (36, 46)]:\n    if get(c, r) in 'uvw':\n        put(c, r, 'w')                                                    # bands on the boots\nfor c in range(26, 39):\n    if get(c, 49) in 'vwx': put(c, 49, 'u')                              # a dark line between the knee guards and the shins\n", '__boots(put, get, P)\n'),
    (_seg('# the boots: domed knee guards, ribs down the shins', '# ---------------------------------------------------------------- outline'), ''),
]
for _old, _new in PATCHES:
    assert SRC.count(_old) == 1, _old[:70]


def shear(P, r):
    """how many columns row r (before the figure is lowered by hd) is moved by the lean: the head the most, row 36 and below not at all."""
    return int(round(P.get('lean', 0) * (36 - r) / 36)) if r < 36 else 0


def build(P):
    P = dict(P); src = SRC
    for old, new in PATCHES: src = src.replace(old, new)
    ns = {'__name__': 'gambit_rig_build', 'P': P, '__legs': legs, '__coat': coat, '__far': far, '__near': near, '__boots': boots}
    exec(compile(src, 'gambit_v8(rig)', 'exec'), ns)
    G, hd = ns['grid'], P.get('hd', 0)
    if P.get('lean'):
        for r in range(36): d = shear(P, r); G[r] = (['.'] * d + G[r][:W - d]) if d > 0 else (G[r][-d:] + ['.'] * -d) if d < 0 else G[r]
    if hd:
        E = ['.'] * W
        G = ([E[:] for _ in range(hd)] + [row[:] for row in G[:H - hd]]) if hd > 0 else ([row[:] for row in G[-hd:]] + [E[:] for _ in range(-hd)])
    return G


if __name__ == '__main__':      # the self-test: the art's own pose gives the art, except the boots' details (they are made along each shin now)
    import gambit_v8
    G = build(STAND); diff = [(r, c) for r in range(H) for c in range(W) if G[r][c] != gambit_v8.grid[r][c]]
    assert all(r >= 43 for r, c in diff), sorted(diff)[:10]
    print('ok: STAND == gambit_v8.grid above row 43;', len(diff), 'boot pixels differ')
