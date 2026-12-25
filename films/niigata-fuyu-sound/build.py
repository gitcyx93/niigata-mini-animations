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
    k=(i,str(hits),pre,post,hp,lp,sp,cl)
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
under=(win(23.8,24.89,.31,.5))[:,None]            # 照新画面的水线：24.107 完全没入，24.894 水线回来，25.4 声音全亮
dip=lambda y:y*(1-under)+filt(y,None,420)*under
hush=(1-.6*win(12.0,12.75,.12,.35))[:,None]       # 整群抬头那一停，环境也收一口气
# 首尾在 0s 和 38s 完全对称（同为 0.65），38 秒无缝循环回 0 秒；喂食段湖面水声更清澈
lake=(win(-1,6.9,0,1.3)*.65+win(15.2,24.3,1.4,.6)*1.0+win(32.2,40,1.2,0)*(.8-.15*smooth((tt-34.5)/3.0)))[:,None]
add('lake','环境','湖面的水',[[0,8.2],[15.2,24.9],[32.2,38]],'清晨、下午、傍晚是同一片湖，片尾接回片头',[(i,dip(bed(i,c,h,l)*lake*db(-44.5))) for i,c,h,l in(('411844',None,160,3400),('212146',(10.1,25.9),205,4400),('411843',(6.5,12.2),110,3800))])
add('air','环境','雪田的空气',[[7.6,15.6]],'很轻的风；整群抬头时再收一点',[(i,bed(i,c,h,l)*(win(7.6,14.6,1.2,1.1)[:,None])*hush*db(-48)) for i,c,h,l in(('411846',(1.9,7.1),200,3100),('393004',(.9,4.9),150,2200),('386574',(.3,6.6),130,2400))])
add('spring','环境','月冈的泉水',[[24.7,32]],'水下出来以后听见泉水细细地流',[(i,bed(i,c,h,l)*(win(24.75,30.9,.7,1.1)[:,None])*db(-47)) for i,c,h,l in(('388492',(5,14),260,5200),('433602',None,220,5000),('395417',(8,19),260,5000))])
# ———— 清晨起飞 ————
add('lead_open','动作','领头那只张开翅膀',[[.85,1.5]],'对准 lake_lead_open',[(i,one(i,c,M['lake_lead_open']['start']+.18,-39,.23,hp=220,lp=4400,sp=s,i_=.095,o_=.19,cl=False)) for i,c,s in(('120107',(.92,1.26),.84),('371717',(4.15,4.9),1),('14186',(1.45,2.1),.9))])
WING=[('120107',[.94,1.1,1.3,1.53,1.75],.06,.088,.56),('164475',[.99,1.28,1.65,1.87],.08,.22,.75),('179340',[6.25,6.42,6.57],.072,.093,.81)]
PAD=[('179340',[.76,.95,1.13,2.62,7.06]),('316579',[.05,.55,.85]),('316593',[.05,.35,.65])]
W=lambda t,sp=1:bits(t[0],t[1],t[2],t[3],hp=155,lp=5000,sp=t[4]*sp,cl=False); P=lambda t,post=.24,sp=1:bits(t[0],t[1],.03,post,hp=155,lp=5400,sp=sp,cl=False)
lf=[ev(f'lake_lead_flap{k}') for k in range(1,11)]; ls=[ev(f'lake_lead_step{k}') for k in range(1,7)]
add('lead_run','动作','领头那只踩水起跑',[[1.8,3.1]],'每一脚对准水花',[(t[0],hits(-33,ls,P(t,.22,1.02),1.15,7,.11)) for t in PAD])
add('lead_wings','动作','领头那只扇翅',[[1.8,5.7]],'每一下往下扇，从左到右、越来越近',[(t[0],hits(-36,lf,W(t,1.19),1.2,8,.13)) for t in WING])
fl=[e for k in ids(r'lake_(flock\d+|near\d+|pass)_flaps') for e in flaps(k)]; fr=[e for k in ids(r'lake_far\d+_flaps') for e in flaps(k)[::2]]
edge=lambda E:[(a,n*max(.15,1-.85*max(0,(a-6.4)/1.1)),x,d-18*max(0,a-6.5)) for a,n,x,d in E if a<7.5]        # 镜头抬走以后鸟留在下面，声音跟着远去并变暗
add('flock_wings','动作','整群扇翅',[[2.1,7.5]],'照每只鸟的扇翅时刻叠起来，约 4.5 到 6 秒最密，抬镜后自然远去',[(t[0],hits(-42.5,edge(sorted(fl+fr)),W(t,.95),3,11,.17)) for t in WING])
st=sorted([ev(k) for k in ids(r'lake_near\d_step\d')]+each('lake_farL_run')+each('lake_farR_run'))
add('flock_run','动作','整群踩水',[[2.1,6.4]],'近处几只每一脚、远处每只起跑一下',[(t[0],hits(-38,st,P(t,.23,1.0),3,5,.12)) for t in PAD])
SW=[('223697',[(.45,1.15),(1.55,2.25),(4.05,4.95),(6.15,6.95)]),('208077',[(5.5,6.2),(7.55,8.25),(11.9,12.7),(3.3,4.5)]),('389607',[(6.55,7.3),(8.6,9.2),(1.,1.6),(3.4,4.1)])]
def space_verb(y,wet=.45,dry=.8,dec=5.5,dur=1.0,lp=2600):
    n=int(dur*R); r=np.random.default_rng(3); ir=r.standard_normal((n,2))*np.exp(-dec*np.arange(n)/n)[:,None]; ir=filt(ir,300,lp); ir/=np.sqrt((ir**2).sum(0)); F=np.fft; L=N+n; w=F.irfft(F.rfft(y,L,axis=0)*F.rfft(ir,L,axis=0),L,axis=0)[:N]; return y*dry+w*wet
