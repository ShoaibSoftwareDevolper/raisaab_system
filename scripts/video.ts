import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {z} from 'zod';
import {sceneSchema,type Project,type Asset} from '../lib/types';
import {ROOT,dir,file,getProject,listProjects,putProject,patchProject,update,readSettings} from '../lib/store';
import {assetPath} from '../lib/assets';
import {explore,LoginRequired} from '../worker/explore';
import {narrate,render} from '../worker/render';
import {validateScenes} from '../lib/providers';
import {probe} from '../worker/media';

const planSchema=z.object({
 name:z.string().min(1).max(100),brief:z.string().default('Agent-authored video'),
 website:z.string().url().optional(),sourceProject:z.string().optional(),
 format:z.enum(['landscape','portrait']).default('landscape'),quality:z.enum(['standard','high']).default('high'),
 voice:z.string().default('JBFqnCBsd6RMkjVDRZzb'),speed:z.number().min(.7).max(1.2).default(1),stability:z.number().min(0).max(1).default(.5),model:z.string().max(60).optional(),style:z.number().min(0).max(1).optional(),scale:z.number().min(1).max(2).optional(),music:z.boolean().default(false),
 scenes:z.array(sceneSchema.extend({narration:z.string().max(1800)})).min(1).max(40),
 assets:z.array(z.object({id:z.string().regex(/^[a-zA-Z0-9_-]+$/),file:z.string(),kind:z.enum(['reference','background','logo','music','video','sound'])})).default([]),
 sounds:z.array(z.object({file:z.string(),start:z.number().min(0),duration:z.number().min(.1).max(300).optional(),volume:z.number().min(0).max(1).default(.3)})).default([])
});
async function main(){
 const planFile=process.argv[2];if(!planFile||planFile.startsWith('--'))throw new Error('Usage: npm run video:render -- clients/<client>/project.json [--prepare|--capture]');const planDir=path.dirname(path.resolve(planFile));const entry=path.relative(process.cwd(),path.join(planDir,'Root.tsx'));if(!fs.existsSync(entry))throw new Error(`No Root.tsx next to ${planFile}.`);
 const plan=planSchema.parse(JSON.parse(fs.readFileSync(planFile,'utf8')));
 if(listProjects().some(p=>['queued','exploring','analyzing','render_queued','narrating','rendering','login_open'].includes(p.status)))throw new Error('Another video job is active. Wait for it to finish.');
 const source=plan.sourceProject?getProject(plan.sourceProject):undefined;
 const id=crypto.randomUUID(),now=new Date().toISOString();fs.mkdirSync(dir(id),{recursive:true,mode:0o700});
 const p:Project={id,runnerPid:process.pid,createdAt:now,updatedAt:now,options:{name:plan.name,prompt:plan.brief,url:plan.website||source?.options.url||'',mode:'agent',format:plan.format,quality:plan.quality,voice:plan.voice,speed:plan.speed,stability:plan.stability,music:plan.music,permission:true,model:plan.model,style:plan.style,scale:plan.scale},status:'review',progress:0,message:'Preparing the agent-authored video.',assets:[],captures:[],scenes:plan.scenes,events:[],sounds:[],composition:{entry,id:'AgentVideo'}};
 const lock=path.join(ROOT,'agent-render.lock');let acquired=false;
 try{
  try{const pid=Number(fs.readFileSync(lock,'utf8'));process.kill(pid,0);throw new Error('Another agent render is active.');}catch(error){if(error instanceof Error&&error.message==='Another agent render is active.')throw error;}
  fs.writeFileSync(lock,String(process.pid),{mode:0o600});acquired=true;
  if(source){p.captures=source.captures;p.assets=source.assets;for(const name of new Set([...p.captures.flatMap(c=>[c.video,c.screenshot]),...p.assets.map(a=>a.file)]))fs.copyFileSync(file(source.id,name),file(id,name));
   if(source.options.voice===plan.voice&&source.options.speed===plan.speed&&source.options.stability===plan.stability&&source.options.model===plan.model&&source.options.style===plan.style&&source.options.mode!=='demo')for(const scene of p.scenes){const old=source.scenes.find(s=>s.id===scene.id&&s.narration===scene.narration);if(old?.audio&&fs.existsSync(file(source.id,old.audio))){fs.copyFileSync(file(source.id,old.audio),file(id,old.audio));scene.audio=old.audio;scene.subtitles=old.subtitles;}}
  }
  for(const input of plan.assets){const sourcePath=assetPath(input.file);const name=crypto.randomUUID()+path.extname(sourcePath).toLowerCase();fs.copyFileSync(sourcePath,file(id,name));const asset:Asset={id:input.id,file:name,name:path.basename(input.file),kind:input.kind};p.assets=[...p.assets.filter(a=>a.id!==asset.id),asset];}
  for(const cue of plan.sounds){const sourcePath=assetPath(cue.file);const info=await probe(sourcePath);if(!info.streams.some((s:{codec_type:string})=>s.codec_type==='audio'))throw new Error('Sound cue must contain audio.');const name=crypto.randomUUID()+path.extname(sourcePath).toLowerCase();fs.copyFileSync(sourcePath,file(id,name));p.sounds!.push({file:name,start:cue.start,duration:cue.duration||Number(info.format.duration),volume:cue.volume});}
  putProject(p);fs.writeFileSync(path.join(planDir,'last-project.txt'),id);
  if(process.argv.includes('--capture')){if(!p.options.url)throw new Error('A website is required for capture.');p.captures=await explore(p);patchProject(id,{captures:p.captures});update(id,'review','Capture ready for the agent.');console.log(JSON.stringify({id,captures:p.captures.map(c=>({id:c.id,title:c.title,url:c.url}))},null,2));return;}
  validateScenes(p,p.scenes);
  if(process.argv.includes('--narrate')){const scenes=await narrate(p);update(id,'review','Narration ready for the agent.');console.log(JSON.stringify({id,scenes:scenes.map(s=>({id:s.id,duration:s.duration}))},null,1));return;}
  if(process.argv.includes('--prepare')){console.log(JSON.stringify({id,prepared:true,scenes:p.scenes.length,assets:p.assets.length,sounds:p.sounds?.length}));return;}
  const scenes=await narrate(p);await render({...getProject(id),scenes});console.log(JSON.stringify({id,url:`http://127.0.0.1:3400/?video=${id}`,file:file(id,'final.mp4')}));
 }catch(error){let message=error instanceof Error?error.message:String(error);const settings=readSettings();for(const key of [settings.groqKey,settings.elevenKey])if(key)message=message.replaceAll(key,'[redacted]');if(fs.existsSync(file(id,'project.json'))){patchProject(id,{error:message});update(id,error instanceof LoginRequired?'login_required':'error',message);}throw new Error(message);
 }finally{if(fs.existsSync(file(id,'project.json')))patchProject(id,{runnerPid:undefined});if(acquired)fs.rmSync(lock,{force:true});}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
