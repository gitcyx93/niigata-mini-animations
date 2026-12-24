# 把 Flow 原曲剪到片长：整首不停，只在庭园附近的小节线上跳过几小节，一直放到原曲自己的结尾。
# 用法：uv run --python 3.11 --with librosa --with scipy python music/fit.py <片子目录> <原曲.wav> <大概拍速> <输出.wav> <留多长收尾> [<鼓分轨> <其余分轨> <垫底.wav>]    后三个：同样剪法再出一条没有主旋律的，给三味线让位用。片长改了重跑就行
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
aim=T-tail; bar=np.median(b[4:]-b[:-4])      # 整首不停：在庭园那一刻附近的小节线上跳过整数个小节，最后一个音正好落在片尾前
n=round((last-aim)/bar); p1=min(bars,key=lambda v:abs(v-C[2])); p2=p1+n*bar; p2=b[np.argmin(abs(b-p2))]; ratio=aim/(p1+last-p2)
def stretch(y,r):
    if abs(r-1)<1e-4: return y
    tmp=out+'.tmp'; import soundfile as sf; sf.write(tmp+'.wav',y.T,R); subprocess.run(['rubberband','-q','-3','-t',str(r),tmp+'.wav',tmp+'2.wav'],check=True); z,_=librosa.load(tmp+'2.wav',sr=R,mono=False); os.remove(tmp+'.wav'); os.remove(tmp+'2.wav'); return z
N=round(T*R); h=int(.012*R); u,v=int(p1*R),int(p2*R); w=np.sin(np.linspace(0,np.pi/2,2*h)); 
def cut(x): y=np.zeros((2,N)); s=np.concatenate([x[:,:u-h],x[:,u-h:u+h]*w[::-1]+x[:,v-h:v+h]*w,x[:,v+h:]],1); z=stretch(s,ratio)[:,:N]; y[:,:z.shape[1]]=z; return y
y=cut(x)
q=np.where(np.abs(y).max(0)>.01)[0][-1]; n=int(1.1*R); y[:,q-n:q]*=np.cos(np.linspace(0,np.pi/2,n))**1.2; y[:,q:]=0      # 原曲收得突然的，最后一秒慢慢退
f=int(.35*R); y[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f)); G0=10**(-3/20)/np.abs(y).max(); y*=G0; import soundfile as sf; sf.write(out,y.T,R)
if len(sys.argv)>8:
    from scipy.signal import butter,sosfiltfilt; a,o=[librosa.load(p,sr=R,mono=False)[0] for p in sys.argv[6:8]]; sf.write(sys.argv[8],cut(a+sosfiltfilt(butter(4,240,'lp',fs=R,output='sos'),o)).T*G0,R)      # 节奏全留，旋律乐器只留最低的那一层

bb=np.r_[b[b<p1-.05],b[b>=p2-.05]-p2+p1]*ratio; near=lambda t:round(float(min(abs(bb-t))),2); json.dump([round(float(v),4) for v in bb],open(out+'.beats.json','w'))
print(Path(raw).parent.name,'每拍 %.4f，原曲 %.2f 跳到 %.2f（%d 拍），快慢 %.3f，最后一个音落在 %.2f'%(beat*ratio,p1,p2,round((p2-p1)/beat),ratio,aim),'片长 %.2f'%T,'离最近一拍：庭园 %s 居酒屋 %s 苗场夜 %s'%(near(C[2]),near(C[5]),near(C[6])))
