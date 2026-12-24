#!/bin/bash
# 拼出提案页 index.html（真实画面 + 各方案的字）。用法：bash build.sh
set -e; cd "$(dirname "$0")"; S=../../src; ROOT=$(cd ../../../.. && pwd); O=$PWD/index.html
python3 - "$S" <<'P'
import sys, re, glob; S = sys.argv[1]; rd = lambda f: open(f, encoding='utf8').read()
t = rd(S + '/type.js')
def sub(a, b):
    global t; assert t.count(a) == 1, a; t = t.replace(a, b)
sub('const drawType = (() => {', 'const makeType = (CARDS, TICKET, KO) => {')
sub('price: 58};', 'price: 58, ...KO};')
sub('300 + 2 * M)', '440 + 2 * M)')
sub("lines.forEach(q => { y += K.gap; text(q, tx, y - 10, K.line, INK.line, 400", "lines.forEach((q, n) => { y += K.gap; const own = K.bold && i > 0 && i < 6 && n >= K.bold; text(q, tx, y - 10, K.line, own ? INK.price : INK.line, own ? 500 : 400")
i = t.index('  return t => { if (!ready)'); t = t[:i] + "  const go = f => t => { if (!ready) prepare(); f(t); };\n  return {title: go(title), place: go(place), ticket: go(t => TICKET.forEach((_, i) => ticket(t, i)))};\n};\n"
m = rd(S + '/main.js'); assert m.rstrip().endswith('boot(render);'); m = m.rstrip()[:-len('boot(render);')]
links = sorted(glob.glob(S + '/links/*.js')); scenes = sorted(glob.glob(S + '/scenes/*.js'))
js = [rd(f'{S}/{n}.js') for n in ('core', 'world', 'people')] + [rd(f) for f in links] + [rd(f'{S}/{n}.js') for n in ('plan', 'link', 'trip')] + [t] + [rd(f) for f in scenes] + [m, rd('variants.js')]
h = rd('page.html').replace('<!--ENGINE-->', '\n'.join('<script>\n' + j + '\n</script>' for j in js))
open('index.html', 'w', encoding='utf8').write(h)
P
cd "$ROOT" && python3 viz/tools/embed-font.py "$(realpath --relative-to="$ROOT" "$O")" | tail -1
