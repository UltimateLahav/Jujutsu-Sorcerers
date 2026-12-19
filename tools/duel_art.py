#!/usr/bin/env python3
"""v1.316 GOJO and SUKUNA busts for the pre-fight TALK (python3 duel_art.py -> duel_gojo.png + duel_sukuna.png).
64 x 64 art pixels, the game's own palettes (gojo.py, sukuna_art.py), near-black outline, stepped shading. Every picture is built from numbers: the hair is
twelve springy spikes (th = how far each one swings), the mouth has three states (0 shut, 1 half open, 2 wide open), Gojo's eyes glow through the blindfold.
Each strip is LOOP = 24 hair-sway pictures wide (a loop of 0.8 s at 30 pictures a second) and 3 mouth states tall: 1536 x 192."""
import math, numpy as np
from PIL import Image, ImageDraw

W = H = 64
CX = 31.5
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

PAL_G = {k: hx(v) for k, v in dict(O='#0f0b14', A='#17121c', B='#2a2230', C='#3b3050', D='#6d56a0', E='#8f7ac4', F='#b8a6ea', H='#f4f2f8', I='#dcd6e8', J='#c5bbdc',
         K='#9a8cc0', L='#5e5189', M='#b3a9d9', W='#ffffff', S='#eec7b4', T='#fbe3d4', U='#d1a08f', V='#a06d68', X='#0e0b12', Y='#2f2744', R='#585270', Z='#8a84a4',
         b='#1a6f94', d='#2fc3e6', c='#7df4ff', f='#d6fcff', n='#6a2a34').items()}
PAL_S = {k: hx(v) for k, v in dict(O='#0e0a1a', H='#f2bcc4', I='#dc94a0', K='#b4707e', L='#7a4258', M='#8c4e60', S='#ecc0a0', T='#f8d8bc', U='#d09c80', V='#a46c60', k='#2a1a26',
         W='#ececf0', w='#c9c3b4', r='#b03a3a', s='#782a30', t='#4e1620', u='#d85a5a', g='#deb040', G='#fff0b0', X='#ff2a3a', Y='#ffb0a0', q='#c4121c', z='#7a0f1e',
         e='#8c8898', n='#5e1a24', a='#3a1620').items()}

def shift(a, dx, dy):
    o = np.zeros_like(a); h, w = a.shape
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = a[max(-dy, 0):h - max(dy, 0), max(-dx, 0):w - max(dx, 0)]
    return o
def dil4(m): return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
def pmask(pts):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=255); return np.array(im) > 0
def lmask(pts, w=1):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).line([(float(x), float(y)) for x, y in pts], fill=255, width=w); return np.array(im) > 0
def mir(pts): return [(2 * CX - x, y) for x, y in pts]
def sym(half): return half + mir(half)[::-1]          # left half (top -> bottom) + its mirror -> a closed outline

class Cv:
    def __init__(s): s.g = np.full((H, W), '.', dtype='<U1')
    def fill(s, m, c): s.g[m] = c
    def line(s, pts, c, w=1, clip=None):
        m = lmask(pts, w)
        if clip is not None: m &= clip
        s.g[m] = c
    def part(s, m, base, lit=None, shd=None, ol='O', w=1):
        if ol: s.g[dil4(m) & ~m] = ol
        s.g[m] = base
        if lit: s.g[m & ~(shift(m, w, 0) & shift(m, 0, w))] = lit
        if shd: s.g[m & ~(shift(m, -w, 0) & shift(m, 0, -w))] = shd
    def over(s, poly_m, c, clip): s.g[poly_m & clip] = c

def render(cv, pal):
    img = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            ch = cv.g[y, x]
            if ch != '.': img[y, x, :3] = pal[ch]; img[y, x, 3] = 255
    return img

def tfm(ang, dx=0, dy=0, piv=(CX, 50)):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return lambda pts: [(piv[0] + (x - piv[0]) * c - (y - piv[1]) * s + dx, piv[1] + (x - piv[0]) * s + (y - piv[1]) * c + dy) for x, y in pts]

