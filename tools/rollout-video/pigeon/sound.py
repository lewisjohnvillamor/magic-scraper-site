import sys
OLDUI=len(sys.argv)>1 and sys.argv[1]=='old'   # the first version, with the old look
# Narration, my own music and made-up sounds. Nothing here is a recording by someone else.
import numpy as np, soundfile as sf, subprocess
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly
SR=48000; D=30.3; N=int(SR*D); rng=np.random.default_rng(7); T=np.arange(N)/SR
bp=lambda x,lo,hi,o=2:sosfiltfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def add(b,x,t,g=1.):
    i=int(t*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
OLD=11.35
# narration
vo=np.zeros(N); at={1:.12,2:5.12,3:7.88,4:11.8,5:15.2,6:17.95,7:21.1,8:26.75}
for n,t in at.items():
    a,sr=sf.read(f'tts/bm_george-{n}.wav'); a=resample_poly(a,2,1); a*=.11/np.sqrt(np.mean(a[np.abs(a)>.01]**2))
    if t<OLD: a=.8*np.tanh(1.5*bp(a,170,5200))+.12*a     # a newsreel, still easy to understand
    add(vo,a,t); assert sr==24000
    print(n,t,round(t+len(a)/SR,2))
# old piano for the old film, cut dead at Gary
raw=subprocess.run(['ffmpeg','-v','error','-i','/home/user/magic-scraper-video/public/january.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
j=np.frombuffer(raw,np.float32).astype(float); M=int(OLD*SR); pos=np.arange(M)*1.03+SR*.0032*np.sin(2*np.pi*.7*T[:M])*1.0+SR*.0004*np.sin(2*np.pi*6.1*T[:M])+SR*.05
st=np.argmax(np.abs(j)>.02); old=np.interp(pos+st,np.arange(len(j)),j); old=np.tanh(2.2*bp(old,260,3300)/np.max(np.abs(old)))
hiss=bp(rng.standard_normal(M),700,6000)*.014; cr=np.zeros(M)
for i in rng.integers(0,M-400,150): cr[i:i+90]+=np.exp(-np.arange(90)/14)*rng.standard_normal(90)*rng.uniform(.05,.3)
proj=np.zeros(M)
for k in np.arange(0,OLD-.05,1/16): i=int(k*SR); e=np.exp(-np.arange(700)/120); proj[i:i+700]+=e*rng.standard_normal(700)*.05
proj=bp(proj,300,2500)
mus=np.zeros(N); old=old*.15/ (np.sqrt(np.mean(old**2))/.35); mus[:M]+=old; amb=np.zeros(N); amb[:M]+=hiss+cr*.55+proj
# a needle being lifted, right at the cut
z=np.arange(int(.22*SR))/SR; nl=bp(rng.standard_normal(len(z)),500,5000)*np.sin(np.pi*z/.22)**2*.35; add(amb,nl,OLD-.16)
# quiet square for Gary
g=int(3.75*SR); air=lp(rng.standard_normal(g),500)*.02; add(amb,air,OLD)
def coo(f0,d,trem):
    t=np.arange(int(d*SR))/SR; f=f0*(1+.10*np.sin(np.pi*t/d)-.03*t/d); ph=2*np.pi*np.cumsum(f)/SR
    e=np.sin(np.pi*np.clip(t/d,0,1))**.7; a=1-trem*(.5+.5*np.sin(2*np.pi*23*t))
    x=np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+.05*lp(rng.standard_normal(len(t)),900); return x*e*a
sfx=np.zeros(N)
for t,f,d,tr,gn in [(14.5-.02,370,.16,.2,.15),(14.68,430,.32,.75,.24),(28.75,370,.16,.2,.13),(28.93,440,.36,.75,.22),(29.36,365,.24,.5,.13)]: add(sfx,coo(f,d,tr),t,gn)
# the click
c=np.arange(int(.05*SR))/SR; k=np.exp(-c*260)*np.sin(2*np.pi*2300*c)+np.exp(-c*420)*rng.standard_normal(len(c))*.6
add(sfx,k,16.82,.5); add(sfx,k,16.93,.26)
if not OLDUI: add(sfx,k,24.18,.4); add(sfx,k,24.29,.2)
# wings: many birds, each a run of soft beats
for _ in range(9):
    t=18.25+rng.uniform(0,.75); r=rng.uniform(8.5,11.5); pan=rng.uniform(.4,1)
    for b in range(rng.integers(8,16)):
        n=int(.075*SR); e=np.sin(np.pi*np.arange(n)/n)**1.5; add(sfx,bp(rng.standard_normal(n),260,2600)*e,t+b/r,.2*pan*np.exp(-b*.11))
n=int(.45*SR); e=np.sin(np.pi*np.arange(n)/n)**2; add(sfx,bp(rng.standard_normal(n),500,4500)*e,23.8 if OLDUI else 24.38,.16)    # the sheet slides in
# page ticks as each page is read
for i in range(6):
    n=int(.06*SR); q=np.arange(n)/SR; add(sfx,np.sin(2*np.pi*(660*2**(i*2/12))*q)*np.exp(-q*60),21.25+i*.33,.09)
# the happy part: electric piano, round bass, soft drums and snaps. Four bars from the
# take-off to the end card, so the last chord lands with the slogan.
S0,S1=17.75,26.5; BAR=(S1-S0)/4; B=BAR/4; m2f=lambda m:440*2**((m-69)/12); hap=np.zeros(N+SR*3)
def ep(m,d,v=1.):                             # a tine piano: a sine bent by another, softer as it rings
    n=int((d+.25)*SR); t=np.arange(n)/SR; f=m2f(m); mod=np.sin(2*np.pi*f*t)*(1.1*v*np.exp(-t*5)+.18)+.16*v*np.exp(-t*22)*np.sin(2*np.pi*14*f*t)
    e=np.exp(-t*1.25)*np.minimum(1,t/.004)*np.clip((d+.25-t)/.25,0,1)**1.5
    return np.sin(2*np.pi*f*t+mod)*e*(1+.13*np.sin(2*np.pi*5.2*t))*v
def bass(m,d):
    n=int(d*SR); t=np.arange(n)/SR; f=m2f(m); return np.tanh(1.3*(np.sin(2*np.pi*f*t)+.22*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.006)*np.clip((d-t)/.05,0,1)*np.exp(-t*1.1)
def kick():
    t=np.arange(int(.24*SR))/SR; return np.sin(2*np.pi*(48*t+(110-48)/38*(1-np.exp(-38*t))))*np.exp(-t*15)
def snap():
    n=int(.13*SR); t=np.arange(n)/SR; return bp(rng.standard_normal(n),1500,3600)*(np.exp(-t*70)+.35*np.exp(-np.abs(t-.011)*260))
def hat(v):
    n=int(.05*SR); t=np.arange(n)/SR; return hp(rng.standard_normal(n),7500)*np.exp(-t*95)*v
def bell(m,d=.9):
    t=np.arange(int(d*SR))/SR; f=m2f(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*4.5)*np.minimum(1,t/.003)
CH=[(36,(64,67,71,74)),(33,(64,67,71,72)),(41,(64,67,69,72)),(43,(65,69,71,76))]          # Cmaj9, Am9, Fmaj9, G13
TUNE=[[(0,79),(1.5,76),(2.5,74)],[(0,76),(1.5,72),(3,71)],[(0,72),(1.5,76),(2.5,79)],[(0,81),(1,79),(2.5,74)]]
for b,(ro,ch) in enumerate(CH):
    t=S0+b*BAR
    for at_,d,v in ((0,1.4*B,.95),(2*B,.9*B,.6),(3*B,.9*B,.75)):
        for q,m in enumerate(ch): add(hap,ep(m,d,v),t+at_+q*.004,.17)
    for at_,d,m in ((0,1.3,ro),(1.5,.45,ro),(2,1.2,ro+7 if ro<40 else ro),(3.5,.45,ro+12 if ro<40 else ro)): add(hap,bass(m,d*B),t+at_*B,.42)
    for at_ in (0,1.5,2): add(hap,kick(),t+at_*B,.6 if at_!=1.5 else .35)
    for at_ in (1,3): add(hap,snap(),t+at_*B,.55)
    for h in range(8): add(hap,hat(1. if h%2 else .55),t+h*B/2,.16)
    for at_,m in TUNE[b]: add(hap,bell(m),t+at_*B,.12)
for q,m in enumerate((60,64,67,71,74)): add(hap,ep(m,2.6,.8),S1+q*.012,.2)
add(hap,bass(36,2.2),S1,.45); add(hap,kick(),S1,.6); add(hap,bell(84,1.6),S1+.02,.12)
hap=hap[:N]; mus+=hap*.17/(np.sqrt(np.mean(hap[int(18*SR):int(28*SR)]**2)))*.34
# music steps back while someone is speaking
e=np.abs(vo); w=int(.12*SR); e=np.convolve(e,np.ones(w)/w,'same'); d=np.clip(e/.03,0,1); w=int(.2*SR); d=np.convolve(d,np.ones(w)/w,'same')
mix=vo*1.0+mus*(1-.6*d)+amb*(1-.35*d)*.9+sfx*(1-.3*d)
mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR)); mix/=np.max(np.abs(mix))*1.05
sf.write('mix.wav',mix,SR)
import re
def loud(f): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
g=-14-loud('mix.wav')
for _ in range(3):
    subprocess.run(f'ffmpeg -v error -y -i mix.wav -af "pan=stereo|c0=c0|c1=c0,volume={g}dB,aresample=192000,alimiter=limit=0.82:level=0:attack=3:release=60,aresample=48000" -ar 48000 -ac 2 mix-new.wav',shell=True,check=True); l=loud('mix-new.wav'); g+=-14-l
print('LUFS',l)
