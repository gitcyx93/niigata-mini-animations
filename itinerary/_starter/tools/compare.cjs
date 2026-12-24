#!/usr/bin/env node
// 新旧几部的静帧遮掉字并排，看是不是长得像同一部。一部一行，照片子的先后每镜取一格
// node tools/compare.cjs --out 图.png 新.html 旧.html [更多.html]    给作者以外的人看，对照 itinerary/REVIEW-SAME.md
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), i = a.indexOf('--out'), out = path.resolve(i < 0 ? 'compare.png' : a.splice(i, 2)[1]);
(async () => {
  const b = await chromium.launch(), rows = [];
  for (const f of a) {
    const p = await b.newPage({viewport: {width: 540, height: 960}}), err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto('file://' + path.resolve(f) + '?record=1'); await p.waitForFunction('window.READY', null, {timeout: 30000}); if (err.length) throw Error(f + '：' + err[0]);
    rows.push(await p.evaluate(() => {
      window.NOTEXT = true; const end = i => CUT[i + 1] - (typeof GAP === 'undefined' ? 0 : GAP[i] || 0), n = CUT.length - 1, c = document.getElementById('c'), o = document.createElement('canvas'); o.width = 270; o.height = 480; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
      return Array.from({length: n}, (_, i) => { render((CUT[i] + end(i)) / 2); x.drawImage(c, 0, 0, 270, 480); return o.toDataURL('image/jpeg', .9); });
    })); await p.close();
  }
  if (!rows.length) throw Error('给几个 html');
  const p = await b.newPage({viewport: {width: Math.max(...rows.map(r => r.length)) * 278 + 8, height: rows.length * 488 + 8}});
  await p.setContent('<body style="margin:8px 0 0 8px;background:#808080">' + rows.map(r => '<div style="height:488px;white-space:nowrap;font-size:0">' + r.map(s => `<img src="${s}" style="margin-right:8px">`).join('') + '</div>').join('')); await p.screenshot({path: out}); console.log(out); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
