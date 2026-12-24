# 把 Flow 原曲剪到片长：一段从头放到进古町，让三味线；另一段从庭园接回来，一直放到原曲自己的结尾，最后一个音落在片尾前。中间不重复、不硬接。
# 用法：uv run --python 3.11 --with librosa --with scipy python music/fit.py <片子目录> <原曲.wav> <大概拍速> <输出.wav> <留多长收尾>    片长改了重跑就行
import json,re,subprocess,sys,os,numpy as np,librosa
from pathlib import Path
film,raw,bpm,out,tail=Path(sys.argv[1]),sys.argv[2],float(sys.argv[3]),sys.argv[4],float(sys.argv[5]); R=48000
D=[float(v) for v in re.search(r'const DUR\s*=\s*\[([^\]]+)\]',(film/'src/plan.js').read_text())[1].split(',')]; G=[0.]*len(D); Q=[0.]*len(D)
for f in (film/'src/links').glob('*.js'):
    t=f.read_text(); k=int(re.search(r'\blink\((\d+),',t)[1]); G[k]=float(re.search(r'\bLEN = ([\d.]+)',t)[1]); m=re.search(r'\bTRIM = ([\d.]+)',t); Q[k]=float(m[1]) if m else 0
C=[0.]
for d,g,q in zip(D,G,Q): C.append(C[-1]+d-q+g)
T=C[-1]; x,_=librosa.load(raw,sr=R,mono=False); m=librosa.resample(x.mean(0),orig_sr=R,target_sr=22050)
_,b=librosa.beat.beat_track(y=m,sr=22050,hop_length=256,start_bpm=bpm); b=librosa.frames_to_time(b,sr=22050,hop_length=256); on=librosa.onset.onset_detect(y=m,sr=22050,hop_length=256,units='time',delta=.12)
beat=np.median(np.diff(b)); last=on[on<len(m)/22050-.3][-1]; bars=b[::4]
aim=T-tail; best=min(((abs((last-p)/(aim-C[2])-1),p) for p in bars if p>8),key=lambda v:v[0]); p=best[1]; ratio=(aim-C[2])/(last-p)     # 从哪一小节接，最后一个音正好落在片尾前
def stretch(y,r):
    if abs(r-1)<1e-4: return y
    tmp=out+'.tmp'; import soundfile as sf; sf.write(tmp+'.wav',y.T,R); subprocess.run(['rubberband','-q','-3','-t',str(r),tmp+'.wav',tmp+'2.wav'],check=True); z,_=librosa.load(tmp+'2.wav',sr=R,mono=False); os.remove(tmp+'.wav'); os.remove(tmp+'2.wav'); return z
N=round(T*R); y=np.zeros((2,N)); e=C[1]+1.2      # 开头那段：退到三味线第一拨（s1+1.3）为止，中间不留空
a=x[:,:int((e+.1)*R)].copy(); n=int(1.5*R); i=int((C[1]-.2)*R); a[:,i:]*=np.cos(np.clip((np.arange(a.shape[1]-i))/n,0,1)*np.pi/2)**1.3; y[:,:a.shape[1]]+=a
z=stretch(x[:,int((p-.03)*R):],ratio); k=int((C[2]-.03*ratio)*R); z=z[:,:N-k]; z[:,:int(.02*R)]*=np.linspace(0,1,int(.02*R)); y[:,k:k+z.shape[1]]+=z
q=np.where(np.abs(y).max(0)>.01)[0][-1]; n=int(1.1*R); y[:,q-n:q]*=np.cos(np.linspace(0,np.pi/2,n))**1.2; y[:,q:]=0      # 原曲收得突然的，最后一秒慢慢退
f=int(.35*R); y[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f)); y*=10**(-3/20)/np.abs(y).max(); import soundfile as sf; sf.write(out,y.T,R)
bb=C[2]+(b-p)*ratio; near=lambda t:round(float(min(abs(bb-t))),2)
print(Path(raw).parent.name,'拍 %.3f 原曲最后一个音 %.2f，庭园从原曲 %.2f 秒接，快慢 %.3f'%(beat,last,p,ratio),'片长 %.2f'%T,'离最近一拍：居酒屋 %s 苗场夜 %s'%(near(C[5]),near(C[6])))
