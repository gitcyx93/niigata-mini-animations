// ======== 人：全片所有人都从这里来。只有「人物」这一位改 ========
// 局部坐标是厘米，原点在脚下（坐着的人：原点在座面中间），y 向下。用法：stand(X, 0, Z, () => person('g0', {pose: 'walk', ph}))
// who：g0 g1 g2 是贯穿全片的三位客人；geikoA geikoB 起舞的艺伎；jikata 弹三味线的；guide 导游；hotel 酒店员工；
//      nakai 料亭端菜的；kuramoto 酒藏讲解的；taisho 居酒屋老板；extra 路人（用 seed 区分）
// pose：stand walk bow photo point seiza（正坐）chair（坐椅子、坐缘侧）eat sip toast dance play pour carry；另加 wave（挥手，k 是手举到几成，给了 t 手才会摆；wph 可自己给摆的相位）rail（趴栏杆）
//      背对镜头抬头看山：{view: 'b', headPitch: 25}；要露出脸用 {view: 'qb', headYaw: 70, headPitch: 20}。鞠躬：{pose: 'bow', k}，谁都可以
// view：f 正面 b 背面 s 侧面（朝右，要朝左用 stand 的 flip）q 四分之三侧（朝右）qb 四分之三背（朝右）
// k：这个姿势做到几成 0–1（举杯举到几成、鞠躬弯到几成），由分镜自己给；ph：走路的相位，等于走过的厘米 / 70 × π
//
// 里面是一副立体的骨架：姿势只写一次，按朝向转过去再画，所以每个姿势在每个方向都成立，手的位置也是算出来的。
// 左右一律指这个人自己的左右手。朝右站（s q）时，右手靠近镜头。
//
// 其他选项（都可以不写）：
//   sit       'seiza' | 'chair' | 0   坐着做这个动作，原点在座面中间，和 eat sip toast photo point wave pour 等都能配。eat、play 默认正坐，其他默认站着
//   yaw       身体朝向的角度，代替 view：0 正面，90 朝右，180 背面，-90 朝左。转身就让它连续变
//   headYaw   头朝哪边，同一套角度（最多比身体多转 80 度）；headPitch 抬头的度数，低头为负
//   face      calm smile wow eat laugh；blink 0–1 闭眼（给了就用它，0 就是一直睁着；不写才自动眨）
//   t         全片时间。给了才有呼吸、眨眼、咀嚼、旗子飘
//   k         也可以给函数 dt => 数字（dt 秒后的 k，如 dt => kAt(t + dt)）。这样袖子、衣摆会晚一点到。或者另给 kLag：0.15 秒前的 k
//   ph        任何站着的姿势给了 ph 就边走边做（端菜走、边走边挥手）。go 0–1：步子的大小，停下时收到 0
//   to, mix   从这个姿势过渡到另一个：{pose: 'toast', k: 1, to: {pose: 'sip', k: 1}, mix: 0–1}
//   indoor    进屋，脱外套；hat 强制戴（true）或不戴帽子（false）
//   item      手里现成的东西：choko 小酒杯 kikichoko 蓝圈利酒杯 mug 啤酒 bowl 抹茶碗 lacquer 漆碗 rice 饭碗 ice 冰淇淋 bag 购物袋 phone 手机 flag 小旗 tokkuri 酒壶 bottle 酒瓶 tray 托盘；'' 空手
//   itemL     左手里的，同上
//   hold      () => {} 自己画，代替 item，原点在手心（两手捧、端的，原点在两手中间），单位厘米。参数 {k, tilt, sx}：tilt 是东西该倾斜的弧度，sx 是左右方向的宽窄（侧面时变窄）
//   holdL     左手的，同上；food  吃的时候夹在筷子尖上的，原点在筷子尖
//   reach     [x, y] 右手手心要到的地方，局部厘米；手臂按上臂、前臂两段自己弯过去，够不着就伸直指向它（从肩膀算，坐着站着都是约 46 厘米以内够得着）。reachL 给左手（reachR 等于 reach）
//             两手一起拿的东西（抹茶碗、托盘、手机）只给 reach 时左手跟着走。personHand 返回的是 reach 之后手心真正到的位置
//             局部坐标会被 stand 的 flip 左右镜像。要让几只杯子碰在世界里的同一点 (WX, WY)：人站在 (X, Y)、没翻转时 reach: [WX - X, Y - WY]，
//             翻转了的 reach: [X - WX, Y - WY]。反过来，手的世界 X = X + (flip ? -1 : 1) * 返回的 x，世界 Y = Y - 返回的 y。各人要在同一个 Z，不同 Z 先按 kZ 换算
//   from      [x, y] eat / sip / toast 在 k = 0 时筷子尖（杯子）的位置，例如盘子在哪
//   aim       point 抬多高，度，默认 18；photo 朝上拍多少度，默认 0（手机举高，人跟着仰头）；arm 'l' | 'r' 哪只手指、挥；不写时自动选不挡脸的那只（正面、背面用右手，朝右的 q s 用远处的左手）
//   lean      0–1，stand 时身体前倾趴到栏杆上，两臂搭在 rail 高处（等于 pose: 'rail' 加 k）；photo 时身体前倾、手机照举
//   rail      栏杆高，默认 95；counter  sip 时杯子放在这么高的台面上不动，人低头去抿（k 是低到几成）；seat 椅子高，默认 40
//   bend      0–1，sip 时弯腰把嘴凑到柜台上的杯沿，手不端杯，扶在两边台面上，杯子由分镜画。counter 台面高（默认 95），cup 杯子高（默认 8）；杯沿放在 personHand(…, 'mouth') 的 x 处
//   吃冰淇淋：{pose: 'eat', item: 'ice'} 或 eat 加 hold，站着单手举到嘴边（不拿筷子和碗）
//   fan       dance 扇子打开几成；ph 在 play 里是按弦的手滑动的相位，k 是拨子落下几成
//   tone      [颜色, 0–1] 整个人往这个颜色偏，用在逆光、夜里；shadow 0 不画脚下的影子；seed 路人的编号
// personHand(who, o, 'l' | 'r')：手心的局部坐标 [x, y]，单位、方向同上（用了 flip 的，x 要自己反过来）。
//   第三个参数还可以是 'item'（手里东西的中心）'tip'（筷子尖、酒瓶口）'mouth' 'head'（头的中心）
// personHandAngle(who, o, 'item')：手里东西的倾斜，弧度，0 立着，正数顺时针，等于 hold 收到的 tilt（倒酒 k 从 0 到 1，瓶子从 0 转到 1.9）。
//   'r' | 'l'：前臂在画面上的方向，0 朝右，正数朝下。用了 flip 的，画在 stand 外面时角度取反
const {person, personHand, personHandAngle} = (() => {
const D2R = Math.PI / 180, {sin, cos, hypot, atan2, sqrt, abs, min, max} = Math;
const V = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], VM = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const norm = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lk = s => ease(clamp(s));

// ---- 颜色 ----
const downA = c => { const [r, g1, b] = hex(c); return lerp(.32, .11, clamp((r + g1 + b) / 765 * 1.2 - .1)); };      // 浅色羽绒的褶子要淡，深色的反光可以明显
let TONE = null, FINE = true; const memo = {};
const mx = (a, b, k) => { const key = a + b + k.toFixed(3); if (memo[key]) return memo[key]; const A = hex(a), B = hex(b); return memo[key] = '#' + [0, 1, 2].map(i => Math.round(lerp(A[i], B[i], k)).toString(16).padStart(2, '0')).join(''); };
const q = c => TONE && c[0] === '#' ? mx(c, TONE[0], TONE[1]) : c;
const dk = (c, k = .16) => mx(c, '#3a2436', k), lt = (c, k = .14) => mx(c, '#fff4e2', k);

// ---- 谁穿什么 ----
const SKIN = '#f3cfb2', TAN = '#e8bd99';
const CAST = {
  g0: {s: .95, w: 1, skin: '#f6d3b8', hair: '#5a3b2c', style: 'bob', cheek: 1, wear: {kind: 'puffer', c: '#f0e4cf', len: 5, trim: '#d8c6a8'}, inwear: {kind: 'knit', c: '#cc4636', len: 2, trim: '#b23a2e', collar: '#f6ead8'}, hat: 'beanie', hatc: '#cf4231', pants: '#4b5a78', shoe: '#96603f'},
  g1: {s: 1.07, w: 1.06, skin: '#ecc3a0', hair: '#38302f', style: 'short', glasses: 1, wear: {kind: 'coat', c: '#7d8ea4', len: 27, trim: '#64748b'}, inwear: {kind: 'knit', c: '#23918f', len: 3, trim: '#1b7775', collar: '#f4f1ea'}, scarf: '#168a8c', pants: '#474c60', shoe: '#5b4438'},
  g2: {s: 1, w: .95, skin: '#f8d9c0', hair: '#7b4d33', style: 'long', cheek: 1, wear: {kind: 'coat', c: '#dfa534', len: 40, flare: 5, trim: '#c0872a', collar: '#f5ead6'}, inwear: {kind: 'cardi', c: '#e0a83a', len: 5, trim: '#c0872a', collar: '#f7efe0'}, skirt: '#7c4659', pants: '#63485a', shoe: '#6d4335'},
  geikoA: {s: 1.03, w: .9, geiko: 1, skin: '#fbf4ec', hair: '#2f2729', style: 'geiko', wear: {kind: 'kimono', c: '#ecc659', trim: '#bf3a32', obi: '#b83a34', cord: '#f0d49a', lining: '#c9493c', sleeve: 50, flower: '#fff6e2', flower2: '#d9654a'}},
  geikoB: {s: 1, w: .9, geiko: 1, skin: '#fbf4ec', hair: '#2f2729', style: 'geiko', wear: {kind: 'kimono', c: '#a4d3e4', trim: '#c2443c', obi: '#8a4668', cord: '#f0d49a', lining: '#c9566a', sleeve: 50, flower: '#ffffff', flower2: '#e79aa6'}},
  jikata: {s: .98, w: .95, geiko: 1, skin: '#fbf4ec', hair: '#2f2729', style: 'geiko', plain: 1, wear: {kind: 'kimono', c: '#5a5682', trim: '#f2ece2', obi: '#c8a45c', cord: '#a8473e', lining: '#a05a66', sleeve: 30, flower: '#8c88b4', flower2: '#c8a9b8'}},
  guide: {s: 1.01, w: .98, skin: SKIN, hair: '#4a3630', style: 'bun', wear: {kind: 'coat', c: '#4a628f', len: 12, trim: '#3b4f76'}, inwear: {kind: 'blazer', c: '#4a628f', len: 6, trim: '#3b4f76', collar: '#f7f3ea'}, tie: '#ee8060', pants: '#46506a', shoe: '#5b4a48'},
  hotel: {s: 1.05, w: 1.03, skin: TAN, hair: '#3a312e', style: 'short', wear: {kind: 'blazer', c: '#6d3f4a', len: 8, trim: '#e2bf72', collar: '#f7f3ea', gold: 1}, tie: '#d9b469', pants: '#4b4450', shoe: '#4c4040'},
  nakai: {s: .98, w: .95, skin: SKIN, hair: '#40312d', style: 'bun', wear: {kind: 'kimono', c: '#b77d8c', trim: '#f6eee2', obi: '#7c5068', cord: '#e8d3a4', lining: '#e7cfd0', sleeve: 26, apron: '#fbf6ec', flower: '#d5a5b0', flower2: '#d5a5b0'}},
  kuramoto: {s: 1.06, w: 1.08, skin: TAN, hair: '#4a4240', style: 'short', wear: {kind: 'happi', c: '#33538f', len: 16, trim: '#f4efe2', under: '#e9e4d8'}, pants: '#4a5270', shoe: '#5a4a48'},
  taisho: {s: 1.03, w: 1.24, skin: '#e3b088', hair: '#3e3431', style: 'short', stout: 1, brow: 1, wear: {kind: 'samue', c: '#3f5a86', len: 12, trim: '#f3ede0', under: '#f3ede0', apron: '#e9dfca'}, hat: 'hachimaki', hatc: '#f6f0e4', pants: '#46506a', shoe: '#5a4a48', indoorHat: 1},
};
const XC = ['#8c7b9c', '#6f8f86', '#a9705c', '#8b93a6', '#b59a7c', '#5f7698', '#94616f'], XH = ['#46362f', '#6a4a36', '#37312f', '#8b8580', '#5a4038'];
function cast(who, o) {
  let c = CAST[who]; if (!c) { const n = o.seed || 0, r = i => rnd(n + 1.3, i), wc = XC[Math.floor(r(1) * XC.length)];
    c = {s: .94 + r(2) * .14, w: .94 + r(3) * .16, skin: r(4) > .5 ? SKIN : TAN, hair: XH[Math.floor(r(5) * XH.length)], style: ['short', 'bob', 'long', 'bun'][Math.floor(r(6) * 4)], wear: {kind: r(7) > .6 ? 'puffer' : 'coat', c: wc, len: 6 + r(8) * 32, trim: dk(wc, .2)}, scarf: r(9) > .55 ? XC[Math.floor(r(10) * 7)] : 0, hat: r(11) > .65 ? 'beanie' : 0, hatc: dk(XC[Math.floor(r(12) * 7)], .1), pants: ['#505870', '#5d5452', '#4c4a62'][Math.floor(r(13) * 3)], shoe: '#5b4a45'};
    c.inwear = {kind: 'knit', c: wc, len: 3, trim: dk(wc, .2), collar: r(14) > .5 ? '#f2ebde' : 0}; }
  const W0 = o.indoor && c.inwear ? c.inwear : c.wear;
  return {...c, W: W0, hatOn: o.hat !== undefined ? o.hat && (c.hat || 'beanie') : c.hat && (!o.indoor || c.indoorHat) ? c.hat : 0, scarfOn: o.indoor ? 0 : c.scarf, kim: W0.kind === 'kimono'};
}

// ---- 骨架。身体坐标：x 朝自己的左手，y 向上，z 朝前。身高按 160 画，最后整体乘 s ----
const VIEW = {f: 0, q: 34, s: 90, qb: 140, b: 180}, UP = 24, LO = 25, TH = 35.2, SH = 35.2, HR = 15;
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
function ik(S, T, l1, l2, pole) {
  let d = [T[0] - S[0], T[1] - S[1], T[2] - S[2]], L = hypot(...d) || .01; const m = (l1 + l2) * .998, n = abs(l1 - l2) + 2; const u = norm(d); if (L > m) L = m; if (L < n) L = n; const E = V(S, u, L), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - a * a));
  const dt = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2], p = norm(V(pole, u, -dt)); return {mid: V(V(S, u, a), p, h), end: E};
}
// 一只脚：站着、走路。返回脚踝位置和脚的俯仰（脚跟抬起为负）
function footAt(ph, s, amp) {
  const p = fract(ph / TAU) * 2, A = 30 / s, Bk = -40 / s; let z, y = 7, a = 0;
  if (p < 1) { z = lerp(A, Bk, p); if (p < .16) { a = .32 * (1 - p / .16); y += a * 4; } if (p > .58) { a = -.85 * Math.pow((p - .58) / .42, 1.6); const bz = z + 11; z = bz - 11 * cos(a) + 7 * sin(-a) * .5; y = 7 * cos(a) + 11 * sin(-a); } }
  else { const u = p - 1, e = ease(u); z = lerp(Bk + 1.6 + 1.5, A, e); y = lerp(12.8, 8.3, u) + sin(Math.PI * u) * 7; a = lerp(-.85, .32, ease(clamp(u * 1.15))); }
  return {z: z * amp, y: lerp(7, y, amp), a: a * amp};
}
// 每个姿势的身体：骨盆、弯腰、侧弯、转肩、头
function spine(o, sit, k) {
  const r = {x: 0, z: 0, dip: 0, lean: 0, side: 0, twist: 0, hp: 0, hy: 0, hr: 0}, e = lk(k);
  switch (o.pose) {
    case 'bow': r.lean = e * (sit ? .8 : .92); r.z = sit ? 0 : -9 * e; r.hp = -.12 * e; break;
    case 'photo': r.lean = -.03 * e - (o.aim || 0) * D2R * .15 * e; r.hp = .03 + (o.aim || 0) * D2R * .75 * e; { const l = lk(o.lean || 0); r.lean += .4 * l; r.z = -10 * l; } break;
    case 'point': r.hp = (o.aim === undefined ? 18 : o.aim) * D2R * .45 * e; r.twist = .1 * e; r.lean = -.02 * e; break;
    case 'eat': r.lean = lerp(.16, .1, e); r.hp = lerp(-.3, -.04, e); break;
    case 'sip': r.lean = .03; r.hp = lerp(-.14, .1, ramp(k, .55, 1)); break;
    case 'toast': r.lean = .07 * e; r.hp = .06 * e; break;
    case 'pour': r.lean = .14; r.hp = -.28; break;
    case 'play': r.lean = .05; r.hp = -.16; r.hy = .22; r.hr = -.06; r.twist = -.12; break;
    case 'wave': r.hr = -.07 * e; r.side = .03 * e; r.hp = .04; break;
    case 'rail': r.lean = .5 * e; r.hp = .06 * e; r.z = -13 * e; break;
    case 'dance': { const m = sin(Math.PI * clamp(k)); r.side = lerp(-.03, .15, e); r.x = lerp(1, -5, e); r.dip = 3 + 3 * m; r.twist = lerp(.3, -.2, e); r.hp = lerp(-.28, .12, e); r.hr = lerp(.1, -.2, e); r.hy = lerp(.3, -.38, e); r.lean = .05 * (1 - e); break; }
    case 'carry': r.hp = -.05; break;
  }
  return r;
}
function bodyOf(sp, py, w) {
  const dir = a => [sin(sp.side) * cos(a), cos(sp.side) * cos(a), sin(a)], P = [sp.x, py - sp.dip, sp.z], ub = dir(sp.lean * 1.12), mid = V(P, dir(sp.lean * .75), 22), neck = V(mid, ub, 26);
  const cx = cos(sp.twist), sx = sin(sp.twist), X = norm([cx * cos(sp.side), -sin(sp.side), -sx]), sc = V(neck, ub, -4.5), hh = V(neck, norm(V(ub, [0, .5, .12])), 17.5);
  const b = {P, mid, neck, sc, ub, X, F: norm(cross(X, ub)), sr: V(V(sc, X, -13.8 * w), ub, -3), sl: V(V(sc, X, 13.8 * w), ub, -3), head: hh, sp};
  const hp = sp.hp - sp.lean * .55; b.hm = {p: hp, y: sp.hy, r: sp.hr}; b.mouth = V(hh, hrot(b.hm, hsph(0, -32)), HR); return b;
}
const hsph = (lon, lat) => { const a = lon * D2R, b = lat * D2R; return [sin(a) * cos(b), sin(b), cos(a) * cos(b)]; };
function hrot(m, v) { let [x, y, z] = v; const cr = cos(m.r), sr = sin(m.r); [x, y] = [x * cr + y * sr, y * cr - x * sr]; const cp = cos(m.p), sp = sin(m.p); [y, z] = [y * cp + z * sp, z * cp - y * sp]; const cy = cos(m.y), sy = sin(m.y); return [x * cy + z * sy, y, z * cy - x * sy]; }
// 每个姿势的手：r l 手心；er el 手肘朝哪；it 东西的中心；gr gl 手的样子；tilt 东西的倾斜
const EL = [[-.3, -.5, -1], [.3, -.5, -1]], two = {bowl: 1, tray: 1};
function hands(o, b, sit, k, yaw, tl) {
  const py = b.P[1], e = lk(k), rest = sit ? [[-9.5, py + 11, 19], [9.5, py + 11, 19]] : [[-19.5, py - 5, 4], [19.5, py - 5, 4]], x0 = b.P[0];
  const h = {r: rest[0].slice(), l: rest[1].slice(), er: EL[0].slice(), el: EL[1].slice(), gr: 'rest', gl: 'rest', tilt: 0, it: null, tip: null}, m = b.mouth, item = o.item;
  const back = abs(yaw) > 115;
  if (sit) { h.er = [-.5, -.5, -1]; h.el = [.5, -.5, -1]; }
  switch (o.pose) {
    case 'bow': h.r = VM(rest[0], V(b.P, [-4, sit ? 2 : -10, sit ? 30 : 26]), e); h.l = VM(rest[1], V(b.P, [4, sit ? 2 : -10, sit ? 30 : 26]), e); break;
    case 'photo': { const pa = (o.aim || 0) * D2R, c0 = back ? [-21, 8, 19] : [-1, -3, 27], c = V(b.head, [c0[0], c0[1] - 7 + sin(pa) * 30, 13 + c0[2] * cos(pa) * (1 - .3 * sin(pa))]); h.r = VM(rest[0], V(c, [-3.6, 0, 0]), e); h.l = VM(rest[1], V(c, [3.6, -1, 0]), lk(k * 1.15 - .15)); h.gr = h.gl = 'grip'; h.er = [-.9, -1, -.2]; h.el = [.9, -1, -.2]; h.it = VM(rest[0], V(c, [0, 3, 1]), e); break; }
    case 'point': { const ay = abs(yaw), L = o.arm ? o.arm === 'l' : ay >= 20 && ay < 112, d = (ay < 20 ? (L ? -72 : 72) : ay < 70 ? -34 : ay < 112 ? 0 : L ? -58 : 58) * D2R, a = (o.aim === undefined ? 18 : o.aim) * D2R, S = L ? b.sl : b.sr, T = V(S, [-sin(d) * cos(a), sin(a), cos(d) * cos(a)], 46);
      const R0 = rest[L ? 1 : 0], M = V(S, [L ? 6 : -6, -10, 26]), p = VM(VM(R0, M, e), VM(M, T, e), e); if (L) { h.l = p; h.gl = 'point'; } else { h.r = p; h.gr = 'point'; } break; }
    case 'wave': { const L = o.arm ? o.arm === 'l' : abs(yaw) >= 20 && abs(yaw) < 112, g0 = L ? 1 : -1, w = sin(o.wph !== undefined ? o.wph : (o.t || 0) * 9) * 6 * e, p = VM(rest[L ? 1 : 0], [g0 * 27 + w, b.sc[1] + 38 - abs(w) * .3 - 5 * abs(sin(yaw * D2R)), 9 + 17 * abs(sin(yaw * D2R))], e); if (L) { h.l = p; h.gl = 'open'; h.el = [1, -.6, 0]; } else { h.r = p; h.gr = 'open'; h.er = [-1, -.6, 0]; } break; }
    case 'rail': { const y = (o.rail === undefined ? 95 : o.rail) / o._s + 3.5; h.r = VM(rest[0], [-3, y, b.sc[2] + 32], e); h.l = VM(rest[1], [3, y + 2, b.sc[2] + 33], e); { const u = lerp(.35, 1.4, abs(cos(yaw * D2R))); h.er = [-u, -1, -.2]; h.el = [u, -1, -.2]; } if (item) h.gr = 'grip'; break; }
    case 'eat': { const d1 = [lerp(-.08, .85, Math.pow(abs(cos(yaw * D2R)), 7)), .42, -.8], tip0 = o.from ? null : [2, py + 17, 42], d0 = norm([.32, -.62, .72]), dd = norm(VM(d0, norm(d1), lk(k * 1.2))), a = tip0 || tl(o.from, 34), arc = [0, sin(Math.PI * e) * 3, sin(Math.PI * e) * 4], tip = V(VM(a, V(m, hrot(b.hm, [0, 0, 1]), .6), e), arc);
      h.tip = tip; h.r = V(tip, dd, -17); h.gr = 'chop'; h.er = [-1, -.7, -.2]; h.l = [9, py + 27, 23]; h.gl = 'under'; h.el = [1, -.8, -.2]; h.cd = dd; break; }
    case 'sip': {
      if (o.bend !== undefined) { const y = o.counter / o._s + 2.5, z = o._mz - 19; h.r = VM(rest[0], [-22, y, z], e); h.l = VM(rest[1], [22, y, z], e); h.gr = h.gl = 'flat'; h.er = [-.5, -.2, -1]; h.el = [.5, -.2, -1]; break; }
      if (o.counter !== undefined) { h.r = [m[0] - 1, o.counter / o._s + 3, o._mz + 3]; h.it = h.r.slice(); h.gr = 'grip'; h.er = [-1, .1, -.3]; h.l = [15, o.counter / o._s + 3, o._mz + 1]; h.gl = 'flat'; h.el = [1, .1, -.3]; break; }
      const c0 = o.from ? tl(o.from, 24) : [two[item] ? 0 : -6, py + (sit ? 18 : 25), 25], hf = hrot(b.hm, [0, -.18, 1]), c1 = V(m, hf, item === 'ice' ? 9 : two[item] || item === 'lacquer' ? 6 : 3.4), c = V(VM(c0, c1, e), [0, 0, sin(Math.PI * e) * 5]);
      if (item === 'ice') c[1] -= 9 * e;
      h.tilt = lk(ramp(k, .72, 1)) * (item === 'ice' ? 0 : .62); h.it = c; h.gr = 'grip'; h.er = [-.7, -1, 0];
      if (two[item]) { h.r = V(c, [-6.6, -.8, 0]); h.l = V(c, [6.6, -.8, 0]); h.gl = 'grip'; h.el = [.7, -1, 0]; }
      else { h.r = item === 'lacquer' ? V(c, [-5.8, -.4, 0]) : c.slice(); if (o.one || item === 'choko' || item === 'kikichoko') { const f = clamp(abs(sin(yaw * D2R)) * 1.6); h.er = [lerp(-.35, -.1, f), -1, lerp(-.1, -.5, f)]; } else if (item === 'lacquer' || !item) { h.l = V(c, [1.5, -4.6, 0]); h.gl = 'under'; h.el = [1, -.7, -.1]; } } break; }
    case 'toast': { const c0 = o.from ? tl(o.from, 26) : [-8, py + 23, 25], qk = clamp(Math.abs(sin(yaw * D2R)) * 1.7), c1 = [lerp(-19, 7, qk), b.sc[1] + lerp(15, 9, qk), b.sc[2] + lerp(34, 45, qk)]; h.r = V(VM(c0, c1, e), [0, 0, sin(Math.PI * e) * 3]); h.gr = 'grip'; h.er = [lerp(-.2, -.9, ramp(e, .1, .7)), -1, lerp(-.3, 0, ramp(e, .1, .7))]; h.it = h.r.slice(); break; }
    case 'pour': { const c = [-5, py + 30 + 5 * e, 35]; h.r = V(c, [-2, 2, 0]); h.l = V(c, [6, -3, 3]); h.gr = 'grip'; h.gl = 'under'; h.er = [-1, -.45, 0]; h.el = [.9, -.8, 0]; h.tilt = 1.9 * e; h.it = h.r.slice(); break; }
    case 'carry': { const y = py + 27; h.r = [-15, y - 2, 22]; h.l = [15, y - 2, 22]; h.gr = h.gl = 'under'; h.it = [0, y, 24]; h.er = [-.7, -1, -.6]; h.el = [.7, -1, -.6]; break; }
    case 'play': { const sl = .6 + .1 * sin(o.ph || 0); h.neck = [[-13, py + 17, 20], [36, py + 58, 17]]; h.l = V(VM(h.neck[0], h.neck[1], sl), [0, -.5, 1.5]); h.r = [-11, py + 23 - 6 * e, 27]; h.gl = 'grip'; h.gr = 'bachi'; h.er = [-1, -.2, -.2]; h.el = [1, -1, 0]; break; }
    case 'dance': { const A = [-9, py + 20, 22], M = [-24, py + 26, 27], C = [-34, b.sc[1] + 34, 9]; h.r = V(VM(VM(A, M, e), VM(M, C, e), e), [x0, 0, 0]); const A2 = [11, py + 12, 20], M2 = [0, py + 32, 25], C2 = [40, b.sc[1] - 17, 17]; h.l = V(VM(VM(A2, M2, e), VM(M2, C2, e), e), [x0, 0, 0]); h.gr = 'grip'; h.gl = 'sleeve'; h.er = [-1, -.3, -.3]; h.el = [.5, -1, -.2]; h.it = h.r.slice(); break; }
    default: if (item && item !== 'bag') { if (item === 'flag') { h.r = [-26, b.sc[1] + 3, 14]; h.er = [-.6, -1, -.1]; } else if (item === 'phone') h.r = [-5, py + 30, 25]; else if (item === 'ice') h.r = [-9, py + 34, 23]; h.gr = 'grip'; }
  }
  if (item === 'bag' && h.gr === 'rest') h.gr = 'fist'; if (o.itemL === 'bag' && h.gl === 'rest') h.gl = 'fist'; if ((o.hold || o.item) && h.gr === 'rest') h.gr = 'grip'; if ((o.holdL || o.itemL) && h.gl === 'rest') h.gl = 'grip';
  return h;
}
const DEF = {photo: 'phone', sip: 'choko', toast: 'choko', pour: 'tokkuri', carry: 'tray'};
function solve(who, o0, lagK) {
  const c = cast(who, o0), s = c.s, o = {...o0, _s: s}; if (o.pose === undefined) o.pose = 'stand'; if (o.item === undefined && !o.hold) o.item = DEF[o.pose]; if (o.pose === 'walk' && o.ph === undefined) o.ph = 0; if (o.pose === 'eat' && (o.hold || o.item === 'ice')) { o.pose = 'sip'; o.item = 'ice'; }
  if (o.bend !== undefined && o.pose === 'sip') { o.k = o.bend; o.item = ''; o.hold = undefined; if (o.counter === undefined) o.counter = 95; }
  if (o.lean !== undefined && o.pose === 'stand') { o.pose = 'rail'; o.k = o.lean; }
  const kOf = (x, d) => typeof x === 'function' ? x(d) : x === undefined ? 1 : x, k = lagK !== undefined ? lagK : kOf(o.k, 0);
  const sitOf = p => p.pose === 'seiza' || p.pose === 'chair' ? p.pose : p.sit !== undefined ? p.sit : p.pose === 'eat' || p.pose === 'play' ? 'seiza' : 0, sit = sitOf(o);
  const yaw = wrap(o.yaw !== undefined ? o.yaw : VIEW[o.view || 'f'] || 0), th = yaw * D2R, ct = cos(th), st = sin(th), tilt = sit ? .26 : .1;
  const P = p => [p[0] * ct + p[2] * st, -p[1] + (p[2] * ct - p[0] * st) * tilt], dep = p => p[2] * ct - p[0] * st;
  const tl = (xy, z) => { const X = xy[0] / s, Y = xy[1] / s, d = z * ct; return [X * ct - d * st, -Y + d * tilt, X * st + d * ct]; };      // 屏幕上的点放回身体坐标，深度 d 不变
  const walk = !sit && o.ph !== undefined && o.pose !== 'play', go = o.go === undefined ? 1 : o.go, kph = c.kim ? 3 : 1, ph = (o.ph || 0) * kph; let py = sit === 'seiza' ? 19 : sit === 'chair' ? 10 : 78;
  if (walk) py -= c.kim ? .5 * go : go * (1.2 + 4.6 * Math.pow(abs(cos(ph)), 2.2)); if (o.t !== undefined) py += 0;
  const o2 = o.to ? {...o, item: undefined, k: undefined, ...o.to} : null, mix = o2 ? lk(o.mix || 0) : 0, k2 = o2 ? kOf(o2.k, 0) : 0; if (o2 && o2.item === undefined) o2.item = o.item; if (o2) o2.one = o.pose === 'toast' && !two[o2.item];      // 碰完杯接着喝：还是那一只手
  let sp = spine(o, sit, k); if (o2) { const b = spine(o2, sit, k2); for (const i in sp) sp[i] = lerp(sp[i], b[i], mix); }
  if (walk) { sp.lean += .05 * go * (c.kim ? .6 : 1); sp.twist += .1 * sin(ph + Math.PI / 2) * go / kph; }
  if (o.headPitch !== undefined) sp.hp = o.headPitch * D2R + sp.lean * .55; if (o.headYaw !== undefined) { const r = clamp(wrap(o.headYaw - yaw), -80, 80); sp.hy = r * D2R; sp.twist += r * D2R * .22; }
  if (o.counter !== undefined && o.pose === 'sip') { const want = o.bend !== undefined ? (o.counter + (o.cup === undefined ? 8 : o.cup) + .5) / s : o.counter / s + 9; let a = 0, z = 1.35; for (let i = 0; i < 16; i++) { const q0 = (a + z) / 2; bodyOf({...sp, lean: q0, z: -14 * q0}, py, c.w).mouth[1] > want ? a = q0 : z = q0; } const full = bodyOf({...sp, lean: a, z: -14 * a}, py, c.w); o._mz = full.mouth[2]; const e = lk(k); sp.lean = a * e; sp.z = -14 * a * e; sp.hp = lerp(-.1, .12, e); }
  const b = bodyOf(sp, py, c.w); let h = hands(o, b, sit, k, yaw, tl);
  if (o2) { const h2 = hands(o2, b, sit, k2, yaw, tl), A = h, Bb = mix < .5 ? h : h2; h = {...Bb}; for (const f of ['r', 'l', 'er', 'el']) h[f] = VM(A[f], h2[f], mix); if (A.it || h2.it) h.it = VM(A.it || A.r, h2.it || h2.r, mix); h.tilt = lerp(A.tilt, h2.tilt, mix); }
  if (walk && !c.kim) { const w = sin(ph + Math.PI / 2) * go, sw = f => { const z = w * (f === 'r' ? -1 : 1); return [0, abs(z) * 3 + 1, z * 19 + 2]; }; for (const f of ['r', 'l']) if (/rest|fist/.test(h['g' + f])) { const d = sw(f); h[f] = V(h[f], h['g' + f] === 'fist' ? [0, 0, d[2] * .35] : d); h['e' + f] = [f === 'r' ? -.4 : .4, -.6, -1]; } }
  else if (c.kim && !sit) { for (const f of ['r', 'l']) if (h['g' + f] === 'rest') { h[f] = [f === 'r' ? -5 : 5, py + 9, 19]; h['e' + f] = [f === 'r' ? -1 : 1, -.8, -.4]; } }
  if (o.t !== undefined) { const br = sin(o.t * 1.7 + (o.seed || 0) + c.s * 40) * .35; b.sr[1] += br; b.sl[1] += br; b.head = V(b.head, [0, br * .8, 0]); }
  for (const [f, r] of [['r', o.reach || o.reachR], ['l', o.reachL]]) if (r) { const was = h[f], S = f === 'r' ? b.sr : b.sl, d0 = dep(was), d1 = dep(S), at = u => tl(r, 0).map((v, i) => v + lerp(d0, d1, u) * [-st, tilt, ct][i]), far = u => hypot(...V(at(u), S, -1)) > (UP + LO) * .995; let u = 0; if (far(0)) { if (far(1)) u = 1; else { let a = 0, z = 1; for (let i = 0; i < 14; i++) { const m = (a + z) / 2; far(m) ? a = m : z = m; } u = z; } } h[f] = at(u); if (f === 'r') { const mv = V(h.r, was, -1); if (h.it) h.it = V(h.it, mv); if (h.tip) h.tip = V(h.tip, mv); if ((two[o.item] || o.pose === 'carry' || o.pose === 'photo' || h.gl === 'under' && o.pose !== 'eat') && !o.reachL) h.l = V(h.l, mv); } }
  if ((o.reach || o.reachR) && o.reachL && two[o.item] && h.it) h.it = VM(h.r, h.l, .5);
  const ar = ik(b.sr, h.r, UP, LO, h.er), al = ik(b.sl, h.l, UP, LO, h.el); if (h.it && !two[o.item] && o.pose !== 'photo') h.it = V(h.it, V(ar.end, h.r, -1)); if (h.tip) h.tip = V(h.tip, V(ar.end, h.r, -1)); h.r = ar.end; h.l = al.end;
  // 腿
  const leg = side => { const H = V(b.P, [side * 7.2 * c.w, -1.5, 0]); let A, a = 0, out = side * .12;
    if (sit === 'seiza') { const K = [side * 9, 9.5, 27]; return {H: V(H, [0, 0, 3]), K, A: [side * 6.5, 6, -17], a: -1.3}; }
    if (sit === 'chair') { const K = [side * 8.4, 8, 33], sh = (o.seat === undefined ? 40 : o.seat) / s; const L = min(sh - 6, SH - 1); const sw = o.swing ? sin(o.swing + side) * 4 : 0; return {H, K, A: [side * 8, 7 - max(L, 20), 32 + sw + (sh > SH + 6 ? 0 : 0)], a: 0}; }
    if (walk) { const f = c.kim ? {z: 0, y: 6, a: 0} : footAt(ph + (side > 0 ? 0 : Math.PI), s, go); if (c.kim) { const p = fract((ph + (side > 0 ? 0 : Math.PI)) / TAU) * 2, S3 = 70 / 3 / s; f.z = (p < 1 ? lerp(.5, -.5, p) : lerp(-.5, .5, ease(p - 1))) * S3 * go; f.y = 6 + (p > 1 ? sin(Math.PI * (p - 1)) * 2.4 * go : 0); } A = [side * 5.5, f.y, f.z]; a = f.a; }
    else if (o.pose === 'dance') { const e = lk(k); A = [side * 6 + (side < 0 ? -5 * e : 3 * e), 6, side < 0 ? 7 * e : -2]; out = side * .4; }
    else A = [side * 7.4, 7, side > 0 ? 1.5 : -1.5];
    const r = ik(H, A, TH, SH, [out, 0, 1]); return {H, K: r.mid, A: r.end, a}; };
  return {c, s, o, k, sit, yaw, ct, st, tilt, P, dep, b, h, ar, al, L: leg(1), R: leg(-1), walk, ph, go};
}
// 手里东西实际画出来的倾斜：弧度，0 是立着，正数是顺时针
function tiltOf(R) { const {o, h, ct, st} = R, drink = o.pose === 'sip' || (o.to && o.to.pose === 'sip'); if (two[o.item]) return abs(ct) > .9 ? 0 : -h.tilt * Math.sign(st || 1); return h.tilt * (st < -.3 ? -1 : 1) * (drink ? abs(ct) > .9 ? .3 : -1 : 1); }
function personHandAngle(who, o = {}, w = 'item') { const R = solve(who, o); if (w === 'item') return tiltOf(R); const a = w === 'l' ? R.al : R.ar, e = R.P(a.mid), p = R.P(a.end); return atan2(p[1] - e[1], p[0] - e[0]); }
function personHand(who, o = {}, w = 'r') {
  const R = solve(who, o), h = R.h; let p = w === 'l' ? h.l : w === 'mouth' ? R.b.mouth : w === 'head' ? R.b.head : w === 'item' ? h.it || h.r : h.r;
  if (w === 'tip') { if (h.tip) p = h.tip; else { const [x, y] = R.P(h.it || h.r), T = spout(R.o.item), a = tiltOf(R); return [x * R.s + T * sin(a), y * R.s - T * cos(a)]; } }
  const [x, y] = R.P(p); return [x * R.s, y * R.s];
}
const spout = i => i === 'bottle' ? 25 : 12;

