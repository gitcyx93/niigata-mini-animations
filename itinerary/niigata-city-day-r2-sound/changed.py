#!/usr/bin/env python3
# 片子改了以后，哪几镜的声音要重看。python3 changed.py <旧提交> <新提交>（在片子的仓库里跑）
import json,re,subprocess,sys
from pathlib import Path
a,b=sys.argv[1:3]; C=json.load(open(Path(__file__).parent/'cues.json')); F=C['film']; TOP=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True,check=True).stdout.strip(); git=lambda *x:subprocess.run(['git','-C',TOP,*x],capture_output=True,text=True,check=True).stdout
NAME=['苗场早','古町','斋藤家','今代司','万代','居酒屋','苗场夜']
def times(r):                                     # 每镜多长、每段路多长；旧版写死在 CUT 里，新版由 DUR 和 links/ 的 LEN 算
    s=git('show',f'{r}:{F}/src/plan.js'); m=re.search(r'const DUR\s*=\s*\[([^\]]+)\]',s)
    if not m: T=re.search(r'const T = ([\d.]+)',s)[1]; c=[float(T if v.strip()=='T' else v) for v in re.search(r'const CUT\s*=\s*\[([^\]]+)\]',s)[1].split(',')]; return [round(y-x,3) for x,y in zip(c,c[1:])],[0.]*(len(c)-1)
    D=[float(v) for v in m[1].split(',')]; G=[0.]*len(D)
    for f in git('ls-tree','--name-only',r,F+'/src/links/').split():
        t=git('show',f'{r}:{f}'); q=re.search(r'\bTRIM = ([\d.]+)',t); G[int(re.search(r'\blink\((\d+),',t)[1])]=round(float(re.search(r'\bLEN = ([\d.]+)',t)[1])-(float(q[1]) if q else 0),3)      # 路比前一镜早搭上的那点扣掉
    return D,G
files=[f[len(F)+5:] for f in git('diff','--name-only',a,b,'--',F+'/src').split()]; hit={int(m[1]) for f in files if (m:=re.match(r'scenes/(\d)-',f))}
if 0 in hit: hit.add(6)                                              # 早晚两镜共用一份布景
(A,GA),(B,GB)=times(a),times(b); road={int(m[1]) for f in files if (m:=re.match(r'links/(\d)-',f))}
every=[(k,x) for g in('beds','hits') for x in C[g] for k in {x.get('on') or x['at']}]+[(x['base']+'+0',x) for x in C['steps']]+[(f"l{x['link']}+0",x) for x in C['engine']]+[(C['pluck']['on'],dict(name='三味线'))]
at=lambda p:'、'.join(x['name'] for k,x in every if k.startswith(p)) or '没有'
print('改过的文件：','、'.join(files) or '没有'); n=0
for i in range(len(B)):
    d=i>=len(A) or A[i]!=B[i]; g=i>=len(GA) or GA[i]!=GB[i]
    if i in hit or d: n+=1; print(f"第 {i} 镜 {NAME[i]}："+(f'长短变了 {A[i] if i<len(A) else 0:g} → {B[i]:g} 秒；' if d else '')+'要重新对 '+at(f's{i}'))
    if i in road or g: n+=1; print(f"  {NAME[i]}→下一镜的路："+(f'长短变了 {GA[i] if i<len(GA) else 0:g} → {GB[i]:g} 秒；' if g else '')+'要重新对 '+at(f'l{i}'))
if A!=B or GA!=GB: print(f'全片 {sum(A)+sum(GA):g} → {sum(B)+sum(GB):g} 秒：后面的声音会自动跟着挪；配乐要重新剪长短')
if any(f in('people.js','world.js','core.js','bus.js') for f in files): print('动了各镜共用的零件：每一镜都要看一眼')
if not n: print('没有哪一镜要重配')
