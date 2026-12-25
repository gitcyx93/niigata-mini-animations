#!/usr/bin/env python3
# 《妙高，滑四天》的声音：照 moments.json 的动作编号摆好每一条，写成 Foleyhand 影片工程（review.json + 等长分轨）和总混。
# 用法：python3 build.py <画面.mp4> <输出目录>    要有 numpy、scipy、ffmpeg。时刻只从片子的 moments.json 读，不手抄。
import json,os,pickle,shutil,subprocess,sys,wave,re
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
from fractions import Fraction
R=48000; here=Path(__file__).parent; video,out=map(Path,sys.argv[1:3]); (out/'stems').mkdir(parents=True,exist_ok=True)
D=json.load(open(here/'../myoko-ski-6d/moments.json')); B0={('scene',s['scene']):s['start'] for s in D['scenes']}|{('link',s['link']):s['start'] for s in D['links']}; M={e['id']:(lambda b:dict(start=b+e['at'],end=b+(e['at'] if e['end'] is None else e['end'])))(B0[('scene',e['scene']) if 'scene' in e else ('link',e['link'])]) for e in D['moments']}; T=float(D['length']); N=round(T*R); tt=np.arange(N)/R; CUT=[s['start'] for s in D['scenes']]+[T]
S=json.load(open(here/'sources.json')); PICK=json.load(open(here/'picks.json')); PICK['music'].sort(key=lambda n:n!=os.environ.get('MUSIC',PICK['main'])); db=lambda v:10**(v/20); smooth=lambda x:(lambda q:q*q*q*(q*(q*6-15)+10))(np.clip(x,0,1)); cache={}
def src(i):
    if i not in cache: cache[i]=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(here/'src'/f'{i}.flac'),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
    return cache[i]
def filt(x,hp=None,lp=None):
    if hp: x=sosfiltfilt(butter(2,hp,'hp',fs=R,output='sos'),x,axis=0)
    if lp: x=sosfiltfilt(butter(2,lp,'lp',fs=R,output='sos'),x,axis=0)
    return x
def speed(x,r): f=Fraction(1/r).limit_denominator(100); return resample_poly(x,f.numerator,f.denominator,axis=0)      # r>1 更高更短
def fade(x,i=.004,o=.03):
    x=x.copy(); a,b=min(len(x),int(i*R)),min(len(x),int(o*R)); x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]; x[len(x)-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]; return x
