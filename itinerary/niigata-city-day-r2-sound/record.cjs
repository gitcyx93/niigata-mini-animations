// 逐帧录：同一个 t 永远同一帧，几个页面分着画
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,html,out]=process.argv,FPS=30,N=45*FPS,W=4;const b=await chromium.launch();
await Promise.all([...Array(W).keys()].map(async w=>{const p=await b.newPage({viewport:{width:540,height:960}});await p.goto('file://'+html+'?record=1');await p.waitForFunction('window.render');
const a=Math.floor(N*w/W),z=Math.floor(N*(w+1)/W);for(let i=a;i<z;i++){const d=await p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},i/FPS);fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}}));await b.close();console.log('录完')})()
