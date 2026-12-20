from PIL import Image, ImageFilter
import numpy as np
def key(path, fit=None, sharpen=True):
    a=np.asarray(Image.open(path).convert("RGB")).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]
    M=np.median(np.concatenate([a[:40,:40].reshape(-1,3),a[:40,-40:].reshape(-1,3),a[-40:,:40].reshape(-1,3),a[-40:,-40:].reshape(-1,3)]),axis=0)
    den=min(M[0],M[2])-M[1]
    al=1-np.clip((np.minimum(r,b)-g)/den,0,1); al[al<0.08]=0; al[al>0.96]=1
    z=al>0.9
    for _ in range(3): z=z|np.roll(z,1,0)|np.roll(z,-1,0)|np.roll(z,1,1)|np.roll(z,-1,1)
    al=np.where(z,al,0)
    al=np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(float)/255
    a3=np.maximum(al,1e-3)[...,None]
    fg=np.clip((a-(1-al)[...,None]*M)/a3,0,255); fg[al<0.02]=0
    if fit:
        for i,k in enumerate("RGB"): fg[...,i]=np.clip(fg[...,i]*fit[k][0]+fit[k][1],0,255)
    rgb=Image.fromarray(fg.astype(np.uint8),"RGB")
    if sharpen: rgb=rgb.filter(ImageFilter.UnsharpMask(radius=1.6,percent=90,threshold=2))
    return Image.fromarray(np.dstack([np.asarray(rgb),(al*255).astype(np.uint8)]),"RGBA")
pts={"R":([51,248,195,141,77],[51,250,195,137,77]),"G":([59,248,194,143,85],[57,249,197,141,81]),"B":([79,241,209,162,106],[81,245,214,164,107])}
FIT={k:np.polyfit(*map(np.array,v),1) for k,v in pts.items()}
