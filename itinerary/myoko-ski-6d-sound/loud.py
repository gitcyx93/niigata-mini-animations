#!/usr/bin/env python3
# 出一版更响的总混，给手机和短视频平台用。python3 loud.py <总混.wav> <输出.wav> [目标 LUFS，默认 -15]
# 先整体抬高，再把冒头的瞬间压住（提前 4 毫秒开始压，60 毫秒放开）。
import re,subprocess,sys,wave
import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import resample_poly
R=48000; CEIL=-1.7; db=lambda v:10**(v/20); to=float(sys.argv[3]) if len(sys.argv)>3 else -15
def ebu(p): e=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; return [float(re.findall(r,e)[-1]) for r in(r'I:\s+(-?[\d.]+) LUFS',r'Peak:\s+(-?[\d.]+) dBFS')]
with wave.open(sys.argv[1]) as w: x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768
y=x*db(to-ebu(sys.argv[1])[0]); pk=np.abs(resample_poly(y,4,1,axis=0)).max(1).reshape(-1,4).max(1); g=np.minimum(1,db(CEIL)/np.maximum(pk,1e-9)); L=int(.004*R); g=minimum_filter1d(g,2*L+1); a=np.exp(-1/(.06*R)); o=np.empty_like(g); s=1.
for i,v in enumerate(g): s=min(v,1-(1-s)*a); o[i]=s
k=np.hanning(2*L+1); k/=k.sum(); o=np.convolve(np.pad(o,L,'edge'),k,'valid'); y*=o[:,None]; assert np.abs(y).max()<1
with wave.open(sys.argv[2],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes(np.round(y*32767).astype('<i2').tobytes())
print('响度 %s LUFS，真峰值 %s dBFS'%tuple(ebu(sys.argv[2])),'，压住超过 3 dB 的时间 %.1f%%，最多 %.1f dB'%((o<db(-3)).mean()*100,-20*np.log10(o.min())))
