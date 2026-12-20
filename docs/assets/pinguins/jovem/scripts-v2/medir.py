from PIL import Image, ImageDraw
import numpy as np
SRC="C:/Users/joaov/dev/happyfit/docs/assets/pinguins/jovem/base.png"
im=Image.open(SRC).convert("RGB"); A=np.array(im).astype(float); L=A@[.299,.587,.114]
def fit(px,py):
    M=np.c_[px**2,py**2,px,py]; s=np.linalg.lstsq(M,np.ones(len(px)),rcond=None)[0]
    a,b,c,d=s; cx,cy=-c/(2*a),-d/(2*b); k=1+a*cx**2+b*cy**2
    return cx,cy,np.sqrt(k/a),np.sqrt(k/b)
def analyze(x0,y0,x1,y1,flip):
    w=L[y0:y1,x0:x1]; w=w[:,::-1] if flip else w
    dark=w<90; H,W=w.shape
    lx,ly,rx_,ry_,px_,py_=[],[],[],[],[],[]
    for y in range(35,95):
        row=dark[y]; xs=np.where(row[:W-8])[0]
        if len(xs)==0: continue
        xl=xs[0]; lx.append(xl); ly.append(y)
        # fim do anel e crescente
        i=xl
        while i<W and row[i]: i+=1
        j=i
        while j<W and not row[j]: j+=1
        if j-i>2 and j<W-8: px_.append(j); py_.append(y)
        xr=xs[-1]; rx_.append(xr); ry_.append(y)
    bx,by=[],[]
    for x in range(30,70):
        col=dark[:,x]; ys=np.where(col[:H])[0]
        ys=ys[ys<H-2]
        if len(ys): bx.append(x); by.append(ys[-1])
    return dict(w=w,dark=dark,left=(np.array(lx),np.array(ly)),right=(np.array(rx_),np.array(ry_)),pup=(np.array(px_),np.array(py_)),bot=(np.array(bx),np.array(by)))
if __name__=="__main__":
    for nm,(x0,y0,x1,y1,fl) in {"e":(470,290,584,400,False),"d":(672,285,786,395,True)}.items():
        r=analyze(x0,y0,x1,y1,fl)
        print(nm,"left n",len(r['left'][0]),"pup n",len(r['pup'][0]),"bot n",len(r['bot'][0]))
        px=np.r_[r['left'][0],r['right'][0],r['bot'][0]].astype(float); py=np.r_[r['left'][1],r['right'][1],r['bot'][1]].astype(float)
        print(" ring outer",[round(v,1) for v in fit(px,py)])
        if len(r['pup'][0])>5: print(" pupil(left pts only)",r['pup'][0][:5],r['pup'][1][:5])
