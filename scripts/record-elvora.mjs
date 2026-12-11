// Deterministic, frame-by-frame takes of the ELVORA site with real interactions
// (smooth scroll, cursor, product click, size, add to cart). Each frame advances
// the page's virtual clock by exactly one video frame, so motion is perfectly smooth.
// Usage: node scripts/record-elvora.mjs [desktop|mobile]
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const URL_HOME='https://elvorasweaterecomsite.vercel.app/';
const OUT=path.resolve('public/assets/clients/elvora/videos');fs.mkdirSync(OUT,{recursive:true});
const only=process.argv[2];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const easeOut=t=>1-Math.pow(1-t,3);

// Monotone cubic through [t,y] keys: continuous velocity, no stops between keys.
function curve(pts){const n=pts.length,d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++)d.push((pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]));
 for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(pts[i+1][0]-pts[i-1][0])/((2*pts[i+1][0]-pts[i][0]-pts[i-1][0])/d[i-1]+(pts[i+1][0]+pts[i][0]-2*pts[i-1][0])/d[i]);
 return x=>{if(x<=pts[0][0])return pts[0][1];if(x>=pts[n-1][0])return pts[n-1][1];let i=0;while(x>pts[i+1][0])i++;const h=pts[i+1][0]-pts[i][0],u=(x-pts[i][0])/h;return (2*u**3-3*u**2+1)*pts[i][1]+(u**3-2*u**2+u)*h*m[i]+(-2*u**3+3*u**2)*pts[i+1][1]+(u**3-u**2)*h*m[i+1];};}

const CURSOR=`(()=>{if(document.getElementById('__cur'))return;const d=document.createElement('div');d.id='__cur';d.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;opacity:0;will-change:transform';
d.innerHTML='<div id="__ring" style="position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:50%;border:2px solid rgba(20,20,20,.55);opacity:0"></div><svg width="26" height="26" viewBox="0 0 26 26" style="position:absolute;left:-3px;top:-2px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))"><path d="M3 2 L3 21 L8.2 16.4 L11.6 24 L15 22.6 L11.7 15.2 L18.5 15.2 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
document.documentElement.appendChild(d);})()`;
const TAP=`(()=>{if(document.getElementById('__tap'))return;const d=document.createElement('div');d.id='__tap';d.style.cssText='position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(30,30,30,.22);border:2px solid rgba(255,255,255,.7);z-index:2147483647;pointer-events:none;opacity:0';document.documentElement.appendChild(d);})()`;
const STYLE='html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}';

