from medir import *
T=4.4
def geometry(nm):
    x0,y0,x1,y1,fl={"e":(470,290,584,400,False),"d":(672,285,786,395,True)}[nm]
    r=analyze(x0,y0,x1,y1,fl)
    px=np.r_[r['left'][0],r['right'][0],r['bot'][0]].astype(float); py=np.r_[r['left'][1],r['right'][1],r['bot'][1]].astype(float)
    cx,cy,rx,ry=fit(px,py)
    # pupila: borda esquerda medida + borda interna direita/baixo do anel
    ys=np.arange(35,90); 
    ppx=r['pup'][0].astype(float); ppy=r['pup'][1].astype(float)
    t=np.linspace(-0.2,1.0,25)
    ang=np.linspace(-0.45,1.2,30)  # lado direito/baixo do anel interno
    ix=cx+(rx-T)*np.cos(ang); iy=cy+(ry-T)*np.sin(ang)
    qx=np.r_[ppx[ppy<80],ix]; qy=np.r_[ppy[ppy<80],iy]
    pcx,pcy,prx,pry=fit(qx,qy)
    return dict(box=(x0,y0,x1,y1,fl),ring=(cx,cy,rx,ry),pupil=(pcx,pcy,prx,pry),res=r)
if __name__=="__main__":
    out=im.copy(); d=ImageDraw.Draw(out)
    for nm in "ed":
        g=geometry(nm); x0,y0,x1,y1,fl=g['box']
        def to(x,y): return (x1-1-x if fl else x0+x, y0+y)
        for key,col in (("ring",(255,0,0)),("pupil",(0,200,0))):
            cx,cy,rx,ry=g[key]; 
            pts=[to(cx+rx*np.cos(a),cy+ry*np.sin(a)) for a in np.linspace(0,2*np.pi,200)]
            d.line(pts+[pts[0]],fill=col,width=1)
        print(nm,{k:[round(float(v),1) for v in g[k]] for k in("ring","pupil")})
    out.crop((460,280,800,410)).resize((1360,520),Image.LANCZOS).save("overlay.png")
