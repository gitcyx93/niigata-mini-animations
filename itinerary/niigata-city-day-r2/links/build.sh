#!/bin/bash
# 拼出衔接草样页：bash links/build.sh 输出路径
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; R="$HERE/.."; OUT="$1"
bash "$R/build.sh" dev "$OUT.dev"
python3 - "$OUT.dev" "$HERE" "$OUT" <<'P'
import sys,re
dev,here,out=sys.argv[1:]; h=open(dev).read()
def sub(a,b,n=1):
    global h
    assert h.count(a)>=1,a; h=h.replace(a,b)
sub('const im = painting(), n = SCR.n','const im = window.BYOBU || painting(), n = SCR.n')
sub('(X0 - x0) * PS, 0, SCR.w / N * PS, im.height','(X0 - x0) * im.width / PW, 0, SCR.w / N * im.width / PW, im.height')
sub("g.translate(0, HZ(u) - H / 2);\n      // 镜头停稳","g.translate(0, (window.HZ_ ?? HZ(u)) - H / 2);\n      // 镜头停稳")
sub("stand(AT.jikata[0], 1.3, AT.jikata[1], () => person('jikata'","ghost(window.JK ?? 1, () => stand(AT.jikata[0], 1.3, AT.jikata[1], () => person('jikata'")
sub("top = -(HZ(now) - H / 2)","top = -((window.HZ_ ?? HZ(now)) - H / 2)")
sub("cb = SY(CEIL, Math.max(near, CAM.z + 170))","cb = SY(CEIL, Math.min(BACK - 60, Math.max(near, CAM.z + 170)))")
sub("(u - PLUCK) * 2.6 : 0, t}));","(u - PLUCK) * 2.6 : 0, t})));")
sub('SCR.z + (i % 2 ? SCR.fold : 0), zb = SCR.z + (i % 2 ? 0 : SCR.fold), xa','SCR.z + (i % 2 ? SCR.fold : 0) * (window.FOLD ?? 1), zb = SCR.z + (i % 2 ? 0 : SCR.fold) * (window.FOLD ?? 1), xa')
sub("const c = i % 2 ? 'rgba(255,232,170,.13)'","g.globalAlpha = window.FOLD ?? 1; const c = i % 2 ? 'rgba(255,232,170,.13)'")
sub("if (i === n - 1) quad(","g.globalAlpha = 1; if (i === n - 1) quad(")
sub("fanFig(31, ","window.NOFAN === who || fanFig(31, ")
sub("  function pineBack() {","  window.PADS_ = PADS;\n  function pineBack() {")
h=h.replace('boot(render);','window.frameNow = frame;')
i=h.rindex('</body>'); h=h[:i]+'<script>\n'+open(here+'/links.js').read()+'\n</script>\n'+open(here+'/page.html').read()+h[i:]
open(out,'w').write(h)
P
rm "$OUT.dev"
