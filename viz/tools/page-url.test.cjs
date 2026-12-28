const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {fileURLToPath} = require('node:url');

for (const tool of ['record.js', 'check.js']) {
  test(tool + ' 能打开带 # 和 % 的文件并启用录制模式', async () => {
    const file = path.resolve('片段#1%20.html');
    const navigation = Promise.withResolvers();
    const page = {on() {}, goto(url) { navigation.resolve(new URL(url)); return new Promise(() => {}); }};
    function load(id) {
      if (id === 'playwright') return {chromium: {launch: () => ({newPage: () => page})}};
      if (id === 'fs') return {mkdtempSync: () => path.dirname(file), copyFileSync() {}};
      return require(id);
    }
    const script = fs.readFileSync(path.join(__dirname, tool), 'utf8');
    vm.runInNewContext(script, {require: load, process: {argv: ['node', tool, file, 'out.mp4']}});
    const url = await navigation.promise;
    assert.equal(fileURLToPath(url), file);
    assert.ok(url.searchParams.has('record'));
  });
}
