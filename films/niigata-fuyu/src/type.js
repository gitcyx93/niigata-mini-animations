// ======== 字：全片所有说明文字和片名，内容、样子、出收都在这里。只有「字幕」改 ========
// 一次只出一条，都从左边 86 起。每条只有该记住的那个词（hot）用金色、大一号、加粗，一条最多一处；其余（say）白色、小一号、字重 500。
// 地点名（place）用寒蝉高黑体、浅蓝，全片第一次出现时加「」，之后不加。字体和标法同「新潟市一日漫游」第二版。
const LEFT = 86, KIND = {say: [66, WHITE], note: [50, WHITE], hot: [132, '#ffd48a'], place: [78, '#a6d0fb']};
// 每一条：几行，每行 [y（字脚）, [文字, 角色, 字号]…]
const CARDS = [
  {from: .35, to: 2.75, lines: [[264, ['冬天来新潟', 'say']], [410, ['不滑雪', 'hot'], ['？', 'say']]]},
  {from: 2.9, to: 7, lines: [[258, ['「瓢湖」', 'place'], ['2026 年 11 月 20 日', 'note']], [452, ['7,658', 'hot', 210]], [562, ['只野生天鹅', 'say']]], count: 7658},
  {from: 9, to: 11.35, lines: [[258, ['常有人投诉', 'say']], [404, ['“天鹅怎么', 'say'], ['没几只', 'hot'], ['？”', 'say']]]},
  {from: 11.45, to: 14, lines: [[258, ['去田里找吃的了', 'say']], [404, ['清晨、傍晚', 'hot']], [500, ['才满湖', 'say']]]},
  {from: 16.1, to: 18.1, lines: [[320, ['找', 'say'], ['「白鸟大叔」', 'hot']], [422, ['就对了', 'say']]]},
  {from: 18.1, to: 21.4, lines: [[258, ['“想让动物信任你，', 'say']], [404, ['一次也', 'say'], ['不能骗', 'hot'], ['它”', 'say']], [500, ['初代白鸟大叔', 'note']]]},
  {from: 21.5, to: 23.6, lines: [[258, ['每天喂', 'say']], [424, ['9、11、15', 'hot', 168], ['点', 'say']], [518, ['鸟食 100 日元', 'note']]]},
  {from: 25.5, to: 28.4, lines: [[258, ['「月冈温泉」', 'place']], [352, ['日本人叫它', 'say']], [498, ['“', 'say'], ['让你更美', 'hot'], ['的温泉”', 'say']]]},
  {from: 28.45, to: 30.95, lines: [[258, ['1915 年', 'say']], [404, ['钻石油', 'hot'], ['时冒出来的', 'say']]]},
  {from: 32.9, to: 37.2, lines: [[320, ['月冈', 'say'], ['住一晚', 'hot']], [416, ['清晨看天鹅', 'say']], [516, ['新潟站坐直达巴士，1,500 日元', 'note']]]},
];
const GLYPHS = /*GLYPHS-START*/{'「': [900, 'M868 -762V-848H546V-205H639V-762Z'], '」': [900, 'M32 2V88H354V-555H261V2Z'], '冈': [900, 'M179 -708H722V-53C722 -35 716 -23 699 -23C681 -22 609 -22 567 -24L573 66C669 67 729 64 763 49C795 35 812 2 812 -53V-798H91V71H179ZM211 -119 275 -53C309 -85 343 -123 376 -164L383 -172C387 -178 391 -183 395 -188L402 -196L405 -201L411 -209C432 -236 452 -263 470 -290C480 -278 490 -265 500 -252L507 -243C547 -188 585 -132 610 -91L675 -159C646 -204 600 -268 551 -329L544 -337C537 -347 529 -357 521 -366C552 -418 585 -478 614 -539L618 -548C633 -578 646 -609 659 -638L577 -665C559 -618 537 -567 513 -519L509 -510C495 -481 480 -453 465 -427L435 -460L428 -468L407 -490L400 -498L336 -564L329 -571C314 -586 299 -600 285 -613L224 -561C235 -550 246 -539 258 -528L264 -521C280 -505 297 -488 313 -471L320 -463C322 -462 323 -461 324 -460L331 -452L349 -433L356 -425C376 -402 397 -379 416 -357C355 -269 278 -173 211 -119Z'], '月': [900, 'M252 -241H650V-92C650 -37 642 -28 623 -28C603 -27 527 -27 477 -30L484 58C586 58 650 64 688 48C722 34 739 -2 739 -58V-798H187V-487C187 -340 168 -121 37 3C55 17 90 52 102 71C182 -6 230 -136 252 -241ZM268 -330C273 -380 273 -435 273 -479H650V-330ZM273 -567V-709H650V-567Z'], '泉': [900, 'M451 57C481 45 491 14 491 -33V-233C562 -115 678 -6 817 41L851 -48C771 -70 682 -130 619 -193C652 -215 692 -245 731 -276L739 -283L747 -289C768 -307 789 -324 808 -340L736 -398C696 -355 625 -289 570 -248C538 -288 512 -338 491 -387V-400H755V-764H464C476 -784 491 -809 504 -833L403 -851C395 -827 383 -793 371 -764H151V-400H407V-33C407 -19 403 -12 389 -12C377 -12 323 -12 288 -14L293 71C367 71 421 69 451 57ZM46 -39 86 43C211 -17 327 -155 371 -316L317 -340L304 -338H73V-254H263C218 -163 128 -73 46 -39ZM235 -473V-550H667V-473ZM235 -618V-692H667V-618Z'], '温': [900, 'M259 -665 307 -738C269 -762 193 -806 143 -834L98 -769L159 -731L177 -719C209 -699 239 -679 259 -665ZM46 -507C97 -476 172 -427 209 -401L255 -477C233 -490 200 -511 165 -531L156 -536C132 -550 109 -563 89 -574ZM65 -5 138 52C157 14 179 -34 201 -83L205 -93C210 -102 214 -112 218 -122L222 -131C224 -135 225 -138 226 -141L230 -151C249 -194 267 -237 282 -274L218 -329L182 -244L177 -234C177 -232 176 -231 175 -229L171 -219L166 -209C130 -131 92 -53 65 -5ZM243 41H858V-40H802V-352H314V-40H243ZM342 -427H773V-805H342ZM389 -40V-274H456V-40ZM421 -503V-582H691V-503ZM421 -654V-728H691V-654ZM523 -40V-274H589V-40ZM655 -40V-274H723V-40Z'], '湖': [900, 'M219 -670 270 -742C238 -765 172 -808 128 -836L81 -771C125 -741 188 -695 219 -670ZM46 -513C91 -485 157 -441 188 -417L236 -490C202 -514 136 -554 91 -579ZM61 11 137 60C150 24 165 -19 180 -63L183 -73L204 -133L207 -143C222 -186 237 -228 249 -265L180 -314L145 -217L141 -206C112 -125 81 -40 61 11ZM237 -569H361V-403H266V-49H518L517 -47C505 -20 490 5 473 26C489 36 523 61 536 75C602 -7 632 -153 643 -265H755V-36C755 -23 751 -16 740 -15H735H665L670 60C734 61 776 60 798 46C821 32 831 3 831 -31V-812H575V-420C575 -319 568 -179 525 -68V-403H437V-569H548V-652H437V-818H361V-652H237ZM339 -131V-322H452V-131ZM650 -347V-396V-411V-415V-502H755V-347ZM650 -583V-729H755V-583Z'], '瓢': [900, 'M553 -587V-711C558 -712 565 -713 571 -715L581 -716C589 -717 596 -719 604 -720V-554C603 -403 601 -172 529 -37C540 -24 564 20 573 38C584 28 605 12 699 -23C703 2 709 33 709 52L766 30C757 -43 732 -174 709 -258L656 -236C661 -217 667 -194 672 -170L676 -150C680 -133 683 -116 686 -101L615 -75C664 -228 668 -442 668 -570V-732L718 -744C718 -734 719 -725 719 -716V-704C720 -698 720 -693 720 -687V-676C722 -630 724 -584 727 -539V-527C728 -523 728 -520 728 -516L729 -505V-493L730 -482C730 -476 731 -471 731 -465L732 -454V-443L733 -432V-426L735 -404C736 -395 736 -386 737 -377L738 -366V-360L739 -349C741 -321 744 -293 747 -265L748 -255C760 -132 777 -26 801 48L873 8C841 -79 819 -206 804 -348L803 -358C802 -372 800 -387 799 -401L798 -412C796 -432 795 -452 793 -472L792 -488C790 -509 789 -529 788 -549L787 -560C787 -564 787 -568 786 -571V-582L785 -593C785 -603 784 -612 784 -621L783 -632V-643L782 -654C782 -659 782 -665 781 -670V-681L780 -692V-714L779 -725V-735C778 -744 778 -753 778 -762C801 -769 825 -776 845 -785L794 -847C726 -816 591 -787 486 -771V-583C486 -503 484 -393 474 -281L473 -270C473 -269 473 -267 472 -265L471 -254C461 -157 445 -62 418 12C432 21 463 51 474 68C515 -42 535 -203 545 -348L546 -359C551 -446 553 -526 553 -587ZM44 -14 102 27C131 -17 166 -101 185 -165L119 -182C104 -116 74 -54 44 -14ZM56 -735H174V-680H70V-448H441V-680H331V-735H455V-805H56ZM61 -207H225V-13C225 -5 224 1 215 1C207 2 177 2 159 1L163 70C214 70 249 69 270 57C291 46 297 22 297 -12V-207H441V-280H61ZM102 -335H411V-407H102ZM130 -511V-618H174V-511ZM230 -511V-618H275V-511ZM230 -680V-735H275V-680ZM318 -159C338 -117 362 -50 369 -13L431 -42C422 -77 397 -143 376 -183ZM331 -511V-618H378V-511Z']}/*GLYPHS-END*/;      // 寒蝉高黑体的轮廓，由 tools/type-glyphs.py 生成
// 镜头抬起时整幅画往下挪多少，和 main.js 的 join 同一条式子：字跟着天一起走
const ride = t => { for (let i = 0; i < LINK.length; i++) { const k = (t - CUT[i + 1] + HALF) / (2 * HALF); if (LINK[i] === 'sky' && k > 0 && k < 1) return (k < .5 ? ease(k * 2) : 1 - ease(k * 2 - 1)) * (H + 800); } return 0; };

