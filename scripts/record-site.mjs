// Records smooth, real browser takes of a website (desktop + mobile) via the
// Chrome DevTools screencast. Writes MP4s and a section timeline JSON into
// public/assets/videos/. Usage: node scripts/record-site.mjs URL prefix
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const [url,prefix='site']=process.argv.slice(2);
if(!url)throw new Error('Usage: node scripts/record-site.mjs URL prefix');
const OUT=path.resolve('public/assets/videos');fs.mkdirSync(OUT,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));

// Deterministic mode: page clock and scroll are advanced exactly one video frame
// at a time and each frame is a device-pixel screenshot (perfectly smooth).
async function frameTake({name,viewport,dpr,mobile,plan=[],keys,size}){
 const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--hide-scrollbars',`--force-device-scale-factor=${dpr}`]});
 try{
 const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
 const page=await context.newPage();
 // Install the virtual clock before load so the page's own timers (carousel) use it.
 await page.clock.install();
 await page.goto(url,{waitUntil:'networkidle',timeout:60000});
 await page.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}'});
 const height=await page.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<height;y+=viewport.height/2){await page.evaluate(y=>scrollTo(0,y),y);await pause(300);}
 await page.evaluate(()=>scrollTo(0,0));await page.waitForLoadState('networkidle');await pause(1500);
 // Restart the page at a fresh load-time state, then freeze the clock.
 await page.reload({waitUntil:'networkidle'});await page.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}'});await pause(400);
 await page.clock.pauseAt(Date.now()+500);
 const cdp=await context.newCDPSession(page);await cdp.send('Animation.enable');
 // Build a scroll timeline (seconds -> y) from the plan.
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;const segs=[];const marks=[];let t=0,y=0;
 for(const step of plan){
  if(step.hold){marks.push({label:step.label,at:t});segs.push({t0:t,t1:t+step.hold,y0:y,y1:y});t+=step.hold;continue;}
  const to=await page.evaluate(s=>{if(s.selector==='bottom')return document.documentElement.scrollHeight-innerHeight;const el=document.querySelector(s.selector);return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,el.getBoundingClientRect().top+scrollY+(s.offset||0)));},step);
  const d=step.ms/1000;segs.push({t0:t,t1:t+d,y0:y,y1:to});marks.push({label:step.label,scrollStart:t,arrive:t+d,y:to});t+=d;y=to;
  segs.push({t0:t,t1:t+step.after,y0:y,y1:y});t+=step.after;
 }
 let curve=null;
 if(keys){const pts=[];for(const [kt,ky] of keys){const yv=typeof ky==='number'?ky:await page.evaluate(s=>{if(s==='bottom')return document.documentElement.scrollHeight-innerHeight;const [sel,off]=s.split('|');const el=document.querySelector(sel);return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,el.getBoundingClientRect().top+scrollY+Number(off||0)));},ky);pts.push([kt,yv]);}
  const n=pts.length,d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++)d.push((pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]));
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(pts[i+1][0]-pts[i-1][0])/((2*pts[i+1][0]-pts[i][0]-pts[i-1][0])/d[i-1]+(pts[i+1][0]+pts[i][0]-2*pts[i-1][0])/d[i]);
  curve=x=>{if(x<=pts[0][0])return pts[0][1];if(x>=pts[n-1][0])return pts[n-1][1];let i=0;while(x>pts[i+1][0])i++;const h=pts[i+1][0]-pts[i][0],u=(x-pts[i][0])/h;return (2*u**3-3*u**2+1)*pts[i][1]+(u**3-2*u**2+u)*h*m[i]+(-2*u**3+3*u**2)*pts[i+1][1]+(u**3-u**2)*h*m[i+1];};
  t=pts[n-1][0];console.log(name,'keys',JSON.stringify(pts));}
 const total=t;const frameDir=path.join(OUT,`.${name}-frames`);fs.rmSync(frameDir,{recursive:true,force:true});fs.mkdirSync(frameDir);
 const count=Math.round(total*30);let real=200;await cdp.send('Animation.setPlaybackRate',{playbackRate:1/6});
 for(let i=0;i<count;i++){
  const now=i/30;const seg=curve?null:(segs.find(s=>now<s.t1)||segs.at(-1));const k=curve?0:seg.t1>seg.t0?Math.min(1,(now-seg.t0)/(seg.t1-seg.t0)):1;const yy=curve?curve(now):seg.y0+(seg.y1-seg.y0)*ease(k);
  const started=Date.now();
  await page.evaluate(v=>scrollTo(0,v),yy);await page.clock.runFor(33);
  await page.screenshot({path:path.join(frameDir,String(i).padStart(6,'0')+'.jpg'),type:'jpeg',quality:97});
  // CSS transitions run on real time: slow them to match the virtual frame rate.
  real=real*.85+(Date.now()-started)*.15;await cdp.send('Animation.setPlaybackRate',{playbackRate:Math.min(1,(1000/30)/real)});
 }
 const out=path.join(OUT,`${prefix}-${name}.mp4`);
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','30','-i',path.join(frameDir,'%06d.jpg'),'-vf',(size?`scale=${size}:flags=lanczos,`:'')+'format=yuv420p','-c:v','libx264','-preset','slow','-crf',size?'10':'14','-movflags','+faststart',out]);
 fs.rmSync(frameDir,{recursive:true,force:true});console.log(name,'frames',count);
 return {file:`videos/${path.basename(out)}`,viewport,dpr,marks};
 }finally{await browser.close();}
}

