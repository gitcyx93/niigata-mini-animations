#!/usr/bin/env node
// 看画面：node tools/look.cjs --times 0,1.5,3 --out 目录 [--scale .3] [--notext]。拼成一张多格图，顺带查报错、查同一时刻两次画的是不是同一帧
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  const out = path.resolve(opt('out')); fs.mkdirSync(out, {recursive: true}); const html = path.join(out, 'dev.html');
  execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'});
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.READY', null, {timeout: 20000}).catch(() => {});
  const r = errs.length ? null : await p.evaluate(({times, scale, nt}) => { window.NOTEXT = nt; const c = document.getElementById('c'), w = Math.round(1080 * scale), h = Math.round(1920 * scale), cols = Math.min(times.length, Math.floor(2000 / w)), o = document.createElement('canvas');
    o.width = cols * w; o.height = Math.ceil(times.length / cols) * h; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; const ms = [], bad = []; const hash = () => { const d = c.getContext('2d').getImageData(0, 0, W, H).data; let v = 7; for (let i = 0; i < d.length; i += 28) v = (Math.imul(v, 31) + d[i] * 65536 + d[i + 1] * 256 + d[i + 2]) | 0; return v; };
    times.forEach((t, k) => { const s = performance.now(); render(t); const h1 = hash(); ms.push(Math.round(performance.now() - s)); x.drawImage(c, (k % cols) * w, Math.floor(k / cols) * h, w, h); x.fillStyle = '#f33'; x.font = '14px sans-serif'; x.fillText(t.toFixed(2), (k % cols) * w + 5, Math.floor(k / cols) * h + h - 6); if (k < 3) { render(t + 11.3); render(t); if (hash() !== h1) bad.push(t); } });
    return {png: o.toDataURL('image/png'), ms, bad}; }, {times: opt('times').split(',').map(Number), scale: +opt('scale', .3), nt: a.includes('--notext')});
  await b.close(); if (errs.length) { console.log('报错：\n' + errs.join('\n')); process.exitCode = 1; if (!r) return; }
  const f = path.join(out, 'sheet.png'); fs.writeFileSync(f, Buffer.from(r.png.split(',')[1], 'base64')); console.log(f, '每格毫秒', r.ms.join(' '), r.bad.length ? '两次不同帧：' + r.bad : '可重复');
})();
