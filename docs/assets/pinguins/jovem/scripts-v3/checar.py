# Simula o CSS do app: pupilas deslizam juntas, recortadas pela máscara do olho. Gera folha.png (antigo x corrigido).
import numpy as np
from PIL import Image, ImageDraw, ImageFont
A3 = "../app-v3/"; A2 = "../app-v2/"
L = lambda d, n: Image.open(d + n).convert("RGBA")
sh = L(A3, "jovem-sem-pupilas.png"); W, H = sh.size; mask = L(A3, "jovem-mascara.png")
def comp(dx=0.0, lid_dy=0):
    wrap = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for nm in "ed":
        t = L(A3, f"jovem-pupilas-{nm}.png").transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, 0), Image.BICUBIC); wrap.alpha_composite(t)
    a = np.asarray(wrap).astype(float); a[..., 3] *= np.asarray(mask)[..., 3] / 255.
    o = sh.copy(); o.alpha_composite(Image.fromarray(a.astype("uint8"), "RGBA"))
    for nm in "ed": o.alpha_composite(L(A3, f"jovem-contorno-{nm}.png"))
    for nm in "ed":
        t = Image.new("RGBA", (W, H), (0, 0, 0, 0)); t.paste(L(A3, f"jovem-palpebra-{nm}.png"), (0, lid_dy)); o.alpha_composite(t)
    return o
bg = lambda x: (lambda b: (b.alpha_composite(x), b.convert("RGB"))[1])(Image.new("RGBA", x.size, (20, 22, 31, 255)))
d = np.abs(np.asarray(bg(comp())).astype(int) - np.asarray(bg(L(A3, "jovem.png"))).astype(int)).sum(2); print("repouso camadas x inteira: max", d.max())
step = 0.013 * W
old = bg(L(A2, "jovem.png"))
frames = [("ANTES (repouso)", old), ("DEPOIS (repouso)", bg(L(A3, "jovem.png"))),
          ("DEPOIS olha esquerda", bg(comp(-step))), ("DEPOIS olha direita", bg(comp(step))),
          ("DEPOIS pálpebra desce", bg(comp(-step, 1))), ("DEPOIS piscando", bg(L(A3, "jovem-piscando.png")))]
box = (int(W * 0.18), int(H * 0.18), int(W * 0.82), int(H * 0.34)); s = 6
w, h = (box[2] - box[0]) * s, (box[3] - box[1]) * s
sheet = Image.new("RGB", (w * 2, (h + 34) * 3), (24, 26, 32)); dr = ImageDraw.Draw(sheet)
try: f = ImageFont.truetype("arial.ttf", 24)
except Exception: f = ImageFont.load_default()
for i, (nm, fr) in enumerate(frames):
    x, y = (i % 2) * w, (i // 2) * (h + 34)
    sheet.paste(fr.crop(box).resize((w, h), Image.LANCZOS), (x, y + 34)); dr.text((x + 10, y + 4), nm, fill=(235, 235, 235), font=f)
sheet.save("folha.png"); print(sheet.size)
