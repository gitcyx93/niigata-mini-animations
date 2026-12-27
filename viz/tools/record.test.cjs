const test = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('编码失败时返回非零并保留旧成片', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'record-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  fs.writeFileSync(path.join(dir, 'playwright.js'), `
    const page = {goto() {}, waitForFunction() {}, evaluate: () => 0};
    exports.chromium = {launch: () => ({newPage: () => page, close() {}})};
  `);
  fs.writeFileSync(path.join(dir, 'ffmpeg'), '#!/bin/sh\nfor arg do out=$arg; done\necho partial > "$out"\nexit 7\n', {mode: 0o700});
  const out = path.join(dir, 'movie.mp4');
  fs.writeFileSync(out, 'previous');
  const script = path.join(dir, 'record.js');
  fs.copyFileSync(require.resolve('./record.js'), script);
  const result = spawnSync(process.execPath, [script, 'page.html', out], {
    cwd: dir, encoding: 'utf8', env: {...process.env, NODE_PATH: dir, PATH: dir}
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ffmpeg.*7/);
  assert.doesNotMatch(result.stdout, /frames @/);
  assert.equal(fs.readFileSync(out, 'utf8'), 'previous');
});
