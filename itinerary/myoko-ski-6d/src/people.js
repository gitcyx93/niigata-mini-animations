// ======== 人物：一副三维骨架，投到画面上，按材质一整块一整块地上色 ========
// 用之前先 view3(...) 放好镜头。单位米，人高 1.7。人自己的坐标：x 往自己的右手，y 往头顶，z 往前
//   drawPerson({pose, at, face, who, sun, …})   画一个人，返回手、头、板尖等在画面上的位置（下面有全部参数）
//   personShadow({同样的参数, height})          算这个人落在雪地上的影子
//   mixPose(a, b, k)、seqPose([[秒, 姿势], …], u)、pose('wedge', {改哪几项})、fallPose(u)
// 做法：每段身体是一串粗细不同的球，在画面的小格子上把同一材质的几段融成一个距离场和一个受光场，再沿等高线描出平滑的整块形状。
//       所以关节没有接缝，近了远了、从哪边看都是同一个人；受光是真的按太阳算的，不用按角度另画
const {POSES, MOODS, mixPose, seqPose, pose, fallPose, solvePerson, drawPerson, personShadow} = (() => {
const {add, sub, mul, dot, cross, len, norm, mix} = v3, RAD = Math.PI / 180;
const ma = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];                   // a + b × k
const orth = (a, n) => norm(ma(a, n, -dot(a, n)));                                             // a 去掉沿 n 的那一份
const cM = (a, b, k) => { const p = c => !c ? [0, 0, 0] : c[0] === '#' ? hex(c) : c.match(/[\d.]+/g).map(Number), A = p(a), B = p(b); return `rgb(${[0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * k)).join(',')})`; };

// -------- 姿势 --------
// hip 屁股的位置；hipR、chest、head 是 [转头朝右, 往前低, 往右歪]（度），chest 相对 hip，head 相对 chest
// hand 手腕落点，elbow 手肘往哪边撇；foot 脚踝落点，footR 是 [脚尖朝右, 脚尖抬, 往右立刃]，knee 膝盖朝哪
// curl 手指 0 张开、1 握紧；pole 雪杖往哪指；mood 表情（名字或数字）
const MOODS = {
  calm:  {eye: 1, brow: 0, tilt: 0, open: 0, wide: 1, curve: .25, blush: .5, lookx: 0, looky: 0},
  tense: {eye: 1.15, brow: .3, tilt: 1.1, open: .45, wide: 1.15, curve: -.9, blush: .7, lookx: 0, looky: -.5},     // 抿着嘴角往下、眉头往上挑
  shock: {eye: 1.6, brow: 1.2, tilt: .5, open: 1, wide: .8, curve: 0, blush: .6, lookx: 0, looky: 0},
  relax: {eye: 0, brow: .35, tilt: .35, open: .3, wide: .65, curve: .5, blush: 1, lookx: 0, looky: 0},           // 闭眼舒一口气
  joy:   {eye: 1.35, brow: 1, tilt: .1, open: .75, wide: 1.2, curve: 1, blush: .9, lookx: 0, looky: 0},          // 惊喜
  focus: {eye: .55, brow: -.3, tilt: -.4, open: 0, wide: .7, curve: -.05, blush: .15, lookx: 0, looky: -.8},
  smile: {eye: .8, brow: .3, tilt: .1, open: .3, wide: 1.25, curve: 1, blush: .7, lookx: 0, looky: 0},
};
const mirV = a => [-a[0], a[1], a[2]], mirA = a => [-a[0], a[1], -a[2]];
function mirror(p) {
  const q = {...p, hip: mirV(p.hip), hipR: mirA(p.hipR), chest: mirA(p.chest), head: mirA(p.head)};
  for (const k of ['hand', 'elbow', 'foot', 'knee', 'pole']) q[k] = {L: mirV(p[k].R), R: mirV(p[k].L)};
  q.footR = {L: mirA(p.footR.R), R: mirA(p.footR.L)}; q.curl = {L: p.curl.R, R: p.curl.L}; return q;
}
const BASE = {
  hip: [0, .93, 0], hipR: [0, 0, 0], chest: [0, 3, 0], head: [0, 0, 0],
  hand: {L: [-.3, .92, .1], R: [.3, .92, .1]}, elbow: {L: [-1, -.2, -.7], R: [1, -.2, -.7]},
  foot: {L: [-.12, .12, 0], R: [.12, .12, 0]}, footR: {L: [0, 0, 0], R: [0, 0, 0]}, knee: {L: [-.08, 0, 1], R: [.08, 0, 1]},
  curl: {L: .9, R: .9}, pole: {L: [-.12, -1, -.35], R: [.12, -1, -.35]}, mood: MOODS.calm,
};
const mk = o => { const q = {...BASE, ...o}; if (typeof q.mood === 'string') q.mood = MOODS[q.mood]; return q; };
const POSES = {
  stand: mk({hand: {L: [-.36, .98, .24], R: [.36, .98, .24]}, foot: {L: [-.13, .12, 0], R: [.13, .12, 0]}, hip: [0, .945, -.01], pole: {L: [-.1, -1, -.12], R: [.1, -1, -.12]}}),
  // 内八字：板尖并拢、板尾撑开、两边都压内刃。屁股往后坐，手往两边张着找平衡
  wedge: mk({hip: [0, .7, -.2], hipR: [0, 20, 0], chest: [0, 14, 0], head: [0, -20, 0], hand: {L: [-.6, 1.0, .2], R: [.58, 1.06, .24]}, elbow: {L: [-.7, -.6, -.6], R: [.7, -.6, -.6]},
    foot: {L: [-.35, .13, .02], R: [.35, .13, .02]}, footR: {L: [21, 0, 15], R: [-21, 0, -15]}, knee: {L: [.12, 0, 1], R: [-.12, 0, 1]}, pole: {L: [-.35, -.8, -.75], R: [.4, -.8, -.75]}, mood: 'tense'}),
  // 失去平衡：重心甩到右后方，左板翘起来，一只手往天上抡
  wobble: mk({hip: [.14, .72, -.28], hipR: [-10, -8, 16], chest: [-14, 2, 14], head: [8, 6, -18], hand: {L: [-.6, 1.42, .16], R: [.72, .88, -.18]}, elbow: {L: [-.6, -.7, -.3], R: [.6, .3, -.8]},
    foot: {L: [-.36, .3, .2], R: [.28, .13, .02]}, footR: {L: [16, 24, 20], R: [-14, 0, 8]}, knee: {L: [-.35, .2, 1], R: [.1, 0, 1]}, pole: {L: [-.9, .15, -.5], R: [.75, -.35, -.75]}, mood: 'shock'}),
  // 往右后方摔：屁股先着地前的一瞬
  fall: mk({hip: [.46, .36, -.4], hipR: [-20, -26, 48], chest: [-6, 10, 20], head: [6, 24, -40], hand: {L: [-.2, 1.3, .1], R: [1.06, .1, -.5]}, elbow: {L: [-.8, .1, -.3], R: [.5, .6, -.5]},
    foot: {L: [-.34, .62, .22], R: [.06, .22, .16]}, footR: {L: [-4, 34, 34], R: [14, 12, 38]}, knee: {L: [-.3, .8, .6], R: [.3, .7, .7]}, curl: {L: .3, R: .15}, pole: {L: [-.8, .7, -.1], R: [.8, .05, .6]}, mood: 'shock'}),
  // 坐在雪里：两腿往前伸开，板子歪倒在两边，手撑在身后
  sitSnow: mk({hip: [.3, .13, -.5], hipR: [0, -16, 0], chest: [0, 20, 0], head: [0, 2, 6], hand: {L: [-.2, .06, -.62], R: [.78, .06, -.64]}, elbow: {L: [-.6, .1, -1], R: [.6, .1, -1]},
    foot: {L: [.08, .16, .24], R: [.52, .16, .26]}, footR: {L: [-26, 22, -34], R: [26, 22, 34]}, knee: {L: [-.15, 1, .2], R: [.15, 1, .2]}, curl: {L: .1, R: .1}, pole: {L: [-1, .03, .45], R: [1, .03, .55]}, mood: 'smile'}),
  // 往左压弯：整个人往左倾，右腿（外腿）伸直撑住，左腿屈着；上身比腿更直，两块板平行立着刃
  carveL: mk({hip: [-.44, .56, -.1], hipR: [-8, 20, -20], chest: [10, 16, 26], head: [-14, -22, 8], hand: {L: [-.86, .66, .3], R: [.02, .88, .42]}, elbow: {L: [-.6, -.1, -.8], R: [.9, .1, -.4]},
    foot: {L: [-.1, .16, .1], R: [.27, .13, -.06]}, footR: {L: [-6, 0, -42], R: [-6, 0, -42]}, knee: {L: [-.35, .2, 1], R: [-.15, 0, 1]}, pole: {L: [-.5, -.35, -1], R: [.55, -.5, -.9]}, mood: 'smile'}),
  tuck: mk({hip: [0, .54, -.26], hipR: [0, 56, 0], chest: [0, 26, 0], head: [0, -62, 0], hand: {L: [-.11, .7, .66], R: [.11, .7, .66]}, elbow: {L: [-.5, -1, -.2], R: [.5, -1, -.2]},
    foot: {L: [-.15, .12, 0], R: [.15, .12, 0]}, knee: {L: [0, .1, 1], R: [0, .1, 1]}, pole: {L: [-.1, .12, -1], R: [.1, .12, -1]}, mood: 'focus'}),
  // 坐缆椅：原点在椅面上屁股底下，小腿和板子垂着
  chairSit: mk({hip: [0, .13, 0], hipR: [0, -8, 0], chest: [0, 10, 0], head: [0, 4, 0], hand: {L: [-.14, .24, .3], R: [.16, .24, .32]}, elbow: {L: [-1, -.2, -.5], R: [1, -.2, -.5]},
    foot: {L: [-.14, -.32, .5], R: [.15, -.34, .47]}, footR: {L: [4, -8, 0], R: [-5, -12, 0]}, knee: {L: [-.05, 1, .5], R: [.05, 1, .5]}, pole: {L: [.25, -.62, .75], R: [-.05, -.62, .8]}, mood: 'smile'}),
  // 俯身拿刷子染布：布在身前约 0.8 米高。刷子尖用 pin.tool 指定
  brush: mk({hip: [0, .86, -.1], hipR: [0, 24, 0], chest: [0, 24, 0], head: [2, 20, 0], hand: {L: [-.26, .86, .4], R: [.12, .95, .47]}, elbow: {L: [-1, -.1, -.3], R: [1, -.05, -.3]},
    foot: {L: [-.15, .09, -.12], R: [.15, .09, .06]}, footR: {L: [-10, 0, 0], R: [10, 0, 0]}, curl: {L: .12, R: .72}, mood: 'focus'}),
  // 跪坐着往前凑，右手伸长筷子，左手撑在膝盖上
  kneelGrill: mk({hip: [0, .3, -.14], hipR: [0, 30, 0], chest: [0, 18, 0], head: [0, -26, 0], hand: {L: [-.17, .33, .24], R: [.17, .5, .5]}, elbow: {L: [-1, .1, -.2], R: [1, -.3, -.1]},
    foot: {L: [-.11, .1, -.3], R: [.11, .1, -.3]}, footR: {L: [6, -84, 0], R: [-6, -84, 0]}, knee: {L: [-.25, -.3, 1], R: [.25, -.3, 1]}, curl: {L: .35, R: .72}, mood: 'joy'}),
  // 泡汤：原点在水面上。仰着头，两臂在水下张开
  soak: mk({hip: [0, -.35, .16], hipR: [0, -22, 0], chest: [0, 4, 0], head: [0, -26, 0], hand: {L: [-.4, -.22, .3], R: [.42, -.24, .26]}, elbow: {L: [-1, -.3, -.3], R: [1, -.3, -.3]},
    foot: {L: [-.16, -.6, .92], R: [.14, -.6, .95]}, footR: {L: [-8, 50, 0], R: [8, 50, 0]}, knee: {L: [-.1, 1, .3], R: [.1, 1, .3]}, curl: {L: .2, R: .2}, mood: 'relax'}),
};
POSES.carveR = mirror(POSES.carveL);
function mixPose(a, b, k) {
  if (typeof a === 'string') a = POSES[a] || MOODS[a]; if (typeof b === 'string') b = POSES[b] || MOODS[b];
  if (a === undefined) return b; if (b === undefined) return a; if (k <= 0) return a; if (k >= 1) return b;
  if (typeof a === 'number') return a + (b - a) * k; if (Array.isArray(a)) return a.map((v, i) => v + (b[i] - v) * k);
  const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) o[n] = mixPose(a[n], b[n], k); return o;
}
// pose('stand', {hand: {R: [.2, 1.5, .3]}, mood: 'joy'})：在现成姿势上改几项
function pose(name, over = {}) { const p = typeof name === 'string' ? POSES[name] : name, q = {...p}; for (const k in over) q[k] = over[k] && !Array.isArray(over[k]) && typeof over[k] === 'object' ? {...p[k], ...over[k]} : over[k]; if (typeof q.mood === 'string') q.mood = MOODS[q.mood]; return q; }
function seqPose(keys, u) { let i = 0; while (i < keys.length - 1 && u >= keys[i + 1][0]) i++; if (i === keys.length - 1) return pose(keys[i][1]); const s = clamp((u - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); return mixPose(keys[i][1], keys[i + 1][1], (keys[i + 1][2] || ease)(s)); }
// 从内八字到坐进雪里，约 1.7 秒：先晃，往下掉时越掉越快，着地后陷一下再坐稳
const SINK = pose('sitSnow', {hip: [.3, .06, -.52], hipR: [0, -26, 6], chest: [0, 26, 4], head: [0, 22, 4], foot: {L: [.04, .34, .2], R: [.5, .3, .24]}, mood: 'shock'});
const FALL = [[0, 'wedge'], [.5, 'wobble'], [.82, 'fall', s => s * s], [1.02, SINK, s => s], [1.7, 'sitSnow']];
const fallPose = u => seqPose(FALL, u);

// -------- 角色 --------
const P = PAL, tones = (hi, lit, mid, deep) => [hi, lit, mid, deep];
const HERO = tones(cM(P.hero, P.heroHi, .75), P.hero, cM(P.hero, P.heroSh, .62), cM(P.heroSh, P.clothSh, .16));
const SKIN = tones(cM(P.skin, P.paper, .4), P.skin, cM(P.skin, P.skinSh, .62), P.skinSh);
const CREAM = tones(P.paper, cM(P.paper, P.skin, .14), cM(P.sh1, P.skin, .3), cM(P.sh2, P.skinSh, .18));
const dk = (c, k = .5) => tones(cM(c, P.paper, .2), cM(c, P.paper, .06), cM(c, P.clothSh, .5 * k + .1), cM(c, P.clothSh, .55 + .4 * k));
const PANTS = tones(cM(P.cloth, P.cloth2, .75), cM(P.cloth, P.cloth2, .42), cM(P.cloth, P.clothSh, .25), P.clothSh);
const HAIR = tones(cM(P.bark, P.skinSh, .3), cM(P.clothSh, P.skinSh, .34), cM(P.clothSh, P.skinSh, .16), P.clothSh);
const GREY = tones(P.half, cM(P.cloth2, P.half, .55), cM(P.cloth2, P.half, .2), cM(P.cloth2, P.cloth, .4));
// 主角：五头身，头、绒球、手套、靴子都放大，雪衣更鼓；明暗只有两档，不起颗粒（toon）。头由 heroine.js 画，这里捏的头只用来投影子
const two = (a, b) => [a, a, b, b], HSKIN = two(cM(cM(P.skin, P.paper, .4), P.rose, .05), cM(cM(P.skin, P.rose, .4), P.dusk, .16)), HHAIR = two(cM(P.clothSh, P.skinSh, .13), cM(P.clothSh, P.night, .4));
const TOON = {toon: 1, face: 'hero', hd: 1.33, skin: HSKIN, hair: HHAIR, braids: 1};
const WHO = {
  hero:   {...TOON, h: 1.66, w: 1.02, puff: 1.7, quilt: .125, jacket: two(P.hero, cM(P.hero, P.heroSh, .62)), pants: two(cM(P.cloth, P.cloth2, .4), cM(P.cloth, P.clothSh, .45)), hat: 'pom', hatC: two(cM(cM(P.paper, P.skin, .1), P.sh1, .1), cM(P.sh1, P.dusk, .36)), big: 1.2, goggles: 'up', lens: [P.emberHi, P.lampO, cM(P.lampO, P.ember, .75)], glove: two(cM(P.cloth2, P.paper, .06), cM(P.cloth2, P.clothSh, .5)), boot: two(cM(P.cloth2, P.paper, .1), cM(P.cloth2, P.clothSh, .45)), gear: 'ski', board: [cM(P.cloth, P.clothSh, .4), P.lampO], hem: -.02, collar: 1},
  friend: {toon: 1, face: 'friend', skin: HSKIN, hd: 1.2, h: 1.62, w: .9, puff: .55, quilt: .12, jacket: dk(cM(P.dusk, P.cloth2, .45), .7), pants: dk(cM(P.cloth, P.cloth2, .2), .9), hat: 'beanie', hatC: dk(cM(P.cloth, P.eve, .4)), hair: HAIR, tail: 1, goggles: 'up', lens: [P.half, P.sh2, P.sh3], glove: dk(P.cloth), boot: dk(P.cloth2, .4), gear: 'ski', board: [P.sh3, P.half], hem: -.09, collar: 1},
  skierA: {toon: 1, skin: HSKIN, hd: 1.12, h: 1.8, w: 1.08, puff: .3, quilt: 0, jacket: dk(cM(P.cloth, P.cloth2, .3), .9), pants: dk(cM(P.cloth2, P.cloth, .25), .8), hat: 'helmet', hatC: dk(P.cloth, .9), hair: HAIR, goggles: 'on', lens: [P.half, P.sh2, P.eve], glove: dk(P.cloth), boot: dk(P.cloth), gear: 'ski', board: [P.cloth, P.sh1], hem: -.05, collar: 1},
  skierB: {toon: 1, skin: HSKIN, hd: 1.15, h: 1.72, w: 1.04, puff: .2, quilt: 0, jacket: dk(cM(P.sh3, P.cloth2, .5), .6), pants: dk(cM(P.cloth, P.bark, .3), .8), baggy: 1, hat: 'slouch', hatC: dk(cM(P.cloth2, P.cloth, .4)), hair: HAIR, goggles: 'on', lens: [P.half, P.dusk, P.eve2], glove: dk(P.cloth), boot: dk(P.cloth2), gear: 'board', board: [P.eve2, P.sh1], hem: -.14, hood: 1},
  dyer:   {h: 1.6, w: .94, puff: 0, quilt: 0, jacket: dk(cM(P.eve2, P.cloth, .45), .7), pants: dk(cM(P.eve2, P.cloth, .6), .8), samue: 1, short: .5, bare: 1, hair: GREY, crop: 1, band: CREAM, old: 1, glove: SKIN, boot: CREAM, tabi: 1, hem: -.12},
  heroIndoor: {...TOON, h: 1.66, w: .97, puff: .12, quilt: 0, knit: 1, jacket: tones(cM(P.paper, P.amber, .1), cM(P.paper, P.amber, .2), cM(P.sh1, P.amber, .34), cM(P.cloth2, P.amber, .4)), pants: PANTS, bare: 1, glove: HSKIN, boot: CREAM, tabi: 1, hem: -.05, roll: 1},
};
WHO.heroBath = {...WHO.heroIndoor, bath: 1, knit: 0, braids: 0, roll: 0, jacket: HSKIN, pants: HSKIN, boot: HSKIN, towel: CREAM, up: 1};

// -------- 骨架 --------
const turn = (B, [yw, pt, rl]) => {
  const c = Math.cos, s = Math.sin; yw *= RAD; pt *= RAD; rl *= RAD; let {r, u, f} = B;
  [r, f] = [add(mul(r, c(yw)), mul(f, -s(yw))), add(mul(r, s(yw)), mul(f, c(yw)))];
  [u, f] = [add(mul(u, c(pt)), mul(f, s(pt))), add(mul(f, c(pt)), mul(u, -s(pt)))];
  [u, r] = [add(mul(u, c(rl)), mul(r, s(rl))), add(mul(r, c(rl)), mul(u, -s(rl)))]; return {r, u, f};
};
const inB = (o, B, x, y, z) => [o[0] + B.r[0] * x + B.u[0] * y + B.f[0] * z, o[1] + B.r[1] * x + B.u[1] * y + B.f[1] * z, o[2] + B.r[2] * x + B.u[2] * y + B.f[2] * z];
function limb(A, Q, l1, l2, hint) {                     // 两节的反向求解：从 A 够到 Q，中间关节往 hint 撇。够不着就伸直，差的那点留着
  let d = sub(Q, A), L = len(d) || 1e-4; const n = mul(d, 1 / L); L = clamp(L, Math.abs(l1 - l2) + .02, (l1 + l2) * .998);
  const x = (l1 * l1 - l2 * l2 + L * L) / 2 / L, y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), h = orth(Math.abs(dot(norm(hint), n)) > .995 ? [hint[1], hint[2], hint[0]] : hint, n);
  return {a: A, m: ma(ma(A, n, x), h, y), b: ma(A, n, L)};
}
// 算出全身关节的世界坐标。pin: {handL, handR, footL, footR, hip, tool} 是世界坐标，写了就把那一处钉在那里（tool 是手里东西的尖）
function solvePerson(o) {
  const p = typeof o.pose === 'string' ? POSES[o.pose] : o.pose, soak = p === POSES.soak, name = o.who || 'hero', w0 = WHO[soak && name === 'heroIndoor' || o.bath ? 'heroBath' : name], w = o.gloves === false ? {...w0, bare: 1, glove: w0.skin || SKIN} : w0, S = w.h / 1.7, a = o.face || 0, pin = o.pin || {};
  let R0 = {r: [Math.cos(a), 0, -Math.sin(a)], u: [0, 1, 0], f: [Math.sin(a), 0, Math.cos(a)]};
  if (o.up) { const u = norm(o.up), f = orth(R0.f, u); R0 = {r: cross(u, f), u, f}; }
  const at = o.at || [0, 0, 0], M = q => inB(at, R0, q[0] * S, q[1] * S, q[2] * S), D = q => inB([0, 0, 0], R0, ...q);
  const J = {who: w, S, R0, at, p, side: {}}; J.hip = pin.hip || M(p.hip); J.H = turn(R0, p.hipR);
  J.waist = inB(J.hip, turn(J.H, p.chest.map(v => v * .4)), 0, .2 * S, 0); J.C = turn(J.H, p.chest); J.chest = inB(J.waist, J.C, 0, .14 * S, 0); J.neck = inB(J.waist, J.C, 0, .285 * S, -.005 * S);
  J.B = turn(J.C, p.head); J.hs = S * 1.1 * (w.hd || 1) * (o.headScale || 1); J.chin = o.chin || 0; J.head = inB(inB(J.neck, turn(J.C, p.head.map(v => v * .4)), 0, .055 * S, .012 * S), J.B, 0, .115 * J.hs, .012 * S);
  for (const s of ['L', 'R']) {
    const e = s === 'L' ? -1 : 1, q = J.side[s] = {e}, tool = s === (o.toolHand || 'R') && o.hold;
    q.foot = turn(R0, [p.footR[s][0], -p.footR[s][1], p.footR[s][2]]);
    const lg = limb(inB(J.hip, J.H, e * .088 * w.w * S, -.02 * S, 0), pin['foot' + s] || M(w.tabi && Math.abs(p.foot[s][1] - .105) < .02 ? [p.foot[s][0], .078, p.foot[s][2]] : p.foot[s]), .42 * S, .415 * S, D(p.knee[s])); q.hj = lg.a; q.knee = lg.m; q.ank = lg.b;
    q.sho = inB(J.chest, J.C, e * .172 * w.w * S, .085 * S, 0);
    // 手里拿着东西：先定那东西的方向，再把手挪到能让尖落在 pin.tool 的地方
    let goal = pin['hand' + s] || M(p.hand[s]); const hold = tool ? {len: tool.kind === 'brush' ? .2 : .34, ...tool} : null;
    if (hold) { hold.dir = norm(hold.dir ? hold.dir : D([-.12, -.75, hold.kind === 'brush' ? .3 : .7])); if (pin.tool) { const fd = norm(sub(goal, q.sho)); goal = ma(ma(pin.tool, hold.dir, -hold.len), fd, -.1 * S); } }
    const ar = limb(q.sho, goal, .275 * S, .25 * S, D(p.elbow[s])); q.elb = ar.m; q.wri = ar.b; q.curl = p.curl[s];
    const fore = norm(sub(q.wri, q.elb)), rod = w.gear === 'ski' && !o.noPoles && !o.noSkis && !hold ? norm(D(p.pole[s])) : null;
    let hd, td;                                         // hd 手指方向，td 拇指那一侧，pn 掌心朝向
    if (rod) { td = mul(rod, -1); hd = Math.abs(dot(fore, td)) > .96 ? orth(R0.f, td) : orth(fore, td); q.pole = rod; }
    else if (hold) { hd = norm(add(mul(fore, .8), mul(hold.dir, .55))); td = orth(add(mul(R0.r, -e), mul(hold.dir, -.5)), hd); q.hold = hold; }
    else { hd = norm(o.fingers && o.fingers[s] || fore); td = orth(o.thumb && o.thumb[s] || add(mul(R0.r, -e), mul(R0.f, .35)), hd); }
    q.hd = hd; q.td = td; q.pn = mul(cross(hd, td), e); q.grip = ma(ma(q.wri, hd, .088 * S), q.pn, .032 * S);
    if (hold) { q.grip = ma(q.grip, td, .02 * S); const tip = ma(q.grip, hold.dir, hold.len); if (pin.tool && len(sub(tip, pin.tool)) < .12) { hold.dir = norm(sub(pin.tool, q.grip)); hold.len = len(sub(pin.tool, q.grip)); } }
  }
  return J;
}

