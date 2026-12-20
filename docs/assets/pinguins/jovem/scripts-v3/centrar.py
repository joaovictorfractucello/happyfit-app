# Corrige o "vesgo" do Jovem: a IA desenhou as pupilas viradas para o nariz. Centra cada pupila no anel do proprio olho,
# gera a mascara do interior do olho e recompõe a imagem inteira a partir das camadas (estática = animada).
# Entrada: ../app-v2 (camadas atuais + info.npy). Saída: ../app-v3. Uso: python centrar.py  (dentro de scripts-v3)
import numpy as np, json, shutil, os
from PIL import Image, ImageDraw
A2, A3 = "../app-v2/", "../app-v3/"; os.makedirs(A3, exist_ok=True)
S = 0.4733; BB = (293, 113)
T = 4.4
info = np.load(A2 + "info.npy", allow_pickle=True).item()
L = lambda n: Image.open(A2 + n).convert("RGBA")

def shift_x(im, dx):
    """desloca horizontalmente com sub-pixel, em alfa pré-multiplicado (sem franja escura)"""
    a = np.asarray(im).astype(np.float32); al = a[..., 3] / 255.
    ch = [a[..., i] * al for i in range(3)] + [al * 255.]
    out = [np.asarray(Image.fromarray(c, "F").transform(im.size, Image.AFFINE, (1, 0, -dx, 0, 1, 0), Image.BICUBIC)) for c in ch]
    oa = np.clip(out[3], 0, 255); o = np.zeros_like(a)
    for i in range(3): o[..., i] = np.where(oa > 0.5, out[i] / np.maximum(oa / 255., 1e-4), 0)
    o[..., 3] = oa
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), "RGBA")

W, H = L("jovem.png").size
mask = np.zeros((H * 4, W * 4), np.float32)
pup = {}
for nm in "ed":
    g = info[nm]; rcx, rcy, rrx, rry = g["ring"]; pcx = g["pupil"][0]
    dx = (rcx - pcx) * S
    pup[nm] = shift_x(L(f"jovem-pupilas-{nm}.png"), dx)
    pup[nm].save(A3 + f"jovem-pupilas-{nm}.png")
    # mascara = interior do anel (um pouco crescido; o contorno cobre a borda)
    m = Image.new("L", (W * 4, H * 4), 0)
    cx, cy = (rcx - BB[0]) * S * 4, (rcy - BB[1]) * S * 4
    rx, ry = (rrx - T + 1.0) * S * 4, (rry - T + 1.0) * S * 4
    ImageDraw.Draw(m).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    mask = np.maximum(mask, np.asarray(m, np.float32))
    print(nm, "pupila deslocada", round(dx, 2), "px no app")
mk = Image.fromarray(mask.astype(np.uint8), "L").resize((W, H), Image.LANCZOS)
rgba = Image.new("RGBA", (W, H), (255, 255, 255, 0)); rgba.putalpha(mk); rgba.save(A3 + "jovem-mascara.png")

for n in ["jovem-sem-pupilas.png", "jovem-piscando.png"] + [f"jovem-{k}-{nm}.png" for k in ("contorno", "palpebra") for nm in "ed"]:
    shutil.copy(A2 + n, A3 + n)

# imagem inteira = camadas em repouso
o = L("jovem-sem-pupilas.png")
for nm in "ed": o.alpha_composite(pup[nm])
for nm in "ed": o.alpha_composite(L(f"jovem-contorno-{nm}.png"))
for nm in "ed": o.alpha_composite(L(f"jovem-palpebra-{nm}.png"))
o.save(A3 + "jovem.png")
print("ok", o.size)
