import cv2,numpy as np,subprocess,sys,glob,re,json
W,H,FPS=1080,1920,30
CUT=dict(s1=0.0,s2=5.0,s3=7.75,s4=11.35,s5=15.1,s6=17.75,s7=21.0,s8=26.5,end=30.3)
Lc={}
def lay(n):
    if n not in Lc:
        im=cv2.imread(f'lay/{n}.png',-1).astype(np.float32)/255; Lc[n]=(im[...,:3]*255,im[...,3:4])   # straight alpha
    return Lc[n]
def over(f,n,a=1,dx=0,dy=0,s=1.0):
    if a<=0: return f
    c,al=lay(n)
    if dx or dy or s!=1:
        M=np.float32([[s,0,dx],[0,s,dy]]); c=cv2.warpAffine(c,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_LINEAR); al=cv2.warpAffine(al,M,(W,H))[...,None]
    al=al*a; return f*(1-al)+c*al
ease=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
pop=lambda x:1-(1-min(1,max(0,x)))**3
def clip(path,a,b,crop=None):
    c=cv2.VideoCapture(path); fps=c.get(cv2.CAP_PROP_FPS); c.set(cv2.CAP_PROP_POS_FRAMES,int(a*fps)); out=[]
    for _ in range(int((b-a)*fps)+1):
        ok,f=c.read()
        if not ok: break
        out.append(f if crop is None else f[crop[1]:crop[3],crop[0]:crop[2]].copy())
    return out,fps
def at(cl,t,speed=1.0):                      # between two frames, blended: slowed film stays smooth
    fr,fps=cl; x=min(max(0,t*fps*speed),len(fr)-1.001); i=int(x); k=x-i
    return cv2.addWeighted(fr[i],1-k,fr[min(i+1,len(fr)-1)],k,0)
