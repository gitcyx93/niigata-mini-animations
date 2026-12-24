// ======== 片名字体对比，只给提案页用。用的就是片子里的 drawType，只换字体和排法 ========
const VIEW = (font, lines) => t => { TITLE_STYLE.font = font; TITLE_STYLE.lines = lines; drawType(t); };
