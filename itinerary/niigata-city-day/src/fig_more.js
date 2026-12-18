// ======== 试作 E 加的人物：侧面走路的客人和艺伎（接着 fig.js 的画法：圆润的色块，深灰不用纯黑）========
// 局部厘米，脚在原点，朝右。ph 是步子的相位，按走过的距离算，所以脚落地以后不会在地上滑。
function guestSide(t, o = {}) {
  const {seed = 0, ph = 0, amp = 1, coat = ['#3b4050', '#454a58', '#34394a', '#4a4651'][seed % 4], acc = ['#c8553d', '#d9a441', '#5e8fc4', '#7fae8e', '#c97a9a'][seed % 5], hair = ['#2b2624', '#3a2f2b', '#4a3a2e', '#2f2a30'][seed % 4], hat = 0, bag = 0, breath = 1} = o;
  const LEG = '#2e3240', SK = '#d6b59c', bob = -Math.abs(Math.sin(ph)) * 2.2 * amp;
  const leg = (off, col) => { const a = Math.sin(ph + off) * .46 * amp, fl = Math.max(0, Math.cos(ph + off)) * .75 * amp;      // 大腿前后摆；往前迈的那条腿膝盖弯
    const kx = Math.sin(a) * 44, ky = -88 + Math.cos(a) * 44, b = a - fl, fx = kx + Math.sin(b) * 42, fy = ky + Math.cos(b) * 42;
    fP([[0, -88], [kx, ky], [fx, fy]], col, 1, 13); g.save(); g.translate(fx, fy); g.rotate(-b * .6); fE(4, 1.5, 10, 4.6, '#22252e'); g.restore(); };
  g.save(); g.translate(0, bob);
  leg(Math.PI, '#272b37');                                                                          // 远的那条腿
  const arm = (off, col) => { const a = -Math.sin(ph + off) * .5 * amp; fP([[-1, -134], [Math.sin(a) * 26 - 1, -134 + Math.cos(a) * 26], [Math.sin(a + .25 * amp) * 50, -134 + Math.cos(a + .25 * amp) * 48]], col, 1, 11); fC(Math.sin(a + .25 * amp) * 50, -134 + Math.cos(a + .25 * amp) * 50, 5, SK); };
  arm(Math.PI, fMix(coat, '#000000', .2));
  leg(0, LEG);
  g.save(); g.translate(0, -88); g.rotate(.045 * amp); g.translate(0, 88);
  fP([[-15, -140], [-12, -147, 0, -147], [10, -147, 14, -138], [17, -74], [9, -66, -16, -68], [-19, -74]], coat);    // 大衣，下摆略宽
  if (bag) { fP([[-14, -136], [-27, -128, -28, -104], [-27, -88, -15, -88]], fMix(acc, '#20242c', .45)); }
  fP([[-13, -146], [0, -139, 13, -145], [13, -137], [0, -131, -13, -138]], acc);                                      // 围巾
  fP([[-11, -141], [-19, -128, -17, -112], [-11, -114], [-9, -130]], fMix(acc, '#000000', .12));
  fR(-3, -155, 8, 10, SK); fC(2, -164, 12.5, SK);
  fP([[-11, -160], [-13, -178, 2, -177.5], [13, -177, 12, -167], [4, -171, -2, -164], [-4, -156, -9, -156]], hair);   // 头发
  if (hat) { fP([[-11.5, -166], [-12, -180, 2, -180], [14, -180, 14.5, -168]], fMix(acc, '#20242c', .3)); fR(-12.5, -170, 28, 5.5, fMix(acc, '#20242c', .45)); fC(1, -182, 4.4, fMix(acc, '#ffffff', .15)); }
  g.restore();
  arm(0, fMix(coat, '#000000', .1));
  if (breath) { const k = fract(t / 2.7 + seed * .37); if (k < .5) fPuff(20 + k * 46, -160 - k * 22, 9 + k * 30, .42 * Math.sin(Math.PI * k / .5)); }
  g.restore();
}
// 蛇目伞。open 1 撑开，0 收起来；轴从 (0,0) 往上
function janomeFig(open, c = '#b23a32', len = 112, r = 58) {
  fP([[0, 0], [0, -len]], '#3a2c22', 1, 1.8);
  if (open > .05) { const w = r * (.12 + .88 * open), h = r * (.5 + .45 * (1 - open));
    fP([[-w, -len + h * .62], [-w * .5, -len - h * .5, 0, -len - h * .46], [w * .5, -len - h * .5, w, -len + h * .62], [0, -len + h * .62 - 9 * open, -w, -len + h * .62]], c);
    fP([[-w * .62, -len + h * .2], [0, -len - h * .34, w * .62, -len + h * .2], [0, -len - h * .06, -w * .62, -len + h * .2]], '#f1ece0');
    fP([[-w * .82, -len + h * .3], [-w * .4, -len - h * .56, 0, -len - h * .55], [w * .4, -len - h * .56, w * .82, -len + h * .3], [0, -len - h * .52, -w * .82, -len + h * .3]], 'rgba(245,248,252,.96)');   // 伞上的雪
    fR(-1, -len - h * .56, 2, 5, '#3a2c22'); }
  else fP([[-3, -len + 44], [0, -len - 4, 3, -len + 44]], c);
}
// 艺伎的侧面：和服是一条直筒，背后是太鼓结，后颈露出来；小步子
function geikoSide(t, o = {}) {
  const {kim = '#e6c35a', obi = '#b23a32', seed = 0, ph = 0, amp = 1, um = 1, umc = '#b23a32'} = o;
  const dk = fMix(kim, '#5a4030', .22), lt = fMix(kim, '#ffffff', .25), HAIR = '#231e1c', st = Math.sin(ph) * amp, SKN = '#f8f2ec';
  g.save(); g.translate(0, -Math.abs(Math.cos(ph)) * .9 * amp);
  fR(-3 - st * 7, -4.2, 12, 4.4, '#f6f3ec'); fR(-5 - st * 7, -1.4, 15, 2, '#5a3a30');                    // 后脚
  fP([[-13, -100], [12, -100], [15, -52, 14 + st * 5, -4], [1 + st * 2, 0, -13 + st * 3.5, -5], [-16, -52, -13, -100]], kim);   // 下身
  fP([[7, -100], [12, -100], [15, -52, 14 + st * 5, -4], [8 + st * 4, -3], [10, -52, 7, -100]], dk);                            // 前襟
  for (let i = 0; i < 5; i++) { const x = -9 + rnd(i, seed + 3) * 19, y = -12 - rnd(i, seed + 4) * 30; fC(x, y, 2.5, lt); fC(x + 2.2, y - 1.8, 1.5, '#f6efe2'); }
  fR(2 + st * 7, -4.2, 12, 4.4, '#f6f3ec'); fR(0 + st * 7, -1.4, 15, 2, '#6b4438');                      // 前脚
  fP([[-14, -141], [-9, -151, 0, -151], [9, -151, 13, -141], [12, -98], [-13, -98]], kim);               // 上身
  fP([[-26, -139], [-13, -139], [-12, -102], [-26, -103], [-28, -121, -26, -139]], fMix(obi, '#ffffff', .1)); fR(-26, -139, 13, 6, fMix(obi, '#000000', .22));   // 太鼓结
  fR(-13.5, -126, 26.5, 28, obi); fR(-13.5, -114, 26.5, 3, fMix(obi, '#f3dca8', .7)); fR(-13.5, -126, 26.5, 5, fMix(obi, '#000000', .18));
  const hx = 15, hy = -116;                                                                              // 手在身前，握着伞
  fP([[-8, -144], [6, -146], [hx + 2, hy - 7], [hx + 2, hy + 8], [hx - 4, hy + 46 + st * 2, -6, hy + 44 + st * 2], [-12, -104]], kim);     // 袖子
  fP([[hx + 2, hy + 8], [hx - 4, hy + 46 + st * 2, -6, hy + 44 + st * 2], [2, hy + 26, hx + 2, hy + 8]], dk);
  fE(hx + 2, hy, 3.6, 3, SKN);
  fP([[-9, -150], [-2, -139, 9, -149], [7, -152], [-1, -144, -7, -153]], '#b23a32'); fP([[-10, -152], [-3, -143, 5, -152], [3, -157], [-6, -157]], SKN);   // 后领拉低，露出后颈
  fE(3.5, -167, 9.6, 12, SKN); fP([[12.6, -168], [14.6, -165.5, 12.4, -163.5]], SKN); fE(9.5, -159.2, 1.9, 1, '#c2362f');
  fP([[7, -168.6], [9.4, -167.6, 11.4, -168.4]], '#3a2f2b', 1, .9); fP([[6.6, -172], [9.2, -173, 11.6, -172.2]], '#5a4a44', 1, .6);
  fE(-8.5, -171, 10.5, 9.5, HAIR); fP([[12, -172], [10, -181, -1, -181], [-9, -180, -9, -168], [-4, -160, -1, -165], [2, -175, 12, -172]], HAIR);        // 后面的髻、前发和鬓
  fE(-1, -186.5, 10, 6.6, HAIR); fE(-2, -192, 5.6, 3.8, HAIR);
  fR(-11, -184, 22, 1.8, '#c9a23c'); fC(8, -185.4, 3, '#d9544a'); fC(8, -185.4, 1.1, '#f3d9a0');
  for (let i = 0; i < 3; i++) { const s = Math.sin(t * 2.2 + seed + i) * 1.2 - st * .8; fP([[10 + i * 1.5, -182.6], [10 + i * 1.5 + s, -173 - i]], '#e7c2c0', 1, .7); }
  g.save(); g.translate(hx + 3, hy + 6); // 先向身前倾伞，再合拢竖持，留出两人之间的距离。
  const tilt = 1 - smoother(ramp(um, .55, 1)), folded = 1 - smoother(clamp(um / .65));
  g.rotate(-.05 + tilt * .32 - folded * .18); janomeFig(1 - folded, umc, 112 - folded * 32, 51); g.restore();
  g.restore();
}
// 弹三味线的艺伎（坐着，正面）。原点在座位
function jikataFig(t) {
  fR(-46, -6, 92, 7, '#7a3540'); fP([[-34, -6], [-30, -40, -22, -62], [22, -62], [30, -40, 34, -6]], '#39405a'); fR(-23, -50, 46, 12, '#8a6a3a'); fP([[-10, -63], [10, -63], [0, -50]], '#f8f2ec');
  g.save(); g.translate(0, 104); fHead('f', t, 7); g.restore();
  g.save(); g.translate(-2, -34); g.rotate(-.68); fR(-2, -84, 4, 90, '#5a3d26'); fR(-3.5, -90, 7, 8, '#3a2618'); g.restore(); fP([[-4, -46], [22, -46], [24, -22], [-2, -22]], '#efe6d2');
  fP([[-24, -58], [-30, -44, -18, -70]], '#39405a', 1, 9); fE(-16, -72, 4, 3, '#f8f2ec');
  g.save(); g.translate(22, -36); g.rotate(.5 + Math.sin(t * 7.2) * .3); fP([[0, 0], [16, -3], [19, 3], [0, 3]], '#e9dfc9'); g.restore(); fP([[24, -58], [34, -44, 22, -36]], '#39405a', 1, 9);
}
// 脚下的一小团影子
const footShadow = (X, Z, r = 26, a = .28) => gEll(X, Z, r, 9, `rgba(10,12,20,${a})`);
// 站着的客人背影：fig.js 的客人上身，加上长过腰的大衣下摆；step 是走过的距离，走路时两脚交替抬起
function guestBack(t, o = {}) {
  const {seed = 0, step = 0, moving = 0} = o, coat = ['#3b4050', '#454a58', '#34394a', '#4a4651'][seed % 4], st = Math.sin(step / 70 * Math.PI) * moving;
  g.save(); g.translate(0, -Math.abs(st) * 2);
  fR(-15, -64, 13, 60 - Math.max(0, st) * 6, '#2e3240'); fR(2, -64, 13, 60 - Math.max(0, -st) * 6, '#2e3240');
  fE(-8.5, -3 - Math.max(0, st) * 6, 8.5, 4, '#22252e'); fE(8.5, -3 - Math.max(0, -st) * 6, 8.5, 4, '#22252e');
  g.save(); g.beginPath(); g.rect(-60, -260, 120, 174); g.clip(); guestFig(t, Object.assign({sit: 0}, o)); g.restore();
  fP([[-29, -87], [29, -87], [31, -58], [0, -55, -31, -58]], coat); fR(-.6, -84, 1.2, 27, fMix(coat, '#000000', .18));
  g.restore();
}
// 鞠躬：腿不动，从腰往前弯。draw 画整个人，pivot 是腰的高度（厘米），a 是弯多少（弧度，正数往右）
function bowFig(draw, pivot, a) {
  g.save(); g.beginPath(); g.rect(-90, -pivot, 180, pivot + 20); g.clip(); draw(); g.restore();
  g.save(); g.translate(0, -pivot); g.rotate(a); g.translate(0, pivot); g.beginPath(); g.rect(-120, -320, 240, 320 - pivot + .5); g.clip(); draw(); g.restore();
}
