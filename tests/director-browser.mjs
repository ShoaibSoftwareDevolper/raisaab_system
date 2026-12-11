// Browser integration of the actual Graphics component, without rendering a client video.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium} from 'playwright';
// Optional test: never launch Chromium as part of the default low-resource checks.
if(!process.argv.includes('--allow-browser')){console.log('SKIPPED: browser integration is opt-in on this laptop.');process.exit(0);}
const built=await build({stdin:{contents:`
import React from 'react';import {createRoot} from 'react-dom/client';import {Player} from '@remotion/player';
import {Graphics} from './remotion/director/Graphics';
const root=createRoot(document.getElementById('root'));
const items=[{id:'dice',kind:'object',src:'assets_for videos/Glossy Blue Glass Dice.png',a:0,b:4,x:80,y:100,w:400,h:400,entrance:'rise',tilt:18,float:10},
{id:'number',kind:'counter',value:1250,suffix:'',a:0,b:4,x:560,y:190,w:440,h:150,color:'#E4B430'},
{id:'line',kind:'line',a:.2,b:4,x:560,y:360,w:400,h:50}];
const Preview=({t})=><Graphics items={items} t={t} font='Inter' accent='#E4B430'/>;
window.setTime=t=>root.render(<Player component={Preview} inputProps={{t}} durationInFrames={120} fps={30} compositionWidth={1080} compositionHeight={620} controls={false} style={{width:1080,height:620}}/>);
const f=await new FontFace('Inter','url(/assets/fonts/Inter.ttf)',{weight:'100 900'}).load();document.fonts.add(f);window.setTime(1.5);window.ready=true;
`,resolveDir:process.cwd(),loader:'tsx'},bundle:true,format:'esm',write:false,platform:'browser'});
const bundle=built.outputFiles[0].text;
const server=http.createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<html><body style="margin:0;background:#14161c"><div id="root"></div><script type="module" src="/bundle.js"></script></body></html>');return;}
 if(req.url==='/bundle.js'){res.setHeader('Content-Type','text/javascript');res.end(bundle);return;}
 const file=path.resolve('public','.'+decodeURIComponent(req.url));
 if(!file.startsWith(path.resolve('public')+path.sep)||!fs.existsSync(file)){res.statusCode=404;res.end();return;}
 fs.createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:path.resolve('node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell'),args:['--no-sandbox','--renderer-process-limit=1']});
try{
 const page=await browser.newPage({viewport:{width:1080,height:620}});const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 page.setDefaultTimeout(10000);
 await page.goto(`http://127.0.0.1:${server.address().port}`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.ready);console.log('Graphics fixture mounted.');
 await page.waitForFunction(()=>document.querySelector('img')?.complete,{},{timeout:8000}).catch(async e=>{console.error(await page.evaluate(()=>({html:document.body.innerHTML.slice(0,1800),images:[...document.images].map(i=>({src:i.src,complete:i.complete,width:i.naturalWidth}))})));throw e;});
 const settle=()=>page.waitForTimeout(100);
 await settle();assert.ok(await page.locator('img').evaluate(i=>i.naturalWidth>0));const first=await page.screenshot({timeout:10000});
 await page.evaluate(()=>window.setTime(3.8));await settle();
 await page.evaluate(()=>window.setTime(1.5));await settle();const again=await page.screenshot({timeout:10000});
 assert.equal(createHash('sha256').update(first).digest('hex'),createHash('sha256').update(again).digest('hex'),'Seeking backwards must produce identical pixels');
 assert.deepEqual(errors,[]);assert.equal(await page.locator('[data-graphic]').count(),3);
 assert.ok(await page.locator('[data-graphic="number"]').innerText()==='1,250');
 fs.writeFileSync('/tmp/director-system-check.png',again);
 console.log('Director browser checks passed: object asset, counter, SVG drawing, identical pixels after backwards seek.');
}finally{await browser.close();server.close();}
