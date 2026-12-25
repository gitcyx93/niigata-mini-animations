#!/usr/bin/env node
// 合同检查：机器能判的都在这里。node tools/check.cjs --out /tmp/x [--scene 3]
// 管：报错、同一时刻两次画的是不是同一帧、分镜有没有往全局留名字、路的两头接不接得上、白字底色够不够暗、每帧耗时、动作时刻表 moments.json 是不是最新的
// 不管：好不好看、焦点对不对、动作顺不顺。那些要人看，或者交给评审
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process'), moments = require('./moments.cjs');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  const out = path.resolve(opt('out', '/tmp/check')); fs.mkdirSync(out, {recursive: true}); const html = path.join(out, 'dev.html'), src = path.join(__dirname, '../src');
  execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'});
  const bad = [], note = [], only = opt('scene') === undefined ? null : +opt('scene');
  for (const f of fs.readdirSync(path.join(src, 'scenes'))) {
    if (only !== null && !f.startsWith(only + '-')) continue; const s = fs.readFileSync(path.join(src, 'scenes', f), 'utf8');
    if (/^\/\/ 占位/.test(s)) note.push(`${f}：还是占位`);
    if (/^(const|let|var|function|class)\s/m.test(s)) bad.push(`${f}：有写在最外层的声明，会和别的分镜撞名`);
    if (/Math\.random|Date\.now|performance\.now/.test(s)) bad.push(`${f}：用了随机数或系统时间，同一时刻会画出不同的帧`);
    if (/\btext\(|fillText|strokeText/.test(s)) note.push(`${f}：画了字。只允许招牌、酒标这类画面里的字`);
  }
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}); p.on('pageerror', e => bad.push('页面报错：' + e.message));
  // 先按观众打开的样子开一遍：有些代码（开播前的预画）只在这时才跑
  { const v = await b.newPage({viewport: {width: 540, height: 960}}); v.on('pageerror', e => bad.push('正常播放时报错：' + e.message)); await v.goto('file://' + html); await v.waitForFunction('warmAt >= END', null, {timeout: 60000}); await v.waitForTimeout(500); await v.close(); }
  await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.render', null, {timeout: 15000});
  if (bad.some(x => x.startsWith('页面报错'))) { console.log('不通过：\n- ' + bad.join('\n- ')); await b.close(); process.exit(1); }
  const r = await p.evaluate(only => {
    const bad = [], note = [], c = document.getElementById('c'), x = c.getContext('2d'), N = CUT.length - 1, S = only === null ? [...Array(N).keys()] : [only];
    const grab = (X = 0, Y = 0, w = W, h = H) => x.getImageData(X, Y, w, h).data, hash = d => { let v = 7; for (let i = 0; i < d.length; i += 4) v = (Math.imul(v, 31) + d[i] * 65536 + d[i + 1] * 256 + d[i + 2]) | 0; return v; };
    const lum = (r, gg, bl) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(gg) + .0722 * f(bl); };
    // 先看这块字是比底色深还是浅（有字没字各画一次相减），再拿这种墨去对底色里最不利的那一成
    const DARKINK = (h => lum(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))))(PAL.eve2), ls = d => { const L = []; for (let i = 0; i < d.length; i += 28) L.push(lum(d[i], d[i + 1], d[i + 2])); return L; };
    const contrast = (on, off) => { const A = ls(on), L = ls(off); let up = 0; for (let i = 0; i < L.length; i++) up += A[i] - L[i]; if (Math.abs(up) / L.length < .002) return null; L.sort((a, b) => a - b); return up > 0 ? {ink: '浅', v: 1.05 / (L[Math.floor(L.length * .9)] + .05)} : {ink: '深', v: (L[Math.floor(L.length * .1)] + .05) / (DARKINK + .05)}; };
    const ms = []; for (const i of S) for (let t = CUT[i]; t < CUT[i + 1]; t += .5) render(t);          // 先画一遍，把烘焙的时间排除在外
    for (const i of S) for (const k of [.1, .35, .6, .85]) { const t = CUT[i] + (CUT[i + 1] - CUT[i]) * k;
      window.NOTEXT = false; const s = performance.now(); render(t); grab(0, 0, 1, 1); ms.push(performance.now() - s); const h1 = hash(grab()); render((t + 13.7) % T); render(t); if (hash(grab()) !== h1) bad.push(`${t.toFixed(2)} 秒：两次画的不是同一帧`);
      const B = textBoxes(t), on = B.map(q => grab(...q)); window.NOTEXT = true; render(t); B.forEach((q, i) => { const c = contrast(on[i], grab(...q)); if (c && c.v < 3) bad.push(`${t.toFixed(2)} 秒：x ${q[0]} y ${q[1]} 那块${c.ink}色字和底色只有 ${c.v.toFixed(1)}:1，要 3:1 以上`); }); }
    window.NOTEXT = false;
    if (only === null) for (let k = 0; k < N - 1; k++) { if (LINK[k] === 'cut') { note.push(`${k}→${k + 1} 是硬切`); continue; } window.NOTEXT = true; for (const z of new Set([CUT[k + 1] - GAP[k], CUT[k + 1]])) { render(z - .0005); const p = grab(); render(z + .0005); const q = grab(); let s = 0; for (let i = 0; i < p.length; i += 4) s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); s /= p.length * .75; if (s > 2) bad.push(`衔接 ${k}→${k + 1}：${z.toFixed(2)} 秒前后不是同一个画面，平均差 ${s.toFixed(1)}`); } window.NOTEXT = false; }
    ms.sort((a, b) => a - b); if (ms[ms.length - 1] > 60) note.push(`最慢一帧 ${ms[ms.length - 1].toFixed(0)} 毫秒，目标 60 以内`);
    return {bad, note, med: ms[ms.length >> 1]};
  }, only);
  try { const d = moments.stale(await moments.read(p)); if (d.length) bad.push(`moments.json 不是最新的，跑一遍 node tools/moments.cjs：${d.slice(0, 5).join('；')}${d.length > 5 ? `；还有 ${d.length - 5} 处` : ''}`); } catch (e) { bad.push('动作时刻表导不出来：' + e.message.split('\n')[0]); }
  bad.push(...r.bad); note.push(...r.note); await b.close();
  console.log(`中位 ${r.med.toFixed(1)} 毫秒一帧`); if (note.length) console.log('留意：\n- ' + note.join('\n- ')); console.log(bad.length ? '不通过：\n- ' + bad.join('\n- ') : '合同检查通过（只说明机器能判的这几项）'); process.exitCode = bad.length ? 1 : 0;
})();
