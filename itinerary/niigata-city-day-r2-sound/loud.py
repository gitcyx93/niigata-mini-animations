#!/usr/bin/env python3
# 出一版更响的总混，给手机和短视频平台用。python3 loud.py <build.py 的输出目录> <输出.wav> [抬多少 dB]
# 先整体抬高，再把冒头的瞬间压住（提前 4 毫秒开始压，60 毫秒放开）。会冒头的只有碰杯和放杯，
# 所以先把它们收一点，碰杯那半秒让音乐和人声退开，杯声才不会被压没。
import json,re,subprocess,sys,wave
from pathlib import Path
import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import resample_poly
d,out=Path(sys.argv[1]),sys.argv[2]; up=float(sys.argv[3]) if len(sys.argv)>3 else 9.8; R=48000; CEIL=-1.7; db=lambda v:10**(v/20)
def read(p):
    with wave.open(str(p)) as w: return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768
rv=json.load(open(d/'review.json')); T={t['id']:t for t in rv['tracks']}; x=read(d/'mix.wav').copy(); tt=np.arange(len(x))/R
def turn(id,g): global x; x+=read(d/T[id]['file'])*((db(g)-1)[:,None] if np.ndim(g) else db(g)-1)
for id,g in(('clink',-1.5),('clink2',-1.5),('cup_down',-3),('go_cellar',-2.5)): turn(id,g)
c=T['clink']['events'][0]['at']; dip=np.interp(tt,[c-.12,c,c+.4,c+.9],[0,-5,-5,0])
for id in('music','people','pot'): turn(id,dip)
y=x*db(up); pk=np.abs(resample_poly(y,4,1,axis=0)).max(1).reshape(-1,4).max(1); g=np.minimum(1,db(CEIL)/np.maximum(pk,1e-9)); L=int(.004*R); g=minimum_filter1d(g,2*L+1); a=np.exp(-1/(.06*R)); o=np.empty_like(g); s=1.
for i,v in enumerate(g): s=min(v,1-(1-s)*a); o[i]=s
k=np.hanning(2*L+1); k/=k.sum(); o=np.convolve(np.pad(o,L,'edge'),k,'valid'); y*=o[:,None]; assert np.abs(y).max()<1
with wave.open(out,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes(np.round(y*32767).astype('<i2').tobytes())
e=subprocess.run(['ffmpeg','-hide_banner','-i',out,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; f=lambda r:re.findall(r,e)[-1]
print('响度 %s LUFS，真峰值 %s dBFS，压住超过 3 dB 的时间 %.1f%%，最多 %.1f dB'%(f(r'I:\s+(-?[\d.]+) LUFS'),f(r'Peak:\s+(-?[\d.]+) dBFS'),(o<db(-3)).mean()*100,-20*np.log10(o.min())))
