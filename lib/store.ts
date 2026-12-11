import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {Project,Settings} from './types';
export const ROOT=process.env.FRAMEFLOW_DATA_DIR||path.join(process.cwd(),'data');
export function init(){fs.mkdirSync(path.join(ROOT,'projects'),{recursive:true,mode:0o700});fs.chmodSync(ROOT,0o700);}
export function safeId(id:string){if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))throw new Error('Invalid identifier');return id;}
export function dir(id:string){init();return path.join(ROOT,'projects',safeId(id));}
export function file(id:string,name:string){if(path.basename(name)!==name||name.startsWith('.'))throw new Error('Invalid filename');return path.join(dir(id),name);}
export function atomic(target:string,value:unknown){fs.mkdirSync(path.dirname(target),{recursive:true,mode:0o700});const temp=target+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(temp,JSON.stringify(value,null,2),{mode:0o600});fs.renameSync(temp,target);}
export function getProject(id:string):Project {return JSON.parse(fs.readFileSync(path.join(dir(id),'project.json'),'utf8'));}
export function putProject(p:Project){p.updatedAt=new Date().toISOString();atomic(path.join(dir(p.id),'project.json'),p);return p;}
export function patchProject(id:string,patch:Partial<Project>){return putProject({...getProject(id),...patch});}
export function update(id:string,status:Project['status'],message:string,progress?:number){const p=getProject(id);return patchProject(id,{status,message,progress:progress??p.progress,events:[...p.events,{time:new Date().toISOString(),text:message}].slice(-100)});}
export function listProjects():Project[]{init();return fs.readdirSync(path.join(ROOT,'projects')).flatMap(id=>{try{return [getProject(id)];}catch{return [];}}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}
function master(){init();const p=path.join(ROOT,'.master-key');if(!fs.existsSync(p)){try{fs.writeFileSync(p,crypto.randomBytes(32),{flag:'wx',mode:0o600});}catch(e){if(!fs.existsSync(p))throw e;}}return fs.readFileSync(p);}
export function readSettings():Settings{const p=path.join(ROOT,'settings.enc');if(!fs.existsSync(p))return {groqKey:'',elevenKey:'',model:'qwen/qwen3.8-27b'};const b=fs.readFileSync(p);const cipher=crypto.createDecipheriv('aes-256-gcm',master(),b.subarray(0,12));cipher.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString());}
export function saveSettings(settings:Settings){const iv=crypto.randomBytes(12);const cipher=crypto.createCipheriv('aes-256-gcm',master(),iv);const body=Buffer.concat([cipher.update(JSON.stringify(settings)),cipher.final()]);const dest=path.join(ROOT,'settings.enc');fs.writeFileSync(dest+'.tmp',Buffer.concat([iv,cipher.getAuthTag(),body]),{mode:0o600});fs.renameSync(dest+'.tmp',dest);}
export function checkCancel(id:string){if(getProject(id).cancel)throw new Error('Cancelled. You can retry this project when ready.');}
