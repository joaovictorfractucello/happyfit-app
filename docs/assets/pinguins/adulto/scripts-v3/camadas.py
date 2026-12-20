# Gera as camadas de animação do Adulto v3 (mesma estrutura do Jovem v2):
#   adulto, adulto-sem-pupilas, adulto-piscando, adulto-pupilas-e/-d, adulto-contorno-e/-d, adulto-palpebra-e/-d
# Entrada: origem-chatgpt.png (o olho da IA) -> pálpebra reta + sobrancelha cinza desenhadas aqui (variante "B").
# Uso: python camadas.py   (rodar dentro de scripts-v3; saída em out/)
import json, math, os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from medir import measure, EYES

OUT = "out/"; os.makedirs(OUT, exist_ok=True)
SRC = "origem-chatgpt.png"
HEAD = (49, 64, 84); LINE = (20, 32, 56); BROW = (168, 176, 186)
R = 22.0; SS = 4
B = dict(frac=0.20, droop=0.0, arch=1.0, brow=(9, 3.8, 3.5, 46))   # variante aprovada
BLINK_DY = 2.0   # a sobrancelha desce junto na piscada

src = Image.open(SRC).convert("RGB")
A = np.array(src).astype(float); H, W = A.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]

# ---------- fundo magenta -> alpha (mesmo método do Jovem) ----------
bg0 = (A[..., 0] > 150) & (A[..., 1] < 130) & (A[..., 2] > 150)
bgm = np.zeros((H, W), bool); q = deque()
for x in (0, W - 1):
    for y in range(H):
        if bg0[y, x] and not bgm[y, x]: bgm[y, x] = True; q.append((y, x))
for y in (0, H - 1):
    for x in range(W):
        if bg0[y, x] and not bgm[y, x]: bgm[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for c, d in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
        if 0 <= c < H and 0 <= d < W and bg0[c, d] and not bgm[c, d]: bgm[c, d] = True; q.append((c, d))
zone = np.asarray(Image.fromarray((bgm * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 127
a_est = np.clip((255 - A[..., 0]) / (255 - 21.), 0, 1)
alpha = np.where(bgm, 0., 1.)
alpha = np.where(zone & ~bgm, a_est, alpha)
mag = np.array([255, 0, 255.])
rgb = A.copy()
ez = zone & (alpha > 0.02) & (alpha < 0.98)
rgb[ez] = np.clip((A[ez] - (1 - alpha[ez, None]) * mag) / alpha[ez, None], 0, 255)

# ---------- 1) apaga as sobrancelhas cinza que a IA desenhou (máscara por brilho + interpolação vertical) ----------
for (cx, cy), o in EYES:
    x0, x1, y0, y1 = int(cx - 30), int(cx + 30), int(cy - 35), int(cy - 18)
    box = rgb[y0:y1, x0:x1]
    mask = box[:, :, 0] > 115
    mask = np.array(Image.fromarray((mask * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    for x in range(box.shape[1]):
        ys = np.where(mask[:, x])[0]
        if not len(ys): continue
        top, bot = max(ys.min() - 1, 0), min(ys.max() + 1, box.shape[0] - 1)
        for y in ys:
            t = (y - top) / max(bot - top, 1)
            box[y, x] = box[top, x] * (1 - t) + box[bot, x] * t
# ---------- 1b) pés lisos (cor chapada, como nos outros estágios); mantém contorno e as garras ----------
FOOT = np.array([58., 70., 92.])
Lr = rgb @ [.299, .587, .114]
feet = (alpha > 0.5) & (yy >= 1040) & (Lr < 140)
erode = lambda m, k: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * k + 1))) > 127
dilate = lambda m, k: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * k + 1))) > 127
inside = erode(feet, 5)
cand = feet & (Lr > 90)
lab = np.zeros((H, W), int); n = 0; claws = np.zeros((H, W), bool)
for sy, sx in zip(*np.nonzero(cand)):
    if lab[sy, sx]: continue
    n += 1; comp = [(sy, sx)]; lab[sy, sx] = n; qq = deque([(sy, sx)])
    while qq:
        y, x = qq.popleft()
        for c, d in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
            if 0 <= c < H and 0 <= d < W and cand[c, d] and not lab[c, d]: lab[c, d] = n; comp.append((c, d)); qq.append((c, d))
    if 15 < len(comp) < 1500:
        for y, x in comp: claws[y, x] = True
edit = inside & ~dilate(claws, 5) & (Lr < 92)
em = np.asarray(Image.fromarray((edit * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))) / 255.
rgb = rgb * (1 - em[..., None]) + FOOT * em[..., None]
print("garras:", int(claws.any()), "componentes", n)

pre = rgb.copy()          # olho da IA intacto, sem sobrancelha, sem pálpebra
L = pre @ [.299, .587, .114]

# ---------- geometria dos olhos (medida na origem; ainda sem pálpebra) ----------
geo = measure(Image.fromarray(np.clip(pre, 0, 255).astype('uint8')))

def sdf(cx, cy, rx, ry, grow=0.0):
    d = (np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) - 1) * min(rx, ry) - grow
    return np.clip(0.5 - d, 0, 1)