// -------- 把骨架包成一层层材质 --------
// 一段：从 a 到 b，粗细 ra 到 rb。qd 是起鼓、起褶的走向，q 起鼓的宽度，amp 深浅；ga、gb 是褶在两头的强弱；ghost 只影响受光，不占形状
const seg = (a, b, ra, rb, o) => ({a, b, ra, rb, qd: null, q: 0, amp: 0, ga: 1, gb: 1, off: 0, ghost: false, ...o});
function build(J, o, near, fine = 1) {                    // fine：褶和起鼓随大小渐渐出来，换细节档时不跳
  const w = J.who, S = J.S, W0 = w.w * S, pf = w.puff, out = [], put = (name, mat, prims, x) => { const l = {name, mat, prims, k: .03, ...x}; out.push(l); return l; };
  const H = (x, y, z) => inB(J.hip, J.H, x * W0, y * S, z * W0), Wa = (x, y, z) => inB(J.waist, J.C, x * W0, y * S, z * W0), C = (x, y, z) => inB(J.chest, J.C, x * W0, y * S, z * W0);
  const spine = norm(sub(J.neck, J.hip)), qz = fine && w.quilt ? (o.quilt || w.quilt) * S : 0, qa = (w.toon ? .24 : .22 + .3 * pf) * fine * (o.folds === undefined ? 1 : o.folds);
  const sk = fine * (o.folds === undefined ? 1 : o.folds), r = v => v * S * (1 + .1 * pf);
  // 腿：宽裤子，裤脚更宽，膝盖和脚踝有褶
  const bg = w.bath ? .8 : w.samue || w.knit ? .92 : 1.06 + (w.baggy ? .12 : 0);
  if (!w.bath) put('seat', w.pants, [seg(H(-.075, -.01, -.01), H(.075, -.01, -.01), .115 * S, .115 * S)]);
  for (const s of ['L', 'R']) {
    const q = J.side[s], th = norm(sub(q.knee, q.hj)), sh = norm(sub(q.ank, q.knee)), bend = clamp(1 - dot(th, sh), 0, 1), cuff = w.tabi ? ma(q.ank, sh, -.015 * S) : ma(q.ank, sh, -.0 * S), f = sk * (.2 + .28 * bend);
    put('leg' + s, w.pants, [
      seg(q.hj, q.knee, .098 * S * bg, .078 * S * bg, {qd: th, q: .085 * S, amp: w.bath ? 0 : f, ga: .5, gb: 1, fold: 1, ref: q.foot.f}),
      seg(q.knee, cuff, .076 * S * bg, (w.bath ? .045 : w.samue ? .058 : .086) * S * bg, {qd: sh, q: .07 * S, amp: w.bath ? 0 : f, ga: .7, gb: 1.1, off: .4, fold: 1, ref: q.foot.f}),
      seg(H(q.e * .05, 0, 0), H(q.e * .05, 0, 0), .11 * S, .11 * S, {ghost: true})], {k: .035, side: s});
    // 鞋
    const F = q.foot, bb = w.big || 1, A = (x, y, z) => inB(q.ank, F, x * S, y * S, z * S);
    put('boot' + s, w.boot, w.tabi || w.bath ? [seg(A(0, -.035, -.045), A(0, -.05, .15), .04 * S, .032 * S), seg(A(0, 0, 0), ma(q.ank, sh, -.08), .042 * S, .045 * S)]
      : [seg(A(0, -.04, -.06), A(0, -.052, .16), .056 * S * bb, .046 * S * bb), seg(A(0, 0, 0), ma(q.ank, sh, -.16 * S), .064 * S * bb, .07 * S * bb), seg(A(0, -.01, .02), A(0, -.03, .09), .056 * S * bb, .05 * S * bb)], {side: s, k: .02});
  }
  // 上身：胸、肚子、下摆是一整块。衣服下摆用一个平面切齐
  const hemO = H(0, w.hem - .0, 0), hemN = J.H.u, qt = w.quilt ? {qd: spine, q: qz, amp: qa, org: J.hip} : {qd: norm(add(spine, mul(J.C.r, .45))), q: .13 * S, amp: w.bath ? 0 : .3 * sk, org: J.hip, fold: 1, ref: J.C.r};
  const body = [
    seg(C(-.105, .065, -.005), C(.105, .065, -.005), r(.105), r(.105), qt), seg(C(-.055, -.01, .025), C(.055, -.01, .025), r(.115), r(.115), qt),
    seg(Wa(-.05, 0, .01), Wa(.05, 0, .01), r(.122), r(.122), qt), seg(H(-.062, .05, 0), H(.062, .05, 0), r(.128), r(.128), qt), seg(H(-.066, w.hem - .02, 0), H(.066, w.hem - .02, 0), r(.134), r(.134), qt)];
  for (const s of ['L', 'R']) { const q = J.side[s]; body.push(seg(q.sho, mix(q.sho, q.elb, .3), r(.08), r(.076), {qd: norm(sub(q.elb, q.sho)), q: qz || 1, amp: qz ? qa : 0})); }
  if (w.bath) body.push(seg(J.neck, inB(J.head, J.B, 0, -.05 * S, -.01), .05 * S, .048 * S));
  put('torso', w.jacket, body, {k: .04, cut: w.bath ? null : X => dot(sub(hemO, X), hemN) + (near ? .006 * Math.sin(dot(sub(X, hemO), J.H.r) * 34) : 0)});
  if (!w.bath && !w.collar && !w.hood) put('neck', w.roll ? w.jacket : SKIN, [seg(inB(J.neck, J.C, 0, -.03 * S, .005), inB(J.head, J.B, 0, -.06 * J.hs, -.012), w.roll ? .062 * S : .05 * S, w.roll ? .058 * S : .048 * S, w.roll ? {qd: spine, q: .03 * S, amp: .35 * sk} : {})], {k: .02});
  if (w.collar || w.hood) {
    const rr = w.hood ? .058 : .046, cp = []; const n = 7, R = w.hood ? .092 : .078, b = a => inB(J.neck, J.C, Math.sin(a) * R * S, (w.hood ? -.012 - .012 * Math.cos(a) : .012 - .018 * Math.cos(a)) * S, (Math.cos(a) * R + .008) * S);
    for (let i = 0; i < n; i++) cp.push(seg(b(i / n * TAU), b((i + 1) / n * TAU), r(rr), r(rr), {}));
    if (w.hood) cp.push(seg(C(-.06, .1, -.12), C(.06, .1, -.12), .06 * S, .06 * S));
    put('collar', w.jacket, cp, {k: .025});
  }
  // 胳膊
  for (const s of ['L', 'R']) {
    const q = J.side[s], u1 = norm(sub(q.elb, q.sho)), u2 = norm(sub(q.wri, q.elb)), L1 = len(sub(q.elb, q.sho)), ghosts = [{...body[0], ghost: true}];
    const fo = w.quilt ? {q: qz, amp: qa} : {q: .075 * S, amp: w.bath ? 0 : sk * .3, fold: 1, ref: J.C.f}, ar = w.bath ? .62 : 1;
    if (w.short) {                                      // 袖子绑起来：袖口停在手肘上面，鼓出一圈
      put('fore' + s, SKIN, [seg(q.elb, mix(q.sho, q.elb, .5), .044 * S, .046 * S), seg(q.elb, mix(q.elb, q.wri, .4), .043 * S, .042 * S), seg(mix(q.elb, q.wri, .4), q.wri, .042 * S, .029 * S)], {side: s, k: .012, fine: 1});
      const e = mix(q.sho, q.elb, .74); put('arm' + s, w.jacket, [seg(q.sho, e, .078 * S, .092 * S, {qd: u1, q: .06 * S, amp: .34 * sk, fold: 1, ref: J.C.f}), ...ghosts], {side: s, k: .035, cut: X => dot(sub(X, e), u1) - .03 * S});
    } else put('arm' + s, w.jacket, [seg(q.sho, q.elb, r(.078) * ar, r(.066) * ar, {qd: u1, ...fo, ga: .6}), seg(q.elb, mix(q.elb, q.wri, w.bath ? 1 : .93), r(.066) * ar, r(w.bath ? .045 : w.knit ? .046 : .056) * ar, {qd: u2, ...fo, off: L1}), ...ghosts], {side: s, k: .035});
    hand(J, q, s, put, near);
  }
  head(J, o, put, near);
  return out;
}
// 手：掌、四指两节、拇指。远了只剩一团
function hand(J, q, s, put, near) {
  const w = J.who, S = J.S * 1.12, gl = w.bare || w.bath ? 1 : 1.42 * (w.big || 1), c = q.hold ? .72 : q.curl, {hd, td, pn, wri} = q, at = (a, b, n) => ma(ma(ma(wri, hd, a * S), td, b * S), pn, n * S), dir = (th, sp) => norm(add(add(mul(hd, Math.cos(th)), mul(pn, Math.sin(th))), mul(td, sp)));
  const palm = [seg(at(.0, 0, 0), at(.03, 0, 0), .026 * S * gl, .027 * S * gl), seg(at(.035, .019, 0), at(.072, .022, 0), .02 * S * gl, .018 * S * gl), seg(at(.035, -.016, 0), at(.07, -.02, 0), .02 * S * gl, .018 * S * gl), seg(at(.04, 0, 0), at(.075, 0, 0), .021 * S * gl, .019 * S * gl)];
  if (!near) { put('hand' + s, w.glove, [seg(at(.01, 0, 0), at(.075, 0, .02), .036 * S * gl, .036 * S * gl)], {side: s, k: .02}); return; }
  const fin = [], tips = [];
  [[.069], [.077], [.071], [.056]].forEach(([L], i) => {
    const cc = q.hold ? [.42, .6, .86, .95][i] : c, sp = (.3 - .2 * i) * (1 - c) * .9, b = at(.08, .031 - .0205 * i * (gl > 1 ? 1.06 : 1), 0), t1 = cc * 82 * RAD, t2 = t1 + (.12 + cc) * 78 * RAD, l1 = L * .56 * S, l2 = L * .5 * S, m = ma(b, dir(t1, sp), l1), e = ma(m, dir(t2, sp * .6), l2), fr = (.0098 - (i === 3 ? .0014 : 0)) * S * (gl > 1 ? 1.5 : 1);
    fin.push(seg(b, m, fr * 1.08, fr, {id: i}), seg(m, e, fr, fr * .84, {id: i})); tips.push(e);
  });
  const g0 = at(.028, .026, .006), pin = q.hold || c > .5, m = pin ? at(.066, .05, .03) : at(.058, .062, .012), e = pin ? at(.1, .036, .044) : at(.092, .082, .018), fr = .0118 * S * (gl > 1 ? 1.42 : 1);
  put('hand' + s, w.glove, palm.concat([seg(g0, m, fr * 1.25, fr), {...fin[0], ghost: true}]), {side: s, k: .009, fine: 1});
  // 手指之间融得很少，才看得出一根一根
  put('fing' + s, w.glove, fin, {side: s, k: .0022, kz: .006, fine: 1, gaps: fin}); put('thumb' + s, w.glove, [seg(g0, m, fr * 1.2, fr), seg(m, e, fr, fr * .86)], {side: s, k: .006, fine: 1});
  q.tips = tips; q.thumb = e;
}
// 头：皮肤、头发、帽子、雪镜各是一层，靠「这一点在头上哪里」来切边，所以从任何角度看帽檐都绕着头走
function head(J, o, put, near) {
  const w = J.who, k = J.hs, B = J.B, h = (x, y, z) => inB(J.head, B, x * k, y * k, z * k), loc = X => { const d = sub(X, J.head); return [dot(d, B.r) / k, dot(d, B.u) / k, dot(d, B.f) / k]; }, gog = w.goggles && (o.goggles || w.goggles), on = gog === 'on';
  J.h = h; const sk = [seg(h(0, 0, 0), h(0, 0, 0), .105 * k, .105 * k), seg(h(-.012, -.058, .022), h(.012, -.058, .022), .07 * k, .07 * k), ...(J.chin ? [seg(h(-.01, -.066 - J.chin, .03), h(.01, -.066 - J.chin, .03), .056 * k, .056 * k)] : []), w.toon ? seg(h(0, -.036, .094), h(0, -.038, .098), .012 * k, .013 * k) : seg(h(0, -.03, .1), h(0, -.036, .112), .012 * k, .015 * k)];
  if (!w.hat || w.crop) for (const e of [-1, 1]) sk.push(seg(h(e * .104, .008, -.008), h(e * .1, -.022, -.004), .017 * k, .013 * k));
  put('skin', w.skin ? w.skin : w.old ? tones(SKIN[0], cM(P.skin, P.skinSh, .14), cM(P.skin, P.skinSh, .7), cM(P.skinSh, P.bark, .2)) : SKIN, sk, {k: .012, part: 'head', fine: 1});
  if (w.bob) put('nape', w.hair, [seg(h(-.05, -.05, -.05), h(.05, -.05, -.05), .068 * k, .068 * k), seg(h(-.08, -.03, -.01), h(-.076, -.085, .0), .034 * k, .026 * k), seg(h(.08, -.03, -.01), h(.076, -.085, .0), .034 * k, .026 * k)], {k: .02, part: 'head'});
  if (w.tail) put('tail', w.hair, [seg(h(0, -.05, -.1), h(.01, -.12, -.15), .032 * k, .036 * k), seg(h(.01, -.12, -.15), h(.0, -.22, -.14), .036 * k, .012 * k)], {k: .02, part: 'head'});
  if (w.braids) for (const e of [-1, 1]) {                // 辫子：从耳后出来，五节胖鼓鼓的，往下垂；swing 是往哪甩（世界方向，1 约等于和重力一样大）
    const n = 5, s0 = o.swing || [0, 0, 0], sw = s0.L ? s0[e < 0 ? 'L' : 'R'] : s0, fat = i => (.0465 - .0028 * i - (i ? 0 : .007)) * k; let c = h(e * .104, -.05, -.016), pr = []; const dn = i => norm(add([sw[0] * (i + 1) / n * 1.4, -1 + sw[1] * (i + 1) / n * 1.4, sw[2] * (i + 1) / n * 1.4], mul(add(mul(B.r, e * .3), mul(B.f, .42 * Math.max(0, B.u[1]) ** 2)), 1 - i / n)));
    for (let i = 0; i < n; i++) { const d = dn(i), z = ma(c, B.r, (i % 2 ? .009 : -.009) * k); pr.push(seg(z, ma(z, d, .006 * k), fat(i), fat(i))); c = ma(c, d, .059 * k); }
    const s = e < 0 ? 'L' : 'R', d = dn(n - 1), t = ma(c, d, .03 * k); put('braid' + s, w.hair, pr, {part: 'head', k: .0012, kz: .004, fine: 1, e});
    put('tuft' + s, w.hair, [seg(ma(c, d, -.01 * k), t, .012 * k, .027 * k), seg(t, ma(t, d, .035 * k), .027 * k, .006 * k)], {part: 'head', k: .008, fine: 1, e}); put('tie' + s, two(cM(P.verm, P.rose, .3), cM(P.verm, P.clothSh, .25)), [seg(ma(c, d, -.004 * k), ma(c, d, 0), .015 * k, .015 * k)], {part: 'head', k: .004, fine: 1, e});
  }
  const fringe = w.braids ? x => .078 - .62 * Math.abs(x) - 3 * x * x : w.crop ? x => .066 - 5 * x * x : w.up ? x => .07 - 3 * x * x : x => .052 + .1 * Math.abs(x - .025) - 5 * x * x;
  put('hair', w.hair, [seg(h(0, .004, -.004), h(0, .012, -.012), .112 * k, .112 * k), ...(w.up ? [seg(h(0, .1, -.05), h(0, .1, -.05), .04 * k, .04 * k)] : [])], {part: 'head', k: .012, fine: 1, cut: X => {
    const [x, y, z] = loc(X), back = Math.max(z - .012 + (y < 0 ? -y * .3 : 0), -.085 - y), top = fringe(x) - y, lock = w.crop || w.up ? 1 : w.toon ? Math.max(.09 - Math.abs(x), -.07 - y, z - .045) : Math.max(.078 - Math.abs(x), -.07 - y, z - .062); return Math.min(back, top, lock) * k; }});
  if (w.band) put('band', w.band, [seg(h(0, .004, 0), h(0, .004, 0), .119 * k, .119 * k)], {part: 'head', fine: 1, cut: X => { const [, y, z] = loc(X); return (Math.abs(y - .052 - .12 * z) - .017) * k; }});
  if (w.towel) put('towel', w.towel, [seg(h(-.052, .122, -.012), h(.052, .122, -.012), .034 * k, .034 * k), seg(h(-.052, .122, .034), h(.052, .122, .034), .03 * k, .03 * k), seg(h(-.052, .122, -.05), h(.052, .122, -.05), .03 * k, .03 * k)], {part: 'head', k: .012, fine: 1});
  const brim = (x, z) => w.hat === 'helmet' ? .042 + .1 * z - (z < .05 ? clamp((.05 - z) / .05) * .062 : 0) : .036 + .27 * z;
  if (w.hat) {
    const he = w.hat === 'helmet', sl = w.hat === 'slouch', d = [seg(h(0, .018, -.006), h(0, .03, -.01), (he ? .13 : .12) * k, (he ? .128 : .116) * k, {})];
    if (!he) d.push(seg(h(0, .07, sl ? -.03 : -.014), h(0, sl ? .1 : .088, sl ? -.07 : -.018), .09 * k, (sl ? .07 : .07) * k));
    put('hat', w.hatC, d, {part: 'head', k: .025, cut: X => { const [x, y, z] = loc(X); return (brim(x, z) - y) * k; }});
    if (!he) put('cuff', w.hatC, [seg(h(0, .01, -.002), h(0, .014, -.002), .129 * k, .129 * k)], {part: 'head', fine: 1, rib: near && !w.toon ? loc : null, cut: X => { const [x, y, z] = loc(X); return (Math.abs(y - brim(x, z) - .021) - .024) * k; }});
    if (w.hat === 'pom') { const b = [], c = [0, w.toon ? .206 : .188, -.02], pb = w.toon ? 1.3 : 1; for (let i = 0; i < (near ? 11 : 1); i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / 11, r = Math.sqrt(1 - y * y), q = (near ? .018 : 0) * pb, m = h(c[0] + Math.cos(a) * r * q, c[1] + y * q, c[2] + Math.sin(a) * r * q); b.push(seg(m, m, (near ? .031 : .046) * k * pb, (near ? .031 : .046) * k * pb)); } put('pom', w.hatC, b, {part: 'head', k: .004, kz: .01}); }
  }
  if (gog) {
    const y0 = on ? -.004 : w.hat === 'helmet' ? .088 : .108, R = on ? .125 : .138, tl = on ? 0 : .1, sh = y => y - y0;
    put('strap', dk(P.cloth), [seg(h(0, .006, 0), h(0, .006, 0), (R + .002) * k, (R + .002) * k)], {part: 'head', fine: 1, cut: X => { const [, y, z] = loc(X); return Math.max(Math.abs(sh(y) + tl * (.1 - z) * .5) - .013, z - .09) * k; }});
    const rg = (hx, hy) => X => { const [x, y, z] = loc(X), a = Math.abs(x) / hx, b = Math.abs(sh(y)) / hy, nose = on ? .03 - Math.hypot(x, (sh(y) + hy) * 1.1) : -1; return Math.max((Math.pow(a * a * a + b * b * b, 1 / 3) - 1) * hy, nose, .01 - z) * k; };
    const g0 = seg(h(0, on ? 0 : .01, .008), h(0, on ? 0 : .01, .008), R * k, R * k); put('frame', dk(P.cloth, 1), [g0], {part: 'head', fine: 1, cut: rg(.088, .045)});
    put('lens', [w.lens[0], w.lens[1], w.lens[1], w.lens[2]], [{...g0, ra: g0.ra * 1.012, rb: g0.rb * 1.012}], {part: 'head', fine: 1, cut: rg(.077, .034), shine: 1});
  }
}

