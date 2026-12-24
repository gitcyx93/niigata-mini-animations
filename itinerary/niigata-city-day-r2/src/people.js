// ======== 人：全片所有人都从这里来。只有「人物」这一位改 ========
// 局部坐标是厘米，原点在脚下（坐着的人：原点在座面中间），y 向下。用法：stand(X, 0, Z, () => person('g0', {pose: 'walk', ph}))
// who：g0 g1 g2 是贯穿全片的三位客人；geikoA geikoB 起舞的艺伎；jikata 弹三味线的；guide 导游；hotel 酒店员工；
//      nakai 料亭端菜的；kuramoto 酒藏讲解的；taisho 居酒屋老板；extra 路人（用 seed 区分）
// pose：stand walk bow photo point seiza（正坐）chair（坐椅子、坐缘侧）eat sip toast dance play pour carry
// view：f 正面 b 背面 s 侧面（朝右，要朝左用 stand 的 flip）q 四分之三侧
// k：这个姿势做到几成 0–1（举杯举到几成、鞠躬弯到几成），由分镜自己给；ph：走路的相位，等于走过的厘米 / 70 × π
function person(who, o = {}) { const sit = o.pose === 'seiza' || o.pose === 'chair', c = {g0: '#b8452f', g1: '#2f6f73', g2: '#c99a35'}[who] || '#5a6070'; const h = sit ? 60 : 130; g.fillStyle = c; g.fillRect(-20, -h, 40, h); fC(0, -h - 14, 13, '#d9b08c'); }
