#!/usr/bin/env python3
# 把 cues.json 里的声音按画面时刻摆好，写成 Foleyhand 影片工程（review.json + 等长分轨）和一条总混。
# 用法：python3 build.py <片子目录> <画面.mp4> <输出目录>    要有 numpy、scipy、ffmpeg
# 镜的起点只从片子的 src/plan.js 读。只用固定的随机种子，同样的输入出同样的声音。
import json,re,shutil,subprocess,sys,tempfile,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly,sosfilt
from fractions import Fraction
R=48000; here=Path(__file__).parent; film,video,out=map(Path,sys.argv[1:4]); C=json.load(open(here/'cues.json')); (out/'stems').mkdir(parents=True,exist_ok=True)
shutil.copyfile(video,out/video.name) if (out/video.name).resolve()!=video.resolve() else None
# 时间表：每一镜多长在 plan.js，每段路多长在 links/<编号>-*.js；和片子里算 CUT 的办法一样
plan=(film/'src/plan.js').read_text(); DUR=[float(v) for v in re.search(r'const DUR\s*=\s*\[([^\]]+)\]',plan)[1].split(',')]; GAP=[0.]*len(DUR); TRIM=[0.]*len(DUR)      # trim：前一镜尾巴上剪掉多少，路提前搭上
for f in sorted((film/'src/links').glob('*.js')):
    t=f.read_text(); k=int(re.search(r'\blink\((\d+),',t)[1]); GAP[k]=float(re.search(r'\bLEN = ([\d.]+)',t)[1]); m=re.search(r'\bTRIM = ([\d.]+)',t); assert bool(m)==bool(re.search(r'\btrim:',t)),f'{f.name} 的 trim 认不出来'; TRIM[k]=float(m[1]) if m else 0.
CUT=[0.]
for d,g,q in zip(DUR,GAP,TRIM): CUT.append(round(CUT[-1]+d-q+g,3))
T=CUT[-1]; vlen=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(video)],capture_output=True,text=True,check=True).stdout); assert abs(vlen-T)<.05,f'画面 {vlen} 秒，时间表算出来 {T} 秒，对不上'
def at(s):                                        # s3+1.2 第 3 镜后 1.2 秒；l2+1.8 第 2 段路后 1.8 秒
    if s=='end': return T
    k,n,d=re.fullmatch(r'([sl])(\d)([+-][\d.]+)?',s).groups(); n=int(n); return (CUT[n] if k=='s' else CUT[n+1]-GAP[n])+float(d or 0)
N=round(T*R); db=lambda v:10**(v/20); rng=np.random.default_rng(7)
def load(p): 
    raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(p),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout; x=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float); return x
src=lambda i:load(here/'src'/f'{i}.flac')
BEAT=np.array(json.load(open(here/'music'/f"{C['music']['takes'][0]}.beats.json"))); HALF=np.sort(np.r_[BEAT,BEAT+np.median(np.diff(BEAT))/2]); snap=lambda t:float(HALF[np.argmin(abs(HALF-t))])      # 配乐的拍子，三味线踩在它的半拍上
def filt(x,hp=None,lp=None):
    if hp: x=sosfiltfilt(butter(2,hp,'hp',fs=R,output='sos'),x,axis=0)
    if lp: x=sosfiltfilt(butter(2,lp,'lp',fs=R,output='sos'),x,axis=0)
    return x
def speed(x,r):                                   # r>1 更高更短
    f=Fraction(1/r).limit_denominator(200); return resample_poly(x,f.numerator,f.denominator,axis=0)
def fade(x,i=.004,o=.02):
    x=x.copy(); a,b=min(len(x),int(i*R)),min(len(x),int(o*R)); x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]; x[len(x)-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]; return x