// -------- 距离场、受光场，和沿等高线描形状 --------
const FA = [new Float32Array(1), new Float32Array(1), new Float32Array(1)], nxt = {a: new Int32Array(1)};
const room = n => { if (FA[0].length < n) { FA[0] = new Float32Array(n * 1.5 | 0); FA[1] = new Float32Array(n * 1.5 | 0); FA[2] = new Float32Array(n * 1.5 | 0); nxt.a = new Int32Array(FA[0].length * 2).fill(-1); } };
// 在身体里面、又暗过 v（sg 为 -1 时是亮过 v）的那一片。直接和轮廓合成一个场再描，省掉一次裁剪
function shade(F, sg, v) { const {D, U, w, h, c} = F, G = FA[2], k = c * 8; for (let i = 0, n = w * h; i < n; i++) { const a = D[i], b = (U[i] - v) * sg * k; G[i] = a > b ? a : b; } return trace(G, 1, 0, F); }
// 描出 F × sg < lev 的那一片
function trace(F, sg, lev, G) {
  const {w, h, x0, y0, c} = G, N = nxt.a, st = [], path = new Path2D(), rim = sg * 9; lev += 1e-5;
  for (let x = 0; x < w; x++) F[x] = F[(h - 1) * w + x] = rim; for (let y = 0; y < h; y++) F[y * w] = F[y * w + w - 1] = rim;      // 最外一圈算在外面，形状才闭得上
  const set = (a, b) => { N[a] = b; st.push(a); };
  for (let y = 0; y < h - 1; y++) for (let x = 0, i = y * w, m = 0; x < w - 1; x++, i++) {
    m = (m & 2) >> 1 | (m & 4) << 1; if (F[i + 1] * sg < lev) m |= 2; if (F[i + w + 1] * sg < lev) m |= 4; if (!m || m === 15) continue;
    const T = 2 * i, R = 2 * i + 3, Bt = 2 * (i + w), L = 2 * i + 1;
    switch (m) { case 1: set(L, T); break; case 2: set(T, R); break; case 3: set(L, R); break; case 4: set(R, Bt); break; case 5: set(L, T); set(R, Bt); break; case 6: set(T, Bt); break; case 7: set(L, Bt); break;
      case 8: set(Bt, L); break; case 9: set(Bt, T); break; case 10: set(T, R); set(Bt, L); break; case 11: set(Bt, R); break; case 12: set(R, L); break; case 13: set(R, T); break; case 14: set(T, L); break; }
  }
  const X = e => { const i = e >> 1, v = e & 1, a = F[i] * sg, b = F[v ? i + w : i + 1] * sg, t = clamp((lev - a) / (b - a || 1)); px = x0 + (i % w + (v ? 0 : t)) * c; py = y0 + ((i / w | 0) + (v ? t : 0)) * c; };
  let px, py;
  for (const s of st) { if (N[s] < 0) continue; const pts = []; let e = s; while (e >= 0 && N[e] >= 0) { X(e); pts.push(px, py); const n = N[e]; N[e] = -1; e = n; } if (e >= 0 && e !== s) { X(e); pts.push(px, py); }
    const n = pts.length / 2; if (n < 3) continue; path.moveTo((pts[2 * n - 2] + pts[0]) / 2, (pts[2 * n - 1] + pts[1]) / 2);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; path.quadraticCurveTo(pts[2 * i], pts[2 * i + 1], (pts[2 * i] + pts[2 * j]) / 2, (pts[2 * i + 1] + pts[2 * j + 1]) / 2); } path.closePath(); }
  return path;
}
// 从骨架中心看过去的一套方向：sx 右、sy 下、sz 远
function lookAt(o, J) {
  const f = norm(sub(J.waist, V3.eye)), r = norm(cross(V3.u, f)), u = cross(f, r), q = P3(J.waist), T = g.getTransform(), I = T.inverse(), a = new DOMPoint(0, 0).matrixTransform(I), b = new DOMPoint(g.canvas.width, g.canvas.height).matrixTransform(I);
  const vw = p => [dot(p, r), -dot(p, u), dot(p, f)]; return {f, r, u, k0: q[3], z: q[2], vw, scr: [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)], sun: vw(norm(o.sun || [-.5, .6, -.5])), up: vw([0, 1, 0]), fire: o.fire, px: 1.7 * q[3] * Math.hypot(T.a, T.b), zoom: Math.hypot(T.a, T.b) || 1};
}
function field(L, E, clipY) {
  const k0 = E.k0, K = Math.max(.6, L.k * k0), Kz = Math.max(.8, (L.kz || L.k) * k0), A = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, zr = 0, nr = 0;
  const c = clamp(E.px / 94, 1.5, 20) / E.zoom * (L.fine ? E.px > 300 ? .66 : .8 : 1) * (E.toon && !/hand|fing|thumb/.test(L.name) ? 1.25 : 1);      // 两档画法没有颗粒，格子可以粗一点
  for (const p of L.prims) {
    const a = P3(p.a), b = p.b === p.a ? a : P3(p.b); if (a[2] < .25 || b[2] < .25) continue;
    const za = dot(sub(p.a, V3.eye), E.f) * k0, zb = p.b === p.a ? za : dot(sub(p.b, V3.eye), E.f) * k0, ra = p.ra * a[3], rb = p.rb * b[3], dx = b[0] - a[0], dy = b[1] - a[1], l2 = Math.max(1e-6, dx * dx + dy * dy), l = Math.sqrt(l2), L3 = Math.sqrt(l2 + (zb - za) ** 2), q = p.qd && p.amp && p.q ? E.vw(p.qd) : null, ref = p.ref ? E.vw(p.ref) : null;
    A.push({p, ax: a[0], ay: a[1], az: za, dx, dy, dz: zb - za, l2, l, ra, dr: rb - ra, sh: (zb - za) / l / L3, g: p.ghost, q, ref, fr: q ? 1 / p.q : 0, l3: len(sub(p.b, p.a)), o0: p.org ? dot(sub(p.a, p.org), p.qd) : p.off, o1: p.org ? dot(sub(p.b, p.a), p.qd) : len(sub(p.b, p.a)), amp: p.amp, ga: p.ga, gb: p.gb, fold: p.fold ? 1 : 0});
    if (!p.ghost) { zr += za; nr++; x0 = Math.min(x0, a[0] - ra, b[0] - rb); x1 = Math.max(x1, a[0] + ra, b[0] + rb); y0 = Math.min(y0, a[1] - ra, b[1] - rb); y1 = Math.max(y1, a[1] + ra, b[1] + rb); }
  }
  if (!nr) return null; zr /= nr; const pad = K * .8 + c * 2; x0 = Math.max(x0 - pad, E.scr[0] - 3 * c); y0 = Math.max(y0 - pad, E.scr[1] - 3 * c); x1 = Math.min(x1 + pad, E.scr[2] + 3 * c); y1 = Math.min(y1 + pad, E.scr[3] + 3 * c); if (x1 - x0 < c || y1 - y0 < c) return null;
  let lo = 9, hi = -9;
  // 格子对齐到画面固定的位置，人慢慢动的时候轮廓不抖
  x0 = Math.floor(x0 / c) * c; y0 = Math.floor(y0 / c) * c; const w = Math.ceil((x1 - x0) / c) + 2, h = Math.ceil((y1 - y0) / c) + 2; room(w * h);
  const [D, U] = FA, far = 3 * c, lim = K * 3 + 1.5 * c, rim = K + 2 * c, Smin = Math.exp(-2.4 * c / K), near = [], [sx, sy, sz] = E.sun, [ux, uy, uz] = E.up, surf = L.cut || L.rib || clipY !== undefined, n = A.length;
  for (const p of A) { const m = lim + Math.max(p.ra, p.ra + p.dr); p.x0 = Math.min(p.ax, p.ax + p.dx) - m; p.x1 = Math.max(p.ax, p.ax + p.dx) + m; p.y0 = Math.min(p.ay, p.ay + p.dy) - m; p.y1 = Math.max(p.ay, p.ay + p.dy) + m; }
  for (let j = 0, i = 0; j < h; j++) for (let ii = 0; ii < w; ii++, i++) {
    if (!j || !ii || j === h - 1 || ii === w - 1) { D[i] = far; U[i] = -1; continue; }
    const X = x0 + ii * c, Y = y0 + j * c; let S = 0, wS = 0, nx = 0, ny = 0, nz = 0, best = -1, bp = null, bt = 0, bx = 0, by = 0, bz = 0, na = 0;
    for (let m = 0; m < n; m++) {
      const p = A[m]; if (X < p.x0 || X > p.x1 || Y < p.y0 || Y > p.y1) continue; const ox = X - p.ax, oy = Y - p.ay; let t = (ox * p.dx + oy * p.dy) / p.l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = ox - t * p.dx, ey = oy - t * p.dy, d2 = Math.sqrt(ex * ex + ey * ey) - p.ra - t * p.dr;
      if (d2 > lim) continue; if (!p.g) S += Math.exp(-d2 / K); if (d2 < rim) near[na++] = m;
    }
    if (S < Smin) { D[i] = far; U[i] = -1; continue; }
    for (let v = 0; v < na; v++) {
      const p = A[near[v]], ox = X - p.ax, oy = Y - p.ay; let tu = (ox * p.dx + oy * p.dy) / p.l2, t = tu < 0 ? 0 : tu > 1 ? 1 : tu;
      // 视线真正碰到的那一点落在这段的哪里
      const s = (ox * p.dy - oy * p.dx) / p.l, r0 = p.ra + t * p.dr, qq = r0 * r0 - s * s; if (qq > 0) { tu -= Math.sqrt(qq) * p.sh; t = tu < 0 ? 0 : tu > 1 ? 1 : tu; }
      const r = p.ra + t * p.dr; let vx = (ox - t * p.dx) / r, vy = (oy - t * p.dy) / r, m2 = vx * vx + vy * vy, vz = 0, z = p.az + t * p.dz; if (m2 < 1) { vz = -Math.sqrt(1 - m2); z += vz * r; } else { const mm = Math.sqrt(m2); z += (mm - 1) * r * 3; vx /= mm; vy /= mm; }
      let e = (zr - z) / Kz; if (e > 60) e = 60; let wt = Math.exp(e) + 1e-30; if (m2 > 1) { const f = 1 - (Math.sqrt(m2) - 1) * r / rim; wt *= f > 0 ? f * f : 0; }
      if (!p.g && wt > best) { best = wt; bp = p; bt = t; bx = vx; by = vy; bz = vz; }
      if (p.q) { const a = (p.o0 + p.o1 * t) + (vx * p.q[0] + vy * p.q[1] + vz * p.q[2]) * r / k0; let am = p.amp * (p.ga + (p.gb - p.ga) * t);
        if (p.fold) { const v = vx * p.ref[0] + vy * p.ref[1] + vz * p.ref[2], ph = a * p.fr * 6.283 + v * 2.1; am *= Math.cos(ph) * (.65 + .35 * Math.sin(a * p.fr * 2.3 + v * 3)); }
        else { const x = a * p.fr; am *= -Math.cos(3.14159 * (x - Math.floor(x))); }
        vx += p.q[0] * am; vy += p.q[1] * am; vz += p.q[2] * am; }
      wS += wt; nx += vx * wt; ny += vy * wt; nz += vz * wt;
    }
    if (!bp) { D[i] = far; U[i] = -1; continue; }
    let d = -K * Math.log(S), rb = 0; if (d > far) d = far;
    if (surf && d < far) { const P0 = bp.p, r = P0.ra + bt * (P0.rb - P0.ra), Q = [0, 0, 0]; for (let a = 0; a < 3; a++) Q[a] = P0.a[a] + bt * (P0.b[a] - P0.a[a]) + r * (bx * E.r[a] - by * E.u[a] + bz * E.f[a]);
      if (L.cut) d = Math.max(d, Math.min(far, L.cut(Q) * k0)); if (clipY !== undefined) d = Math.max(d, Math.min(far, (clipY - Q[1]) * k0)); if (L.rib) { const l = L.rib(Q); rb = Math.sin(Math.atan2(l[0], l[2]) * 26) * .22; } }
    D[i] = d; const q = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); U[i] = (nx * sx + ny * sy + nz * sz) * q * .86 + (nx * ux + ny * uy + nz * uz) * q * .2 + rb;
    if (E.fire) { const f = E.fire, P0 = bp.p, r = P0.ra + bt * (P0.rb - P0.ra), v = [0, 0, 0]; let l = 0; for (let a = 0; a < 3; a++) { const Q = P0.a[a] + bt * (P0.b[a] - P0.a[a]) + r * (bx * E.r[a] - by * E.u[a] + bz * E.f[a]); if (a === 1 && f.fade) l = clamp((Q - f.fade[0]) / (f.fade[1] - f.fade[0])); v[a] = f.at[a] - Q; }
      const m = Math.hypot(v[0], v[1], v[2]) || 1, lam = ((v[0] * E.r[0] + v[1] * E.r[1] + v[2] * E.r[2]) * nx - (v[0] * E.u[0] + v[1] * E.u[1] + v[2] * E.u[2]) * ny + (v[0] * E.f[0] + v[1] * E.f[1] + v[2] * E.f[2]) * nz) * q / m, R = f.r || .9; U[i] = -.95 + 1.9 * Math.max(0, lam * .8 + .2) * (f.gain || 1) * 2 / (1 + (m / R) ** 2) * (1 - l * (f.dim === undefined ? .7 : f.dim)) + rb; }
    if (d < c) { if (U[i] < lo) lo = U[i]; if (U[i] > hi) hi = U[i]; }
  }
  return {x0, y0, w, h, c, D, U, lo, hi};
}
const rgbOf = c => c[0] === '#' ? hex(c) : c.match(/[\d.]+/g).map(Number), mulOf = (a, b) => { const A = rgbOf(a), B = rgbOf(b), l = Math.min(1, (B[0] + B[1] + B[2]) / (A[0] + A[1] + A[2] + 1)); return `rgb(${[0, 1, 2].map(i => Math.round(255 * lerp(1, lerp(l, Math.min(1, B[i] / Math.max(1, A[i])), .35), .62))).join(',')})`; };
const grains = {};                                     // 两档之间的颗粒：随机点子铺成的一小块
function grain(col) { if (!grains[col]) { const n = 96, q = document.createElement('canvas'); q.width = q.height = n; const x = q.getContext('2d'); x.fillStyle = col; for (let i = 0; i < 1500; i++) { const s = 1 + rnd(i, 3) * 1.5; x.fillRect(rnd(i, 1) * n, rnd(i, 2) * n, s, s); } grains[col] = q; } return g.createPattern(grains[col], 'repeat'); }

