#!/usr/bin/env python3
# 把 cues.json 里的声音按画面时刻摆好，写成 Foleyhand 影片工程（review.json + 等长分轨）和一条总混。
# 用法：python3 build.py <片子目录> <画面.mp4> <输出目录>    要有 numpy、scipy、ffmpeg
# 镜的起点只从片子的 src/plan.js 读。只用固定的随机种子，同样的输入出同样的声音。
import json,re,shutil,subprocess,sys,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly,sosfilt
from fractions import Fraction
R=48000; here=Path(__file__).parent; film,video,out=map(Path,sys.argv[1:4]); C=json.load(open(here/'cues.json')); (out/'stems').mkdir(parents=True,exist_ok=True)
shutil.copyfile(video,out/video.name) if (out/video.name).resolve()!=video.resolve() else None
plan=(film/'src/plan.js').read_text(); T=float(re.search(r'const T = ([\d.]+)',plan)[1]); CUT=[T if v.strip()=='T' else float(v) for v in re.search(r'const CUT\s*=\s*\[([^\]]+)\]',plan)[1].split(',')]
N=round(T*R); db=lambda v:10**(v/20); rng=np.random.default_rng(7)
def load(p): 
    raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(p),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout; x=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); return x
src=lambda i:load(here/'src'/f'{i}.flac')
def filt(x,hp=None,lp=None):
    if hp: x=sosfiltfilt(butter(2,hp,'hp',fs=R,output='sos'),x,axis=0)
    if lp: x=sosfiltfilt(butter(2,lp,'lp',fs=R,output='sos'),x,axis=0)
    return x
def speed(x,r):                                   # r>1 更高更短
    f=Fraction(1/r).limit_denominator(200); return resample_poly(x,f.numerator,f.denominator,axis=0)
def fade(x,i=.004,o=.02):
    x=x.copy(); a,b=min(len(x),int(i*R)),min(len(x),int(o*R)); x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]; x[len(x)-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]; return x
rms=lambda x:np.sqrt((x**2).mean()+1e-20)
def loud(x):                                      # 最响的 50 毫秒
    n=int(.05*R); m=(x**2).mean(1); m=np.pad(m,(0,max(0,n-len(m)))); c=np.cumsum(np.r_[0,m]); return np.sqrt((c[n:]-c[:-n]).max()/n+1e-20)
def put(t,x,at):
    i=round(at*R); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i); 
    if n>0: t[i:i+n]+=x[:n]
def room(x,sec,mix):                              # 一点点房间的回声，免得干
    n=int(sec*R); ir=rng.standard_normal((n,2))*np.exp(-6.9*np.arange(n)/n)[:,None]; ir=filt(ir,200,4500); ir/=np.sqrt((ir**2).sum(0)); L=len(x)+n; F=np.fft; w=F.irfft(F.rfft(x,L,axis=0)*F.rfft(ir,L,axis=0),L,axis=0); y=np.zeros((L,2)); y[:len(x)]=x; return y+mix*w
tracks=[]
def add(id,group,name,x,events,srcs,reason,**k): tracks.append(dict(id=id,group=group,name=name,x=x,events=events,srcs=srcs,reason=reason,**k))
# ———— 环境：一镜一条，切镜的 0.42 秒里交叉，和画面里的遮挡同时 ————
X=.42; tt=np.arange(N)/R
def window(i):
    a,b=CUT[i],CUT[i+1]; w=np.ones(N)
    if i: w*=np.clip((tt-(a-X))/(2*X),0,1)
    if i<len(CUT)-2: w*=np.clip(((b+X)-tt)/(2*X),0,1)
    return np.sin(w*np.pi/2)
def tile(x,off):                                  # 首尾交叉接成循环，off 是循环里的起点（秒）
    c=int(min(1.0,len(x)/R/4)*R); u=np.sin(np.linspace(0,np.pi/2,c))[:,None]; y=x[:-c].copy(); y[:c]=y[:c]*u+x[-c:]*u[::-1]; return y[(np.arange(N)+round(off*R))%len(y)]
