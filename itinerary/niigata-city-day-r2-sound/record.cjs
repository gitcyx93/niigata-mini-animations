// 逐帧录：同一个 t 永远同一帧，几个页面分着画
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,html,out]=process.argv,FPS=30,W=6;const b=await chromium.launch();const q=await b.newPage();await q.goto("file://"+html+"?record=1");await q.waitForFunction("window.PLAN");const N=Math.round((await q.evaluate(()=>PLAN.at(-1)[1]))*FPS);await q.close();
await Promise.all([...Array(W).keys()].map(async w=>{const p=await b.newPage({viewport:{width:540,height:960}});await p.goto('file://'+html+'?record=1');await p.waitForFunction('window.READY');      // 等字体装好，光有 render 还会录到替代字体

const a=Math.floor(N*w/W),z=Math.floor(N*(w+1)/W);for(let i=a;i<z;i++){const d=await p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},i/FPS);fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}}));await b.close();console.log('录完')})()
