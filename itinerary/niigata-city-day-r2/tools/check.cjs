#!/usr/bin/env node
// 合同检查：机器能判的都在这里。node tools/check.cjs --out /tmp/x [--scene 3]
// 管：报错、同一时刻两次画的是不是同一帧、分镜有没有往全局留名字、字有没有加阴影、接缝有没有盖满、接缝两边速度、片名和到站说明处的底色够不够暗、每帧耗时、动作时刻表 moments.json 是不是最新的
// 不管：好不好看、焦点对不对、动作顺不顺。那些要人看，或者交给评审
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process'), moments = require('./moments.cjs');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  const out = path.resolve(opt('out', '/tmp/check')); fs.mkdirSync(out, {recursive: true}); const html = path.join(out, 'dev.html'), src = path.join(__dirname, '../src');
  execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'});
  const bad = [], note = [], only = opt('scene') === undefined ? null : +opt('scene');
  for (const f of fs.readdirSync(path.join(src, 'scenes'))) {
    if (only !== null && !f.startsWith(only + '-')) continue; const s = fs.readFileSync(path.join(src, 'scenes', f), 'utf8');
    if (/占位 =====/.test(s)) note.push(`${f}：还是占位`);
    if (/^(const|let|var|function|class)\s/m.test(s)) bad.push(`${f}：有写在最外层的声明，会和别的分镜撞名`);
    if (/Math\.random|Date\.now|performance\.now/.test(s)) bad.push(`${f}：用了随机数或系统时间，同一时刻会画出不同的帧`);
    if (/\btext\(|fillText|strokeText/.test(s)) note.push(`${f}：画了字。只允许招牌、酒标这类画面里的字`);
  }
  if (/shadowBlur/.test(fs.readFileSync(path.join(src, 'type.js'), 'utf8'))) note.push('type.js：用了 shadowBlur。只能给纸做的车票，字不能加');
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}); p.on('pageerror', e => bad.push('页面报错：' + e.message));
  // 先按观众打开的样子开一遍：有些代码（开播前的预画）只在这时才跑
  { const v = await b.newPage({viewport: {width: 540, height: 960}}); v.on('pageerror', e => bad.push('正常播放时报错：' + e.message)); await v.goto('file://' + html); await v.waitForFunction('warmAt >= END', null, {timeout: 60000}); await v.waitForTimeout(500); await v.close(); }
  await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.render', null, {timeout: 15000});
  if (bad.some(x => x.startsWith('页面报错'))) { console.log('不通过：\n- ' + bad.join('\n- ')); await b.close(); process.exit(1); }
  const r = await p.evaluate(only => {
    const bad = [], note = [], c = document.getElementById('c'), x = c.getContext('2d'), N = CUT.length - 1, S = only === null ? [...Array(N).keys()] : [only];
    const grab = (X = 0, Y = 0, w = W, h = H) => x.getImageData(X, Y, w, h).data, hash = d => { let v = 7; for (let i = 0; i < d.length; i += 4) v = (Math.imul(v, 31) + d[i] * 65536 + d[i + 1] * 256 + d[i + 2]) | 0; return v; };
    const lum = (r, gg, bl) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(gg) + .0722 * f(bl); };
    // 一块地方里偏亮的底色（第 90 百分位）对白字的对比度
    const contrast = (X, Y, w, h) => { const d = grab(X, Y, w, h), L = []; for (let i = 0; i < d.length; i += 28) L.push(lum(d[i], d[i + 1], d[i + 2])); L.sort((a, b) => a - b); return 1.05 / (L[Math.floor(L.length * .9)] + .05); };
    const ms = []; for (const i of S) for (let t = CUT[i]; t < CUT[i + 1]; t += .5) render(t);          // 先画一遍，把烘焙的时间排除在外
    for (const i of S) for (const k of [.1, .35, .6, .85]) { const t = CUT[i] + (CUT[i + 1] - CUT[i]) * k;
      window.NOTEXT = false; const s = performance.now(); render(t); grab(0, 0, 1, 1); ms.push(performance.now() - s); const h1 = hash(grab()); render((t + 13.7) % T); render(t); if (hash(grab()) !== h1) bad.push(`${t.toFixed(2)} 秒：两次画的不是同一帧`);
      window.NOTEXT = true; render(t); for (const k in SAY) { const [a, b] = SAY[k].at.map(v => v + CUT[k]); if (t < a + .4 || t > b - .4) continue; const q = contrast(80, 84, 600, 160); if (q < 3) bad.push(`${t.toFixed(2)} 秒：到站说明处的底色太亮，对白字 ${q.toFixed(1)}:1，要 3:1 以上`); }
      if (TITLE.some(([a, b]) => t >= a && t <= b)) { const v = contrast(80, 130, 820, 360); if (v < 3) bad.push(`${t.toFixed(2)} 秒：片名处的底色太亮，对白字 ${v.toFixed(1)}:1，要 3:1 以上`); } }
    window.NOTEXT = false;
    if (only === null) for (let k = 0; k < N - 1; k++) { if (LINK[k] !== 'wipe') { window.NOTEXT = true; for (const z of new Set([CUT[k + 1] - GAP[k], CUT[k + 1]])) { render(z - .0005); const p = grab(); render(z + .0005); const q = grab(); let s = 0; for (let i = 0; i < p.length; i += 4) s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); s /= p.length * .75; if (s > 2) bad.push(`衔接 ${k}→${k + 1}：${z.toFixed(2)} 秒前后不是同一个画面，平均差 ${s.toFixed(1)}`); } window.NOTEXT = false; continue; }
      window.WIPE_ONLY = true;
      for (const e of [-.04, 0, .04]) { render(CUT[k + 1] + e); const d = grab(); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) n++; if (n) bad.push(`接缝 ${k}→${k + 1}（${(CUT[k + 1] + e).toFixed(2)} 秒）：遮挡没盖满，漏 ${(n / (W * H) * 100).toFixed(2)}%`); }
      window.WIPE_ONLY = false; const v = (t, i) => { const q = camFor(t), r = camFor(t + .002); return (r.x - q.x) / .002 * FOC / (SEAM.plane - q.z); }, v0 = v(CUT[k + 1] - .003), v1 = v(CUT[k + 1]);
      if (Math.abs(v0 - v1) > 220) bad.push(`接缝 ${k}→${k + 1}：镜头速度不接，${v0.toFixed(0)} 和 ${v1.toFixed(0)} 像素/秒。检查 cam 在头尾有没有自己的横移`); }
    ms.sort((a, b) => a - b); if (ms[ms.length - 1] > 60) note.push(`最慢一帧 ${ms[ms.length - 1].toFixed(0)} 毫秒，目标 60 以内`);
    return {bad, note, med: ms[ms.length >> 1]};
  }, only);
  try { const d = moments.stale(await moments.read(p)); if (d.length) bad.push(`moments.json 不是最新的，跑一遍 node tools/moments.cjs：${d.slice(0, 5).join('；')}${d.length > 5 ? `；还有 ${d.length - 5} 处` : ''}`); } catch (e) { bad.push('动作时刻表导不出来：' + e.message.split('\n')[0]); }
  bad.push(...r.bad); note.push(...r.note); await b.close();
  console.log(`中位 ${r.med.toFixed(1)} 毫秒一帧`); if (note.length) console.log('留意：\n- ' + note.join('\n- ')); console.log(bad.length ? '不通过：\n- ' + bad.join('\n- ') : '合同检查通过（只说明机器能判的这几项）'); process.exitCode = bad.length ? 1 : 0;
})();