for b in C['beds']:
    x=src(b['src']); x=x[int(b.get('from',0)*R):int(b['to']*R) if 'to' in b else None]; x=filt(x,b.get('hp'),b.get('lp')); x=x/rms(x)*db(b['db'])
    y=tile(x,-T if b.get('join') else 0)*window(b['scene'])[:,None]      # 夜里的风在片尾正好走到片头那一刻，循环接得上
    add(b['id'],'环境',b['name'],y,[[max(0,CUT[b['scene']]-X),min(T,CUT[b['scene']+1]+X)]],[b['src']],'垫在这一镜下面')
# ———— 雪地脚步：按画面里每走 70 厘米一步 ————
raw=filt(src('187381'),150); env=np.convolve((raw**2).mean(1),np.ones(480)/480,'same')**.5; peaks=[]
for i in np.argsort(-env)[::50]:
    if env[i]<.12*env.max(): break
    if all(abs(i-p)>.35*R for p in peaks) and i>.1*R and i<len(raw)-.3*R: peaks.append(int(i))
grains=[fade(raw[p-int(.07*R):p+int(.2*R)],.02,.1) for p in peaks[:8]]
for k,s in C['steps'].items():
    y=np.zeros((N,2)); ev=[]
    for j,a in enumerate(s['at']):
        g=speed(grains[j%len(grains)],rng.uniform(.92,1.1)); g=filt(g,None,5000); g=g/loud(g)*db(s['db']+rng.uniform(-3,1)); at=CUT[s['scene']]+a; put(y,g,at-.07); ev.append([at-.05,at+.2])
    add('steps_'+k,'动作','雪地脚步（早）' if k=='am' else '雪地脚步（夜）',y,[[ev[0][0],ev[-1][1]]],['187381'],'每一步都落在画面里脚着地的那一格')
# ———— 三味线：画面里拨子落下 15 次，一次一个音 ————
P=C['pluck']; m=load(here/'music/stable-shami-notes.mp3'); low,high=m[int(7.45*R)-int(.02*R):int(9.9*R)],m[int(12.31*R)-int(.02*R):int(14.7*R)]
semi=dict(C=0,D=2,Eb=3,F=5,G=7,A=9,Bb=10); freq=lambda n:261.626*2**((semi[n[:-1]]+12*(int(n[-1])-4))/12)
def onset(x): e=np.abs(x).max(1); return int(np.argmax(e>.25*e.max()))
low,high=(v[max(0,onset(v)-48):] for v in(low,high)); y=np.zeros((N,2)); base=CUT[P['scene']]+P['first']
for j,(b,n) in enumerate(zip(P['beats'],P['notes'])):
    f=freq(n); s,f0=(low,153.) if f<215 else (high,306.); g=speed(s,f/f0); nxt=P['beats'][j+1]-b if j+1<len(P['beats']) else 1.3; g=fade(g[:int((nxt+.08)*R)],.001,.1); g=g/loud(g)*db(P['db']+(2 if j in(0,9) else rng.uniform(-3,0))); put(y,g,base+b)
y=room(y,.45,.12)[:N]; y*=(1-np.clip((tt-(CUT[P['scene']+1]-X))/(2*X),0,1))[:,None]
add('shamisen','三味线','三味线（生成的单音，逐拨对画面）',y,[[base,CUT[P['scene']+1]+X]],['music:stable-shami-notes'],'画面里乐手的每一拨',risk='AI 生成的音色，不是真人录音；句子是 agent 编的')
# ———— 动作 ————
for h in C['hits']:
    a,b=h['cut']; x=filt(src(h['src']),h.get('hp',90),h.get('lp'))[int(a*R):int(b*R)]
    if 'slow' in h: x=speed(x,h['slow'])
    if 'rise' in h:                               # 音高慢慢升：杯子越倒越满，车越开越快
        n=len(x); r=np.linspace(1,h['rise'],n); p=np.cumsum(r)-1; p=p[p<n-1]; x=np.stack([np.interp(p,np.arange(n),x[:,c]) for c in(0,1)],1)
    lead=onset(x)/R if h.get('align') else 0
    x=fade(x,h.get('in',.004),h.get('out',.06)); x=x/loud(x)*db(h['db']); y=np.zeros((N,2)); at=CUT[h['scene']]+h['at']
    if h['scene'] in(3,5): x=room(x,.6 if h['scene']==3 else .3,.15 if h['scene']==3 else .08)
    put(y,x,at-lead); add(h['id'],h['group'],h['name'],y,[[at,min(T,at+len(x)/R)]],[h['src']],'对准画面里的动作')
