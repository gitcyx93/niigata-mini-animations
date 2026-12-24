#!/usr/bin/env python3
# 片子改了以后，哪几镜的声音要重看。python3 changed.py <旧提交> <新提交>（在片子的仓库里跑）
import json,re,subprocess,sys
from pathlib import Path
a,b=sys.argv[1:3]; C=json.load(open(Path(__file__).parent/'cues.json')); F=C['film']; git=lambda *x:subprocess.run(['git',*x],capture_output=True,text=True,check=True).stdout
NAME=['苗场早','古町','斋藤家','今代司','万代','居酒屋','苗场夜']
def cut(r): s=git('show',f'{r}:{F}/src/plan.js'); T=re.search(r'const T = ([\d.]+)',s)[1]; return [float(T if v.strip()=='T' else v) for v in re.search(r'const CUT\s*=\s*\[([^\]]+)\]',s)[1].split(',')]
files=[f[len(F)+5:] for f in git('diff','--name-only',a,b,'--',F+'/src').split()]; hit={int(m[1]) for f in files if (m:=re.match(r'scenes/(\d)-',f))}
if 0 in hit: hit.add(6)                                              # 早晚两镜共用一份布景
A,B=cut(a),cut(b); longer=[i for i in range(len(A)-1) if abs((A[i+1]-A[i])-(B[i+1]-B[i]))>1e-6] if len(A)==len(B) else list(range(len(B)-1))
print('改过的文件：','、'.join(files) or '没有')
for i in sorted(hit|set(longer)):
    n=[x['name'] for x in C['beds']+C['hits'] if x['scene']==i]+[k for k,s in(('雪地脚步',C['steps']['am']),('雪地脚步',C['steps']['pm']),('三味线',C['pluck'])) if s['scene']==i]
    print(f"第 {i} 镜 {NAME[i]}："+(f'长短变了 {A[i+1]-A[i]:g} → {B[i+1]-B[i]:g} 秒；' if i in longer else '')+'要重新对 '+'、'.join(n))
if len(B)==len(A) and longer: print('后面几镜的声音会自动跟着挪；配乐要重新剪长短')
if any(f in('people.js','world.js','core.js') for f in files): print('动了各镜共用的零件：每一镜都要看一眼')
if not hit and not longer: print('没有哪一镜要重配')
