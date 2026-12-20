from geo import *
import json, os
from PIL import ImageFilter
OUT="out/"; os.makedirs(OUT,exist_ok=True)
H,W=A.shape[:2]; yy,xx=np.mgrid[0:H,0:W]
# ---- fundo -> alpha
bg0=(A[...,0]>150)&(A[...,1]<130)&(A[...,2]>150)
from collections import deque
bgm=np.zeros((H,W),bool); q=deque()
for x in (0,W-1):
    for y in range(H): 
        if bg0[y,x] and not bgm[y,x]: bgm[y,x]=True; q.append((y,x))
for y in (0,H-1):
    for x in range(W):
        if bg0[y,x] and not bgm[y,x]: bgm[y,x]=True; q.append((y,x))
while q:
    y,x=q.popleft()
    for c,d in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
        if 0<=c<H and 0<=d<W and bg0[c,d] and not bgm[c,d]: bgm[c,d]=True; q.append((c,d))
mk=lambda m,it: np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2*it+1)))>127
zone=mk(bgm,4)
alpha=np.where(bgm,0.,1.)
navy=np.array([21,34,63.]); mag=np.array([255,0,255.])
a_est=np.clip((255-A[...,0])/(255-21.),0,1)
alpha=np.where(zone&~bgm,np.maximum(a_est,0.0),alpha)
alpha=np.where(zone&~bgm,np.clip(a_est*1.0,0,1),alpha)
rgb=A.copy()
ez=zone&(alpha>0.02)&(alpha<0.98)
rgb[ez]=np.clip((A[ez]-(1-alpha[ez,None])*mag)/alpha[ez,None],0,255)
# ---- ajudantes
def sdf_alpha(cx,cy,rx,ry,grow=0.0):
    d=(np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2)-1)*min(rx,ry)-grow
    return np.clip(0.5-d,0,1)
DK=np.array([20,28,46.]); LIDC=np.array([22,30,50.]); WH=np.array([255,255,255.])
def to_orig(g,key):
    x0,y0,x1,y1,fl=g['box']; cx,cy,rx,ry=g[key]
    return ((x1-1-cx) if fl else (x0+cx), y0+cy, rx, ry)