// -------- 画 --------
// pose  姿势名字或 mixPose 的结果      at  [x, y, z] 人自己坐标的原点放在世界哪里（站着是两脚之间的雪面；chairSit 是椅面；soak 是水面）
// face  朝向（弧度）：0 背对镜头往远处，π 朝 -z      up  雪坡的法线，不写就是水平地面        who  角色
// sun   指向太阳的方向     tone  {lit, k, shade, s} 整个人的受光面、背光面往哪个颜色偏多少（夜灯、火光、逆光）
// pin   {handL, handR, footL, footR, hip, tool} 世界坐标     hold  {kind: 'chopsticks' | 'brush', dir, len, tip}    toolHand 'R'
// mood  表情名字或数字     look  [左右, 上下] 眼睛看哪     goggles 'up' | 'on' | 'none'     noPoles、noSkis     clipY  世界高度，以下的不画（水面、埋在雪里）
// gloves  false 摘掉手套     cup  true 或颜色，两手中间拢一只杯子（返回的 cup 是杯口，热气从那里出）
// fire  {at, r, gain, fade: [y0, y1], dim} 近处的一团火：每一点按到火的方向和远近受光，y0 往上渐暗。写了它，明暗就不再看 sun（sun 只管投影往哪偏）
// rim   {dir, color, w, on} 从 dir 那边来的一条冷边，on 是正则，只给名字对上的几层     paint  (四档颜色) => 四档颜色，整个人换色     hide  正则，不画名字对上的那几层
// folds  褶和起鼓的深浅，不写是 1     quilt  羽绒服一格多宽（米）
// skinUp  脸和手的暗面往亮面提多少（逆光时别让脸发灰）
// swing  主角的辫子往哪甩：世界方向 [x, y, z]，长 1 约等于和重力一样大，不写就垂着；两条不一样就写 {L, R}；动画里拿头的加速度取反来填
// pom    主角的绒球晚一拍甩开多少：[横, 竖]，头自己的格子（绒球半径 47，竖着往下是正），原样交给 heroine.js
// braidFront  写 1：头和辫子画在两条胳膊前面（手没有挡在脸前时用）
// headScale  头的大小，不写是 1     chin  下巴加长多少（头的单位，.01 上下），年纪显得大些
// lod   0 最细，1 去掉手指和褶，2 最简；不写就按画面大小自己挑
function drawPerson(o) {
  const J = solvePerson(o); if (P3(J.waist)[2] < .3) return null;
  const E = lookAt(o, J); E.toon = J.who.toon; const lod = o.lod === undefined ? E.px > 260 ? 0 : E.px > 110 ? 1 : 2 : o.lod, near = lod === 0, w = J.who, clipY = o.clipY !== undefined ? o.clipY : w.bath && o.pose === 'soak' ? J.at[1] : undefined;
  let Ls = build(J, o, near, clamp((E.px - 80) / 140)); if (lod === 2) Ls = Ls.filter(l => !/strap|frame|cuff|neck|seat/.test(l.name)); if (w.bath) Ls = Ls.filter(l => !/leg|boot/.test(l.name) || clipY === undefined); if (o.hide) Ls = Ls.filter(l => !o.hide.test(l.name)); if (w.face) Ls = Ls.filter(l => l.part !== 'head'); if (o.goggles === 'none') Ls = Ls.filter(l => !/strap|frame|lens/.test(l.name));
  const tn = o.tone, tint = m => o.paint ? o.paint(m) : tn ? m.map((c, i) => i < 2 ? tn.lit ? cM(c, tn.lit, (tn.k || .25) * (i ? 1 : 1.2)) : c : tn.shade ? cM(c, tn.shade, tn.s === undefined ? .3 : tn.s) : c) : m;
  const Z = p => dot(sub(p, V3.eye), E.f), toV = p => norm(sub(V3.eye, p)), items = [], zc = Z(J.waist), zh = Z(J.head);
  // 先后：默认远的先画。几处按解剖关系另定
  const vh = toV(J.hip), down = mul(J.H.u, -1), key = {};
  for (const L of Ls) {
    const q = L.side && J.side[L.side], n = L.name.replace(/[LR]$/, ''); let z;
    if (n === 'torso') z = zc; else if (n === 'seat') z = zc + .5; else if (n === 'collar' || n === 'neck') z = dot(toV(J.neck), J.C.u) < -.45 ? zc + .001 : zc - .001;
    else if (L.part === 'head') { const v = toV(J.head), front = dot(v, J.B.f) > 0, i = ['skin', 'hair', 'band', 'towel', 'hat', 'pom', 'cuff', 'strap', 'frame', 'lens'].indexOf(L.name); const base = dot(toV(J.neck), J.C.u) < -.45 ? zc + .1 : Math.min(zh, zc - .002);
      z = base - i * 1e-4; if (L.name === 'nape' || L.name === 'tail') z = base + (front ? 5e-4 : L.name === 'tail' ? -2e-2 : -1.5e-4); if (L.e) { const sd = dot(v, J.B.r) * L.e, nm = L.name[0] === 'b' ? 0 : L.name[1] === 'u' ? 2e-6 : -2e-6; const arm = J.side[L.name.slice(-1)], af = (Z(arm.elb) + Z(arm.wri)) / 2, az = af < zc ? Math.min(af, zc - .01) : af + .02, zb = Z(L.prims[0].a) - .02; z = sd < -.3 && front ? base + 6e-4 + nm : front ? Math.min(base - 2e-3, zb < Z(arm.elb) ? az - .02 : base) + nm : base - 1.8e-4 + nm; } if (L.name === 'pom' && dot(v, J.B.u) < -.1) z = base + 6e-4; if (L.name === 'towel' && dot(v, J.B.u) < -.3) z = base + 6e-4; }
    else if (n === 'leg') { const over = dot(norm(sub(q.knee, q.hj)), vh) - Math.max(0, dot(down, vh)) > .22 || dot(down, vh) > .75; z = over ? Math.min(zc - .003, (Z(q.knee) + Z(q.hj)) / 2) : zc + .3 + (Z(q.knee) + Z(q.ank) * .5 - zc * 1.5) * .15; q.zl = z; }
    else if (n === 'boot') { const sh = norm(sub(q.ank, q.knee)); z = q.zl + (dot(sh, toV(q.ank)) > .55 ? -1e-3 : 1e-3); }
    else { const zf = (Z(q.elb) + Z(q.wri)) / 2, za = zf < zc ? Math.min(zf, zc - .01) : zf + .02, awy = dot(norm(sub(q.wri, q.elb)), toV(q.wri)) > 0 ? -1 : 1, fr = Z(ma(q.grip, q.pn, .02)) < Z(q.grip) ? -1 : 1; q.za = za; q.zr = za + awy * 2e-3;
      z = n === 'arm' ? za : n === 'fore' ? za + 5e-4 * awy * -1 : n === 'hand' ? q.zr - fr * 4e-4 : n === 'thumb' ? q.zr + fr * 5e-4 - (dot(q.td, toV(q.wri)) > 0 ? 2e-4 : 0) : q.zr + fr * 3e-4; }
    items.push({z, L, draw: () => paint(L)});
  }
  // 主角和朋友的头不在这里捏：位置、朝向、光交给 heroine.js，哪一镜都是同一套头型和五官
  let mouthAt = null;
  let hz = (dot(toV(J.neck), J.C.u) < -.45 ? zc + .1 : Math.min(zh, zc - .002)) - 1e-3;      // 胳膊没有伸到脸前面，辫子就搭在袖子外面
  if (w.face && w.braids && dot(toV(J.head), J.B.f) > 0) for (const s of ['L', 'R']) { const a = J.side[s], af = (Z(a.elb) + Z(a.wri)) / 2; if (o.braidFront || Z(J.h(s === 'L' ? -.104 : .104, -.05, 0)) - .02 < Z(a.elb)) hz = Math.min(hz, (af < zc ? Math.min(af, zc - .01) : af + .02) - .02); }
  if (w.face) items.push({z: hz, L: {name: 'face'}, draw() {
    const v = toV(J.head), B = J.B, q = P3(J.head), s = .00117 * J.hs * q[3], px = 180 * s * E.zoom, yaw = Math.atan2(dot(B.r, v), dot(B.f, v)), roll = Math.atan2(dot(B.u, E.r), dot(B.u, E.u)), rgb = c => tint([c, c, c, c]);
    const md = {...(J.p.mood || MOODS.calm), ...(typeof o.mood === 'string' ? MOODS[o.mood] : o.mood)}; if (o.look) [md.lookx, md.looky] = o.look;
    const base = HEROINE.light(w.face === 'hero' && w.up ? 'lamp' : 'sun'), T = HEROINE.tools, pair = m => { const t = tint(m); return [T.C(t[1]), T.C(t[2])]; }, back = clamp((E.sun[2] - .2) / .6) * .7 * (1 - (o.skinUp || 0)), sk = pair(w.skin), hr = pair(HHAIR), ht = w.hatC && pair(w.hatC), up = o.skinUp || 0;
    const L = {...base, dir: [E.sun[0], E.sun[1]], skin: [T.M(sk[0], sk[1], back), T.M(sk[1], sk[0], up * .6)], hair: [...hr, T.C(rgb(T.css(base.hair[2]))[1])], hat: ht || base.hat, lens: w.lens && [T.C(tint(w.lens)[1]), T.C(tint([w.lens[2], w.lens[2], w.lens[2], w.lens[2]])[2])]};
    const sw = [0, 0], s0 = o.swing; if (s0) ['R', 'L'].forEach((k, i) => { const a = s0.L ? s0[k] : s0; sw[i] = Math.atan2(1.4 * dot(a, E.r), 1 - 1.4 * dot(a, E.u)) / 1.26; });
    if (!w.bath) for (const d of done) if (/torso|collar/.test(d.L.name)) { g.save(); g.clip(d.sil); g.globalCompositeOperation = 'multiply'; g.globalAlpha = back ? .45 : 1; g.fillStyle = d.mul; g.beginPath(); g.ellipse(q[0] - E.sun[0] * 26 * s, q[1] - E.sun[1] * 26 * s + 8 * s, 86 * s, 108 * s, roll, 0, TAU); g.fill(); g.restore(); }
    const ox = 60 * Math.sin(roll), oy = 60 - 60 * Math.cos(roll), k = md.curve < 0 ? 0 : clamp(md.curve * .9 + .08);
    g.save(); if (clipY !== undefined) { const y = P3([J.head[0], clipY, J.head[2]])[1]; g.beginPath(); g.rect(-4000, -4000, 8000, 4000 + y); g.clip(); }
    g.translate(q[0] - ox * s, q[1] - oy * s); g.scale(s, s);
    const m = HEROINE.head(w.face, {yaw, pitch: Math.asin(clamp(dot(B.u, v), -1, 1)), roll, k: md.squint ? Math.max(.7, k) : k, frown: md.curve < 0 ? -md.curve : 0, eye: md.eye < .3 || md.squint ? 0 : md.eye, mouth: md.open, round: md.wide < 1 && md.open > .8, brow: md.brow * 6, look: [-md.lookx, -md.looky], flush: md.blush + .3, hat: w.hat ? 1 : 0, goggles: w.goggles && o.goggles !== 'none' ? 1 : 0, up: w.up, towel: w.towel ? 1 : 0, swing: sw, pom: o.pom, light: L, small: px < 90, far: px < 45});
    g.restore(); mouthAt = [q[0] + (m.mouth[0] - ox) * s, q[1] + (m.mouth[1] - oy) * s];
  }});
  const pts = {}, W2 = p => { const q = P3(p); return {x: q[0], y: q[1], z: q[2], k: q[3], w: p}; }, done = [], sc = [E.sun[0], E.sun[1]], back = E.sun[2] > .2 ? .45 : 1;
  function paint(L) {
    const F = field(L, E, clipY); if (!F) return; const m = tint(L.mat); if (o.skinUp && (L.name === 'skin')) m[2] = m[3] = cM(m[2], tint([0, L.mat[1]])[1], o.skinUp); const sil = trace(F.D, 1, 0, F), kS = E.k0, big = E.px > 420;
    // 前面的东西投在后面那层上的影子
    if (lod < 2 && done.length) { const off = (L.part === 'head' ? .02 : /hand|fing|thumb/.test(L.name) ? .012 : .032) * kS; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = back;
      for (const d of done) { if (d.x1 < F.x0 || d.x0 > F.x0 + F.w * F.c || d.y1 < F.y0 || d.y0 > F.y0 + F.h * F.c) continue; const same = L.side && d.L.side === L.side || L.part && d.L.part === L.part, hp = L.part === 'head';
        if (hp && (same ? !(L.name === 'hair' && d.L.name === 'skin' || L.name === 'cuff' && /skin|hair|nape/.test(d.L.name) || L.name === 'hat' && !w.hat.match(/pom|bean|slou/) && /skin|hair/.test(d.L.name) || L.name === 'frame' && /cuff|hat|skin/.test(d.L.name) || L.name === 'towel' && d.L.name === 'hair' || L.name === 'band' && d.L.name === 'skin') : L.e || L.name !== (w.bob && dot(toV(J.head), J.B.f) < 0 ? 'nape' : 'skin'))) continue; if (/pom|fing|thumb/.test(L.name) || L.name === 'collar' && d.L.name === 'torso' || /^(fore|hand|fing|thumb)/.test(d.L.name) && same || /^(torso|seat)/.test(d.L.name) && /^leg/.test(L.name)) continue;
        g.save(); g.clip(d.sil); g.translate(-sc[0] * off, -sc[1] * off + .004 * kS); g.fillStyle = d.mul;
        if (/^arm/.test(L.name)) { const q = J.side[L.side], a = P3(mix(q.sho, q.elb, .55)), b = P3(q.elb), c = P3(mix(q.elb, q.wri, .8)); g.strokeStyle = d.mul; g.lineCap = g.lineJoin = 'round'; g.lineWidth = .115 * J.S * b[3]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); } else g.fill(L.shadowSil || sil); g.restore(); } g.restore(); }
    g.fillStyle = m[1]; g.fill(sil);
    const lit = L.shine ? .5 : w.toon ? .1 : .14, dp = L.shine ? .1 : -.4, sp = big && !L.shine && !w.toon;
    // 每一档：硬边以内整片铺色，硬边外面再带一窄条颗粒
    const tone = (v, soft, c) => { if (F.lo >= v + soft) return; const a = F.lo < v ? F.hi < v ? sil : shade(F, 1, v) : null; if (a) { g.fillStyle = c; g.fill(a); } if (sp && a !== sil) { const b = shade(F, 1, v + soft); if (a) b.addPath(a); g.fillStyle = grain(c); g.fill(b, 'evenodd'); } };
    tone(lit, w.toon ? 0 : .13, m[2]); if (!w.toon || L.shine) tone(dp, .12, m[3]);
    if (lod < 2 && F.hi > .84 && (!w.toon || L.shine)) { g.fillStyle = m[0]; g.fill(shade(F, -1, L.shine ? .82 : .84)); }
    if (o.rim && (o.rim.on || /./).test(L.name)) { const b = new Path2D(), k = (o.rim.w || .008) * kS, v = E.vw(norm(o.rim.dir)), n = Math.hypot(v[0], v[1]) || 1; b.rect(F.x0 - 50, F.y0 - 50, F.w * F.c + 100, F.h * F.c + 100); b.addPath(sil, new DOMMatrix([1, 0, 0, 1, -v[0] / n * k, -v[1] / n * k])); g.save(); g.clip(sil); g.fillStyle = o.rim.color; g.fill(b, 'evenodd'); g.restore(); }
    if (L.name[0] === 'b' && L.e && E.px > 150) { g.fillStyle = tint([0, cM(cM(P.cloth2, P.skinSh, .25), P.clothSh, .4)])[1]; const A = Math.atan2(sc[1], sc[0]); for (const p of L.prims) { const c = P3(p.a), r = p.ra * c[3]; g.beginPath(); g.arc(c[0], c[1], r * .8, A - .75, A + .75); g.arc(c[0] + sc[0] * r * -.16, c[1] + sc[1] * r * -.16, r * .8, A + .72, A - .72, true); g.fill(); } }
    if (near && (L.gaps || L.shine || L.name === 'hair' && !w.hat && !w.toon || L.name === 'torso' && !w.bath && !w.knit)) { g.save(); g.clip(sil); detail(L, m, kS); g.restore(); }
    done.push({L, sil, mul: mulOf(m[1], m[3]), x0: F.x0, y0: F.y0, x1: F.x0 + F.w * F.c, y1: F.y0 + F.h * F.c}); if (L.name === 'skin') face();
  }
  const seen = (p, n) => dot(norm(n), toV(p)), ln = (ps, c, wd) => { g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(.6 / E.zoom, wd * E.k0); g.beginPath(); ps.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); };
  // 衣服上的几笔：拉链、和服的交领、指缝
  function detail(L, m, kS) {
    const S = J.S * w.w, C = (x, y, z) => inB(J.chest, J.C, x * S, y * J.S, z * S), pr = 1 + .1 * w.puff;
    if (L.name === 'torso' && !w.bath && !w.knit) {
      const fr = [C(0, .16, .075 * pr), C(0, .09, .118 * pr), C(0, 0, .146 * pr), inB(J.waist, J.C, 0, .02 * S, .138 * S * pr), inB(J.hip, J.H, 0, .06 * S, .134 * S * pr), inB(J.hip, J.H, 0, -.13 * S, .138 * S * pr)];
      if (seen(J.chest, J.C.f) > .05) { if (w.samue) { ln([C(-.075, .16, .05), C(-.03, .07, .118), C(.05, -.04, .137), inB(J.hip, J.H, .1 * S, .02, .1 * S)], m[3], .008); ln([C(.075, .16, .05), C(.035, .08, .115), C(.012, .03, .133)], m[3], .008); ln([C(-.05, .16, .064), C(-.006, .08, .12), C(.0, .06, .13)], CREAM[2], .009); } else ln(fr, m[3], .007); }
      if (w.short) { const fr = seen(J.chest, J.C.f) > 0; for (const e of [-1, 1]) ln(fr ? [C(e * .1, .185, .0), C(e * .125, .11, .098), C(e * .165, .0, .085), C(e * .19, -.03, .02)] : [C(e * .13, .17, -.03), C(e * .1, .1, -.108), C(-e * .02, .02, -.128), C(-e * .14, -.06, -.07)], CREAM[1], .012); }   // 绑袖子的带子：胸前绕两边腋下，背后打叉
    }
    if (L.name === 'hair' && !w.hat) for (const [a, wd, t] of [[-1.15, .004, 3], [-.7, .003, 0], [-.25, .004, 3], [.55, .0035, 3], [1.0, .003, 0], [1.5, .004, 3], [2.3, .003, 3], [3.1, .004, 3], [-1.7, .003, 3], [-2.4, .004, 3]]) { const ps = []; for (let i = 0; i < 7; i++) { const e = 1.35 - i * (w.crop ? .13 : .2), x = Math.sin(a + i * .03) * Math.cos(e), z = Math.cos(a + i * .03) * Math.cos(e); ps.push(J.h(x * .1135 + .01 * (1 - i / 6), Math.sin(e) * .1135 + .008, z * .1135 - .006)); } if (seen(ps[3], sub(ps[3], J.head)) > .15) ln(ps, t === 3 ? m[3] : m[0], wd * J.S); }
    if (L.gaps) { const G = L.gaps; for (let i = 0; i < 3; i++) { const a = G[i * 2], b = G[i * 2 + 2], a2 = G[i * 2 + 1], b2 = G[i * 2 + 3], v = toV(a.a), n = p => ma(p, v, .006); const bent = dot(norm(sub(a.b, a.a)), norm(sub(a2.b, a2.a))) < .8, q = J.side[L.side], pf = dot(q.pn, v) > 0; ln((bent ? pf ? [mix(a.b, b.b, .5), mix(a2.b, b2.b, .5)] : [mix(a.a, b.a, .5), mix(a.b, b.b, .5)] : [mix(a.a, b.a, .5), mix(a.b, b.b, .5), mix(a2.b, b2.b, .5)]).map(n), m[3], .0026); } }
    if (L.shine) { const c = tint([w.lens[0]])[0]; g.globalAlpha = .55; for (const [x, d] of [[-.045, .012], [-.022, .005]]) ln([J.h(x + .012, (o.goggles || w.goggles) === 'on' ? .04 : .135, .125), J.h(x - .014, (o.goggles || w.goggles) === 'on' ? -.05 : .05, .125)], c, d); g.globalAlpha = 1; }
  }
  // 五官贴在脸的曲面上，跟着头转
  function face() {
    const k = J.hs, px = .24 * k * E.k0 * E.zoom, ch = J.chin; if (px < 17) return; const v = toV(J.head), B = J.B, md = {...(J.p.mood || MOODS.calm)}, over = typeof o.mood === 'string' ? MOODS[o.mood] : o.mood; Object.assign(md, over); if (o.look) [md.lookx, md.looky] = o.look;
    const ink = tint([0, 0, cM(P.clothSh, P.skinSh, .12)])[2], sh = tint(w.skin ? two(0, cM(w.skin[3], P.skinSh, .45)) : SKIN)[3], on = w.goggles && (o.goggles || w.goggles) === 'on';
    const at = (x, y, fn) => { const zs = Math.sqrt(Math.max(0, .105 ** 2 - x * x - y * y)), zj = .022 + Math.sqrt(Math.max(0, .0745 ** 2 - x * x - (y + .058) ** 2)), zc = ch ? .03 + Math.sqrt(Math.max(0, .058 ** 2 - x * x - (y + .066 + ch) ** 2)) : 0, z = Math.max(zs, y < -.02 ? zj : 0, y < -.05 ? zc : 0), n = norm(y < -.02 && zj > zs ? inB([0, 0, 0], B, x, (y + .05) * .7, z) : inB([0, 0, 0], B, x, y * .7, z)), vis = dot(n, v); if (vis < .12) return; const e1 = orth(B.r, n), e2 = orth(B.u, n), p = J.h(x, y, z + .001), a = P3(p), b = P3(ma(p, e1, .01)), c = P3(ma(p, e2, .01));
      g.save(); g.globalAlpha = clamp((vis - .12) * 6); g.transform((b[0] - a[0]) * 100 * k, (b[1] - a[1]) * 100 * k, (a[0] - c[0]) * 100 * k, (a[1] - c[1]) * 100 * k, a[0], a[1]); fn(clamp((vis - .12) * 6)); g.restore(); };
    const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }, st = (c, lw, f) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); f(); g.stroke(); };
    const fine = px > 70;
    if (w.toon) {                                       // 和 heroine.js 同一张脸：竖椭圆眼、一小笔鼻影、一道弧的嘴
      if (!on) for (const e of [-1, 1]) {
        if (md.blush > 0) at(e * .058, -.037, a => { g.globalAlpha = a * .4 * Math.min(1, md.blush + .3); el(0, 0, .018, .0105, P.rose); });
        at(e * .038, -.012, () => { const op = md.eye; if (op < .3 || md.squint) { const u = op < .3 && !md.squint ? 1 : -1; st(ink, .0062, () => { g.moveTo(-.0135, -.003 * u); g.quadraticCurveTo(0, .0095 * u, .0135, -.003 * u); }); } else { const q = Math.min(1.35, Math.max(.6, op)); el(md.lookx * .005, -md.looky * .004, .0078, .0118 * q, ink); if (px > 45) el(md.lookx * .005 - .0026, -md.looky * .004 - .0046 * q, .0028, .003, P.paper); } });
        if (px > 40) at(e * .039, .021 + md.brow * .008, () => { const q = md.tilt * .005 * e; st(HHAIR[0], .005, () => { g.moveTo(-.012, .002 - q); g.quadraticCurveTo(0, -.003, .012, .002 + q); }); });
      }
      if (px > 40) at(0, -.044 - ch * .35, () => st(sh, .0042, () => { g.moveTo(-.005, 0); g.quadraticCurveTo(0, .0045, .005, 0); }));
      at(0, -.074 - ch * .8, () => { const wd = .02 * md.wide, cv = md.curve * .009, op = md.open * .027, mc = tint([0, 0, cM(cM(P.verm, P.clothSh, .5), P.skinSh, .3)])[2];
        if (md.open < .08) st(mc, .0052, () => { g.moveTo(-wd, -cv * .7); g.quadraticCurveTo(0, cv * 1.6, wd, -cv * .7); });
        else { const up = op * .75 * (1 - clamp(md.curve)); g.fillStyle = mc; g.beginPath(); g.moveTo(-wd, -cv * .6); g.bezierCurveTo(-wd * .6, cv * .5 - up, wd * .6, cv * .5 - up, wd, -cv * .6); g.bezierCurveTo(wd * .95, op * 1.2 + cv, -wd * .95, op * 1.2 + cv, -wd, -cv * .6); g.fill(); if (fine && md.open > .4) { g.clip(); el(0, op * 1.05 + cv * .4, wd * .6, op * .45, cM(P.rose, P.verm, .4)); if (md.curve > .4) fR(-wd, -cv * .8, wd * 2, .0075 + cv * .5, P.paper); } } });
      return;
    }
    if (!on) for (const e of [-1, 1]) {
      if (md.blush > 0) at(e * .056, -.036, a => { g.globalAlpha = a * .32 * md.blush; el(0, 0, .019, .0125, P.rose); });
      const op = md.eye;
      at(e * .038, -.006, () => {
        if (op < .3) st(ink, .0042, () => { g.moveTo(-.013, -.001); g.quadraticCurveTo(0, .0075, .013, -.001); });                                             // 闭着：两道弯
        else { const b = .0125 * Math.min(1.15, op), big = clamp((op - 1.15) / .4); if (big > 0 && fine) el(0, 0, .0135 + .003 * big, .0155 + .004 * big, P.paper); el(md.lookx * .005, -md.looky * .004, .0088 - .0012 * big, b * (1 - .18 * big), ink);
          if (fine) { el(md.lookx * .005 - .003, -md.looky * .004 - b * .4, .0026, .0028, P.paper); if (op < .85) st(ink, .0036, () => { g.moveTo(-.013, -b * .5); g.quadraticCurveTo(0, -b * 1.25, .013, -b * .5); }); } }
        if (w.old && fine) st(sh, .002, () => { g.moveTo(e * .02, -.002); g.lineTo(e * .029, -.007); g.moveTo(e * .02, .003); g.lineTo(e * .03, .004); g.moveTo(-.01, .017); g.quadraticCurveTo(0, .021, .011, .016); });
      });
      if (px > 40) at(e * .039, (w.hat ? .018 : .023) + md.brow * .008, () => { const q = md.tilt * .006 * e; st(w.old ? GREY[3] : HAIR[2], .0052, () => { g.moveTo(-.015, .002 + q * -1); g.quadraticCurveTo(0, -.0045, .015, .002 + q); }); });
    }
    if (px > 40) at(.0, -.043 - ch * .35, () => st(sh, .0036, () => { g.moveTo(-.0075, .002); g.quadraticCurveTo(0, .0065, .0075, .002); }));
    at(0, -.075 - ch * .8, () => {
      const wd = .021 * md.wide, cv = md.curve * .009, op = md.open * .027;
      if (md.open < .08) st(ink, .0046, () => { g.moveTo(-wd, -cv * .6); g.quadraticCurveTo(0, cv * 1.3, wd, -cv * .6); });
      else { g.fillStyle = cM(P.clothSh, P.skinSh, .3); g.beginPath(); g.moveTo(-wd, -cv * .6); g.bezierCurveTo(-wd * .6, -cv * .3 - op * .75 * (1 - clamp(md.curve)), wd * .6, -cv * .3 - op * .75 * (1 - clamp(md.curve)), wd, -cv * .6); g.bezierCurveTo(wd * .95, op * 1.2 + cv, -wd * .95, op * 1.2 + cv, -wd, -cv * .6); g.fill();
        if (fine && md.open > .4) { g.clip(); el(0, op * 1.05 + cv * .4, wd * .62, op * .5, P.rose); if (md.curve > .4) fR(-wd, -cv * .8, wd * 2, .0055, P.paper); if (md.curve < -.4) fR(-wd, -.0025, wd * 2, .0085, P.paper); } }
      if (w.old && fine) st(sh, .002, () => { g.moveTo(-.034, -.026); g.quadraticCurveTo(-.041, -.012, -.036, .001); g.moveTo(.034, -.026); g.quadraticCurveTo(.041, -.012, .036, .001); });
    });
  }
  // 硬的东西：板、杖、筷子、刷子
  const poly = (ps, c) => { if (ps.some(p => sub(p, V3.eye) && dot(sub(p, V3.eye), V3.f) < .2)) return; g.fillStyle = c; g.beginPath(); ps.forEach((p, i) => { const q = P3(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); };
  const rodDraw = (a, b, ra, rb, m) => { const A = P3(a), Q = P3(b); if (A[2] < .2 || Q[2] < .2) return; const d = Math.hypot(Q[0] - A[0], Q[1] - A[1]) || 1, nx = -(Q[1] - A[1]) / d, ny = (Q[0] - A[0]) / d, mn = .55 / E.zoom, wa = Math.max(mn, ra * A[3]), wb = Math.max(mn, rb * Q[3]), q = nx * sc[0] + ny * sc[1] > 0 ? 1 : -1;
    fP([[A[0] + nx * wa, A[1] + ny * wa], [Q[0] + nx * wb, Q[1] + ny * wb], [Q[0] - nx * wb, Q[1] - ny * wb], [A[0] - nx * wa, A[1] - ny * wa]], m[2]); if (wa > 1.2) fP([[A[0] + nx * wa * q, A[1] + ny * wa * q], [Q[0] + nx * wb * q, Q[1] + ny * wb * q], [Q[0], Q[1]], [A[0], A[1]]], m[1]); };
  if (w.gear && !o.noSkis) for (const b of boards(J)) {
    const vis = dot(toV(b.c), b.u) > 0, hipUp = dot(sub(J.hip, b.c), b.u) > 0, n = E.vw(b.u), lt = (vis ? 1 : -1) * (n[0] * E.sun[0] + n[1] * E.sun[1] + n[2] * E.sun[2]) > .1, m = tint([0, vis ? cM(w.board[0], P.paper, .1) : cM(w.board[0], P.paper, .28), cM(w.board[0], P.clothSh, .4)]), m2 = tint([0, w.board[1], cM(w.board[1], P.eve, .32)]);
    items.push({z: (hipUp === vis ? 1 : -1) * 50 + Z(b.c) * .1, draw() { const lo = q => ma(q, b.u, -.014 * J.S), up = q => q, strip = (i, j, f, c) => { const L = b.l.slice(i, j).map(q => P3(f(q))), R = b.r.slice(i, j).map(q => P3(f(q))); g.fillStyle = c; g.beginPath(); for (let a = 0; a < L.length - 1; a++) { const q = [L[a], L[a + 1], R[a + 1], R[a]]; if (q.some(p => p[2] < .2)) continue; const ar = (q[2][0] - q[0][0]) * (q[3][1] - q[1][1]) - (q[3][0] - q[1][0]) * (q[2][1] - q[0][1]); if (ar < 0) q.reverse(); q.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); } g.fill(); };
      // 板子正好侧着对镜头时，上下两面都压成一条线：先沿板身中线垫一道，板再侧也有个厚度，不会断成一截板尖
      { const n = b.l.length, mid = Array.from({length: n}, (_, i) => P3(ma(mix(b.l[i], b.r[i], .5), b.u, -.007 * J.S))); if (mid.every(p => p[2] > .2)) { const Lp = [], Rp = []; for (let i = 0; i < n; i++) { const a = mid[Math.max(0, i - 1)], c = mid[Math.min(n - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, e = Math.min(1, .4 + Math.min(i, n - 1 - i) * .3) * .013 * J.S * mid[i][3], x = -(c[1] - a[1]) / d * e, y = (c[0] - a[0]) / d * e; Lp.push([mid[i][0] + x, mid[i][1] + y]); Rp.push([mid[i][0] - x, mid[i][1] - y]); } fP([...Lp, ...Rp.reverse()], m[2]); } }
      strip(0, 99, vis ? lo : up, m[2]); strip(0, 99, vis ? up : lo, m[lt ? 1 : 2]);
      if (lod < 2 || w.gear === 'board') { const n = b.l.length, f = vis ? up : lo; strip(n - 9, n, f, m2[lt ? 1 : 2]); if (vis) { strip(2, 5, f, m2[lt ? 1 : 2]); if (near) ln([mix(b.l[7], b.r[7], .5), mix(b.l[n - 10], b.r[n - 10], .5)], m2[2], .006); } } }});
    pts['tip' + b.s] = W2(b.tip); pts['tail' + b.s] = W2(b.tail);
  }
  for (const s of ['L', 'R']) { const q = J.side[s]; pts['hand' + s] = W2(q.grip); pts['wrist' + s] = W2(q.wri); pts['foot' + s] = W2(q.ank); pts['knee' + s] = W2(q.knee); pts['elbow' + s] = W2(q.elb);
    if (q.pole) { const t = ma(q.grip, q.pole, -.1 * J.S), e = ma(q.grip, q.pole, 1.0 * J.S), bk = ma(q.grip, q.pole, .92 * J.S), m = tint(dk(P.cloth2)); pts['pole' + s] = W2(e);
      const go = () => { rodDraw(q.grip, e, .008, .005, m); rodDraw(t, ma(q.grip, q.pole, .07), .015, .014, tint(dk(P.cloth))); if (lod < 2) { const a1 = orth(J.R0.r, q.pole), a2 = cross(q.pole, a1); poly(Array.from({length: 12}, (_, i) => ma(ma(bk, a1, Math.cos(i / 12 * TAU) * .042), a2, Math.sin(i / 12 * TAU) * .042)), m[3]); } };
      const zm = Z(mix(q.grip, e, .5)); items.push({z: zm < zc && q.za < zc ? q.zr + 6e-6 : zm > zc ? Math.max(zm, q.zr + 1e-5) : q.zr + 6e-6, draw: go}); }
    if (q.hold) { const h = q.hold, e = ma(q.grip, h.dir, h.len), bk = ma(q.grip, h.dir, h.kind === 'brush' ? -.085 : -.1), wd = tint([0, cM(P.amber, P.paper, .25), cM(P.amber, P.bark, .45), P.bark]); pts.tool = W2(e);
      items.push({z: q.zr + 1e-6, draw() {
        if (h.kind === 'brush') { const nk = ma(q.grip, h.dir, h.len - .045), a = orth(J.R0.r, h.dir); rodDraw(bk, nk, .008, .008, wd); const col = tint([0, 0, h.tip || P.verm])[2]; poly([ma(nk, a, -.014), ma(nk, a, .014), ma(ma(nk, h.dir, .016), a, .019), ma(ma(nk, h.dir, .016), a, -.019)], wd[2]); poly([ma(ma(nk, h.dir, .014), a, -.019), ma(ma(nk, h.dir, .014), a, .019), ma(e, a, .021), ma(e, a, -.021)], cM(P.bark, P.paper, .5)); poly([ma(ma(nk, h.dir, .026), a, -.02), ma(ma(nk, h.dir, .026), a, .02), ma(ma(e, a, .017), h.dir, .004), ma(ma(e, a, -.02), h.dir, .001)], col); }
        else { const a = q.td, op = h.open === undefined ? .012 : h.open; for (const i of [-1, 1]) rodDraw(ma(bk, a, i * .012), ma(e, a, i * op), .0055, .003, wd); } }}); }
  }
  if (o.cup) {                                          // 两手拢着的杯子：中心在两个掌心中间，立着，画在近的那只手的手指后面
    const S = J.S, a = J.side.L, b = J.side.R, c = mix(a.grip, b.grip, .5), rr = Math.max(.03, Math.min(.042, len(sub(a.grip, b.grip)) / 2)) * S, u = J.R0.u, ring = (y, k) => Array.from({length: 24}, (_, i) => ma(ma(ma(c, u, y * S), J.R0.r, Math.cos(i / 24 * TAU) * rr * k), J.R0.f, Math.sin(i / 24 * TAU) * rr * k)), m = tint(dk(typeof o.cup === 'string' ? o.cup : P.cloth2, .5));
    pts.cup = W2(ma(c, u, .05 * S)); items.push({z: Math.min(a.zr, b.zr) + 1e-6, draw() { const lo = ring(-.045, .82), hi = ring(.05, 1), k = E.sun[0] > 0 ? 1 : -1, q = [...lo, ...hi].map(P3), x = q.map(v => v[0]), x0 = Math.min(...x), x1 = Math.max(...x); g.save(); poly(lo, m[2]); const L = P3(ma(c, u, .05 * S)), B0 = P3(ma(c, u, -.045 * S)), w1 = rr * L[3], w2 = rr * .82 * B0[3];
      fP([[L[0] - w1, L[1]], [L[0] + w1, L[1]], [B0[0] + w2, B0[1]], [B0[0] - w2, B0[1]]], m[1]); fP(k < 0 ? [[L[0] + w1 * .25, L[1]], [L[0] + w1, L[1]], [B0[0] + w2, B0[1]], [B0[0] + w2 * .25, B0[1]]] : [[L[0] - w1, L[1]], [L[0] - w1 * .25, L[1]], [B0[0] - w2 * .25, B0[1]], [B0[0] - w2, B0[1]]], m[2]); poly(hi, m[0]); poly(ring(.044, .84), tint([0, 0, cM(P.leaf, P.bark, .45)])[2]); g.restore(); }}); }
  items.sort((a, b) => b.z - a.z); for (const i of items) i.draw();
  Object.assign(pts, {head: W2(J.head), top: W2(J.h(0, w.hat === 'pom' ? .23 : .15, 0)), mouth: W2(J.h(0, -.075 - J.chin * .8, .1)), hip: W2(J.hip), chest: W2(J.chest), neck: W2(J.neck), scale: E.k0, px: E.px, lod, J}); if (mouthAt) [pts.mouth.x, pts.mouth.y] = mouthAt; return pts;
}
// 雪板和单板：一条前面翘起来的带子
function boards(J) {
  const S = J.S, w = J.who, out = [], strip = (s, c, F, a, b, wd, tl) => { const l = [], r = [], n = 22; for (let i = 0; i <= n; i++) { const e = i / n * 2 - 1, q = .5 + .5 * Math.sign(e) * (1 - (1 - Math.abs(e)) ** 1.35), z = lerp(-b, a, q), up = Math.max(0, (z - a + .24) / .24) ** 2 * .1 + Math.max(0, (-z - b + tl) / tl) ** 2 * (tl * .35), end = Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(q - .5) * 2 - .9) ** 2 * 100)), hw = wd * (.82 + .18 * Math.abs(q - .47) * 2) * (.25 + .75 * end); l.push(inB(c, F, -hw * S, up * S, z * S)); r.push(inB(c, F, hw * S, up * S, z * S)); }
    out.push({s, c, u: F.u, l, r, tip: mix(l[n], r[n], .5), tail: mix(l[0], r[0], .5)}); };
  if (w.gear === 'ski') for (const s of ['L', 'R']) { const q = J.side[s]; strip(s, inB(q.ank, q.foot, 0, -.105 * S, .02 * S), q.foot, .86, .74, .046, .1); }
  else { const a = J.side.L.ank, b = J.side.R.ank, f = norm(sub(a, b)), u = orth(add(J.side.L.foot.u, J.side.R.foot.u), f), F = {f, u, r: cross(u, f)}; strip('L', ma(mix(a, b, .5), u, -.105 * S), F, .78, .78, .135, .24); }
  return out;
}

