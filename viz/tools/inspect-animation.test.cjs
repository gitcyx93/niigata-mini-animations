const test = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');

function inspect(...args) {
  // Stop at browser configuration so no browser or rendering is needed.
  const run = spawnSync(process.execPath, [require.resolve('./inspect-animation.cjs'), ...args], {
    encoding: 'utf8', env: {...process.env, BROWSER_ARGS: '{}'}
  });
  assert.equal(run.status, 1);
  return JSON.parse(run.stdout);
}

test('单页检查不指定输出时可以通过文件参数校验', () => {
  assert.match(inspect(__filename).errors[0].message, /BROWSER_ARGS/);
});

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

for (const link of ['symlinkSync', 'linkSync']) {
  test('报告不能通过 ' + link + ' 覆盖对照页', t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inspect-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    const base = path.join(dir, 'old.html'), out = path.join(dir, 'report.json');
    fs.writeFileSync(base, 'original');
    fs[link](base, out);
    const report = inspect(__filename, '--compare', base, '--out', out);
    assert.equal(fs.readFileSync(base, 'utf8'), 'original');
    assert.match(report.errors[0].message, /overwrite/);
  });
}

test('检查过程中报告路径变成原页硬链接也不能覆盖原页', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inspect-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const page = path.join(dir, 'film.html'), out = path.join(dir, 'report.json');
  const stub = path.join(dir, 'browser.cjs');
  fs.writeFileSync(page, 'original');
  fs.writeFileSync(stub, `
    exports.chromium = {launch() {
      require('node:fs').linkSync(process.argv[2], process.argv[4]);
      throw Error('stop before rendering');
    }};
  `);
  const run = spawnSync(process.execPath, [require.resolve('./inspect-animation.cjs'), page, '--out', out], {
    encoding: 'utf8', env: {...process.env, BROWSER_ARGS: '[]', PLAYWRIGHT_MODULE: stub}
  });
  assert.equal(run.status, 1);
  assert.equal(fs.readFileSync(page, 'utf8'), 'original');
  assert.match(run.stderr, /overwrite/);
});

test('已有普通报告可完整替换，保留检查失败的原因', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inspect-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const out = path.join(dir, 'report.json');
  fs.writeFileSync(out, 'x'.repeat(8192));
  inspect(__filename, '--out', out);
  assert.match(JSON.parse(fs.readFileSync(out, 'utf8')).errors[0].message, /BROWSER_ARGS/);
});

test('输出到空设备时仍返回检查摘要', () => {
  const summary = inspect(__filename, '--out', os.devNull);
  assert.equal(summary.report, path.resolve(os.devNull));
});
