#!/usr/bin/env node
// 出定妆稿：node tools/faces/faces.cjs --out 目录        主角 hero.png、朋友 friend.png，一张缩到三分之一的总表 all.png
// --who 只认 hero、friend（可以逗号隔开）；第一轮的 A、B、C 没有了，B 就是现在的 hero
// 加 --k 多出一张 k.png：笑从 0 到 1、头从右转到左，看中间有没有断
// 加 --turn 出转面表 turn-hero.png、turn-friend.png：左右 0 到 80 度 × 低头、平、仰头，再一行大笑；sweep.png：左转到右、低头到仰头各连着 12 格
// 加 --crops 出 crops.png：每一镜的脸裁出来放大到 600 像素高，最前面两格是定妆稿、转面表 40 度那格。镜头改过、脸挪了位置就改 CROPS
// 只看一格：--who hero --cell 0      五格依次是 0 日光侧脸 1 正面大笑 2 火光低头 3 泡汤 4 小脸原尺寸
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const CROPS = [['1 落地', 4.15, 768, 1297, 100], ['1 坐着', 4.9, 772, 1297, 100], ['3 泡汤', 13.6, 480, 440, 420], ['4 压弯', 18.5, 623, 580, 80], ['5 急转', 24.6, 594, 1085, 150], ['5 冲近', 25.1, 763, 1090, 240], ['6 隧道', 29.7, 460, 850, 420], ['7 主角', 34.6, 767, 330, 170], ['8 主角', 42.1, 340, 960, 480], ['8 朋友', 42.1, 880, 800, 420]];      // [名字, 第几秒, 脸中心 x, y, 裁多大]
(async () => {
  const out = path.resolve(opt('out', '/tmp/faces')); fs.mkdirSync(out, {recursive: true}); const html = path.join(out, 'dev.html'); execFileSync('bash', [path.join(__dirname, '../../build.sh'), 'dev', html], {stdio: 'inherit'});
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.READY || window.render', null, {timeout: 15000}).catch(() => {});
  await p.addScriptTag({path: path.join(__dirname, 'sheet.js')});
  const whos = opt('who', 'hero,friend').split(',').map(w => w === 'B' ? 'hero' : w), bad = whos.filter(w => !['hero', 'friend'].includes(w)); if (bad.length) { console.log('没有 ' + bad.join('、') + '。--who 只认 hero、friend'); process.exitCode = 1; await b.close(); return; } const cell = opt('cell') === undefined ? null : opt('cell').split(',').map(Number), save = (n, u) => fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  for (const w of whos) { const t = Date.now(); save(w, await p.evaluate(([w, c]) => FACES([w], c), [w, cell])); console.log(w, Date.now() - t, '毫秒'); }
  save('all', await p.evaluate(async ([w, c]) => { const i = new Image(); i.src = FACES(w, c); await i.decode(); const k = document.createElement('canvas'); k.width = i.width / 3; k.height = i.height / 3; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, k.width, k.height); return k.toDataURL('image/png'); }, [whos, cell]));
  if (a.includes('--k')) save('k', await p.evaluate(whos => { const c = document.createElement('canvas'); c.width = 6 * 420; c.height = whos.length * 520; const x = c.getContext('2d'), o = g; g = x; x.fillStyle = PAL.sh1; x.fillRect(0, 0, c.width, c.height); whos.forEach((w, r) => { for (let i = 0; i < 6; i++) { const k = i / 5; x.save(); x.translate(210 + i * 420, 300 + r * 520); x.scale(1.4, 1.4); HEROINE.head(w, {yaw: .5 - .2 * i, k, eye: 1 - k, mouth: k, hat: 1, swing: 1 - .4 * i, lift: k * .5}); x.restore(); } }); g = o; return c.toDataURL(); }, whos));   // 笑从 0 到 1、头从右转到左
  if (a.includes('--turn')) { for (const w of ['hero', 'friend']) save('turn-' + w, await p.evaluate(w => TURNS(w, {hat: 1, goggles: w === 'hero' ? 1 : 0}), w)); save('sweep', await p.evaluate(() => SWEEP())); }
  if (a.includes('--crops')) save('crops', await p.evaluate(c => CROPPED(c), CROPS));
  if (errs.length) { console.log('报错：\n' + errs.join('\n')); process.exitCode = 1; } await b.close(); console.log(out);
})();
