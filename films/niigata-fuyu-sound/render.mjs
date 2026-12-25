import {readFileSync,writeFileSync} from 'node:fs';
const {mix,rate,encode}=await import((process.env.FOLEYHAND||process.env.HOME+'/Projects/sound-workbench')+'/ui/audio.mjs');
const [P,stf,out]=process.argv.slice(2),r=JSON.parse(readFileSync(P+'/review.json')),st=JSON.parse(readFileSync(stf)),N=Math.round(r.duration*rate);
const tr=r.tracks.map(t=>({...t,takes:[t,...(t.alternatives||[])].map(x=>{const b=readFileSync(P+'/'+x.file);return{pcm:new Int16Array(b.buffer.slice(b.byteOffset+44,b.byteOffset+44+N*4))}})}));
for(const t of tr)st.tracks[t.id]??={source:0,ms:0,db:0};
writeFileSync(out,Buffer.from(encode(mix(tr,st,N))));
const S=tr.map(t=>mix([t],st,N)),m=tr.findIndex(t=>t.group==='配乐'),p=(s,a,b)=>{let e=0;for(let k=a*2;k<b*2;k++)e+=s[k]**2;return 10*Math.log10(e/((b-a)*2)+1e-9)},w=rate/5;
tr.forEach((t,i)=>{let v=-99,at=0;for(let a=0;a+w<=N;a+=w/2){const q=p(S[i],a,a+w);if(q>v){v=q;at=a}}console.log(t.id.padEnd(12),t.name.slice(0,24),'最响在',(at/rate).toFixed(1)+'秒',v.toFixed(1)+'dB','比同刻配乐',(v-p(S[m],at,at+w)).toFixed(1))});
