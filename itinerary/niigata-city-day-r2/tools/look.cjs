#!/usr/bin/env node
// 看画面：拼一份预览版，渲出一张多格图。
// node tools/look.cjs --scene 3 --out /tmp/x            这一镜均匀取 8 格
// node tools/look.cjs --times 9.6,10,10.4 --out /tmp/x --scale .5    指定全片时刻（秒）
// 其他：--n 格数  --notext 不画字  --thumb 缩到拇指大小（查视觉焦点）
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, has = k => a.includes('--' + k);
(async () => {
  const out = path.resolve(opt('out', '/tmp/look')); fs.mkdirSync(out, {recursive: true});
  const html = path.join(out, 'dev.html'); execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'});
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.READY || window.render', null, {timeout: 15000}).catch(() => {});
  if (errs.length) { console.log('页面加载就报错：\n' + errs.join('\n')); await b.close(); process.exit(1); }
  const r = await p.evaluate(({scene, times, n, scale, notext}) => {
    window.NOTEXT = notext;
    if (!times) { const i = scene, A = CUT[i], B = CUT[i + 1]; times = Array.from({length: n}, (_, k) => A + (B - A) * (k + .5) / n); }
    const c = document.getElementById('c'), w = Math.round(1080 * scale), h = Math.round(1920 * scale), cols = Math.min(times.length, scale > .4 ? 3 : 8), o = document.createElement('canvas');
    o.width = cols * w; o.height = Math.ceil(times.length / cols) * h; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; const ms = [];
    times.forEach((t, k) => { const s = performance.now(); render(t); c.getContext('2d').getImageData(0, 0, 1, 1); ms.push(+(performance.now() - s).toFixed(1)); const X = (k % cols) * w, Y = Math.floor(k / cols) * h; x.drawImage(c, X, Y, w, h); x.fillStyle = '#f33'; x.font = '14px sans-serif'; x.fillText(t.toFixed(2), X + 5, Y + h - 6); });
    return {png: o.toDataURL('image/png'), ms, times};
  }, {scene: +opt('scene', 0), times: opt('times') ? opt('times').split(',').map(Number) : null, n: +opt('n', 8), scale: has('thumb') ? .09 : +opt('scale', .25), notext: has('notext')});
  const f = path.join(out, opt('name', 'sheet') + '.png'); fs.writeFileSync(f, Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(f, '\n每格毫秒', r.ms.join(' ')); if (errs.length) { console.log('报错：\n' + errs.join('\n')); process.exitCode = 1; }
  await b.close();
})();
