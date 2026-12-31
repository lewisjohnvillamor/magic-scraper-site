import sys,os,runpy,cv2
cv2.setNumThreads(1); sys.argv=['film.py','load']
src=open('film.py').read().split("if __name__=='__main__':")[0]; exec(compile(src,'film.py','exec'))
E_=[0,115,232,350,470,585,700,805,909]; todo=[int(x) for x in os.environ.get('PARTS','0,1,2,3,4,5,6,7').split(',')]; live={}
def work(k):
    a,b=E_[k],E_[k+1]; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-threads','2','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'p{k}.mp4'],stdin=subprocess.PIPE)
    for i in range(a,b): p.stdin.write(np.clip(scene(i/FPS,i),0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
while todo or live:
    while todo and len(live)<4:
        k=todo.pop(0); pid=os.fork()
        if pid==0: work(k); os._exit(0)
        live[pid]=k
    pid,st=os.wait(); print('part',live.pop(pid),'ok' if st==0 else st,flush=True)