# ---------- 2) pálpebra + sobrancelha (camada própria, desenhada por código) ----------
def lid_curve(cx, cy, outer, frac, droop, arch, n=40):
    ylid = cy - R + 2 * R * frac
    half = math.sqrt(max(R * R - (ylid - cy) ** 2, 1)) + 2
    return [(cx + (-1 + 2 * i / n) * half, ylid + droop * ((-1 + 2 * i / n) * outer) - arch * (1 - (-1 + 2 * i / n) ** 2)) for i in range(n + 1)]

def over(dst_c, dst_a, m, color):
    """pinta 'color' com máscara m (0-1) sobre (dst_c, dst_a) em alpha reto"""
    m = m[..., None]; a = dst_a[..., None]
    oa = m + a * (1 - m)
    oc = np.where(oa > 1e-6, (np.array(color, float) * m + dst_c * a * (1 - m)) / np.maximum(oa, 1e-6), 0)
    return oc, oa[..., 0]

def lid_tile(cx, cy, o, closed=False, dy=0.0):
    """RGBA 80x80 (alpha reto) da pálpebra aberta (cobre o topo do olho) ou da piscada (linha fechada); sobrancelha junto"""
    x0, y0, w = int(cx - 40), int(cy - 40), 80
    s = lambda p: ((p[0] - x0) * SS, (p[1] - y0) * SS + dy * SS)
    size = (w * SS, w * SS)
    c = np.zeros(size + (3,)); a = np.zeros(size)
    def mk(fn):
        im = Image.new("L", size, 0); fn(ImageDraw.Draw(im)); return np.asarray(im) / 255.
    pts = lid_curve(cx, cy, o, B["frac"], B["droop"], B["arch"])
    if not closed:
        cov = [s((pts[0][0] - 3, cy - R - 8))] + [s(p) for p in pts] + [s((pts[-1][0] + 3, cy - R - 8))]
        circ = mk(lambda d: d.ellipse((s((cx, cy))[0] - (R + 4) * SS, s((cx, cy))[1] - (R + 4) * SS, s((cx, cy))[0] + (R + 4) * SS, s((cx, cy))[1] + (R + 4) * SS), fill=255))
        c, a = over(c, a, mk(lambda d: d.polygon(cov, fill=255)) * circ, HEAD)
        line = pts
    else:
        half = R - 1
        line = [(cx + (-1 + 2 * i / 40) * half, cy + 1.2 + 3.2 * (1 - (-1 + 2 * i / 40) ** 2)) for i in range(41)]   # arco "⌣" relaxado
    def stroke(d):
        d.line([s(p) for p in line], fill=255, width=int(3.6 * SS), joint="curve")
        for p in (line[0], line[-1]):
            q_ = s(p); r_ = 1.8 * SS; d.ellipse((q_[0] - r_, q_[1] - r_, q_[0] + r_, q_[1] + r_), fill=255)
    c, a = over(c, a, mk(stroke), LINE)
    off, th, barch, bw = B["brow"]
    ymid = pts[len(pts) // 2][1] - off
    top, bot = [], []
    for i in range(41):
        u = i / 40; x = cx + (u - 0.5) * bw; y = ymid - barch * (1 - (2 * u - 1) ** 2); t = th * (math.sin(math.pi * u) ** 0.55) / 2
        top.append(s((x, y - t))); bot.append(s((x, y + t)))
    c, a = over(c, a, mk(lambda d: d.polygon(top + bot[::-1], fill=255)), BROW)
    # reduz 4x com média pré-multiplicada
    pm = c * a[..., None]
    pm = pm.reshape(w, SS, w, SS, 3).mean((1, 3)); a2 = a.reshape(w, SS, w, SS).mean((1, 3))
    c2 = np.where(a2[..., None] > 1e-6, pm / np.maximum(a2[..., None], 1e-6), 0)
    return x0, y0, c2, a2

def full_layer(tiles):
    C = np.zeros((H, W, 3)); Aa = np.zeros((H, W))
    for x0, y0, c, a in tiles:
        C[y0:y0 + 80, x0:x0 + 80] = c; Aa[y0:y0 + 80, x0:x0 + 80] = a
    return C, Aa

lids = {}
for nm, ((cx, cy), o) in zip("ed", EYES):
    lids[nm] = full_layer([lid_tile(cx, cy, o)])
closed_lids = {nm: full_layer([lid_tile(cx, cy, o, closed=True, dy=BLINK_DY)]) for nm, ((cx, cy), o) in zip("ed", EYES)}

def blend(base, layer):
    C, Aa = layer
    return base * (1 - Aa[..., None]) + C * Aa[..., None]

final = pre.copy()
for nm in "ed": final = blend(final, lids[nm])

# ---------- 3) camadas do olho ----------
WH = np.array([255., 255, 255]); DK = np.array([6., 6., 10.]); NAVY = np.array([21., 34., 63.])
shell = pre.copy(); layers = {}; info = {}; mask_a = np.zeros((H, W))
for nm, g in zip("ed", geo):
    rcx, rcy, rrx, rry = g["ring"]; pcx, pcy, prx, pry = g["pupil"]
    inner = sdf(rcx, rcy, rrx, rry, grow=-0.3)
    shell = shell * (1 - inner[..., None]) + WH * inner[..., None]
    # pupila: a transparência vem da escuridão real do pixel (acompanha a borda de verdade; o brilho vira um furo que mostra o branco da casca)
    zone_p = np.minimum(sdf(pcx, pcy, prx, pry, grow=2.0), sdf(rcx, rcy, rrx, rry, grow=1.0))
    pup_a = np.clip((205 - L) / (205 - 35), 0, 1) * zone_p
    # a IA desenhou as pupilas viradas para o nariz (vesgo em repouso): centra cada pupila no anel do proprio olho
    dx = rcx - pcx
    pup_a = np.asarray(Image.fromarray(pup_a.astype("float32"), "F").transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, 0), Image.BICUBIC)).clip(0, 1)
    pup_rgb = np.broadcast_to(DK, pre.shape)
    ring_a = np.clip(sdf(rcx, rcy, rrx, rry, grow=3.0) - sdf(rcx, rcy, rrx, rry, grow=-0.6), 0, 1)
    layers[nm] = dict(pup=(pup_rgb, pup_a), ring_a=ring_a, lid=lids[nm])
    info[nm] = dict(ring=[rcx, rcy, rrx, rry], pupil=[pcx + dx, pcy, prx, pry], pupil_original=[pcx, pcy, prx, pry])
    mask_a = np.maximum(mask_a, sdf(rcx, rcy, rrx, rry, grow=0.5))
