#!/usr/bin/env python3
"""查画面用字有没有不在内嵌字体里的；有就从思源黑体原字体里只取缺的那几个，写进那部片子的 src/font-extra.js。
网页字体包（viz/tools/embed-font.py 用的那份）不收少数日文汉字，比如「燗」，缺了就会变成看的人电脑上的替代字体。

查：python3 itinerary/tools/font-gaps.py 正式版.html          build.sh 出正式版时自己跑，缺字就报错
补：python3 itinerary/tools/font-gaps.py 正式版.html 字体.ttf   字体用 NotoSansCJKsc-VF.ttf（思源黑体简体，可变字重），在 github.com/notofonts/noto-cjk 的 Sans/Variable/TTF。补完再跑 build.sh"""
import base64, importlib.util, io, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
HERE = Path(__file__).resolve().parent; EXTRA = Path(sys.argv[1]).resolve().parent / 'src/font-extra.js'
spec = importlib.util.spec_from_file_location('embed', HERE / '../../viz/tools/embed-font.py'); embed = importlib.util.module_from_spec(spec); spec.loader.exec_module(embed)
html = Path(sys.argv[1]).read_text(encoding='utf-8'); extra = EXTRA.read_text(encoding='utf-8') if EXTRA.exists() else ''
cover = lambda s: {c for b in re.findall(r"'([A-Za-z0-9+/=]{200,})'\]", s) for c in TTFont(io.BytesIO(base64.b64decode(b))).getBestCmap()}
used = {c for c in embed.used_chars(html) if chr(c).isprintable()}
if len(sys.argv) < 3:
    gaps = sorted(used - cover(html)); print('内嵌字体不缺字' if not gaps else '内嵌字体缺字：' + ' '.join(f'{chr(c)}(U+{c:04X})' for c in gaps) + '。补法见 itinerary/tools/font-gaps.py 开头'); sys.exit(1 if gaps else 0)
need = sorted(used - cover(html.replace(extra, '') if extra else html))
if not need: sys.exit('不缺字，不用补')
font = TTFont(sys.argv[2]); lost = [chr(c) for c in need if c not in font.getBestCmap()]
if lost: sys.exit('这份字体里也没有：' + ' '.join(lost))
o = subset.Options(); o.flavor = 'woff2'; o.name_IDs = ['*']; o.layout_features = []; s = subset.Subsetter(o); s.populate(unicodes=need); s.subset(font)
buf = io.BytesIO(); font.flavor = 'woff2'; font.save(buf); data = base64.b64encode(buf.getvalue()).decode()
EXTRA.write_text(f"// 网页字体包里没有的字：{''.join(map(chr, need))}。取自思源黑体，由 tools/font-gaps.py 生成，不手改\nFONT_DATA.push(['Source Han Sans SC', '100 900', '{','.join(f'U+{c:X}' for c in need)}', '{data}']);\n", encoding='utf-8')
print('补了', ''.join(map(chr, need)), f'，{len(data) / 1024:.1f} KB')
