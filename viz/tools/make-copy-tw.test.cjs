const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const os = require('node:os');
const path = require('node:path');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-tw-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const file = path.join(dir, 'film.HTML'), out = path.join(dir, 'film-tw.HTML');
  const source = '<html lang="zh-CN">/*FONTS-START*/const FONT_DATA=[["Sora"]];/*FONTS-END*/';
  fs.writeFileSync(file, source);
  for (const locale of ['sc', 'tc']) fs.writeFileSync(path.join(dir, locale + '.css'), '');
  function load(id) {
    if (id === 'opencc-js') return {Converter: () => text => text};
    return require(id);
  }
  load.resolve = id => path.join(dir, id.includes('-tc/') ? 'tc.css' : 'sc.css');
  const run = () => vm.runInNewContext(fs.readFileSync(require.resolve('./make-copy-tw.cjs'), 'utf8'), {
    require: load, process: {argv: ['node', 'script', file]}
  });
  return {run, file, out, source, dir};
}

test('大写 HTML 扩展名仍生成独立繁体副本', t => {
  const {run, file, out} = fixture(t);
  run();
  assert.match(fs.readFileSync(file, 'utf8'), /zh-CN/);
  assert.match(fs.readFileSync(out, 'utf8'), /zh-TW/);
});

for (const link of ['linkSync', 'symlinkSync']) {
  test('繁体副本通过 ' + link + ' 指向原稿时拒绝覆盖', t => {
    const {run, file, out, source} = fixture(t);
    fs[link](file, out);
    assert.throws(run, /overwrite/);
    assert.equal(fs.readFileSync(file, 'utf8'), source);
  });
}

test('繁体字体加载失败时保留原稿和已有副本', t => {
  const {run, file, out, source, dir} = fixture(t);
  fs.writeFileSync(out, 'previous');
  fs.unlinkSync(path.join(dir, 'tc.css'));
  assert.throws(run, /ENOENT/);
  assert.equal(fs.readFileSync(file, 'utf8'), source);
  assert.equal(fs.readFileSync(out, 'utf8'), 'previous');
});
