# 高田夜樱 v3 以后的构建：页头（字体、公共代码）和几段画法取自 v2 的页面，场景代码是本目录的几个 js 片段。
# 用法（在仓库根目录）：
#   python3 viz/spring/takada-src/build.py viz/spring/takada-yozakura-v2.html viz/spring/takada-yozakura-v15.html viz/spring/takada-src
# 出新版本前：改下面 <title> 里的版号，和 new_top.js 第一行注释里的版号。
# 片段的拼接顺序：new_top（常量）→ v2 的画法库 → new_mid（全景图层、灯笼）→ v2 的人 → new_pano → v2 的灯笼 → new_breeze → new_shots → new_end（中间插入 new_title）。
import sys, re
src, out, d = sys.argv[1], sys.argv[2], sys.argv[3]
html = open(src, encoding='utf-8').read()
cut = html.rindex('<script>// 高田夜樱')
head, scene = html[:cut], html[cut:]
rd = lambda n: open(f'{d}/{n}', encoding='utf-8').read()
def seg(a, b):
    i, j = scene.index(a), scene.index(b); assert i < j; return scene[i:j]
def sub(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:60]); return s.replace(a, b)
head = sub(head, '<title>高田夜樱 v2</title>', '<title>高田夜樱 v14</title>')
lib = seg('function hiCanvas', '// ======== 远景层')
lib = sub(lib, 'function drawCastle(b) {', 'function drawCastle(b, halo = true) {')
lib = sub(lib, "  // 投光：橹的四周一圈冷白的光晕，墙脚泛一点草坡反上来的绿\n", "  if (!halo) return;\n  // 投光：橹的四周一圈冷白的光晕，墙脚泛一点草坡反上来的绿\n")
fig = seg('// 人：剪影', 'const CROWD')
fig = sub(fig, 'Math.sin(TAU * 9 * t / T + ph * TAU)', 'Math.sin(TAU * .8 * t + ph * TAU)')
fig = fig.replace("'#120c14'", "'#3b3741'")   # 人是深灰，不是纯黑
assert "'#3b3741'" in fig
fig = sub(fig, "g.fillStyle = 'rgba(255,200,165,.75)';", "g.fillStyle = `rgba(255,200,165,${.75 * RIM})`;")
chelp = seg('function chochin', 'const CANOPY')
js = rd('new_top.js') + lib + rd('new_mid.js') + '// ======== 全景里动的东西 ========\n' + fig + rd('new_pano.js') + chelp + rd('new_breeze.js') + rd('new_shots.js') + rd('new_end.js').replace('// ======== 渲染 ========', rd('new_title.js') + '// ======== 渲染 ========')
open(out, 'w', encoding='utf-8').write(head + '<script>' + js + '</script>\n</body>\n</html>\n')
print(len(js.splitlines()), 'lines of scene js')
