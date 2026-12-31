import sys,json,soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('tts/kokoro-v1.0.onnx','tts/voices-v1.0.bin')
L=[("1","Did you know that before Excel, companies used pigeons to copy websites?",1.0),
("2","Every pigeon was given one cell.",.98),
("3","Copying five hundred products took eleven weeks.",.98),
("4","This is Gary. Gary did the prices.",.94),
("5","Then somebody clicked one button.",.98),
("6","So, the pigeons were let go.",.92),
("7","Magic Scraper finds the list, reads every page, and saves it to Excel.",1.04),
("8","Don't be a pigeon.",.94)]
v=sys.argv[1]; out={}
for n,t,s in L:
    a,sr=k.create(t,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us')
    idx=np.where(np.abs(a)>.01)[0]; a=a[max(0,idx[0]-600):idx[-1]+1800]
    sf.write(f'tts/{v}-{n}.wav',a,sr); out[n]=round(len(a)/sr,2)
print(v,out,round(sum(out.values()),1))
