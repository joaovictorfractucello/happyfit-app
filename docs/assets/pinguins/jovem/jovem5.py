src = open("jovem3.py", encoding="utf-8").read(); exec(src.split("PAG = OUT")[0])
K = 1.15
# remove o brilho pequeno (de baixo) de cada iris: pinta com a cor escura em volta
rgb = rgb.astype(float).copy()
bright = fill_holes(iris) & (L > 150)
lab2, n2 = label(bright)
for e in info:
    ix0, iy0, ix1, iy1 = e["iris"]
    comps = [i for i in range(1, n2+1) if (lambda p: ix0 <= p[:,1].mean() <= ix1 and iy0 <= p[:,0].mean() <= iy1)(np.argwhere(lab2 == i))]
    comps.sort(key=lambda i: (lab2 == i).sum())
    small = mx(lab2 == comps[0], 3) & iris
    ring = mx(small, 4) & ~small & iris & (L < 120)
    ys, xs = np.nonzero(small); cyy = ys.mean()
    for y, x in zip(ys, xs):
        near = ring[max(0,y-6):y+7, max(0,x-6):x+7]
        rgb[y, x] = np.median(rgb[max(0,y-6):y+7, max(0,x-6):x+7][near], axis=0) if near.any() else np.median(rgb[ring], axis=0)
    print("brilho removido:", int((lab2 == comps[0]).sum()), "px; mantido:", int((lab2 == comps[-1]).sum()), "px")
L = rgb @ [.299, .587, .114]
PAG = OUT + "pagina_j5/"; os.makedirs(PAG, exist_ok=True)
R = mx(eye_all, 3)
patch = np.median(rgb[(mx(eye_all, 9) & ~mx(eye_all, 5)) & (L > 200)], axis=0)
face = rgb.copy(); face[R] = patch; Image.fromarray(face.astype(np.uint8)).save(OUT + "j4-face-full.png")
core = mn(iris, 2); band = mx(iris, 2) & ~core & ~mx(outline, 1)
ia = np.where(core, 1.0, np.where(band, np.clip((253.0 - L) / (253.0 - 40.0), 0, 1), 0))
dxs = [(gr - gl) / 2 for gl, gr in res]
irisI = {}; centers = []
for (nm, sl), dx, e in zip((("e", slice(0, W//2)), ("d", slice(W//2, W))), dxs, info):
    ix0, iy0, ix1, iy1 = e["iris"]; cx, cy = (ix0 + ix1) / 2, (iy0 + iy1) / 2
    lay = np.zeros((H, W, 4), np.uint8); lay[..., :3] = rgb.astype(np.uint8); a = np.zeros((H, W)); a[:, sl] = ia[:, sl]; lay[..., 3] = np.round(a * 255)
    pm = lay.astype(float); pm[..., :3] *= pm[..., 3:4] / 255
    # escala K em volta do centro da iris + desloca dx (centraliza): entrada = (saida - c - dx)/K + c
    coef = (1/K, 0, cx - (cx + dx)/K, 0, 1/K, cy - cy/K)
    pmI = Image.fromarray(np.clip(pm, 0, 255).astype(np.uint8), "RGBA").transform((W, H), Image.AFFINE, coef, resample=Image.BICUBIC)
    q = np.asarray(pmI).astype(float); al = q[..., 3:4]; q[..., :3] = np.where(al > 0, q[..., :3] * 255 / np.maximum(al, 1), 0)
    irisI[nm] = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8), "RGBA"); centers.append((cx + dx, cy, (ix1 - ix0) / 2 * K))
# piscando: rosto sem olhos + linhas de olho fechado
ink = np.median(rgb[outline & (L < 60)], axis=0)
S = 4; blay = Image.new("RGBA", (W*S, H*S), (0,0,0,0)); d = ImageDraw.Draw(blay)
for (ecx, ecy, r) in centers:
    half, sag, th = r*0.95, r*0.28, 8.0; ecy += r*0.1
    pts = [((ecx-half+2*half*t)*S, (ecy-sag*2+4*sag*t*(1-t))*S) for t in np.linspace(0, 1, 50)]
    d.line(pts, fill=tuple(int(v) for v in ink)+(255,), width=int(th*S), joint="curve")
    for (x, y) in (pts[0], pts[-1]): d.ellipse((x-th*S/2, y-th*S/2, x+th*S/2, y+th*S/2), fill=tuple(int(v) for v in ink)+(255,))
bimg = Image.fromarray(face.astype(np.uint8)).convert("RGBA"); bimg.alpha_composite(blay.resize((W, H), Image.LANCZOS)); bimg.convert("RGB").save(OUT + "j4-blink-full.png")
kb = key(P + "jovem/base.png", sharpen=True); box = kb.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
fin = lambda im: (lambda c: c.resize((round(c.width*SCALE), round(c.height*SCALE)), Image.LANCZOS))(im.crop(box))
alpha = fin(kb).getchannel("A")
faceF = fin(key(OUT + "j4-face-full.png", sharpen=True)); faceF.save(PAG + "jovem-sem-pupilas.png")
fin(key(OUT + "j4-blink-full.png", sharpen=True)).save(PAG + "jovem-piscando.png")
irF = {nm: fin(im) for nm, im in irisI.items()}
for nm, im in irF.items(): im.save(PAG + f"jovem-pupilas-{nm}.png")
both = Image.new("RGBA", faceF.size, (0,0,0,0)); [both.alpha_composite(i) for i in irF.values()]; both.save(PAG + "jovem-pupilas.png")
static = faceF.copy(); static.alpha_composite(irF["e"]); static.alpha_composite(irF["d"]); static.putalpha(alpha); static.save(PAG + "jovem.png")
print("diametro da iris no app (px):", round(centers[0][2]*2*SCALE, 1), "| tamanho", static.size)
