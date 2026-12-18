#!/usr/bin/env python3
"""从简体版页面生成繁体版（台湾用词），再嵌入繁体字体。

简体是唯一的原稿：改文字只改简体版，然后重新跑这个脚本，不要直接改生成的繁体版。
  python3 viz/tools/make-tw.py viz/summer/nagaoka-hanabi-a.html --title 長岡花火
  → viz/summer/nagaoka-hanabi-a-tw.html

现在四季的台湾版这样生成：
  python3 viz/tools/make-tw.py viz/spring/takada-yozakura-v14.html --title 高田夜櫻
  python3 viz/tools/make-tw.py viz/summer/nagaoka-hanabi-a.html --title 長岡花火
  python3 viz/tools/make-tw.py viz/autumn/yahiko-v54-zh-play.html --title '彌彥 · 秋日山海'
  python3 viz/tools/make-tw.py viz/autumn/yahiko-v54-zh-silent.html --title '彌彥 · 秋日山海'
    （弥彦的播放页先用 make-yahiko-play.py 从审片页做出来，步骤见那个文件）
  python3 viz/tools/make-tw.py viz/winter/yuzawa-new-v6.html --title 越後湯澤

转换用 OpenCC 的 s2twp（简体 → 台湾正体，含常用词替换），之后再套用下面的 FIXES：
OpenCC 会转错的专有名词，以及它不处理的两岸用词差异。每次生成后要人工看一遍输出的文字清单。
依赖：pip install opencc
"""
import re, subprocess, sys
from pathlib import Path
import opencc

FIXES = {
    '大麴': '大曲',          # 秋田大曲（地名），OpenCC 会当成酒麴
    '質量': '品質',
    '打車': '搭計程車',
    '地鐵': '捷運',
    '視訊': '影片',
    '坐大巴': '搭巴士',      # 大巴是大陆说法
    '約 10 米': '約 10 公尺', # 台湾长度用公尺
    '檢票口': '剪票口',      # 台湾车站说剪票口
    '雪服': '雪衣',
    '第二年': '隔年',
    '哦～': '喔～',          # 语气词：台湾写喔
    '公共溫泉': '大眾池',    # 不住宿也能泡的公共浴池，台湾叫大眾池
    '直達車': '直達列車',
    '一齣站': '一出站',      # OpenCC 把「出站」的出错转成戏曲的齣
    '坐一站': '搭一站',
    '坐電車': '搭電車',
    '坐纜車': '搭纜車',
    '換乘': '轉乘',          # 台湾说转乘
    '哦': '喔',              # 语气词：台湾写喔（含「哦～」）
    '釋出': '發布',          # OpenCC 把「发布」转成软件用语的「释出」
    '迴圈': '循環',          # OpenCC 把「循环」转成程序用语的「回圈」
    '賞櫻地，': '賞櫻勝地，',
    '年辦起': '年開辦',
    '觀覽席': '觀賞席',      # 台湾旅游文章多写「觀賞席」（「特別觀賞席」）
    '“': '「', '”': '」',    # 台湾用直角引号
}
# 只对某一页的修改：键是简体原稿的文件名
PAGE_FIXES = {
    'yahiko-v54-zh-play.html': [
        # 鸟居和拜殿的匾是实物上的日文「彌彦神社」，不按中文转成「彌彥」（画面字幕仍用彌彥）
        ("['彌','彥','神','社']", "['彌','彦','神','社']"),
        ("[...'彌彥神社']", "[...'彌彦神社']"),
        # 旁白说「11 月上中旬」，大字写成了「中上旬」，统一成上中旬
        ('十一月中上旬', '十一月上中旬'),
    ],
}
PAGE_FIXES['yahiko-v54-zh-silent.html'] = PAGE_FIXES['yahiko-v54-zh-play.html']   # 无声版同一套
REGEX_FIXES = [
    (r'(\d) 米(?![飯粉麴])', r'\1 公尺'),   # 长度：数字后面的米 → 公尺
]
FONT_SWAP = [
    ('Source Han Sans SC', 'Source Han Sans TC'),
    ('Noto Sans SC', 'Noto Sans TC'),
    ('PingFang SC', 'PingFang TC'),
    ('Microsoft YaHei', 'Microsoft JhengHei'),
    ('lang="zh-CN"', 'lang="zh-TW"'),
]


def main(src, title=None):
    src = Path(src)
    out = src.with_name(src.stem + '-tw' + src.suffix)
    html = src.read_text(encoding='utf-8')
    SER = re.compile(r'/\*SERIES-START.*?/\*SERIES-END\*/', re.S)
    own_series = SER.search(html)   # 有的页面（如弥彦 V54）嵌的公共代码是自己改过的，和 series.js 不同，要原样保留
    html = re.sub(r'(/\*FONTS-START [^*]+\*/).*?(/\*FONTS-END\*/)', r'\1\n\2', html, flags=re.S)   # 字体数据之后重新嵌入
    html = opencc.OpenCC('s2twp').convert(html)
    for a, b in list(FIXES.items()) + FONT_SWAP:
        html = html.replace(a, b)
    for a, b in REGEX_FIXES:
        html = re.sub(a, b, html)
    for a, b in PAGE_FIXES.get(src.name, []):
        assert a in html, f'PAGE_FIXES 没找到：{a}'
        html = html.replace(a, b)
    if title:
        html = re.sub(r'<title>[^<]*</title>', lambda _: f'<title>{title}</title>', html, count=1)
    html = html.replace('<script>', '<script>\n// 由 viz/tools/make-tw.py 从简体版自动生成，不要直接修改\n', 1)
    out.write_text(html, encoding='utf-8')
    subprocess.run([sys.executable, str(Path(__file__).with_name('embed-font.py')), str(out)], check=True)
    if own_series:                  # embed-font.py 会换成 series.js 的内容；换回页面原来那份
        done = out.read_text(encoding='utf-8')
        out.write_text(SER.sub(lambda _: own_series.group(0), done, count=1), encoding='utf-8')
    # 列出画面上的中文，方便人工检查两岸用词
    body = re.sub(r'/\*FONTS-START.*?/\*FONTS-END\*/', '', html, flags=re.S)
    seen = []
    for m in re.finditer(r"(['`])((?:(?!\1).)*[一-鿿](?:(?!\1).)*)\1", body):
        if m.group(2) not in seen:
            seen.append(m.group(2))
    print('画面文字（请人工检查）：')
    for t in seen:
        print('  ' + t)


if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('--title', help='浏览器标签上的标题')
    a = ap.parse_args()
    main(a.src, a.title)