# ---------- hair: one spike at a time; th[i] swings spike i, lift raises and stretches them -----------------------------------------
def spike_set(angs, lens, base_rx, base_ry, cy, th, lift, sw, hw, lean=0.):
    out = []
    for i, (a, L) in enumerate(zip(angs, lens)):
        ar = math.radians(a); bx, by = CX + base_rx * math.sin(ar), cy - base_ry * math.cos(ar)
        a2 = ar * (1.12 - .45 * lift) + math.radians(lean) + th[i % len(th)] * sw
        l = L * .9 * (1 + .38 * lift) + 1.2 * lift * math.cos(i * 1.7)
        tip = (bx + l * math.sin(a2), by - l * math.cos(a2))
        px, py = math.cos(ar), math.sin(ar); w = hw * (.95 + .25 * math.sin(i * 2.1))
        out.append(([(bx - px * w, by - py * w), (bx + px * w, by + py * w), tip], (bx, by), tip))
    return out

def hair(cv, tf, spikes, mass, cols, sep, edge='O', strand=True):
    base, sh, mid, dk = cols
    hair_cells = np.zeros((H, W), bool); allm = np.zeros((H, W), bool)
    def stamp(m, with_sep=True):
        nonlocal hair_cells
        if with_sep: cv.g[dil4(m) & ~m & hair_cells] = sep
        cv.g[m] = base; cv.g[m & ~shift(m, 1, 0) & ~shift(m, 0, 1)] = base
        hair_cells |= m
    for poly, b, tip in spikes:
        m = pmask(tf(poly)); stamp(m)
        mid_ = ((poly[0][0] + poly[1][0]) / 2 + .6, (poly[0][1] + poly[1][1]) / 2)
        cv.g[pmask(tf([tip, poly[1], mid_])) & m] = sh                                   # right half in shade
        if strand: cv.g[lmask(tf([b, ((b[0] * .4 + tip[0] * .6), (b[1] * .4 + tip[1] * .6))])) & m] = mid
    mm = pmask(tf(mass)); cv.g[mm] = base; hair_cells |= mm
    cv.g[pmask(tf([(CX + 5, 4), (CX + 18, 4), (CX + 18, 28), (CX + 10, 21)])) & mm] = sh
    cv.g[dil4(hair_cells) & ~hair_cells] = edge
    return hair_cells

