// ======== 公用画法：光、天、雪、水、白鸟、山、标题。来自 hyoko-hakucho 第 12 版。只有总筹划改 ========
// ======== 小工具 ========
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
const wrap = (x, m) => ((x % m) + m) % m;
const vnoise = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(rnd(i, seed), rnd(i + 1, seed), f * f * (3 - 2 * f)); };
const ridge = (x, seed) => vnoise(x * .0032, seed) * .66 + vnoise(x * .009, seed + 7) * .26 + vnoise(x * .03, seed + 13) * .08;
const WHITE3 = [255, 255, 255], LAMP = [255, 208, 138];
const mixL = (a, b, k) => { const L = {}; for (const key in a) L[key] = typeof a[key] === 'number' ? lerp(a[key], b[key], k) : mix3(a[key], b[key], k); return L; };

// ======== 每一场的光 ========
const BLUE = {top: [26, 40, 78], mid: [82, 106, 152], low: [212, 186, 198], snow: [208, 218, 238], shade: [122, 142, 184], dark: [38, 50, 82], lamp: .85};
const DAWN = {top: [56, 88, 142], mid: [150, 174, 212], low: [250, 214, 186], snow: [247, 241, 238], shade: [152, 170, 206], dark: [60, 74, 106], lamp: .3};
const DAY = {top: [62, 94, 148], mid: [160, 184, 214], low: [232, 238, 246], snow: [250, 252, 255], shade: [168, 186, 216], dark: [72, 88, 114], lamp: .2};
const EVE = {top: [40, 46, 96], mid: [124, 104, 150], low: [240, 178, 140], snow: [214, 202, 220], shade: [112, 110, 164], dark: [34, 34, 66], lamp: 1};
const LATE = {top: [60, 80, 136], mid: [156, 156, 192], low: [250, 210, 170], snow: [244, 234, 230], shade: [140, 146, 192], dark: [60, 60, 94], lamp: .8};   // v9：日落前，给月冈
const DUSK = {top: [30, 38, 86], mid: [116, 96, 146], low: [246, 168, 112], snow: [232, 206, 204], shade: [124, 116, 168], dark: [38, 38, 70], lamp: 1};

