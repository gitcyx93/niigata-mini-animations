#!/usr/bin/env python3
# 《冬日新潟》的声音：照 moments.json 的动作编号摆好每一条，写成 Foleyhand 影片工程（review.json + 等长分轨）和总混。
# 用法：python3 build.py <画面.mp4> <输出目录>    要有 numpy、scipy、ffmpeg。时刻只从片子的 moments.json 读，不手抄。
import json,shutil,subprocess,sys,wave,re
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly
from fractions import Fraction
R=48000; here=Path(__file__).parent; video,out=map(Path,sys.argv[1:3]); (out/'stems').mkdir(parents=True,exist_ok=True)
D=json.load(open(here/'../niigata-fuyu/moments.json')); M={e['id']:e for e in D['moments']}; T=float(D['length']); N=round(T*R); tt=np.arange(N)/R; X=D['transitions']; CUT=[s['start'] for s in D['scenes']]+[T]
S=json.load(open(here/'sources.json')); PICK=json.load(open(here/'picks.json')); db=lambda v:10**(v/20); smooth=lambda x:(lambda q:q*q*q*(q*(q*6-15)+10))(np.clip(x,0,1)); cache={}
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
def bed(i,cut=None,hp=None,lp=None):              # 接成首尾相连的一整圈，38 秒接回 0 秒没有缝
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
def one(i,cut,at,g,x=.5,hp=100,lp=None,sp=1,i_=.02,o_=.15,peak=True,cl=True):      # 单独一声；peak：最响处对准 at，否则开头对准
    c=filt(src(i),hp,lp); c=clean(c) if cl else c; c=fade(speed(c[int(cut[0]*R):int(cut[1]*R)],sp),i_,o_); n=int(.03*R); e=np.convolve((c**2).mean(1),np.ones(n)/n,'same'); y=np.zeros((N,2)); put(y,pan(c/loud(c)*db(g),x),at-(np.argmax(e)/R if peak else 0)); return y
