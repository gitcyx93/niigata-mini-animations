#!/usr/bin/env python3
# 把 build.py 的结果打成一个能直接打开的试听页。python3 page.py <build 的输出目录> <片子的提交号> <输出.html>
import base64,json,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
d,film,out=Path(sys.argv[1]),sys.argv[2],sys.argv[3]; here=Path(__file__).parent; rv=json.load(open(d/'review.json')); b=lambda x:base64.b64encode(x).decode()
def ff(*a): return subprocess.run(['ffmpeg','-nostdin','-v','error',*a],capture_output=True,check=True).stdout
mp3=['-c:a','libmp3lame','-b:a','128k','-f','mp3','-']; mu=next(t for t in rv['tracks'] if t['id']=='music'); T=rv['duration']
def clip(f,a,z): return b(ff('-ss',f'{a:.3f}','-t',f'{z-a:.3f}','-i',str(d/f),'-af','pan=mono|c0=0.5*c0+0.5*c1','-c:a','libmp3lame','-b:a','96k','-f','mp3','-'))
def place(t):                                     # 每一处只带自己那一小段，候选各一份
    a,z=t['events'][0]['at'],t['events'][-1]['end']; s=max(0,a-.1); e=min(T,z+.5); L=[t,*t.get('alternatives',[])]
    return dict(id=t['id'],name=t['name'].split('｜')[0].split('（生成')[0],kind='env' if t['group']=='环境' else 'act',at=a,end=z,start=s,scene=max(i for i,c in enumerate(rv['scenes']) if c[1]<=(max(a,(a+z)/2) if t['group']=='环境' else a)+.6),takes=[dict(id=x['sources'][0]['id'],title=x['sources'][0]['title'],audio=clip(x['file'],s,e)) for x in L])
with ThreadPoolExecutor(8) as ex: places=sorted(ex.map(place,[t for t in rv['tracks'] if t['id']!='music']),key=lambda p:(p['scene'],p['at']))
with tempfile.TemporaryDirectory() as t:
    f=Path(t)/'v.mp4'; ff('-i',str(d/rv['video']),'-an','-vf','scale=720:-2','-c:v','libx264','-preset','slow','-crf','25','-g','15','-pix_fmt','yuv420p','-movflags','+faststart',str(f)); video=f.read_bytes()
data=dict(title='新潟市一日漫游',film=film,duration=rv['duration'],marks=[[p['name'],p['at'],p['end']] for p in places if p['kind']=='act'],scenes=rv['scenes'],video=b(video),places=places,music=[dict(id=m['sources'][0]['id'],name=m['sources'][0]['title'],audio=b(ff('-i',str(d/m['file']),*mp3))) for m in[mu,*mu['alternatives']]])
s=(here/'page.html').read_text().replace('__TITLE__',data['title']).replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('<','\\u003c')); Path(out).write_text(s); print(f'{out} {len(s.encode())/1048576:.1f} MB，画面 {len(video)/1048576:.1f} MB')
