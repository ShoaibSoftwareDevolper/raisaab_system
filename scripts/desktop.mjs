import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const ready=async()=>{try{return (await fetch('http://127.0.0.1:3400/api/health',{signal:AbortSignal.timeout(1500)})).ok;}catch{return false;}};
if(!await ready()){fs.mkdirSync('data',{recursive:true,mode:0o700});const log=fs.openSync('data/app.log','a',0o600);const child=spawn(process.execPath,['scripts/start.mjs'],{cwd:root,detached:true,stdio:['ignore',log,log],env:{...process.env,PATH:path.dirname(process.execPath)+':'+process.env.PATH}});child.unref();for(let i=0;i<90;i++){if(await ready())break;await new Promise(r=>setTimeout(r,1000));}}
if(await ready()){const browser=spawn('xdg-open',['http://127.0.0.1:3400'],{detached:true,stdio:'ignore'});browser.unref();}else{console.error('Frameflow could not start. See data/app.log.');process.exitCode=1;}