# ---------- GOJO ------------------------------------------------------------------------------------------------------------------------
def gojo(th, lift, sway, glow, tilt=0., dy=0., mouth=0):
    cv = Cv(); T = tfm(tilt, 0, dy + 2)
    # uniform + tall collar
    sh = pmask([(0, 64), (0, 57), (5, 51), (14, 48), (24, 46), (39, 46), (49, 48), (58, 51), (63, 57), (63, 64)])
    cv.part(sh, 'B', 'C', 'A')
    for pts, c in (([(5, 54), (13, 51), (20, 50)], 'D'), ([(58, 54), (50, 51), (43, 50)], 'D'), ([(3, 60), (11, 57)], 'A'), ([(60, 60), (52, 57)], 'A'), ([(8, 56), (14, 54)], 'E')):
        cv.line(pts, c, clip=sh)
    neck = pmask([(27, 38), (36, 38), (38, 48), (25, 48)]); cv.part(neck, 'U', None, 'U'); cv.g[pmask([(26, 41), (37, 41), (37, 43), (26, 43)]) & neck] = 'V'
    cl = sym([(31, 63), (31, 46), (29, 41), (25, 39), (21, 41), (18, 46), (14, 52), (12, 58), (12, 63)])
    cm = pmask(cl); cv.part(cm, 'B', 'C', 'A', ol='O'); cv.line([(31, 48), (31, 63)], 'A'); cv.line([(32, 48), (32, 63)], 'A'); cv.line([(29, 50), (29, 63)], 'L', clip=cm); cv.line([(34, 50), (34, 63)], 'L', clip=cm)
    cv.line([(15, 52), (20, 48), (26, 46)], 'D', clip=cm); cv.line(mir([(15, 52), (20, 48), (26, 46)]), 'D', clip=cm); cv.line([(14, 56), (16, 62)], 'D', clip=cm); cv.line(mir([(14, 56), (16, 62)]), 'D', clip=cm)
    # head
    fm = pmask(T(sym([(31, 11), (26, 12), (21, 16), (19, 22), (19, 30), (20, 36), (23, 41), (27, 44), (31, 45)])))
    for e in ([(17, 27), (19, 26), (19, 34), (17, 32)], [(46, 27), (44, 26), (44, 34), (46, 32)]): cv.part(pmask(T(e)), 'S', None, 'U')
    cv.part(fm, 'S', 'T', 'U')
    cv.g[pmask(T([(36, 11), (44, 11), (44, 36), (40, 42), (36, 44), (37, 34)])) & fm] = 'U'
    cv.g[pmask(T([(20, 33), (23, 37), (26, 42), (22, 40)])) & fm] = 'T'
        # blindfold with its sheen
    bf = pmask(T(sym([(31, 20), (26, 21), (21, 22), (18, 24), (18, 30), (21, 32), (26, 33), (31, 34)])))
    cv.part(bf, 'X', 'Y', 'A')
    for pts in ([(21, 25), (26, 24), (29, 25)], [(22, 29), (27, 28)], [(34, 25), (38, 24), (42, 25)], [(35, 29), (41, 28)]): cv.line(T(pts), 'R', clip=bf)
    # glowing eyes behind the blindfold (g = the four ramp colours, outer -> core)
    for ex in (25, 38):
        cv.g[lmask(T([(ex - 4, 28), (ex + 4, 28)])) & bf] = '1'; cv.g[lmask(T([(ex - 3, 27), (ex + 3, 27)])) & bf] = '1'; cv.g[lmask(T([(ex - 3, 29), (ex + 3, 29)])) & bf] = '1'
        cv.g[lmask(T([(ex - 3, 28), (ex + 3, 28)])) & bf] = '2'; cv.g[lmask(T([(ex - 2, 28), (ex + 2, 28)])) & bf] = '3'; cv.g[lmask(T([(ex - 1, 28), (ex + 1, 28)])) & bf] = '4'
    # nose + mouth
    cv.line(T([(31, 36), (32, 36)]), 'U'); cv.line(T([(31, 37), (32, 37)]), 'V')
    if mouth == 0:
        cv.g[pmask(T([(28, 39), (35, 39), (34, 41), (29, 41)])) & fm] = 'W'; cv.line(T([(27, 38), (28, 39)]), 'n'); cv.line(T([(36, 38), (35, 39)]), 'n'); cv.line(T([(28, 39), (35, 39)]), 'n'); cv.line(T([(29, 42), (34, 42)]), 'V')
    else:                                                                                              # talking: lips apart, teeth on top, dark inside
        cv.line(T([(27, 38), (36, 38)]), 'n'); cv.line(T([(28, 39), (35, 39)]), 'W')
        rows = [(40, 29, 34)] if mouth == 1 else [(40, 28, 35), (41, 29, 34), (42, 30, 33)]
        for y, x0, x1 in rows: cv.g[lmask(T([(x0, y), (x1, y)])) & fm] = 'n'
        yb = rows[-1][0]
        if mouth == 2: cv.line(T([(31, yb), (32, yb)]), 'V')
        cv.line(T([(rows[-1][1], yb + 1), (rows[-1][2], yb + 1)]), 'V')
    # hair (re-drawn every frame from the spike springs)
    angs = [-88, -72, -56, -40, -24, -9, 7, 22, 38, 54, 70, 86]; lens = [6, 9, 11, 13, 15, 16, 16, 15, 13, 11, 9, 6]
    sp = spike_set(angs, lens, 14.5, 10.5, 19, th, lift, sway, 2.9)
    mass = sym([(31, 8), (26, 9), (21, 12), (18, 17), (17, 24), (19, 22), (22, 19), (26, 17), (31, 16)])
    hh = hair(cv, T, sp, mass, ('H', 'I', 'J', 'K'), 'M')
    for bx, ln in ((24, 6), (28, 8), (33, 8), (38, 6)):                                                         # bangs over the blindfold
        m = pmask(T([(bx - 2.5, 18), (bx + 2.5, 18), (bx + .5 + sway * th[bx % len(th)] * 2, 18 + ln)])); cv.g[dil4(m) & ~m & ~hh] = 'O'; cv.g[m] = 'H'; cv.g[m & ~shift(m, -1, 0)] = 'I'
    return cv

