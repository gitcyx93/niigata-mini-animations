#!/usr/bin/env python3
"""从 src/ 出繁体版（台湾用字）：python3 tools/make-tw.py  →  niigata-city-day-r2-tw.html
依赖：pip install fonttools brotli。src/ 和简体版成品都不改。

只转观众读的说明（下面的对照表）。街上的招牌、灯笼、酒标、菜单是日文，不在表里，仍用简体版那套字体画，像素不变。
改了 src/trip.js 里的字，这里会停下来，要在表里补上对应的繁体。
片名和地名的轮廓在 tools/tw-glyphs.js。片名、地名换了字要重取（字体是 npm 包 @fontpkg/chill-g-sans 1.0.0）：
    python3 tools/make-tw.py --glyphs "Chill G Sans.otf"
思源黑体 TC 的网页字体包不收日文新字体（现在是「旧」），缺的字单独取自完整的思源黑体，放在 tools/tw-font-extra.js，做法同 src/font-extra.js。
重取（字体是 github.com/notofonts/noto-cjk 的 Sans/Variable/TTF/NotoSansCJKtc-VF.ttf）：
    python3 tools/make-tw.py --font NotoSansCJKtc-VF.ttf"""
import base64, io, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent; FILM = HERE.parent; ROOT = FILM.parents[1]
OUT = FILM / 'niigata-city-day-r2-tw.html'; GLYPH_FILE = HERE / 'tw-glyphs.js'; EXTRA_FILE = HERE / 'tw-font-extra.js'

# 简体 → 台湾说法。左边是 src/trip.js 里带引号的整句
TRIP = {
    '一日游': '一日遊',
    '艺伎表演': '藝伎表演',
    '「割烹 螢」': '「割烹 螢」',
    '约': '約', '的艺伎历史': '的藝伎歷史',
    '旧斋藤家别邸': '旧齋藤家別邸',
    '200 年': '200 年', '日本': '日本', '国家指定名胜': '國家指定名勝',
    '「今代司酒造」': '「今代司酒造」',
    '250 多年': '250 多年', '的老酒藏': '的老酒藏',
    '万代桥': '萬代橋', '国家重要文化财': '國家重要文化財',
    '新潟酒藏': '新潟酒藏', '日本最多': '日本最多',
    '「苗场王子酒店」': '「苗場王子大飯店」', '坐巴士出发，去新潟市': '搭巴士出發，去新潟市',
    '古町「割烹 螢」': '古町「割烹 螢」', '日式午餐，古町艺伎专场': '日式午餐，古町藝伎專場', '舞蹈、三味线、座敷游戏': '舞蹈、三味線、座敷遊戲',
    '1918 年新潟富商的宅邸': '1918 年新潟富商的宅邸', '看庭园，喝抹茶、吃和果子': '看庭園，喝抹茶、吃和菓子',
    '导览、试饮、清酒冰淇淋': '導覽、試飲、清酒冰淇淋',
    '万代「新潟伊势丹」': '万代「新潟伊勢丹」', '自由活动': '自由活動', '符合条件的店铺可免税': '符合條件的店家可免稅',
    '当地居酒屋': '當地居酒屋', '当季海鲜、乡土菜、越光米': '當季海鮮、鄉土料理、越光米', '配本地酒': '搭配在地酒',
    '送回「苗场王子酒店」': '送回「苗場王子大飯店」', '英语导游全程随行': '英語導遊全程隨行',
    '每位 ': '每位 ', ' 日元（含税）': ' 日圓（含稅）',
}
NAME_MAX = 558   # 简体版最长的店名行「送回「苗场王子酒店」」在 54 号字下的宽度（像素）
# 不用转的：市名、地区名（日文正式写法，两版相同）
SAME = {'新潟市', '古町花街', '美食', '日本酒', '古町', '西大畑', '沼垂'}

