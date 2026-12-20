# Mede o olho que a IA desenhou (anel branco, pupila, brilho) na imagem origem, sem pálpebra/sobrancelha.
import numpy as np
from collections import deque
from PIL import Image, ImageDraw
HERE = __file__.rsplit('\\', 1)[0].rsplit('/', 1)[0] if ('\\' in __file__ or '/' in __file__) else '.'
SRC = "origem-chatgpt.png"
EYES = [((560.5, 228.0), -1), ((693.5, 228.0), 1)]

def fill_holes(m):
    H, W = m.shape
    out = np.zeros_like(m); q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if not m[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if not m[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for c, d in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= c < H and 0 <= d < W and not m[c, d] and not out[c, d]: out[c, d] = True; q.append((c, d))
    return m | ~out

def ellipse(mask, x0, y0):
    ys, xs = np.nonzero(mask)
    return (xs.mean() + x0, ys.mean() + y0, 2 * xs.std(), 2 * ys.std())

def measure(img_rgb):
    A = np.asarray(img_rgb).astype(float); L = A @ [.299, .587, .114]
    res = []
    for (cx, cy), o in EYES:
        x0, y0 = int(cx) - 30, int(cy) - 30
        w = L[y0:y0+60, x0:x0+60]
        yy, xx = np.mgrid[0:60, 0:60]
        near = (xx + x0 - cx) ** 2 + (yy + y0 - cy) ** 2 < 25 ** 2
        white = (w > 185) & near; dark = (w < 28) & near
        interior = fill_holes(white | dark)
        pupil = fill_holes(dark)
        hi = white & pupil
        res.append(dict(ring=ellipse(interior, x0, y0), pupil=ellipse(pupil, x0, y0), hi=ellipse(hi & fill_holes(pupil), x0, y0) if (hi.sum() > 3) else None))
    return res

if __name__ == "__main__":
    im = Image.open(SRC).convert("RGB")
    r = measure(im)
    for (c, o), g in zip(EYES, r):
        print(o, {k: ([round(float(v), 1) for v in g[k]] if g[k] else None) for k in g})
    out = im.copy(); d = ImageDraw.Draw(out)
    for g in r:
        for k, col in (("ring", (255, 0, 0)), ("pupil", (0, 255, 0))):
            cx, cy, rx, ry = g[k]
            d.ellipse((cx-rx, cy-ry, cx+rx, cy+ry), outline=col)
    out.crop((510, 190, 750, 270)).resize((1440, 480), Image.LANCZOS).save("medir_overlay.png")
