import fs from 'node:fs';
import {getProject,patchProject} from '../lib/store';
import {render} from '../worker/render';
async function main(){for(const source of process.argv.slice(2)){const id=fs.readFileSync(source,'utf8').trim();const p=getProject(id);if(!p.scenes.every(s=>s.audio))throw new Error('Existing narration required.');patchProject(id,{cancel:false,error:undefined});await render(getProject(id));console.log('Rendered with existing narration:',id);}}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