# ---------- SUKUNA ----------------------------------------------------------------------------------------------------------------------
def sukuna(th, lift, sway, glow, tilt=-6., dy=0., grin=.0, mouth=0):
    cv = Cv(); T = tfm(tilt, 0, dy + 2)
    sh = pmask([(0, 64), (0, 56), (6, 51), (15, 49), (26, 49), (38, 49), (48, 49), (57, 51), (63, 56), (63, 64)]); cv.part(sh, 'r', 'u', 's')
    cv.line([(4, 58), (10, 54), (16, 52)], 's', clip=sh); cv.line(mir([(4, 58), (10, 54), (16, 52)]), 's', clip=sh)
    neck = pmask([(26, 40), (37, 40), (39, 52), (24, 52)]); cv.part(neck, 'S', None, 'U'); cv.g[pmask([(24, 44), (37, 44), (39, 52), (24, 52)]) & neck] = 'U'; cv.g[pmask([(25, 44), (38, 44), (38, 46), (25, 46)]) & neck] = 'V'
    for c_ in (30, 33): cv.line([(c_, 46), (c_, 51)], 'k', clip=neck)                                           # chin marks
    for fl in ([(27, 54), (22, 52), (18, 47), (18, 42), (22, 41), (26, 45)], [(36, 54), (41, 52), (45, 47), (45, 41), (41, 40), (37, 44)]):
        fmk = pmask(fl); cv.part(fmk, 'r', 'u', 's'); cv.line([fl[3], fl[2]], 't', clip=fmk)
    cl = pmask([(31, 64), (31, 56), (26, 51), (18, 49), (12, 51), (8, 57), (7, 64)]); cr = pmask(mir([(31, 64), (31, 56), (26, 51), (18, 49), (12, 51), (8, 57), (7, 64)]))
    cv.part(cl, 'r', 'u', 's'); cv.part(cr, 'r', 'u', 's'); cv.line([(31, 56), (31, 63)], 't'); cv.line([(32, 56), (32, 63)], 't')
    cv.line([(12, 55), (16, 53), (22, 52)], 'u', clip=cl); cv.line([(10, 60), (14, 62)], 's', clip=cl); cv.line(mir([(10, 60), (14, 62)]), 's', clip=cr)
    bt = pmask([(44, 57), (47, 57), (47, 60), (44, 60)]); cv.g[dil4(bt) & ~bt & (cv.g == 'r')] = 't'; cv.fill(bt, 'g'); cv.g[57, 44] = 'G'; cv.g[60, 47] = 'w'
    # head
    half = [(31, 11), (26, 11), (21, 14), (18, 19), (17, 26), (18, 33), (20, 39), (24, 44), (28, 47), (31, 48)]
    fm = pmask(T(sym(half)))
    for e in ([(13, 25), (17, 23), (17, 34), (15, 33), (13, 29)], mir([(13, 25), (17, 23), (17, 34), (15, 33), (13, 29)])): cv.part(pmask(T(e)), 'S', None, 'U')
    cv.part(fm, 'S', 'T', 'U')
    cv.g[pmask(T([(37, 11), (47, 11), (47, 36), (42, 44), (36, 48), (36, 36)])) & fm] = 'U'
    cv.g[pmask(T([(36, 36), (44, 30), (42, 44), (36, 48)])) & fm] = 'U'
    cv.g[pmask(T([(18, 30), (22, 36), (24, 44), (20, 40)])) & fm] = 'T'
    # marks: forehead diamond, under-eye lines, cheek lines
    k = lambda pts, w=1: cv.line(T(pts), 'k', w, clip=fm)
    k([(32, 12), (35, 17), (32, 22), (29, 17), (32, 12)]); k([(32, 15), (32, 19)])
    for m_ in (lambda p: p, mir):
        k(m_([(29, 31), (24, 32), (21, 30)])); k(m_([(19, 33), (19, 38), (22, 43), (26, 46)])); k(m_([(22, 21), (26, 21), (29, 24)]), 2)
    # eyes
    for m_ in (lambda p: p, mir):
        er = [(22, 27), (25, 27), (28, 29), (27, 30), (23, 29)]
        cv.g[pmask(T(m_(er))) & fm] = 'W'; cv.line(T(m_([(21, 27), (24, 26), (28, 28), (29, 29)])), 'k', 1, clip=fm)
        ix, iy = T(m_([(26, 29)]))[0]; ix, iy = int(round(ix)), int(round(iy))
        cv.g[iy - 1:iy + 1, ix - 1:ix + 1] = 'X'; cv.g[iy - 1, ix - 1] = 'Y' if glow > .6 else 'X'; cv.g[iy, ix - 1:ix + 1] = 'q'
        if glow > 0:
            for ddx, ddy in ((-2, 0), (1, 0), (-1, -2), (0, 2)):
                if 0 <= iy + ddy < H and 0 <= ix + ddx < W and cv.g[iy + ddy, ix + ddx] in 'SUT': cv.g[iy + ddy, ix + ddx] = 'u'
    # nose + grin
    cv.line(T([(31, 28), (31, 33)]), 'U', clip=fm); cv.line(T([(30, 34), (31, 35), (33, 35)]), 'k', clip=fm)
    g = grin; top = [(21 - 2 * g, 36), (25, 39), (32, 40), (38, 39), (43 + 2 * g, 36 - g)]; low = [(23, 40), (27, 43 + g), (32, 44 + g), (37, 43 + g), (41, 40)]
    if mouth == 0:
        cv.g[pmask(T(top + low[::-1])) & fm] = 'W'; cv.line(T(top), 'k', clip=fm); cv.line(T(low), 'V', clip=fm)
        for tx in (29, 35): cv.line(T([(tx, 40), (tx, 42)]), 'w', clip=pmask(T(top + low[::-1])))
    else:                                                                                              # talking: the jaw drops, dark mouth, teeth top and bottom, tongue
        d = 1.5 * mouth; lo = [(x, y + d) for x, y in low]
        cv.g[pmask(T(top + lo[::-1])) & fm] = 'n'
        cv.g[pmask(T(top + [(x, y + 2) for x, y in top][::-1])) & fm] = 'W'
        cv.g[pmask(T([(x, y - 2) for x, y in lo[1:-1]] + lo[1:-1][::-1])) & fm] = 'W'
        if mouth == 2: cv.g[pmask(T([(27, 44.5), (32, 43.5), (37, 44.5), (35, 46), (29, 46)])) & fm] = 'u'
        cv.line(T(top), 'k', clip=fm); cv.line(T(lo), 'V', clip=fm)
    cv.line(T([(20, 34), (20, 37)]), 'k', clip=fm); cv.line(T([(44, 34), (44, 37)]), 'k', clip=fm)
    # hair
    angs = [-92, -76, -60, -44, -28, -12, 4, 20, 36, 52, 68, 84]; lens = [8, 11, 10, 13, 12, 14, 12, 13, 11, 10, 8, 7]
    sp = spike_set(angs, lens, 15, 8.5, 17, th, lift, sway, 3.1, lean=-9)
    mass = sym([(31, 6), (25, 7), (19, 10), (16, 15), (16, 22), (18, 18), (20, 14), (25, 12), (31, 11)])
    hair(cv, T, sp, mass, ('H', 'I', 'K', 'L'), 'M')
    return cv


