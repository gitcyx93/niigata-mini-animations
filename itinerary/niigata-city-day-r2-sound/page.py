#!/usr/bin/env python3
# 把 build.py 的结果打成一个能直接打开的试听页。python3 page.py <build 的输出目录> <片子的提交号> <输出.html>
import base64,json,subprocess,sys,tempfile
from pathlib import Path
d,film,out=Path(sys.argv[1]),sys.argv[2],sys.argv[3]; here=Path(__file__).parent; rv=json.load(open(d/'review.json')); b=lambda x:base64.b64encode(x).decode()
def ff(*a): return subprocess.run(['ffmpeg','-nostdin','-v','error',*a],capture_output=True,check=True).stdout
mp3=['-c:a','libmp3lame','-b:a','128k','-f','mp3','-']; fx=[t for t in rv['tracks'] if t['id']!='music']; mu=next(t for t in rv['tracks'] if t['id']=='music'); ins=[v for t in fx for v in('-i',str(d/t['file']))]
with tempfile.TemporaryDirectory() as t:
    f=Path(t)/'v.mp4'; ff('-i',str(d/rv['video']),'-an','-vf','scale=720:-2','-c:v','libx264','-preset','slow','-crf','25','-g','15','-pix_fmt','yuv420p','-movflags','+faststart',str(f)); video=f.read_bytes()
data=dict(title='新潟市一日漫游',film=film,duration=rv['duration'],marks=rv['marks'],scenes=rv['scenes'],video=b(video),fx=b(ff(*ins,'-filter_complex',f'amix=inputs={len(fx)}:normalize=0',*mp3)),music=[dict(id=m['sources'][0]['id'],name=m['sources'][0]['title'],audio=b(ff('-i',str(d/m['file']),*mp3))) for m in[mu,*mu['alternatives']]])
s=(here/'page.html').read_text().replace('__TITLE__',data['title']).replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('<','\\u003c')); Path(out).write_text(s); print(f'{out} {len(s.encode())/1048576:.1f} MB，画面 {len(video)/1048576:.1f} MB')
