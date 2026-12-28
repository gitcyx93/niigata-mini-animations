#!/usr/bin/env python3
"""把 src/trip.js 里字幕用到的字，从寒蝉高黑体取成轮廓，写回 src/type.js 的 const GAO。改了 trip.js 的字就跑一次，再跑 build.sh。
用法：python3 tools/gao.py 'Chill G Sans.otf'      字体在 npm 包 @fontpkg/chill-g-sans 1.0.0 里（SIL OFL），不放进仓库"""
import re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
src = Path(__file__).parent / '../src'; trip = re.sub(r'//.*', '', (src / 'trip.js').read_text(encoding='utf-8'))
chars = sorted(set(''.join(re.findall(r"'(.*?)'", trip))) - {' ', '　'})
f = TTFont(sys.argv[1]); cm, gs = f.getBestCmap(), f.getGlyphSet(); lost = [c for c in chars if ord(c) not in cm]
if lost: sys.exit('寒蝉高黑体没有：' + ' '.join(lost))
out = ["' ': [300, '']", "'　': [700, '']"]
for c in chars:
    p = SVGPathPen(gs, ntos=lambda v: str(round(v))); q = gs[cm[ord(c)]]; q.draw(TransformPen(p, (1, 0, 0, -1, 0, 0))); out.append(f"'{c}': [{q.width}, '{p.getCommands()}']")
t = src / 'type.js'; s, n = re.subn(r'const GAO = \{.*?\};', lambda _: 'const GAO = {' + ', '.join(out) + '};', t.read_text(encoding='utf-8'), count=1)
if n != 1: sys.exit('type.js 里没找到 const GAO')
t.write_text(s, encoding='utf-8'); print(len(chars), '个字')
