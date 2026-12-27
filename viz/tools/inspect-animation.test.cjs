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
