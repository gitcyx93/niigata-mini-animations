// 量镜头每一格在哪：转场的风声大小、左右照着它走。用法 node cam.cjs <片子 html> cam.json
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:540,height:960}});await p.goto('file://'+process.argv[2]+'?record=1');await p.waitForFunction('window.render');
const r=await p.evaluate(()=>{const o=[];for(let i=0;i<T*30;i++){render(i/30);o.push([CAM.x,CAM.y,CAM.z])}return {CUT,GAP,T,o,tw:0}});require('fs').writeFileSync(process.argv[3],JSON.stringify(r));await b.close()})()
