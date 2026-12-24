#!/usr/bin/env python3
"""把片名和地名要用的字，从可变字体里取成轮廓路径，写成一段 js。只取这几个字，不把字体放进仓库。
用法：python3 glyphs.py 名字 字体.ttf 大字字重 小字字重 地名字重 > 输出.js
不是可变字体时，字重写 -，三处可以用逗号分开给三个文件"""
import re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.subset import Subsetter, Options
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
name, src, *wts = sys.argv[1:]
trip = (Path(__file__).parent / '../src/trip.js').read_text()
title = re.search(r"TITLE_TEXT = \[(.*?)\]", trip).group(1); names = ''.join(re.findall(r"name: '(.*?)'", trip))
sets = {'big': title, 'small': title, 'name': names}
print(f"GLYPHS.{name} = {{")
srcs = (src.split(',') * 3)[:3]
for (k, s), w, src in zip(sets.items(), wts, srcs):
    f = TTFont(src); sub = Subsetter(Options(notdef_outline=False)); sub.populate(text=''.join(set(s) - set("', "))); sub.subset(f)
    f = instantiateVariableFont(f, {'wght': float(w)}) if 'fvar' in f else f; gs, cm = f.getGlyphSet(), f.getBestCmap(); out = []
    for c in sorted(set(s) - set("', ")):
        p = SVGPathPen(gs, ntos=lambda v: str(round(v))); gs[cm[ord(c)]].draw(TransformPen(p, (1, 0, 0, -1, 0, 0))); out.append(f"'{c}': [{gs[cm[ord(c)]].width}, '{p.getCommands()}']")
    print(f"  {k}: {{{', '.join(out)}}},")
print("};")
