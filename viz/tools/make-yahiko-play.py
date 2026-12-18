#!/usr/bin/env python3
"""从弥彦 V54 审片页做出给观众看的播放页（简体原稿），再交给 make-tw.py 出台湾版。

审片页（viz/autumn/yahiko-v54-zh.html）右边有一块说明面板：开场方案 A/C、章节跳转、
音轨分轨试听、发布记录。观众用不上，这里全部拿掉，只留：
  - 画面（canvas，画画的代码一行不改）；
  - 混好的声音（音效 + Reverie 配乐），点画面播放 / 暂停；
  - 没在播的时候，画面上一层「点一下播放」，下面一行配乐和海声的署名（CC BY 要求署名）。

声音：审片页嵌的是 v53 母带编出来的 192k mp3（32 kHz）。这里换成同一份母带编的 AAC 128k，小三分之一：
  git show origin/gpt/yahiko-v52-breeze:viz/autumn/audio/yahiko-v53/master.flac > master.flac
  ffmpeg -i master.flac -c:a aac -b:a 128k -movflags +faststart master-128k.m4a

用法：
  python3 viz/tools/make-yahiko-play.py viz/autumn/yahiko-v54-zh.html master-128k.m4a viz/autumn/yahiko-v54-zh-play.html
  python3 viz/tools/make-tw.py viz/autumn/yahiko-v54-zh-play.html --title '彌彥 · 秋日山海'
  node viz/tools/slim-page.cjs viz/autumn/yahiko-v54-zh-play-tw.html   # 删掉播放时从来不跑的代码
"""
import base64, re, sys
from pathlib import Path

CSS = '''<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0a1018;color:#ece4d6;font-family:"Source Han Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif}
body{display:flex;align-items:center;justify-content:center;min-height:100svh}
.film{position:relative;flex:none;width:min(100vw,calc(100svh*9/16));aspect-ratio:9/16;overflow:hidden;background:#080f21}
canvas{width:100%;height:100%;display:block;cursor:pointer}
#tap-play{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1.6vh;padding-bottom:5%;cursor:pointer;
 background:linear-gradient(transparent 55%,#000a);color:#f3eee4;font-size:clamp(15px,2.2vh,22px);letter-spacing:.12em}
#tap-play[hidden]{display:none}
#tap-play .cta{padding:.7em 1.5em;border:1px solid #f3eee466;border-radius:99px;background:#0a101866;backdrop-filter:blur(6px);font-weight:500}
#tap-play .credit{font-size:clamp(9px,1.15vh,12px);letter-spacing:.04em;color:#f3eee4aa;text-align:center;padding:0 1.2em;line-height:1.7}
#tap-play .credit a{color:inherit}
</style>'''

OVERLAY = ('<div id="tap-play" role="button" tabindex="0" aria-label="播放" hidden>'
           '<span class="cta">▶ 点一下播放 · 有配乐</span>'
           '<span class="credit">音乐 Reverie — Scott Buckley（<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>）'
           '· 海声 Luftrum（<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>）</span></div>')

# 原页的画面脚本要用到这些元素，留着但不显示
STUB = ('<div hidden><button id="play"></button><button id="restart"></button><button id="watch-end"></button>'
        '<span id="clock"></span><input id="seek" type="range"><p id="opening-note"></p><div id="duration-note"></div></div>')

# 声音控制：声音的时钟说了算，画面跟着声音走（和审片页一样），只是不再有面板
PLAYER = '''<script>
(() => {
  if (new URLSearchParams(location.search).has('record')) return;   // 导出视频时不接声音
  playing = false; lastTime = 0; playTime = 0; update(0);            // 停掉原页自己的时钟，画画的函数不动
  const seconds = 28.1;
  const audio = document.createElement('audio');
  audio.preload = 'auto'; audio.loop = true;
  audio.src = document.getElementById('yahiko-audio-data').textContent.trim();
  document.body.appendChild(audio);
  const cover = document.getElementById('tap-play');
  const toggle = () => { if (audio.paused) audio.play().catch(() => { cover.hidden = false; }); else audio.pause(); };
  const sync = () => { cover.hidden = !audio.paused; };
  cover.onclick = e => { if (!e.target.closest('a')) toggle(); };
  cover.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  document.getElementById('c').onclick = toggle;
  document.getElementById('play').onclick = toggle;                  // 原页的空格键会点这个按钮
  audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
  audio.addEventListener('error', () => { document.querySelector('#tap-play .cta').textContent = '声音读取失败，请用新版 Chrome 或 Safari 打开'; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });
  let last = null;
  (function frame() {
    if (window.READY && !document.hidden) {
      const t = Math.min(audio.currentTime || 0, seconds - 0.00001);
      if (t !== last) { window.render(t); playTime = t; last = t; }
      if (cover.hidden === audio.paused) sync();
    }
    requestAnimationFrame(frame);
  })();
})();
</script>'''


def cut(html, start, end, new):
    i = html.index(start)
    j = html.index(end, i) + len(end)
    return html[:i] + new + html[j:]


def main(src, m4a, out):
    html = Path(src).read_text(encoding='utf-8')
    html = re.sub(r'<title>[^<]*</title>', '<title>弥彦 · 秋日山海</title>', html, count=1)
    # 原来的样式（双栏审片布局）整块换掉
    html = cut(html, '<style>', '</style>\n<style>.options,#opening-note{display:none!important}</style>', CSS)
    assert '</canvas></main>' in html
    html = html.replace('</canvas></main>', '</canvas>' + OVERLAY + '</main>', 1)
    html = cut(html, '<aside class="panel">', '</aside>', STUB)
    # 原来的声音控制器（面板、分轨试听、发布记录）换成上面那段
    html = cut(html, '<script id="yahiko-sound-config"', '</script>', '')
    audio = 'data:audio/mp4;base64,' + base64.b64encode(Path(m4a).read_bytes()).decode()
    html = re.sub(r'(<script id="yahiko-audio-data" type="text/plain">)data:audio/[^<]+(</script>)',
                  lambda m: m.group(1) + audio + m.group(2), html, count=1)
    html = cut(html, '<script>/* Environment-only soundtrack controller', '</script>', PLAYER)
    assert 'id="tap-play"' in html
    for gone in ('分轨', 'Environment-only', 'yahiko-sound-config', '<aside'):
        assert gone not in html, gone
    Path(out).write_text(html, encoding='utf-8')
    print(out, len(html.encode()), 'bytes')


if __name__ == '__main__':
    main(*sys.argv[1:4])