// ======== 天空、云、雪、飞过的白鸟 ========
function drawSky(L, t, moon) {
  // v12：天顶的深色往下多铺一段（.3 → .4），旁白、大字、补充行所在的上半截暗一些；中段和地平线的颜色不动
  const gr = g.createLinearGradient(0, -200, 0, 1100);
  gr.addColorStop(0, css(mix3(L.top, [8, 14, 34], .3))); gr.addColorStop(.4, css(L.top)); gr.addColorStop(.72, css(L.mid)); gr.addColorStop(1, css(L.low));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cloud = mix3(L.low, WHITE3, .45);
  for (let i = 0; i < 7; i++) {
    const x = wrap(rnd(i, 3) * 1680 + 84 * t * (i % 2 ? .5 : .25) * 0 + 30 * Math.sin(TAU * (t / T + rnd(i, 4))), 1680) - 300, y = 120 + rnd(i, 5) * 720, rx = 260 + rnd(i, 8) * 240;
    glowAt(cloud, .2, x, y, rx, rx * .22, 1.2); glowAt(cloud, .12, x + rx * .3, y + 20, rx * .7, rx * .16, 1.2);
  }
  if (moon) {                                                              // 月冈的月牙
    glowAt([255, 240, 210], .16, moon[0] - 14, moon[1] + 8, 110, 110, 1.5);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(moon[0] + 17, moon[1] - 9, 36, 0, TAU, true); g.clip('evenodd');   // v9：挖掉的那块透出天空
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(moon[0], moon[1], 40, 0, TAU); g.fill(); g.restore();
  }
}
function drawSnow(t, L) {
  g.fillStyle = css(mix3(L.snow, WHITE3, .6));
  for (let i = 0; i < 130; i++) {
    const big = i % 3 === 0, n = 1 + (i % 2);
    const y = wrap(rnd(i, 21) * 1960 + (n + 1) * 1960 / T * t, 1960) - 20, x = rnd(i, 22) * W + 26 * Math.sin(TAU * (t * 8 / T + rnd(i, 23)));
    g.globalAlpha = .3 + .5 * rnd(i, 25);
    g.beginPath(); g.arc(x, y, (1.6 + rnd(i, 24) * 2.4) * (big ? 1.5 : 1), 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
// 一队白鸟排成人字从天上飞过去。k：0 = 刚进画面，1 = 飞出去了
function skein(t, L, k, y, s, n, seed, dir = 1) {
  if (k <= 0 || k >= 1) return;
  const lead = dir > 0 ? -260 + (W + 520 + n * 80 * s) * k : W + 260 - (W + 520 + n * 80 * s) * k;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, row = Math.ceil(i / 2);
    const x = lead - dir * row * 150 * s, yy = y + side * row * 56 * s - 160 * s * k + 8 * s * Math.sin(TAU * (t * 15 / T + rnd(i, seed)));
    g.save(); g.translate(x, yy); g.scale(s * dir, s); g.rotate(-.06);
    swanFly(L, Math.sin(TAU * (FLAP_HZ * t + rnd(i, seed + 1))) * .85, 0, 0); g.restore();
  }
}

// ======== 水面 ========
// 做法：先把水面以上的东西画好，翻下去得到一张「理想镜面」（mirror），白鸟和标题各自按自己的水线翻进同一张图；
// 然后着色器对水面上每一点算出此刻的斜率，按斜率偏移去取镜面里的颜色。看到的晃动全部来自倒影被折弯，没有另外画的波纹。
// 尺度：画面上离水平线 s 像素的一行，距离 Z = 60000 / (s + 30)；1 米 ≈ 17.7 个单位（按白鸟身长 1.5 米定的）。
// 水是静的。微风的细浪：5 组平面波，波长 0.17–1.2 米、斜率不到百分之一，角频率取深水色散关系 ω² = gk 最接近的、能整除 T 的值。
// 涟漪：每个源头（白鸟的一脚、触水的一下）发出三种波长的波包，各按自己的群速度 ½·√(gλ/2π) 往外走（约 0.2–0.4 米/秒），长波在前。
const SWELL_PX = 1.2;
const swell = (x, y, t) => SWELL_PX * (Math.sin(TAU * (t * 33 / T + x * .0021 + y * .004)) + .6 * Math.sin(TAU * (t * 43 / T - x * .0034 + y * .006)));   // 浮着的东西跟着长波升降的那一点点
// 镜面和水面按全分辨率算：成品是逐帧渲染成视频的，不用迁就实时播放的帧率。?half 可以切到一半分辨率，在慢的机器上预览用
const WS = params.has('half') ? .5 : 1;
const mirror = document.createElement('canvas'); mirror.width = W * WS; mirror.height = H * WS;
const glc = document.createElement('canvas'); glc.width = W * WS; glc.height = H * WS;
const NSRC = 24;
const WATER = (() => {
  const gl = glc.getContext('webgl', {preserveDrawingBuffer: true, antialias: false}); if (!gl) return null;
  const vs = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
  const fs = `precision highp float;
uniform sampler2D uRefl; uniform float uT, uY0, uAmp; uniform vec3 uDeep, uSpec; uniform vec2 uRk; uniform vec4 uSrc[${NSRC}];
const float W = 1080., H = 1920., F = 60000., TAU = 6.2831853, G = 173.;
vec2 plane(vec2 p) { float Z = F / (max(p.y - uY0, 0.) + 30.); return vec2((p.x - 540.) * Z / 900., Z); }
void main() {
  vec2 p = vec2(gl_FragCoord.x / ${WS.toFixed(1)}, H - gl_FragCoord.y / ${WS.toFixed(1)});
  float s = p.y - uY0; if (s < 0.) { gl_FragColor = vec4(0.); return; }
  vec2 P = plane(p); float pxv = (s + 30.) * (s + 30.) / F;      // 沿视线方向，一个单位在画面上占几个像素
  vec2 sl = vec2(0.);
#define WAVE(lam, n, dx, dz, a, ph) { float w = clamp((lam * pxv - 2.) / 4., 0., 1.); sl += a * uAmp * w * vec2(dx, dz) * cos(TAU / lam * (P.x * dx + P.y * dz) - TAU * n / ${T}. * uT + ph); }
  WAVE(3., 115., .5, -.87, .006, 5.) WAVE(5., 89., .3, .95, .008, 0.) WAVE(8., 71., -.2, .98, .007, 1.3)
  WAVE(13., 56., .14, .99, .004, 2.1) WAVE(21., 43., -.3, .95, .0015, .7)
  for (int i = 0; i < ${NSRC}; i++) {
    vec4 S = uSrc[i]; if (S.w <= 0.) continue;
    vec2 d = P - plane(S.xy); float r = length(d) + .001, age = S.z, acc = 0.;
#define RING(lam, a) { float k = TAU / lam, om = sqrt(G * k), u = (r - .5 * om / k * age) / (1.6 * lam); acc += a * exp(-u * u) * cos(k * r - om * age) * clamp((lam * pxv - 2.) / 4., 0., 1.); }
    RING(3.5, .9) RING(6., 1.) RING(10., .8)
    sl += S.w * exp(-age / 2.4) / sqrt(1. + r * .3) * acc * d / r;
  }
  float v = s / (H - uY0);
  vec2 q = p + vec2(.5 * sl.x * s, 2200. * sl.y * (1. - .5 * v));    // 斜率把反射光线折偏：主要是沿视线方向把倒影拉长；越近看得越陡，折得越少
  float soft = 2. + .012 * s;                                        // 水面细小的起伏分辨不出来，合起来就是倒影沿竖直方向变糊，越近越糊
  vec3 R = vec3(0.);
  for (int j = -3; j <= 3; j++) { float fj = float(j); vec2 qq = q + vec2(0., fj * soft); qq.y = clamp(qq.y, uY0 + 1., H - 1.); R += texture2D(uRefl, qq / vec2(W, H)).rgb * (1. - abs(fj) / 4.) / 4.; }
  float rk = mix(uRk.y, uRk.x, pow(v, .6));                          // 越远越像镜子，脚下能看进水里
  vec3 col = mix(uDeep, R * .93, rk);
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  const U = n => gl.getUniformLocation(pr, n);
  return {gl, u: {t: U('uT'), y0: U('uY0'), amp: U('uAmp'), deep: U('uDeep'), spec: U('uSpec'), rk: U('uRk'), src: U('uSrc')}};
})();
let TGT = null;                                    // 这一场正画在哪张画布上（溶接时第二场画在缓冲里）
// 第一步：把水面以上的画面翻下去。之后往 mirror 里画的东西，都是「水里看到的」
function beginMirror(y0) {
  const m = mirror.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
  m.lineCap = 'butt'; m.lineJoin = 'miter'; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = 'high';
  m.clearRect(0, 0, W, H); m.setTransform(WS, 0, 0, -WS, 0, 2 * y0 * WS); m.drawImage(TGT.canvas, 0, 0); m.setTransform(WS, 0, 0, WS, 0, 0);
  g = m;
}
// 第二步：算水面，贴回画面。o = {deep 水体的颜色, rk [脚下, 远处] 的反射率, amp 细浪的大小, sources 涟漪源}
function endMirror(y0, t, L, o) {
  g = TGT;
  if (!WATER) { g.drawImage(mirror, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0); return; }
  const {gl, u} = WATER, src = new Float32Array(NSRC * 4);
  (o.sources || []).map(s => ({s, age: since(t, s.t0)})).filter(e => e.age < 7).sort((a, b) => b.s.a * Math.exp(-b.age / 2.4) - a.s.a * Math.exp(-a.age / 2.4)).slice(0, NSRC)
    .forEach((e, i) => src.set([e.s.x, e.s.y, e.age, e.s.a], i * 4));
  gl.viewport(0, 0, W * WS, H * WS);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mirror);
  gl.uniform1f(u.t, t); gl.uniform1f(u.y0, y0); gl.uniform1f(u.amp, o.amp); gl.uniform3fv(u.deep, o.deep.map(v => v / 255));
  gl.uniform3fv(u.spec, mix3(L.low, WHITE3, .5).map(v => v / 255)); gl.uniform2fv(u.rk, o.rk); gl.uniform4fv(u.src, src);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(glc, 0, y0 * WS, W * WS, (H - y0) * WS, 0, y0, W, H - y0);
}
// 标题在水里的倒影：同一张画按它立着的那一行翻下去
function mirrorTitle() { g.save(); g.setTransform(WS, 0, 0, -WS, 0, 2 * (TROW + 8) * WS); g.globalAlpha = .9; g.drawImage(ttl, 0, ttl.y0); g.restore(); g.globalAlpha = 1; }
// 浮着的白鸟的倒影
function mirrorSwim(x, y, s, dir, L, pose, wing = 0) { g.save(); g.translate(x, y); g.scale(s * dir, -s); swanSwim(L, pose, false, wing); g.restore(); }

// ======== 白鸟 ========
// 浮在水上。原点在水线正中，朝右；pose 0 = 脖子立着，1 = 低头；wing 0~1 = 翅膀张开多少
function swanSwim(L, pose = 0, detail = true, wing = 0, flap = 0) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .25);
  const P = (a, b) => lerp(a, b, pose);
  const hx = P(80, 158), hy = P(-186, -26), ha = P(.12, .75);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const wingUp = (dx, col) => {                                            // 张开的翅膀：从背上往后上方撑起来
    const tx = -40 - 70 * wing + dx, ty = -72 - (200 + 26 * flap) * wing;
    g.fillStyle = col; g.beginPath(); g.moveTo(30 + dx, -70); g.quadraticCurveTo(20 + dx, ty * .7, tx, ty); g.quadraticCurveTo(-96 + dx, ty * .45, -84 + dx, -52); g.closePath(); g.fill();
  };
  if (wing > .02) wingUp(26, css(shade));
  // 身子有圆度：背上受天光最亮，往下转进冷影，贴水的一线又被水面反上来的光照亮一点
  const cool = mix3(shade, L.top, .3), top = mix3(body, WHITE3, .6);
  if (detail) { const q = g.createLinearGradient(0, -90, 0, 2); q.addColorStop(0, css(top)); q.addColorStop(.42, css(body)); q.addColorStop(.86, css(mix3(shade, cool, .5))); q.addColorStop(1, css(shade)); g.fillStyle = q; } else g.fillStyle = css(body);
  g.beginPath(); g.moveTo(-120, -50); g.bezierCurveTo(-84, -70, -20, -88, 40, -72); g.bezierCurveTo(72, -62, 94, -40, 96, -12);
  g.lineTo(92, 0); g.lineTo(-94, 0); g.bezierCurveTo(-110, -10, -120, -30, -120, -50); g.fill();
  if (detail) {                                                            // 肚子和胸口：细羽，胸口背光
    MAT.fill('plume', {a: .2, s: .6}); g.save(); g.clip(); g.fillStyle = css(cool, .22); g.beginPath(); g.ellipse(76, -22, 34, 46, 0, 0, TAU); g.fill(); g.restore();           // 胸口背光
  }
  if (detail && wing <= .02) {                                             // 收拢的翅膀盖在背上：先几根长飞羽，再盖一排排覆羽；每片羽自己有亮面，下缘压着一道影
    for (let i = 4; i >= 0; i--) { const x1 = -140 + i * 9, y1 = -65 - i * 3.4; g.fillStyle = css(mix3(top, shade, .5 - .1 * i)); g.beginPath(); g.moveTo(-20, -46 - i * 6); g.quadraticCurveTo(-84, -66 - i * 5, x1, y1); g.quadraticCurveTo(-88, -36 - i * 7, -20, -30 - i * 7); g.fill(); g.strokeStyle = css(cool, .5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(-88, -36 - i * 7, -20, -30 - i * 7); g.stroke(); }
    const fold = () => { g.beginPath(); g.moveTo(46, -64); g.bezierCurveTo(-2, -94, -62, -86, -104, -70); g.bezierCurveTo(-88, -46, -50, -22, 8, -24); g.bezierCurveTo(34, -32, 48, -48, 46, -64); };
    const q = g.createLinearGradient(0, -90, 6, -22); q.addColorStop(0, css(mix3(top, WHITE3, .5))); q.addColorStop(.6, css(body)); q.addColorStop(1, css(mix3(body, shade, .7)));
    g.fillStyle = q; fold(); g.fill(); g.save(); g.clip();
    for (let r = 4; r >= 0; r--) for (let i = 9 - r; i >= 0; i--) {
      const x = 40 - r * 7 - i * (13.5 + r * 2.2), y = -78 + r * 11.5 + i * .7 * (1 - r * .2) + 2.4 * rnd(i, r + 500), w = 11 + r * 1.5;
      g.fillStyle = css(mix3(top, shade, .06 + .1 * r + .1 * rnd(i, r + 520)), .8); g.beginPath(); g.ellipse(x, y, w * 1.2, w * .7, .2, 0, TAU); g.fill();
      g.strokeStyle = css(cool, .2 + .07 * r); g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, w * 1.2, w * .7, .2, .25, 3); g.stroke();
    }
    g.restore();
    g.strokeStyle = css(cool, .6); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-104, -69); g.bezierCurveTo(-88, -46, -50, -22, 8, -24); g.bezierCurveTo(30, -30, 44, -46, 46, -62); g.stroke();
  }
  if (wing > .02) wingUp(0, css(body));
  g.strokeStyle = css(body); g.lineWidth = 25;
  const neck = dx => { g.beginPath(); g.moveTo(64 + dx, -40); g.bezierCurveTo(P(112, 124) + dx, P(-76, -58), P(50, 118) + dx, P(-126, -84), P(72, 150) + dx, P(-178, -34)); g.stroke(); };
  neck(0);
  if (detail) for (const [dx, w, a] of [[-5, 14, .2], [-8, 8, .28], [-10, 4, .3]]) { g.strokeStyle = css(cool, a); g.lineWidth = w; neck(dx); }                                               // 脖子背面的暗面
  g.save(); g.translate(hx, hy); g.rotate(ha);
  g.fillStyle = css(body); g.beginPath(); g.ellipse(0, 0, 21, 15, 0, 0, TAU); g.fill();
  g.fillStyle = L.bill ? L.bill[0] : '#e9b63a'; g.beginPath(); g.moveTo(12, -9); g.lineTo(34, -3); g.lineTo(34, 7); g.lineTo(12, 9); g.fill();     // 嘴：成鸟根部黄、嘴尖黑；幼鸟整个是粉灰色
  g.fillStyle = L.bill ? L.bill[1] : '#1c1d24'; g.beginPath(); g.moveTo(30, -5); g.lineTo(54, 2); g.lineTo(52, 8); g.lineTo(30, 8); g.fill();       // 嘴尖黑
  if (detail) { const q = g.createLinearGradient(0, -2, 0, 15); q.addColorStop(0, css(cool, 0)); q.addColorStop(1, css(cool, .6)); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 21, 15, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(24, -4, 9, 1.4, .24, 0, TAU); g.fill(); g.strokeStyle = 'rgba(16,16,24,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(14, 5); g.lineTo(51, 5); g.stroke();      // 嘴上的一道光、嘴缝
    g.fillStyle = '#1c1d24'; g.beginPath(); g.arc(9, -3, 2.8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9.9, -4, .9, 0, TAU); g.fill(); }
  g.restore();
}
// 站在地上：多两条腿和圆的肚子。原点在脚底
// v9：肚子和身子是一块，颜色接着身子下沿的暗面往下走，不再是一块另外颜色的半圆；腿略靠后、长一点，脚是蹼
function swanStand(L, pose, step = 0) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .25), under = mix3(body, shade, .42);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#26272f'; g.fillStyle = '#26272f'; g.lineWidth = 9;
  const leg = (hx, a) => { const fx = hx + a, lift = Math.max(0, a) * .45;
    g.beginPath(); g.moveTo(hx, -40); g.lineTo(fx, -lift - 5); g.stroke();
    g.beginPath(); g.moveTo(fx - 7, -lift); g.lineTo(fx + 28, -lift + 1); g.lineTo(fx + 2, -lift - 11); g.closePath(); g.fill(); };
  const a = 12 * Math.sin(step);
  leg(-4, -a); leg(-30, a);
  g.save(); g.translate(0, -46);
  const belly = () => { g.beginPath(); g.ellipse(-12, -2, 106, 28, 0, 0, Math.PI); };
  g.fillStyle = css(under); belly(); g.fill();
  g.save(); belly(); g.clip(); g.fillStyle = css(shade, .32); g.beginPath(); g.ellipse(-12, 32, 120, 24, 0, 0, TAU); g.fill(); g.restore();
  swanSwim(L, pose, true); g.restore();
}
// 飞着。原点在身体正中，朝右；flap -1~1（1 = 翅膀举到最高），gear 0 = 脚收在后面，1 = 脚放下来
function swanFly(L, flap, gear = 0, kick = 0, fine = false) {
  const body = mix3(L.snow, WHITE3, .55), shade = mix3(L.shade, L.snow, .3);
  const Q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
  const wing = (dx, k, col, feathers) => {
    const ty = -flap * 200 * k, tx = -46 - 26 * Math.abs(flap) + dx;
    const F = [52 + dx, -12], B = [-62 + dx, -6], Tp = [tx, ty], C1 = [34 + dx, ty * .62 - 18], C2 = [-84 + dx, ty * .42 + 12];
    g.fillStyle = col; g.beginPath(); g.moveTo(F[0], F[1]); g.quadraticCurveTo(C1[0], C1[1], Tp[0], Tp[1]);
    if (!feathers) g.quadraticCurveTo(C2[0], C2[1], B[0], B[1]);
    else for (let i = 1; i <= 12; i++) {                                    // 后缘：一根根飞羽的羽尖
      const a = Q(Tp, C2, B, (i - .5) / 12), b = Q(Tp, C2, B, i / 12), lead = Q(F, C1, Tp, 1 - (i - .5) / 12), dxn = a[0] - lead[0], dyn = a[1] - lead[1], n = Math.hypot(dxn, dyn) || 1;
      g.lineTo(a[0] + dxn / n * (i < 5 ? 15 - i * 2 : 6), a[1] + dyn / n * (i < 5 ? 15 - i * 2 : 6)); g.lineTo(b[0], b[1]);
    }
    if (feathers) { const q = g.createLinearGradient(F[0], F[1], (Tp[0] + B[0]) / 2 - 50, (Tp[1] + B[1]) / 2 + 20); q.addColorStop(0, css(mix3(body, WHITE3, .7))); q.addColorStop(.5, col); q.addColorStop(1, css(mix3(body, mix3(shade, L.low, .35), .8))); g.fillStyle = q; }
    g.closePath(); g.fill();
    if (!feathers) return; MAT.fill('plume', {a: .22, s: .9});
    g.strokeStyle = css(shade, .5); g.lineWidth = 1.6;                      // 羽轴：从前缘往后缘
    for (let i = 1; i <= 12; i++) { const a = Q(Tp, C2, B, (i - .5) / 12), l = Q(F, C1, Tp, 1 - (i - .5) / 12); g.beginPath(); g.moveTo(lerp(l[0], a[0], .35), lerp(l[1], a[1], .35)); g.lineTo(a[0], a[1]); g.stroke(); }
    g.strokeStyle = css(shade, .4); g.lineWidth = 2; g.beginPath();         // 覆羽和飞羽之间的那道线
    for (let i = 0; i <= 12; i++) { const a = Q(Tp, C2, B, i / 12), l = Q(F, C1, Tp, 1 - i / 12); g.lineTo(lerp(l[0], a[0], .38), lerp(l[1], a[1], .38)); }
    g.stroke();
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wing(22, .9, css(shade), false);                                        // 远处那只翅膀
  g.strokeStyle = '#22232b'; g.lineWidth = 7; g.beginPath();              // 脚
  if (gear < .5) { g.moveTo(-60, 14); g.lineTo(-150, 18 + gear * 20); }
  else { const a = .9 + .5 * Math.sin(kick), b = .9 + .5 * Math.sin(kick + Math.PI);
    g.moveTo(-22, 20); g.lineTo(-22 + 62 * Math.cos(a), 20 + 62 * Math.sin(a)); g.moveTo(-6, 20); g.lineTo(-6 + 62 * Math.cos(b), 20 + 62 * Math.sin(b)); }
  g.stroke();
  if (fine) { const q = g.createLinearGradient(0, -30, 0, 26); q.addColorStop(0, css(mix3(body, WHITE3, .6))); q.addColorStop(.5, css(body)); q.addColorStop(1, css(mix3(shade, L.top, .22))); g.fillStyle = q; } else g.fillStyle = css(body);
  g.beginPath(); g.moveTo(-128, 2); g.bezierCurveTo(-70, -30, 30, -32, 84, -14); g.bezierCurveTo(70, 22, -40, 36, -128, 2); g.fill();
  g.save(); g.clip(); g.fillStyle = css(shade, .5); g.beginPath(); g.ellipse(-20, 32, 120, 24, 0, 0, TAU); g.fill(); g.restore();
  if (fine) { g.fillStyle = css(body); g.beginPath(); g.moveTo(-104, -8); g.lineTo(-150, -4); g.lineTo(-146, 6); g.lineTo(-108, 10); g.fill();    // 尾羽
    g.strokeStyle = css(shade, .5); g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-108, -4 + i * 5); g.lineTo(-146, -3 + i * 4); g.stroke(); } }
  g.strokeStyle = css(body); g.lineWidth = 20; g.beginPath(); g.moveTo(70, -8); g.quadraticCurveTo(140, -16, 206, -34); g.stroke();
  g.fillStyle = css(body); g.beginPath(); g.ellipse(214, -37, 19, 13, -.15, 0, TAU); g.fill();
  g.fillStyle = '#e9b63a'; g.beginPath(); g.moveTo(226, -46); g.lineTo(246, -40); g.lineTo(246, -32); g.lineTo(228, -29); g.fill();
  g.fillStyle = '#1c1d24'; g.beginPath(); g.moveTo(243, -42); g.lineTo(264, -35); g.lineTo(262, -30); g.lineTo(243, -31); g.fill();
  g.beginPath(); g.arc(222, -40, 2.4, 0, TAU); g.fill();
  wing(0, 1, css(body), fine);                                            // 近处的翅膀
}
const FLAP_HZ = 95 / T;                                 // 每秒扇 2.5 下；20 秒正好 50 下

// 水花。尺度按白鸟的大小换算：u = 1 时 1 米 ≈ 160 像素，重力 9.8 米/秒²，水珠出手 1–3 米/秒，朝后上方甩。
// 每一滴是一小段沿着速度方向的线（快门拖影）；落回水面就没了。脚下留一小片白沫，慢慢散掉。
function splash(s, age, L) {
  if (age < 0 || age > 1.2) return;
  const u = s.u, M = 160 * u, col = mix3(L.snow, WHITE3, .75);
  const foam = clamp(1 - age / 1.1); g.fillStyle = css(col, Math.min(.8, .6 * foam * foam * s.k));
  g.beginPath(); g.ellipse(s.x, s.y, (14 + 44 * Math.sqrt(age)) * u * s.k, (14 + 44 * Math.sqrt(age)) * u * s.k * .34, 0, 0, TAU); g.fill();
  g.strokeStyle = css(col, .9); g.lineCap = 'round';
  for (let i = 0; i < s.n; i++) {
    const a = Math.PI * (.52 + .36 * rnd(i, s.seed)) , v = M * (.9 + 2.1 * rnd(i, s.seed + 1) ** 1.6) * s.k;
    const vx = Math.cos(a) * v * (rnd(i, s.seed + 3) < .25 ? -1 : 1) * .7 * (s.back || 1), vy0 = -Math.sin(a) * v, vy = vy0 + 9.8 * M * age;
    const px = s.x + vx * age, py = s.y + vy0 * age + 4.9 * M * age * age;
    if (py > s.y + 2) continue;
    g.globalAlpha = .9 * clamp(1.4 - age); g.lineWidth = (1.6 + 2.6 * rnd(i, s.seed + 2)) * Math.max(.75, u);
    g.beginPath(); g.moveTo(px, py); g.lineTo(px - vx * .022, py - vy * .022); g.stroke();
  }
  g.globalAlpha = 1;
}
// ======== 山（瓢湖和田里看到的是同一道五头连峰）========
function mountainPath(base, amp, seed, x0 = -40, x1 = W + 40) {
  g.beginPath(); g.moveTo(x0, base);
  for (let x = x0; x <= x1; x += 12) g.lineTo(x, base - amp * ridge(x + 2000, seed));
  g.lineTo(x1, base); g.closePath();
}
// 山体的明暗：把山当成一片有脊有沟的坡，光从左上来，朝左的坡亮、朝右的坡在影里，越往山脚越被雾盖住。
// 明暗只算一次，存成两张透明度图（受光、背光），画的时候按当时的天色上色
const RLF = (() => { let M = null; const RW = W + 680, RH = 330, tmp = document.createElement('canvas'); tmp.width = RW; tmp.height = RH;
  const build = () => {
    const ny = (x, y, s) => { const x0 = Math.floor(x), y0 = Math.floor(y), f = v => v * v * (3 - 2 * v), u = f(x - x0), v = f(y - y0), h = (i, j) => rnd(i + j * 157, s); return lerp(lerp(h(x0, y0), h(x0 + 1, y0), u), lerp(h(x0, y0 + 1), h(x0 + 1, y0 + 1), u), v); };
    const rg = (x, y, s) => 1 - Math.abs(ny(x, y, s) * 2 - 1);
    const ht = (x, d) => { const w = 30 * (ny(x / 150, d / 130, 961) - .5) + 7 * (ny(x / 40, d / 34, 962) - .5), X = x + w; return 58 * rg(X / 104, d / 210, 963) + 30 * rg((X + d * .5) / 47, d / 120, 964) + 13 * rg((X - d * .55) / 21, d / 52, 965) + 5 * rg(X / 9, d / 20, 966); };
    const mk = () => { const c = document.createElement('canvas'); c.width = RW; c.height = RH; return c; }, a = mk(), b = mk(), A = a.getContext('2d'), B = b.getContext('2d'), da = A.createImageData(RW, RH), db = B.createImageData(RW, RH);
    for (let px = 0; px < RW; px++) { const x = px - 340, top = RH - 330 * ridge(x + 2000, 11), slope = (330 * ridge(x + 2024, 11) - 330 * ridge(x + 1976, 11)) / 48;
      for (let py = Math.max(0, Math.floor(top)); py < RH; py++) { const d = py - top, l = (ht(x + 1.5, d) - ht(x - 1.5, d)) / 3 * .62 + (ht(x, d - 2) - ht(x, d + 2)) / 4 * -.12 + slope * .55 * Math.exp(-d / 110), haze = clamp((RH - py) / 210) ** .7, i = (py * RW + px) * 4 + 3, v = clamp(Math.abs(l) * 1.25) * haze;
        if (l > 0) da.data[i] = 235 * v; else db.data[i] = 235 * v; } }
    A.putImageData(da, 0, 0); B.putImageData(db, 0, 0); return [a, b];
  };
  return (lit, dark, HY) => { M = M || build(); const c = tmp.getContext('2d'); [[M[0], lit, .8], [M[1], dark, .62]].forEach(([m, col, a]) => { c.globalCompositeOperation = 'copy'; c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = css(col); c.fillRect(0, 0, RW, RH); g.globalAlpha = a; g.drawImage(tmp, -340, HY - RH); g.globalAlpha = 1; }); };
})();

function drawRange(L, HY, flip, shiftX = 0) {
  g.save(); g.translate(shiftX, 0);
  const far = mix3(mix3(L.mid, L.snow, .62), L.low, .2), farShade = mix3(L.mid, L.shade, .5);
  g.fillStyle = css(far); mountainPath(HY, 330, 11, -340, W + 340); g.fill();
  g.save(); mountainPath(HY, 330, 11, -340, W + 340); g.clip();
  RLF(mix3(L.snow, WHITE3, .35), mix3(farShade, L.top, .3), HY);
  g.restore();
  g.fillStyle = css(mix3(L.dark, L.mid, .42)); mountainPath(HY, 120, 29, -340, W + 340); g.fill();          // 近处的矮山，林子
  g.fillStyle = css(mix3(L.dark, L.mid, .12));                                                               // 一排树
  g.beginPath(); g.moveTo(-340, HY);
  for (let x = -340; x <= W + 340; x += 9) g.lineTo(x, HY - 12 - 26 * vnoise(x * .05, 31) - 16 * rnd(x, 32) * (vnoise(x * .01, 33) > .35 ? 1 : .2));
  g.lineTo(W + 340, HY); g.fill();
  if (!flip) {                                                             // 对岸：厚薄不一的积雪岸，上沿受光、贴水一线是影，枯芦苇一丛丛
    const hgt = x => 4 + 9 * vnoise(x * .013, 41) + 3 * vnoise(x * .07, 42), q = g.createLinearGradient(0, HY - 14, 0, HY + 1);
    q.addColorStop(0, css(mix3(L.snow, L.mid, .12))); q.addColorStop(.6, css(mix3(L.snow, L.shade, .5))); q.addColorStop(1, css(mix3(L.shade, L.dark, .45)));
    g.fillStyle = q; g.beginPath(); g.moveTo(-340, HY + 1); for (let x = -340; x <= W + 340; x += 8) g.lineTo(x, HY - hgt(x)); g.lineTo(W + 340, HY + 1); g.fill();
    g.strokeStyle = css(mix3(mix3(L.dark, [120, 98, 78], .4), L.mid, .2), .75); g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i < 420; i++) { const x = -340 + rnd(i, 43) * (W + 680); if (vnoise(x * .009, 44) < .52) continue; const h = 7 + 13 * rnd(i, 45), b = 5 * (rnd(i, 46) - .35); g.moveTo(x, HY); g.quadraticCurveTo(x, HY - h * .6, x + b, HY - h); } g.stroke();
  }
  g.restore();
}

const TROW = 1492;                                 // 标题立在水面上的这一行（全片不变）
// ======== 标题：立在水面上的四个雪白的字 ========
// 和白鸟、积雪是同一种东西：实心的白，朝天的一面最亮，往下带一点天光的冷色；左下露出一道薄薄的侧边，说明它有厚度。
// 不发光、没有光晕（这部片子里没有灯去点亮它），全片一个颜色。字体是霞鹜文楷（楷体的手写笔意，和高田夜樱同一家）。
// 字本身几乎不动，只跟着长波升降一两个像素；水里的倒影由水面去算。
const TITLE = {text: '冬日新潟', x: 76, base: TROW, size: 146, gap: 12, pad: 64, font: '"LXGW WenKai Regular"'};
const ttl = document.createElement('canvas'); ttl.width = W; ttl.height = 340; ttl.y0 = 1240;
let TCH = null;
function titleChars() {
  if (TCH) return TCH;
  const font = `400 ${TITLE.size}px ${TITLE.font},${FONTS.cjk}`, PAD = TITLE.pad, by = PAD + TITLE.size;
  const mk = w => { const c = document.createElement('canvas'); c.width = w + PAD * 2; c.height = TITLE.size + 40 + PAD * 2; const b = c.getContext('2d'); b.font = font; return [c, b]; };
  const mctx = mk(10)[1];
  let x = TITLE.x;
  return TCH = [...TITLE.text].map((ch, i) => {
    const w = Math.ceil(mctx.measureText(ch).width);
    const [mask, mb] = mk(w); mb.fillStyle = '#fff'; mb.fillText(ch, PAD, by);
    const [gc, b] = mk(w);                                           // 字面：上白，往下一点点冷
    b.drawImage(mask, 0, 0); b.globalCompositeOperation = 'source-in';
    const gr = b.createLinearGradient(0, by - TITLE.size, 0, by + 12); [[0, '#ffffff'], [.6, '#f6f8fd'], [1, '#dde5f4']].forEach(([k, c]) => gr.addColorStop(k, c));
    b.fillStyle = gr; b.fillRect(0, 0, gc.width, gc.height);
    const [ec, e] = mk(w);                                           // 侧边：左下一道，颜色取雪的暗面
    for (let d = 1; d <= 5; d++) e.drawImage(mask, -1.2 * d, 1.6 * d); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#7d8fb8';   // v10：侧边加厚，字是一块有厚度的雪，靠这道边从亮的水面上分出来 e.fillRect(0, 0, ec.width, ec.height);
    e.globalCompositeOperation = 'source-over'; e.drawImage(gc, 0, 0);
    const [oc, o] = mk(w);                                           // 贴着字的一圈很淡的暗影，只为了在亮的水面上也读得出来
    o.drawImage(ec, 0, 0);                                         // v10：不再有贴着字的暗影
    const c = {ch, i, x, w, cx: x + w / 2, off: oc, tilt: (rnd(i, 760) - .5) * .04, lift: (rnd(i, 761) - .5) * 7}; x += w + TITLE.gap; return c;
  });
}
function prepTitle(t) {                             // 先把四个字画到一张图上：各场的水面要拿它去做倒影
  const b = ttl.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, W, ttl.height);
  titleChars().forEach(c => {
    b.setTransform(1, 0, 0, 1, c.cx, TITLE.base - ttl.y0 + 5 + c.lift - swell(c.cx, TROW, t)); b.rotate(c.tilt);
    b.drawImage(c.off, -c.w / 2 - TITLE.pad, -(TITLE.pad + TITLE.size));
  });
  b.setTransform(1, 0, 0, 1, 0, 0);
}
function drawTitle() {
  g.drawImage(ttl, 0, ttl.y0);
}

