#!/usr/bin/env node
// 看一段衔接顺不顺：node tools/flow.cjs --link 3 [--html 路径]
// 量两头前后一毫秒是不是同一个画面，再列出逐帧（每秒 30 格）的变化量。变化量应该是一条平滑起落的线，没有单格的尖，也没有突然停住
const {chromium} = require('playwright'), path = require('path'), {execFileSync} = require('child_process'); const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  let html = opt('html'); if (!html) { html = path.resolve(opt('out', '/tmp/flow') + '.html'); execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'}); }
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}); p.on('pageerror', e => console.log('页面报错', e.message)); await p.goto('file://' + path.resolve(html) + '?record=1'); await p.waitForFunction('window.READY');
  console.log(await p.evaluate(k => {
    window.NOTEXT = true; const c = document.getElementById('c'), o = document.createElement('canvas'); o.width = 270; o.height = 480; const x = o.getContext('2d', {willReadFrequently: true});
    const G = t => { render(t); x.drawImage(c, 0, 0, 270, 480); return x.getImageData(0, 0, 270, 480).data; }, D = (p, q) => { let s = 0, m = 0; for (let i = 0; i < p.length; i += 4) { const v = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); s += v; m = Math.max(m, v); } return [s / (p.length / 4), m]; };
    const z = CUT[k + 1], s0 = z - (GAP[k] || 0), out = [`第 ${k} 段：${s0.toFixed(2)}–${z.toFixed(2)} 秒，全片 ${T.toFixed(1)} 秒`]; for (const [n, t] of [['走上这段路', s0], ['走完这段路', z]]) { const d = D(G(t - .0005), G(t + .0005)); out.push(`${n}：平均差 ${d[0].toFixed(2)}，最大差 ${d[1]}`); }
    let q; const l = [], ms = []; for (let t = s0 - .5; t < z + 1; t += 1 / 30) { const n = performance.now(), d = G(t); ms.push(performance.now() - n); if (q) l.push((Math.abs(t - s0) < 1 / 60 || Math.abs(t - z) < 1 / 60 ? '|' : '') + D(q, d)[0].toFixed(1)); q = d; } ms.sort((a, b) => a - b); out.push(l.join(' '), `每格 中位 ${ms[ms.length >> 1].toFixed(0)}，最慢十分之一 ${ms[ms.length * .9 | 0].toFixed(0)} 毫秒`); return out.join('\n');
  }, +opt('link', 0))); await b.close();
})();
