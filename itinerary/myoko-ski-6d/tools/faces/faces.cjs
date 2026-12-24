#!/usr/bin/env node
// 出定妆稿：node tools/faces/faces.cjs --out 目录        三个人各一张大图（A.png B.png C.png），一张缩到三分之一的总表 all.png
// 加 --k 多出一张 k.png：笑从 0 到 1、头从右转到左，看中间有没有断
// 只看一格：--who A --cell 0      五格依次是 0 日光侧脸 1 正面大笑 2 火光低头 3 泡汤 4 小脸原尺寸
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  const out = path.resolve(opt('out', '/tmp/faces')); fs.mkdirSync(out, {recursive: true}); const html = path.join(out, 'dev.html'); execFileSync('bash', [path.join(__dirname, '../../build.sh'), 'dev', html], {stdio: 'inherit'});
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.READY || window.render', null, {timeout: 15000}).catch(() => {});
  for (const f of ['face.js', 'sheet.js']) await p.addScriptTag({path: path.join(__dirname, f)});
  const whos = opt('who', 'A,B,C').split(','), cell = opt('cell') === undefined ? null : opt('cell').split(',').map(Number), save = (n, u) => fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  for (const w of whos) { const t = Date.now(); save(w, await p.evaluate(([w, c]) => FACES([w], c), [w, cell])); console.log(w, Date.now() - t, '毫秒'); }
  save('all', await p.evaluate(async ([w, c]) => { const i = new Image(); i.src = FACES(w, c); await i.decode(); const k = document.createElement('canvas'); k.width = i.width / 3; k.height = i.height / 3; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, k.width, k.height); return k.toDataURL('image/png'); }, [whos, cell]));
  if (a.includes('--k')) save('k', await p.evaluate(whos => { const c = document.createElement('canvas'); c.width = 6 * 420; c.height = whos.length * 520; const x = c.getContext('2d'), o = g; g = x; x.fillStyle = PAL.sh1; x.fillRect(0, 0, c.width, c.height); whos.forEach((w, r) => { for (let i = 0; i < 6; i++) { const k = i / 5; x.save(); x.translate(210 + i * 420, 300 + r * 520); x.scale(1.4, 1.4); HEROINE.head(w, {yaw: .5 - .2 * i, k, eye: 1 - k * .95, mouth: k, hat: 1, scale: 1.4}); x.restore(); } }); g = o; return c.toDataURL(); }, whos));   // 笑从 0 到 1、头从右转到左
  if (errs.length) { console.log('报错：\n' + errs.join('\n')); process.exitCode = 1; } await b.close(); console.log(out);
})();