ev=lambda i,d=0:(M[i]['start'],M[i].get('near',.5),M[i].get('x',.5),d)
def each(i,d=0): e=M[i]; return [(a,e['near'],x,d) for a,x in zip(e['each'],e['xs'])]
def flaps(i,d=0): e=M[i]; b=e['beats']; return [(e['start']+k/e['hz'],e['near'],e['x']+(e.get('xEnd',e['x'])-e['x'])*k/max(1,b-1),d) for k in range(b)]
ids=lambda p:sorted((k for k in M if re.fullmatch(p,k)),key=lambda k:M[k]['start'])
tracks=[]
def add(id,group,name,span,why,takes): tracks.append(dict(id=id,group=group,name=name,span=span,why=why,takes=takes))
# ———— 环境：同一片湖首尾相接；镜头沉到水面下时变闷 ————
under=(win(23.95,24.6,.2,.45))[:,None]            # 镜头入水最快在 23.95，出水最快在 25.05
dip=lambda y:y*(1-under)+filt(y,None,420)*under
hush=(1-.6*win(12.0,12.75,.12,.35))[:,None]       # 整群抬头那一停，环境也收一口气
# 首尾在 0s 和 38s 完全对称（同为 0.65），38 秒无缝循环回 0 秒；喂食段湖面水声更清澈
lake=(win(-1,6.9,0,1.3)*.65+win(15.2,24.3,1.4,.6)*1.0+win(32.2,40,1.2,0)*(.8-.15*smooth((tt-34.5)/3.0)))[:,None]
add('lake','环境','湖面的水',[[0,8.2],[15.2,24.9],[32.2,38]],'清晨、下午、傍晚是同一片湖，片尾接回片头',[(i,dip(bed(i,c,h,l)*lake*db(-41))) for i,c,h,l in(('411844',None,160,3400),('212146',(1,26),140,3600),('411843',(6.5,12.2),160,3000))])
add('air','环境','雪田的空气',[[7.6,15.6]],'很轻的风；整群抬头时再收一点',[(i,bed(i,c,h,l)*(win(7.6,14.6,1.2,1.1)[:,None])*hush*db(-47)) for i,c,h,l in(('411846',(1.9,10),180,2600),('393004',(.9,4.9),150,2200),('386574',(.3,6.6),130,2400))])
add('spring','环境','月冈的泉水',[[24.7,32]],'水下出来以后听见泉水细细地流',[(i,bed(i,c,h,l)*(win(24.75,30.9,.7,1.1)[:,None])*db(-46.5)) for i,c,h,l in(('388492',(5,14),260,5200),('433602',None,220,5000),('395417',(8,19),260,5000))])
# ———— 清晨起飞 ————
add('lead_open','动作','领头那只张开翅膀',[[.85,1.5]],'对准 lake_lead_open',[(i,one(i,c,1.08,-34,.23,hp=130,lp=5000,sp=s)) for i,c,s in(('280205',(3.8,4.45),1),('371717',(4.15,4.9),1),('14186',(1.45,2.1),.9))])
WING=[('392404',[9.3,9.6,9.95,10.25],.1,.24,1),('330965',[.35,.7],.06,.26,.72),('280205',[4.05,7.35,2.5,7.65],.1,.24,1.05)]
PAD=[('316580',[.3,.6]),('316579',[.05,.55,.85]),('316593',[.05,.35,.65])]
W=lambda t,sp=1:bits(t[0],t[1],t[2],t[3],hp=110,lp=6500,sp=t[4]*sp); P=lambda t,post=.24,sp=1:bits(t[0],t[1],.03,post,hp=180,lp=9000,sp=sp)
lf=[ev(f'lake_lead_flap{k}') for k in range(1,11)]; ls=[ev(f'lake_lead_step{k}') for k in range(1,7)]
add('lead_run','动作','领头那只踩水起跑',[[1.8,3.1]],'每一脚对准水花',[(t[0],hits(-30,ls,P(t))) for t in PAD])
add('lead_wings','动作','领头那只扇翅',[[1.8,5.7]],'每一下往下扇，从左到右、越来越近',[(t[0],hits(-30.5,lf,W(t))) for t in WING])
fl=[e for k in ids(r'lake_(flock\d+|near\d+|pass)_flaps') for e in flaps(k)]; fr=[e for k in ids(r'lake_far\d+_flaps') for e in flaps(k)[::2]]
edge=lambda E:[(a,n*max(.15,1-.85*max(0,(a-6.4)/1.1)),x,d-18*max(0,a-6.5)) for a,n,x,d in E if a<7.5]        # 镜头抬走以后鸟留在下面，声音跟着远去并变暗
add('flock_wings','动作','整群扇翅',[[2.1,7.5]],'照每只鸟的扇翅时刻叠起来，约 4.5 到 6 秒最密，抬镜后自然远去',[(t[0],hits(-36,edge(sorted(fl+fr)),W(t,.95),3,11,.12)) for t in WING])
st=sorted([ev(k) for k in ids(r'lake_near\d_step\d')]+each('lake_farL_run')+each('lake_farR_run'))
add('flock_run','动作','整群踩水',[[2.1,6.4]],'近处几只每一脚、远处每只起跑一下',[(t[0],hits(-33,st,P(t,.2,1.05),3,5,.12)) for t in PAD])
SW=[('223697',[(.45,1.15),(1.55,2.25),(4.05,4.95),(6.15,6.95)]),('208077',[(5.5,6.2),(7.55,8.25),(11.9,12.7),(3.3,4.5)]),('389607',[(6.55,7.3),(8.6,9.2),(1.,1.6),(3.4,4.1)])]
def space_verb(y,wet=.45,dry=.8,dec=5.5,dur=1.0,lp=2600):
    n=int(dur*R); r=np.random.default_rng(3); ir=r.standard_normal((n,2))*np.exp(-dec*np.arange(n)/n)[:,None]; ir=filt(ir,300,lp); ir/=np.sqrt((ir**2).sum(0)); F=np.fft; L=N+n; w=F.irfft(F.rfft(y,L,axis=0)*F.rfft(ir,L,axis=0),L,axis=0)[:N]; return y*dry+w*wet
def calls(t,E):                                   # 叫声：(第几声, 时刻, 音量, 左右, 压暗到)；画面里没画，照心情放
    y=np.zeros((N,2))
    for j,a,g,x,lp in E: y+=one(t[0],t[1][j],a,g,x,hp=250,lp=lp,o_=.25,i_=.03)
    return space_verb(y,wet=.55,dry=.75,dec=5.5,dur=1.1,lp=2600)      # 开阔的湖面，带一点远
