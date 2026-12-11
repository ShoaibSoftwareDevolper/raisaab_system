import {chromium,type BrowserContext,type Page} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {dir,file,getProject,patchProject,update,checkCancel} from '../lib/store';
import {validateUrl,isDemoUrl} from '../lib/security';
import type {Capture,Project} from '../lib/types';
import {safeProxy} from './proxy';
import {probe,run} from './media';
const pause=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const danger=/logout|log-out|signout|sign-out|delete|remove|checkout|purchase|cart|unsubscribe|download|\.pdf|\.zip|mailto:|tel:/i;
export class LoginRequired extends Error{}
async function guard(context:BrowserContext,demo:boolean){await context.route('**/*',async route=>{const req=route.request();try{if(!['http:','https:'].includes(new URL(req.url()).protocol))return route.abort();if(isDemoUrl(req.url())&&demo)return route.continue();if(new URL(req.url()).hostname==='127.0.0.1')return route.abort();if(!['GET','HEAD','OPTIONS'].includes(req.method())&&req.isNavigationRequest())return route.abort();return route.continue();}catch{return route.abort();}});}
async function cursor(page:Page){await page.evaluate(()=>{const c=document.createElement('div');c.id='frameflow-cursor';c.style.cssText='position:fixed;left:50%;top:50%;width:28px;height:28px;border:3px solid #b3a1ff;background:#9d7bff50;border-radius:50%;box-shadow:0 0 0 10px #9d7bff20;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%)';document.documentElement.append(c);document.addEventListener('mousemove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';});document.addEventListener('mousedown',()=>{c.style.background='#ffffffbb';setTimeout(()=>c.style.background='#9d7bff50',200);});});}
async function accessible(page:Page,status:number){if([401,403,429].includes(status)||await page.locator('input[type="password"]:visible').count()||/just a moment|verify you are human|access denied/i.test(await page.title()))throw new LoginRequired('This page requires login or manual access. Open the login browser, complete access yourself, then continue.');}
export async function explore(p:Project){
 await validateUrl(p.options.url,p.options.mode==='demo');const demo=p.options.mode==='demo'&&isDemoUrl(p.options.url);const proxy=await safeProxy(demo);let browser;
 try{
 browser=await chromium.launch({headless:true,proxy:{server:proxy.url,bypass:'<-loopback>'},args:['--disable-dev-shm-usage','--disable-quic']});
 const session=file(p.id,'session.json');const storageState=fs.existsSync(session)?session:undefined;
 const captures:Capture[]=[];let targets=[p.options.url];let previousUrl='';
 for(let index=0;index<targets.length&&index<4;index++){
 checkCancel(p.id);const url=targets[index];update(p.id,'exploring',`Recording page ${index+1}: ${new URL(url).pathname}`,8+index*8);
 const captureId=crypto.randomUUID();const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:path.join(dir(p.id),'raw'),size:{width:1440,height:900}},storageState,serviceWorkers:'block',acceptDownloads:false});await guard(context,demo);const page=await context.newPage();const recordingStarted=Date.now();let videoPath='';const actions:string[]=[];
 try{
 page.setDefaultTimeout(12000);page.on('dialog',dialog=>void dialog.dismiss());
 let response;
 if(index>0&&previousUrl){await page.goto(previousUrl,{waitUntil:'domcontentloaded',timeout:45000});await cursor(page);const link=page.locator('a[href]').filter({visible:true});let chosen=-1;const hrefs=await link.evaluateAll(nodes=>nodes.map(n=>(n as HTMLAnchorElement).href));chosen=hrefs.findIndex(h=>h===url);if(chosen>=0){const target=link.nth(chosen);await target.scrollIntoViewIfNeeded();await target.hover();await pause(450);await target.click({noWaitAfter:true});await page.waitForURL(url,{timeout:20000});await page.waitForLoadState('domcontentloaded');actions.push(`Clicked the internal link to ${new URL(url).pathname}`);}else{response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});actions.push(`Opened ${url}`);}}
 else{response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});actions.push(`Opened ${url}`);}
 await accessible(page,response?.status()||200);await pause(1200);await cursor(page);
 const title=(await page.title()).slice(0,200)||new URL(url).hostname;const text=(await page.locator('body').innerText()).replace(/\s+/g,' ').slice(0,12000);
 if(index===0){const origin=new URL(page.url()).origin;const candidates=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>({url:(n as HTMLAnchorElement).href,label:(n.textContent||'').trim()})));const words=p.options.prompt.toLowerCase().split(/\W+/).filter(w=>w.length>3);const ranked=candidates.filter(c=>{try{const u=new URL(c.url);return u.origin===origin&&u.pathname!==new URL(url).pathname&&!danger.test(c.url+' '+c.label)&&!u.search&&(!demo||isDemoUrl(c.url));}catch{return false;}}).map(c=>({...c,score:words.filter(w=>(c.label+' '+c.url).toLowerCase().includes(w)).length})).sort((a,b)=>b.score-a.score);targets=[url,...Array.from(new Set(ranked.map(c=>c.url.split('#')[0]))).slice(0,3)];}
 const contentStart=Math.max(0,(Date.now()-recordingStarted)/1000);const screenshot=`${captureId}.jpg`;await page.screenshot({path:file(p.id,screenshot),type:'jpeg',quality:82});
 await page.mouse.move(720,400,{steps:24});await pause(800);
 for(let scroll=0;scroll<3;scroll++){checkCancel(p.id);await page.mouse.move(1050,450,{steps:12});await page.evaluate(()=>window.scrollBy({top:Math.min(window.innerHeight*.62,560),behavior:'smooth'}));await pause(1400);actions.push('Scrolled down to reveal the next section');}
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));await pause(1000);const video=page.video();await context.close();videoPath=await video!.path();const finalVideo=`${captureId}.mp4`;
 await run('ffmpeg',['-y','-i',videoPath,'-an','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',file(p.id,finalVideo)]);
 const meta=await probe(file(p.id,finalVideo));captures.push({id:captureId,url:page.url(),title,text,screenshot,video:finalVideo,duration:Number(meta.format.duration),contentStart,actions});patchProject(p.id,{captures});previousUrl=url;
 }catch(error){await context.close().catch(()=>{});if(index===0||error instanceof LoginRequired||getProject(p.id).cancel)throw error;update(p.id,'exploring',`Skipped an unavailable page: ${new URL(url).pathname}`);}
 }
 if(!captures.length)throw new Error('No pages could be recorded. Check the URL and access permissions.');return captures;
 }finally{await browser?.close();proxy.close();}
}
export async function manualLogin(p:Project){await validateUrl(p.options.url,p.options.mode==='demo');const proxy=await safeProxy(p.options.mode==='demo'&&isDemoUrl(p.options.url));let browser;try{browser=await chromium.launch({headless:false,proxy:{server:proxy.url,bypass:'<-loopback>'},args:['--disable-quic']});const context=await browser.newContext({serviceWorkers:'block'});const page=await context.newPage();await page.goto(p.options.url,{waitUntil:'domcontentloaded',timeout:45000});update(p.id,'login_open','Complete login in the Chrome window, then select “Login complete” here.');patchProject(p.id,{job:undefined});const deadline=Date.now()+10*60*1000;while(Date.now()<deadline){checkCancel(p.id);if(!browser.isConnected())throw new Error('Login window was closed. Open it again to continue.');if(getProject(p.id).job==='continue'){await context.storageState({path:file(p.id,'session.json')});fs.chmodSync(file(p.id,'session.json'),0o600);patchProject(p.id,{job:undefined});update(p.id,'queued','Login saved locally. Preparing another capture.',0);return;}await pause(800);}throw new Error('Login timed out after 10 minutes. Open the login window again.');}finally{await browser?.close();proxy.close();}}