def calls(t,E):                                   # 叫声：(第几声, 时刻, 音量, 左右, 压暗到)；画面里没画，照心情放
    y=np.zeros((N,2))
    for j,a,g,x,lp in E: y+=one(t[0],t[1][j],a,g,x,hp=250,lp=lp,o_=.25,i_=.03)
    return space_verb(y,wet=.55,dry=.75,dec=5.5,dur=1.1,lp=2600)      # 开阔的湖面，带一点远
# 近鸟翼尖的羽毛声与大翅扇风分开，远景不叠高频
def detail(key,name,span,why,source,y):
    add(key,'动作',name,span,why,[(source,y)])
detail('feather','近翼擦过',[[1.8,7.3]],'领头、贴镜和前排的羽毛声','164475',
       hits(-41,sorted(lf+flaps('lake_pass_flaps')+[e for e in fl if e[1]>.68 and e[0]<6.3]),
            bits('164475',[1.02,1.3,1.67,1.86],.065,.14,350,4000,.76),2,4,.16))
# 清晨天鹅：3 声疏密有致、由近渐远；6.6 秒起随镜头抬空自然淡远，避免 7–9 秒还显得近
swan_dawn_fade=(1-.92*smooth((tt-6.6)/1.3))[:,None]
add('swan_dawn','叫声','清晨的天鹅',[[1.2,7.5]],'起跑前叫一声，飞起时中远景应一声，远去前轻轻落尾',[(t[0],calls(t,[(0,1.42,-35.5,.24,4800),(2,4.35,-36.5,.62,3000),(3,5.95,-39,.82,2100)])*swan_dawn_fade) for t in SW])
# ———— 雪田 ————
SNOW=[('262699',[2.45,3.15,3.6,6.3]),('420552',[.13,.74,1.43,2.,2.6,3.25]),('187381',[1.25,1.81,2.4,3.62])]
SPR=[('379207',[.65,2.15,3.1,4.85]),('168790',[.6,1.8,3.7,4.6]),('398881',[.15])]
dg=[(M[f'field_dig{k}_push']['start']+.13,1,.66,d) for k,d in zip(range(1,5),(-1,-2,1,-3))]; sp=[(M[f'field_dig{k}_spray']['start']+.12,1,.76,d) for k,d in zip(range(1,5),(-2,-1,0,-2))]
add('dig','动作','嘴拨雪',[[9.1,11.1]],'拨四下，第三下露出稻谷，轻巧好奇不生硬',[(t[0],hits(-37.5,dg,bits(t[0],t[1],.115,.19,hp=215,lp=5500,sp=1.14,cl=False),.7,6,.11)) for t in SNOW])
add('spray','动作','雪粒散开',[[9.25,11.3]],'甩开的雪粒落下来，细而轻',[(t[0],hits(-44.5,sp,bits(t[0],t[1],.08,.26,hp=1150,lp=7100,sp=1.1,cl=False),1,4,.17)) for t in SPR])
pk=[(M[f'field_peck{k}']['start'],1,.76,d) for k,d in((1,0),(2,1),(3,-1),(4,-2),(5,-7))]+[ev(k,2) for k in('field_bird0_peck1','field_bird1_peck1')]; pk=[e for e in pk if not 12.0<e[0]<12.74]
add('peck','动作','啄稻谷',[[10.5,14.4]],'嘴碰到稻谷的一下；停住的时候不出声',[(i,hits(-37,sorted(pk),bits(i,h,.021,.104,hp=460,lp=5000,sp=s,cl=False),1)) for i,h,s in(('339951',[.21,1.36,2.45],1.34),('99724',[.0+.03],1.2),('235278',[.03],.8))])
wk=[ev(k) for k in ids(r'field_bird\d_step\d') if M[k]['start']<14.6 and not 12<M[k]['start']<12.74]
add('snow_steps','动作','远处的鸟走两步',[[9.5,14.7]],'很轻，只当远近',[(t[0],hits(-35,wk,bits(t[0],t[1],.07,.14,hp=240,lp=4000))) for t in SNOW])
fz=[ev(f'field_flush1_flap{j}',-2*j) for j in range(1,4)]
fz=[(a,.32,.58+.1*j,d) for j,(a,n,x,d) in enumerate(fz)]
add('flush','动作','远处的鸟惊起',[[11.1,12.0]],'轻盈的远景惊飞，引出整群抬头停住的留白',[(i,hits(-28,fz,bits(i,h,.08,.2,hp=300,lp=3300,sp=s,cl=False),1.2)) for i,h,s in(('120107',[1.05,1.31,1.7],.86),('330963',[.75,1.05],1.15),('415019',[22.05,23.,23.35,23.65],1.05))])
# ———— 喂食：先空，再一只一只多起来，层次分明又热闹温暖 ————
add('swan_feed','叫声','喂食时的天鹅',[[17.5,22.0]],'大叔喊完湖上远远应一声，聚过来时再温和应一声，不抢中后段',[(t[0],dip(calls(t,[(1,17.83,-36.5,.25,2600),(0,20.9,-38,.82,3400)]))) for t in SW])
grow=(win(18.85,23.6,1.65,.55)*(1-.57*win(21.74,22.45,.28,.35)))[:,None]
def duck(i,cut,lp):
    x=clean(filt(src(i),260,lp),10)[int(cut[0]*R):int(cut[1]*R)]
    y=np.zeros((N,2)); put(y,pan(fade(x/loud(x),.18,.35),.36),M['feed_near_mallard']['start']+.37)
    return dip(y*grow*db(-30.5))
