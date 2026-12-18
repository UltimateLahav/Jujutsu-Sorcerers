"""Sukuna -> Gojo power-switch GIF: 128x128, 78 frames, 2.6 s (30 fps), looping.
Built from the game's own art (tools/sukuna_portrait_big.png, art/gojo-icon-512.png); nothing here touches the game.
Run: python3 art/power_switch.py [preview.png]   -> writes art/power_switch.gif
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N, W = 78, 128                                   # frames, size
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SUK = np.asarray(Image.open(f'{ROOT}/tools/sukuna_portrait_big.png').convert('RGB'), np.float32)
GOJ = np.asarray(Image.open(f'{HERE}/gojo-icon-512.png').convert('RGB').resize((W, W), Image.NEAREST), np.float32)

def ss(a, b, x):                                 # smoothstep: 0 before a, 1 after b
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t

yy, xx = np.mgrid[0:W, 0:W].astype(np.float32)
def halo(cx, cy, r): return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (r * r))

# oval frame the portraits sit in (the pale / blue background shows around it)
CX, CY, RX, RY = 64, 64, 50, 60
rr = ((xx - CX) / RX) ** 2 + ((yy - CY) / RY) ** 2
INSIDE, RIM = rr <= 1, (rr <= 1) & (rr > 0.9)
AURA = np.exp(-(np.maximum(np.sqrt(rr) - 1, 0) * 55 / 9.0) ** 2) * (rr > 1)   # colour spilling out of the frame

# eye glow maps (positions measured on the two pictures)
SUK_GLOW = np.clip(sum(0.9 * halo(x, y, 4) + 0.5 * halo(x, y, 11) for x, y in ((45, 47), (77, 46))), 0, 1)
GOJ_GLOW = np.clip(0.9 * halo(53, 67, 5) + 0.5 * halo(53, 67, 14) + 0.6 * np.exp(-((yy - 67) / 1.8) ** 2 - ((xx - 53) / 26) ** 2), 0, 1)
RED, BLUE = np.array((255, 50, 40), np.float32) / 255, np.array((70, 175, 255), np.float32) / 255

def warp(src, lift, f, hair_y, rise):
    """Hair rises, flares outward and ripples (only rows above hair_y move)."""
    w = np.clip(1 - yy / hair_y, 0, 1) ** 0.7
    sy = yy + lift * rise * w
    sx = xx - (xx - CX) * 0.18 * lift * w + lift * 4 * np.sin(2 * np.pi * yy / 22 + 2 * np.pi * f / 13) * w
    return src[np.clip(np.rint(sy), 0, W - 1).astype(int), np.clip(np.rint(sx), 0, W - 1).astype(int)]

rng = np.random.RandomState(11)
DEBRIS = []                                      # 8 behind the frame, 4 bigger ones passing in front of its edge
for i in range(12):
    if i < 8: cx, cy = rng.uniform(6, 122, 2)
    else:
        a = rng.uniform(0, 2 * math.pi); cx, cy = 64 + 60 * math.cos(a), 64 + 68 * math.sin(a)
    DEBRIS.append((cx, cy, rng.uniform(3, 9), rng.uniform(0, 6.28), rng.choice([-1, 1]), rng.uniform(3, 6) + (i >= 8) * 3,
                   [(rng.uniform(.55, 1.1), k * 2 * math.pi / 5 + rng.uniform(-.3, .3)) for k in range(5)],
                   rng.choice([1, 2]), (40, 32, 52) if i % 3 else (96, 84, 116), i >= 8))
SPARKS = []
for i in range(40):
    b, a, sp = rng.randint(26, 37), rng.uniform(0, 6.28), rng.uniform(1.5, 4.5); r0 = rng.uniform(6, 26)
    SPARKS.append((b, 64 + r0 * math.cos(a), 60 + r0 * math.sin(a), math.cos(a) * sp, math.sin(a) * sp - .3, rng.randint(12, 22), b >= 31))
SHAKE = rng.uniform(-1, 1, (N, 2))

def draw_debris(d, f, front):
    for cx, cy, r, ph, dr, size, verts, spin, col, fr in DEBRIS:
        if fr != front: continue
        a = dr * 2 * math.pi * f / N + ph; rot = spin * 2 * math.pi * f / N
        x, y = cx + r * math.cos(a), cy + r * .7 * math.sin(a)
        d.polygon([(x + size * k * math.cos(an + rot), y + size * k * math.sin(an + rot)) for k, an in verts], fill=col)

def frame(f):
    wB = ss(28, 33, f); wA = 1 - wB; m = ss(66, 77, f)          # who is showing / how blue the background is
    # background: banded gradient, pale -> blue at the end, plus colour aura around the frame
    t = (np.floor(np.linspace(0, 1, W) * 24) / 24).astype(np.float32)[:, None, None]
    top = lerp(np.array((236, 232, 244), np.float32), np.array((120, 190, 255), np.float32), m)
    bot = lerp(np.array((204, 198, 220), np.float32), np.array((24, 64, 206), np.float32), m)
    bg = np.broadcast_to(lerp(top, bot, t), (W, W, 3)).copy()
    iA = (0.15 + 0.6 * ss(22, 29, f)) * wA; iB = (0.55 + 0.1 * math.sin(2 * math.pi * f / 26)) * wB
    aura = AURA[..., None] * (RED * iA + BLUE * iB)
    bg = 255 * (1 - (1 - bg / 255) * (1 - np.clip(aura, 0, 1)))
    img = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    draw_debris(d, f, False)
    # portraits (crossfade at the peak of the blur)
    por = np.zeros((W, W, 3), np.float32)
    if wA > 0: por += wA * warp(SUK, 0.10 + 0.9 * ss(22, 29, f), f, 44, 4)
    if wB > 0: por += wB * warp(GOJ, 0.7 + 0.3 * ss(30, 38, f), f, 56, 3)
    por[RIM] = (34, 26, 46)
    out = np.where(INSIDE[..., None], por, np.asarray(img, np.float32))
    # eye glow: red for Sukuna, blue for Gojo
    kA = (0.6 + 0.4 * ss(18, 28, f)) * (0.9 + 0.1 * math.sin(2 * math.pi * f / 26)) * wA
    kB = (0.9 + 0.1 * math.sin(2 * math.pi * f / 26)) * wB
    gl = SUK_GLOW[..., None] * RED * kA + GOJ_GLOW[..., None] * BLUE * kB
    out = 255 * (1 - (1 - out / 255) * (1 - np.clip(gl, 0, 1)))
    fl = max(0.0, 1 - abs(f - 30) / 3) * 0.45                    # white flash on the switch
    out = out * (1 - fl) + 255 * fl
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    draw_debris(d, f, True)
    r = 4.5 * ss(23, 30, f) if f <= 30 else 4.5 * (1 - ss(30, 37, f))   # blur surge
    if r > 0.3: img = img.filter(ImageFilter.GaussianBlur(r))
    d = ImageDraw.Draw(img)
    for b, x0, y0, vx, vy, life, blue in SPARKS:                    # energy sparks (red before the switch, blue after)
        age = f - b
        if 0 <= age < life:
            fade = 1 - age / life; k = age * (1 - .03 * age); x, y = x0 + vx * k, y0 + vy * k
            c = tuple(int(lerp(v, 255, fade * .6)) for v in ((150, 230, 255) if blue else (255, 110, 70)))
            d.line([(x, y), (x - vx * 1.5, y - vy * 1.5)], fill=c)
            s = 1 + int(2 * fade); d.rectangle([x, y, x + s, y + s], fill=c)
    amp = 5 * max(0, 1 - abs(f - 30) / 6)                           # screen shake, peak on the switch
    if amp > 0.5:
        sx, sy = (int(round(v * amp)) for v in SHAKE[f])
        arr = np.pad(np.asarray(img), ((8, 8), (8, 8), (0, 0)), mode='edge')
        img = Image.fromarray(arr[8 - sy:8 - sy + W, 8 - sx:8 - sx + W])
    return img

if __name__ == '__main__':
    frames = [frame(f) for f in range(N)]
    sheet = Image.new('RGB', (W, W * 39))                           # shared 256-colour palette from every 2nd frame
    for i in range(39): sheet.paste(frames[i * 2], (0, i * W))
    pal = sheet.quantize(256, method=Image.Quantize.MEDIANCUT)
    gif = [fr.quantize(palette=pal, dither=Image.Dither.NONE) for fr in frames]
    out = f'{HERE}/power_switch.gif'
    gif[0].save(out, save_all=True, append_images=gif[1:], duration=[30, 30, 40] * 26, loop=0, disposal=1)
    g = Image.open(out)                                             # self-check
    assert g.n_frames == 78 and g.size == (128, 128), (g.n_frames, g.size)
    tot = 0
    for i in range(g.n_frames): g.seek(i); tot += g.info['duration']
    assert tot == 2600, tot
    print('ok', out, os.path.getsize(out) // 1024, 'KB')
    if len(sys.argv) > 1:
        pick = [0, 20, 25, 27, 29, 30, 31, 33, 36, 50, 70, 77]
        pv = Image.new('RGB', (W * 6, W * 2))
        for i, f in enumerate(pick): pv.paste(frames[f], ((i % 6) * W, (i // 6) * W))
        pv.save(sys.argv[1])