def clean(x,cut=18,k=2.2):                        # 去底噪：拿这条录音自己最静的时刻当底噪，逐频段压下去
    n,h=2048,512; w=np.hanning(n+1)[:-1]; L=len(x); y=np.pad(x,((n,n+h),(0,0))); o=np.zeros_like(y); nrm=np.zeros(len(y)); I=range(0,len(y)-n,h)
    F=np.stack([np.fft.rfft(y[i:i+n]*w[:,None],axis=0) for i in I]); P=(np.abs(F)**2).mean(2); e=P.sum(1); live=np.where(e>1e-9)[0]
    if len(live)<12: return x
    q=live[np.argsort(e[live])[:max(6,len(live)//8)]]; g=np.clip(1-k*(P[q].mean(0)+1e-14)/(P+1e-14),0,1); g=np.stack([np.convolve(v,np.ones(5)/5,'same') for v in g])
    for i in range(1,len(g)): g[i]=np.maximum(g[i],g[i-1]*.72)
    g=np.maximum(g,db(-cut))
    for j,i in enumerate(I): o[i:i+n]+=np.fft.irfft(F[j]*g[j][:,None],n,axis=0)*w[:,None]; nrm[i:i+n]+=w**2
    return (o/np.maximum(nrm,1e-3)[:,None])[n:n+L]
def loud(x):                                      # 最响的 50 毫秒
    n=int(.05*R); m=(x**2).mean(1); m=np.pad(m,(0,max(0,n-len(m)))); c=np.cumsum(np.r_[0,m]); return np.sqrt((c[n:]-c[:-n]).max()/n+1e-20)
rms=lambda x:np.sqrt((x**2).mean()+1e-20)
def pan(x,p): a=np.clip(p,0,1)*.6+.2; return x*np.array([np.cos(a*np.pi/2),np.sin(a*np.pi/2)])*2**.5      # 0 左 1 右，收一点不贴边
def put(t,x,at):
    i=round(at*R)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i)
    if n>0: t[i:i+n]+=x[:n]
def bed(i,cut=None,hp=None,lp=None):              # 接成首尾相连的一整圈，片尾接回片头没有缝
    x=src(i); x=filt(x[int(cut[0]*R):int(cut[1]*R)] if cut else x,hp,lp); c=int(min(1.,len(x)/R/4)*R); u=np.sin(np.linspace(0,np.pi/2,c))[:,None]; y=x[:-c].copy(); y[:c]=y[:c]*u+x[-c:]*u[::-1]
    y=y[np.arange(N+c)%len(y)]; z=y[:N].copy(); z[:c]=z[:c]*u+y[N:]*u[::-1]; return z/rms(z)
def win(a,b,i,o): return (smooth((tt-a)/i) if i else (tt>=a)*1.)*(1-smooth((tt-b)/o) if o else (tt<b)*1.)       # 从 a 起用 i 秒进，从 b 起用 o 秒出
grain={}
def bits(i,hits,pre=.03,post=.3,hp=100,lp=None,sp=1,cl=True):      # 从录音里剪出清楚的几下，每下对齐到最响处
    k=(i,str(hits),pre,post,hp,lp,sp)
    if k not in grain:
        x=filt(src(i),hp,lp); x=clean(x) if cl else x; L=[]
        for h in hits:
            q=x[int(h*R):int((h+.09)*R)]; h+=np.argmax(np.convolve((q**2).mean(1),np.ones(240)/240,'same'))/R      # 给的时刻只准到 50 毫秒，这里找到真正最响的一刻
            z=max(0,int((h-pre)*R)); c=x[z:int((h+post)*R)]; c=fade(speed(c,sp),min(.02,pre/2),min(.12,post/2)); L.append((c/loud(c),(h-z/R)/sp))
        grain[k]=L
    return grain[k]
def hits(tr,evs,g,var=1.5,seed=7,sp=.06):         # evs：[(时刻, 远近, 左右, 另加几分贝)]；轮着用几下不同的录音，每下快慢轻重差一点
    r=np.random.default_rng(seed); y=np.zeros((N,2)); last=-1
    for a,near,x,d in evs:
        j=int(r.integers(len(g))); j=(j+1)%len(g) if j==last and len(g)>1 else j; last=j; c,lead=g[j]; s=r.uniform(1-sp,1+sp); q=speed(c,round(s,2)); far=1-near; q=filt(q,None,1800+12000*near**1.3) if near<.6 else q
        put(y,pan(q,x)*db(tr-16*far+d+r.uniform(-var,var)),a-lead/s)
    return y
done={}
def ready(i,hp,lp,cl):
    k=(i,hp,lp,cl)
    if k not in done: c=filt(src(i),hp,lp); done[k]=clean(c) if cl else c
    return done[k]
def one(i,cut,at,g,x=.5,hp=100,lp=None,sp=1,i_=.02,o_=.15,peak=True,cl=True):      # 单独一声；peak：最响处对准 at，否则开头对准
    c=ready(i,hp,lp,cl); c=fade(speed(c[int(cut[0]*R):int(cut[1]*R)],sp),i_,o_); n=int(.03*R); e=np.convolve((c**2).mean(1),np.ones(n)/n,'same'); y=np.zeros((N,2)); put(y,pan(c/loud(c)*db(g),x),at-(np.argmax(e)/R if peak else 0)); return y
tracks=[]
def add(id,group,name,span,why,takes): tracks.append(dict(id=id,group=group,name=name,span=span,why=why,takes=[(i,y.astype(np.float32)) for i,y in takes]))
def room(y,sec_=1.6,lp=3200,wet=.5,seed=3):       # 隧道、夜里的开阔处
    n=int(sec_*R); r=np.random.default_rng(seed); ir=r.standard_normal((n,2))*np.exp(-6*np.arange(n)/n)[:,None]; ir=filt(ir,220,lp); ir/=np.sqrt((ir**2).sum(0)); L=N+n; F=np.fft; return y*(1-wet*.35)+F.irfft(F.rfft(y,L,axis=0)*F.rfft(ir,L,axis=0),L,axis=0)[:N]*wet
def lufs(x): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
if '--from' in sys.argv: tracks=pickle.load(open(sys.argv[4],'rb'))
else:
    at=lambda i,d=0:M[i]['start']+d
    sec=lambda x,a,b:x*win(a,b,.06,.12)[:,None]
    def tex(i,spans,hp=300,lp=None,g=.12,seed=5):     # 把一段刮擦或踩雪的录音揉成连续不断的一层：只取响的地方，许多小片叠着放
        x=filt(src(i),hp,lp); P=np.concatenate([x[int(a*R):int(b*R)] for a,b in spans]); n=int(g*R); w=np.hanning(n)[:,None]; r=np.random.default_rng(seed); q=np.array([rms(P[k:k+n]) for k in range(0,len(P)-n,n//4)]); ok=np.where(q>=np.percentile(q,45))[0]*(n//4); y=np.zeros((N+n,2))
        for k in range(0,N,n//6): c=P[int(r.choice(ok)):][:n]; y[k:k+n]+=c*w/(rms(c)+1e-9)*r.uniform(.8,1.2)
        y=y[:N]; return y/rms(y)
    def shape(y,v,g,bright=1,far=None):               # 大小跟着 v（0 到 1）走，越快越亮
        v=np.clip(v,0,1); lo,hi=filt(y,None,1100),filt(y,1100); y=lo*v[:,None]**1.1+hi*v[:,None]**1.8*bright; y=filt(y,None,far) if far else y; return y/loud(y)*db(g)
    def side(y,x): a=np.clip(x,0,1)*.7+.15; return y*np.stack([np.cos(a*np.pi/2),np.sin(a*np.pi/2)],1)*2**.5
    bump=lambda c,a,b:np.where(tt<c,smooth((tt-c+a)/a),1-smooth((tt-c)/b))      # 在 c 最响，前面 a 秒涨起来，后面 b 秒落下去
    # 她在画面里的位置：从成片逐格量那件黄雪衣（左右、远近），拐弯按左右方向变得多快算
    H={int(k):v for k,v in json.load(open(here/'hero.json')).items()}
    def ski(a,z,A0,out=.12):
        I=np.array([i for i in sorted(H) if a<=i/30<=z]); t=I/30; X=np.interp(tt,t,[H[i][0] for i in I]); S_=np.interp(tt,t,np.sqrt([H[i][2]/A0 for i in I])); X,S_=[uniform_filter1d(q,int(.22*R),mode='nearest') for q in(X,S_)]
        d=np.gradient(np.gradient(X[::480]))/np.maximum(S_[::480],.1)**.5; d=np.convolve(np.abs(d),np.ones(17)/17,'same'); d=np.interp(tt,tt[::480],d); q=(tt>a+.15)&(tt<z-.15); d=np.clip(d/np.percentile(d[q],92),0,1); return (.38+.62*d)*np.clip(S_,0,1)**.6*win(a,z-out,.12,out),X
    SKI=[('ap-skiers',[(0,13.8)],500,9000),('231852',[(0,6.3)],600,10000),('262699',[(.1,6.6)],500,9000)]
    T_=[tex(*q) for q in SKI]; POW=[tex('235561',[(.5,2.6)],2200,12000,.08),tex('344553',[(.2,5.5)],2200,12000,.08),tex('398881',[(.05,.5)],2000,12000,.08)]
    # ———— 环境 ————
    day=(win(-1,6.35,0,.5)+win(17.2,30.7,.6,.15)+win(52.35,60,.7,0))[:,None]
    add('air_day','环境','雪场上的风',[[0,6.8],[17.2,30.9],[52.3,T]],'很轻，片尾接回片头',[(i,bed(i,c,h,l)*day*db(-50)) for i,c,h,l in(('411846',(1.9,10),180,2800),('393004',(.9,4.9),150,2400),('386574',(.3,6.6),130,2400))])
    add('air_night','环境','夜里坐在缆椅上',[[6.6,12]],'头顶的缆绳和夜风，低低的',[(i,bed(i,c,h,l)*(win(6.6,11.55,.6,.5)[:,None])*db(-47)) for i,c,h,l in(('ap-lift',(0,20),90,2200),('393003',(.6,5.4),130,1800),('ap-sheaves',(0,20),110,2400))])
    add('bath','环境','黑汤的水',[[12,17.3]],'水轻轻靠着木沿',[(i,bed(i,c,h,l)*(win(12.1,16.9,.6,.5)[:,None])*db(-44)) for i,c,h,l in(('431627',(14.5,25.5),180,4200),('411843',(6.5,12.2),200,2600),('212146',(1,26),180,3200))])
    add('tunnel','环境','隧道里的滴水',[[31.1,36.6]],'空，有回响；她点水之前先安静下来',[(i,room(bed(i,c,h,l)*(win(31.15,36.1,.5,.4)[:,None]),1.8,2600,.7)*db(-46)) for i,c,h,l in(('392668',(1,18),250,5000),('418009',(.1,15.5),220,4500),('249806',(.1,3.6),250,4500))])
    fire=(win(42.55,51.95,.5,.7)*(1-.35*win(45.3,49,.2,.4)))[:,None]
    add('fire','环境','炭火',[[42.5,52.6]],'细细的噼啪，吃年糕时再退一点',[(i,bed(i,c,h,l)*fire*db(-44)) for i,c,h,l in(('400409',(.1,12.2),180,9000),('400407',(.1,11),180,9000),('dc-crackle',(1,29),200,8000))])
    # ———— 第 1 镜：第一天，摔跤 ————
    v1,x1=ski(0,2.42,1200,.05); w1=v1*(.8+.2*np.sin(tt*2*np.pi*4.3))      # 内八字刹车，一颤一颤的
    add('plow','动作','内八字刹着滑下来',[[0,2.4]],'跟着她的左右和远近；板子发抖，刮得不顺',[(SKI[j][0],side(shape(T_[j],w1,-29,.9),x1)) for j in range(3)])
    add('flail','动作','两手乱抡',[[1.75,2.45]],'雪衣袖子呼呼两下',[(i,one(i,c,at('s1_flail',.16),-36,.35,hp=180,lp=6000)+one(i,c,at('s1_flail',.42),-34,.55,hp=180,lp=6000,sp=1.12)) for i,c in(('495390',(.0,.5)),('280205',(3.9,4.35)),('391448',(0,.5)))])
    THUD=[('405705',(0,.45),'dc-snowball',(0,.6)),('389665',(.45,1.),'94322',(9.85,10.5)),('346692',(.4,1.),'262699',(2.3,3.))]
    fall=lambda j,t,g,x:one(THUD[j][0],THUD[j][1],t,g,x,hp=45,lp=420,o_=.2,i_=.004)+one(THUD[j][2],THUD[j][3],t+.015,g-1,x,hp=140,lp=6500,o_=.25,i_=.005)
    add('sit','动作','一屁股坐进雪里',[[2.35,2.95]],'闷、软，正好在配乐最后那个重音上',[(THUD[j][0],fall(j,at('s1_sit'),-24,.6)) for j in range(3)])
    add('puff','动作','雪粉炸开又落下',[[2.4,4.2]],'细细的雪粒落下来',[(('235561','344553','398881')[j],side(shape(POW[j],bump(2.5,.1,1.7),-39),.6+0*tt)) for j in range(3)])
    add('pole','动作','雪杖飞出去，扎进雪里',[[2.1,3.3]],'转着飞出去，3.04 秒扎住',[(i,one(i,c,2.45,-37,.72,hp=250,lp=7000,sp=s)+one(k,q,at('s1_stick'),-32,.75,hp=250,lp=6500,i_=.004,sp=1.25)) for i,c,s,k,q in(('dc-sticksw',(.95,1.35),1,'379212',(3.2,3.6)),('402196',(0,.45),1,'422630',(2.0,2.4)),('14186',(1.6,2.1),1.1,'187381',(.2,.6)))])
    HER=[('389594',(.0,1.6),(.45,1.5),(.85,1.7)),('351173',(.95,2.2),(1.2,2.2),(1.2,2.1)),('428988',(.55,1.6),(2.7,3.8),(.6,1.4))]      # 她的笑声：三个人，各取三段
    add('her_laugh1','人声','她坐在雪里笑出来',[[4.4,6]],'忍不住，往后倒时还在笑',[(h[0],one(h[0],h[1],4.44,-31,.6,hp=170,lp=7500,o_=.4,peak=False)) for h in HER])
    add('flop','动作','往后倒进雪里',[[4.9,5.5]],'比第一下软',[(THUD[j][0],fall(j,at('s1_flop'),-29,.6)) for j in range(3)])
    # ———— 第 2 镜：夜滑 ————
    add('lamps','动作','三盏灯依次亮',[[6.7,7.4]],'青、粉、橙，由远到近三下',[(i,room(sum(one(i,c,at(f'l0_lamp{k+1}'),-41+3*k,(.45,.9,.2)[k],hp=250,lp=(2200,3200,5000)[k],i_=.003,sp=(1.1,1,.9)[k]) for k in range(3)),.9,2600,.4)) for i,c in(('249931',(.62,.95)),('414763',(.1,.35)),('406278',(0,.3)))])
    v2=np.interp(tt,[7.95,8.6,9.2,9.6,10.1,10.45,10.7],[0,.3,.6,1,.85,.4,0]); x2=np.interp(tt,[8,8.9,9.4,10.3,10.65],[.9,.68,.45,.08,.0])
    add('night_run','动作','有人从灯下滑过',[[8,10.7]],'从右边暗处来，9.2 秒急弯最响，往左边滑走',[(SKI[j][0],room(side(shape(T_[j],v2,-31),x2),.8,3000,.3)) for j in range(3)])
    add('night_powder','动作','雪粉在光里落',[[9.3,11.6]],'急弯甩出来的雪粉，慢慢落',[(('235561','344553','398881')[j],side(shape(POW[j],bump(9.75,.45,1.7),-42),.3+0*tt)) for j in range(3)])
    add('tap','动作','手套敲三下',[[8.3,9.2]],'等着上场的小动作，闷闷三下',[(i,sum(one(i,c,at('s2_tap',.18+.32*k),-38+(k==2),.35,hp=90,lp=l,i_=.004) for k in range(3))) for i,c,l in(('dc-glove',(0,.25),1800),('336494',(.05,.35),2500),('14227',(4.75,5.05),1500))])
    add('clack','动作','两只板尖碰一下',[[10.45,10.9]],'木头一样的一声',[(i,room(one(i,c,at('s2_clack'),-31,.6,hp=250,lp=6000,i_=.002),.7,3000,.3)) for i,c in(('406275',(0,.35)),('406273',(0,.4)),('406278',(0,.3)))])
    # ———— 第 3 镜：泡汤 ————
    BR=[('403936',(.15,1.5),'176913',(0,.4)),('dc-sigh',(0,1.9),'dc-breath',(.0,1.1))]
    add('sigh','人声','舒一口气',[[12.9,15.4]],'先轻轻吸气，再长长呼出来',[(a,one(b,d,at('s3_in',.2),-45,.35,hp=250,lp=6000,i_=.15,o_=.25,peak=False)+one(a,c,at('s3_out'),-37,.35,hp=150,lp=3800,i_=.12,o_=.7,peak=False)) for a,c,b,d in BR])
    DR=[('387949',(3.8,4.4),(9.85,10.4)),('420220',(0,.5),(1.4,1.72)),('369989',(8.5,9.),(2.1,2.6))]
    add('touch_bath','动作','指尖碰到水面',[[14.6,15.3]],'一小滴',[(i,room(one(i,c,at('s3_touch'),-34,.8,hp=250,lp=5000,i_=.004,o_=.3),.7,2600,.3)) for i,c,_ in DR])
    # ———— 第 4 镜：两天，滑了又滑 ————
    r4=[]
    for k in range(1,5):
        a,z=max(17.95,at(f's4_run{k}')),min(M[f's4_run{k}']['end'],24.3); z=z if k==4 else z-.02; r4.append(ski(a+.05,z,1100 if k<4 else 800,.1 if k<4 else .3))
    add('runs','动作','一条一条滑下来',[[17.9,24.4]],'四条，从下面滑出画面时最近最响；一条比一条顺',[(SKI[j][0],sum(side(shape(T_[j],v*(.82+.18*np.sin(tt*2*np.pi*4)) if k<1 else v,(-31,-30,-30,-31)[k]),x) for k,(v,x) in enumerate(r4))) for j in range(3)])
    # ———— 第 5 镜：第四天，最后一趟 ————
    v5,x5=ski(25.15,29.35,9000,.3); v5=np.maximum(v5,.95*bump(28.35,.3,.75))
    add('carve','动作','三个大弯滑到近前',[[25.1,29.6]],'左、右、左，越来越近，28.2 秒急转最响',[(SKI[j][0],side(shape(T_[j],v5,-24,1.15),x5)) for j in range(3)])
    v6=np.interp(tt,[28.2,28.5,29.05,30.,30.7,30.9,31.05],[0,.45,.4,.8,1,.9,0]); v6=uniform_filter1d(v6,2400)
    def wall(j):
        y=shape(.65*T_[j]+.7*POW[j],v6,-27,1.2); return room(y,1.3,3000,.35)
    add('t_white','转场','雪墙扑满画面，收成洞口',[[28.3,31.8]],'越长越高，30.8 秒盖满，一下子收住，只剩隧道里的回响',[(('235561','344553','398881')[j],wall(j)) for j in range(3)])
    # ———— 第 6 镜：光之隧道 ————
    add('touch_tunnel','动作','指尖点到水面',[[33.1,35]],'全片最静的一刻，一滴，回响很长；34.07 秒再落一小滴',[(i,room(one(i,c,at('s6_touch'),-28,.6,hp=220,lp=7000,i_=.004,o_=.3)+one(i,d,at('s6_drop'),-36,.6,hp=300,lp=6000,i_=.004,o_=.3,sp=1.15),2.2,3600,.75)) for i,c,d in DR])
    add('her_laugh2','人声','她在隧道里笑',[[34.4,35.6]],'小声，带回响',[(h[0],room(one(h[0],h[2],at('s6_laugh'),-37,.35,hp=200,lp=5000,o_=.35,peak=False),1.7,3000,.6)) for h in HER])
    # ———— 第 7 镜：和服工坊 ————
    a,z=M['s7_stroke']['start'],M['s7_stroke']['end']; v7=win(at('s7_touch'),z-.1,.15,.25)*(.72+.28*np.sin((tt-a)*2*np.pi*.8+.6)); x7=np.interp(tt,[a,z],[.3,.7])
    add('brush','动作','毛刷沿着弯往前推',[[38.4,41.2]],'湿毛刷走过绸子，软软一长笔',[(i,side(shape(tex(i,c,h,l,.16),v7,-33,.8),x7)) for i,c,h,l in(('dc-brush',[(1.2,5.2),(9.2,14.5)],250,6000),('420117',[(8.2,12)],250,3200),('82383',[(.1,.5)],250,4000))])
    add('silk','动作','提刷，绸子弹一下',[[41,41.6]],'布轻轻一抖',[(i,one(i,c,at('s7_lift',.08),-36,.7,hp=130,lp=5000)) for i,c in(('dc-clothswoosh',(7.6,8.1)),('391448',(0,.5)),('280205',(7.15,7.6)))])
    # ———— 第 8 镜：烤年糕 ————
    POP=[('434143',(.55,1.),.8,2400),('164469',(3.55,3.85),.7,3800),('14227',(4.75,5.05),1.,2600)]; STM=[('398077',(1.,2.)),('425046',(9.75,10.7)),('405754',(.8,1.8))]
    add('pop','动作','年糕噗地鼓出来',[[45.3,46.5]],'全片最好笑的一声：软软一个噗，跟一股热气',[(POP[j][0],one(POP[j][0],POP[j][1],at('s8_pop',.03),-26,.6,hp=70,lp=POP[j][3],i_=.004,o_=.15,sp=POP[j][2])+one(STM[j][0],STM[j][1],at('s8_pop',.1),-46,.62,hp=500,lp=4200,i_=.12,o_=.7,peak=False)) for j in range(3)])
    FR=[('428989',(.95,1.7),(2.7,3.5)),('351170',(0,.5),(0,.5)),('351173',(1.2,2.2),(1.6,2.2))]
    add('friend','人声','朋友笑',[[45.9,47],[49.5,50.4]],'年糕鼓起来时笑一声，看她吃又笑一声',[(i,one(i,c,at('s8_giggle',.05),-34,.85,hp=200,lp=6500,o_=.25,peak=False)+one(i,d,at('s8_laugh'),-35,.85,hp=200,lp=6000,o_=.25,peak=False)) for i,c,d in FR])
    add('grip','动作','筷子夹住，扯开粘着的丝',[[46.8,47.5]],'筷子轻轻一碰，粘丝断开',[(i,one(i,c,at('s8_grip'),-36,.5,hp=400,lp=8000,i_=.002,sp=s)+one('164469',(1.8,2.05),at('s8_snap'),-42,.55,hp=600,lp=8000,i_=.002)) for i,c,s in(('dc-sticks2',(0,.25),1),('406273',(0,.25),1.3),('dc-sticks',(18.45,18.7),1))])
    add('blow','人声','吹一口气',[[47.75,48.5]],'烫，先吹吹',[(i,one(i,c,at('s8_blow'),-39,.4,hp=250,lp=6000,i_=.06,o_=.2,peak=False)) for i,c in(('406648',(2.05,2.75)),('dc-blow',(1.6,2.25)),('406643',(1.05,1.75)))])
    add('bite','动作','咬一口，外面是脆的',[[48.7,49.2],[49.5,50.4]],'脆皮一下，后面嚼两口很轻',[(i,one(i,c,at('s8_bite',.03),-33,.4,hp=250,lp=5200,i_=.005,o_=.12)+one('390800',(5.2,5.55),49.68,-43,.4,hp=250,lp=4500)+one('390800',(6.3,6.65),50.1,-44,.4,hp=250,lp=4500)) for i,c in(('406336',(0,.4)),('398764',(.85,1.2)),('393774',(8.05,8.4)))])
    # ———— 其余转场：大小跟着镜头快慢 ————
    def cam(i,cut,v,g,hp=140,bright=1,far=None): return shape(bed(i,cut,hp),v,g,bright,far)
    W3=[('379472',None),('792292',None),('393003',(.6,5.4))]
    add('t_dusk','转场','影子漫过来，天黑',[[5.95,7.1]],'一层低低的风从左到右',[(i,side(cam(i,q,bump(6.5,.5,.55),-37,120,.6,1100),smooth((tt-6)/.9))) for i,q in W3])
    add('t_bath','转场','雪坡化成黑水',[[11.7,12.8]],'水一荡，12.1 秒最满',[(i,shape(bed(i,q,90,l),bump(12.1,.4,.6),-34,.7)) for i,q,l in(('190916',(5,17),2200),('335755',(2,10),2400),('431627',(12.2,14.4),2600))])
    add('t_steam','转场','热气漫满，变成雪',[[16.7,17.9]],'软软一口气，17.25 秒最厚',[(i,shape(bed(i,q,300),bump(17.25,.55,.55),-39,.6,4500)) for i,q in(('425046',(9.6,15)),('390381',(.3,3.6)),('379472',None))])
    add('t_night','转场','一夜过去',[[20.3,21.3]],'天黑一下又亮，风轻轻一过',[(i,cam(i,q,bump(20.8,.42,.45),-39,120,.5,1000)) for i,q in W3])
    add('t_dive','转场','贴着雪面往下冲',[[24.3,25.3]],'抬头，再往坡下落，24.75 秒最快',[(i,cam(i,q,bump(24.75,.42,.38),-30,130,1.1,5500)+shape(T_[j],bump(24.8,.3,.3),-34)) for j,(i,q) in enumerate(W3)])
    add('t_silk','转场','水面变成白绸',[[36.1,37.4]],'先是水声往下一沉，再是一匹布展开',[(i,shape(bed('190916',(5,17),90,1800),bump(36.35,.22,.25),-45,.4)+one(i,c,36.72,-33,.5,hp=130,lp=5500,i_=.1,o_=.3)) for i,c in(('495390',(0,1.)),('dc-clothswoosh',(1.5,2.4)),('391448',(0,.6)))])
    add('t_ember','转场','朱红裂开，成了炭火',[[42.2,43.5]],'低低一声火起，噼啪从里面冒出来',[(i,shape(bed(i,q,70,1500),bump(42.72,.45,.6),-33,.8)+shape(bed('400409',(.1,12.2),600),bump(42.8,.3,.6),-36)) for i,q in(('394754',(.5,24)),('dc-campfire',(2,28)),('792292',None))])
    wd=lambda j:sum(one(THUD[j][2],THUD[j][3],t,-36,.4,hp=120,lp=2600,o_=.25,i_=.01) for t in(at('s8_words',.12),at('s8_words',.38)))
    add('t_home','转场','推出洞口，新雪盖上来',[[51.9,T]],'风跟着镜头出去，雪一层层厚起来，两个字各落一下',[(i,cam(i,q,bump(52.45,.75,.75),-37,130,.7,2600)+shape(T_[j],bump(52.68,.35,.4),-36,.7)+wd(j)) for j,(i,q) in enumerate(W3)])
    # ———— 配乐 ————
    if len(sys.argv)>3: pickle.dump(tracks,open(sys.argv[3],'wb'),4)      # 第三个参数：存分轨缓存；只改 picks.json 时用 build.py … --from 那个文件，几秒出
# 配乐：起伏照 Astra 2026-12-25 配着画面听的意见改（摔倒全停、第四天推上去、隧道空、年糕鼓起来停半拍）
ride=lambda a,b,d,i=.5,o=.7:d*win(a,b,i,o)
hole=lambda a,b,i=.05,o=.05:-60*win(a,b,i,o)
COMMON=ride(12.1,16.6,-3,.6,.8)+ride(4.4,5.6,-2,.3,.5)+ride(45.3,45.95,-8,.16,.7)
CURVE={'trio':COMMON+hole(2.3,3.26,.07,.04)+ride(24.6,30.6,3,2.5,.3)+ride(31.0,33.6,-3,.3,.6)+ride(33.0,33.9,-3,.2,.6),
 'swing':COMMON+ride(24.6,30.8,-3,.5,.3)+hole(30.8,36.1,.25,.3),
 'folk':COMMON+ride(24.6,30.6,1.5,2,.3)+ride(30.2,36.2,-6,.6,.35)+hole(30.7,36.2,1.1,.35)+ride(42.7,51.8,-3,.6,.7)}
HEAD={'trio':.2,'swing':0,'folk':0}      # 掐掉开头多少秒：让曲子里那一停落在她摔倒的 2.4 秒
MU=[]
for n in PICK['music']:
    x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(here/'music'/f'{n}.mp3'),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)[int(HEAD[n]*R):][:N]
    x=np.pad(x,((0,N-len(x)),(0,0))); x=fade(x*db(-27-lufs(x)),.005,.5); y=x*db(CURVE[n])[:,None]
    if n!='trio': y+=(room(filt(x,350,1500),2.2,1500,1.)*db(-17)*win(32.6,35.9,1.2,.5)[:,None])      # 隧道里只剩很远的一点琴声
    MU.append((n,y))
# ———— 写出来：每条第一个是现在用的；mix 是听审以后叠上去的音量 ————
def wav(p,x):
    assert np.abs(x).max()<1,f'{p} 超过 0 dBFS'
    with wave.open(str(p),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes(np.round(x*32767).astype('<i2').tobytes())
def gain(id):
    q=np.zeros(N)
    for m in PICK.get('mix',[]):
        if m['id']==id and m.get('music',PICK['music'][0])==PICK['music'][0]: q+=m['db']*(win(m['from'],m['to']-.15,.15,.15) if 'from' in m else 1)
    g=db(q)
    for i,a,b,d,r in PICK.get('听审',{}).get(PICK['music'][0],[]):      # 算法和 Foleyhand 的 regionAudio 一样
        if i==id: a,b=round(a*R),min(N,round(b*R)); k=np.arange(b-a); w=np.clip(np.minimum(k,b-a-1-k)/max(1,min(round((r or .035)*R),(b-a)/2)),0,1); g[a:b]*=1+w*(db(d)-1)
    return g[:,None]
def tame(y,top):      # 只压冒头的瞬间：炭火偶尔炸得太响，不压的话出响版时音乐会跟着一沉
    L=int(.003*R); g=np.minimum(1,db(top)/np.maximum(np.abs(y).max(1),1e-9)); g=uniform_filter1d(minimum_filter1d(g,int(.03*R)),L); return y*g[:,None]
G=db(PICK.get('master',0)); tot=np.zeros((N,2)); sfx=[np.zeros((N,2)) for _ in range(3)]; rv=dict(title='妙高，滑四天 · 配音',video=video.name,fps=30,duration=T,marks=[],scenes=[[n,s['start']] for n,s in zip(['第一天摔跤','夜滑','黑汤温泉','整天滑','第四天','光之隧道','和服工坊','雪洞烤年糕'],D['scenes'])],tracks=[])
if video.exists() and video.resolve()!=(out/video.name).resolve(): shutil.copyfile(video,out/video.name)
def entry(id,gr,name,f,span,s,why,**k): return dict(id=id,group=gr,name=name,file=f,events=[dict(at=max(0,a),end=min(T,b)) for a,b in span],sources=[S[s]],reason=why,status='试混',**k)
names=set()
for t in tracks+[dict(id='music',group='配乐',name='配乐',span=[[0,T]],why='开心出游；摔倒那一下停一拍，泡汤和隧道放空，年糕鼓起来时让开',takes=MU)]:
    assert t['id'] not in names; names.add(t['id']); q=gain(t['id'])*G; ref=None; es=[]; order=PICK['takes'].get(t['id'],[0,1,2]); mus=t['id']=='music'
    for j,k in enumerate(order[:len(t['takes'])]):
        s,y=t['takes'][k]; y=y*q; y=tame(y,-12) if t['id']=='fire' else y; ref=loud(y) if j==0 else ref; y=y if mus else y*(ref/loud(y)); y=y*min(1,.7/np.abs(y).max()); id=t['id']+(f'_{j}' if j else ''); wav(out/'stems'/f'{id}.wav',y); key='music:'+s if mus else s
        es.append(entry(id,t['group'],t['name']+'｜'+S[key]['title'],f'stems/{id}.wav',t['span'],key,t['why'],**({'risk':'AI 生成，能不能商用待核对'} if mus else {})))
        if not mus: sfx[j]+=y
        if j==0: tot+=y
    rv['tracks'].append({**es[0],'alternatives':es[1:]}); 
    if t['group']!='环境' and not mus: rv['marks']+=[[t['name'],a,b] for a,b in t['span'][:1]]
rv['marks'].sort(key=lambda m:m[1]); json.dump(rv,open(out/'review.json','w'),ensure_ascii=False,indent=1); wav(out/'mix.wav',tot)
for j,y in enumerate(sfx): wav(out/f'sfx-{"ABC"[j]}.wav',y)
print('%d 条，总混峰值 %.1f dBFS，响度 %.1f LUFS；音效 %.1f，配乐 %.1f'%(len(tracks)+1,20*np.log10(np.abs(tot).max()),lufs(tot),lufs(sfx[0]),lufs(MU[0][1]*G)))