// ---- 画形状：全部由圆的外包形拼成 ----
function hullPts(pts) { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = l => { const r = []; for (const p of l) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; const u = f(pts), rv = pts.slice().reverse(); return u.concat(f(rv)); }
class Shape { constructor() { this.p = new Path2D(); this.b = [1e9, 1e9, -1e9, -1e9]; }
  poly(pts) { const b = this.b; pts.forEach((p, i) => { i ? this.p.lineTo(p[0], p[1]) : this.p.moveTo(p[0], p[1]); b[0] = min(b[0], p[0]); b[1] = min(b[1], p[1]); b[2] = max(b[2], p[0]); b[3] = max(b[3], p[1]); }); this.p.closePath(); return this; }
  hull(circles) { const pts = [], N = 32; for (const [x, y, r] of circles) for (let i = 0; i < N; i++) { const a = i / N * TAU; pts.push([x + cos(a) * r, y + sin(a) * r]); } return this.poly(hullPts(pts)); }
  fill(c, sh = 1) { const [x0, y0, x1, y1] = this.b, G = g.createLinearGradient(x0, y0, lerp(x0, x1, .75), y1); G.addColorStop(0, q(lt(c, .16 * sh))); G.addColorStop(.42, q(c)); G.addColorStop(1, q(dk(c, .2 * sh))); g.fillStyle = G; g.fill(this.p); return this; }
  mat(kind, a, s = .34, rot = 0) { if (FINE) MAT.fill(kind, {path: this.p, a, s, rot}); return this; } }
// 一条弯的管子：pts 是 [x, y, r]，中间圆滑
function limb(pts, S = new Shape()) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(pts.length - 1, i + 2)]; for (let j = 0; j < 7; j++) { const u = j / 7, f = n => { const m0 = (c[n] - a[n]) * .32, m1 = (d[n] - b[n]) * .32, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[n] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[n] + (u3 - u2) * m1; }; o.push([f(0), f(1), f(2)]); } } o.push(pts[pts.length - 1]); for (let i = 0; i < o.length - 1; i++) S.hull([o[i], o[i + 1]]); return S; }
const line = (pts, c, w) => { g.strokeStyle = q(c); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const curve = (a, b, c, col, w) => { g.strokeStyle = q(col); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.stroke(); };
const el = (x, y, rx, ry, c, r = 0) => { g.fillStyle = q(c); g.beginPath(); g.ellipse(x, y, max(.01, rx), max(.01, ry), r, 0, TAU); g.fill(); };
const box = (x, y, w, h, r, c) => { g.fillStyle = q(c); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const shp = (d, c) => { g.fillStyle = q(c); g.fill(new Path2D(d)); };

// ---- 现成的东西，原点在手心 ----
const ITEM = {
  choko: () => { g.translate(0, -2.2); g.scale(1.2, 1.2); cup('#f7f3ea', 0); }, kikichoko: () => { g.translate(0, -2.2); g.scale(1.25, 1.25); cup('#fbfaf6', 1); },
  mug: () => { box(-5.4, -9.5, 10.8, 17, 1.8, 'rgba(236,243,246,.5)'); box(-4.4, -6.6, 8.8, 13, 1.2, '#eaa93a'); box(-4.4, -6.6, 3, 13, 1.2, '#f2bd58'); el(0, -7.6, 5.6, 2.7, '#fffaf0'); el(-3, -9, 2.7, 2.3, '#fffaf0'); el(2.2, -9.4, 3, 2.4, '#fffaf0'); },
  bowl: () => { shp('M-7.6-5.2C-7.4 2-4 5-2.8 5.4L-2.8 6.8H2.8L2.8 5.4C4 5 7.4 2 7.6-5.2Z', '#59504c'); shp('M-7.6-5.2C-7.5-1.6-6.4.8-5.2 2.4C-3.6-1-3-3-3-5.2Z', '#7a6d64'); el(0, -5.2, 7.6, 1.9, '#8a7b70'); el(0, -5, 6.6, 1.35, '#a3b861'); el(-1.4, -5.2, 3, .6, '#c5d488'); },
  lacquer: () => { shp('M-7-4.4C-6.8 1.6-3.8 3.8-2.8 4L-2.8 5.6H2.8L2.8 4C3.8 3.8 6.8 1.6 7-4.4Z', '#a8362b'); shp('M-7-4.4C-6.8-1-6 .8-5 2C-3.6-.6-3-2.4-3-4.4Z', '#c9543f'); el(0, -4.4, 7, 1.8, '#3e2826'); el(0, -4.1, 6, 1.2, '#c79a5c'); },
  rice: () => { shp('M-5.6-3.4C-4-9.4 4-9.4 5.6-3.4Z', '#fffdf6'); el(-1.8, -5.8, 1.2, .5, '#efe8da', -.4); el(1.8, -6.6, 1.2, .5, '#efe8da', .3); shp('M-6.6-3.6C-6.4 1.8-3.4 3.6-2.4 3.8L-2.4 5.2H2.4L2.4 3.8C3.4 3.6 6.4 1.8 6.6-3.6Z', '#e9eef2'); shp('M-6.5-2.4C-3 -1.2 3-1.2 6.5-2.4L6.2-.6C3 .6-3 .6-6.2-.6Z', '#5f7fae'); },
  ice: () => { shp('M-4.2-3L-1.2 9.5Q0 10.6 1.2 9.5L4.2-3Z', '#d9a464'); line([[-2.8, 1], [1.6, 6]], '#c08a4c', .6); line([[2.8, 1], [-1.6, 6]], '#c08a4c', .6); el(0, -4, 5.6, 3.2, '#fbf6ea'); el(.4, -7.4, 4.5, 2.9, '#fffaf0'); el(-.1, -10.2, 3, 2.3, '#fbf6ea'); shp('M-2-11C-1-13.6.6-14.4 1.8-15.4C2-13 2.4-12 1.8-10.4Z', '#fffaf0'); el(1.5, -4, 3.4, 1.1, '#ebe0cc'); },
  bag: i => { const w = 11 * max(.45, i.sx); g.save(); g.rotate(i.swing || 0); line([[-w * .5, 13], [-w * .3, 1.5], [0, 0], [w * .3, 1.5], [w * .5, 13]], '#b79f80', .9); const G = g.createLinearGradient(-w, 12, w, 42); G.addColorStop(0, q(lt(i.c || '#f3ead8'))); G.addColorStop(1, q(dk(i.c || '#f3ead8', .16))); g.fillStyle = G; g.beginPath(); g.roundRect(-w, 12, w * 2, 27, 1.2); g.fill(); box(-w, 21, w * 2, 6, 0, i.c2 || '#d97a5a'); g.restore(); },
  phone: i => { const w = 4 * max(.2, i.sx); box(-w, -9, w * 2, 15.5, 1.3, '#4a5160'); if (i.back) box(-w + .7, -8.2, w * 2 - 1.4, 13.9, .8, '#dbe9f2'); else if (i.sx > .4) { el(-w + 2.2, -6.6, 1.15, 1.15, '#8d98ab'); } },
  flag: i => { if (!i.back) g.scale(-1, 1); line([[0, 7], [1.5, -47]], '#c9b08a', 1.2); const a = sin((i.t || 0) * 4.4) * 1.6, b = sin((i.t || 0) * 4.4 - 1.3) * 2.4; shp(`M1.5-47Q10${-49 + a} 25${-46 + b}L24.4${-31 + b}Q10${-34 + a} 1-31Z`, '#f08a62'); shp(`M1.3-41.5Q10${-44 + a} 24.8${-41 + b}L24.6${-36.4 + b}Q10${-39.4 + a} 1.2-36.8Z`, '#fff4e2'); },
  tokkuri: () => { shp('M-2-12L2-12L1.6-7.4C5.4-4.6 5.4-1 5.2 5.4Q5 7 3.4 7H-3.4Q-5 7-5.2 5.4C-5.4-1-5.4-4.6-1.6-7.4Z', '#f1ece1'); shp('M-2-12L-.6-12L-.7-7C-3-4-3 1-2.8 7H-3.4Q-5 7-5.2 5.4C-5.4-1-5.4-4.6-1.6-7.4Z', '#fffdf7'); shp('M-5.3 1.4H5.3V3H-5.3Z', '#6484b4'); el(0, -12, 2.4, .8, '#dcd3c2'); },
  bottle: () => { shp('M-1.6-25H1.6L1.8-15C5-12 5-9 5-6V13Q5 15 3.4 15H-3.4Q-5 15-5 13V-6C-5-9-5-12-1.8-15Z', '#4d7a68'); shp('M-1.6-25H-.4L-.5-15C-3-12-3-9-3-6V15H-3.4Q-5 15-5 13V-6C-5-9-5-12-1.8-15Z', '#76a38d'); box(-5, -4, 10, 14, .5, '#f6efde'); box(-1.2, -2, 2.4, 10, .3, '#4a5f96'); },
  tray: i => { const w = lerp(13, 23, i.sx); el(0, 1.6, w, 3.6, '#5c2f2b'); el(0, .2, w, 3.8, '#a53c30'); el(0, 0, w - 1.8, 2.8, '#7d2f2a'); },
};
function cup(c, ring) { shp('M-4.2-4L-3.2 3.2Q-3 4 0 4T3.2 3.2L4.2-4Z', dk(c, .06)); shp('M-4.2-4L-3.2 3.2Q-3 3.8-1.4 3.9L-1.6-4Z', c); el(0, -4, 4.2, 1.15, dk(c, .2)); el(0, -3.9, 3.5, .8, '#e9f0f0'); if (ring) { el(0, -3.9, 2, .45, '#3d62a8'); el(0, -3.9, 1.1, .24, '#e9f0f0'); shp('M-3.9-2L3.9-2L3.8-1L-3.8-1Z', '#3d62a8'); } }
function fanFig(r, open) {
  const a = Math.PI * .44 * max(.04, open), A = -Math.PI / 2, n = 12; const arc = (r0, r1, c) => { g.fillStyle = q(c); g.beginPath(); g.arc(0, 0, r1, A - a, A + a); if (r0) g.arc(0, 0, r0, A + a, A - a, true); else g.lineTo(0, 0); g.closePath(); g.fill(); };
  for (let i = 0; i <= n; i++) { const w = A - a + 2 * a * i / n; line([[0, 0], [cos(w) * r * .5, sin(w) * r * .5]], '#8a5f3a', .9); }
  arc(r * .42, r, '#fbf3df'); arc(r * .42, r * .52, '#d9ae48'); arc(r * .95, r, '#d9ae48');
  if (open > .4) { g.save(); g.beginPath(); g.arc(0, 0, r * .95, A - a, A + a); g.arc(0, 0, r * .52, A + a, A - a, true); g.clip(); el(r * .2, -r * .76, r * .17, r * .17, '#d04a38'); el(-r * .5, -r * .5, r * .3, r * .1, '#e3bd5e', -.7); el(-r * .22, -r * .64, r * .24, r * .07, '#e3bd5e', -.35); el(r * .62, -r * .44, r * .22, r * .08, '#e3bd5e', .9); g.restore(); }
  for (let i = 0; i < n; i++) if (i % 2) { const w = A - a + 2 * a * i / n, v = a * 2 / n; g.fillStyle = 'rgba(120,80,50,.10)'; g.beginPath(); g.arc(0, 0, r, w, w + v); g.arc(0, 0, r * .42, w + v, w, true); g.closePath(); g.fill(); } el(0, 0, 1.3, 1.3, '#6a4630');
}

// ---- 头 ----
const HAIRLINE = { bob: l => { const a = abs(l); return a < 64 ? 17 + 2.4 * sin(l * .19 + 1) : a < 80 ? lerp(17, -46, lk((a - 64) / 16)) : -50; }, short: l => { const a = abs(l); return a < 50 ? 33 + 5 * sin((l + 20) * .05) - (a > 30 ? (a - 30) * .3 : 0) : a < 70 ? lerp(27, 4, (a - 50) / 20) : a < 84 ? lerp(4, -16, (a - 70) / 14) : a < 106 ? lerp(-16, 2, (a - 84) / 22) : lerp(2, -36, lk((a - 106) / 24)); }, long: l => { const p = l + 16, a = abs(l); return a < 62 ? 40 - abs(p) * .4 - (p > 0 ? p * .1 : 0) : a < 78 ? lerp(p > 0 ? 1 : 20, -50, lk((a - 62) / 16)) : -54; }, bun: l => { const p = l - 14, a = abs(l); return a < 62 ? 40 - abs(p) * .34 : a < 88 ? lerp(p > 0 ? 24 : 14, -8, (a - 62) / 26) : a < 104 ? lerp(-8, 6, (a - 88) / 16) : lerp(6, -34, lk((a - 104) / 26)); }, geiko: l => { const a = abs(l); return a < 58 ? 38 - Math.pow(a / 58, 3) * 16 : a < 82 ? lerp(22, -4, (a - 58) / 24) : a < 104 ? lerp(-4, 4, (a - 82) / 22) : lerp(4, -26, lk((a - 104) / 26)); } };
function headFig(R) {
  const {c, o, b, P, ct, st} = R, m = b.hm, C = P(b.head), rot = v => { const p = hrot(m, v); return [p[0] * ct + p[2] * st, p[1], p[2] * ct - p[0] * st]; };
  const at = (lon, lat, r = HR) => { const p = rot(hsph(lon, lat)); return [C[0] + p[0] * r, C[1] - p[1] * r * 1.03, p[2]]; }, off = (x, y, z) => { const p = rot([x, y, z]); return [C[0] + p[0], C[1] - p[1], p[2]]; };
  const roll = (() => { const a = rot([0, 1, 0]); return atan2(a[0], max(.35, a[1])); })(), H = c.hair, fz = rot([0, 0, 1])[2], hat = c.hatOn;
  // 罩在头上的一层：线以上都盖住
  const capOn = (fn, r, col, sh = 1) => { const N = 80, L = []; for (let i = 0; i < N; i++) { const l = -180 + 360 * i / N, p = rot(hsph(l, fn(l))); L.push([p[0], -p[1], p[2]]); } const pole = rot(norm([0, 1, -.35])); let n = 0; for (const p of L) if (p[2] >= 0) n++; const S = new Shape(), X = (a, k = r) => [C[0] + a[0] * k, C[1] + a[1] * k * 1.03], ring = (a0, a1) => { const o = []; const m = max(2, Math.ceil(abs(a1 - a0) / .12)); for (let i = 0; i <= m; i++) { const a = lerp(a0, a1, i / m); o.push(X([cos(a), sin(a)])); } return o; };
    if (!n) { if (pole[2] > 0) S.poly(ring(0, TAU)).fill(col, sh); return; }
    if (n === N) { S.poly(L.map(p => X(p))).fill(col, sh); return; }
    let best = 0, bi = 0; for (let i = 0; i < N; i++) if (L[i][2] < 0 && L[(i + N - 1) % N][2] >= 0) { let j = 0; while (L[(i + j) % N][2] < 0) j++; if (j > best) { best = j; bi = i; } }
    const run = []; for (let j = 0; j < N - best; j++) { const p = L[(bi + best + j) % N]; if (p[2] >= 0) run.push(p); else { const d = hypot(p[0], p[1]); run.push([p[0] / d, p[1] / d]); } }
    const A = run[run.length - 1], Bq = run[0], a0 = atan2(A[1], A[0]), mid = atan2(-pole[1], pole[0]), pos = x => ((x % TAU) + TAU) % TAU; let a1 = pos(atan2(Bq[1], Bq[0]) - a0); if (pos(mid - a0) > a1) a1 -= TAU; S.poly(run.map(p => X(p)).concat(ring(a0, a0 + a1))).fill(col, sh); };
  const blobs = [], blob = (x, y, z, rx, ry, col, rr = 0) => { const p = off(x, y, z); blobs.push([p[2], () => { const S = new Shape(), pts = [], a0 = roll + rr; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, X = cos(a) * rx, Y = sin(a) * ry; pts.push([p[0] + X * cos(a0) - Y * sin(a0), p[1] + X * sin(a0) + Y * cos(a0)]); } S.poly(pts).fill(col); }]); };
  const scalp = (x, y, z, rx, ry) => { blob(x, y, z, rx, ry, H); blobs[blobs.length - 1][0] = -20; };      // 头发的厚度：永远在脸后面，低头也不压住额头
  const sc = abs(fz);      // 正对时为 1，侧面为 0
  if (c.style === 'bob') { blobs.push([-fz * 4 - .8, () => { const a = off(0, 3, -2.5), l = off(-9.5, -9, -3), r = off(9.5, -9, -3), k = off(0, -9, -9); new Shape().hull([[a[0], a[1], 15.4], [l[0], l[1], 6.6], [r[0], r[1], 6.6], [k[0], k[1], 6.4]]).fill(H); }]); }
  if (c.style === 'short') scalp(1, 8, -1, 14.6, 10.4);
  if (c.style === 'long') scalp(0, 3, -3, 15.6, 14.4);
  if (c.style === 'bun') { if (c.wear.kind === 'kimono') blob(0, 11, -11, 7.6, 7, H); else blob(0, 18.5, -5, 7.4, 6.6, H); scalp(0, 2, -2, 15.4, 14.6); }
  if (c.style === 'geiko') { blob(-13, 1.5, -2, 6 + 3 * (1 - sc), 10, H, .18 * sc); blob(13, 1.5, -2, 6 + 3 * (1 - sc), 10, H, -.18 * sc); blob(0, -2, -11.5, 6.5 + 4 * sc, 9, H); blob(0, 14, -1, 12.5 - 1.5 * (1 - sc), 8, H); blob(0, 20.5, -5, 8.4 + 2 * (1 - sc), 5.4, H); }
  // 顺序：后面的发团、脸、头发、前面的发团、五官
  const ord = blobs.sort((a, b) => a[0] - b[0]); for (const x of ord) if (x[0] < 0) x[1]();
  new Shape().poly(Array.from({length: 40}, (_, i) => { const a = i / 40 * TAU, y = sin(a), jaw = y > 0 ? 1 - .1 * y * y : 1; return [C[0] + cos(a) * HR * .985 * jaw, C[1] + y * HR * 1.04]; })).fill(c.skin, c.geiko ? .35 : .55);
  const ear = s => { const p = at(s * 92, -6, HR * .98); if (p[2] > -.35 && c.style !== 'bob' && c.style !== 'long') { el(p[0], p[1], 2.6 + .6 * max(0, p[2]), 3.8, dk(c.skin, .05), roll); el(p[0] + .2, p[1] + .2, 1.3, 2.1, dk(c.skin, .17), roll); } };
  const ns = at(0, -13, HR); if (ns[2] > -.2 && ns[2] < .62) el(ns[0] - .5 * Math.sign(ns[0] - C[0]), ns[1], 1.7, 1.6, c.skin);
  // 五官
  const side = clamp(1 - abs(fz) * 1.25), vis = p => clamp((p[2] - .06) / .2), face = o.face || 'calm', ink = '#4a3230';
  if (fz > -.65) {
    const brow = face === 'wow' ? 5 : face === 'laugh' || face === 'smile' ? 1.5 : 0, t = o.t, auto = t === undefined ? 0 : (() => { const f = fract(t / 3.7 + c.s * 7.3 + (o.seed || 0) * .37); return f > .965 ? 1 : 0; })(), blink = o.blink !== undefined ? o.blink : auto;
    for (const s of [-1, 1]) {
      const w = lon => { const p = at(lon, 0); return max(.25, sqrt(max(0, 1 - Math.pow((p[0] - C[0]) / HR, 2)))); };
      const ck = at(s * 37, -21); if (ck[2] > .05) { g.globalAlpha = vis(ck) * (c.geiko ? .3 : c.cheek ? .5 : .3) * (face === 'calm' ? .75 : 1); el(ck[0], ck[1], 3.3 * w(s * 37), 2.1, '#ee8d7c', roll); g.globalAlpha = 1; }
      const eo = 22 + 14 * side, e = at(s * eo, -3.5), W = w(s * eo); if (e[2] > .06) { g.save(); g.globalAlpha = vis(e); g.translate(e[0], e[1]); g.rotate(roll); g.scale(W, 1);
        if (c.geiko) { if (face === 'wow') el(0, 0, 1.5, 1.6, ink); curve([-2.8, -.5], [0, 1.6], [2.8, -.5], ink, 1.1); curve([s * 2, .1], [s * 3, .1], [s * 3.7, -.8], '#c4433a', .8); }
        else if (blink > .5 || face === 'eat') curve([-2.4, -.3], [0, 1.9], [2.4, -.3], ink, 1.1);
        else if (face === 'laugh') curve([-2.4, 1], [0, -2], [2.4, 1], ink, 1.2);
        else { const big = face === 'wow' ? 1.18 : 1; el(0, 0, 1.55 * big, 2.15 * big * (1 - blink), ink); el(-.45, -.8, .5, .6, '#fff8ee'); if (face === 'smile') curve([-1.9, 2.7], [0, 2.1], [1.9, 2.7], dk(c.skin, .2), .5); }
        g.restore(); }
      const bw = at(s * eo, 16 + brow); if (bw[2] > .06 && !(hat === 'beanie' && brow < 3 && 0)) { g.save(); g.globalAlpha = vis(bw) * (c.geiko ? .65 : .9); g.translate(bw[0], bw[1]); g.rotate(roll); g.scale(W, 1); curve([-2.4, s < 0 ? .4 : -.1], [0, -1.3], [2.4, s < 0 ? -.1 : .4], c.geiko ? '#7a5a54' : mx(H, c.skin, .15), c.brow ? 1.9 : 1.15); g.restore(); }
    }
    const n = at(0, -14); if (n[2] > .5) { g.globalAlpha = .55 * vis(n); curve([n[0] - 1, n[1] + .4], [n[0], n[1] + 1.1], [n[0] + 1, n[1] + .4], dk(c.skin, .32), .8); g.globalAlpha = 1; }
    const chew = face === 'eat' && t !== undefined ? sin(t * 11) * .5 : 0, mo = at(0, -33 - chew * 2); if (mo[2] > .02) { const W = max(.3, sqrt(max(0, 1 - Math.pow((mo[0] - C[0]) / HR / .84, 2)))); g.save(); g.globalAlpha = vis(mo); g.translate(mo[0], mo[1]); g.rotate(roll); g.scale(W, 1);
      if (c.geiko) { shp('M-1.9 0Q-1-1.2 0-.6Q1-1.2 1.9 0Q0 2 -1.9 0Z', '#c8342e'); }
      else if (face === 'laugh') { shp('M-3.6-1Q0-.2 3.6-1Q3.2 3.4 0 3.4T-3.6-1Z', '#96403a'); el(0, 2.4, 1.8, .9, '#e58273'); }
      else if (face === 'wow') { el(0, .5, 1.6, 2.1, '#96403a'); el(0, 1.4, 1, .8, '#e58273'); }
      else if (face === 'smile') curve([-3.2, -.7], [0, 2.4], [3.2, -.7], '#9c4a40', 1.15);
      else if (face === 'eat') curve([-1.9, .1], [0, 1.4 + chew], [1.9, .1], '#9c4a40', 1.2);
      else curve([-2.1, -.2], [0, 1.1], [2.1, -.2], '#9c4a40', 1.05);
      g.restore(); } }
  if (c.style === 'geiko' && fz < .4) { const n = at(180, -48); if (n[2] > .1) el(n[0], n[1] + 2, 4.5, 5, c.skin); }
  capOn(HAIRLINE[c.style], HR + (c.style === 'geiko' ? .9 : .8), H); ear(-1); ear(1);
  { const p = at(-30, 58, HR + .5), p2 = at(28, 60, HR + .5), pm = at(0, 66, HR + .5); if (!hat && (!FINE || c.style === 'geiko') && min(p[2], p2[2]) > .05) curve(p, [pm[0] * 2 - (p[0] + p2[0]) / 2, pm[1] * 2 - (p[1] + p2[1]) / 2], p2, lt(H, .16), 1.6); }
  if (FINE && !hat && c.style !== 'geiko') { const fn = HAIRLINE[c.style]; for (const [lo, w, up] of [[-58, .9, 54], [-30, 1.3, 58], [0, .8, 52], [24, 1.2, 57], [52, .9, 53], [128, 1, 52], [165, 1.2, 54], [-150, 1.1, 53]]) { const a = [], b = []; for (let i = 0; i <= 10; i++) { const u = i / 10, l = lo * lerp(.8, 1, u), lat = lerp(max(up, fn(lo) + 14), fn(lo) + 5, u), h = sin(Math.PI * u) * w / cos(lat * D2R), v = at(l - h, lat, HR + .8), z = at(l + h, lat, HR + .8); if (v[2] > .08) { a.push(v); b.unshift(z); } } if (a.length > 5) new Shape().poly(a.concat(b)).fill(dk(H, .22), .2); }
    for (const [l0, l1, la, h, arc] of [[-52, 12, 57, 6, 6]]) { const up = [], lo = []; for (let i = 0; i <= 12; i++) { const u = i / 12, l = lerp(l0, l1, u), w = sin(Math.PI * u) * h / 2, m = la + arc * sin(Math.PI * u); const a = at(l, m + w, HR + .9), b = at(l, m - w, HR + .9); if (b[2] > .12) { up.push(a); lo.unshift(b); } } if (up.length > 4) { g.globalAlpha = .42; new Shape().poly(up.concat(lo)).fill(lt(H, .24), .2); g.globalAlpha = 1; } } }
  if (c.glasses) { for (const s of [-1, 1]) { const e = at(s * (22 + 14 * side), -4, HR + .6); if (e[2] > .08) { const W = max(.28, sqrt(max(0, 1 - Math.pow((e[0] - C[0]) / HR / 1.04, 2)))); g.save(); g.translate(e[0], e[1]); g.rotate(roll); g.fillStyle = 'rgba(255,255,255,.16)'; g.strokeStyle = q('#6b5348'); g.lineWidth = .95; g.beginPath(); g.ellipse(0, 0, 4.5 * W, 4.3, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } const arm = [38, 55, 72, 86].map(l => at(s * l, -3, HR + .7)).filter(p => p[2] > 0); if (arm.length > 1) line(arm, '#6b5348', .9); } const br = [-8, 0, 8].map(l => at(l, -2, HR + 1)); if (br[1][2] > .25) line(br, '#6b5348', .9); }
  for (const x of ord) if (x[0] >= 0) x[1]();
  if (hat === 'beanie') { capOn(() => 24, HR + 2, c.hatc); { const p = off(0, 13.2, -2), S = new Shape(), pt = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, X = cos(a) * 14.6, Y = sin(a) * 8.8; pt.push([p[0] + X * cos(roll) - Y * sin(roll), p[1] + X * sin(roll) + Y * cos(roll)]); } const arc = []; for (let l = -180; l <= 180; l += 6) { const v = at(l, 27, HR + 2); if (v[2] > -.05) arc.push(v); } const pu = rot([0, 1, 0]), ux = pu[0] * 60, uy = -Math.max(.3, pu[1]) * 60; if (arc.length > 2) { arc.sort((a, b) => (a[0] - b[0]) * -uy - (b[1] - a[1]) * -ux); const e0 = arc[0], e1 = arc[arc.length - 1], ex = [(e1[0] - e0[0]) * .2, (e1[1] - e0[1]) * .2]; g.save(); g.beginPath(); g.moveTo(e0[0] - ex[0], e0[1] - ex[1]); for (const v of arc) g.lineTo(v[0], v[1]); g.lineTo(e1[0] + ex[0], e1[1] + ex[1]); g.lineTo(e1[0] + ex[0] * 2 + ux, e1[1] + ex[1] * 2 + uy); g.lineTo(e0[0] - ex[0] * 2 + ux, e0[1] - ex[1] * 2 + uy); g.closePath(); g.clip(); } if (p[2] < 12) S.poly(pt).fill(c.hatc); if (arc.length > 2) g.restore(); } const ring = []; for (let l = -180; l <= 180; l += 6) ring.push(at(l, 25, HR + 2)); const vb = []; let cur = []; for (const p of ring) { if (p[2] > -.12) cur.push(p); else { if (cur.length > 1) vb.push(cur); cur = []; } } if (cur.length > 1) vb.push(cur); const s0 = g.lineCap; if (FINE) for (let la = 36; la < 84; la += 5.6) { const st = 8.5 / max(.22, cos(la * D2R)); for (let l = -180; l < 180; l += st) { const a = at(l, la + 5, HR + 2.1), m = at(l + st * .5, la, HR + 2.1), z = at(l + st, la + 5, HR + 2.1); if (m[2] < .16) continue; g.globalAlpha = min(1, m[2] * 2); line([a, m], lt(c.hatc, .17), .75); line([m, z], dk(c.hatc, .2), .75); g.globalAlpha = 1; } } for (const v of vb) { line(v, dk(c.hatc, .12), 7.6); } for (let l = -180; l < 180; l += 13) { const a = at(l, 34, HR + 2.2), z = at(l, 17, HR + 2.2); if (a[2] > .1 && z[2] > .1) { line([a, z], lt(c.hatc, .15), 1.1); const a2 = at(l + 5, 34, HR + 2.2), z2 = at(l + 5, 17, HR + 2.2); line([a2, z2], dk(c.hatc, .3), .8); } }
    const pm = off(0, 23, -3); el(pm[0], pm[1], 6, 5.8, lt(c.hatc, .1)); if (FINE) for (let i = 0; i < 74; i++) { const a = i * 2.39996, d = 6.1 * sqrt((i + .5) / 74), x = pm[0] + cos(a) * d, y = pm[1] + sin(a) * d, up = clamp(.5 - (cos(a) * .45 + sin(a) * .75) * d / 9); line([[x, y], [x + cos(a) * 1.7, y + sin(a) * 1.7]], up > .5 ? lt(c.hatc, (up - .5) * .9) : dk(c.hatc, (.5 - up) * .7), .8); } else el(pm[0] - 1.6, pm[1] - 1.8, 3, 2.8, lt(c.hatc, .26)); g.lineCap = s0; }
  if (hat === 'hachimaki') { const f = (a, z) => { const r = []; for (let l = a; l <= z; l += 8) r.push(at(l, 27, HR + 1.3)); return r; }; const ring = f(-180, 180); let cur = []; const seg = []; for (const p of ring) { if (p[2] > 0) cur.push(p); else { if (cur.length > 1) seg.push(cur); cur = []; } } if (cur.length > 1) seg.push(cur); for (const s of seg) { line(s, dk(c.hatc, .12), 5); line(s.map(p => [p[0], p[1] - .7]), c.hatc, 3.6); } for (let l = -180; l < 180; l += 18) { const a = at(l, 32, HR + 1.6), z = at(l + 7, 22, HR + 1.6); if (a[2] > .1 && z[2] > .1) line([a, z], dk(c.hatc, .22), .8); } const k = at(26, 30, HR + 3); if (k[2] > -.1) { el(k[0] - 1.8, k[1] - 2.4, 3.6, 1.9, c.hatc, -.9); el(k[0] + 2, k[1] - 2, 3.6, 1.9, dk(c.hatc, .07), -.3); el(k[0], k[1], 2, 2, c.hatc); } }
  if (c.style === 'geiko') { const km = [-52, -30, 0, 30, 52].map(l => at(l, 62, HR + 5.4)); if (km[2][2] > -.1) line(km, '#d9ae48', 2.4);
    const fl = off(12.5, 11.5, 7.5); if (fl[2] > -6 && !c.plain) { const sw = b.sw || 0; for (let i = 0; i < 4; i++) { const x = fl[0] + 1.6 + i * 1.5; line([[x - .6, fl[1] + 1], [x + sw * .5 + sin((o.t || 0) * 2.2 + i) * .4, fl[1] + 6], [x + sw + sin((o.t || 0) * 2.2 + i) * .8, fl[1] + 11 - i]], '#f0b9b4', 1); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; el(fl[0] + cos(a) * 2.6, fl[1] + sin(a) * 2.6, 2.1, 2.1, '#e2604f'); } el(fl[0], fl[1], 1.4, 1.4, '#f6d795'); }
    const pn = off(-14, 15, 2), pn2 = off(-7, 15, 2); if (pn[2] > -3) { line([pn2, pn], '#d9ae48', 1.2); el(pn[0], pn[1], 1.9, 1.9, c.plain ? '#d9ae48' : '#e2604f'); } }
  if (c.style === 'bun' && c.wear.kind === 'kimono') { const p = off(8, 13, -9), p1 = off(-3, 9, -12); if (p[2] > -8) { line([p, p1], '#d9ae48', 1.1); el(p[0], p[1], 1.7, 1.7, '#c9493c'); } }
}

// 羽绒服：一格一格往外鼓。每一格自己上面受光、下面转暗，格和格之间被缝线勒进去，缝边挤出短褶。哑光，不画反光条
function pillow(S, c, y0, y1, k = 1) { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, q(dk(c, .1 * k))); G.addColorStop(.16, q(lt(c, .1 * k))); G.addColorStop(.38, q(lt(c, .17 * k))); G.addColorStop(.66, q(c)); G.addColorStop(.9, q(dk(c, .2 * k))); G.addColorStop(1, q(dk(c, .34 * k))); g.fillStyle = G; g.fill(S.p); }
const dimple = (x, y, a, r, l, k) => { g.save(); g.translate(x, y); g.rotate(a); glowAt([44, 30, 66], k, 0, 0, l, r, 1); g.restore(); };      // 缝边挤出来的浅窝：软的，没有线
function puffArm(a, m, z, c) {                                             // a 肩，m 肘，z 袖口，各是 [x, y, 半径]；上臂三格、前臂三格
  const at = u => { const [p, n, v] = u < 1 ? [a, m, u] : [m, z, u - 1], e = (p, n) => lerp(p, n, v), k = .16 * Math.max(0, 1 - abs(u - 1) * 3); return [lerp(e(p[0], n[0]), (a[0] + z[0]) / 2, k), lerp(e(p[1], n[1]), (a[1] + z[1]) / 2, k), e(p[2], n[2])]; };
  const deep = hex(c).reduce((a, v) => a + v) < 540, SH = deep ? [12, 18, 52] : [150, 128, 124], LT = deep ? [62, 92, 158] : [255, 250, 238];
  const N = 6, S = new Shape(), J = Array.from({length: N + 1}, (_, i) => at(i * 2 / N)), M = Array.from({length: N}, (_, i) => at((i + .5) * 2 / N)), glow = (x, y, ang, rx, ry, col, k) => { g.save(); g.translate(x, y); g.rotate(ang); glowAt(col, k, 0, 0, rx, ry, 1.1); g.restore(); };
  M.forEach((h, i) => { const p = J[i], n = J[i + 1]; S.hull([[p[0], p[1], p[2] * .93], [h[0], h[1], h[2] * 1.07]]).hull([[h[0], h[1], h[2] * 1.07], [n[0], n[1], n[2] * .93]]); });
  S.fill(c, .7); g.save(); g.clip(S.p);
  M.forEach((h, i) => { const p = J[i], n = J[i + 1], dx = n[0] - p[0], dy = n[1] - p[1], l = hypot(dx, dy) || 1, ang = atan2(dy, dx), nx = -dy / l, ny = dx / l, sg = nx * .7 + ny > 0 ? -1 : 1, R = h[2];      // 每一格：朝光的一侧鼓出来发亮，另一侧转暗
    glow(h[0] - nx * sg * R * .95, h[1] - ny * sg * R * .95, ang, l * .62 + 2, R * .75, SH, deep ? .36 : .3); glow(h[0] + nx * sg * R * .35, h[1] + ny * sg * R * .35, ang, l * .6 + 1.5, R * .8, LT, (deep ? .15 : .4) * (i ? 1 : .4)); });
  for (let i = 1; i < N; i++) { const p = J[i], o = J[i - 1], n = J[i + 1], dx = n[0] - o[0], dy = n[1] - o[1], l = hypot(dx, dy); if (l < 1) continue; const tx = dx / l, ty = dy / l, R = p[2] * 1.12, bow = 2.6 * clamp(l / 9);      // 缝线：绕着袖管弯过去，两边一层层暗下去
    const arc = d => { g.beginPath(); g.moveTo(p[0] - ty * R + tx * d, p[1] + tx * R + ty * d); g.quadraticCurveTo(p[0] + tx * (bow * 2 + d), p[1] + ty * (bow * 2 + d), p[0] + ty * R + tx * d, p[1] - tx * R + ty * d); g.stroke(); };
    const see = clamp((l - 3) / 7); g.lineCap = 'butt'; for (const [w, k, d] of [[5.4, .12, -.8], [3.4, .16, -.5], [1.8, .24, -.2], [.8, .7, 0]]) { g.globalAlpha = k * see; g.strokeStyle = q(dk(c, .32)); g.lineWidth = w; arc(d); } g.globalAlpha = .45 * see; g.strokeStyle = q(lt(c, .16)); g.lineWidth = 1.2; arc(1.5); g.globalAlpha = see;
    if (FINE) for (let j = 0; j < 6; j++) { const w = -.75 + .3 * j + .14 * (rnd(j, i + 5) - .5), s = j % 2 ? 1 : -1, y = bow * (1 - w * w) + s * 1.9; dimple(p[0] - ty * R * w + tx * y, p[1] + tx * R * w + ty * y, atan2(ty, tx) + .4 * (rnd(j, i + 7) - .5), 1 + .7 * rnd(j, i + 8), 2 + 2 * rnd(j, i + 9), deep ? .14 : .05); } g.globalAlpha = 1; }
  g.restore();
}

