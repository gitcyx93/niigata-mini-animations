// ======== 字 ========
// 占位：只把片名和这一站是哪里、几点、做什么写出来，好让剧本和静帧看得懂。片名、票、说明长什么样、放哪、怎么进出，每部自己设计，把这个文件整个换掉
function drawType(t) {
  const s = STOPS[sceneAt(t)]; text(`${s.time}　${s.name}　${s.what}`, 80, 1640, 44, '#fff', 500);
  if (t < CUT[1]) text(TITLE_TEXT, 80, 240, 96, '#fff', 700);
}
// 直接写在画面上的白字占哪几块，check.cjs 拿去量底色够不够暗：[x, y, 宽, 高]。写在底板上的不用列
function textBoxes(t) { return [[80, 1596, 760, 60], ...(t < CUT[1] ? [[80, 150, 400, 110]] : [])]; }