# 只给「字」那一层换成思源黑体繁体；招牌用的 FONTS.cjk 换回简体版那套（页面是 zh-TW 时 series.js 会把它换成繁体）
PRELUDE = """  FONTS.tc = '"Source Han Sans TC",sans-serif';
  const tc = (s, f) => f || (/^[\\x20-\\x7e]+$/.test(s) ? 'latin' : 'tc');
  const measure = (s, size, weight, spacing, fam) => window.measure(s, size, weight, spacing, fam === 'cjk' ? 'tc' : tc(s, fam));
  const text = (s, x, y, size, color, weight, align, spacing, fam) => window.text(s, x, y, size, color, weight, align, spacing, fam === 'cjk' ? 'tc' : tc(s, fam));
"""
SC_CJK = """FONTS.cjk = '"Source Han Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'; FONTS.latin = '"Sora","Source Han Sans SC",sans-serif';
"""

def once(s, a, b):
    if s.count(a) != 1: sys.exit(f'src/ 变了：{a!r} 出现了 {s.count(a)} 次，应该是 1 次')
    return s.replace(a, b)

def code_strings(js):
    js = re.sub(r'(^|\s)//[^\n]*', r'\1', js)
    return [s for s in re.findall(r"'((?:[^'\\\n]|\\.)*)'", js) if re.search(r'[\u3040-\u30ff\u3400-\u9fff]', s)]

def translate(trip):
    missing = [s for s in code_strings(trip) if s not in TRIP and s not in SAME]
    unused = [s for s in TRIP if f"'{s}'" not in trip]
    if missing or unused: sys.exit(f'对照表和 src/trip.js 对不上。表里没有：{missing}；片子里已经没有：{unused}')
    return re.sub(r"'([^'\\\n]*)'", lambda m: f"'{TRIP.get(m[1], m[1])}'", trip)

def title_names(trip):
    title = ''.join(re.findall(r"'(.*?)'", re.search(r'TITLE_TEXT = \[(.*?)\]', trip)[1]))
    return set(title), set(''.join(re.findall(r"name: '(.*?)'", trip))) - {' '}

def missing_chars(html, chars):
    """chars 里哪些字，页面内嵌的思源黑体 TC 没有（会掉到系统字体上）。"""
    have = set()
    for b64 in re.findall(r"\['Source Han Sans TC', ?'[^']*', ?'[^']*', ?'([^']*)'\]", html):
        have |= set(TTFont(io.BytesIO(base64.b64decode(b64))).getBestCmap() or {})
    return sorted(c for c in chars if ord(c) > 0x7e and ord(c) not in have)

def make_extra(need, path):
    font = TTFont(path); lost = [c for c in need if ord(c) not in font.getBestCmap()]
    if lost: sys.exit('这份字体里也没有：' + ' '.join(lost))
    o = subset.Options(); o.flavor = 'woff2'; o.name_IDs = ['*']; o.layout_features = []
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in need]); s.subset(font)
    buf = io.BytesIO(); font.flavor = 'woff2'; font.save(buf)
    EXTRA_FILE.write_text(f"// 思源黑体 TC 网页字体包里没有的字：{''.join(need)}。由 tools/make-tw.py --font 生成，不手改\n"
        f"FONT_DATA.push(['Source Han Sans TC', '100 900', '{','.join(f'U+{ord(c):X}' for c in need)}', '{base64.b64encode(buf.getvalue()).decode()}']);\n", encoding='utf-8')