def frame(img,cx,cy,w,ow=W,oh=H):            # a window of the picture, w wide, filling ow x oh
    s=ow/w; M=np.float32([[s,0,ow/2-cx*s],[0,s,oh/2-cy*s]]); return cv2.warpAffine(img,M,(ow,oh),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
rng=np.random.default_rng(7)
grains=[cv2.resize(rng.normal(0,1,(675,540)).astype(np.float32),(1080,1350),interpolation=cv2.INTER_LINEAR) for _ in range(12)]
yy,xx=np.mgrid[0:1350,0:1080].astype(np.float32); vig=1-.55*(((xx-540)/760)**2+((yy-675)/980)**2)**1.3; vig=np.clip(vig,.25,1)
def old(img,i,lo=60,hi=225,real=True):                 # 1942: grey, contrast, grain, flicker, dust, gate weave
    g=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); g=np.clip((g-lo)/(hi-lo),0,1)**1.05*235+6
    g=cv2.addWeighted(g,1.5,cv2.GaussianBlur(g,(0,0),5),-.5,0)
    r=np.random.default_rng(1000+i//2); g=g*vig*(1+r.normal(0,.022))+grains[(i//2)%12]*13
    for _ in range(r.integers(0,4)): cv2.circle(g,(int(r.integers(0,1080)),int(r.integers(0,1350))),int(r.integers(2,6)),float(r.choice([15,240])),-1)
    if r.random()<.3: x=int(r.integers(80,1000)); cv2.line(g,(x,0),(x+int(r.integers(-4,5)),1350),230,1)
    g=np.clip(g,0,255); dy=int(r.integers(-3,4)); g=np.roll(g,dy,0)
    f=np.zeros((H,W,3),np.float32); f[190:1540]=np.stack([g*.93,g*.985,g],-1); return over(f,'arch',.9) if real else f
# --- the plaza: a spreadsheet painted on the paving, under the birds
PZ='clips/pigeons-flying-away-tfvshulwvu.mp4'; pz=clip(PZ,0,6.2)
bg=np.median(np.stack([f for f in clip(PZ,9,13)[0][::6]]),0).astype(np.uint8)
def paint():
    g=cv2.imread('lay/ground.png',-1); al=g[...,3].astype(np.float32)/255
    f,vx,vy=2200.,1023.,422.                 # from the paving's own lines
    cw,rd=.42,.36; nc,nr=9,26                # a cell, in camera heights
    P=lambda X,Z:(vx+f*X/Z,vy+f/Z)
    z0=3.05; x0=-4.62*cw; z1=z0+nr*rd; X1=x0+nc*cw
    M=cv2.getPerspectiveTransform(np.float32([[0,6500],[2700,6500],[2700,0],[0,0]]),np.float32([P(x0,z0),P(X1,z0),P(X1,z1),P(x0,z1)]))
    S=np.diag([3.,3.,1.]); big=cv2.warpPerspective(al,(S@M),(1920*3,1080*3),flags=cv2.INTER_AREA); a=cv2.resize(big,(1920,1080),interpolation=cv2.INTER_AREA)
    a[:578]=0; a[578:590]*=np.linspace(0,1,12)[:,None]
    t=cv2.cvtColor(bg,cv2.COLOR_BGR2GRAY).astype(np.float32); d=t-cv2.GaussianBlur(t,(0,0),9); a=a*np.clip(.86+d/38,.25,1); return a[...,None]
PA=paint()
def plaza(t,speed=1.0,sheet=1.0):
    f=at(pz,t,speed).astype(np.float32); d=np.abs(f-bg).max(2); d=cv2.GaussianBlur(d,(0,0),1.2); m=np.clip((d-14)/16,0,1)
    m=cv2.dilate(m,np.ones((3,3)))[...,None]; a=PA*(1-m)*sheet
    lit=cv2.GaussianBlur(bg,(0,0),25).astype(np.float32)/150*np.float32([238,240,240]); return f*(1-a)+np.clip(lit,0,250)*a
birds=[(343*2.133,250*2.133,'t1'),(385*2.133,252*2.133,'t2'),(478*2.133,228*2.133,'t3'),(526*2.133,250*2.133,'t4')]
cage=clip('clips/fb32.mp4',222.9,225.6); nest=clip('clips/fb32.mp4',207.6,210.2); hands=clip('clips/fb32.mp4',284.2,286.2); flock=clip('clips/fb32.mp4',201.3,203.8)
gary=clip('clips/pigeon-in-a-playground-sdjxrwkc1q.mp4',4.0,13.5)
ui={n:cv2.imread(f'ui2/{n}.png') for n in ('found','done','menu','run-9','run-18','run-27','run-36','run-45','run-54')}
BX=json.load(open('ui2/box.json')); box=BX['start']; xb=BX['xlsx']
fade=1;paper=np.full((H,W,3),(250,250,250),np.float32)
def card(f,img,x,y,w,a=1):                   # the popup, with corners and a shadow
    h=int(img.shape[0]*w/img.shape[1]); p=cv2.resize(img,(int(w),h),interpolation=cv2.INTER_AREA).astype(np.float32); m=np.zeros((h,int(w)),np.uint8); r=26
    cv2.rectangle(m,(r,0),(int(w)-r,h),255,-1); cv2.rectangle(m,(0,r),(int(w),h-r),255,-1); [cv2.circle(m,c,r,255,-1,cv2.LINE_AA) for c in((r,r),(int(w)-r-1,r),(r,h-r-1),(int(w)-r-1,h-r-1))]
    pad=90; big=np.zeros((h+2*pad,int(w)+2*pad),np.float32); big[pad:pad+h,pad:pad+int(w)]=m/255.; sh=cv2.GaussianBlur(big,(0,0),30)*.38
    def put(src,al,X,Y):
        X,Y=int(X),int(Y); x0,y0=max(0,X),max(0,Y); x1,y1=min(W,X+al.shape[1]),min(H,Y+al.shape[0])
        if x1<=x0 or y1<=y0: return
        A=al[y0-Y:y1-Y,x0-X:x1-X,None]*a; s=src if np.isscalar(src) else src[y0-Y:y1-Y,x0-X:x1-X]; f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-A)+s*A
    put(20.,sh,x-pad,y-pad+26); put(p,m/255.,x,y); return f
