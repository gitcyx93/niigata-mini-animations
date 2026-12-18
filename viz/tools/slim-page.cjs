#!/usr/bin/env node
// 给观众的播放页瘦身：删掉整片播放时一次都不会跑的代码，再压缩脚本，最后重新裁剪字体。
//
// 很多集是一版一版改出来的，页面里留着历代方案（对照用的开场、旧结尾、审片按钮的处理……）。
// 这个工具不靠人去认哪段没用，而是让浏览器自己说：
//   1. 覆盖率：?record=1 下把整片按 --fps 逐帧画一遍，再正常打开、点播放、点暂停，
//      记下每个函数、每个分支有没有执行过；
//   2. 从没被调用过的函数，函数体换成空的；从没走到过的 if / else 块，换成空块
//      （块里有 var 声明的不动，免得改变变量作用域）。事件、计时器、Promise 的回调和 catch 块
//      不动：覆盖率跑的时候没触发，不代表观众那边不会（按空格、切到后台、声音读取失败……）；
//   3. 用 terser 压缩脚本（去注释、缩短局部变量名；全局名字不动，别的脚本还要用）；
//   4. 验证：新旧两页在另一组时间点（和第 1 步错开）逐帧比像素，必须完全一样；
//      再正常打开新页点播放，不能有报错。任何一帧不一样就不写文件。
//   5. 删掉的代码里有的字不再需要字形：调用 embed-font.py --keep-series 重新裁剪字体。
// 字体数据和公共代码（FONTS / SERIES 两段）不动。
//
// 用法：node viz/tools/slim-page.cjs 页面.html [--out 输出.html] [--fps 60] [--check-fps 24] [--coverage-query nobake]
// 依赖：playwright（本机已装），acorn、terser（npm i acorn terser，或用 NODE_PATH 指到装好的地方）。
// 整片 28 秒、每秒 60 帧时，覆盖率加验证大约要 5 分钟。
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const acorn = require('acorn');
const { minify } = require('terser');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const input = args[0] && path.resolve(args[0]);
const output = input && path.resolve(opt('--out', input));
const FPS = Number(opt('--fps', 60)), CHECK_FPS = Number(opt('--check-fps', 24));
const CACHE = opt('--coverage-cache');
// 量覆盖率时加在网址后面的参数。页面在后台预先画好所有东西的（比如弥彦的背景层），要用它关掉，
// 否则用不到的东西也在后台执行过，看不出来没用：node slim-page.cjs 页面.html --coverage-query nobake
const COV_QUERY = opt('--coverage-query', '');                 // 覆盖率存到文件，反复试的时候不用每次重跑
const NO_PRUNE = args.includes('--no-prune'), NO_MINIFY = args.includes('--no-minify');   // 查问题时分开试

// 页面里的普通 <script>…</script>（不带 src、不带 type 的）
function scripts(html) {
  const out = [], re = /<script>([\s\S]*?)<\/script>/g; let m;
  while ((m = re.exec(html))) out.push({ start: m.index + 8, end: m.index + 8 + m[1].length, src: m[1] });
  return out;
}
const skip = s => /FONTS-START|SERIES-START/.test(s.src) || s.src.length < 2000;