def main(argv):
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp); film = tmp / 'film'; shutil.copytree(FILM / 'src', film / 'src'); shutil.copytree(HERE, film / 'tools')
        src = film / 'src'
        trip = translate((src / 'trip.js').read_text(encoding='utf-8')); (src / 'trip.js').write_text(trip, encoding='utf-8')
        if argv[:1] == ['--glyphs']:
            out = subprocess.run([sys.executable, film / 'tools/glyphs.py', 'gao', Path(argv[1]).resolve(), '-', '-', '-'], check=True, capture_output=True, text=True).stdout
            GLYPH_FILE.write_text('// 繁体版片名和地名的轮廓（寒蝉高黑体），由 tools/make-tw.py --glyphs 生成，不手改\n' + out, encoding='utf-8')
        glyphs = GLYPH_FILE.read_text(encoding='utf-8'); glyphs = glyphs[glyphs.index('GLYPHS.gao = {'):].rstrip()
        big, names = title_names(trip)
        for key, need in (('big', big), ('small', big), ('name', names)):
            line = re.search(rf'^  {key}: (.*)$', glyphs, re.M)[1]; lost = need - set(re.findall(r"'(.)': \[", line))
            if lost: sys.exit(f'tools/tw-glyphs.js 的 {key} 缺轮廓：{"".join(lost)}。用 --glyphs 重取')

        js = (src / 'type.js').read_text(encoding='utf-8')
        js, n = re.subn(r'GLYPHS\.gao = \{\n.*?\n\};', lambda _: glyphs, js, flags=re.S)
        if n != 1: sys.exit('src/type.js 里没找到 GLYPHS.gao')
        js = once(js, "'出发'", "'出發'")
        # 车票宽度按最长的一行算。「苗場王子大飯店」比简体多一个字，照原字号会把车票撑到贴画框：只缩超长的那行店名，车票跟简体版一样大
        js = once(js, 'measure(nm, K.name, 600, 2)', f'Math.min({NAME_MAX}, measure(nm, K.name, 600, 2))')
        js = once(js, 'name.split(/(「.*?」)/)', f'const ns = K.name * Math.min(1, {NAME_MAX} / measure(name, K.name, 600, 2)); name.split(/(「.*?」)/)')
        js = once(js, "text(q, nx, y, K.name, q[0]", "text(q, nx, y, ns, q[0]")
        js = once(js, 'const drawType = (() => {\n', SC_CJK + 'const drawType = (() => {\n' + PRELUDE)
        (src / 'type.js').write_text(js, encoding='utf-8')

        head = (src / 'head.html').read_text(encoding='utf-8')
        head = once(head, 'lang="zh-CN"', 'lang="zh-TW"')
        head = once(head, '一日游</title>', '一日遊</title>')
        head = once(head, '<canvas id="c" ', '<canvas id="c" lang="zh-CN" ')                 # 招牌的字形选择跟简体版一样
        head = once(head, '/*FONTS-START Source Han Sans SC|Sora*/', '/*FONTS-START Source Han Sans SC|Source Han Sans TC|Sora*/')
        (src / 'head.html').write_text(head, encoding='utf-8')

        # 拼法同 build.sh
        order = re.search(r'^FILES="(.*)"$', (FILM / 'build.sh').read_text(encoding='utf-8'), re.M)[1]
        files = []
        for f in order.replace('$(ls links/*.js 2>/dev/null)', 'links/*.js').replace('$(ls scenes/*.js)', 'scenes/*.js').split():
            files += sorted(src.glob(f)) if '*' in f else [src / f]
        for f in files: subprocess.run(['node', '--check', f], check=True)
        page = head + ''.join(f'<script>\n{f.read_text(encoding="utf-8")}</script>\n' for f in files) + '</body>\n</html>\n'
        built = tmp / OUT.name; built.write_text(page, encoding='utf-8')
        subprocess.run([sys.executable, ROOT / 'viz/tools/embed-font.py', built], check=True)
        html = built.read_text(encoding='utf-8')
        shown = ''.join(TRIP.values()) + ''.join(SAME) + '至出發·「」'
        if argv[:1] == ['--font']: make_extra(missing_chars(html, set(shown)), argv[1])
        if EXTRA_FILE.exists():                               # 接在内嵌字体后面
            html = once(html, '/*FONTS-END*/\n', '/*FONTS-END*/\n' + EXTRA_FILE.read_text(encoding='utf-8'))
        lost = missing_chars(html, set(shown))
        if lost: sys.exit('思源黑体 TC 缺字：' + ' '.join(lost) + '。用 --font 补')
        OUT.write_text(html, encoding='utf-8'); print('写好', OUT.relative_to(ROOT))

if __name__ == '__main__':
    main(sys.argv[1:])
