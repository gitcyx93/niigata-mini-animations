// ======== 字、车票、章。只有「字」这一位改。文字内容在 trip.js，时刻在 plan.js ========
// 对外只有 drawType(t)，其余都收在函数里。字一律不加投影、发光、描边，字后不垫暗带；只有纸做的车票有影子
// 片名的样子：font 用 GLYPHS 里哪一套，day、night 是早上和夜里的颜色（上、下）
const TITLE_STYLE = {font: 'gao', day: ['#fff0d2', '#ffdcae'], night: ['#dfeafc', '#a9c6ee']};
const GLYPHS = {};      // 寒蝉高黑体的字形轮廓，只有用到的这几个字，用 tools/glyphs.py 生成；换了片名或地名要重新生成
GLYPHS.gao = {
  big: {'一': [900, 'M855 -457H51V-357H855Z'], '古': [900, 'M756 -391H497V-587H847V-677H497V-845H407V-677H58V-587H407V-391H149V33H756ZM237 -55V-303H664V-55Z'], '日': [900, 'M749 -785H160V8H749ZM247 -87V-363H658V-87ZM247 -454V-692H658V-454Z'], '游': [900, 'M706 57C733 44 740 13 740 -29V-230H858V-313H740V-350C779 -393 825 -461 856 -514L804 -553L790 -548H599C611 -574 625 -606 636 -638H857V-725H663C672 -758 678 -794 684 -829L602 -845C591 -769 574 -688 549 -627V-698H441V-845H358V-698H238V-612H312V-602C311 -574 311 -546 310 -517L309 -507C309 -498 308 -489 308 -480L307 -469C305 -426 302 -382 297 -340L296 -329C280 -193 249 -67 185 10L248 65C331 -38 368 -231 381 -403H452C446 -161 437 -45 424 -25C418 -14 412 -10 400 -10C388 -10 358 -11 339 -13V68C385 71 419 71 438 67C460 63 479 53 493 30C516 -2 523 -146 531 -448C532 -459 532 -487 532 -487H385C387 -514 388 -543 389 -572V-582C390 -587 390 -592 390 -597V-607V-612H542C532 -591 518 -570 506 -553C524 -542 561 -520 575 -507L582 -518V-468H737C722 -446 706 -422 690 -404H662V-313H544V-230H662V-30C662 -18 659 -11 647 -11H642C627 -11 591 -12 566 -13L569 72C633 72 680 71 706 57ZM44 -512C89 -485 156 -440 188 -417L237 -492C203 -515 136 -555 91 -580ZM57 10 133 57C150 14 169 -43 186 -100L189 -110C191 -114 192 -117 193 -120L196 -131C211 -180 224 -229 236 -270L166 -317C155 -278 142 -234 128 -190L124 -180C124 -178 123 -176 122 -175L119 -164C97 -96 74 -32 57 10ZM79 -771C122 -741 184 -696 215 -670L265 -741C233 -766 169 -809 126 -836Z'], '町': [900, 'M456 -800H77V-103H456ZM150 -186V-432H231V-186ZM150 -512V-721H231V-512ZM300 -186V-432H381V-186ZM300 -512V-721H381V-512ZM469 -647H656V-47C656 -31 652 -20 636 -20H604H594C568 -20 535 -20 510 -21L516 71C605 71 665 68 698 54C730 39 743 5 743 -46V-647H862V-737H469Z'], '花': [900, 'M640 -670H837V-758H640V-845H554V-758H353V-845H268V-758H65V-670H268V-592H353V-670H554V-588H640ZM58 -282 121 -212C148 -237 176 -267 199 -297V71H286V-412C312 -456 340 -506 359 -550L276 -577C229 -468 138 -345 58 -282ZM329 -239C341 -222 358 -190 363 -168C396 -183 434 -202 465 -218V-88C465 13 496 54 629 54H695C819 54 849 -6 860 -164L777 -177C773 -72 766 -34 694 -34H635C559 -34 552 -50 552 -88V-262C645 -311 743 -374 813 -429L754 -504C702 -456 625 -404 552 -358V-569H465V-310C450 -301 433 -293 417 -284L408 -279C381 -265 354 -251 329 -239Z'], '街': [900, 'M269 -815 191 -846C161 -784 94 -704 35 -656L87 -591C149 -644 226 -737 269 -815ZM21 -368 82 -297C97 -312 122 -342 141 -368V71H220V-483C245 -526 271 -577 290 -622L215 -650C174 -549 96 -439 21 -368ZM252 -87 261 -1C306 -7 362 -15 422 -24L433 -25C434 -26 436 -26 438 -26L448 -28C453 -28 459 -29 464 -30L480 -32C485 -33 490 -34 495 -34L511 -37H516L527 -39C556 -43 586 -48 613 -52V-133C592 -130 569 -127 546 -123L536 -122C514 -119 493 -116 475 -114V-248H596V-327H475V-439H396V-327H276V-248H396V-105C343 -99 291 -91 252 -87ZM271 -460H602V-541H476V-655H587V-733H476V-846H398V-733H287V-655H398V-541H271ZM596 -22 600 71C668 71 718 68 744 53C771 40 780 6 780 -39V-451H855V-533H613V-451H696V-40C696 -28 694 -21 682 -21C670 -19 627 -21 596 -22ZM619 -710H843V-792H619Z']},
  small: {'一': [900, 'M855 -457H51V-357H855Z'], '古': [900, 'M756 -391H497V-587H847V-677H497V-845H407V-677H58V-587H407V-391H149V33H756ZM237 -55V-303H664V-55Z'], '日': [900, 'M749 -785H160V8H749ZM247 -87V-363H658V-87ZM247 -454V-692H658V-454Z'], '游': [900, 'M706 57C733 44 740 13 740 -29V-230H858V-313H740V-350C779 -393 825 -461 856 -514L804 -553L790 -548H599C611 -574 625 -606 636 -638H857V-725H663C672 -758 678 -794 684 -829L602 -845C591 -769 574 -688 549 -627V-698H441V-845H358V-698H238V-612H312V-602C311 -574 311 -546 310 -517L309 -507C309 -498 308 -489 308 -480L307 -469C305 -426 302 -382 297 -340L296 -329C280 -193 249 -67 185 10L248 65C331 -38 368 -231 381 -403H452C446 -161 437 -45 424 -25C418 -14 412 -10 400 -10C388 -10 358 -11 339 -13V68C385 71 419 71 438 67C460 63 479 53 493 30C516 -2 523 -146 531 -448C532 -459 532 -487 532 -487H385C387 -514 388 -543 389 -572V-582C390 -587 390 -592 390 -597V-607V-612H542C532 -591 518 -570 506 -553C524 -542 561 -520 575 -507L582 -518V-468H737C722 -446 706 -422 690 -404H662V-313H544V-230H662V-30C662 -18 659 -11 647 -11H642C627 -11 591 -12 566 -13L569 72C633 72 680 71 706 57ZM44 -512C89 -485 156 -440 188 -417L237 -492C203 -515 136 -555 91 -580ZM57 10 133 57C150 14 169 -43 186 -100L189 -110C191 -114 192 -117 193 -120L196 -131C211 -180 224 -229 236 -270L166 -317C155 -278 142 -234 128 -190L124 -180C124 -178 123 -176 122 -175L119 -164C97 -96 74 -32 57 10ZM79 -771C122 -741 184 -696 215 -670L265 -741C233 -766 169 -809 126 -836Z'], '町': [900, 'M456 -800H77V-103H456ZM150 -186V-432H231V-186ZM150 -512V-721H231V-512ZM300 -186V-432H381V-186ZM300 -512V-721H381V-512ZM469 -647H656V-47C656 -31 652 -20 636 -20H604H594C568 -20 535 -20 510 -21L516 71C605 71 665 68 698 54C730 39 743 5 743 -46V-647H862V-737H469Z'], '花': [900, 'M640 -670H837V-758H640V-845H554V-758H353V-845H268V-758H65V-670H268V-592H353V-670H554V-588H640ZM58 -282 121 -212C148 -237 176 -267 199 -297V71H286V-412C312 -456 340 -506 359 -550L276 -577C229 -468 138 -345 58 -282ZM329 -239C341 -222 358 -190 363 -168C396 -183 434 -202 465 -218V-88C465 13 496 54 629 54H695C819 54 849 -6 860 -164L777 -177C773 -72 766 -34 694 -34H635C559 -34 552 -50 552 -88V-262C645 -311 743 -374 813 -429L754 -504C702 -456 625 -404 552 -358V-569H465V-310C450 -301 433 -293 417 -284L408 -279C381 -265 354 -251 329 -239Z'], '街': [900, 'M269 -815 191 -846C161 -784 94 -704 35 -656L87 -591C149 -644 226 -737 269 -815ZM21 -368 82 -297C97 -312 122 -342 141 -368V71H220V-483C245 -526 271 -577 290 -622L215 -650C174 -549 96 -439 21 -368ZM252 -87 261 -1C306 -7 362 -15 422 -24L433 -25C434 -26 436 -26 438 -26L448 -28C453 -28 459 -29 464 -30L480 -32C485 -33 490 -34 495 -34L511 -37H516L527 -39C556 -43 586 -48 613 -52V-133C592 -130 569 -127 546 -123L536 -122C514 -119 493 -116 475 -114V-248H596V-327H475V-439H396V-327H276V-248H396V-105C343 -99 291 -91 252 -87ZM271 -460H602V-541H476V-655H587V-733H476V-846H398V-733H287V-655H398V-541H271ZM596 -22 600 71C668 71 718 68 744 53C771 40 780 6 780 -39V-451H855V-533H613V-451H696V-40C696 -28 694 -21 682 -21C670 -19 627 -21 596 -22ZM619 -710H843V-792H619Z']},
  name: {'「': [900, 'M868 -762V-848H546V-205H639V-762Z'], '」': [900, 'M32 2V88H354V-555H261V2Z'], '万': [900, 'M357 -418H669C658 -190 642 -59 618 -36C608 -26 597 -22 578 -24H572C545 -24 483 -24 441 -29L443 60C513 64 578 65 610 62C646 58 673 46 695 19C728 -21 745 -170 760 -465V-507H368C373 -566 375 -630 377 -687H836V-777H68V-687H292C292 -662 291 -637 290 -611L289 -601C288 -576 286 -551 284 -526L283 -516C265 -318 214 -108 43 -6L97 75C262 -31 333 -238 357 -418Z'], '今': [900, 'M455 -717C547 -605 688 -487 801 -422L854 -512C745 -565 589 -681 505 -782C511 -792 519 -802 524 -811L441 -853C358 -710 191 -574 49 -503L102 -414C176 -456 251 -511 319 -572L326 -578C374 -622 418 -669 455 -717ZM152 -277H621C595 -237 561 -187 527 -136L521 -127C516 -120 511 -113 506 -105L500 -97L497 -92L491 -84C462 -42 434 -2 408 31L496 77C531 29 570 -29 611 -89L620 -103C622 -106 624 -109 625 -112L637 -130L646 -143L652 -152C699 -223 742 -291 775 -342L708 -376L694 -371H152ZM351 -536C373 -515 400 -490 427 -464L435 -456C468 -424 499 -393 519 -373L580 -439C559 -459 526 -488 492 -518L480 -529C454 -552 428 -574 407 -592Z'], '代': [900, 'M269 -621C301 -679 334 -746 358 -808L277 -837C223 -693 123 -537 21 -442L85 -365C113 -392 151 -441 182 -487V68H269ZM301 -518 314 -431 509 -459C541 -170 616 55 757 68C802 71 847 6 868 -180L794 -198C787 -109 774 -41 752 -42C672 -53 618 -241 591 -472L852 -509L841 -595L581 -559C578 -597 576 -639 574 -683V-693C573 -705 573 -716 573 -728L572 -739V-759C571 -783 570 -808 570 -832H482C482 -826 482 -821 483 -816V-806C483 -799 484 -792 484 -785V-775C484 -774 484 -772 485 -770V-755L486 -739C489 -671 493 -605 498 -546ZM635 -788C679 -738 739 -667 768 -628L836 -677C804 -716 743 -784 698 -832Z'], '割': [900, 'M510 -363H325V-421H478V-485H325V-540H448V-600H521V-760H327V-842H246V-760H58V-600H115V-540H249V-485H90V-421H249V-363H58V-292H510ZM109 33H472V-243H109ZM133 -607V-687H442V-607H325V-664H249V-607ZM185 -39V-173H393V-39ZM562 -199H643V-744H562ZM613 -28 618 68C695 68 754 64 782 49C811 35 824 1 824 -52V-829H740V-52C740 -36 736 -27 723 -27C719 -26 714 -26 707 -26H698C686 -26 673 -27 659 -27H647C636 -27 624 -28 613 -28Z'], '司': [900, 'M753 47C784 33 797 -5 797 -61V-787H88V-699H709V-61C709 -44 705 -37 689 -33C673 -32 609 -32 568 -35L573 65C659 66 720 63 753 47ZM95 -532H619V-613H95ZM146 -95H564V-440H146ZM228 -175V-360H482V-175Z'], '桥': [900, 'M252 -436C271 -395 292 -343 302 -315L353 -380C339 -406 274 -517 252 -547V-579H350V-663H252V-845H175V-663H55V-579H170C146 -457 90 -298 26 -204L92 -146C115 -184 151 -284 175 -378V71H252ZM334 8 386 77C510 -10 546 -168 546 -270V-352H471C508 -396 542 -457 566 -516H648C671 -462 709 -397 744 -350H664V65H750V-346C769 -322 790 -297 810 -284C821 -298 849 -334 865 -348C817 -383 762 -452 728 -516H851V-598H597C604 -624 610 -652 616 -682L618 -692L621 -707L622 -717C623 -718 623 -720 623 -722C638 -724 654 -726 669 -729L680 -730L690 -732C735 -740 779 -749 814 -759L763 -835C699 -815 595 -798 494 -787L483 -786L385 -777C393 -758 405 -723 407 -703C430 -704 457 -706 483 -708L503 -710L542 -713C535 -673 525 -633 514 -598H363V-516H478C445 -449 395 -388 336 -349L387 -276C414 -296 442 -322 464 -347V-272C464 -191 440 -64 334 8Z'], '烹': [900, 'M830 -778H491V-846H407V-778H77V-709H830ZM54 36 133 71C151 44 173 5 194 -34L200 -43L240 -120L158 -142C128 -85 83 -6 54 36ZM109 -385H587C552 -369 507 -351 468 -339H412V-246C412 -235 409 -230 393 -228C388 -227 379 -227 366 -227H357C329 -227 293 -228 265 -229L271 -154C357 -154 416 -154 450 -165C483 -176 497 -200 497 -244V-282C587 -309 697 -358 772 -405L719 -456L700 -451H109ZM196 -494H714V-668H196ZM275 -551V-611H630V-551ZM306 -112C315 -60 322 21 322 62L409 51C408 10 398 -69 388 -121ZM483 -116C503 -64 522 20 529 61L612 43C606 2 584 -79 563 -130ZM661 -118C698 -64 747 27 767 73L851 41C830 -6 779 -94 741 -145Z'], '螢': [900, 'M166 -439H736V-341H821V-516H781L827 -570C804 -588 767 -614 730 -638L721 -644C698 -659 676 -674 657 -686C671 -729 679 -784 682 -846H604C597 -707 567 -630 434 -592L462 -519C542 -544 591 -579 621 -620C669 -587 730 -544 764 -516H97C171 -539 224 -574 254 -618C293 -589 341 -552 365 -531L419 -587C388 -613 330 -656 287 -684C300 -727 307 -783 309 -845H233C227 -696 199 -620 53 -581C67 -567 87 -536 93 -516H84V-341H166ZM64 -686 117 -652C155 -682 177 -735 196 -783L139 -806C127 -762 100 -713 64 -686ZM93 -35 100 49C191 46 317 42 452 37L463 36H484L495 35H506L528 34L566 33H572L583 32H599C612 31 624 31 637 30H648C653 29 659 29 664 29H675C682 28 689 28 696 28L707 27H723C726 27 730 27 733 26C748 44 762 65 772 79L846 37C813 -5 745 -84 689 -134H728V-361H489V-434H409V-361H181V-134H409V-39H376H365L355 -38H323H312H307H296ZM260 -201V-294H409V-201ZM314 -690 365 -668C388 -693 420 -735 446 -773L376 -799C362 -769 334 -720 314 -690ZM430 -687 484 -652C509 -688 536 -740 558 -784L500 -806C482 -768 454 -720 430 -687ZM489 -40V-134H661L606 -104C624 -89 646 -66 666 -48C651 -48 637 -47 622 -47L612 -46H602C595 -45 589 -45 582 -45L567 -44C541 -43 514 -41 489 -40ZM489 -201V-294H644V-201ZM694 -690 747 -665C771 -692 807 -735 834 -773L761 -801C747 -770 715 -720 694 -690Z'], '造': [900, 'M845 -548H608V-653H808V-731H608V-846H526V-731H438C448 -757 458 -788 465 -815L385 -834C365 -751 323 -659 279 -607L344 -558C366 -585 386 -619 403 -653H526V-548H281V-470H845ZM52 -15 105 67C143 16 189 -43 217 -43C232 -43 259 -13 290 7C343 40 421 53 521 53C609 53 768 47 854 41L852 -50C809 -43 740 -37 670 -33L659 -32C610 -29 561 -28 523 -28C433 -28 354 -37 302 -70C277 -87 258 -107 244 -115V-474H54V-389H164V-107C130 -89 86 -51 52 -15ZM68 -761C110 -713 170 -643 199 -605L265 -660C234 -698 174 -765 130 -811ZM348 -113H780V-396H348ZM426 -187V-321H698V-187Z'], '酒': [900, 'M214 -663 265 -738C233 -762 163 -805 120 -830L72 -764C116 -735 185 -689 214 -663ZM42 -506C87 -478 158 -431 190 -409L239 -486L165 -530L151 -538C129 -552 107 -564 90 -575ZM58 2 133 55C153 7 178 -55 203 -118L209 -133C210 -137 212 -140 213 -143L221 -163C236 -203 251 -241 264 -274L197 -327L155 -226L151 -216C148 -208 144 -200 141 -191L136 -181C107 -111 78 -43 58 2ZM268 -711H440V-599H295V35H822V-599H661V-711H849V-794H268ZM373 -46V-160H740V-46ZM373 -238V-319C385 -307 398 -291 405 -281C493 -334 520 -423 520 -489V-519H583V-415C583 -344 602 -322 660 -322H740V-238ZM373 -344V-519H453V-490C453 -444 438 -384 373 -344ZM516 -599V-711H585V-599ZM650 -416V-519H740V-398C738 -397 735 -396 710 -396H684C651 -396 650 -398 650 -416Z']},
};
const drawType = (() => {
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const on = (c, fn) => { const keep = g; g = c.getContext('2d'); g.save(); try { fn(g); } finally { g.restore(); g = keep; } return c; };
  const sm = (t, a, b) => smoother((t - a) / (b - a));
  // 片名和地名用轮廓路径写（GLYPHS，由 tools/glyphs.py 生成），返回写了多宽
  const paths = {};
  function glyphs(s, x, y, size, set, gap = 0) {
    const G = GLYPHS[TITLE_STYLE.font][set], k = size / 1000; let w = 0;
    for (const c of s) { if (c === ' ') { w += size * .3; continue; } const key = TITLE_STYLE.font + set + c, p = paths[key] = paths[key] || new Path2D(G[c][1]); g.save(); g.translate(x + w, y); g.scale(k, k); g.fill(p); g.restore(); w += G[c][0] * k + gap; }
    return w - gap;
  }

  // ---- 到站说明：地名最大，卖点第二（只有该记住的词是金色、大一号） ----
  const GOLD = '#ffd48a', SHOP = {pic: '#a6d0fb', card: '#1d5c9c'};      // 店名、酒藏名、酒店名（带「」的）单独一个颜色：画面上浅蓝，票上深蓝。金色只给卖点
  function say(t, i) {
    const q = SAY[i], a = CUT[i] + q.at[0], b = CUT[i] + q.at[1]; if (t <= a || t >= b) return;
    const out = 1 - sm(t, b - .5, b), k = d => sm(t, a + d, a + d + .5) * out;
    let y = 150, big = 72, mid = 56;                                   // 没写地名的站，卖点自己当大字
    if (q.name) {
      const open = q.name[0] === '「' ? 40 : 0;                          // 开头的「左边是空的，往左挪，让字对齐
      g.globalAlpha = k(0); g.fillStyle = open ? SHOP.pic : TYPE.text; const w = glyphs(q.name, 78 - open, 148, 78, 'name', 2) - open - (open ? 36 : 0); if (PLACES[i]) text(PLACES[i], 78 + w + 22, 148, 40, TYPE.text, 500, 'left', 2);
      y = 230; big = 60; mid = 46;
    }
    g.globalAlpha = k(q.name ? .2 : 0); let x = 80; q.sell.forEach(([s, hot]) => { x += text(s, x, y, hot ? big : mid, hot ? GOLD : TYPE.text, hot ? 700 : 500, 'left', 2, 'cjk') + 12; });
    g.globalAlpha = 1;
  }

  // ---- 片名 ----
  // 字是一块毛玻璃：取字后面的画面，缩小再放大弄糊，染上颜色，用字形裁出来。夜里进站时慢慢起雾显出来，一直留到片尾；
  // 天亮时颜色跟着天色从夜里的换成早上的，和片头第一帧是同一个样子，循环接得上；早上车开走时散掉
  const BOX = {x: 40, y: 60, w: 1030, h: 480}, IN = 1.2, OUT = 1.4;
  const layers = {}; let s1, s2, work;
  const layer = part => { const key = [part, TITLE_STYLE.font].join(); return layers[key] = layers[key] || on(canvas(BOX.w, BOX.h), x => {
    x.translate(-BOX.x, -BOX.y); x.fillStyle = '#fff'; const [m, n] = TITLE_TEXT;
    if (part === 'big') { glyphs(m, 76, 316, 172, 'big', 6); glyphs(n, 82, 416, 80, 'small', 14); }
    else { text(TITLE_CITY, 84, 138, 42, '#fff', 500, 'left', 12); let q = 84; const y = 486; SUBTITLE.forEach((s, k) => { if (k) q += text('·', q + 12, y, 38, '#fff', 500) + 24; q += text(s, q, y, 38, '#fff', 500, 'left', 4) + 2; }); }
  }); };
  function title(t) {
    const n = TITLE.findIndex(([a, b]) => t >= a && t <= b); if (n < 0) return;
    const [a, b] = TITLE[n], k = n ? sm(t, a, a + IN) : 1 - sm(t, b - OUT, b); if (k <= .002) return;
    if (!work) { s1 = canvas(258, 120); s2 = canvas(86, 40); work = canvas(BOX.w, BOX.h); }
    const p = s1.getContext('2d'), q = s2.getContext('2d'), x = work.getContext('2d'), {day, night} = TITLE_STYLE, d = n ? sm(t, b - 1.1, b - .1) : 1, c = [0, 1].map(i => fMix(night[i], day[i], d));
    for (const v of [p, q, x]) { v.globalAlpha = 1; v.globalCompositeOperation = 'source-over'; v.imageSmoothingQuality = 'high'; }
    p.drawImage(g.canvas, BOX.x, BOX.y, BOX.w, BOX.h, 0, 0, 258, 120); q.drawImage(s1, 0, 0, 86, 40); p.drawImage(s2, 0, 0, 258, 120);
    x.clearRect(0, 0, BOX.w, BOX.h); x.drawImage(s1, 0, 0, BOX.w, BOX.h);
    const f = x.createLinearGradient(0, 60, 0, 380); f.addColorStop(0, c[0]); f.addColorStop(1, c[1]); x.globalAlpha = .94; x.fillStyle = f; x.fillRect(0, 0, BOX.w, BOX.h); x.globalAlpha = 1;
    x.globalCompositeOperation = 'destination-in'; x.drawImage(layer('big'), 0, 0); g.globalAlpha = k; g.drawImage(work, BOX.x, BOX.y);
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, BOX.w, BOX.h); x.drawImage(layer('small'), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c[0]; x.fillRect(0, 0, BOX.w, BOX.h);
    g.drawImage(work, BOX.x, BOX.y); g.globalAlpha = 1;
  }

  // ---- 印章：每一站一个符号（STAMPS 在 trip.js 里），样子同旧片：双圈、符号，再抠掉一些点，像印泥没印满 ----
  const stamps = {};
  function stampImg(kind) {
    if (stamps[kind]) return stamps[kind];
    const c = canvas(320, 320), x = c.getContext('2d'), R = 70, ink = '#c0392b';
    x.scale(2, 2); x.translate(80, 80); x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = x.lineJoin = 'round';
    x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R - 9, 0, TAU); x.stroke();
    x.scale(1.2, 1.2); x.lineWidth = 5; const P = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) x.lineTo(p[k], p[k + 1]); x.stroke(); };
    // 热气：一条竖的波纹，从 y0 往上 34
    const steam = (dx, y0, s) => { x.beginPath(); x.moveTo(dx, y0); x.quadraticCurveTo(dx - 7 * s, y0 - 9 * s, dx, y0 - 17 * s); x.quadraticCurveTo(dx + 7 * s, y0 - 25 * s, dx, y0 - 32 * s); x.stroke(); };
    if (kind === 'bus') { x.beginPath(); x.roundRect(-34, -24, 68, 42, 9); x.stroke(); P(-34, -6, 34, -6); P(-12, -24, -12, -6); P(10, -24, 10, -6); x.beginPath(); x.arc(-18, 22, 7, 0, TAU); x.arc(18, 22, 7, 0, TAU); x.fill(); }
    if (kind === 'meal') { x.translate(0, 5); P(-36, 0, 36, 0); x.beginPath(); x.arc(0, 0, 30, 0, Math.PI); x.stroke(); P(-12, 30, 12, 30); x.beginPath(); x.arc(-4, 0, 17, Math.PI, TAU); x.stroke(); P(6, -8, 30, -35); P(15, -5, 37, -28); x.lineWidth = 3.5; steam(-14, -23, .75); steam(-2, -23, .75); }
    if (kind === 'tea') { x.translate(0, 4); x.beginPath(); x.moveTo(-36, -4); x.lineTo(36, -4); x.quadraticCurveTo(34, 28, 16, 30); x.lineTo(-16, 30); x.quadraticCurveTo(-34, 28, -36, -4); x.stroke(); P(-14, 30, -14, 36, 14, 36, 14, 30); x.lineWidth = 3.5; steam(-14, -13, .9); steam(0, -13, .9); steam(14, -13, .9); }
    if (kind === 'sake') { x.beginPath(); x.moveTo(-14, -42); x.lineTo(-4, -42); x.lineTo(-4, -30); x.quadraticCurveTo(14, -12, 12, 14); x.quadraticCurveTo(10, 36, -9, 36); x.quadraticCurveTo(-28, 36, -30, 14); x.quadraticCurveTo(-32, -12, -14, -30); x.closePath(); x.stroke();
      P(-30, 0, 11, 0); x.beginPath(); x.moveTo(20, 14); x.lineTo(40, 14); x.lineTo(36, 36); x.lineTo(24, 36); x.closePath(); x.stroke(); }
    if (kind === 'shop') { x.translate(0, -4); x.beginPath(); x.moveTo(-30, -14); x.lineTo(30, -14); x.lineTo(34, 38); x.lineTo(-34, 38); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, -14, 15, Math.PI, TAU); x.stroke(); x.lineWidth = 3.5; P(-16, 14, 16, 14); }
    x.setTransform(2, 0, 0, 2, 0, 0); x.globalCompositeOperation = 'destination-out';
    for (let n = 0; n < 260; n++) { x.globalAlpha = .4 + rnd(n, 72) * .6; x.beginPath(); x.arc(rnd(n, 73) * 160, rnd(n, 74) * 160, .6 + rnd(n, 71) * 2.4, 0, TAU); x.fill(); }
    return stamps[kind] = c;
  }

  // ---- 车票：左边票根写钟点，右边写地方和做什么，右端盖这一站的章 ----
  const INK = {name: '#1b2030', line: '#454b5a', stub: '#5a5f6c', rule: 'rgba(27,32,48,.22)', price: '#b23a26'};
  const K = {x: 88, bottom: 1626, pad: 26, stub: 178, name: 54, line: 36, gap: 48, st: 112, price: 58};
  const LAND = .30, HIT = .56, GO = .30;                              // 落定、章碰到纸、收走用多久（秒）
  const REST = [-1.0, .9, -.8, 1.0, -1.0, .8, -.6].map(d => d * Math.PI / 180);
  const textH = i => K.name * .86 + 18 + CARDS[i][2].length * K.gap - 10 + (i === PRICE_ON ? 76 : 0);
  let wide = 0; const cards = {};
  function size(i) {
    if (!wide) wide = Math.ceil(K.stub + K.pad + Math.max(...CARDS.map(([, nm, ls]) => Math.max(measure(nm, K.name, 600, 2), ...ls.map(q => measure(q, K.line, 400, 1.5))))) + 24 + K.st + K.pad);
    return [wide, Math.ceil((i === PRICE_ON ? 16 : K.pad) * 2 + Math.max(98, textH(i)))];
  }
  function shape(w, h, r = 13, cr = 10) {
    const sx = K.stub; g.beginPath(); g.moveTo(cr, 0); g.lineTo(sx - r, 0); g.arc(sx, 0, r, Math.PI, 0, true); g.lineTo(w - cr, 0); g.arcTo(w, 0, w, cr, cr); g.lineTo(w, h - cr); g.arcTo(w, h, w - cr, h, cr);
    g.lineTo(sx + r, h); g.arc(sx, h, r, 0, Math.PI, true); g.lineTo(cr, h); g.arcTo(0, h, 0, h - cr, cr); g.lineTo(0, cr); g.arcTo(0, 0, cr, 0, cr); g.closePath();
  }
  // 票面先按两倍大小画好，之后每帧只贴图。inked：盖过章的那一面
  function card(i, inked) {
    const key = i + (inked ? 'i' : ''); if (cards[key]) return cards[key];
    const [w, h] = size(i), [tm, name, lines] = CARDS[i], [t0, t1] = tm.split(' – ');
    return cards[key] = on(canvas(w * 2, h * 2), x => {
      x.scale(2, 2); shape(w, h); x.clip(); fR(0, 0, w, h, '#efe7d6'); fR(0, 0, K.stub, h, '#e3d6bc');
      x.fillStyle = 'rgba(120,100,70,.14)'; for (let n = 0; n < 50; n++) x.fillRect(rnd(n, i * 5 + 1) * w, rnd(n, i * 5 + 2) * h, 1 + rnd(n, 4) * 5, 1);
      x.fillStyle = 'rgba(90,80,60,.5)'; for (let y = 20; y < h - 16; y += 13) x.fillRect(K.stub - 1, y, 2, 6);
      text(t0, K.stub / 2, h / 2 + 7, 43, INK.name, 600, 'center', 0, 'latin'); text(t1 ? '至 ' + t1 : '出发', K.stub / 2, h / 2 + 48, 28, INK.stub, 400, 'center', t1 ? 1 : 2);
      const tx = K.stub + K.pad; let y = (h - textH(i)) / 2 + K.name * .86;
      { let nx = tx; name.split(/(「.*?」)/).filter(Boolean).forEach(q => { nx += text(q, nx, y, K.name, q[0] === '「' ? SHOP.card : INK.name, 600, 'left', 2) + 2; }); } y += 18; lines.forEach(q => { y += K.gap; text(q, tx, y - 10, K.line, INK.line, 400, 'left', 1.5); });
      if (i === PRICE_ON) { const by = y + 62; fR(tx, y + 6, w - tx - K.pad - K.st - 24, 1.5, INK.rule); let px = tx; px += text(PRICE[0].trim(), px, by, K.line, INK.name, 400, 'left', 2) + 12; px += text(PRICE[1], px, by + 1, K.price, INK.price, 600, 'left', 0, 'latin') + 12; text(PRICE[2].trim(), px, by, K.line, INK.name, 400, 'left', 2); }
      if (inked) mark(i, 1, .92);
    });
  }
  function mark(i, k, a) { const [w, h] = size(i), s = K.st * 160 / 152; g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'multiply'; g.translate(w - K.pad - K.st / 2, h / 2 - (i === PRICE_ON ? 30 : 0)); g.rotate(i % 2 ? .16 : -.12); g.scale(k, k); g.drawImage(stampImg(STAMPS[i]), -s / 2, -s / 2, s, s); g.restore(); }
  // 从画面底下甩上来，越滑越慢；左边先贴住，右边那一头还翘着，随后拍下去。停稳后盖章，章碰到纸的那一刻票一沉。
  // 收的时候右边先被掀起，整张往下抽出画面。全程不淡入淡出：纸不会变透明
  let flex = null;
  function ticket(t, i) {
    const [a, b] = TICKET[i]; if (t < a || t > b) return;
    const [w, h] = size(i), age = t - a, out = ramp(t, b - GO, b), sgn = Math.sign(REST[i]), y0 = K.bottom - h, far = H + 70 - y0;
    const f = 1 - ramp(age, 0, LAND), slide = f * f * f, go = out * out * out;                          // 滑进来由快到停，抽出去由停到快
    let curl = 46 * (age < LAND ? .35 + .65 * f : .35 * Math.pow(1 - ramp(age, LAND, LAND + .1), 2)) + 40 * ease(clamp(out * 2.2));      // 右端翘起多高（像素）
    const u = age - HIT, jolt = u > 0 ? Math.exp(-15 * u) * Math.cos(34 * u) : 0;
    const y = y0 + far * (slide + go) + 5 * jolt, rot = REST[i] + sgn * (.11 * slide - .10 * go) + .006 * jolt;
    const img = card(i, u >= 0), lift = clamp(curl / 46);
    g.save(); g.translate(K.x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
    g.shadowColor = `rgba(4,6,14,${(.42 - .16 * lift).toFixed(3)})`; g.shadowBlur = 14 + 26 * lift; g.shadowOffsetY = 6 + 20 * lift;          // 影子跟着纸的实际形状走，弯起来也对
    if (curl < .3) g.drawImage(img, 0, 0, w, h);
    else {                                           // 纸弯着：切成竖条，越靠右抬得越高、离镜头越近；弯上去的那一段受光变亮
      const N = 48, M = 60; flex = flex || canvas(w + 40, 300 + 2 * M);
      on(flex, x => { x.clearRect(0, 0, flex.width, flex.height); 
        for (let k = 0; k < N; k++) { const x0 = Math.round(k * w / N), x1 = Math.round((k + 1) * w / N), s = clamp((k / N - .3) / .7), up = curl * s * s, grow = 1 + up / 900; x.drawImage(img, x0 * 2, 0, (x1 - x0) * 2, h * 2, x0, M + h * (1 - grow) / 2 - up * .35, x1 - x0, h * grow); }
        x.globalCompositeOperation = 'source-atop'; const q = x.createLinearGradient(w * .3, 0, w, 0); q.addColorStop(0, 'rgba(255,252,240,0)'); q.addColorStop(.55, `rgba(90,74,50,${.16 * lift})`); q.addColorStop(1, `rgba(255,252,240,${.3 * lift})`); x.fillStyle = q; x.fillRect(0, 0, w, h + 2 * M);
      });
      g.drawImage(flex, 0, -M);
    }
    g.shadowColor = 'transparent';
    if (u < 0 && u > -.1) { const q = 1 + u / .1; mark(i, 1.5 - .5 * q * q, .35 + .5 * q); }              // 章落下来，越落越快
    g.restore();
  }

  // 第一次画的时候把要用的图全部烘焙好，免得播到一半卡一下
  let ready = false;
  const prepare = () => { ready = true; layer('big'); layer('small'); CARDS.forEach((_, i) => { card(i, false); card(i, true); }); };
  return t => { if (!ready) prepare(); title(t); for (const i in SAY) say(t, +i); TICKET.forEach((_, i) => ticket(t, i)); };
})();
