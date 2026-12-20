# Recompõe as camadas como o app faz (pupilas deslizam juntas, recortadas pela máscara do olho) e gera folha.png
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O = "out/"
L = lambda n: Image.open(O + n).convert("RGBA")
sh, full, blink, mask = L("adulto-sem-pupilas.png"), L("adulto.png"), L("adulto-piscando.png"), L("adulto-mascara.png"); W, H = sh.size

def comp(dx=0.0, lid_dy=0):
    wrap = Image.new("RGBA", (W, H), (0, 0, 0, 0))                       # .eye: pupilas dentro de um recorte
    for nm in "ed":
        p = L(f"adulto-pupilas-{nm}.png")
        t = Image.new("RGBA", (W, H), (0, 0, 0, 0)); t.paste(p, (0, 0))
        t = t.transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, 0), Image.BICUBIC)   # translate sub-pixel, como o CSS
        wrap.alpha_composite(t)
    a = np.asarray(wrap).astype(float); m = np.asarray(mask)[..., 3] / 255.
    a[..., 3] *= m; wrap = Image.fromarray(a.astype("uint8"), "RGBA")
    o = sh.copy(); o.alpha_composite(wrap)
    for nm in "ed": o.alpha_composite(L(f"adulto-contorno-{nm}.png"))
    for nm in "ed":
        p = L(f"adulto-palpebra-{nm}.png"); t = Image.new("RGBA", (W, H), (0, 0, 0, 0)); t.paste(p, (0, lid_dy)); o.alpha_composite(t)
    return o

bg = lambda x: (lambda b: (b.alpha_composite(x), b.convert("RGB"))[1])(Image.new("RGBA", x.size, (20, 22, 31, 255)))
rest = comp()
d = np.abs(np.asarray(bg(rest)).astype(int) - np.asarray(bg(full)).astype(int)).sum(2)
print("diff repouso x inteira: medio", d.mean().round(3), "max", d.max(), "px>60:", int((d > 60).sum()))
step = 0.009 * W    # 0,9% da largura
frames = [("repouso (olhando em frente)", bg(full)), ("olha esquerda", bg(comp(-step))),
          ("olha direita", bg(comp(step))), ("pálpebra desce 0,3%", bg(comp(-step, 1))),
          ("piscando", bg(blink)), ("camadas = inteira?", bg(rest))]
box = (int(W * 0.22), int(H * 0.03), int(W * 0.78), int(H * 0.14)); s = 6
w, h = (box[2] - box[0]) * s, (box[3] - box[1]) * s
sheet = Image.new("RGB", (w * 2, (h + 34) * 3), (24, 26, 32)); dr = ImageDraw.Draw(sheet)
try: f = ImageFont.truetype("arial.ttf", 24)
except Exception: f = ImageFont.load_default()
for i, (nm, fr) in enumerate(frames):
    x, y = (i % 2) * w, (i // 2) * (h + 34)
    sheet.paste(fr.crop(box).resize((w, h), Image.LANCZOS), (x, y + 34)); dr.text((x + 10, y + 4), nm, fill=(235, 235, 235), font=f)
sheet.save("folha.png"); print(sheet.size)