async function open(browser, file, query) {
  const p = await browser.newPage({ viewport: { width: 540, height: 960 } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + file + query);
  await p.waitForFunction(() => window.READY, null, { timeout: 90000 });
  return { p, errors };
}

async function playBriefly(p) {
  await p.waitForTimeout(1500);
  const cover = await p.$('#tap-play:not([hidden])');
  if (cover) await cover.click(); else await p.click('canvas');
  await p.waitForTimeout(4000);
  await p.click('canvas');
  await p.waitForTimeout(500);
}

// 第 1 步：覆盖率。返回 Map(脚本源码 → [{run,start,end,count}])
async function coverage(browser, file) {
  const ranges = new Map();
  for (const mode of ['record', 'play']) {
    const p0 = await browser.newPage({ viewport: { width: 540, height: 960 } });
    await p0.coverage.startJSCoverage({ resetOnNavigation: false, reportAnonymousFunctions: true });
    const q = [mode === 'record' ? 'record=1' : '', COV_QUERY].filter(Boolean).join('&');
    await p0.goto('file://' + file + (q ? '?' + q : ''));
    await p0.waitForFunction(() => window.READY, null, { timeout: 90000 });
    if (mode === 'record') {
      const D = await p0.evaluate(() => window.LOOP_SECONDS || 0);
      if (!D) throw new Error('页面没有 window.LOOP_SECONDS，不知道片长');
      await p0.evaluate(([n, fps]) => { for (let i = 0; i < n; i++) render(i / fps); }, [Math.floor(D * FPS), FPS]);
      console.log(`覆盖率：片长 ${D} 秒，画了 ${Math.floor(D * FPS)} 帧`);
    } else await playBriefly(p0);
    for (const e of await p0.coverage.stopJSCoverage()) {
      const list = ranges.get(e.source) || [];
      for (const f of e.functions) for (const r of f.ranges) list.push({ run: mode, start: r.startOffset, end: r.endOffset, count: r.count });
      ranges.set(e.source, list);
    }
    await p0.close();
  }
  return ranges;
}

// 第 2 步：按覆盖率改一段脚本
function prune(src, list) {
  // V8 只在一段代码的执行次数和外层不同时才单独报它，所以不能把两次运行的区间按位置相加：
  // 每次运行分开看，一段代码在每一次运行里都没执行过，才算没用。
  const runs = [...new Set(list.map(r => r.run))].map(run => list.filter(r => r.run === run));
  const deadIn = (rs, s, e) => {
    let inner = null;                                   // 包住这段代码的最里层区间
    for (const r of rs) if (r.start <= s && e <= r.end && (!inner || r.end - r.start < inner.end - inner.start)) inner = r;
    if (!inner || inner.count) return false;
    return !rs.some(r => r.count && r.start < e && r.end > s && r.start >= inner.start && r.end <= inner.end);
  };
  const dead = (s, e) => runs.length >= 2 && runs.every(rs => deadIn(rs, s, e));
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
  const edits = [];
  const hasVar = node => { let found = false; walk(node, n => { if (n.type === 'VariableDeclaration' && n.kind === 'var') found = true; return !/Function/.test(n.type) || n === node; }); return found; };
  walk(ast, (node, parent, key) => {
    if (/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(node.type)) {
      if (isCallback(node, parent, key)) return false;  // 回调整个不动，里面的分支也不删
      if (dead(node.body.start, node.body.end)) {
        if (node.body.type === 'BlockStatement') { if (node.body.end - node.body.start > 2) edits.push([node.body.start, node.body.end, '{}']); }
        else edits.push([node.body.start, node.body.end, 'void 0']);
        return false;                                   // 里面的不用再看
      }
    }
    const branch = parent && parent.type === 'IfStatement' && (key === 'consequent' || key === 'alternate');
    if (branch && dead(node.start, node.end) && !hasVar(node)) {
      const empty = node.type === 'BlockStatement' ? '{}' : ';';
      if (src.slice(node.start, node.end) !== empty) edits.push([node.start, node.end, empty]);
      return false;
    }
    return true;
  });
  edits.sort((a, b) => b[0] - a[0]);
  let out = src, removed = 0;
  for (const [s, e, t] of edits) { out = out.slice(0, s) + t + out.slice(e); removed += e - s - t.length; }
  return { out, removed, edits: edits.length, list: edits };
}

// 事件、计时器、Promise 的回调：覆盖率跑的时候没触发，不代表观众那边不会触发（按空格、切到后台、声音读取失败……），一律保留
const CALLBACK_CALLS = /^(addEventListener|then|catch|finally|setTimeout|setInterval|requestAnimationFrame|requestIdleCallback|queueMicrotask)$/;
function isCallback(node, parent, key) {
  if (!parent) return false;
  if (parent.type === 'CallExpression' && key === 'arguments') {
    const c = parent.callee;
    const name = c.type === 'MemberExpression' ? (c.property.name || c.property.value) : c.name;
    return CALLBACK_CALLS.test(name || '') || name === 'Promise';
  }
  if (parent.type === 'NewExpression' && key === 'arguments') return true;          // new Promise(…)、new MutationObserver(…)
  if (parent.type === 'AssignmentExpression' && key === 'right' && parent.left.type === 'MemberExpression')
    return /^on/.test(parent.left.property.name || '');                             // x.onclick = …
  if (parent.type === 'Property' && key === 'value') return /^on/.test(parent.key.name || parent.key.value || '');
  return false;
}

function walk(node, visit, parent = null, key = null) {
  if (!node || typeof node.type !== 'string') return;
  if (visit(node, parent, key) === false) return;
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && walk(c, visit, node, k));
    else if (v && typeof v.type === 'string') walk(v, visit, node, k);
  }
}