add('ducks','叫声','野鸭低声说话',[[18.8,24.2]],'聚拢后听见鸭群，留出孩子笑的空隙',[(i,duck(i,c,l)) for i,c,l in(('233103',(0,5.6),4000),('416893',(.2,6.5),3400),('416519',(8,14.2),3800))])
detail('bucket','提桶、谷粒轻响',[[16.6,23.5]],'桶身随着手臂晃动','387215',
       hits(-43,[ev(k,-4 if j%2 else 0) for j,k in enumerate(ids(r'feed_bucket_\d+'))],
            bits('387215',[2.75,3.85,4.4],.06,.12,350,2100,.58),2,16,.17))
detail('breath','喊之前吸气',[[16.45,16.85]],'大叔仰身准备喊','191898',
       one('191898',(5.9,6.29),M['feed_man_inhale']['start']+.22,-40,.67,hp=230,lp=3300,sp=.9,o_=.08,cl=False))

gr=[(M[f'feed_man_{k}_grab']['start']+.07,.73,.62,d) for k,d in((1,1),(2,0),(3,-1))]
RICE=[('398893',[.15,3.4,10.9,16.7]),('168790',[.24,2.21,4.6]),('235279',[.05,.35])]
# 大叔喊鸟：加极轻柔的湖畔户外空气混响，清晰自然不干瘪
def far_call(y):                                  # 人在栈桥上、镜头在水面：湖对岸两次很轻的回声，越远越闷，再加一点开阔的余音
    o=space_verb(y,wet=.34,dry=.86,dec=4.2,dur=1.2,lp=2200)
    for d,g,lp in((.23,-15,2200),(.47,-20,1400)): k=int(d*R); o[k:]+=filt(y,300,lp)[:-k]*db(g)
    return o
