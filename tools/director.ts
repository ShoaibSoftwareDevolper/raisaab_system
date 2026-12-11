import fs from 'node:fs';
import path from 'node:path';
import {STYLES,styleById,applyStyle,validateDirection,designSounds} from '../remotion/director/compile';
import type {ReelSpec} from '../remotion/reel/spec';
const [cmd,...args]=process.argv.slice(2);
try {
 if(cmd==='styles') console.log(JSON.stringify({styles:args[0]?[styleById(args[0])]:STYLES}));
 else if(cmd==='style'||cmd==='style-check'){
  const dir=path.resolve(args[0]),file=path.join(dir,'reel.json');
  const spec=JSON.parse(fs.readFileSync(file,'utf8')) as ReelSpec;
  if(cmd==='style'){
   const preset=styleById(args[1]);spec.editStyle={id:preset.id,intensity:'balanced'};
   if(args.includes('--use-defaults')){
    // Preserve authored times, copy, asset choices and explicit camera moves.
    spec.camera={framing:spec.camera?.framing,moves:spec.camera?.moves};delete spec.motion;
    spec.bigwords?.forEach(b=>delete b.style);spec.gallery?.forEach(g=>delete g.tone);
    // Keep the authored decision to enable/disable automatic sound when resetting style defaults.
    spec.audio.design=spec.audio.design?.enabled===undefined?undefined:{enabled:spec.audio.design.enabled};
   }
  }
  const compiled=applyStyle(spec),edl=JSON.parse(fs.readFileSync(path.join(dir,'edl.json'),'utf8'));
  const result=validateDirection(compiled,edl.words,edl.duration);
  for(const g of compiled.graphics??[])if(g.src&&!fs.existsSync(path.resolve('public',g.src)))result.errors.push(`Missing graphic: ${g.src}`);
  const plan=JSON.parse(fs.readFileSync(path.join(dir,'project.json'),'utf8'));
  if((compiled.scenes?.length||compiled.walls?.length&&compiled.wallMode!=='top')&&!plan.assets?.some((a:{id:string})=>a.id==='person'))result.errors.push('Behind-subject layers require a project asset with id person.');
  let backup:string|undefined;
  if(args.includes('--write')){
   if(result.errors.length)throw new Error(result.errors.join('; '));
   backup=file+'.before-style-'+Date.now();fs.copyFileSync(file,backup,fs.constants.COPYFILE_EXCL);
   fs.writeFileSync(file,JSON.stringify(spec,null,2)+'\n');
  }
  console.log(JSON.stringify({style:spec.editStyle??null,written:args.includes('--write'),backup,...result,soundCues:designSounds(compiled,edl.words,edl.duration,edl.segments),effective:{motion:compiled.motion,camera:compiled.camera,headlines:compiled.bigwords?.map(b=>b.style),panels:compiled.gallery?.map(g=>g.tone)},note:'Style changes preserve scene copy, timing and assets. --use-defaults also replaces per-scene look overrides.'}));
  if(result.errors.length)process.exitCode=1;
 } else throw new Error('Use styles [id], style REEL ID [--use-defaults] [--write], or style-check REEL');
} catch(error){console.log(JSON.stringify({error:error instanceof Error?error.message:String(error)}));process.exitCode=1;}
