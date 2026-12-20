import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = r'C:\Users\joaov\.claude\uploads\053a39eb-60bf-480e-8415-ad11dcfd84bc\f6e8318f-image.png'
OUT = r'C:\Users\joaov\AppData\Local\Temp\claude\s\160779641631\scratchpad\olhar'
HEAD = (49, 64, 84)
LINE = (20, 32, 56)
CREASE = (126, 146, 166)
EYES = [((560.5, 228.0), -1), ((693.5, 228.0), 1)]  # centro, lado externo (-1 esquerda, 1 direita)
R = 22.0
SS = 4


def lid_curve(cx, cy, outer, frac, droop, arch, n=40):
    ylid = cy - R + 2 * R * frac
    half = math.sqrt(max(R * R - (ylid - cy) ** 2, 1)) + 2
    pts = []
    for i in range(n + 1):
        t = -1 + 2 * i / n
        y = ylid + droop * (t * outer) - arch * (1 - t * t)
        pts.append((cx + t * half, y))
    return pts


def draw_variant(base, frac, droop, arch, brow=None, lower=0.0):
    im = base.copy()
    # apaga so a sobrancelha cinza antiga: mascara dos pixels claros, preenche por interpolacao vertical
    arr = np.array(base).astype(float)
    for (cx, cy), o in EYES:
        x0, x1, y0, y1 = int(cx - 30), int(cx + 30), int(cy - 35), int(cy - 18)
        box = arr[y0:y1, x0:x1]
        mask = (box[:, :, 0] > 115)
        mask = np.array(Image.fromarray((mask * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
        for x in range(box.shape[1]):
            col = mask[:, x]
            if not col.any():
                continue
            ys = np.where(col)[0]
            top, bot = ys.min() - 1, ys.max() + 1
            top = max(top, 0); bot = min(bot, box.shape[0] - 1)
            for y in ys:
                t = (y - top) / max(bot - top, 1)
                box[y, x] = box[top, x] * (1 - t) + box[bot, x] * t
        arr[y0:y1, x0:x1] = box
    im = Image.fromarray(arr.clip(0, 255).astype('uint8'))
    for (cx, cy), o in EYES:
        x0, y0 = int(cx - 40), int(cy - 40)
        w = 80
        tile = im.crop((x0, y0, x0 + w, y0 + w)).resize((w * SS, w * SS), Image.LANCZOS)
        d = ImageDraw.Draw(tile)
        s = lambda p: ((p[0] - x0) * SS, (p[1] - y0) * SS)
        pts = lid_curve(cx, cy, o, frac, droop, arch)
        # cobre o topo do olho (incluindo o contorno escuro)
        cover = [s((pts[0][0] - 3, cy - R - 8))] + [s(p) for p in pts] + [s((pts[-1][0] + 3, cy - R - 8))]
        cover_mask = Image.new('L', tile.size, 0)
        ImageDraw.Draw(cover_mask).polygon(cover, fill=255)
        circ = Image.new('L', tile.size, 0)
        c = s((cx, cy))
        rr = (R + 4) * SS
        ImageDraw.Draw(circ).ellipse((c[0] - rr, c[1] - rr, c[0] + rr, c[1] + rr), fill=255)
        mask = Image.composite(cover_mask, Image.new('L', tile.size, 0), circ)
        tile.paste(Image.new('RGB', tile.size, HEAD), (0, 0), mask)
        d = ImageDraw.Draw(tile)
        if lower > 0:
            ylow = cy + R - 2 * R * lower
            lp = []
            half = math.sqrt(max(R * R - (ylow - cy) ** 2, 1)) + 2
            for i in range(41):
                t = -1 + 2 * i / 40
                lp.append((cx + t * half, ylow + 1.6 * (1 - t * t) * -1))
            lcover = [s(p) for p in lp] + [s((lp[-1][0] + 3, cy + R + 8)), s((lp[0][0] - 3, cy + R + 8))]
            lm = Image.new('L', tile.size, 0)
            ImageDraw.Draw(lm).polygon(lcover, fill=255)
            lm = Image.composite(lm, Image.new('L', tile.size, 0), circ)
            tile.paste(Image.new('RGB', tile.size, HEAD), (0, 0), lm)
            d = ImageDraw.Draw(tile)
            d.line([s(p) for p in lp], fill=LINE, width=int(2.6 * SS), joint='curve')
        d.line([s(p) for p in pts], fill=LINE, width=int(3.6 * SS), joint='curve')
        for p in (pts[0], pts[-1]):
            q = s(p)
            r = 1.8 * SS
            d.ellipse((q[0] - r, q[1] - r, q[0] + r, q[1] + r), fill=LINE)
        if brow:
            off, th, barch, bw = brow
            ymid = pts[len(pts)//2][1] - off
            top, bot = [], []
            for i in range(41):
                u = i / 40
                x = cx + (u - 0.5) * bw
                y = ymid - barch * (1 - (2 * u - 1) ** 2) + 0.0
                t = th * (math.sin(math.pi * u) ** 0.55) / 2
                top.append(s((x, y - t)))
                bot.append(s((x, y + t)))
            d.polygon(top + bot[::-1], fill=(168, 176, 186))
        tile = tile.resize((w, w), Image.LANCZOS)
        im.paste(tile, (x0, y0))
    return im


base = Image.open(SRC).convert('RGB')
variants = {
    'A': dict(frac=0.26, droop=0.0, arch=1.2, brow=(10, 3.4, 4.0, 46)),
    'B': dict(frac=0.20, droop=0.0, arch=1.0, brow=(9, 3.8, 3.5, 46)),
    'C': dict(frac=0.26, droop=0.0, arch=1.2, brow=(15, 3.2, 5.0, 48)),
}
labels = {'A': 'A  sobrancelha junto', 'B': 'B  pálpebra mais baixa', 'C': 'C  sobrancelha mais alta'}
tiles = [('Atual', base)]
for k, v in variants.items():
    im = draw_variant(base, **v)
    im.save(f'{OUT}\\adulto_olhar_{k}.png')
    tiles.append((labels[k], im))

box = (470, 110, 790, 390)
W, H = box[2] - box[0], box[3] - box[1]
Z = 2
sheet = Image.new('RGB', (W * Z * 2, (H * Z + 40) * 2), (24, 26, 32))
try:
    f = ImageFont.truetype('arial.ttf', 26)
except Exception:
    f = ImageFont.load_default()
d = ImageDraw.Draw(sheet)
for i, (name, im) in enumerate(tiles):
    cx, cy = (i % 2) * W * Z, (i // 2) * (H * Z + 40)
    sheet.paste(im.crop(box).resize((W * Z, H * Z), Image.LANCZOS), (cx, cy + 40))
    d.text((cx + 12, cy + 6), name, fill=(235, 235, 235), font=f)
sheet.save(f'{OUT}\\comparativo_olhar.png')
print('ok')