// 第 4 步：逐帧像素
async function frameHashes(browser, file, times) {
  const { p, errors } = await open(browser, file, '?record=1');
  const hashes = await p.evaluate(ts => {
    const c = document.querySelector('canvas'), g = c.getContext('2d');
    return ts.map(t => {
      render(t);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let h1 = 2166136261, h2 = 0;
      for (let i = 0; i < d.length; i += 1) { h1 = Math.imul(h1 ^ d[i], 16777619); h2 = (h2 + d[i] * (i % 251 + 1)) | 0; }
      return (h1 >>> 0).toString(16) + ':' + (h2 >>> 0).toString(16);
    });
  }, times);
  await p.close();
  return { hashes, errors };
}

module.exports = { prune, scripts, skip };
if (require.main === module) (async () => {
  const t0 = Date.now();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(input, 'utf8'), inputSize = fs.statSync(input).size;
  let cov;
  if (CACHE && fs.existsSync(CACHE)) cov = new Map(JSON.parse(fs.readFileSync(CACHE, 'utf8')));
  else { cov = await coverage(browser, input); if (CACHE) fs.writeFileSync(CACHE, JSON.stringify([...cov])); }

  let out = html, before = 0, after = 0;
  for (const s of scripts(html).reverse()) {          // 从后往前改，前面的位置不变
    if (skip(s)) continue;
    const list = cov.get(s.src);
    if (!list) throw new Error('覆盖率里找不到这段脚本：' + s.src.slice(0, 60));
    const { out: pruned, removed, edits } = NO_PRUNE ? { out: s.src, removed: 0, edits: 0 } : prune(s.src, list);
    const min = NO_MINIFY ? { code: pruned } : await minify(pruned, { compress: { passes: 2, toplevel: false }, mangle: { toplevel: false }, format: { comments: false } });
    before += s.src.length; after += min.code.length;
    console.log(`脚本 ${(s.src.length / 1024).toFixed(0)} KB：删掉 ${edits} 处没执行过的代码（${(removed / 1024).toFixed(0)} KB），压缩后 ${(min.code.length / 1024).toFixed(0)} KB`);
    out = out.slice(0, s.start) + '\n' + min.code + '\n' + out.slice(s.end);
  }
  const tmp = output + '.slim-check.html';
  fs.writeFileSync(tmp, out);

  // 验证：错开覆盖率用过的时间点
  const D = await (async () => { const { p } = await open(browser, input, '?record=1'); const d = await p.evaluate(() => window.LOOP_SECONDS); await p.close(); return d; })();
  const times = [0]; for (let i = 0; i < D * CHECK_FPS; i++) times.push((i + 0.37) / CHECK_FPS);
  times.push(D - 0.004);
  const [a, b] = await Promise.all([frameHashes(browser, input, times), frameHashes(browser, tmp, times)]);
  const diff = times.filter((t, i) => a.hashes[i] !== b.hashes[i]);
  const { p, errors } = await open(browser, tmp, '');
  await playBriefly(p); await p.close();
  await browser.close();
  if (diff.length) {                                   // 不一样的帧连成几段报出来
    const runs = []; for (const t of diff) { const r = runs[runs.length - 1]; if (r && t - r[1] < 1.5 / CHECK_FPS) r[1] = t; else runs.push([t, t]); }
    console.log('不一样的时间段：' + runs.map(([x, y]) => x.toFixed(2) + '–' + y.toFixed(2)).join('，'));
  }
  const bad = diff.length || b.errors.length || errors.length;
  console.log(`验证：${times.length} 帧，不一样的 ${diff.length} 帧${diff.length ? '（' + diff.slice(0, 8).map(t => t.toFixed(3)).join(', ') + '…）' : ''}；报错 ${[...b.errors, ...errors].join(' | ') || '无'}`);
  if (bad) { console.error('验证没通过，没有写文件。检查用的页面留在 ' + tmp); process.exit(1); }
  fs.renameSync(tmp, output);
  execFileSync('python3', [path.join(__dirname, 'embed-font.py'), output, '--keep-series'], { stdio: 'inherit' });
  console.log(`脚本 ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB；文件 ${(inputSize / 1024).toFixed(0)} KB → ${(fs.statSync(output).size / 1024).toFixed(0)} KB；用时 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
})().catch(e => { console.error(e); process.exit(1); });
