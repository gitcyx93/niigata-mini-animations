// ======== 合成、衔接、文字。只有总筹划改 ========
const canvasOf = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const bufA = canvasOf(), bufB = canvasOf();
const sceneAt = t => { let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1]) i++; return i; };
const clean = ctx => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.lineWidth = 1; ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.filter = 'none'; };
function paint(ctx, i, t) { clean(ctx); TGT = g = ctx; g.save(); SCN[i].draw(t - CUT[i], t); g.restore(); clean(ctx); }
const skyTop = L => mix3(mix3(L.top, [8, 14, 34], .3), L.top, .385);       // drawSky 画在最上面一行的颜色
function fillV(y0, y1, c0, c1) { if (y1 <= y0) return; const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, css(c0)); q.addColorStop(1, css(c1)); g.fillStyle = q; g.fillRect(0, y0, W, y1 - y0); }
let GROVE = null;                                                          // 雪杉林只画一次，存成一张图，之后贴上去
function grove(gap, c, L) {
  if (GROVE) return GROVE; const keep = g, o = document.createElement('canvas'); o.width = gap + 1600; o.height = H; g = o.getContext('2d'); g.translate(800, 0); fillV2(120, gap - 240, c); KIT.night(.12);
  for (let r = 0; r < 3; r++) for (let j = 0; j < 8 - r; j++) KIT.cedarK(-40 + j * (170 + r * 30) + 60 * rnd(j, r + 9), 1500 + r * 330, 1500 + r * 260 + 260 * rnd(j, r), j + r * 11);
  g = keep; return GROVE = o;
}
function join(k, i, t, main) {                                             // k：0 → 1；第 i 场接到第 i + 1 场
  const kind = LINK[i], first = k < .5, e = first ? ease(k * 2) : 1 - ease(k * 2 - 1);
  const La = SCN[i].light(t), Lb = SCN[i + 1].light(t);
  if (kind === 'trees') {
    paint(bufA.getContext('2d'), i, t); paint(bufB.getContext('2d'), i + 1, t); clean(main); g = main;
    // 林子近，走得快；两边的景远，走得慢。林子中线左边是前一场，右边是后一场
    const gap = 1200, M = 800, e2 = lerp(ease(k), k, .4), x = lerp(W + M, -gap - M, e2), mid = x + gap / 2;
    const side = (b, dx, x0, x1) => { if (x1 <= 0 || x0 >= W) return; g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, H); g.clip(); g.drawImage(b, dx, 0); g.restore(); };
    fillV2(0, W, mix3(La.dark, [18, 32, 44], .5)); const lag = d => d > 0 ? d * d / (d + 500) * .5 : 0;      // 树盖住画面边上以后，后面的景才开始挪，不露边
    side(bufA, -lag(W - 250 - x), -10, mid); side(bufB, lag(x + gap - 250), mid, W + 10);
    g.drawImage(grove(gap, mix3(La.dark, [18, 32, 44], .5), La), x - M, 0);
    return;
  }
  const n = first ? i : i + 1, up = kind === 'sky' ? 1 : -1, off = Math.round(e * (H + 800)) * up, buf = bufA;
  paint(buf.getContext('2d'), n, t); clean(main); g = main; g.drawImage(buf, 0, off);
  if (kind === 'sky') { const mid = mix3(skyTop(La), skyTop(Lb), .5); const c = skyTop(first ? La : Lb); if (off > 0) { fillV2(0, W, mid, Math.max(0, off - 800)); fillV(off - 800, off + 1, mid, c); }
    skein(t, mixL(La, Lb, ease(k)), lerp(.12, .88, k), lerp(1150, 860, k), .34, 9, 700 + i); }
  else {                                                                   // 水：接着画面最底下一行的颜色往下深，沉到一半时两片水的颜色正好相同
    const mid = mix3(SCN[i].deep, SCN[i + 1].deep, .5), y = H + off; if (y >= H) return;
    ONE.drawImage(buf, 0, H - 6, W, 6, 0, 0, 1, 1); const d = ONE.getImageData(0, 0, 1, 1).data; fillV3(y - 1, y + 800, [d[0], d[1], d[2]], mid);
    const q = g.createLinearGradient(0, y - 260, 0, y), c = [d[0], d[1], d[2]]; q.addColorStop(0, css(c, 0)); q.addColorStop(1, css(c, clamp(e * 12))); g.fillStyle = q; g.fillRect(0, y - 260, W, 260);
  }
}
const ONE = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c.getContext('2d', {willReadFrequently: true}); })();
function fillV3(y0, y1, a, b) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, css(a)); q.addColorStop(1, css(b)); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); }
function fillV2(x, w, c, h = H) { g.fillStyle = css(c); g.fillRect(x, 0, w, h); }
function render(time) {
  const t = wrap(time, T), main = cv.getContext('2d'); prepTitle(t);
  let j = -1; for (let i = 0; i < LINK.length; i++) if (Math.abs(t - CUT[i + 1]) < HALF) j = i;
  if (j >= 0) join((t - CUT[j + 1] + HALF) / (2 * HALF), j, t, main); else paint(main, sceneAt(t), t);
  clean(main); TGT = g = main; const i = sceneAt(t); drawSnow(t, SCN[i].light(t)); clean(main);
  if (!window.NOTEXT) drawText(t); clean(main);
}
const fadeWin = (t, from, to, d = .4) => t < from || t > to ? 0 : Math.min(clamp((t - from) / d), clamp((to - t) / d));
function drawText(t) {
  { const ew = text(HEADER[0], 80, 236, 32, TYPE.accent, 600, 'left', 8); text(HEADER[1], 80 + ew + 24, 236, 32, WHITE, 500, 'left', 4); }
  TAGS.forEach(([from, to, tag, sub]) => { const a = fadeWin(t, from, to, .5); if (!a) return; g.globalAlpha = a; const w = text(tag, 60, 1322, 56, WHITE, 500, 'left', 6); text(sub, 60 + w + 14, 1318, 32, WHITE, 500, 'left', 4); });
  g.globalAlpha = 1;
  STORY.forEach(([from, to, str]) => { const a = fadeWin(t, from, to, .45); if (!a) return; let size = 48; while (size > 38 && measure(str, size, 600, 2) > W - 104 - 86) size--;
    g.globalAlpha = a; g.fillStyle = TYPE.accent; g.fillRect(80, NARR_Y - 46, 4, 56); text(str, 104, NARR_Y, size, WHITE, 600, 'left', 2); g.globalAlpha = 1; });
  HEADS.forEach(h => { const s = scene(t, h.from, h.to); if (!s) return; rise(s, () => {
    const parts = (h.parts || []).map(([str, kind]) => { if (kind === 0) return [str, 70, WHITE, 500, 4]; if (kind === 1) return [str, 78, TYPE.gold, 700, 4]; const [a, b, t0, t1] = h.count;
      return [Math.round(lerp(a, b, easeOut(clamp((t - t0) / (t1 - t0))))).toLocaleString('en-US'), 136, TYPE.gold, 400, -3, str]; });
    if (parts.length) line(parts, HEAD_Y); h.sub.forEach((str, j) => text(str, W / 2, HEAD_Y + 72 + 58 * j, 42, WHITE, 500, 'center', 1)); }); });
}
document.fonts.ready.then(() => setTimeout(() => { const L = SCN[1].light(14); grove(1200, mix3(L.dark, [18, 32, 44], .5), L);
  [28, 20, 10].forEach((x, i) => setTimeout(() => paint(bufA.getContext('2d'), sceneAt(x), x), 60 * (i + 1))); }, 0));      // 各场不动的贴图也先画一遍      // 先画好，播到那里不会顿
boot(render);
