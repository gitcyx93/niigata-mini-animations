const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function player() {
  const html = fs.readFileSync(path.resolve(__dirname, '../../output/autumn/yahiko-v25-sound-review/listen.html'), 'utf8');
  const video = Object.assign(new EventTarget(), {
    currentTime: 12, paused: false,
    pause() { this.paused = true; },
    play() { this.paused = false; },
    load() { this.currentTime = 0; }
  });
  const choices = ['01-A-air', '03-C-ropeway'].map(id => ({dataset: {id}, setAttribute() {}}));
  const jump = {dataset: {time: '9.3'}};
  const solo = Object.assign(new EventTarget(), {pause() {}});
  const status = {};
  const document = {
    querySelector: key => key === 'video' ? video : key === '#status' ? status : {},
    querySelectorAll: key => ({audio: [solo], '[data-id]': choices, '[data-time]': [jump]})[key]
  };
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], {document});
  choices[0].onclick();
  return {video, choices, jump, solo, status};
}

test('切换方案还没加载完又切一次，保留原进度和播放状态', () => {
  const {video, choices} = player();
  choices[1].onclick();
  video.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(video.currentTime, 12);
  assert.equal(video.paused, false);
});

test('切换方案后立即选片段，迟到的加载事件不能改回旧进度', () => {
  const {video, jump} = player();
  jump.onclick();
  video.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(video.currentTime, 9.3);
});

test('切换方案后开始听单轨，加载完不能抢播', () => {
  const {video, solo} = player();
  solo.dispatchEvent(new Event('play'));
  video.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(video.paused, true);
});

test('上一方案的播放请求迟到失败不能改写当前方案状态', async () => {
  const {video, choices, jump, status} = player();
  const old = Promise.withResolvers();
  video.play = () => old.promise;
  jump.onclick();
  choices[1].onclick();
  const current = status.textContent;
  old.reject(Error('old failure'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(status.textContent, current);
});

test('切换后在原生控件播放再暂停，加载完仍停在原进度', () => {
  const {video} = player();
  video.play();
  video.dispatchEvent(new Event('play'));
  video.pause();
  video.dispatchEvent(new Event('pause'));
  video.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(video.currentTime, 12);
  assert.equal(video.paused, true);
});

test('视频读取失败后，片段播放请求失败不能覆盖读取提示', async () => {
  const {video, jump, status} = player();
  const request = Promise.withResolvers();
  video.play = () => request.promise;
  jump.onclick();
  video.error = {code: 4};
  video.dispatchEvent(new Event('error'));
  const failure = status.textContent;
  assert.match(failure, /读取失败/);
  request.reject(Error('unsupported source'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(status.textContent, failure);
});