# 清晨天鹅：3 声疏密有致、由近渐远；6.6 秒起随镜头抬空自然淡远，避免 7–9 秒还显得近
swan_dawn_fade=(1-.92*smooth((tt-6.6)/1.3))[:,None]
add('swan_dawn','叫声','清晨的天鹅',[[1.2,7.5]],'起跑前叫一声，飞起时中远景应一声，远去前轻轻落尾',[(t[0],calls(t,[(0,1.42,-34.5,.24,4800),(2,4.35,-39,.62,3000),(3,5.95,-44,.82,2100)])*swan_dawn_fade) for t in SW])
# ———— 雪田 ————
SNOW=[('262699',[2.45,3.15,3.6,6.3]),('379212',[1.65,3.3,4.8,5.6]),('422630',[2.05,2.5,3.0,3.3])]
SPR=[('235561',[.6,1.,1.5,2.]),('344553',[.4,5.1,2.75,3.9]),('398881',[.15])]
dg=[(M[f'field_dig{k}_push']['start']+.13,1,.66,d) for k,d in zip(range(1,5),(-2,-1,1.5,-1))]; sp=[(M[f'field_dig{k}_spray']['start']+.12,1,.76,d) for k,d in zip(range(1,5),(-2,-1,0,-2))]
add('dig','动作','嘴拨雪',[[9.1,11.1]],'拨四下，第三下露出稻谷，轻巧好奇不生硬',[(t[0],hits(-37.5,dg,bits(t[0],t[1],.07,.12,hp=480,lp=5500),1)) for t in SNOW])
add('spray','动作','雪粒散开',[[9.25,11.3]],'甩开的雪粒落下来，细而轻',[(t[0],hits(-37.5,sp,bits(t[0],t[1],.05,.25,hp=1800,lp=10000),1)) for t in SPR])
pk=[(M[f'field_peck{k}']['start'],1,.76,d) for k,d in((1,0),(2,1),(3,-1),(4,-2))]+[ev(k,2) for k in('field_bird0_peck1','field_bird1_peck1')]; pk=[e for e in pk if not 12.0<e[0]<12.74]
add('peck','动作','啄稻谷',[[10.5,14.4]],'嘴碰到稻谷的一下；停住的时候不出声',[(i,hits(-32,sorted(pk),bits(i,h,.02,.1,hp=700,lp=9000,sp=s),1)) for i,h,s in(('398893',[1.,2.3,3.4,8.75],1),('99724',[.0+.03],1.2),('235278',[.03],.8))])
wk=[ev(k) for k in ids(r'field_bird\d_step\d') if M[k]['start']<14.6 and not 12<M[k]['start']<12.74]
add('snow_steps','动作','远处的鸟走两步',[[9.5,14.7]],'很轻，只当远近',[(t[0],hits(-32,wk,bits(t[0],t[1],.07,.14,hp=240,lp=4000))) for t in SNOW])
# 远处惊飞：换轻盈真实的 164475，只叠 6 下错落远景翅膀，避免重物掠过感，11.95s 前收净进留白
fz=[(M['field_flush1']['start']+.04+k*.145+.015*(k%2),.28,.72+.03*k,-1.1*k) for k in range(6)]; fz=[e for e in fz if e[0]<11.95]
add('flush','动作','远处的鸟惊起',[[11.1,12.0]],'轻盈的远景惊飞，引出整群抬头停住的留白',[(i,hits(-24.5,fz,bits(i,h,.04,.16,hp=380,lp=3800,sp=s),1.2)) for i,h,s in(('164475',[1.05,1.4,1.82],1.08),('330963',[.75,1.05],1.15),('415019',[22.05,23.,23.35,23.65],1.05))])
# ———— 喂食：先空，再一只一只多起来，层次分明又热闹温暖 ————
add('swan_feed','叫声','喂食时的天鹅',[[17.5,22.0]],'大叔喊完湖上远远应一声，聚过来时再温和应一声，不抢中后段',[(t[0],dip(calls(t,[(1,17.85,-37.5,.25,2600),(0,20.75,-39.5,.82,3400)]))) for t in SW])
grow=(win(18.4,24.1,3.2,.55)*(.3+.7*smooth((tt-18.8)/3.2)))[:,None]
def duck(i,cut,lp):
    x=clean(filt(src(i),280,lp))[int(cut[0]*R):int(cut[1]*R)]; x=fade(x/loud(x),.25,.35); y=np.zeros((N,2)); a=18.45; k=0
    while a<24.4: put(y,pan(x,(.35,.68,.5)[k%3]),a); a+=len(x)/R-.35; k+=1
    return dip(y*grow*db(-31.5))
