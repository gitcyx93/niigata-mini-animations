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