// ---- 身子。一圈一圈的椭圆套起来 ----
function person(who, o = {}) {
  TONE = o.tone || null; const R = solve(who, o), {c, s, b, h, P, dep, ct, st, sit, L, walk, go, ph} = R, Q = R.R, W = c.W, kind = W.kind, kim = c.kim; o = R.o;
  // 晚到的袖子和衣摆
  let lagR = null; const kl = o.kLag !== undefined ? o.kLag : typeof o.k === 'function' ? o.k(-.14) : null; if (kl !== null && !(o.to && o.mix > 0)) lagR = solve(who, {...o, k: kl}, kl);
  const P2 = p => { const v = P(p); return v; }, rP = (p, r) => { const v = P(p); return [v[0], v[1], r]; };
  g.save(); g.scale(s, s); { const m = g.getTransform(); FINE = hypot(m.a, m.b) > 2; }      // 一厘米占几个像素：够大才画指缝、发丝
  // 影子
  if (o.shadow !== 0) { const a = o.shadow === undefined ? .2 : o.shadow, f = sit === 'chair' ? null : 1; if (f) { const cx = P([0, 0, sit ? 6 : (L.A[2] + Q.A[2]) / 2])[0]; g.globalAlpha = a; const G = sit ? 34 : 25 + abs(L.A[2] - Q.A[2]) * .32 * abs(st); g.drawImage(radialSprite([58, 40, 62], .9), cx - G, -G * .17, G * 2, G * .34); g.globalAlpha = 1; } }
  const fat = c.stout ? 1.22 : 1, w = c.w, X = b.X, F = b.F, Pz = [sin(0), 0, 1];
  const ring = (p, a, bb, x = X, f = F) => ({p, a, b: bb, x, f});
  const spread = walk ? abs(L.A[2] - Q.A[2]) : 0, mz = walk ? (L.A[2] + Q.A[2]) / 2 : 0, puff = kind === 'puffer' ? 1.14 : kind === 'coat' ? 1.06 : 1;
  const H0 = [1, 0, 0], F0 = [0, 0, 1], blend = (a, z, k) => norm(VM(a, z, k));
  const tors = [ring(V(b.neck, b.ub, 1), 6.5, 6.2), ring(V(b.sc, b.ub, 1.5), 14 * w, 8), ring(V(b.sc, b.ub, -4), 17.4 * w, 10 * puff), ring(VM(b.sc, b.mid, .55), 17 * w * puff, 11 * puff * fat), ring(b.mid, 15.6 * w * puff * (kim ? .96 : 1), 10.6 * puff * fat * (kim ? .95 : 1)), ring(VM(b.mid, b.P, .5), 16.2 * w * puff, 11.4 * puff * fat, blend(X, H0, .5), blend(F, F0, .5)), ring(V(b.P, [0, 2, 0]), 17 * w * puff, 12 * puff * fat, H0, F0)];
  const lerpR = (A, u) => { u = clamp(u, 0, A.length - 1); const i = min(A.length - 2, Math.floor(u)), f = u - i, a = A[i], z = A[i + 1]; return {p: VM(a.p, z.p, f), a: lerp(a.a, z.a, f), b: lerp(a.b, z.b, f), x: blend(a.x, z.x, f), f: blend(a.f, z.f, f)}; };
  const eN = 32, ell = r => { const o = []; for (let i = 0; i < eN; i++) { const a = i / eN * TAU; o.push(P(V(V(r.p, r.x, r.a * sin(a)), r.f, r.b * cos(a)))); } return o; };
  const tube = (A, S = new Shape()) => { const D = []; const n = (A.length - 1) * 2; for (let i = 0; i <= n; i++) D.push(ell(lerpR(A, i / 2))); for (let i = 0; i < n; i++) S.poly(hullPts(D[i].concat(D[i + 1]))); return S; };
  const on = (A, u, deg, out = 0) => { const r = lerpR(A, u), a = deg * D2R, n = V([r.x[0] * sin(a), r.x[1] * sin(a), r.x[2] * sin(a)], r.f, cos(a)), v = P(V(V(V(r.p, r.x, r.a * sin(a)), r.f, r.b * cos(a)), n, out)); v[2] = dep(n); return v; };
  const seam = (A, list, col, lw, out) => { let cur = []; const fl = () => { if (cur.length > 1) line(cur, col, lw); cur = []; }; for (const [u, d] of list) { const p = on(A, u, d, out); p[2] > .02 ? cur.push(p) : fl(); } fl(); };
  const along = (u0, d0, u1, d1, n = 8, bend = 0) => Array.from({length: n + 1}, (_, i) => [lerp(u0, u1, i / n), lerp(d0, d1, i / n) + bend * sin(Math.PI * i / n)]);
  const patch = (A, u0, u1, d0, d1, col, sh = 1) => { const pts = [], N = 10; let vis = 0; const add = (u, d) => { const p = on(A, u, d, .3); if (p[2] > -.05) { pts.push(p); vis++; } }; for (let i = 0; i <= N; i++) add(u0, lerp(d0, d1, i / N)); for (let i = 1; i <= 6; i++) add(lerp(u0, u1, i / 6), d1); for (let i = 1; i <= N; i++) add(u1, lerp(d1, d0, i / N)); for (let i = 1; i < 6; i++) add(lerp(u1, u0, i / 6), d0); if (vis > 3) new Shape().poly(pts).fill(col, sh); };

  // ---- 腿 ----
  const skirtc = o.indoor && c.skirt, foot = (l, near) => { const a = l.a, A = l.A, z = sit === 'chair' ? 1 : 1; if (sit === 'seiza') { const t = P(A); el(t[0], t[1], 6, 4, kim ? '#f7f3ea' : mx(c.shoe, '#e9e0d2', .75)); return; }
    const f = (dy, dz) => { const y = dy * cos(a) + dz * sin(a), zz = dz * cos(a) - dy * sin(a); return V(A, [zz * .34 * (l === L ? 1 : -1) * (sit || walk ? .5 : 1), y, zz]); }, sock = o.indoor && !o.shoes, col = kim ? '#f8f4ec' : sock ? mx(c.shoe, '#efe6d8', .78) : c.shoe, r = kim ? 3.5 : 4.8;
    const heel = rP(f(-7 + r, -2.5), r), ball = rP(f(-7 + r * .92, 9), r * .92), toe = rP(f(-7 + r * .7, 12.5), r * .7), an = rP(f(0, 0), kim ? 3.6 : 4.9); const S = new Shape().hull([heel, ball, toe]).hull([an, heel, rP(f(-3.4, 4), r * .8)]); S.fill(near ? col : dk(col, .14)); if (!kim && !sock) { const h1 = P(f(-7 + .8, -5)), t1 = P(f(-7 + .8, 14)); if (hypot(h1[0] - t1[0], h1[1] - t1[1]) > 8) line([h1, t1], dk(col, .4), 1.5); } if (kim) { const h1 = P(f(-7, -5)), t1 = P(f(-7, 14)); if (hypot(h1[0] - t1[0], h1[1] - t1[1]) > 6) line([h1, t1], '#b8564a', 1.8); } };
  const legCol = kim ? W.c : skirtc && !sit ? c.pants : c.pants, thighCol = kim ? W.c : skirtc ? skirtc : c.pants;
  const legFig = (l, near) => { const col = near ? thighCol : dk(thighCol, .13), low = kim ? '#f8f4ec' : near ? c.pants : dk(c.pants, .13);
    if (sit === 'seiza') { const ft = rP(l.A, 5); new Shape().hull([rP(l.K, 7.4), ft]).fill(dk(kim || skirtc ? thighCol : c.pants, .16)); foot(l, near); new Shape().hull([rP(l.H, 11 * fat), rP(VM(l.H, l.K, .55), 10.4), rP(l.K, 8.6)]).fill(col); return; }
    if (sit === 'chair') { foot(l, near); limb([rP(l.K, 7), rP(VM(l.K, l.A, .5), 6.4), rP(V(l.A, [0, 2, 0]), 5.2)]).fill(kim ? col : low); new Shape().hull([rP(l.H, 10.5 * fat), rP(l.K, 8)]).fill(col); return; }
    foot(l, near); if (!kim) limb([rP(l.H, 9.4 * fat), rP(l.K, 7.2), rP(V(l.A, [0, 4, 0]), 5.7)]).fill(low).mat('cloth', .16, .3); };
  const dl = dep(VM(L.K, L.A, .5)), dr = dep(VM(Q.K, Q.A, .5)), legs = dl < dr ? [[L, 0], [Q, 1]] : [[Q, 0], [L, 1]];
  const same = abs(ct) > .9 && !walk;
  const front = p => dep(p) > dep(b.P) - 3;

  // ---- 上身连衣摆 ----
  const A = tors.slice(), len = W.len || 0;
  if (!sit) {
    if (kim) { const e = o.pose === 'dance' ? lk(R.k) : 0, eL = lagR ? lk(lagR.k) : e, sh = (eL - e) * 14, sw = walk ? sin(ph) * 1.2 * go : 0, fz = walk ? (L.A[2] + Q.A[2]) * .2 : 0, hem = [b.P[0] * .2 + sh + (o.pose === 'dance' ? 5 * eL : 0), 3.4, -1 + fz];
      A.push(ring(VM(V(b.P, [sh * .2, -18, 0]), hem, .06), 16.4 * w, 12), ring([lerp(b.P[0], hem[0], .5) + sh * .1 - (o.pose === 'dance' ? 2.4 * eL : 0), 40, .5], 14.6 * w, 11), ring([hem[0] * .85 + sw * .5, 16, hem[2]], 13.8 * w + spread * .1, 11 + spread * .3), ring(hem, 15.4 * w + (o.pose === 'dance' ? 3.4 : 0), 12.4 + spread * .4)); }
    else { const fl = W.flare || 0, bl = b.sp.lean * .7 * clamp(1.3 - len / 30), hF = norm([0, -sin(bl), cos(bl)]), n = len > 20 ? 2 : 1; for (let i = 1; i <= n; i++) { const u = i / n; A.push(ring([b.P[0] * (1 - u * .3), b.P[1] - len * u * cos(bl), b.P[2] * (1 - u * .4) - len * u * sin(bl) + mz * .3 * u * len / 40], (17.6 + fl * u + (len > 20 ? 1 : 0)) * w * puff, (12.4 + fl * .7 * u) * puff * fat + spread * .16 * u * min(1, len / 30), H0, hF)); } }
  }
  const nT = tors.length - 1, nA = A.length - 1;
  // 手臂
  const slR = kim ? 0 : kind === 'puffer' ? [8, 7.8, 6.4] : kind === 'coat' ? [7, 6.6, 6] : kind === 'happi' || kind === 'samue' ? [7.2, 7.2, 7] : [6.7, 6, 5.1];
  const bodyShape = tube(A);
  // 垂直于手臂的一圈，画到屏幕上
  const ell2 = (p, d, r) => { const e = P(p), f = P(V(p, d, 9)), a = atan2(f[1] - e[1], f[0] - e[0]), rx = clamp(r * abs(dep(d)), .35, r * .55), o = []; for (let i = 0; i < 32; i++) { const t = i / 32 * TAU, x = cos(t) * rx, y = sin(t) * r; o.push([e[0] + x * cos(a) - y * sin(a), e[1] + x * sin(a) + y * cos(a)]); } return o; };
  const armFig = (side, frontal) => {
    const a = side < 0 ? R.ar : R.al, S0 = side < 0 ? b.sr : b.sl, gr = side < 0 ? h.gr : h.gl, E = a.mid, H = a.end, dir = norm(V(H, E, -1)), wr = V(H, dir, -4.6), col = frontal ? W.c : dk(W.c, .1), S0b = V(S0, b.ub, -1);
    if (frontal && !kim) { g.save(); g.clip(bodyShape.p); g.translate(1.5, 2.6); g.globalAlpha = .13; const S = limb([rP(S0b, slR[0]), rP(E, slR[1]), rP(wr, slR[2])]); g.fillStyle = q('#3a2436'); g.fill(S.p); g.restore(); }
    const palm = P(H), wp = P(wr), w0 = [wp[0] - palm[0], wp[1] - palm[1]], pe = P(E), da = hypot(...w0) > 1.2 ? atan2(-w0[1], -w0[0]) : atan2(palm[1] - pe[1], palm[0] - pe[0]), near = dep(dir) > .08;
    const skin = c.skin, hnd = () => handBase(palm, da, gr, skin, side, w0);
    if (kim) { sleeve(side, S0b, E, wr, H, frontal, hnd); }
    else { const wide = kind === 'happi' || kind === 'samue', end = wide ? VM(E, wr, kind === 'happi' ? .5 : .62) : V(wr, dir, 1.2), r = wide ? 7.4 : slR[2], cc = kind === 'happi' || kind === 'samue' ? W.trim : kind === 'blazer' ? W.gold ? W.trim : W.collar : W.trim, wd = kind === 'coat' || kind === 'blazer' ? 1.5 : wide ? 2 : 3;
      const hand = () => { if (wide) limb([rP(near ? end : E, 4.7), rP(wr, 3.9)]).fill(kind === 'happi' ? W.under : skin, .6); hnd(); };
      if (!near) hand(); limb([rP(S0b, slR[0]), rP(E, slR[1]), rP(V(end, dir, -r * .75), r)]).fill(col, .6).mat(kind === 'coat' ? 'cloth' : 'wool', kind === 'puffer' ? 0 : kind === 'coat' ? .2 : kim ? 0 : .3, kind === 'coat' ? .3 : .16); if (kind === 'puffer') puffArm(rP(S0b, slR[0]), rP(E, slR[1]), rP(V(end, dir, -r * .75), r), col); new Shape().poly(hullPts(ell2(V(end, dir, -r * .75), dir, r).concat(ell2(V(end, dir, -wd), dir, r)))).fill(dk(col, .05), .5);
      cuff(end, dir, r, wd, cc); if (near) hand(); }
    // 手里的东西，再盖上手指
    const fnR = side < 0 ? o.hold : o.holdL, it = side < 0 ? o.item : o.itemL !== undefined ? o.itemL : o.pose === 'eat' && !o.holdL ? 'rice' : 0, info = {k: R.k, tilt: 0, sx: abs(ct), back: abs(R.yaw) > 95, t: o.t, c: o.bagc || (who === 'g1' ? '#e8eef0' : who === 'g0' ? '#f7efe0' : '#f0dcd0'), c2: who === 'g1' ? '#4f9c98' : who === 'g0' ? '#d9604a' : '#8a5468', swing: walk ? sin(ph * 1 + side) * .1 * go : 0};
    const put = (p, fn, dx, dy) => { const v = P(p); g.save(); g.translate(v[0], v[1]); g.scale(1 / s, 1 / s); fn(); g.restore(); };
    if (side < 0) {
      if (h.cd) { const tip = P(h.tip), d0 = P(V(h.tip, h.cd, -23)), n = norm([-(tip[1] - d0[1]), tip[0] - d0[0], 0]); if (o.food) put(h.tip, () => o.food(info)); line([[d0[0] + n[0] * 1.1, d0[1] + n[1] * 1.1], [tip[0] + n[0] * .5, tip[1] + n[1] * .5]], '#8a3a30', .95); line([[d0[0] - n[0] * 1.1, d0[1] - n[1] * 1.1], [tip[0] - n[0] * .5, tip[1] - n[1] * .5]], '#a5493a', .95); fingers(palm, da, gr, skin, w0); return; }
      if (gr === 'bachi') { const v = palm; g.save(); g.translate(v[0], v[1]); g.rotate(.35); shp('M-1.2-5L1.2-5L1.4 3L6 11L-6 11L-1.4 3Z', '#f6ecd8'); g.restore(); fingers(palm, da, 'grip', skin, w0); return; }
      if (o.pose === 'dance') { const e = lk(R.k), a = lerp(.9, -.42, e) * Math.sign(ct || 1); g.save(); g.translate(palm[0], palm[1]); const sq = max(.3, abs(ct)); g.scale(lerp(1, sq, .8), 1); g.rotate(a); fanFig(31, o.fan === undefined ? 1 : o.fan); g.restore(); fingers(palm, da, 'grip', skin, w0); return; }
      if (!two[it] && !(o.pose === 'carry')) { const at = h.it && o.pose !== 'photo' ? h.it : o.pose === 'photo' && h.it ? h.it : H; if (fnR || ITEM[it]) { info.tilt = tiltOf(R); put(at, () => { if (fnR) fnR(info); else { g.rotate(info.tilt); ITEM[it](info); } }); } }
    } else if (fnR || ITEM[it]) put(gr === 'under' ? V(H, [0, 4.5, 0]) : H, () => fnR ? fnR(info) : ITEM[it](info));
    fingers(palm, da, gr, skin, w0);
  };
  // 旧的袖口：和服用
  function band(p, p2, r, col) { const n = hypot(p[0] - p2[0], p[1] - p2[1]), a = n > .05 ? atan2(p[1] - p2[1], p[0] - p2[0]) : 0; el((p[0] + p2[0]) / 2, (p[1] + p2[1]) / 2, max(1.5, n * .8), r, col, a); }
  // 袖口：一圈有宽度的布。朝着镜头时看得见里面的暗，手从里面出来
  function cuff(at, dir, r, wd, col) { const e = P(at), b0 = P(V(at, dir, -wd)), z = dep(dir), f = P(V(at, dir, 9)), a = atan2(f[1] - e[1], f[0] - e[0]), rx = clamp(r * abs(z), .35, r * .55), pts = [], ring = (c, k) => { const o = []; for (let i = 0; i < 32; i++) { const t = i / 32 * TAU, x = cos(t) * rx * k, y = sin(t) * r * k; o.push([c[0] + x * cos(a) - y * sin(a), c[1] + x * sin(a) + y * cos(a)]); } return o; };
    new Shape().poly(hullPts(ring(e, 1).concat(ring(b0, 1.02)))).fill(col, .7); if (z > .08) { new Shape().poly(ring(e, .97)).fill(lt(col, .12), .3); new Shape().poly(ring(e, .85)).fill(dk(W.c, .34), .5); } }
  // 手。局部：原点手心，x 顺着前臂朝指尖。w 是手腕相对手心的位置。整只手一个轮廓，指缝是画上去的细线，画得很小时省掉
  function handBase(p, a, gr, skin, side, w) { g.save(); g.translate(p[0], p[1]); const sk = dk(skin, .03), th = side * (ct >= 0 ? 1 : -1);
    if (gr === 'under' || gr === 'flat') { new Shape().hull([[w[0], w[1], 3], [w[0] * .3, 1.4 + w[1] * .3, 3.2]]).hull([[-2.6, 1.6, 2.7], [2.6, 1.6, 2.7]]).fill(sk, .4); if (gr === 'flat' && FINE) for (const x of [-1.6, .5, 2.6]) line([[x, .2], [x + .3, 2.6]], dk(skin, .2), .4); g.restore(); return; }
    g.rotate(a); const palm = (x, r) => new Shape().hull([[-4.9, 0, 2.9], [x, 0, r]]).fill(sk, .4);
    if (gr === 'point') { palm(-.2, 3.7); line([[1, -1.4], [9.6, -1.7]], sk, 2.7); if (FINE) for (const y of [.2, 1.9]) line([[.6, y], [3, y + .1]], dk(skin, .2), .45); line([[-2, 2.4 * th], [1.6, 1.4 * th]], dk(skin, .09), 2); }
    else if (gr === 'open') { palm(0, 4.2); for (let i = 0; i < 4; i++) { const v = -.42 + i * .28; line([[2, sin(v) * 5.5], [8 - abs(i - 1.4) * .7, sin(v) * 10]], sk, 2.35); } line([[-1, 3.4 * -side], [3, 6.8 * -side]], sk, 2.4); if (FINE) curve([-1.6, 2.2], [.4, .6], [1.2, -2.4], dk(skin, .12), .45); }
    else if (gr === 'sleeve') { el(-3.4, 0, 4, 3, sk); el(-1, 0, 4, 3.2, sk); line([[1, -.8], [6.4, .2]], sk, 2.3); line([[1, 1], [5.6, 1.7]], sk, 2.1); }
    else if (gr === 'rest') { new Shape().hull([[-4.9, 0, 2.7], [-.4, 0, 3.4]]).hull([[-.4, 0, 3.4], [2.3, .2, 2.4]]).fill(sk, .4); line([[-1.8, -2.3 * th], [1, -2.8 * th]], dk(skin, .07), 2); if (FINE) for (const y of [-1, .5, 1.9]) line([[1.2, y], [3.9, y * .85 + .1]], dk(skin, .18), .4); }
    else palm(.4, 3.9);
    g.restore(); }
  // 握着东西的手：盖在东西前面，从手腕一直连到指尖
  function fingers(p, a, gr, skin, w) { if (!/grip|chop|fist|under/.test(gr)) return; g.save(); g.translate(p[0], p[1]); const sk = lt(skin, .06), gap = dk(skin, .24);
    if (gr === 'under') { const S = new Shape(); if (w) S.hull([[w[0], w[1], 2.8], [w[0] * .2, 2.4 + w[1] * .2, 2.4]]); S.hull([[-2.9, 2.2, 1.8], [2.9, 2.2, 1.8]]); for (let i = 0; i < 4; i++) S.hull([[-3.3 + i * 2.2, 2, 1.35], [-3.5 + i * 2.3, -.7 + abs(i - 1.4) * .35, 1.2]]); S.fill(sk, .35); if (FINE) for (let i = 0; i < 3; i++) line([[-2.3 + i * 2.25, -.5], [-2.2 + i * 2.2, 2.2]], gap, .42); }
    else { g.rotate(a); g.translate(-.5, 0); g.scale(.86, .86); const S = new Shape().hull([[-5.4, 0, 2.7], [-1.8, 0, 3.6]]); for (let i = 0; i < 4; i++) S.hull([[-1.4, -2.9 + i * 1.95, 1.2], [2.5 - abs(i - 1.3) * .5, -3.1 + i * 2.05, 1.25]]); S.fill(sk, .35); if (FINE) for (let i = 0; i < 3; i++) line([[-.3, -2.05 + i * 2], [2.8 - abs(i - 1) * .3, -2.1 + i * 2.05]], gap, .42); }
    g.restore(); }
  function sleeve(side, S0, E, wr, H, frontal, hnd) {
    const D = W.sleeve, col = frontal ? W.c : dk(W.c, .12), a = P(S0), e = P(E), v = P(wr), la = lagR ? (side < 0 ? lagR.ar : lagR.al) : null, lv = la ? lagR.P(la.end) : P(H), dx = la ? clamp((lv[0] - P(H)[0]) * .8, -16, 16) : 0, dy = la ? clamp((lv[1] - P(H)[1]) * .45, -9, 9) : 0; b.sw = side > 0 ? dx * .3 : b.sw;
    const hz = clamp(abs(v[0] - e[0]) / 14 + max(0, e[1] - v[1]) / 20), up = max(0, e[1] - v[1]) / LO, dl = D * lerp(.42, 1, hz), n = (() => { const l = hypot(v[0] - e[0], v[1] - e[1]) || 1; return [-(v[1] - e[1]) / l, (v[0] - e[0]) / l]; })(), sg = n[1] >= 0 ? 1 : -1;
    // 布从手腕和手肘往下垂，下角圆，里角收向腋下
    const top = [[a[0], a[1], 7.4], [e[0], e[1], 6.6], [v[0], v[1], 5.6]], bot = [v[0] + n[0] * sg * 4 + dx, v[1] + dl + dy], inn = [lerp(e[0], v[0], .12 - .1 * up) + dx * .7 + (e[0] - v[0]) * .1, max(e[1] + D * .72, lerp(e[1], v[1], .3) + D * .8) + dy * .6], ax = [lerp(a[0], e[0], .55), lerp(a[1], e[1], .55) + 7];
    if (sit) { const fl = sit === 'seiza' ? 3 : 26; bot[1] = min(bot[1], fl); inn[1] = min(inn[1], fl); }
    const hang = new Path2D(); hang.moveTo(ax[0], ax[1]); hang.lineTo(e[0], e[1]); hang.lineTo(v[0] + n[0] * -sg * 3, v[1] + n[1] * -sg * 3); hang.quadraticCurveTo(v[0] + (bot[0] - v[0]) * .3 + (v[0] - e[0]) * .1, lerp(v[1], bot[1], .5), bot[0], bot[1] - 5); hang.quadraticCurveTo(bot[0] + (inn[0] - bot[0]) * .02, bot[1] + 1, bot[0] + (inn[0] - bot[0]) * .24, bot[1] + (inn[1] - bot[1]) * .24 + 1); hang.quadraticCurveTo((bot[0] + inn[0]) / 2, (bot[1] + inn[1]) / 2 + 2.4, inn[0] + (bot[0] - inn[0]) * .22, inn[1]); hang.quadraticCurveTo(inn[0], inn[1] - 1, inn[0] + (ax[0] - inn[0]) * .12, inn[1] - 7); hang.quadraticCurveTo(lerp(inn[0], ax[0], .55), lerp(inn[1], ax[1], .42), ax[0], ax[1]); hang.closePath();
    if (frontal) { g.save(); g.clip(bodyShape.p); g.translate(1.6, 2.4); g.globalAlpha = .12; g.fillStyle = q('#3a2436'); g.fill(hang); g.restore(); }
    g.save(); g.translate(-Math.sign(bot[0] - inn[0]) * -1.1, 1.1); g.fillStyle = q(W.lining); g.fill(hang); g.restore();
    const thin = Math.abs(bot[0] - inn[0]) < 14 ? limb([[(e[0] + v[0]) / 2, (e[1] + v[1]) / 2 + 2, 5.5], [(e[0] + v[0] + bot[0] + inn[0]) / 4, ((e[1] + v[1]) / 2 + (bot[1] + inn[1]) / 2) / 2, 6], [(bot[0] + inn[0]) / 2, (bot[1] + inn[1]) / 2 - 7, 6.5]]) : null;      // 袖子侧对镜头时也有厚度
    hnd(); const G = g.createLinearGradient(v[0], min(a[1], v[1]), (v[0] + inn[0]) / 2, max(bot[1], inn[1])); G.addColorStop(0, q(lt(col, .12))); G.addColorStop(.35, q(col)); G.addColorStop(1, q(dk(col, .17))); g.fillStyle = G; g.fill(hang); if (thin) g.fill(thin.p); limb(top).fill(col, .5);
    curve([lerp(e[0], v[0], .45), lerp(e[1], v[1], .45) + 6], [lerp(e[0], v[0], .5) + dx * .3, lerp(v[1], bot[1], .4)], [lerp(inn[0], bot[0], .5), lerp(inn[1], bot[1], .5) - 7], dk(col, .17), .9);
    if (D > 40) { g.save(); g.clip(hang); const cx = lerp(bot[0], inn[0], .42), cy = lerp(bot[1], inn[1], .42) - 6; blossom(cx, cy, 4.2, 0); blossom(cx + 7, cy - 9, 2.8, 1); blossom(cx - 8, cy - 5, 2.4, 0); g.restore(); }
    band(P(V(wr, norm(V(H, E, -1)), .8)), P(V(wr, norm(V(H, E, -1)), -.6)), 5.3, W.trim);
  }
  function blossom(x, y, r, n) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + n; el(x + cos(a) * r * .55, y + sin(a) * r * .55, r * .46, r * .46, n % 2 ? W.flower2 : W.flower); } el(x, y, r * .24, r * .24, '#e3b04a'); }

  // ---- 顺序：远的腿、远的手、身子、近的腿、头、近的手 ----
  const bz = y => y > b.mid[1] ? VM(b.mid, b.sc, clamp((y - b.mid[1]) / max(1, b.sc[1] - b.mid[1]))) : VM(b.P, b.mid, clamp((y - b.P[1]) / max(1, b.mid[1] - b.P[1]))), dA = a => (dep(a.end) - dep(bz(a.end[1]))) * .6 + (dep(a.mid) - dep(bz(a.mid[1]))) * .4, fR0 = dA(R.ar) > -5.5 || (abs(ct) < .5 && st > 0 && dA(R.ar) > -9), fL0 = dA(R.al) > -5.5; const chinDown = b.sp.lean > .7;
  const longHair = () => { const n = P(V(b.head, hrot(b.hm, [0, -2, -8]))), l = P(V(V(b.neck, b.X, -7), b.F, -10 - 3 * abs(st))), r = P(V(V(b.neck, b.X, 7), b.F, -10 - 3 * abs(st))), dn = norm(V(b.ub, [0, 1, 0], 1.4)), l2 = P(V(V(V(b.neck, b.X, -6), dn, -17), b.F, -12.5)), r2 = P(V(V(V(b.neck, b.X, 6), dn, -17), b.F, -12.5)); new Shape().hull([[n[0], n[1], 11.5], [l[0], l[1], 7], [r[0], r[1], 7]]).hull([[l[0], l[1], 7], [r[0], r[1], 7], [l2[0], l2[1], 4.8], [r2[0], r2[1], 4.8]]).fill(c.hair, .5); };
  const lhFront = -ct > -.2;
  if (!sit) for (const [l, n] of legs) legFig(l, n || same); else for (const [l, n] of legs) if (!front(l.K) || (!n && !same && abs(st) > .3)) legFig(l, n);
  if (c.style === 'long' && !lhFront) longHair();
  if (!fL0) armFig(1, false); if (!fR0) armFig(-1, false); if (!fL0 && !fR0 && two[o.item]) bothItem();
  // 脖子
  { const n0 = P(V(b.neck, b.ub, -3)), n1 = P(V(b.head, [0, -6, -1])); new Shape().hull([[n0[0], n0[1], 5.6], [n1[0], n1[1], 5.4]]).fill(dk(c.skin, .1), .4); }
  // 腰后的太鼓结：背对镜头时在上面，侧面露一截
  const knot = () => { const cc = V(VM(b.sc, b.mid, .72), b.F, -13.5), hw = 12.5, hh = 12, pts = []; for (const [x, y, z] of [[-1, 1, 0], [1, 1, 0], [1, -1, 0], [-1, -1, 0], [-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]]) { const p = P(V(V(V(cc, b.X, x * hw), b.ub, y * hh), b.F, z * 5 - 2)); pts.push([p[0], p[1], 1.6]); } new Shape().hull(pts).fill(lt(W.obi, .08)); if (ct < -.2) { const f = (x, y) => P(V(V(V(cc, b.X, x * hw), b.ub, y * hh), b.F, -2)); line([f(-1, .45), f(1, .45)], dk(W.obi, .3), 1.2); line([f(-1, -.25), f(1, -.25)], W.cord, 1.8); const m = f(0, .1); if (W.sleeve > 40) { blossom(m[0] - 3, m[1], 4, 0); blossom(m[0] + 5, m[1] + 2, 3, 1); } line([f(-.9, -.72), f(.9, -.72)], dk(W.obi, .22), 1); } };
  if (kim && ct >= -.15) knot();
  bodyShape.fill(W.c); if (kind === 'coat') bodyShape.mat('cloth', .2, .3); else if (kind === 'knit' || kind === 'cardi') bodyShape.mat('wool', .3, .16);
  dress();
  if (ct > -.3 && (kim || kind === 'happi' || kind === 'samue')) { const n0 = P(V(V(b.neck, b.ub, -.5), b.F, 1)), n1 = P(V(b.head, [0, -8, 0])); new Shape().hull([[n0[0], n0[1], 4.9], [n1[0], n1[1], 5]]).fill(dk(c.skin, .07), .3); }
  if (kim && ct < -.15) knot();
  if (sit) { const nearLegs = legs.filter(([l, n]) => front(l.K) && !(!n && !same && abs(st) > .3)); if (kim || skirtc || (kind === 'coat' && len > 20)) lap(); else for (const [l, n] of nearLegs) legFig(l, n || same); }
  function lap() { const col = kim || !skirtc ? W.c : skirtc, hx = 7, f = V; if (sit === 'chair') for (const [l, n] of legs) { foot(l, n || same); const u = kim ? .94 : .3; if (!kim) limb([rP(l.K, 7), rP(VM(l.K, l.A, .5), 6.2), rP(V(l.A, [0, 2, 0]), 5.2)]).fill(n || same ? c.pants : dk(c.pants, .12)); }
    const k0 = [rP(L.K, 9.4), rP(Q.K, 9.4)], S = new Shape(); if (sit === 'chair') { const u = kim ? .86 : skirtc ? .34 : .28; S.hull([rP(L.K, 8.8), rP(Q.K, 8.8), rP(VM(L.K, L.A, u), 7.6), rP(VM(Q.K, Q.A, u), 7.6)]); } S.hull([rP(L.H, 11.6 * fat), rP(Q.H, 11.6 * fat), ...k0]); if (sit === 'seiza') S.hull([...k0, rP([L.A[0] + 3, 7.5, L.A[2] + 4], 7), rP([Q.A[0] - 3, 7.5, Q.A[2] + 4], 7)]); S.fill(col).mat('cloth', .16, .3); if (ct > .3) { const a = P(V(b.P, [2, 7, 10])), z = P(V(VM(L.K, Q.K, .4), [0, 2, 8])); curve(a, [a[0] + 2, (a[1] + z[1]) / 2], z, dk(col, .2), 1); }
    if (kim) { const m = P(VM(L.K, Q.K, .12)); blossom(m[0], m[1] - 1, 3.6, 0); const m2 = P(VM(L.K, Q.K, .3)); blossom(m2[0] - 2, m2[1] - 6, 2.4, 1); if (W.apron) new Shape().hull([rP(V(b.P, [-8, 9, 10]), 3), rP(V(b.P, [8, 9, 10]), 3), rP(V(L.K, [-2, 6, 0]), 4), rP(V(Q.K, [2, 6, 0]), 4)]).fill(W.apron, .5); } }
  // 身上的绗缝格：从下往上一格压一格
  function puffBody(A, nA, c) {
    const deep = hex(c).reduce((a, v) => a + v) < 540;      // 浅色的布，窝要浅
    const U = [.55]; for (let u = 1.5; u < nA - .3; u += .8) U.push(u); U.push(nA);
    const pf = (u, k, dy = 0) => { const r = lerpR(A, u); return ell({...r, a: r.a * k, b: r.b * k}); };
    for (let i = U.length - 2; i >= 0; i--) { const u0 = U[i], u1 = U[i + 1], S = new Shape(), D = [[0, .985], [.2, 1.03], [.5, 1.05], [.8, 1.03], [1, .985]].map(([v, k]) => pf(lerp(u0, u1, v), i ? k : lerp(1, k, v))); for (let j = 0; j < 4; j++) S.poly(hullPts(D[j].concat(D[j + 1])));
      const fy = on(A, u0, 0)[1], ty = on(A, u1, 0)[1]; pillow(S, c, i ? fy - .4 : S.b[1] - 6, ty + 1.2, 1);
      g.save(); g.clip(S.p); if (FINE) for (let j = 0; j < 30; j++) { const up = j % 2, u = up ? u1 - .05 : u0 + .07, p = on(A, u, -174 + 348 * (j + .7 * rnd(j, i + 31)) / 30, .4); if (p[2] < .15 || !i && !up) continue; dimple(p[0], p[1], Math.PI / 2 + .5 * (rnd(j, i + 51) - .5), 1 + .9 * rnd(j, i + 61), 2 + 2.6 * rnd(j, i + 41), (up ? .22 : .16) * (deep ? 1 : .62)); }
      g.restore(); if (i) { seam(A, along(u0, -180, u0, 180, 40), dk(c, .3), .9, .05); } }
    const [x0, , x1] = bodyShape.b, G = g.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, 'rgba(255,246,228,.1)'); G.addColorStop(.3, 'rgba(255,246,228,.05)'); G.addColorStop(.55, 'rgba(38,26,60,0)'); G.addColorStop(1, 'rgba(38,26,60,.26)'); g.save(); g.clip(bodyShape.p); g.fillStyle = G; g.fillRect(x0 - 4, bodyShape.b[1] - 4, x1 - x0 + 8, bodyShape.b[3] - bodyShape.b[1] + 8); g.restore(); }      // 整个身子是圆的：右边转到暗里
  // 衣服上的东西
  function dress() {
    if (kim) {
      if (!sit) { const v0 = nT, v1 = nA; seam(A, along(v0 - .6, 26, v1, -8, 10, 6), dk(W.c, .2), 1.1); patchHem(); if (W.sleeve > 20 && !W.apron) for (const [u, d, r, n] of [[nA - .55, -38, 4.4, 0], [nA - .9, -16, 3, 1], [nA - .4, 30, 4.8, 0], [nA - 1.05, 44, 3.2, 1], [nA - .5, 4, 2.6, 1], [nA - 1.5, 30, 2.6, 0], [nA - .6, 100, 4.2, 0], [nA - 1, 140, 3.4, 1], [nA - .5, 180, 4.6, 0], [nA - .9, 215, 3.2, 1], [nA - .55, 260, 4, 0]]) { const p = on(A, u, d); if (p[2] > .15) { g.save(); g.translate(p[0], p[1]); g.scale(max(.35, p[2]), 1); blossom(0, 0, r, n); g.restore(); } } }
      // 腰带
      const ob = [lerpR(A, 2.9), lerpR(A, 3.5), lerpR(A, 4.1), lerpR(A, 4.9)].map(r => ({...r, a: r.a + .7, b: r.b + .8})); tube(ob).fill(W.obi); seam(ob, along(1.5, -180, 1.5, 180, 40), W.cord, 2.2, .4); seam(ob, along(.12, -180, .12, 180, 40), mx(W.obi, W.cord, .55), 1.8, .2); { const p = on(ob, 1.5, 0, 1); if (p[2] > .2) el(p[0], p[1], 2.4 * p[2], 2, lt(W.cord, .2)); }
      // 领子：左压右
      const V1 = 2.55; patchPts([[-.0, -80], [0, 0], [0, 80], [1.7, 12], [1.7, -12]], dk(c.skin, .05)); for (const [d, col, lw, u1] of [[-1, W.trim, 4.6, V1 - .1], [-1, '#fdf9f1', 2.2, V1 - .2], [1, W.trim, 4.6, V1], [1, '#fdf9f1', 2.2, V1 - .15]]) { const pts = []; const inn = col === '#fdf9f1' ? .8 : 0; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lerp(.12, u1, u), d * lerp(col === '#fdf9f1' ? 58 : 74, -8, Math.pow(u, .9))]); } seam(A, pts, col, lw, .2); }
      if (W.sleeve > 40 && ct < .2) seam(A, along(.5, 100, .5, 260, 14), '#fdf9f1', 2.4, .4);
      if (W.apron && !sit) { patch(A, 4.7, nA - .55, -62, 62, W.apron, .6); seam(A, along(4.75, -180, 4.75, 180, 40), W.apron, 2.6, .5); }
      return; }
    const c0 = W.c, d1 = dk(c0, .2);
    if (kind === 'puffer') { puffBody(A, nA, c0); seam(A, along(.8, 0, nA, 0, 10), dk(c0, .24), 1.2, .3); const col = [lerpR(A, 0), lerpR(A, .9)].map((r, i) => ({...r, p: V(r.p, b.ub, i ? 0 : 1.5), a: r.a + (i ? -1.2 : 4.2), b: r.b + (i ? 1 : 4)})); tube(col).fill(lt(c0, .05)); seam(A, along(nA - .04, -180, nA - .04, 180, 40), W.trim, 1.6, 0); }
    if (kind === 'coat') { seam(A, along(1.4, 4, nA, 4, 12), d1, 1.1, .2); for (const u of [2.7, 3.9, 5.1]) for (const d of who === 'g2' ? [-13, 21] : [-6]) { const p = on(A, u, d, .3); if (p[2] > .3) el(p[0], p[1], 1.5 * p[2], 1.5, who === 'g2' ? '#8a5a2c' : dk(c0, .4)); } for (const d of [-58, 58]) seam(A, along(5.1, d - 16, 5.2, d + 16, 4), d1, 1.6, .2); if (who === 'g2') { seam(A, along(4.4, -180, 4.4, 180, 40), dk(c0, .12), 3, .1); }
      if (W.collar) { const col = [{...lerpR(A, 0), a: 8.6, b: 8.4}, {...lerpR(A, .7), a: 9.6, b: 9}]; col[0].p = V(col[0].p, b.ub, 2.4); tube(col).fill(W.collar, .6); }
      for (const d of [-1, 1]) { patchPts([[.45, d * 66], [.95, d * 74], [2.2, d * 34], [2.9, d * 7], [1.2, d * 14]], lt(c0, .1)); } seam(A, along(.9, 100, .9, 260, 12), lt(c0, .1), 4, -1); }
    if (kind === 'knit' || kind === 'cardi') { const col = [{...lerpR(A, 0), a: 7.6, b: 7.6}, {...lerpR(A, .7), a: 9.4, b: 8.8}]; col[0].p = V(col[0].p, b.ub, who === 'g0' ? 2.6 : 1.2); if (W.collar && kind === 'knit') tube(col).fill(W.collar, .6);
      if (skirtc && !sit) { const sk = [ring(V(b.P, [0, -3, 0]), 16.4 * w, 12, H0, F0), ring([b.P[0], 52, mz * .2], 19 * w, 14 + spread * .1, H0, F0), ring([b.P[0], 32, mz * .35], 21.5 * w, 16 + spread * .2, H0, F0)]; tube(sk).fill(skirtc); for (const d of [-60, -25, 15, 50, 130, 165, 205, 240]) seam(sk, along(.5, d * .9, 2, d, 6), dk(skirtc, .18), 1); tube([lerpR(A, nT - 1), lerpR(A, nA)]).fill(c0, .4); seam(A, along(nA, -180, nA, 180, 40), W.trim, 3, 0); }
      if (who === 'g1' && W.collar) for (const d of [-1, 1]) patchPts([[.1, d * 8], [.35, d * 74], [1.55, d * 38], [1.5, d * 24]], W.collar);
      if (kind === 'cardi') { patchPts([[.3, -52], [.3, 52], [2.6, 20], [nA, 13], [nA, -13], [2.6, -20]], W.collar); tube(col).fill(W.collar, .5); for (const d of [-1, 1]) seam(A, along(.8, d * 56, 2.6, d * 21, 6).concat(along(2.7, d * 20, nA, d * 14, 6)), W.trim, 2, .3); for (const u of [3.3, 4.3, 5.3]) { const p = on(A, u, 18, .4); if (p[2] > .3) el(p[0], p[1], 1.1 * p[2], 1.1, '#fbf0d8'); } }
      if (kind === 'knit' && who === 'g0') for (const u of [2.75, 3.15]) { for (let d = -180; d < 180; d += 17) { const p = on(A, u, d + (u > 3 ? 8 : 0), .1); if (p[2] > .2) el(p[0], p[1], 1.5 * p[2], 1.1, W.collar); } }
      seam(A, along(nA - .1, -180, nA - .1, 180, 40), W.trim, 3.4, 0);
      }
    if (kind === 'blazer') { patchPts([[.2, -50], [.2, 50], [2.9, 4], [2.9, -4]], W.collar); if (c.tie) { const u = who === 'hotel'; if (u) { patchPts([[.5, -9], [.5, 9], [2.7, 5], [2.7, -5]], c.tie); } } seam(A, along(2.9, 2, nA, 2, 8), d1, 1.1, .2); for (const d of [-1, 1]) patchPts([[.3, d * 56], [.9, d * 66], [1.9, d * 40], [2.9, d * 3], [1.2, d * 24]], lt(c0, .1)); for (const u of [3.4, 4.4]) { const p = on(A, u, -6, .3); if (p[2] > .3) el(p[0], p[1], 1.5 * p[2], 1.5, W.gold ? W.trim : dk(c0, .4)); } if (W.gold) seam(A, along(nA - .1, -180, nA - .1, 180, 40), dk(c0, .2), 1.4, 0); }
    if (kind === 'happi' || kind === 'samue') { patchPts([[.1, -60], [.1, 60], [3, 8], [3, -8]], W.under); if (kind === 'happi') { patchPts([[2, -14], [2, 14], [nA, 12], [nA, -12]], W.under); }
      for (const d of [-1, 1]) { const pts = kind === 'happi' ? along(.6, d * 42, 2.4, d * 22, 7).concat(along(2.6, d * 20, nA, d * 17, 6)) : along(.7, d * 66, 3.1, d > 0 ? -12 : 14, 9); seam(A, pts, kind === 'happi' ? W.trim : dk(c0, .25), kind === 'happi' ? 4.4 : 4, .3); if (kind === 'happi') seam(A, pts, c0, 1, .4); }
      { const k = [{...lerpR(A, 0), a: 7.6, b: 7.6}, {...lerpR(A, .75), a: 10.6, b: 9.4}]; k[0].p = V(k[0].p, b.ub, 1.6); tube(k).fill(kind === 'happi' ? W.trim : dk(c0, .25), .6); patchPts([[.0, -34], [.0, 34], [1.5, 20], [1.5, -20]], W.under); }
      if (kind === 'happi') { seam(A, along(nA - .28, 18, nA - .28, 342, 40), W.trim, 2.6, .1); const p = on(A, 3, 180, .4); if (p[2] > .15) { g.save(); g.translate(p[0], p[1]); g.scale(p[2], 1); el(0, 0, 9, 9, W.trim); el(0, 0, 6.8, 6.8, c0); el(0, 0, 3, 3, W.trim); g.restore(); } const sash = along(4.9, -180, 4.9, 180, 40); seam(A, sash, dk(c0, .3), 3, .3); }
      if (W.apron && !(sit && 0)) { patch(A, 4.2, nA, -85, 85, W.apron, .6); seam(A, along(4.25, -180, 4.25, 180, 40), dk(W.apron, .12), 2.6, .4); const p = on(A, 4.4, -20, .8); if (p[2] > .2) { line([p, [p[0] - 1.5, p[1] + 9]], dk(W.apron, .12), 1.8); line([p, [p[0] + 2, p[1] + 7.5]], dk(W.apron, .12), 1.8); } } }
    if (c.tie && who === 'guide') { const col = [{...lerpR(A, 0), a: 8.8, b: 8.6}, {...lerpR(A, .55), a: 9.8, b: 9.4}]; col[0].p = V(col[0].p, b.ub, 1.6); tube(col).fill(c.tie); const p = on(A, .9, -10, 2); if (p[2] > .1) { limb([[p[0], p[1], 2.6], [p[0] - 4, p[1] + 7, 2.8]]).fill(c.tie); limb([[p[0], p[1], 2.4], [p[0] + 3.4, p[1] + 6, 2.6]]).fill(dk(c.tie, .1)); el(p[0], p[1], 2.4, 2.2, lt(c.tie, .1)); } }
    if (c.scarfOn) { const sf = c.scarfOn, tail = (d, u1, col, w0) => { const pts = []; const lz = walk ? sin(ph * 2) * 1.6 * go : 0; for (let i = 0; i <= 4; i++) { const u = lerp(.7, u1, i / 4), p = on(A, u, d * (1 - i * .06), 2.4); pts.push([p[0] + lz * i / 4, p[1], w0 + i * .25]); } const p = on(A, 1.5, d, 0); if (p[2] > -.1) { limb(pts).fill(col).mat('wool', .42, .15); const e = pts[4], e0 = pts[3]; for (let i = -1; i <= 1; i++) line([[e[0] + i * 2.6, e[1] + w0 - 1], [e[0] + i * 3 + lz * .3, e[1] + w0 + 4]], dk(col, .05), 1.5); line([[e0[0] - w0 + .6, e0[1] + 2], [e0[0] + w0 - .4, e0[1] + 2]], lt(sf, .4), 1.3); } };
      tail(24, 4.1, dk(sf, .1), 4.4); const r0 = lerpR(A, 0), r1 = lerpR(A, .8); tube([{...r0, p: V(r0.p, b.ub, 5), a: 9.6, b: 9.8}, {...r0, p: V(r0.p, b.ub, 1), a: 12.6, b: 12.4}, {...r1, a: 13.4, b: 12}]).fill(sf).mat('wool', .42, .15); const rr = [{...r0, p: V(r0.p, b.ub, 3), a: 11.8, b: 11.8}, {...r1, a: 13.2, b: 12.2}]; seam(rr, along(.2, -120, .75, 60, 10), dk(sf, .2), 1.1, .2); seam(rr, along(.75, -70, .1, 100, 10), lt(sf, .22), 1.1, .2); tail(-14, 3.2, sf, 4.8); const p = on(A, .8, 6, 4.4); if (p[2] > 0) el(p[0], p[1], 5 * max(.6, p[2]), 4.6, lt(sf, .07)); }
  }
  function patchPts(list, col) { const p = []; let v = 0; const n = list.length; for (let i = 0; i < n; i++) { const a = list[i], z = list[(i + 1) % n]; for (let j = 0; j < 4; j++) { const q0 = on(A, lerp(a[0], z[0], j / 4), lerp(a[1], z[1], j / 4), .35); if (q0[2] > -.05) { p.push(q0); v++; } } } if (v > 3) new Shape().poly(p).fill(col, .5); }
  function patchHem() { seam(A, along(nA - .06, -180, nA - .06, 180, 40), W.lining, 2.2, 0); }
  function bothItem() { if (!h.it) return; const v = P(h.it), info = {k: R.k, tilt: tiltOf(R), sx: abs(ct), back: ct < 0, t: o.t}; g.save(); g.translate(v[0], v[1]); g.scale(1 / s, 1 / s); if (o.item === 'tray') { ITEM.tray(info); if (o.hold) { g.translate(0, -1); o.hold(info); } } else { if (o.hold) o.hold(info); else { g.rotate(info.tilt); ITEM[o.item](info); } } g.restore(); }

  if (c.style === 'long' && lhFront && abs(ct) < .35) longHair();
  if (!chinDown || ct < 0) headFig(R);
  if (c.style === 'long' && lhFront && abs(ct) >= .35) longHair();
  // 三味线
  if (h.neck) { const a = P(h.neck[0]), z = P(h.neck[1]), an = atan2(z[1] - a[1], z[0] - a[0]), LL = hypot(z[0] - a[0], z[1] - a[1]); g.save(); g.translate(a[0], a[1]); g.rotate(an); box(8, -1.4, LL - 4, 2.8, 1, '#7a4a36'); box(LL - 2, -2.4, 9, 4.6, 1.6, '#5f382c'); for (const [x, y] of [[LL, -4.6], [LL + 3, 4.4], [LL + 5.4, -4.6]]) { line([[x, 0], [x, y]], '#f0e2c6', 1.4); } box(-10.5, -9.5, 20, 19, 4.6, '#8a4e38'); box(-9, -8, 17, 16, 3.6, '#f8f0de'); el(-3, 3, 5, 4, '#efe3cb'); for (const y of [-.8, 0, .8]) line([[-9, y], [LL + 3, y * .7]], '#fffaf0', .32); box(-6, -2, 1.3, 4, .4, '#c9a35c'); g.restore(); }
  if (o.pose === 'carry' || two[o.item]) { if (fL0 || fR0) { const isTray = o.pose === 'carry'; if (isTray && ct > -.2) { if (fL0) armFig(1, true); if (fR0) armFig(-1, true); if (o.item === undefined) o.item = 'tray'; bothItem(); const p = P(h.l), p2 = P(h.r); for (const v of [p, p2]) for (let i = 0; i < 3; i++) el(v[0] - 2.4 + i * 2.4, v[1] - .3, 1.4, 2, lt(c.skin, .08)); } else { bothItem(); if (fL0) armFig(1, true); if (fR0) armFig(-1, true); } } }
  else { const late = abs(ct) < .5 || true; if (fL0) armFig(1, true); if (fR0) armFig(-1, true); }
  if (chinDown && ct >= 0) headFig(R);
  g.restore(); TONE = null;
}
return {person, personHand, personHandAngle};
})();
