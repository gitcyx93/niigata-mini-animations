#!/usr/bin/env node
// 动作时刻表：从页面代码里算出片长、每镜每段路的起止、每个动作的时刻、每一格的镜头位置，写成 moments.json，给声音用
// 在片子的文件夹里 node ../tools/moments.cjs [html]    不给 html 就照 src 现拼一份来读。build.sh 出正式版时会自己跑一遍；check.cjs 会查 moments.json 是不是最新的
// 不开浏览器：时刻都是算出来的，和画出来的样子无关，所以给页面一张什么都不画的假画布就够了
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), {film, dev, hook, run} = require('./page.cjs'), FILE = () => path.join(film(), 'moments.json');
const NOTE = [
  '由 tools/moments.cjs 从画面代码里导出，不要手改。时间都是秒。',
  'scenes、links 的 start、end 是全片时间。moments 的 at、end 从它写的那一镜（scene）或那段路（link）开始算；一下子的事 end 是 null。',
  '编号（id）定了就不改。drawn 是 false 的，画面里没有这个动作，时刻是推出来的。',
  'camera.frames 第 i 行是 i / fps 秒的镜头 [x, y, z]，厘米，x 往右、y 往上、z 往前。每一镜、每段路各用自己的坐标，换段的那一格数字会跳，画面不跳：算快慢时不要跨段相减。',
];
function read(html) {
  let reading = false; const px = (width, height) => ({width, height, data: new Uint8ClampedArray(width * height * 4)}), no = what => { if (reading) throw Error(`时刻表用到了${what}，这里没有真画布，算不准。把那个数改成写在代码里的`); };
  const nop = () => new Proxy({}, {get: () => () => {}}), own = {getImageData: (x, y, w, h) => { no('画面上的颜色'); return px(w, h); }, createImageData: (w, h) => w.data ? px(w.width, w.height) : px(w, h), measureText: s => { no('字的宽度'); return {width: s.length * 10}; }};
  const canvas = () => { const c = {width: 300, height: 150, style: {}, addEventListener() {}}, x = new Proxy({canvas: c, ...own}, {get: (o, k) => k in o ? o[k] : nop, set: (o, k, v) => (o[k] = v, true)}); c.getContext = () => x; return c; };
  const w = {console, URLSearchParams, performance, Path2D: class { constructor() { return nop(); } }, DOMMatrix: class {}, Image: class {}, FontFace: class { load() { return Promise.resolve(this); } },
    ImageData: class { constructor(d, w, h) { return typeof d === 'number' ? px(d, w) : {data: d, width: w, height: h || d.length / 4 / w}; } }, requestAnimationFrame() {}, setTimeout() {}, addEventListener() {}, location: {search: '?record=1'},
    document: {getElementById: canvas, createElement: canvas, addEventListener() {}, documentElement: {lang: 'zh-CN'}, fonts: {add() {}}}};
  w.window = w; vm.createContext(w); for (const m of fs.readFileSync(html, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1] + '\n;if (typeof boot === "function") boot = () => {};', w);      // 只要代码，不开播
  vm.runInContext(hook(), w); reading = true;
  return JSON.parse(vm.runInContext(`JSON.stringify({...momentsAll(), note: typeof MOMENTS_NOTE === 'undefined' ? [] : MOMENTS_NOTE})`, w));
}
function format(d) {
  const J = v => JSON.stringify(v), row = o => '{' + Object.entries(o).map(([k, v]) => `${J(k)}: ${Array.isArray(v) ? '[' + v.map(J).join(', ') + ']' : J(v)}`).join(', ') + '}', list = a => '[\n' + a.map(o => '    ' + row(o)).join(',\n') + '\n  ]';
  const F = d.camera.frames.map(J), sec = []; for (let i = 0; i < F.length; i += d.camera.fps) sec.push('      ' + F.slice(i, i + d.camera.fps).join(','));      // 一行一秒
  return `{\n  "说明": [\n${[...NOTE.slice(0, 3), ...d.note, NOTE[3]].map(s => '    ' + J(s)).join(',\n')}\n  ],\n  "length": ${d.length},\n  "scenes": ${list(d.scenes)},\n  "links": ${list(d.links)},\n  "moments": ${list(d.moments)},\n  "camera": {\n    "fps": ${d.camera.fps},\n    "frames": [\n${sec.join(',\n')}\n    ]\n  }\n}\n`;
}
// 和存着的那份比，返回不一样的地方；空的就是最新
function stale(d) {
  if (!fs.existsSync(FILE())) return ['还没有 moments.json']; const now = format(d), was = fs.readFileSync(FILE(), 'utf8'); if (now === was) return [];
  let o; try { o = JSON.parse(was); } catch (e) { return ['moments.json 读不出来']; }
  const out = [], n = JSON.parse(now), key = a => new Map(a.map(m => [m.id || ('scene' in m ? '镜 ' + m.scene : '路 ' + m.link), JSON.stringify(m)]));
  if (o.length !== n.length) out.push(`片长 ${o.length} → ${n.length}`);
  for (const f of ['scenes', 'links', 'moments']) { const A = key(o[f] || []), B = key(n[f]); for (const [k, v] of B) if (A.get(k) !== v) out.push(A.has(k) ? `${k} 变了：${A.get(k)} → ${v}` : `多了 ${k}`); for (const k of A.keys()) if (!B.has(k)) out.push(`少了 ${k}`); }
  if (JSON.stringify(o.camera) !== JSON.stringify(n.camera)) out.push('镜头位置变了'); return out.length ? out : ['排版或说明变了'];
}
module.exports = {read, format, stale};
if (require.main === module) run(async () => {
  const tmp = process.argv[2] ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'moments-'));
  try {
    const d = read(tmp ? dev(path.join(tmp, 'dev.html')) : path.resolve(process.argv[2])), diff = stale(d); fs.writeFileSync(FILE(), format(d));
    console.log(`moments.json：${d.length} 秒，${d.moments.length} 个动作，${d.camera.frames.length} 格镜头`); console.log(diff.length ? '和上一份比：\n- ' + diff.slice(0, 40).join('\n- ') : '和上一份一样'); if (diff.some(x => x.startsWith('少了'))) console.log('有编号不见了：声音那边要跟着改，先确认是不是故意的');
  } finally { if (tmp) fs.rmSync(tmp, {recursive: true}); }
});
