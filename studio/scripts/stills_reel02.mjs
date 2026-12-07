import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const browserExecutable='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint:'src/index.tsx'});
const composition=await selectComposition({serveUrl,id:'Reel02Rass',browserExecutable});
const T=JSON.parse(fs.readFileSync('src/reel02/timing.json'));
const part=Number(process.argv[2]||0.82);
let acc=0,i=0;
for(const s of T.scenes){const n=Math.round(s.len*30);const frame=acc+Math.round(n*(s.id==='jump'&&part<0.8?0.2:part));acc+=n;
 await renderStill({serveUrl,composition,frame,output:`out/r2/${String(i++).padStart(2,'0')}.png`,browserExecutable,scale:0.35});}
console.log(acc/30);