// -------- 影子 --------
// personShadow({…和 drawPerson 一样…, height: (x, z) => 雪面高度})
//   返回 {polys, path, draw(颜色, 不透明度, 软)}。polys 是贴在雪面上的一块块多边形 {pts: [[x, y, z], …], d: 离人多远}，拿去自己烘焙也行；
//   path 是现在镜头下的整块形状（Path2D），draw 直接画：近处边实，远处边软。height 不写就是 at 那个高度的平地
function personShadow(o) {
  const J = solvePerson(o), sun = norm(o.sun || [-.5, .6, -.5]), hf = o.height || (() => J.at[1]), polys = [], sy = Math.max(.06, sun[1]);
  const drop = p => { let t = Math.max(0, (p[1] - hf(p[0], p[2])) / sy), x, y, z; for (let i = 0; i < 5; i++) { x = p[0] - sun[0] * t; z = p[2] - sun[2] * t; y = p[1] - sun[1] * t; t = Math.max(0, t + (y - hf(x, z)) / sy * .85); } x = p[0] - sun[0] * t; z = p[2] - sun[2] * t; return [x, hf(x, z) + .003, z, t]; };
  const e1 = norm(cross(sun, Math.abs(sun[1]) > .98 ? [1, 0, 0] : [0, 1, 0])), e2 = cross(sun, e1);
  const hull = P0 => { const q = P0.slice().sort((a, b) => a[0] - b[0] || a[2] - b[2]), cr = (a, b, c) => (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]), h = []; for (const p of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } const m = h.length + 1; for (let i = q.length - 2; i >= 0; i--) { while (h.length >= m && cr(h[h.length - 2], h[h.length - 1], q[i]) <= 0) h.pop(); h.push(q[i]); } h.pop(); if (h.length > 2) polys.push({pts: h.map(p => p.slice(0, 3)), d: h.reduce((s, p) => s + p[3], 0) / h.length}); };
  const N = o.lod === 2 ? 6 : 9;
  for (const L of build(J, o, false, 0)) { if (/lens|frame|strap|cuff|hair|nape|band|collar|tie/.test(L.name)) continue; for (const p of L.prims) { if (p.ghost) continue; const l = len(sub(p.b, p.a)), n = Math.max(1, Math.ceil(l / .16)), ring = t => { const c = mix(p.a, p.b, t), r = (p.ra + (p.rb - p.ra) * t) * 1.02; return Array.from({length: N}, (_, i) => drop(ma(ma(c, e1, Math.cos(i / N * TAU) * r), e2, Math.sin(i / N * TAU) * r))); }; if (l < .02) { hull(ring(0)); continue; } let a = ring(0); for (let i = 1; i <= n; i++) { const b = ring(i / n); hull(a.concat(b)); a = b; } } }
  if (J.who.gear && !o.noSkis) for (const b of boards(J)) for (let i = 0; i < b.l.length - 2; i += 2) hull([b.l[i], b.r[i], b.l[i + 2], b.r[i + 2]].map(drop));
  for (const s of ['L', 'R']) { const q = J.side[s]; if (q.pole) { const a = ma(q.grip, q.pole, -.1), n = 5; for (let i = 0; i < n; i++) hull([[i, -1], [i, 1], [i + 1, -1], [i + 1, 1]].map(([k, e]) => drop(ma(ma(a, q.pole, 1.1 * k / n), e1, .011 * e)))); } }
  const toPath = grow => { const path = new Path2D(); for (const {pts, d} of polys) { const c = pts.reduce((a, p) => add(a, p), [0, 0, 0]).map(v => v / pts.length), m = d * grow; if (pts.some(p => dot(sub(p, V3.eye), V3.f) < .2)) continue; pts.forEach((p, i) => { const e = sub(p, c), l = len(e) || 1, q = P3(ma(p, e, Math.max(-.8, m / l))); i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]); }); path.closePath(); } return path; };
  let path = null;
  return {polys, get path() { return path || (path = toPath(0)); }, draw(color = PAL.sh2, alpha = 1, soft = .02) { g.save(); g.fillStyle = color; if (!soft) { g.globalAlpha = alpha; g.fill(this.path); } else for (const [m, a] of [[1, .3], [.33, .4], [-.33, .55], [-1, 1]]) { g.globalAlpha = alpha * a; g.fill(toPath(soft * m)); } g.restore(); }};
}
return {POSES, MOODS, mixPose, seqPose, pose, fallPose, solvePerson, drawPerson, personShadow};
})();