for nm in "ed":
    layers[nm]["ring"] = (np.broadcast_to(NAVY, shell.shape), layers[nm]["ring_a"])      # anel azul-marinho limpo (sem restos da pupila antiga)

# imagem inteira = composicao das camadas em repouso (assim a estatica e a animada sao identicas)
final = shell.copy()
for nm in "ed":
    r, a = layers[nm]["pup"]; final = final * (1 - a[..., None]) + r * a[..., None]
for nm in "ed":
    r, a = layers[nm]["ring"]; final = final * (1 - a[..., None]) + r * a[..., None]
for nm in "ed": final = blend(final, lids[nm])

# ---------- 4) quadro da piscada: tira o olho, desenha a linha fechada ----------
closed = pre.copy()
for nm, g in zip("ed", geo):
    rcx, rcy, rrx, rry = g["ring"]
    ann = (np.sqrt(((xx - rcx) / (rrx + 6)) ** 2 + ((yy - rcy) / (rry + 6)) ** 2) <= 1) & (np.sqrt(((xx - rcx) / (rrx + 4)) ** 2 + ((yy - rcy) / (rry + 4)) ** 2) > 1) & (yy > rcy - 4)
    hc = np.median(pre[ann], axis=0)
    m = sdf(rcx, rcy, rrx + 4, rry + 4)
    closed = closed * (1 - m[..., None]) + hc * m[..., None]
    closed = blend(closed, closed_lids[nm])

# ---------- 5) recorte e escala do app ----------
ys, xs = np.where(alpha > 0.5)
pad = 3
BB = (int(xs.min()) - pad, int(ys.min()) - pad, int(xs.max()) + 1 + pad, int(ys.max()) + 1 + pad)
S = 481 / (BB[3] - BB[1])

def finish(rgb_, a_, name):
    t = np.zeros((H, W, 4), np.uint8); t[..., :3] = np.clip(rgb_, 0, 255); t[..., 3] = np.round(np.clip(a_, 0, 1) * 255)
    im_ = Image.fromarray(t, "RGBA").crop(BB)
    im_ = im_.resize((round(im_.width * S), round(im_.height * S)), Image.LANCZOS); im_.save(OUT + name); return im_

full = finish(final, alpha, "adulto.png")
finish(shell, alpha, "adulto-sem-pupilas.png"); finish(closed, alpha, "adulto-piscando.png"); finish(np.broadcast_to(WH, shell.shape), mask_a, "adulto-mascara.png")
for nm in "ed":
    r, a = layers[nm]["pup"]; finish(r, a, f"adulto-pupilas-{nm}.png")
    r, a = layers[nm]["ring"]; finish(r, a, f"adulto-contorno-{nm}.png")
    r, a = layers[nm]["lid"]; finish(r, a, f"adulto-palpebra-{nm}.png")

Wa, Ha = full.size
cfg = {}
json.dump(dict(size=[Wa, Ha], bb=BB, scale=S, eyes=cfg, info={k: {kk: [round(float(x), 1) for x in vv] for kk, vv in v.items()} for k, v in info.items()}), open(OUT + "cfg.json", "w"), indent=1)
print("tamanho do app", full.size, "BB", BB, "S", round(S, 4)); print(cfg)
