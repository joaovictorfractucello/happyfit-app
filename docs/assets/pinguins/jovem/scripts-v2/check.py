from PIL import Image
import numpy as np
O="out/"; S=0.4733
L=lambda n: Image.open(O+n).convert("RGBA")
sh=L("jovem-sem-pupilas.png"); full=L("jovem.png"); W,H=sh.size
def comp(dx_e=0,dy_e=0,dx_d=0,dy_d=0,lid=(0,0),sq_e=1,sq_d=1):
    o=sh.copy()
    for nm,dx,dy,sq in (("e",dx_e,dy_e,sq_e),("d",dx_d,dy_d,sq_d)):
        p=L(f"jovem-pupilas-{nm}.png"); 
        if sq!=1:
            ox=0.40*W if nm=="e" else 0.59*W  # origem aprox. na borda interna
            p=p.transform(p.size,Image.AFFINE,(1/sq,0,ox-ox/sq,0,1,0),Image.BICUBIC)
        t=Image.new("RGBA",(W,H),(0,0,0,0)); t.paste(p,(round(dx),round(dy))); o.alpha_composite(t)
    for nm in "ed": o.alpha_composite(L(f"jovem-contorno-{nm}.png"))
    for nm in "ed":
        p=L(f"jovem-palpebra-{nm}.png"); t=Image.new("RGBA",(W,H),(0,0,0,0)); t.paste(p,(lid[0],lid[1])); o.alpha_composite(t)
    return o
def bg(x): b=Image.new("RGBA",x.size,(20,22,31,255)); b.alpha_composite(x); return b.convert("RGB")
rest=comp()
d=np.abs(np.asarray(bg(rest)).astype(int)-np.asarray(bg(full)).astype(int)).sum(2)
print("diff medio",d.mean().round(3),"max",d.max(),"px>60:",int((d>60).sum()))
box=(60,45,255,135); s=4; w,h=(box[2]-box[0])*s,(box[3]-box[1])*s
frames=[bg(full),bg(rest),bg(comp(-3,0,-3,0,sq_e=1,sq_d=1)),bg(comp(3,0,3,0)),bg(comp(0,2,0,2)),bg(comp(0,-2,0,-2)),bg(Image.open(O+"jovem-piscando.png").convert("RGBA"))]
sheet=Image.new("RGB",(w*2,h*4))
for i,fr in enumerate(frames): sheet.paste(fr.crop(box).resize((w,h),Image.LANCZOS),((i%2)*w,(i//2)*h))
sheet.save("folha.png")