add('call','人声','大叔喊鸟过来',[[16.85,18.1]],'张嘴那一刻出声：「こーい」（来呀），带湖畔开阔空间感',[(i,far_call(one(i,c,M['feed_man_call']['start'],-31.3,.62,hp=210,lp=min(l,5200),i_=.03,o_=.25,peak=False,cl=k))) for i,c,l,k in(('koi-gen',(3.3,4.25),6500,False),('koi-gen',(2.6,3.1),6500,False),('557375',(1.3,2.25),5500,True))])
add('grab','动作','手伸进桶里抓谷子',[[17.9,22.1]],'三把，清楚干脆',[(t[0],hits(-34,gr,bits(t[0],t[1],.07,.25,hp=400,lp=5200,sp=.85,cl=False),1)) for t in RICE])
ts=[((M[f'feed_{k}_swing']['start']+M[f'feed_{k}_toss']['end'])/2,.8,x,d) for k,x,d in(('man_1',.62,0),('man_2',.62,-1),('kid',.42,-4),('man_3',.62,-1))]
add('toss','动作','扬手撒出去',[[18.9,22.8]],'袖子带起的风，对准手甩得最快',[(i,hits(-35,ts,bits(i,h,.09,.165,hp=200,lp=3800,sp=s,cl=False),1)) for i,h,s in(('120107',[1.2,1.6],.98),('280205',[4.05,7.35],1.1),('371717',[4.4],1))])
def scatter(g,base):                              # 谷粒落水：照画面的粒数、起止和最密的时刻，一粒一粒摆
    r=np.random.default_rng(21); E=[]
    for k in('man_1','man_2','kid','man_3'):
        e=M[f'feed_{k}_land']; p=M[f'feed_{k}_land_peak']['start']; n=max(6,e['n']//2)
        for a in r.triangular(e['start'],p,e['end']+.1,n): E.append((a,r.uniform(.5,.82),np.clip(e['x']+r.normal(0,.15),0,1),r.uniform(-8,0)))
    return dip(hits(base,sorted(E),g,2,9,.2))
DROP=[('387949',[3.9,9.9,13.1,7.]),('179340',[.86,1.15,2.81,7.41]),('166972',[.1])]
add('grains','动作','谷粒落到水面',[[20.2,24]],'四把谷子清脆洒在水面，和鸭声错开层次',[(t[0],scatter(bits(t[0],t[1],.008,.065,hp=460,lp=4600,sp=1.08,cl=False),-42)) for t in DROP])
bg=[(M['feed_big_grain_1']['start'],1,.29,0),(M['feed_big_grain_2']['start'],1,.27,1)]
add('big_grain','动作','镜头前那粒大谷子落水',[[20.2,20.6],[23.35,23.8]],'两粒，近景清楚叮咚落水',[(t[0],hits(-30,bg,bits(t[0],t[1][:1],.01,.28,hp=200,lp=7500),0)) for t in DROP])
# 拨水进场：突出近处绿头鸭和天鹅先到，后面疏朗点缀，不跟 20–23s 谷粒和笑声挤成一团
sl=[(M[k]['start']+.35,n,x,d) for k,n,x,d in(('feed_near_mallard',.9,.12,0),('feed_near_swan',.95,.9,0.5))]+[(a,.5,x,-2.5) for a,x in((19.6,.75),(20.75,.85),(22.0,.7))]
add('arrive','动作','鸟滑进来，拨水',[[18.4,22.5]],'近处绿头鸭和大白鸟先滑进来，后面疏朗补几下',[(i,hits(-32.5,sl,bits(i,h,.06,.4,hp=180,lp=5500),1.5)) for i,h in(('316584',[.1,.55]),('316586',[.25,.6]),('316597',[.3]))])
dp=[(M[k]['start']+.4,M[k]['near'],M[k]['x'],0) for k in ids(r'feed_peck_\d+_\d') if M[k]['start']<23.64]
add('dabble','动作','低头啄食',[[20.7,23.8]],'嘴到水面的轻点水声，留出呼吸感',[(i,dip(hits(-36,dp,bits(i,h,.02,.15,hp=380,lp=6000),2,13,.15))) for i,h in(('316597',[.3]),('166971',[.1]),('398039',[.2]))])
# 鸭翅选水鸟入塘前的实录
ff=[(M[k]['start']+j/5.5,M[k]['near'],M[k]['x'],-1.8*abs(j-1.5)) for k in ids(r'feed_flap_\d+') for j in range(5)]
add('duck_flaps','动作','野鸭扑腾翅膀',[[21.2,24.1]],'轻盈点缀几下扑水扇翅，不盖住谷粒与笑声',[(i,dip(hits(-35.5,sorted(ff),bits(i,h,.04,.12,hp=300,lp=5200,sp=s),1.5))) for i,h,s in(('179340',[6.25,6.42,6.56],1.12),('330963',[.75,1.05],1.15),('415019',[23.,23.35,23.65],1.1))])
# 孩子笑：单人小孩声线、绝不重复循环！19.36s 清甜轻轻笑（427718），21.84s 自己撒谷后开心轻笑（367493）
kid_best=space_verb(one('427718',(.08,.82),19.36,-30,.42,hp=220,lp=5200,i_=.02,o_=.12,peak=False)+one('367493',(1.08,1.62),21.84,-28.2,.42,hp=220,lp=5400,i_=.02,o_=.14,peak=False),wet=.2,dry=.9,dec=5.8,dur=.75,lp=2600)
add('kid','人声','孩子笑',[[19.4,20.4],[21.8,22.7]],'第一把撒出去轻轻笑一声，自己撒谷后开心笑一声，单人清甜不重复',[( '367493', kid_best),('427718',one('427718',(.08,.82),19.55,-32,.42,hp=220,lp=5200,peak=False)+one('427718',(.08,.82),21.9,-31,.42,hp=220,lp=5000,sp=.95,peak=False)),('430815',one('430815',(.22,1.05),21.85,-32,.42,hp=220,lp=5000,peak=False))])
e=M['feed_swan_sift']
detail('sift','近处白鸟埋头找食',[[e['start'],e['end']]],'左侧细碎的水声在入水时消失','431627',
       dip(one('431627',(6.5,10.58),e['start'],-39,e['x'],hp=250,lp=4300,i_=.3,o_=.45,peak=False,cl=False)))
# ———— 月冈 ————
# 瓷杯碰一下：清脆晶莹点睛，保留完整瓷器瞬态
add('clink','动作','两只瓷杯碰一下',[[26.5,27.9]],'对准 26.58 秒；全片最清楚清脆的一声',[(i,one(i,c,M['tsukioka_clink']['start'],-27,.62,hp=350,lp=l,sp=.89,cl=False,o_=.5,i_=.002)) for i,c,l in(('406719',(.65,1.95),8800),('389432',(.36,.98),7500),('406716',(.66,1.6),9000))])
# 街上空远远一声：推远压暗，高空飘来，引出三人缓缓抬头
add('swan_far','叫声','街上空远远一声',[[28,28.8]],'先听见高空远远一声，三个人才放低杯子抬头；仰头停住时留白',[(t[0],space_verb(one(t[0],t[1][1],M['tsukioka_birds']['start']+.1,-36.8,.15,hp=280,lp=1950,o_=.25,i_=.03),wet=.45,dry=.72,dec=4.8,dur=1.25,lp=2000)) for t in SW])
# 杯子轻响的短反射、街上小幅摆动的布和纸
detail('cup_body','杯沿轻碰余响',[[26.56,26.9]],'瓷杯实录里较低的一下','406722',
       space_verb(one('406722',(2.95,3.75),M['tsukioka_clink']['start']+.013,-37,.63,hp=340,lp=6500,sp=1.18,cl=False),wet=.23,dry=.8,dur=.52,lp=4200))
def rustle(key,i,cut):
    e=M[key]; v=.3+.7*np.abs(np.sin((tt-e['start'])*np.pi*2*e['hz']))
    return pan(bed(i,cut,290,3700),e['x'])*((win(e['start'],e['end']-.4,.6,.45)*v)*db(-52.5))[:,None]
detail('street_air','暖帘与纸灯笼',[[25.6,31]],'街两侧轻轻晃动','280205',rustle('tsukioka_noren','280205',(1,8))+rustle('tsukioka_lanterns','368453',(1,4)))
detail('flake','雪落入汤',[[26.45,30.9]],'三片特写，只用极轻的水点','386437',hits(-36,[ev('tsukioka_flake_touch'+str(j),-3 if j==0 else 0) for j in range(3)],bits('386437',[.25,3.1,6.05],.018,.13,500,6200,.89)))
def feet(i,cut,lp,k):                              # 三双脚在水里慢慢晃：水声跟着一下一下起伏，不是一直响
    y=bed(i,cut,160,lp); v=(.28+.72*np.abs(np.sin(2*np.pi*M['tsukioka_feet_g1']['hz']*(tt-25.6)+k))**1.4)*win(25.6,30.9,.5,.6)*(1-.78*win(28.75,29.45,.2,.3)); return pan(y,.7)*v[:,None]*db(-45)
# 脚晃水：换掉带塑料桶怪声的 388014，用极其干净温柔的 431627（Water, Gentle Movement）
add('feet','动作','脚在泉水里慢慢晃',[[25.6,30.9]],'温柔清澈的足汤荡水声；仰头停住时收小',[(i,feet(i,c,l,.2*j)) for j,(i,c,l) in enumerate((('431627',(3.5,18.6),3200),('411843',(6.5,12.2),2800),('212146',(1,26),3000)))])
wt=[(M[f'tsukioka_step_{w}{k}']['start'],.3,M[f'tsukioka_step_{w}{k}']['x'],0) for w in'ab' for k in range(3)]; wt=sorted(e for e in wt if not 28.8<e[0]<29.4)
add('street','动作','打伞的人踩过湿雪',[[25.7,30.3]],'街上两个行人，远而轻',[(t[0],hits(-32,wt,bits(t[0],t[1],.07,.15,hp=180,lp=3400),1)) for t in SNOW])
sipE=[(M['tsukioka_drink_g1']['start']+.10,.74),(M['tsukioka_drink_g2']['start']+.18,.84)]
# 抿酒：换掉冒泡的 383742，改用干净轻柔的 336541（Taking a sip 2）两段小口抿声，收轻优雅
add('sip','人声','抿一小口酒',[[29.7,30.3]],'端着小瓷杯轻轻抿一小口温清酒，干净无冒泡声',[(i,sum(one(i,c,a,-36-2.5*j,x,hp=340,lp=5200,i_=.03,o_=.12,peak=True) for j,((a,x),c) in enumerate(zip(sipE,cs)))) for i,cs in(('336541',((1.07,1.58),(2.65,3.07))),('320139',((.35,.95),(.35,.95))),('422263',((2.45,2.95),(2.45,2.95))))])
# 笑声错开，女孩在前，男声在后
add('smile','人声','喝完轻轻笑',[[30.2,31.4]],'松弛温柔的男声轻笑，到镜头抬走',[(i,space_verb(one(i,c,M['tsukioka_laugh_g1']['start']+.13,-35,.72,hp=170,lp=4000,o_=.35,i_=.03,peak=False),wet=.18,dry=.88,dec=6.0,dur=.65,lp=2300)) for i,c in(('191898',(4.56,5.29)),('119459',(.3,1.4)),('389640',(4.4,5.4)))])
add('smile_f','人声','另外两位女客人也笑',[[30.1,31.3]],'三位里两位是女的；温暖轻柔，比男声早一点起',[(i,space_verb(one(i,c,M['tsukioka_laugh_g0']['start'],-35,.46,hp=200,lp=4500,o_=.32,i_=.03,peak=False),wet=.18,dry=.88,dec=6.0,dur=.65,lp=2500)) for i,c in (('402395', (0.13, 1.12)), ('344001', (0.05, 1.00)), ('238638', (0.18, 1.21)))])
# ———— 天黑：一只一只落水，越来越静 ————
# 触水和滑行分开，最后一只用连续入水声
LAND=[('179340',[.81,1.06,2.46,2.73,7.12]),('316584',[.1,.5]),('391969',[2.2,3.8])]
td=[(M['lake_near5_touch']['start'],.48,.72,-4)]+[ev(f'lake_near{k}_touch',d) for k,d in((6,0),(1,-1),(2,-1.5),(3,-2.5),(4,-3.5))]+each('lake_far_touch',-1); 
add('land','动作','白鸟落水',[[32.6,35]],'每只轻柔触水滑落，越往后越静',[(t[0],hits(-34,sorted(td),bits(t[0],t[1],.07,.46,hp=180,lp=4200,cl=False),1.5)) for t in LAND])
add('last_land','动作','最后一只落水、滑行',[[35.4,37]],'全片最后一个动作，滑行慢慢停在暗夜湖面',[(t[0],one(t[0],(6.91,8.48) if t[0]=='179340' else (.04,.9),M['lake_last_touch']['start']-.07,-38.5,.16,hp=200,lp=4100,i_=.055,o_=.62,peak=False,cl=False)) for t in LAND])
hf=[e for k in ids(r'lake_near\d_homeflaps') for e in flaps(k)]+[(33.0,.4,.3,-2),(33.7,.35,.2,-3),(34.3,.4,.1,-3)]
add('fold','动作','收翅',[[33.4,36.9]],'最后落水那只轻柔收翅，收回到静',[(i,hits(-43,[(M[f'lake_near{k}_fold']['start']+.25,.42,M[f'lake_near{k}_fold']['x'],-3) for k in(5,6,1,2,3,4)]+[(M['lake_last_fold']['start']+.25,.85,.22,-1)],bits(i,h,.15,.3,hp=500,lp=3500,cl=False),1)) for i,h in(('120107',[3.61,3.7]),('371717',[4.4,9.1]),('14186',[1.8]))])
detail('glide','落水后划开的水纹',[[32.6,36.9]],'触水后留一段滑行的水尾','316574',
       hits(-37,[ev(k,-2 if 'last' not in k else 0) for k in ids(r'lake_(near\d|last)_slide')],
            bits('316574',[.75,1.08,1.35],.1,.88,180,3300),2,13,.1))
detail('home','归鸟减速扇翅',[[32.6,34.6]],'归鸟在落水前扇翅','14186',hits(-32,hf,W(WING[0])))
# ———— 转场：四段都有自己的声音，大小跟着镜头快慢，自然不出戏 ————
E=lambda k:k*k*(3-2*k)
def sweep(c): k=np.clip((tt-c+1.1)/2.2,0,1); v=np.where(k<.5,6*(k*2)*(1-k*2),6*np.clip(k*2-1,0,1)*(1-np.clip(k*2-1,0,1))); return np.clip(v/1.5,0,1)      # 抬头落下、入水出水：各有一次最快，正中间慢下来
def cam(i,cut,v,g,bright=1,far=None):      # far：压暗，推远
    v=np.clip(v,0,1); y=bed(i,cut,140); lo,hi=filt(y,None,700),filt(y,700,6500); y=lo*v[:,None]**1.2+hi*v[:,None]**2*bright; y=filt(y,None,far) if far else y; return y/loud(y)*db(g)
def skein(c,g):
    E_=[(c-.85+k*.35,.32,.08+.21*k,-1.4*abs(k-2)) for k in range(5)]
    return hits(g,E_,W(WING[0],1.23),1.2,int(c),.13)
def homeward(c):                                  # 天黑抬头：最近那只从头顶过去，一下比一下远、轻、闷；只留羽毛擦空气，不要低频
    E_=[(c-.62+k*.33,.7-.11*k,.25+.11*k,-1.6*k) for k in range(5)]
    return space_verb(filt(hits(-35,E_,bits('164475',WING[1][1],.05,.24,480,4200,sp=.85),1,7),420,3600),wet=.3,dry=.85,dec=5,dur=1,lp=2400)
for j,g in ((0,-31),(3,-34)):
    c=X[j]['middle']
    add('t_sky'+str(1+j//3),'转场','镜头抬向天空，一队白鸟飞过',[[c-1.1,c+1.1]],'风声托着鸟群，翼声从左到右',[(i,cam(i,q,(.36*sweep(c)+.64*win(c-1.1,c+.29,.79,.81)),g-10,.68,2400)+skein(c,g-2)+(homeward(c) if c>20 else 0)) for i,q in (('411846',(1.7,4.2)),('379472',None),('393003',(.6,5.4)))])
c=X[1]['middle']; tv=np.sin(np.clip((tt-X[1]['start'])/2.2,0,1)*np.pi)**2
add('t_trees','转场','雪杉扫过',[[c-1.1,c+1.1]],'杉枝由右向左擦过',[(i,cam(i,q,tv,-40,.76,4000)*np.stack([.65+.65*smooth((tt-c+.6)/1.2),1.3-.65*smooth((tt-c+.6)/1.2)],1)) for i,q in(('368453',(1.8,4.)),('178615',None),('347557',None))])

def plunge(i,h,g,gi,gc): y=one(i,h,23.95,g,.5,hp=70,lp=2400,o_=.6,i_=.12); b=bed(gi,gc,60,620)*(win(23.76,24.89,.35,.4)[:,None]); return y+b*db(-41)+one('386437',(3.05,3.5),25.12,-35,.4,hp=300,lp=6500)
add('t_water','转场','镜头沉到水下，再从泉水里抬起来',[[23.5,25.5]],'入水最快在 23.95 秒；水下变闷；出水有几滴清澈水珠',[(i,plunge(i,h,-30.5,gi,gc)) for i,h,gi,gc in(('322391',(.2,1.6),'190916',(5,17)),('316574',(.1,1.6),'335755',(2,10)),('391969',(.3,1.6),'411761',(6.3,12)))])
# ———— 配乐 ————
def lufs(x): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
ride=lambda a,b,d,i=.6,o=.8:d*win(a,b,i,o)
# 平滑自然的配乐呼吸：抬头、大叔喊鸟、月冈段（碰杯/仰头/抿酒轻笑）让开，结尾回静
g=ride(3.,8.,1.15,2.8,2.3)+ride(13.8,16,-3,.85,.55)+ride(18.3,23.5,-3.0,1.2,.6)+ride(11.75,12.75,-5,.3,.6)+ride(16.7,17.85,-2.5,.25,.5)+ride(24.6,31.2,-3.3,.8,1.0)+ride(26.3,27.0,-2.5,.2,.6)+ride(28.5,29.4,-3.5,.3,.7)+ride(29.6,31.0,-1.5,.25,.6)+ride(32.9,38.0,-5.0,3.3,0)
MU=[]
for n in PICK['music']:
    x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(here/'music'/f'{n}.mp3'),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)[:N]
    x=np.pad(x,((0,N-len(x)),(0,0))); x=fade(x*db(-38.35-lufs(x)),.02,.8); mu=win(23.91,24.65,.25,.5)[:,None]*.88; x=x*(1-mu)+filt(x,None,700)*mu; MU.append((n,x*db(g)[:,None]))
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
