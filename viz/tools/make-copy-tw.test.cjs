const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('大写 HTML 扩展名仍生成独立繁体副本', () => {
  const writes = new Map();
  const source = '<html lang="zh-CN">/*FONTS-START*/const FONT_DATA=[["Sora"]];/*FONTS-END*/';
  function load(id) {
    if (id === 'opencc-js') return {Converter: () => text => text};
    if (id === 'node:fs') return {
      readFileSync: file => file.endsWith('.css') ? '' : source,
      writeFileSync: (file, html) => writes.set(require('node:path').basename(file), html)
    };
    return require(id);
  }
  load.resolve = id => id;
  vm.runInNewContext(fs.readFileSync(require.resolve('./make-copy-tw.cjs'), 'utf8'), {
    require: load, process: {argv: ['node', 'script', 'film.HTML']}
  });
  assert.match(writes.get('film.HTML'), /zh-CN/);
  assert.match(writes.get('film-tw.HTML'), /zh-TW/);
});