def dark_t(lo=25): return np.clip((250-L)/(250-lo),0,1)
dt=dark_t()
layers={}; info={}
shell=rgb.copy(); closed=rgb.copy()
for nm in "ed":
    g=geometry(nm); rcx,rcy,rrx,rry=to_orig(g,'ring'); pcx,pcy,prx,pry=to_orig(g,'pupil')
    x0,y0,x1,y1,fl=g['box']
    outer=sdf_alpha(rcx,rcy,rrx,rry); inner=sdf_alpha(rcx,rcy,rrx-T,rry-T)
    # pálpebra: bordas medidas nas pontas
    ex=(xx>=x0-6)&(xx<x1+6)&(yy>=y0-8)&(yy<y0+60)
    # fundo da pálpebra: reta entre duas colunas so-pálpebra
    def bottom(xc):
        col=np.where(L[int(rcy-ry_)-10:int(rcy),xc]<110)[0] if False else None
    ry_=rry
    ytop=int(rcy-rry)-12
    def lid_bottom(xc):
        col=L[ytop:ytop+45,xc]<110; i=np.argmax(col)
        if not col[i]: return None
        j=i
        while j<len(col) and col[j]: j+=1
        return ytop+j-1
    # colunas das pontas (fora do anel nessa altura)
    xa,xb=rcx-rrx-2,rcx+rrx+2
    ya,yb=lid_bottom(int(round(xa))),lid_bottom(int(round(xb)))
    # extremos horizontais da pálpebra
    rows=slice(ytop,ytop+45); cols=np.where((L[rows,int(rcx-rrx-12):int(rcx+rrx+12)]<110).any(0))[0]
    info[nm]=dict(ring=[rcx,rcy,rrx,rry],pupil=[pcx,pcy,prx,pry],lidbot=[xa,ya,xb,yb])
    slope=(yb-ya)/(xb-xa); line=ya+(xx-xa)*slope+1.0
    lidzone=((yy<=line)&(xx>=rcx-rrx-14)&(xx<=rcx+rrx+14)&(yy>=ytop-2)).astype(float)
    lidzone=np.asarray(Image.fromarray((lidzone*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)))/255.
    lid_a=dt*lidzone
    # fica so com o componente conectado da palpebra (descarta o contorno da mascara branca)
    wy0,wy1,wx0,wx1=int(ytop-4),int(ytop+50),int(rcx-rrx-16),int(rcx+rrx+16)
    sub=lid_a[wy0:wy1,wx0:wx1]>0.25; lab=np.zeros(sub.shape,int); sy,sx=int((ya+yb)/2-6-wy0),int(rcx-wx0)
    cand=np.argwhere(sub); sy,sx=cand[np.argmin(np.abs(cand[:,0]-sy)+np.abs(cand[:,1]-sx))]
    seen=np.zeros(sub.shape,bool); qq=deque([(sy,sx)]); seen[sy,sx]=True
    while qq:
        a_,b_=qq.popleft()
        for c_,d_ in((a_+1,b_),(a_-1,b_),(a_,b_+1),(a_,b_-1)):
            if 0<=c_<sub.shape[0] and 0<=d_<sub.shape[1] and sub[c_,d_] and not seen[c_,d_]: seen[c_,d_]=True; qq.append((c_,d_))
    keep=np.zeros((H,W),float); keep[wy0:wy1,wx0:wx1]=np.asarray(Image.fromarray((seen*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)))/255.
    lid_a=lid_a*keep
    # --- pupila
    pe=sdf_alpha(pcx,pcy,prx,pry)
    half=np.clip((pcx-xx)+0.5,0,1) if fl else np.clip((xx-pcx)+0.5,0,1)
    pup_a=np.minimum(np.maximum(pe,half),sdf_alpha(rcx,rcy,rrx-T,rry-T,grow=1.3))
    pup_a=pup_a*np.clip(yy-(rcy-rry+10)+0.5,0,1)
    er=sdf_alpha(pcx,pcy,prx-2.5,pry-2.5)
    t2=np.clip((L-70)/(235-70),0,1)*er
    pup_rgb=DK[None,None,:]*(1-t2[...,None])+rgb*t2[...,None]
    # --- contorno do olho (anel), sem pálpebra
    zone_an=np.clip(sdf_alpha(rcx,rcy,rrx+1.5,rry+1.5)-inner*0.0-sdf_alpha(rcx,rcy,rrx-T-0.5,rry-T-0.5),0,1)
    ring_a=dt*zone_an*(1-lidzone)
    # --- casca: sem pupila, sem pálpebra
    face_w=np.median(rgb[int(rcy)-10:int(rcy)+10,int(rcx-rrx)-14:int(rcx-rrx)-6].reshape(-1,3),axis=0) if not fl else WH
    # pálpebra apagada: dentro do anel = branco, fora do anel = branco do rosto, e reconstroi o arco do anel
    erase=np.asarray(Image.fromarray(((np.asarray(Image.fromarray(((lid_a>0.03)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)))>0)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)))/255.
    erase=np.maximum(erase,lidzone*0)  # so onde era escuro
    sc=shell.copy()
    m=np.clip(erase*1.2,0,1)[...,None]
    sc=sc*(1-m)+WH*m
    arc=np.clip(sdf_alpha(rcx,rcy,rrx,rry)-sdf_alpha(rcx,rcy,rrx-T,rry-T),0,1)*lidzone
    rz=np.clip(sdf_alpha(rcx,rcy,rrx+2.2,rry+2.2)-sdf_alpha(rcx,rcy,rrx-T-1.4,rry-T-1.4),0,1)*(1-lidzone)
    sc=sc*(1-rz[...,None])+WH*rz[...,None]
    pm=np.clip(sdf_alpha(pcx,pcy,prx+1.0,pry+1.0),0,1)*(1-lidzone*0)
    sc=sc*(1-pm[...,None])+WH*pm[...,None]
    shell=np.where((np.abs(xx-rcx)<rrx+16)[...,None]&(np.abs(yy-rcy)<rry+30)[...,None],sc,shell)
    # quadro de piscada: apaga tudo do olho e desce a pálpebra
    cm=closed.copy(); ob=np.clip(sdf_alpha(rcx,rcy,rrx+2,rry+2)+np.asarray(Image.fromarray(((lid_a>0.03)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)))/255.,0,1)[...,None]
    cm=cm*(1-ob)+WH*ob
    closed=np.where((np.abs(xx-rcx)<rrx+16)[...,None]&(np.abs(yy-rcy)<rry+30)[...,None],cm,closed)
    layers[nm]=dict(lidsrc=lid_a,pup=(pup_rgb,pup_a),ring=(np.broadcast_to(navy,rgb.shape),ring_a),lid=(np.broadcast_to(LIDC,rgb.shape),lid_a),lidzone=lidzone,dt=dt)
# pálpebras da piscada (descidas)
SHIFT=26
for nm in "ed":
    la=layers[nm]['lidsrc']; d=SHIFT
    la=np.asarray(Image.fromarray((la*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)))/255.
    la=np.clip((la-0.5)*2.2+0.5,0,1)
    la2=np.zeros_like(la); la2[d:]=la[:-d]
    closed=closed*(1-la2[...,None])+LIDC*la2[...,None]
np.save(OUT+"info.npy",info,allow_pickle=True)
# --- recorte e escala do app
BB=(293,113,961,1145); S=0.4733
def finish(rgb_,a_,name):
    t=np.zeros((H,W,4),np.uint8); t[...,:3]=np.clip(rgb_,0,255); t[...,3]=np.round(np.clip(a_,0,1)*255)
    im_=Image.fromarray(t,"RGBA").crop(BB); im_=im_.resize((round(im_.width*S),round(im_.height*S)),Image.LANCZOS); im_.save(OUT+name); return im_
full=finish(rgb,alpha,"jovem.png")
finish(shell,alpha,"jovem-sem-pupilas.png"); finish(closed,alpha,"jovem-piscando.png")
for nm in "ed":
    r,a=layers[nm]['pup']; finish(r,a,f"jovem-pupilas-{nm}.png")
    r,a=layers[nm]['ring']; finish(r,a,f"jovem-contorno-{nm}.png")
    r,a=layers[nm]['lid']; finish(r,a,f"jovem-palpebra-{nm}.png")
print(full.size, json.dumps({k:{kk:[round(float(x),1) for x in vv] for kk,vv in v.items()} for k,v in info.items()}))