def clean(x,cut=20,k=2.2):                         # 去底噪：拿这条录音自己最静的那些时刻当底噪，逐频段压下去；动作声本身不动
    n,h=2048,512; w=np.hanning(n+1)[:-1]; L=len(x); y=np.pad(x,((n,n+h),(0,0))); out=np.zeros_like(y); nrm=np.zeros(len(y)); I=range(0,len(y)-n,h)
    F=np.stack([np.fft.rfft(y[i:i+n]*w[:,None],axis=0) for i in I]); P=(np.abs(F)**2).mean(2); e=P.sum(1); live=np.where(e>1e-9)[0]
    if len(live)<12: return x
    q=live[np.argsort(e[live])[:max(6,len(live)//8)]]; noise=P[q].mean(0)+1e-14; g=np.clip(1-k*noise/(P+1e-14),0,1)
    g=np.stack([np.convolve(v,np.ones(5)/5,'same') for v in g]); a=g.copy()
    for i in range(1,len(g)): a[i]=np.maximum(g[i],a[i-1]*.72)          # 尾音慢慢收，不要一刀切
    g=np.maximum(a,db(-cut))
    for j,i in enumerate(I): out[i:i+n]+=np.fft.irfft(F[j]*g[j][:,None],n,axis=0)*w[:,None]; nrm[i:i+n]+=w**2
    return (out/np.maximum(nrm,1e-3)[:,None])[n:n+L]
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
S=json.load(open(here/'sources.json')); tracks=[]; tt=np.arange(N)/R; smooth=lambda x:(lambda q:q*q*q*(q*(q*6-15)+10))(np.clip(x,0,1))
def add(id,group,name,takes,events,reason,**k): tracks.append(dict(id=id,group=group,name=name,takes=takes,events=events,reason=reason,**k))     # takes：[(来源编号, 整段分轨)]
cutof=lambda t,x:x[int(t['cut'][0]*R):int(t['cut'][1]*R)] if 'cut' in t else x
def tile(x,off):                                  # 首尾交叉接成循环，off 是循环里的起点（秒）
    c=int(min(1.0,len(x)/R/4)*R); u=np.sin(np.linspace(0,np.pi/2,c))[:,None]; y=x[:-c].copy(); y[:c]=y[:c]*u+x[-c:]*u[::-1]; return y[(np.arange(N)+round(off*R))%len(y)]
# ———— 环境：各自写明从哪淡进、到哪淡出，跟着镜头走过去的那段路 ————
for b in C['beds']:
    a,z=at(b['on']),at(b['off']); w=np.sin((np.clip((tt-a)/b['in'],0,1) if b['in'] else (tt>=a)*1.)*np.pi/2)*np.cos((np.clip((tt-z)/b['out'],0,1) if b['out'] else (tt>z)*1.)*np.pi/2); L=[]
    for t in b['takes']:
        x=filt(cutof(t,src(t['src'])),b.get('hp'),b.get('lp')); x=x/rms(x)*db(b['db']); y=tile(x,-T if b.get('loop')=='pm' else 0 if b.get('loop') else -a)      # 夜里的风在片尾正好走到片头那一刻，循环接得上
        if 'under' in b: u,g=b['under']; q=filt(src(u),b.get('hp'),b.get('lp')); y=(y+tile(q/rms(q)*db(b['db']+g),-a))/(1+db(2*g))**.5      # 垫一层远处人群，听不清具体说什么
        if 'wall' in b:                           # 隔着墙和窗：闷、轻；窗开着才清楚
            m=np.interp(tt,[at(p) for p,_ in b['wall']],[q for _,q in b['wall']])[:,None]; y=y*(1-m)+filt(y,None,520)*m*db(-3)
        L.append((t['src'],y*w[:,None]))
    add(b['id'],'环境',b['name'],L,[[max(0,a),min(T,z+b['out'])]],'垫在画面底下')
def footfalls(i,hp):                              # 从一条走路的录音里挑出最清楚的几步
    raw=clean(filt(src(i),hp),14); env=np.convolve((raw**2).mean(1),np.ones(480)/480,'same')**.5; peaks=[]
    for i in np.argsort(-env)[::50]:
        if env[i]<.12*env.max(): break
        if all(abs(i-p)>.35*R for p in peaks) and i>.1*R and i<len(raw)-.3*R: peaks.append(int(i))
    return [fade(raw[p-int(.07*R):p+int(.2*R)],.02,.1) for p in peaks[:8]]
# ———— 雪地脚步：按画面里每走 70 厘米一步 ————
for s in C['steps']:
    L=[]; ev=[at(s['base'])+a for a in s['at']]
    for t in s['takes']:
        grains=footfalls(t['src'],s.get('hp',150)); r=np.random.default_rng(7); y=np.zeros((N,2))
        for j,a in enumerate(ev): g=filt(speed(grains[j%len(grains)],r.uniform(.92,1.1)),None,s['lp']); put(y,g/loud(g)*db(s['db']+r.uniform(-3,1)+np.interp(a,[ev[0],ev[-1]],s.get('ramp',[0,0]))-(5 if j and a-ev[j-1]<.12 else 0)),a-.07)      # 越走越远；挤在一起的那几步让开
        L.append((t['src'],y))
    add(s['id'],'动作',s['name'],L,[[ev[0]-.05,ev[-1]+.2]],'每一步都落在画面里脚着地的那一格')
# ———— 巴士：同一台发动机，转速和轻重跟着画面里的车速 ————
for e in C['engine']:
    z=CUT[e['link']+1]-GAP[e['link']]; v=smooth((tt-z-e['go'][0])/(e['go'][1]-e['go'][0]))*(1-smooth((tt-z-e['stop'][0])/(e['stop'][1]-e['stop'][0]))); a,o=z+e['go'][0]-e['idle'][0],z+e['stop'][1]+e['idle'][1]; L=[]
    w=smooth((tt-a)/max(.5,e['idle'][0]*.8))*(1-smooth((tt-(z+e['stop'][1]-.2))/(e['idle'][1]+.2)))
    for t in e['takes']:
        x=filt(src(t['src']),e.get('hp',45),e['lp']); x=x/rms(x); y=tile(x,0); n=len(y); p=np.cumsum(.86+.42*v); q=np.stack([np.interp(p%(n-1),np.arange(n),y[:,c]) for c in(0,1)],1)
        L.append((t['src'],q*(w*db(e['db']-9*(1-v)))[:,None]))
    add(e['id'],'动作',e['name'],L,[[max(0,a),o]],'转速跟着画面里的车速：慢慢起步、匀着开、慢慢停')
# ———— 三味线：画面里拨子落下 15 次，一次一个音 ————
P=C['pluck']; semi=dict(C=0,D=2,Eb=3,F=5,G=7,A=9,Bb=10); note=lambda n:P.get('transpose',0)+60+semi[n[:-1]]+12*(int(n[-1])-4)
def onset(x): e=np.abs(x).max(1); return int(np.argmax(e>.25*e.max()))
base=at(P['on']); L=[]
# 三味线有多响、多闷，照镜头离乐手多远算：窗没开时隔着墙，冲进来越近越清楚；走出座敷又隔了墙，慢慢没掉
cam=json.load(open(here/'cam.json')); assert abs(cam['T']-T)<.02 and np.allclose(cam['CUT'],CUT,atol=.02),'cam.json 是旧片子的，重跑 cam.cjs'
q=np.array(cam['o']); ft=(np.arange(len(q))+.5)/30; pos=np.where((np.abs(q[:,0]-P['world'][0])<1000)[:,None],q-np.array(P['world']),q)      # 哪一格还在街上的坐标里，看数字本身，不看时间：换镜那一格按时间分会错一帧，琴声会「啪」一下
assert np.abs(np.diff(pos[(ft>CUT[1]-.5)&(ft<CUT[1]+.5)],axis=0)).max()<100,'三味线：换镜处镜头位置接不上'
dist=np.linalg.norm(pos-np.array(P['player']),axis=1); dist=np.interp(tt,ft[ft<CUT[2]],dist[ft<CUT[2]]); inside=smooth((tt-at(P['window'][0]))/(at(P['window'][1])-at(P['window'][0])))*(1-smooth((tt-at(P['leave'][0]))/(at(P['leave'][1])-at(P['leave'][0]))))
ref=dist[(tt>CUT[1])&(tt<at(P['leave'][0]))].min(); far=np.clip(dist/ref,1,None); near=(far**-.9*(P['wall']+(1-P['wall'])*inside)*smooth((tt-at(P['hear'][0]))/.4)*(1-smooth((tt-at(P['leave'][1])+.3)/(at(P['hear'][1])-at(P['leave'][1])+.3))))[:,None]; wet=(1-inside*np.clip(1.25-.25*far,.35,1))[:,None]; k=(tt>at(P['hear'][0])+.4)&(tt<at(P['leave'][1])); assert np.abs(np.diff(20*np.log10(near[k,0]))).max()*R<120,'三味线的音量有突跳'
for t in P['takes']:
    m=load(here/t['file']) if 'file' in t else src(t['src']); y=np.zeros((N,2)); r=np.random.default_rng(7)
    if 'phrase' in t:                             # 整句连着弹：挑过起点和快慢，让强拨尽量落在画面的拨子上（1.05 是放慢 5%）
        a,z=t['phrase']; x=m[int(a*R):int(z*R)]
        tr=t.get('transpose',P.get('transpose',0))
        if t.get('slow',1)!=1 or tr:
            with tempfile.TemporaryDirectory() as d:
                with wave.open(d+'/a.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((x/np.abs(x).max()*.5*32767).astype('<i2').tobytes())      # 留一半余量，变速时不削顶
                subprocess.run(['rubberband','-q','-3','-t',str(t.get('slow',1)),'-p',str(tr),d+'/a.wav',d+'/b.wav'],check=True); x=load(d+'/b.wav')
        x=x if 'lead' in t else x[max(0,onset(x)-96):]; x=x/loud(x)*db(P['db']+1); x*=1 if 'lead' in t else db(np.interp(np.arange(len(x))/R,[0,1.2],[-5,0]))[:,None]; put(y,fade(x,.002,.3),at(t.get('at',P['on']))-t.get('lead',0))
    else:
        hit=[snap(base+b) for b in P['beats']]; used={}; m=clean(filt(m,70),16) if 'src' in t else m
        for j,(b0,n) in enumerate(zip(P['beats'],P['notes'])):
            o=sorted(t['grains'],key=lambda q:abs(q[2]-note(n))+1.2*used.get(q[0],0))[0]; used={k:v*.5 for k,v in used.items()}; used[o[0]]=1        # 音高最近的那一拨；刚用过的先让一让
            x=m[int((o[0]-.02)*R):int((o[0]+o[1]-.03)*R)]; x=x[max(0,onset(x)-96):]; x=speed(x,2**((note(n)-o[2])/12)); nxt=hit[j+1]-hit[j] if j+1<len(hit) else 1.3
            x=fade(x[:int((nxt+.06)*R)],.001,.09); put(y,x/loud(x)*db(P['db']+(P['ease'][j] if j<len(P['ease']) else 1 if j==9 else r.uniform(-3,0))),hit[j])
    if t is P['takes'][0]:                        # 现用这句里太冲的几拨：只压起头那一下（亮的部分多压一点），余音不动
        for a0,g0 in P.get('soft',[]): w=(np.interp(tt,[a0-.02,a0-.008,a0+.03,a0+.12],[0,1,1,0]))[:,None]; hi=filt(y,3000); y=y+(y-hi)*w*(db(g0)-1)+hi*w*(db(g0*2)-1)
    y=room(y,.6,.22)[:N]; y=y*(1-wet)*near+filt(y,None,1300)*wet*near; L.append((t.get('src') or t['id'],y))
add('shamisen','三味线','三味线',L,[[at(P['hear'][0]),at(P['hear'][1])]],'画面里乐手的每一拨')
# ———— 转场：follow 的用一段真的风声，大小、明暗、左右都跟着镜头每一格走多快；其余的把最响处对准镜头最快处 ————
q=np.array(cam['o']); v=np.diff(q,axis=0)*30; v[np.abs(np.diff(q,axis=0)).sum(1)>150]=0; ft=(np.arange(len(v))+.5)/30; k5=np.hanning(9)/np.hanning(9).sum(); sp=np.convolve(np.sqrt((v[:,2]/420)**2+(v[:,0]/520)**2+(v[:,1]/520)**2),k5,'same'); side=np.convolve(v[:,0]/520,k5,'same')
for m in C['moves']:
    z=CUT[m['link']+1]-GAP[m['link']]; a,b1=z+m['span'][0],z+m['span'][1]; L=[]
    for t in m['takes']:
        if 'parts' in t:                          # 几样真东西按次序响：脚步、枝上的雪、布
            y=np.zeros((N,2)); r=np.random.default_rng(7)
            for p in t['parts']:
                if 'steps' in p:
                    for j,a in enumerate(p['steps']): g=filt(speed(footfalls(p['src'],180)[j%4],r.uniform(.95,1.1)),None,p['lp']); put(y,g/loud(g)*db(m['db']+p.get('db',0)+[0,-4,-1.5,-6,-3][j%5]),z+a-.07)
                else: x=clean(filt(src(p['src']),p.get('hp',150),p.get('lp')),16); x=fade(cutof(p,x),p.get('in',.1),p.get('out',.3)); put(y,x/loud(x)*db(m['db']+p.get('db',0)),z+p['at'])
            L.append((t['parts'][0]['src'],y)); continue
        x=clean(filt(src(t['src']),t.get('hp',120),t.get('lp')),16); x=cutof(t,x); y=np.zeros((N,2))
        if t.get('follow'):
            c=np.interp(tt,ft,sp)*smooth((tt-a)/.25)*(1-smooth((tt-b1+.3)/.3)); c=c/c.max(); y=tile(x/rms(x),-a); lo,mi,hi=filt(y,None,500),filt(y,300,1800),filt(y,1500,7000); y=lo*c[:,None]**1.2*.7+mi*c[:,None]**1.5+hi*c[:,None]**2.6*1.1*t.get('bright',1)      # 越快越亮
            p=np.clip(np.interp(tt,ft,side)/max(1e-6,sp.max()*.35),-1,1)*.35; y=y*np.stack([1-p,1+p],1); y=y/loud(y)*db(m['db'])
        else:
            n=int(.05*R); e=np.convolve((x**2).mean(1),np.ones(n)/n,'same'); x=fade(x,t.get('in',.03),t.get('out',.25)); put(y,x/loud(x)*db(m['db']),z+t['peak']-np.argmax(e)/R)
        L.append((t['src'],y))
    add(m['id'],'转场',m['name'],L,[[max(0,a),min(T,b1)]],'跟着镜头的快慢')
# ———— 动作 ————
for h in C['hits']:
    L=[]; T0=at(h['at']); E=[]
    for t in h['takes']:
        x=filt(src(t['src']),h.get('hp',90),t.get('lp',h.get('lp'))); x=cutof(t,clean(x) if t.get('clean',h.get('clean',True)) else x); x=speed(x,t['slow']) if 'slow' in t else x
        if 'rise' in h:                           # 音高慢慢升：杯子越倒越满
            n=len(x); r=np.linspace(1,h['rise'],n); p=np.cumsum(r)-1; p=p[p<n-1]; x=np.stack([np.interp(p,np.arange(n),x[:,c]) for c in(0,1)],1)
        n=len(x)/R; lead=onset(x)/R if h.get('align')=='hit' else n if h.get('align')=='end' else 0      # hit：最响那一下对准；end：收尾对准
        x=fade(x,h.get('in',.004),h.get('out',.06)); x=x/loud(x)*db(h['db']); x*=min(1,.4/np.abs(x).max()); y=np.zeros((N,2))      # 很尖的起音按峰值封顶
        if 'room' in h: x=room(x,*h['room'])
        put(y,x,T0-lead); L.append((t['src'],y)); E.append([T0-lead,T0-lead+n])
    add(h['id'],'动作',h['name'],L,[[max(0,min(e[0] for e in E)),min(T,max(e[1] for e in E))]],'对准画面里的动作')
# ———— 配乐：几首候选对齐到同一响度，让位一样 ————
g=np.zeros(N)
for d in C['music']['dips']:
    a,b,r=at(d['from']),at(d['to']),d['ramp']; g+=d['db']*np.clip((tt-a+r)/r,0,1)*np.clip((b+r-tt)/r,0,1)
def lufs(p,x):
    raw=x.astype(np.float32).tobytes(); e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
takes=[]
for n in C['music']['takes']:
    x=load(here/'music'/f'{n}.mp3')[:N]; x=np.pad(x,((0,N-len(x)),(0,0))); k0=db(C['music']['lufs']-lufs(n,x)); x*=k0; x=fade(x,.02,.6)
    if 'bed' in C['music'] and n==C['music']['takes'][0]:      # 让位：旋律乐器停手，只剩节奏托着
        q=C['music']['bed']; e=load(here/'music'/f"{q['file']}.mp3")[:N]; e=np.pad(e,((0,N-len(e)),(0,0)))*k0*db(q.get('db',0)); e=filt(e,120,800)+filt(e,5500)*.25; dim=filt(x,None,1100); a,b1=at(q['from']),at(q['to']); w=(smooth((tt-a)/q['in'])*smooth((b1-tt)/q['out']))[:,None]; x=x*(1-w)+(e+dim*q.get('keep',0))*w      # keep：旋律留几成当淡底，压暗，不和三味线抢亮的那一层
    for q in C['music'].get('tone',[]):           # 音色：退到隔壁或窗外时变闷，回来再放开
        a,b1,r=at(q['from']),at(q['to']),q['ramp']; w=(smooth((tt-a+r)/r)*smooth((b1+r-tt)/r))[:,None]; x=x*(1-w)+filt(x,None,q['lp'])*w
    takes.append((n,x*db(g)[:,None]))
# ———— 写出来 ————
def wav(path,x):
    assert np.abs(x).max()<1,f'{path} 超过 0 dBFS'
    with wave.open(str(path),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.round(x*32767)).astype('<i2').tobytes())
cite=lambda i:[S[i]]
rv=dict(title='新潟市一日漫游 · 配音',video=video.name,fps=30,duration=T,marks=[],scenes=[[n,a] for n,a in zip(['苗场早','古町','斋藤家','今代司','万代','居酒屋','苗场夜'],CUT)],tracks=[])
rv['marks']=[[t['name'],round(t['events'][0][0],3),round(t['events'][0][1],3)] for t in tracks if t['group']!='环境']
def ride(id):       # 三遍混音的结果：算法初混和 Astra 听着画面改的音量，叠在上面
    q=np.zeros(N)
    for d in C.get('mix',[]):
        if d['id']==id:
            a,b1,r=at(d['from']),at(d['to']),d['ramp']; q+=d['db']*(np.clip((tt-a)/r,0,1)*np.clip((b1-tt)/r,0,1) if r else 1)
    return db(q)[:,None]
for t in tracks: G=ride(t['id']); t['takes']=[(s,y*G) for s,y in t['takes']]
G=ride('music'); takes=[(n,x*G) for n,x in takes]
M=db(C.get('master',0)); total=np.zeros((N,2)); lev={}           # 整体一起抬，比例不变
def entry(id,group,name,file,ev,s,reason,**k): return dict(id=id,group=group,name=name+('' if group=='配乐' else '｜'+S[s]['title'].strip()),file=file,events=[dict(at=round(a,3),end=round(b,3)) for a,b in ev],sources=cite(s),reason=reason,status='试混',**k)
music=takes[0][1]*M
for t in tracks:
    es=[]
    for j,(s,y) in enumerate(t['takes']):
        id=t['id']+(f'_{j}' if j else ''); y=y*M; wav(out/'stems'/(id+'.wav'),y); es.append(entry(id,t['group'],t['name'],f'stems/{id}.wav',t['events'],s,t['reason'],**({'risk':t['risk']} if 'risk' in t else {})))
        if not j: total+=y; a,b=[int(v*R) for v in t['events'][0]]; lev[t['id']]=dict(name=t['name'],at=round(a/R,2),loud=round(20*np.log10(loud(y[a:b])),1),music=round(20*np.log10(rms(music[a:b])),1))
    rv['tracks'].append({**es[0],**({'alternatives':es[1:]} if es[1:] else {})})
ms=[]
for n,x in takes: wav(out/'stems'/f'music-{n}.wav',x*M); ms.append(entry('music','配乐','配乐｜'+S['music:'+n]['title'],f'stems/music-{n}.wav',[[0,T]],'music:'+n,'古町让给三味线；喝茶、倒酒、碰杯时收一下',risk='AI 生成'))
rv['tracks'].append({**ms[0],'alternatives':[{**m,'id':f'music_{i}'} for i,m in enumerate(ms[1:],1)]})
json.dump(rv,open(out/'review.json','w'),ensure_ascii=False,indent=1); total+=music
pk=20*np.log10(np.abs(total).max()); print('总混峰值 %.1f dBFS，响度 %.1f LUFS'%(pk,lufs('t',total))); wav(out/'mix.wav',total); json.dump(lev,open(out/'levels.json','w'),ensure_ascii=False,indent=1)