async function take({name,viewport,dpr,mobile,size,duration,plan}){
 const browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage','--hide-scrollbars',`--force-device-scale-factor=${dpr}`]});
 try{
  const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
  const page=await context.newPage();
  // Warm the cache for every page we will visit, then start fresh on a frozen clock.
  for(const u of [URL_HOME,...plan.prefetch]){await page.goto(u,{waitUntil:'networkidle',timeout:60000});const H=await page.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=viewport.height/2){await page.evaluate(y=>scrollTo(0,y),y);await pause(150);}}
  await page.clock.install();
  await page.goto(URL_HOME,{waitUntil:'networkidle',timeout:60000});await page.addStyleTag({content:STYLE});await pause(800);
  await page.clock.pauseAt(Date.now()+500);
  const cdp=await context.newCDPSession(page);await cdp.send('Animation.enable');
  const prep=async()=>{await page.addStyleTag({content:STYLE}).catch(()=>{});await page.evaluate(mobile?TAP:CURSOR);};
  await prep();
  // Warm-up: settle at the top and let every layer rasterize before frame 0.
  await page.evaluate(()=>scrollTo(0,0));for(let i=0;i<12;i++)await page.clock.runFor(33);await pause(1500);
  const resolve=async s=>page.evaluate(s=>{const top=q=>{const e=document.querySelector(q);return e?e.getBoundingClientRect().top+scrollY:0};
   if(typeof s==='number')return s;if(s==='bottom')return document.documentElement.scrollHeight-innerHeight;const [q,off]=s.split('|');return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,top(q)+Number(off||0)));},s);
  const center=async q=>page.evaluate(q=>{const e=q.startsWith('text=')?[...document.querySelectorAll('button')].find(b=>b.innerText.trim()===q.slice(5)):document.querySelector(q);const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},q);
  // Phase scroll curves are resolved lazily (after navigation the page changes).
  let scroll=null,phaseStart=0;
  const setScroll=async(keys,t0)=>{const pts=[];for(const [t,y] of keys)pts.push([t,await resolve(y)]);scroll=curve(pts);phaseStart=t0;};
  await setScroll(plan.scroll[0],0);let phase=0;
  const frameDir=path.join(OUT,`.${name}-frames`);fs.rmSync(frameDir,{recursive:true,force:true});fs.mkdirSync(frameDir);
  const count=Math.round(duration*30);let real=200;await cdp.send('Animation.setPlaybackRate',{playbackRate:1/6});
  let cur=[viewport.width*.62,viewport.height*.9],move=null,curOpacity=0,ring=0,tapAt=-9,tapPos=[0,0];
  const actions=[...plan.actions].sort((a,b)=>a.at-b.at);let ai=0;
  for(let i=0;i<count;i++){
   const now=i/30;const started=Date.now();
   while(ai<actions.length&&actions[ai].at<=now+1e-6){const a=actions[ai++];
    if(a.do==='move'){const to=a.target?await center(a.target):a.xy;move={from:[...cur],to:[to[0]+(a.dx||0),to[1]+(a.dy||0)],t0:now,t1:now+a.dur};}
    if(a.do==='show')curOpacity=1;
    if(a.do==='hide')curOpacity=0;
    if(a.do==='click'){ring=now;if(mobile){tapAt=now;tapPos=[...cur];await page.touchscreen.tap(cur[0],cur[1]);}else await page.mouse.click(cur[0],cur[1]);
     if(a.nav){await page.waitForURL(u=>u.toString().includes(a.nav),{timeout:30000});await page.waitForLoadState('networkidle').catch(()=>{});
      await Promise.race([page.evaluate(async()=>{await Promise.all([...document.images].filter(im=>!im.complete&&im.loading!=='lazy').map(im=>new Promise(r=>{im.onload=im.onerror=r;})));}),pause(3000)]);await pause(300);await prep();
      phase++;await setScroll(plan.scroll[phase],now);}
    }
   }
   if(move){const k=Math.min(1,(now-move.t0)/(move.t1-move.t0));const e=ease(k);cur=[move.from[0]+(move.to[0]-move.from[0])*e,move.from[1]+(move.to[1]-move.from[1])*e];if(!mobile)await page.mouse.move(cur[0],cur[1]);if(k>=1)move=null;}
   await page.evaluate(v=>scrollTo(0,v),scroll(now-phaseStart));
   const rk=Math.min(1,(now-ring)/.45),press=now-ring<.18?1-.12*Math.sin(Math.PI*(now-ring)/.18):1;
   if(mobile){const tk=Math.min(1,(now-tapAt)/.5);await page.evaluate(([x,y,o,s])=>{const d=document.getElementById('__tap');if(d){d.style.opacity=o;d.style.transform=`translate(${x}px,${y}px) scale(${s})`;}},[tapPos[0],tapPos[1],tk<1?(1-tk)*.9:0,.6+.8*easeOut(tk)]);}
   else await page.evaluate(([x,y,o,ro,rs,p])=>{const d=document.getElementById('__cur');if(!d)return;d.style.opacity=o;d.style.transform=`translate(${x}px,${y}px) scale(${p})`;const r=document.getElementById('__ring');r.style.opacity=ro;r.style.transform=`scale(${rs})`;},[cur[0],cur[1],curOpacity,rk<1?(1-rk)*.9:0,.5+1.1*easeOut(rk),press]);
   await page.clock.runFor(33);
   await page.screenshot({path:path.join(frameDir,String(i).padStart(6,'0')+'.jpg'),type:'jpeg',quality:97});
   real=real*.85+(Date.now()-started)*.15;await cdp.send('Animation.setPlaybackRate',{playbackRate:Math.min(1,(1000/30)/real)});
  }
  const out=path.join(OUT,`elvora-${name}.mp4`);
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','30','-i',path.join(frameDir,'%06d.jpg'),'-vf',`scale=${size}:flags=lanczos,format=yuv420p`,'-c:v','libx264','-preset','slow','-crf','12','-g','15','-bf','0','-movflags','+faststart',out]);
  fs.rmSync(frameDir,{recursive:true,force:true});console.log(name,'frames',count,'->',out);
 }finally{await browser.close();}
}

// Beat-synced takes for the music reel (beat 0.48 s, accents every 1.44 s).
const takes={
 landing:{name:'landing154',viewport:{width:1440,height:935},dpr:2,mobile:false,size:'2880:1870',duration:15.3,plan:{prefetch:[URL_HOME+'products/burgundy-cable'],
  scroll:[[[0,0],[3.07,0],[4.51,'#catalog|-40'],[5.95,'#catalog|-40'],[7.39,'#delivery|-245'],[8.83,'#delivery|-245'],[10.27,'#all-products|-40'],[11.71,'#all-products|-40'],[13.15,'#about|-236'],[15.3,'#about|-236']]],actions:[]}},
 mobilereel:{name:'mobilereel',viewport:{width:390,height:844},dpr:4,mobile:true,size:'1560:3376',duration:9.3,plan:{prefetch:[],
  scroll:[[[0,0],[1.44,'#catalog|-10'],[2.88,'#catalog|-10'],[4.32,'a[href="/products/cream-cable"]|-110'],[5.76,'a[href="/products/cream-cable"]|-110'],[7.2,'#delivery|-302'],[9.3,'#delivery|-302']]],actions:[]}},
 pdp:{name:'pdp154',viewport:{width:1440,height:935},dpr:2,mobile:false,size:'2880:1870',duration:10.7,plan:{prefetch:[URL_HOME+'products/burgundy-cable'],
  scroll:[[[0,'#all-products|-40'],[5,'#all-products|-40']],[[0,0],[10,0]]],
  actions:[{at:.15,do:'move',xy:[980,700],dur:.01},{at:.2,do:'show'},{at:.25,do:'move',target:'a[href="/products/burgundy-cable"]',dy:-60,dur:1.0},{at:1.44,do:'click',nav:'/products/burgundy-cable'},
   {at:1.9,do:'move',target:'button[aria-label="Next image"]',dur:.8},{at:2.88,do:'click'},{at:4.32,do:'click'},
   {at:4.6,do:'move',target:'text=M',dur:.9},{at:5.76,do:'click'},{at:6.1,do:'move',target:'text=ADD TO CART',dur:.8},{at:7.2,do:'click'},{at:7.7,do:'move',xy:[1200,640],dur:1.2}]}},
};
for(const k of (only?only.split(','):Object.keys(takes)))await take(takes[k]);