# 改用 416519 自然池塘野鸭低语，一整段 9.5 秒不循环，温暖不吵闹
add('ducks','叫声','野鸭低声说话',[[18.4,24.4]],'自然野鸭低语，跟着聚过来的只数慢慢热闹但不抢戏',[(i,duck(i,c,l)) for i,c,l in(('416519',(4.7,14.2),3800),('416893',(.2,6.5),3400),('233103',(0,6.1),3800))])
gr=[(M[f'feed_man_{k}_grab']['start']+.07,.73,.62,d) for k,d in((1,1),(2,0),(3,-1))]
RICE=[('398893',[.15,3.4,10.9,16.7]),('387215',[2.75,3.85,4.4]),('235279',[.05,.35])]
# 大叔喊鸟：加极轻柔的湖畔户外空气混响，清晰自然不干瘪
add('call','人声','大叔喊鸟过来',[[16.85,18.1]],'张嘴那一刻出声：「こーい」（来呀），带湖畔开阔空间感',[(i,space_verb(one(i,c,M['feed_man_call']['start'],-27.5,.62,hp=140,lp=l,i_=.02,o_=.22,peak=False,cl=k),wet=.24,dry=.88,dec=5.0,dur=.95,lp=2400)) for i,c,l,k in(('koi-gen',(3.3,4.25),6500,False),('koi-gen',(2.6,3.1),6500,False),('557375',(1.3,2.25),5500,True))])
add('grab','动作','手伸进桶里抓谷子',[[17.9,22.1]],'三把，清楚干脆',[(t[0],hits(-29.5,gr,bits(t[0],t[1],.03,.2,hp=500,lp=7500),1)) for t in RICE])
ts=[((M[f'feed_{k}_swing']['start']+M[f'feed_{k}_toss']['end'])/2,.8,x,d) for k,x,d in(('man_1',.62,0),('man_2',.62,-1),('kid',.42,-4),('man_3',.62,-1))]
add('toss','动作','扬手撒出去',[[18.9,22.8]],'袖子带起的风，对准手甩得最快',[(i,hits(-31,ts,bits(i,h,.12,.18,hp=200,lp=5000,sp=s),1)) for i,h,s in(('14186',[1.8],1),('280205',[4.05,7.35],1.1),('371717',[4.4],1))])
def scatter(g,base):                              # 谷粒落水：照画面的粒数、起止和最密的时刻，一粒一粒摆
    r=np.random.default_rng(21); E=[]
    for k in('man_1','man_2','kid','man_3'):
        e=M[f'feed_{k}_land']; p=M[f'feed_{k}_land_peak']['start']; n=max(6,e['n']//2)
        for a in r.triangular(e['start'],p,e['end']+.1,n): E.append((a,r.uniform(.5,.82),np.clip(e['x']+r.normal(0,.15),0,1),r.uniform(-8,0)))
    return dip(hits(base,sorted(E),g,2,9,.2))
DROP=[('387949',[3.9,9.9,13.1,7.]),('386437',[.25,3.1,6.05,9.4]),('166972',[.1])]
add('grains','动作','谷粒落到水面',[[20.2,24]],'四把谷子清脆洒在水面，和鸭声错开层次',[(t[0],scatter(bits(t[0],t[1],.008,.075,hp=550,lp=8800,sp=1.15),-33.5)) for t in DROP])
bg=[(M['feed_big_grain_1']['start'],1,.29,0),(M['feed_big_grain_2']['start'],1,.27,1)]
add('big_grain','动作','镜头前那粒大谷子落水',[[20.2,20.6],[23.35,23.8]],'两粒，近景清楚叮咚落水',[(t[0],hits(-25,bg,bits(t[0],t[1][:1],.01,.28,hp=200,lp=7500),0)) for t in DROP])
# 拨水进场：突出近处绿头鸭和天鹅先到，后面疏朗点缀，不跟 20–23s 谷粒和笑声挤成一团
sl=[(M[k]['start']+.35,n,x,d) for k,n,x,d in(('feed_near_mallard',.9,.12,0),('feed_near_swan',.95,.9,0.5))]+[(a,.5,x,-2.5) for a,x in((19.6,.75),(20.75,.85),(22.0,.7))]
add('arrive','动作','鸟滑进来，拨水',[[18.4,22.5]],'近处绿头鸭和大白鸟先滑进来，后面疏朗补几下',[(i,hits(-29.5,sl,bits(i,h,.06,.4,hp=180,lp=5500),1.5)) for i,h in(('316584',[.1,.55]),('316586',[.25,.6]),('316597',[.3]))])
dp=[(M[k]['start']+.4,M[k]['near'],M[k]['x'],0) for k in ids(r'feed_peck_\d+_\d')[::2] if M[k]['start']<23.3]
add('dabble','动作','低头啄食',[[20.7,23.8]],'嘴到水面的轻点水声，留出呼吸感',[(i,dip(hits(-30,dp,bits(i,h,.02,.15,hp=380,lp=6000),2,13,.15))) for i,h in(('316597',[.3]),('166971',[.1]),('398039',[.2]))])
# 扑腾翅膀：改用轻盈的 164475，每只拍 2–3 下做轻点缀，不再像机关枪
ff=[(M[k]['start']+j/5.0,max(.35,M[k]['near']),M[k]['x'],-1.5*abs(j-1)) for k in ids(r'feed_flap_\d+')[::2] for j in range(3)]
add('duck_flaps','动作','野鸭扑腾翅膀',[[21.2,24.1]],'轻盈点缀几下扑水扇翅，不盖住谷粒与笑声',[(i,dip(hits(-31,sorted(ff),bits(i,h,.04,.12,hp=300,lp=5200,sp=s),1.5))) for i,h,s in(('164475',[1.05,1.4,1.82],1.15),('330963',[.75,1.05],1.15),('415019',[23.,23.35,23.65],1.1))])
# 孩子笑：单人小孩声线、绝不重复循环！19.55s 清甜轻轻笑（427718），21.88s 自己撒谷后开心轻笑（367493）
kid_best=space_verb(one('427718',(.08,.82),19.55,-31.5,.42,hp=220,lp=5200,i_=.02,o_=.12,peak=False)+one('367493',(1.08,1.62),21.88,-29.5,.42,hp=220,lp=5400,i_=.02,o_=.14,peak=False),wet=.2,dry=.9,dec=5.8,dur=.75,lp=2600)
add('kid','人声','孩子笑',[[19.4,20.4],[21.8,22.7]],'第一把撒出去轻轻笑一声，自己撒谷后开心笑一声，单人清甜不重复',[( '367493', kid_best),('427718',one('427718',(.08,.82),19.55,-32,.42,hp=220,lp=5200,peak=False)+one('427718',(.08,.82),21.9,-31,.42,hp=220,lp=5000,sp=.95,peak=False)),('430815',one('430815',(.22,1.05),21.85,-32,.42,hp=220,lp=5000,peak=False))])
# ———— 月冈 ————
# 瓷杯碰一下：清脆晶莹点睛，保留完整瓷器瞬态
add('clink','动作','两只瓷杯碰一下',[[26.5,27.9]],'对准 26.58 秒；全片最清楚清脆的一声',[(i,one(i,c,26.58,-24.5,.62,hp=350,lp=l,o_=.5,i_=.002)) for i,c,l in(('406717',(.36,1.2),9000),('389432',(.36,.98),7500),('406716',(.66,1.6),9000))])
# 街上空远远一声：推远压暗，高空飘来，引出三人缓缓抬头
add('swan_far','叫声','街上空远远一声',[[28,28.8]],'先听见高空远远一声，三个人才放低杯子抬头；仰头停住时留白',[(t[0],space_verb(one(t[0],t[1][1],28.2,-39,.15,hp=280,lp=1950,o_=.25,i_=.03),wet=.65,dry=.55,dec=4.8,dur=1.25,lp=2000)) for t in SW])
def feet(i,cut,lp,k):                              # 三双脚在水里慢慢晃：水声跟着一下一下起伏，不是一直响
    y=bed(i,cut,160,lp); v=(.28+.72*np.abs(np.sin(np.pi*(tt-25.6)/1.5+k))**1.4)*win(25.6,30.9,.5,.6)*(1-.78*win(28.75,29.45,.2,.3)); return y*v[:,None]*db(-41.5)
# 脚晃水：换掉带塑料桶怪声的 388014，用极其干净温柔的 431627（Water, Gentle Movement）
add('feet','动作','脚在泉水里慢慢晃',[[25.6,30.9]],'温柔清澈的足汤荡水声；仰头停住时收小',[(i,feet(i,c,l,.2*j)) for j,(i,c,l) in enumerate((('431627',(3.5,18.6),3200),('411843',(6.5,12.2),2800),('212146',(1,26),3000)))])
wt=[(M[f'tsukioka_step_{w}{k}']['start'],.3,M[f'tsukioka_step_{w}{k}']['x'],0) for w in'ab' for k in range(3)]; wt=sorted(e for e in wt if not 28.8<e[0]<29.4)
add('street','动作','打伞的人踩过湿雪',[[25.7,30.3]],'街上两个行人，远而轻',[(t[0],hits(-31,wt,bits(t[0],t[1],.07,.15,hp=180,lp=3400),1)) for t in SNOW])
sipE=[(M['tsukioka_drink_g1']['start']+.10,.74),(M['tsukioka_drink_g2']['start']+.18,.84)]
# 抿酒：换掉冒泡的 383742，改用干净轻柔的 336541（Taking a sip 2）两段小口抿声，收轻优雅
add('sip','人声','抿一小口酒',[[29.7,30.3]],'端着小瓷杯轻轻抿一小口温清酒，干净无冒泡声',[(i,sum(one(i,c,a,-33-2.5*j,x,hp=340,lp=5200,i_=.03,o_=.12,peak=True) for j,((a,x),c) in enumerate(zip(sipE,cs)))) for i,cs in(('336541',((1.05,1.55),(4.75,5.30))),('320139',((.35,.95),(.35,.95))),('422263',((2.45,2.95),(2.45,2.95))))])
# 喝完轻轻笑：男声换温柔克制的 166141，女声用温暖的 402395，更轻柔松弛融在温泉氛围里
add('smile','人声','喝完轻轻笑',[[30.2,31.4]],'松弛温柔的男声轻笑，到镜头抬走',[(i,space_verb(one(i,c,30.45,-34,.72,hp=170,lp=4000,o_=.35,i_=.03,peak=False),wet=.18,dry=.88,dec=6.0,dur=.65,lp=2300)) for i,c in(('166141',(.10,1.25)),('119459',(.3,1.4)),('389640',(4.4,5.4)))])
add('smile_f','人声','另外两位女客人也笑',[[30.1,31.3]],'三位里两位是女的；温暖轻柔，比男声早一点起',[(i,space_verb(one(i,c,30.18,-36,.46,hp=200,lp=4500,o_=.32,i_=.03,peak=False),wet=.18,dry=.88,dec=6.0,dur=.65,lp=2500)) for i,c in (('402395', (0.13, 1.12)), ('344001', (0.05, 1.00)), ('238638', (0.18, 1.21)))])
# ———— 天黑：一只一只落水，越来越静 ————
# 落水改用轻柔滑水的 316586 / 316584，去掉像拍巴掌的 316574
LAND=[('316586',[.2,.55]),('316584',[.1,.5]),('391969',[2.2,3.8])]
td=[(M['lake_near5_touch']['start']+.15,.48,.72,-4)]+[ev(f'lake_near{k}_touch',d) for k,d in((6,0),(1,-1),(2,-1.5),(3,-2.5),(4,-3.5))]+each('lake_far_touch',-1); 
add('land','动作','白鸟落水',[[32.6,35]],'每只轻柔触水滑落，越往后越静',[(t[0],hits(-29,sorted(td),bits(t[0],t[1],.05,.35,hp=180,lp=3800),1.5)) for t in LAND])
add('last_land','动作','最后一只落水、滑行',[[35.4,37]],'全片最后一个动作，滑行慢慢停在暗夜湖面',[(t[0],hits(-31,[(M['lake_last_touch']['start'],.62,.17,2)],bits(t[0],t[1][:1],.05,.65,hp=180,lp=3400,sp=.92),0)) for t in LAND])
hf=[e for k in ids(r'lake_near\d_homeflaps') for e in flaps(k)]+[(33.0,.4,.3,-2),(33.7,.35,.2,-3),(34.3,.4,.1,-3)]
add('fold','动作','收翅',[[33.4,36.9]],'最后落水那只轻柔收翅，收回到静',[(i,hits(-38.5,[(M[f'lake_near{k}_fold']['start']+.25,.42,M[f'lake_near{k}_fold']['x'],-3) for k in(5,6,1,2,3)]+[(M['lake_last_fold']['start']+.25,.85,.22,-1)],bits(i,h,.15,.3,hp=650,lp=4800),1)) for i,h in(('280205',[4.05,7.35]),('371717',[4.4,9.1]),('14186',[1.8]))])
# ———— 转场：四段都有自己的声音，大小跟着镜头快慢，自然不出戏 ————
E=lambda k:k*k*(3-2*k)
def sweep(c): k=np.clip((tt-c+1.1)/2.2,0,1); v=np.where(k<.5,6*(k*2)*(1-k*2),6*np.clip(k*2-1,0,1)*(1-np.clip(k*2-1,0,1))); return np.clip(v/1.5,0,1)      # 抬头落下、入水出水：各有一次最快，正中间慢下来
def cam(i,cut,v,g,bright=1,far=None):      # far：压暗，推远
    y=bed(i,cut,140); lo,hi=filt(y,None,700),filt(y,700,6500); y=lo*v[:,None]**1.2+hi*v[:,None]**2*bright; y=filt(y,None,far) if far else y; return y/loud(y)*db(g)
def skein(c,g):                               # 天上那队白鸟：远而轻的扇翅从左到右掠过高空，不贴耳
    r=np.random.default_rng(int(c)); E_=sorted((c-.65+k*.22+r.uniform(-.03,.03),.25,.15+.7*k/5,-1.1*abs(k-2.5)) for k in range(6))
    return hits(g,E_,bits('164475',[1.05,1.4,1.82],.05,.18,hp=320,lp=2600,sp=1.02),1.2,int(c))
for id,c,g in(('t_sky1',8.,-31.5),('t_sky2',32.,-33.5)):
    add(id,'转场','镜头抬向天空，一队白鸟飞过',[[c-1.1,c+1.1]],'柔风跟着镜头快慢走，高空一队白鸟远远从左到右掠过',[(i,cam(i,q,sweep(c),g-5,.45,1300)+skein(c,g+4.5)) for j,(i,q) in enumerate((('379472',None),('792292',None),('393003',(.6,5.4))))])
tv=np.sin(np.clip((tt-13.9)/2.2,0,1)*np.pi)**2
# 雪杉扫过：改用温润自然的 347557（Rustling leaves），柔和扫过
add('t_trees','转场','雪杉扫过',[[13.9,16.1]],'枝叶温柔擦过去，最响在 15 秒，从右到左',[(i,cam(i,q,tv,-34,.95,4400)*np.stack([.75+.45*smooth((tt-14.4)/1.2),1.2-.45*smooth((tt-14.4)/1.2)],1)) for i,q in(('347557',None),('178615',None),('368453',None))])
def plunge(i,h,g,gi,gc): y=one(i,h,23.95,g,.5,hp=70,lp=2400,o_=.6,i_=.12); b=bed(gi,gc,60,620)*(win(23.95,24.7,.25,.4)[:,None]); return y+b*db(-40)+one('386437',(3.05,3.5),25.12,-35,.4,hp=300,lp=6500)
add('t_water','转场','镜头沉到水下，再从泉水里抬起来',[[23.5,25.5]],'入水最快在 23.95 秒；水下变闷；出水有几滴清澈水珠',[(i,plunge(i,h,-29,gi,gc)) for i,h,gi,gc in(('322391',(.2,1.6),'190916',(5,17)),('316574',(.1,1.6),'335755',(2,10)),('391969',(.3,1.6),'411761',(6.3,12)))])
# ———— 配乐 ————
def lufs(x): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
ride=lambda a,b,d,i=.6,o=.8:d*win(a,b,i,o)
# 平滑自然的配乐呼吸：抬头、大叔喊鸟、月冈段（碰杯/仰头/抿酒轻笑）让开，结尾回静
g=ride(11.75,12.75,-5,.3,.6)+ride(16.7,17.85,-2.5,.25,.5)+ride(24.6,31.2,-2.5,.8,1.0)+ride(26.3,27.0,-2.5,.2,.6)+ride(28.5,29.4,-3.5,.3,.7)+ride(29.6,31.0,-1.5,.25,.6)+ride(35.8,38.0,-2.0,1.2,0)
MU=[]
for n in PICK['music']:
    x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(here/'music'/f'{n}.mp3'),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)[:N]
    x=np.pad(x,((0,N-len(x)),(0,0))); x=fade(x*db(-33-lufs(x)),.02,.8); mu=win(23.95,24.6,.25,.5)[:,None]*.7; x=x*(1-mu)+filt(x,None,700)*mu; MU.append((n,x*db(g)[:,None]))
