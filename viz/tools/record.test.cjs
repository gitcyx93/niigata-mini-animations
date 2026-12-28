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
    global.document = {fonts: [{family: 'Unused', status: 'unloaded'}]};
    const page = {goto() {}, waitForFunction() {}, evaluate(arg, time) {
      if (typeof arg === 'string') return 0;
      return time === undefined ? arg() : 'stub,YQ==';
    }};
    exports.chromium = {launch: () => ({newPage: () => page, close() {}})};
  `);
  fs.writeFileSync(path.join(dir, 'ffmpeg'), '#!/bin/sh\nread ignored\nfor arg do out=$arg; done\necho partial > "$out"\nexit 7\n', {mode: 0o700});
  const out = path.join(dir, 'movie.mp4');
  fs.writeFileSync(out, 'previous');
  const script = path.join(dir, 'record.js');
  fs.copyFileSync(require.resolve('./record.js'), script);
  const result = spawnSync(process.execPath, [script, 'page.html', out, '0.033'], {
    cwd: dir, encoding: 'utf8', env: {...process.env, NODE_PATH: dir, PATH: dir}
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ffmpeg.*7/);
  assert.doesNotMatch(result.stdout, /frames @/);
  assert.equal(fs.readFileSync(out, 'utf8'), 'previous');
});

test('无效时长不能回退成整圈或进入无限录制', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'duration-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  fs.copyFileSync(require.resolve('./record.js'), path.join(dir, 'record.js'));
  fs.writeFileSync(path.join(dir, 'playwright.js'), `
    exports.chromium = {launch() { throw Error('unexpected browser launch'); }};
  `);
  for (const seconds of ['2s', 'Infinity', '-1']) {
    const run = spawnSync(process.execPath, ['record.js', 'page.html', 'out.mp4', seconds], {
      cwd: dir, encoding: 'utf8', env: {...process.env, NODE_PATH: dir}
    });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /Invalid duration/);
  }
});

test('页面已就绪但字体加载失败时不能进入编码', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'record-font-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  fs.copyFileSync(require.resolve('./record.js'), path.join(dir, 'record.js'));
  fs.writeFileSync(path.join(dir, 'playwright.js'), `
    global.document = {fonts: [{family: 'Broken', status: 'error'}]};
    const page = {goto() {}, waitForFunction() {}, evaluate(arg) {
      if (typeof arg === 'string') return 0;
      return arg();
    }};
    exports.chromium = {launch: () => ({newPage: () => page, close() {}})};
  `);
  const run = spawnSync(process.execPath, ['record.js', 'page.html', 'out.mp4', '1'], {
    cwd: dir, encoding: 'utf8', env: {...process.env, NODE_PATH: dir, PATH: dir}
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /font.*Broken/i);
});
