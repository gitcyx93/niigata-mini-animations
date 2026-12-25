#!/usr/bin/env python3
"""把 src/type.js 里用寒蝉高黑体写的字取成轮廓，写回 type.js 的 GLYPHS-START 那一行。只取用到的字，不把字体放进仓库。
字体：npm 包 @fontpkg/chill-g-sans 1.0.0，SIL Open Font License 1.1，只有一个字重（500）。
用法：python3 tools/type-glyphs.py "Chill G Sans.otf"。除了金色词（hot）和数字，说明文字全用它；改了 CARDS 里的字要重跑
每个字存：[占宽, 轮廓, 笔画左边, 笔画右边]"""
import re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
js = Path(__file__).parent / '../src/type.js'; code = js.read_text()
need = sorted(set(''.join(re.findall(r"\['([^']*)', '(?:place|say|note)'", code))) - set(' 0123456789,.'))
f = TTFont(sys.argv[1]); gs, cm = f.getGlyphSet(), f.getBestCmap(); out = []
for c in need:
    b = BoundsPen(gs); gs[cm[ord(c)]].draw(b); p = SVGPathPen(gs, ntos=lambda v: str(round(v))); gs[cm[ord(c)]].draw(TransformPen(p, (1, 0, 0, -1, 0, 0))); out.append(f"'{c}': [{gs[cm[ord(c)]].width}, '{p.getCommands()}', {round(b.bounds[0])}, {round(b.bounds[2])}]")
code, n = re.subn(r"(/\*GLYPHS-START\*/).*?(/\*GLYPHS-END\*/)", lambda m: m[1] + '{' + ', '.join(out) + '}' + m[2], code, flags=re.S); assert n == 1
js.write_text(code); print(len(need), '个字', len(', '.join(out)) // 1024, 'KB')
