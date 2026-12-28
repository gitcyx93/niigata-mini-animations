// 把 viz/ 里的循环动画逐帧录成 MP4。
// 用法：node viz/tools/record.js <页面.html> <输出.mp4> [秒数，默认一个循环] [fps，默认 30]
// 页面需要提供 window.render(t) 和 window.LOOP_SECONDS，并支持 ?record 参数。
// 页面里定义了 START（视频从第几秒开始）时，从那一秒开始录一整圈。
const { chromium } = require('playwright');
const {pathToFileURL} = require('node:url');
const { spawn } = require('child_process');
const fs = require('node:fs');
const {pipeline} = require('node:stream/promises');
const {once} = require('node:events');
const path = require('path');

(async () => {
  const [src, out, secArg, fpsArg] = process.argv.slice(2);
  const secondsArg = secArg ? Number(secArg) : undefined;
  if (secondsArg !== undefined && (!Number.isFinite(secondsArg) || secondsArg <= 0))
    throw Error('Invalid duration: ' + secArg);
  const fps = fpsArg === undefined ? 30 : Number(fpsArg);
  if (!Number.isFinite(fps) || fps <= 0) throw Error('Invalid fps: ' + fpsArg);
  const browser = await chromium.launch();
  let dir;
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto(pathToFileURL(src).href + '?record');
    await page.waitForFunction('window.READY === true');
    await page.waitForFunction(() => document.fonts.status === 'loaded');
    await page.evaluate(() => {
      for (const face of document.fonts) {
        if (face.status === 'error') throw Error('Font failed to load: ' + face.family);
      }
    });
    const seconds = secondsArg ?? await page.evaluate('window.LOOP_SECONDS');
    const frames = Math.round(seconds * fps);
    if (!Number.isSafeInteger(frames) || frames < 1) throw Error('Invalid duration or fps');
    const start = await page.evaluate('window.START_SECONDS || 0');

    dir = fs.mkdtempSync(path.join(path.dirname(out), '.record-'));
    const pending = path.join(dir, path.basename(out));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', pending],
      { stdio: ['pipe', 'inherit', 'inherit'] });

    async function* images() {
      for (let i = 0; i < frames; i++) {
        const data = await page.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/png'); }, start + i / fps);
        yield Buffer.from(data.split(',')[1], 'base64');
      }
    }
    const closed = once(ff, 'close');
    const [exit, input] = await Promise.allSettled([closed, pipeline(images(), ff.stdin)]);
    if (exit.status === 'rejected') throw exit.reason;
    if (input.status === 'rejected' && input.reason.code !== 'EPIPE') throw input.reason;
    const [code, signal] = exit.value;
    if (code !== 0) throw Error(`ffmpeg exited with ${signal || code}`);
    if (input.status === 'rejected') throw input.reason;
    fs.renameSync(pending, out);
    console.log(`${out}: ${frames} frames @ ${fps}fps`);
  } finally {
    if (dir) fs.rmSync(dir, {recursive: true, force: true});
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
