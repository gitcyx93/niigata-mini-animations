#!/bin/bash
# 拼出提案页 index.html（真实画面 + 各方案的字）。用法：bash build.sh
set -e; cd "$(dirname "$0")"; S=../../src; ROOT=$(cd ../../../.. && pwd); O=$PWD/index.html
python3 - "$S" <<'P'
import sys, re, glob; S = sys.argv[1]; rd = lambda f: open(f, encoding='utf8').read()
m = rd(S + '/main.js'); assert m.rstrip().endswith('boot(render);'); m = m.rstrip()[:-len('boot(render);')]
links = sorted(glob.glob(S + '/links/*.js')); scenes = sorted(glob.glob(S + '/scenes/*.js'))
js = [rd(f'{S}/{n}.js') for n in ('core', 'world', 'people')] + [rd(f) for f in links] + [rd(f'{S}/{n}.js') for n in ('plan', 'link', 'trip')] + [rd(S + '/type.js'), rd('oppo.js')] + [rd(f) for f in scenes] + [m, rd('variants.js')]
h = rd('page.html').replace('<!--ENGINE-->', '\n'.join('<script>\n' + j + '\n</script>' for j in js))
open('index.html', 'w', encoding='utf8').write(h)
P
cd "$ROOT" && python3 viz/tools/embed-font.py "$(realpath --relative-to="$ROOT" "$O")" | tail -1
