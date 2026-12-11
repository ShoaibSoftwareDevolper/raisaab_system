import fs from 'node:fs';
import path from 'node:path';
import {init,ROOT,atomic,listProjects,update,patchProject,getProject,checkCancel,readSettings} from '../lib/store';
import {explore,manualLogin,LoginRequired} from './explore';
import {narrate,render} from './render';
import type {Scene} from '../lib/types';
init();
const lock=path.join(ROOT,'worker.lock');
try{const pid=Number(fs.readFileSync(lock,'utf8'));process.kill(pid,0);console.error('A worker is already running.');process.exit(1);}catch{}
fs.writeFileSync(lock,String(process.pid),{mode:0o600});
process.on('exit',()=>{try{fs.unlinkSync(lock);}catch{}});
const heartbeat=()=>atomic(path.join(ROOT,'worker.json'),{pid:process.pid,time:Date.now()});heartbeat();setInterval(heartbeat,3000).unref();
for(const p of listProjects())if(['exploring','analyzing','narrating','rendering','login_open'].includes(p.status)){if(p.runnerPid){try{process.kill(p.runnerPid,0);continue;}catch{}}patchProject(p.id,{error:'The app stopped during this job. Retry to continue.',job:undefined});update(p.id,'error','Interrupted job recovered. Select retry.');}
console.log('Frameflow worker ready.');
let stopping=false;let activeId:string|undefined;
const stop=()=>{stopping=true;if(activeId)patchProject(activeId,{cancel:true});setTimeout(()=>process.exit(0),15000).unref();};process.on('SIGTERM',stop);process.on('SIGINT',stop);
async function tick(){for(const candidate of listProjects().reverse()){
 if(stopping)return;
 if(!['queued','render_queued'].includes(candidate.status)&&candidate.job!=='login')continue;
 activeId=candidate.id;
 try{
  if(candidate.cancel)throw new Error('Cancelled. Select retry when ready.');
  if(candidate.job==='login'){await manualLogin(candidate);continue;}
  if(candidate.status==='queued'){
   const captures=await explore(candidate);if(candidate.options.mode!=='demo'){update(candidate.id,'review','Capture ready for the agent.',40);continue;}update(candidate.id,'analyzing',candidate.options.mode==='demo'?'Creating a local demonstration storyboard':'Analyzing captured pages with Groq',40);const p=getProject(candidate.id);let scenes:Scene[];
   {const base={captureId:'',assetId:'',callout:'',zoom:1.06,slowMotion:false,duration:5};scenes=[{...base,id:'intro',kind:'intro',title:p.options.name,narration:'Welcome. Let us take a closer look at this website and explore what it offers.',callout:'A guided website tour'},...captures.map((c,i)=>({...base,id:`page-${i}`,kind:'website' as const,title:c.title.slice(0,75),captureId:c.id,narration:`Here is ${c.title.slice(0,70)}. We navigate to this page and scroll through its content.`,callout:i===0?'Explore the homepage':'Take a closer look',duration:7,slowMotion:i===1})),...p.assets.filter(a=>a.kind==='reference').slice(0,2).map((a,i)=>({...base,id:`image-${i}`,kind:'image' as const,title:'A closer look',narration:'Your reference images help tell the rest of the story.',assetId:a.id})),{...base,id:'outro',kind:'outro',title:'Ready to explore?',narration:'Visit the website to learn more and take your next step.',callout:new URL(p.options.url).hostname}];}
   checkCancel(p.id);patchProject(p.id,{scenes,error:undefined});update(p.id,'review','Your storyboard is ready. Edit the scenes, then approve the render.',44);
  }else{const scenes=await narrate(candidate);await render({...getProject(candidate.id),scenes});}
 }catch(error){let message=error instanceof Error?error.message:'An unexpected error occurred.';const settings=readSettings();for(const key of [settings.groqKey,settings.elevenKey])if(key)message=message.replaceAll(key,'[redacted]');patchProject(candidate.id,{error:message.slice(0,2000),job:undefined});update(candidate.id,error instanceof LoginRequired?'login_required':'error',message.slice(0,400));console.error(`Project ${candidate.id}: ${message.slice(0,400)}`);}
 finally{activeId=undefined;}
}}
async function main(){while(!stopping){await tick();await new Promise(resolve=>setTimeout(resolve,1500));}}main().catch(error=>{console.error(error);process.exit(1);});
