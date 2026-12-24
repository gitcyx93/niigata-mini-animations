#!/usr/bin/env node
// 导出动作时刻表给声音用：node tools/moments.cjs   写出 moments.json；加 --check 只查是不是最新、画面代码有没有漏登记
// 各场在自己的文件里登记：shot(编号, {…, moments(){ return [[编号, 是什么, 起, 止, {别的}], …]; }})
//   起止是进入本场后的秒数 u，用画动画的同一个常量或函数算，不另抄；一下子的事止写 null。
//   别的里可以写 who（谁）、x（0 左 1 右，左右声道用）、near（0 远 1 近，响度用）、n（几只、几粒）、drawn: false（画面里看不见，是推出来的）
const {chromium} = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), {execFileSync} = require('child_process');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fuyu-')), html = path.join(dir, 'dev.html'), out = path.join(__dirname, '../moments.json');
  execFileSync('bash', [path.join(__dirname, '../build.sh'), 'dev', html], {stdio: 'inherit'});
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 540, height: 960}}); await p.goto('file://' + html + '?record=1'); await p.waitForFunction('window.READY');
  const r = await p.evaluate(() => {
    const names = ['清晨瓢湖', '雪田', '喂食', '月冈', '天黑瓢湖'], r3 = v => v === null || v === undefined ? null : +v.toFixed(3), seen = new Set(), moments = [], miss = [];
    names.forEach((_, i) => { const f = SCN[i].moments; if (!f) { miss.push(i); return; }
      for (const [id, what, a, z, more] of f()) {
        if (!Number.isFinite(a) || z != null && !(z >= a)) throw Error(`${id} 的时刻不对（${a}，${z}）`); if (seen.has(id)) throw Error(`编号 ${id} 重了`); seen.add(id);
        const t = CUT[i] + a; if (t < 0 || t >= T) throw Error(`${id} 在片子外面`);
        moments.push({id, scene: i, what, start: r3(t), end: z == null ? null : r3(CUT[i] + z), ...more}); } });
    moments.sort((x, y) => x.start - y.start);
    const what = {sky: '镜头抬向天空再落下，中间一队 9 只白鸟往右飞过', trees: '横移，近处的雪杉扫过去', water: '镜头沉到水面下，再从另一片水抬起来'};
    return {miss, data: {length: T, loop: true, unit: '秒，从全片开头算', scenes: names.map((name, i) => ({scene: i, name, start: CUT[i], end: CUT[i + 1]})),
      transitions: LINK.map((k, i) => ({from: i, to: i + 1, kind: k, what: what[k], start: r3(CUT[i + 1] - HALF), middle: CUT[i + 1], end: r3(CUT[i + 1] + HALF)})), moments}};
  });
  await b.close(); fs.rmSync(dir, {recursive: true}); const s = JSON.stringify(r.data, null, 1) + '\n';
  if (r.miss.length) console.log('还没登记的场：' + r.miss.join('、'));
  if (process.argv.includes('--check')) { const ok = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === s; console.log(ok ? '是最新的' : '不是最新的，跑一遍 node tools/moments.cjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(out, s); console.log(`moments.json：${r.data.moments.length} 个动作，${r.data.transitions.length} 段转场`);
})().catch(e => { console.error(e.message); process.exit(1); });