# ———— 配乐：几首候选对齐到同一响度，让位一样 ————
g=np.zeros(N)
for d in C['music']['dips']:
    a,b,r=CUT[d['scene']]+d['from'],CUT[d['scene']]+d['to'],d['ramp']; g+=d['db']*np.clip((tt-a+r)/r,0,1)*np.clip((b+r-tt)/r,0,1)
def lufs(p,x):
    raw=x.astype(np.float32).tobytes(); e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
takes=[]
for n in C['music']['takes']:
    x=load(here/'music'/f'{n}.mp3')[:N]; x=np.pad(x,((0,N-len(x)),(0,0))); x*=db(C['music']['lufs']-lufs(n,x)); x=fade(x,.02,.6); takes.append((n,x*db(g)[:,None]))
# ———— 写出来 ————
def wav(path,x):
    assert np.abs(x).max()<1,f'{path} 超过 0 dBFS'
    with wave.open(str(path),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.round(x*32767)).astype('<i2').tobytes())
S=json.load(open(here/'sources.json')); cite=lambda ids:[S[i] for i in ids]
rv=dict(title='新潟市一日漫游 · 配音',video=video.name,fps=30,duration=T,marks=[],scenes=[[n,a] for n,a in zip(['苗场早','古町','斋藤家','今代司','万代','居酒屋','苗场夜'],CUT)],tracks=[])
rv['marks']=[[t['name'],round(t['events'][0][0],3),round(t['events'][0][1],3)] for t in tracks if t['group']=='动作' or t['id']=='shamisen']
mk=lambda id,group,name,file,ev,srcs,reason,**k:dict(id=id,group=group,name=name,file=file,events=[dict(at=round(a,3),end=round(b,3)) for a,b in ev],sources=cite(srcs),reason=reason,status='试混',**k)
M=db(C.get('master',0)); total=np.zeros((N,2))                # 整体一起抬，比例不变
for t in tracks: t['x']=t['x']*M
takes=[(n,x*M) for n,x in takes]
for t in tracks: wav(out/'stems'/(t['id']+'.wav'),t['x']); total+=t['x']; rv['tracks'].append(mk(t['id'],t['group'],t['name'],f"stems/{t['id']}.wav",t['events'],t['srcs'],t['reason'],**({'risk':t['risk']} if 'risk' in t else {})))
ms=[]
for n,x in takes: wav(out/'stems'/f'music-{n}.wav',x); ms.append(mk('music','配乐','配乐｜'+S['music:'+n]['title'],f'stems/music-{n}.wav',[[0,T]],['music:'+n],'贯穿全片，古町让给三味线，碰杯前收一下',risk='AI 生成，没有人听过'))
rv['tracks'].append({**ms[0],'alternatives':[{**m,'id':f'music_{i}'} for i,m in enumerate(ms[1:],1)]})
json.dump(rv,open(out/'review.json','w'),ensure_ascii=False,indent=1)
total+=takes[0][1]; pk=20*np.log10(np.abs(total).max()); print('总混峰值 %.1f dBFS，响度 %.1f LUFS'%(pk,lufs('t',total)))
wav(out/'mix.wav',total); json.dump({t['id']:dict(peak=round(20*np.log10(np.abs(t['x']).max()+1e-9),1),events=t['events']) for t in tracks},open(out/'levels.json','w'),ensure_ascii=False,indent=1)
