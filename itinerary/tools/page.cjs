// 几个工具共用：读参数、认片子、拼预览版、开页面
const fs = require('fs'), os = require('os'), path = require('path'), {execFileSync} = require('child_process'), a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, has = k => a.includes('--' + k);
// 当前文件夹就是要查的那部片子
function film() { const d = process.cwd(); if (!fs.existsSync(path.join(d, 'src/plan.js'))) throw Error('先进到片子的文件夹再跑，比如 cd itinerary/myoko-ski-6d'); return d; }
function outDir(name) { const d = path.resolve(opt('out', path.join(os.tmpdir(), name))); fs.mkdirSync(d, {recursive: true}); return d; }
function dev(html) { execFileSync('bash', [path.join(film(), 'build.sh'), 'dev', html], {stdio: 'inherit'}); return html; }
const launch = () => require('playwright').chromium.launch({executablePath: process.env.BROWSER_EXE || undefined});
// 逐帧模式打开，等字体装好。errs 里是页面报的错，加载时就报错的话不等了
async function open(b, html) {
  const p = await b.newPage({viewport: {width: 540, height: 960}}), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.resolve(html) + '?record=1'); if (!errs.length) await p.waitForFunction('window.READY', null, {timeout: 60000}); return {p, errs};
}
// 只有一部片子要跟工具说的话，写在那部的 tools.js（可以没有）：MOMENTS_NOTE、textBoxes、DARK_INK
const hook = () => { const f = path.join(film(), 'tools.js'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
const run = main => main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = {opt, has, film, outDir, dev, launch, open, hook, run, args: a};