# ---------- the two strips -----------------------------------------------------------------------------------------------------------
import os
LOOP = 24
def pal_gojo():
    p = dict(PAL_G); ramp = [hx(x) for x in ('#1a6f94', '#2fc3e6', '#7df4ff', '#d6fcff')]
    for i in range(4): p[str(i + 1)] = ramp[i]
    p['5'] = tuple(int(a * .78 + b * .22) for a, b in zip(PAL_G['U'], ramp[2])); return p
def sway(f, amp, ph=0.):          # periodic: spike i swings with a lag of 0.55 rad per spike, plus a smaller second beat
    w = 2 * math.pi * f / LOOP
    return [amp * (math.sin(w - .55 * i + ph) + .35 * math.sin(2 * w - 1.1 * i + 1)) for i in range(12)]
def strip(make, pal):
    im = Image.new('RGBA', (LOOP * W, 3 * H))
    for m in range(3):
        for f in range(LOOP): im.paste(Image.fromarray(render(make(f, m), pal), 'RGBA'), (f * W, m * H))
    return im
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    g = strip(lambda f, m: gojo(sway(f, .17), .12, 1., 1., tilt=0., mouth=m), pal_gojo())
    s = strip(lambda f, m: sukuna(sway(f, .20, 1.3), 0., 1., 0., tilt=-6 + 1.2 * math.sin(2 * math.pi * f / LOOP), dy=round(math.sin(2 * math.pi * f / LOOP)), mouth=m), PAL_S)
    for name, im in (('duel_gojo.png', g), ('duel_sukuna.png', s)):
        im.save(os.path.join(here, name), optimize=True); print(name, im.size, os.path.getsize(os.path.join(here, name)), 'bytes')