# ———— 写出来：每条第一个是现在用的；mix 是听审以后叠上去的音量 ————
def wav(p,x):
    assert np.abs(x).max()<1,f'{p} 超过 0 dBFS'
    with wave.open(str(p),'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes(np.round(x*32767).astype('<i2').tobytes())
def gain(id):
    q=np.zeros(N)
    for m in PICK.get('mix',[]):
        if m['id']==id: q+=m['db']*(win(m['from'],m['to']-.15,.15,.15) if 'from' in m else 1)
    return db(q)[:,None]
G=db(PICK.get('master',0)); tot=np.zeros((N,2)); sfx=[np.zeros((N,2)) for _ in range(3)]; rv=dict(title='冬日新潟 · 配音',video=video.name,fps=30,duration=T,marks=[],scenes=[[s['name'],s['start']] for s in D['scenes']],tracks=[])
if video.exists() and video.resolve()!=(out/video.name).resolve(): shutil.copyfile(video,out/video.name)
def entry(id,gr,name,f,span,s,why,**k): return dict(id=id,group=gr,name=name,file=f,events=[dict(at=max(0,a),end=min(T,b)) for a,b in span],sources=[S[s]],reason=why,status='试混',**k)
def ceil(x,top):                                  # 提前 5 毫秒压、慢慢放开
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    p=np.abs(x).max(1); g=np.minimum(1,db(top)/np.maximum(p,1e-9)); g=minimum_filter1d(g,int(.1*R)); return uniform_filter1d(g,int(.09*R))[:,None]
names=set(); ALL=tracks+[dict(id='music',group='配乐',name='配乐',span=[[0,T]],why='跟着剧本起伏；抬头、碰杯、仰头时让开',takes=MU)]
def own(id,y):                                    # 单条自己的尖峰先收到 -7，只收那几毫秒，不连累别的声音
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    p=np.abs(y).max(1); g=np.minimum(1,db(-7)/np.maximum(p,1e-9)); return y*uniform_filter1d(minimum_filter1d(g,int(.008*R)),int(.007*R))[:,None]
LIM=ceil(sum(own(t['id'],t['takes'][PICK['takes'].get(t['id'],[0,1,2])[0]][1]*gain(t['id'])*G) for t in ALL),-3)
for t in ALL:
    assert t['id'] not in names; names.add(t['id']); q=gain(t['id'])*G; ref=None; es=[]; order=PICK['takes'].get(t['id'],[0,1,2]); mus=t['id']=='music'
    for j,k in enumerate(order[:len(t['takes'])]):
        s,y=t['takes'][k]; y=y*q; ref=loud(y) if j==0 else ref; y=y if mus else y*(ref/loud(y)); y=own(t['id'],y); id=t['id']+(f'_{j}' if j else ''); y=y*LIM; y=y*min(1,.7/max(np.abs(y).max(),1e-9)) if j else y; wav(out/'stems'/f'{id}.wav',y); key='music:'+s if mus else s
        es.append(entry(id,t['group'],t['name']+'｜'+S[key]['title'],f'stems/{id}.wav',t['span'],key,t['why'],**({'risk':'AI 生成，能不能商用待核对'} if mus else {})))
        if not mus: sfx[j]+=y
        if j==0: tot+=y
    rv['tracks'].append({**es[0],'alternatives':es[1:]}); 
    if t['group']!='环境' and not mus: rv['marks']+=[[t['name'],a,b] for a,b in t['span'][:1]]
rv['marks'].sort(key=lambda m:m[1]); json.dump(rv,open(out/'review.json','w'),ensure_ascii=False,indent=1); wav(out/'mix.wav',tot)
for j,y in enumerate(sfx): y=y*min(1,.7/np.abs(y).max()); wav(out/f'sfx-{"ABC"[j]}.wav',y)
d=-20*np.log10(LIM[:,0]); print('压得多的地方',[(k/2,round(float(d[int(k*R/2):int((k+1)*R/2)].max()),1)) for k in range(76) if d[int(k*R/2):int((k+1)*R/2)].max()>3]); [print(x) for x in sorted(((round(20*np.log10(np.abs(t['takes'][PICK['takes'].get(t['id'],[0,1,2])[0]][1]*gain(t['id'])*G).max()),1),t['id']) for t in ALL),reverse=True)[:8]]; print('限幅最多压 %.1f dB'%(-20*np.log10(LIM.min()))); print('%d 条，总混峰值 %.1f dBFS，响度 %.1f LUFS；音效 %.1f，配乐 %.1f'%(len(tracks)+1,20*np.log10(np.abs(tot).max()),lufs(tot),lufs(sfx[0]),lufs(MU[0][1]*G)))