async function take({name,viewport,dpr,mobile,plan}){
 const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--hide-scrollbars',`--force-device-scale-factor=${dpr}`]});
 try{
 const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
 const page=await context.newPage();
 await page.goto(url,{waitUntil:'networkidle',timeout:60000});
 await page.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}'});
 // Preload lazy images off-camera, then return to the top.
 const height=await page.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<height;y+=viewport.height/2){await page.evaluate(y=>scrollTo(0,y),y);await pause(250);}
 await page.evaluate(()=>scrollTo(0,0));await page.waitForLoadState('networkidle');await pause(1500);
 await page.evaluate(()=>{window.__glide=(to,ms)=>new Promise(done=>{const from=scrollY,start=performance.now();const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;const step=now=>{const t=Math.min(1,(now-start)/ms);scrollTo(0,from+(to-from)*ease(t));t<1?requestAnimationFrame(step):done();};requestAnimationFrame(step);});});
 const frameDir=path.join(OUT,`.${name}-frames`);fs.rmSync(frameDir,{recursive:true,force:true});fs.mkdirSync(frameDir);
 const cdp=await context.newCDPSession(page);const frames=[];let t0=0;
 cdp.on('Page.screencastFrame',async f=>{const ts=f.metadata.timestamp;if(!t0)t0=ts;const file=path.join(frameDir,String(frames.length).padStart(6,'0')+'.jpg');fs.writeFileSync(file,Buffer.from(f.data,'base64'));frames.push({file,t:ts-t0});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:viewport.width*dpr,maxHeight:viewport.height*dpr,everyNthFrame:1});
 // Keep the compositor producing frames during holds.
 await page.evaluate(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';document.body.append(d);let i=0;const tick=()=>{d.style.transform=`translateX(${(i++)%2}px)`;requestAnimationFrame(tick);};tick();});
 const started=Date.now();const marks=[];const now=()=>(Date.now()-started)/1000;
 for(const step of plan){
  if(step.hold){marks.push({label:step.label,at:now()});await pause(step.hold*1000);continue;}
  const to=await page.evaluate(s=>{if(s.selector==='bottom')return document.documentElement.scrollHeight-innerHeight;const el=typeof s.selector==='number'?null:document.querySelector(s.selector);const y=el?el.getBoundingClientRect().top+scrollY:s.selector;return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,y+(s.offset||0)));},step);
  const begin=now();await page.evaluate(([to,ms])=>window.__glide(to,ms),[to,step.ms]);marks.push({label:step.label,scrollStart:begin,arrive:now(),y:to});
  await pause(step.after*1000);
 }
 await cdp.send('Page.stopScreencast');await pause(400);await context.close();
 // Assemble variable-timing frames into constant 30 fps.
 const list=path.join(frameDir,'list.txt');let body='';for(let i=0;i<frames.length;i++){const d=(i+1<frames.length?frames[i+1].t:frames[i].t+.1)-frames[i].t;body+=`file '${frames[i].file}'\nduration ${Math.max(.001,d).toFixed(4)}\n`;}body+=`file '${frames.at(-1).file}'\n`;fs.writeFileSync(list,body);
 const out=path.join(OUT,`${prefix}-${name}.mp4`);
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',list,'-vf','fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p','-c:v','libx264','-preset','slow','-crf','14','-movflags','+faststart',out]);
 fs.rmSync(frameDir,{recursive:true,force:true});
 const fpsAvg=frames.length/frames.at(-1).t;console.log(name,'frames',frames.length,'avg fps',fpsAvg.toFixed(1));
 return {file:`videos/${path.basename(out)}`,viewport,dpr,marks};
 }finally{await browser.close();}
}

const only=process.argv[4];
const out={url,recordedAt:new Date().toISOString()};
// Continuous takes: one unbroken glide, timed to the laptop/phone shots of the ad.
if(only!=='mobile')out.desktop=await frameTake({name:'desktop-glide',viewport:{width:1280,height:816},dpr:2,mobile:false,size:'1748:1116',keys:[[0,0],[2.7,0],[9.0,'#shop|-120'],[11.6,'#journal|-110'],[12.8,'#signature|-110'],[14.4,'bottom'],[17.7,'bottom']]});
if(only!=='desktop')out.mobile=await frameTake({name:'mobile-glide',viewport:{width:390,height:844},dpr:3,mobile:true,size:'1120:2424',keys:[[0,0],[1.0,0],[10.4,'#heritage|420'],[11.6,'#heritage|420']]});
fs.writeFileSync(path.join(OUT,`${prefix}-glide-timeline.json`),JSON.stringify(out,null,2));