// ---- 片名 ----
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

// ---- 画字：main.js 每帧在画面和雪之后调用 drawText(t)，开头调用 prepTitle(t) ----
// 一行拆成一个个字来排：标点有半边是空的，相邻时挤紧；行首的「和“整个挪到左边线外面
const isNum = c => /[0-9,.]/.test(c), OPEN = /[「“]/, SOLID = {};
function put(ch, kind, size, x, y, color, draw) {      // 画一个字，返回它占多宽
  const path = kind === 'place', k = size / 1000;
  if (path) { const q = GLYPHS[ch]; if (draw) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = color; g.fill(SOLID[ch] = SOLID[ch] || new Path2D(q[1])); g.restore(); } return q[0] * k + 2; }
  g.font = `${kind === 'hot' ? 700 : 500} ${size}px ${isNum(ch) ? FONTS.latin : '"Source Han Sans SC"'}`; g.textAlign = 'left'; g.fillStyle = color;
  const m = g.measureText(ch), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight; let w = m.width, dx = 0;
  if (OPEN.test(ch)) { w = r + l + size * .08; dx = l; } else if (/[」”？，、]/.test(ch)) { w = r + l + size * (ch === '、' || ch === '，' ? .26 : .1); dx = l + size * .04; }      // 标点只留笔画和一点空
  if (draw) g.fillText(ch, x + dx, y); return w + (isNum(ch) || ch === ' ' ? 0 : 2);
}
function row(list, y, count) {
  const first = list[0], z = first[2] || KIND[first[1]][0]; let x = LEFT, prev = '';
  if (OPEN.test(first[0][0])) x -= first[1] === 'place' ? z * .546 * 1 + z * .354 + 2 : put(first[0][0], first[1], z, 0, 0, '#000', false);
  list.forEach(([str, kind, size = KIND[kind][0]], i) => {
    if (i) x += prev === '」' ? (kind === 'note' ? 0 : -8) : OPEN.test(prev) || /[？」”]/.test(str[0]) ? 0 : 10; const s = count !== undefined && kind === 'hot' ? count : str; let on = false;
    [...str].forEach((c, j) => { const ch = s[j]; if (/[1-9]/.test(ch)) on = true; const show = s === str || on; if (show) put(ch, kind, size, x, y, KIND[kind][1], true); x += put(c, kind, size, 0, 0, '#000', false); prev = c; });
  });
}
function drawText(t) {
  const c = CARDS.find(c => t > c.from && t < c.to); if (!c) return;
  g.save(); g.translate(0, ride(t)); g.globalAlpha = Math.min(clamp((t - c.from) / .35), clamp((c.to - t) / .25)); resetSpacing();
  const n = c.count && Math.round(c.count * easeOut((t - c.from) / 1.7)).toString().padStart(4, '0');      // 数跟着起飞往上数，每一位占定位置，不抖
  c.lines.forEach(([y, ...list]) => row(list, y, n ? n[0] + ',' + n.slice(1) : undefined)); g.restore();
}