def scene(t,i):
    C=CUT
    if t<C['s2']:
        if t<1.8: return over(old(frame(at(nest,t),292,182,282-14*t/1.8,1080,1350),i,58,176),'c1a')
        u=t-1.8; f=old(frame(plaza(u,.84),985,560,820-90*ease(u/3.2),1080,1350),i,25,200,False); return over(f,'c1b')
    if t<C['s3']:
        u=t-C['s2']; z=590-34*ease(u/2.75); cx,cy=965,628; f=old(frame(plaza(2.69/.95-u,.95),cx,cy,z,1080,1350),i,25,200,False); s=1080/z
        for k,(bx,by,n) in enumerate(birds):
            a=pop((u-.45-k*.2)/.16)
            if a>0: f=over(f,n,a,540+(bx-cx)*s-42,190+675+(by-cy)*s-66-14*(1-a))
        return over(f,'c2')
    if t<C['s4']:
        u=t-C['s3']
        if u<1.35: f=old(frame(at(hands,u,.9),290,185,288-14*u,1080,1350),i,75,240)
        else:
            f=old(frame(at(flock,u-1.35,.95),330,180,288,1080,1350),i,95,215); w=min(11,1+int(11*((u-1.35)/1.75)**1.5)); f=over(f,f'w{w}')
        return over(f,'c3')
    if t<C['s5']:
        u=t-C['s4']; e=ease(u/3.75); z=604-160*e; f=frame(at(gary,u),845-72*e,max(z*.8889+1,540-175*e),z).astype(np.float32)
        f=over(f,'gary',1,-1080*(1-pop((u-.55)/.3))); return over(f,'c4a') if .4<u<1.55 else over(f,'c4b') if u>=1.55 else f
    if t<C['s6']:
        u=t-C['s5']; z=ease((u-.1)/1.3); w=920+700*z; bx=(box[0]+box[2]/2)/460; by=(box[1]+box[3]/2)/460; x=(80)*(1-z)+(690-bx*w)*z; y=500*(1-z)+(1075-by*w)*z
        press=1 if 1.72<u<1.86 else 0; f=card(paper.copy(),ui['found'],x,y,w); X,Y=x+bx*w,y+by*w; k=ease((u-.35)/1.2)
        if u>1.72: r=(u-1.72)/.5; cv2.circle(f,(int(X),int(Y)),int(30+190*pop(r)),(27,24,24),int(max(1,12*(1-r))),cv2.LINE_AA) if r<1 else None
        f=over(f,'cur',1,X-8+(1-k)*330,Y+4+(1-k)*620,1.0-.12*press); return over(f,'c5')
    if t<C['s7']:
        u=t-C['s6']; sp=.92; z=606-34*ease(u/3.2); f=frame(np.clip(plaza(u+2.25/sp,sp),0,255),965,540,z); f=np.clip((f.astype(np.float32)-8)*1.1,0,255); return over(f,'c6')
    if t<C['s8']:
        u=t-C['s7']; f=paper.copy()
        if u<3.75:
            n=[9,18,27,36,45,54][min(5,int(max(0,u-.25)/.33))]; img=ui['done'] if u>2.2 else ui[f'run-{n}']; img=ui['menu'] if u>2.62 else img; a=pop(u/.3); out=ease((u-3.4)/.3); f=card(f,img,80-1100*out,455+70*(1-a),920,a)
            k=ease((u-2.3)/.72); X,Y=80+(xb[0]+70)*2,455+(xb[1]+xb[3]*.55)*2; v=(u-3.18)/.3
            if 0<v<1: cv2.circle(f,(int(X),int(Y)),int(20+90*pop(v)),(27,24,24),int(max(1,8*(1-v))),cv2.LINE_AA)
            if u>2.3 and out<=0: f=over(f,'cur',1,X-8+(1-k)*330,Y+4+(1-k)*620,.8)
            f=over(f,'h7a',a*(1-ease((u-3.3)/.2)))
        if u>3.4: k=pop((u-3.4)/.4); z=1+.035*max(0,u-3.4)/2.1; f=over(f,'xl',1,1100*(1-k)+540*(1-z),455*(1-z),z); f=over(f,'h7b',pop((u-3.52)/.3))
        return f
    u=t-C['s8']; f=frame(at(gary,u+4.2),800,538,604-14*u).astype(np.float32); y=np.linspace(0,1,H)[:,None,None]; k=np.clip((y-.36)/.2,0,1)**1.1; bl=cv2.GaussianBlur(f,(0,0),16)
    f=f*(1-k)+(bl*.17+np.float32([9,11,14]))*k; f=over(f,'end',pop(u/.3),0,50*(1-pop(u/.3))); return over(f,'endfine',pop((u-1.5)/.4))
if __name__=='__main__':
    if sys.argv[1]=='still':
        ims=[cv2.resize(np.clip(scene(float(t),int(float(t)*30)),0,255).astype(np.uint8),(360,640),interpolation=cv2.INTER_AREA) for t in sys.argv[2:]]
        while len(ims)%6: ims.append(ims[0]*0)
        cv2.imwrite('thumb/st.png',np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)])); sys.exit()
    a,b,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
    for i in range(a,b): p.stdin.write(np.clip(scene(i/FPS,i),0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
