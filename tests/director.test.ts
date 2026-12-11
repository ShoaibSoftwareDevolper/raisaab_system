import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,applyStyle,validateDirection,designSounds} from '../remotion/director/compile';
import {cameraPose,graphicPose,envelope,transitionPulse} from '../remotion/director/motion';
import type {ReelSpec} from '../remotion/reel/spec';
const base:ReelSpec={brand:{font:{family:'Inter',files:[['Inter.ttf','100 900']]},accent:'#E4B430',text:'#fff'},audio:{voice:'voice'}};
const words=[{text:'reveal',start:2,end:2.5}];
test('all seven styles compile; explicit art direction survives; old specs remain untouched',()=>{
 assert.equal(applyStyle(base),base);
 for(const s of STYLES){const input:ReelSpec={...base,editStyle:{id:s.id},bigwords:[{at:1,until:3,lines:[['Real text','text',100]]}],gallery:[{at:4,until:7,cards:[]}]};
  const before=JSON.stringify(input),result=applyStyle(input);
  assert.equal(result.bigwords?.[0].style,s.defaults.headline);assert.equal(result.gallery?.[0].tone,s.defaults.tone);
  assert.equal(JSON.stringify(input),before);assert.equal(validateDirection(result,words,10).errors.length,0);
 }
 assert.equal(applyStyle({...base,editStyle:{id:'clean-explainer'},gallery:[{at:1,until:3,tone:'black',cards:[]}]}).gallery?.[0].tone,'black');
 assert.throws(()=>applyStyle({...base,editStyle:{id:'invented'}}),/Unknown editing style/);
});
test('camera and graphics are deterministic for backwards seeks and return to neutral at cue edges',()=>{
 const moves=[{a:1,b:5,zoom:1.15,x:30,ramp:.8}],g={a:1,b:5,entrance:'rise',tilt:12,float:8,drift:[12,0] as [number,number]};
 const a=cameraPose(2,moves),b=graphicPose(2,g);cameraPose(4,moves);graphicPose(0,g);
 assert.deepEqual(cameraPose(2,moves),a);assert.deepEqual(graphicPose(2,g),b);
 for(const t of [0,1,5,6])assert.equal(cameraPose(t,moves).zoom,1);
 assert.equal(envelope(1,1,5),0);assert.equal(envelope(5,1,5),0);
 assert.equal(transitionPulse(2,2,.5),1);
});
test('direction checks catch face collisions, out-of-bounds camera pans and overlapping cues',()=>{
 const s:ReelSpec={...base,camera:{moves:[{at:1,until:4,zoom:1.1,x:300},{at:3,until:5,zoom:1.1}]},graphics:[{id:'bad',kind:'object',src:'../secret.png',at:1,until:2,x:300,y:300,w:300,h:300}]};
 const {errors}=validateDirection(s,words,10);
 assert.ok(errors.some(x=>x.includes('overlapping')));assert.ok(errors.some(x=>x.includes('crop coverage')));assert.ok(errors.some(x=>x.includes('face zone')));assert.ok(errors.some(x=>x.includes('relative')));
});
test('sound choreography prioritizes transitions and respects manual cues and spacing',()=>{
 const spec:ReelSpec={...base,audio:{voice:'voice',design:{enabled:true,cooldown:.7},sfx:[{asset:'manual',at:5,v:.2}]},transitions:[{at:'reveal',kind:'focus'}],gallery:[{at:2.1,until:4,cards:[]},{at:5.1,until:7,cards:[]}]};
 const cues=designSounds(spec,words,10);assert.equal(cues.length,1);assert.equal(cues[0].asset,'@cut');assert.equal(cues[0].t,2);
});

test('resetting style defaults preserves an authored opt-out of automatic sound',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'director-sound-choice-'));
 try{
  const spec:ReelSpec={...base,editStyle:{id:'clean-explainer'},audio:{voice:'voice',design:{enabled:false},sfx:[{asset:'manual',at:5,v:.06}]},bigwords:[{at:1,until:3,lines:[['Real text','text',100]]}]};
  fs.writeFileSync(path.join(dir,'reel.json'),JSON.stringify(spec));
  fs.writeFileSync(path.join(dir,'edl.json'),JSON.stringify({words,duration:10,segments:[]}));
  fs.writeFileSync(path.join(dir,'project.json'),JSON.stringify({assets:[]}));
  const raw=execFileSync(process.execPath,['--import','tsx','tools/director.ts','style',dir,'clean-explainer','--use-defaults','--write'],{encoding:'utf8',maxBuffer:1024*1024});
  const result=JSON.parse(raw.trim());
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.soundCues,[]);
  const saved=JSON.parse(fs.readFileSync(path.join(dir,'reel.json'),'utf8')) as ReelSpec;
  assert.equal(saved.audio.design?.enabled,false);assert.deepEqual(saved.audio.sfx,spec.audio.sfx);
  assert.ok(fs.existsSync(result.backup));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('focus blur can be subtle but rejects invalid strengths',()=>{
 assert.deepEqual(validateDirection({...base,transitions:[{at:2,kind:'focus',duration:.22,blur:3.5}]},words,10).errors,[]);
 assert.ok(validateDirection({...base,transitions:[{at:2,kind:'focus',blur:-1}]},words,10).errors.some(x=>x.includes('blur')));
});

test('centred framing is shared and validated without changing cue timing',async()=>{
 const {framedPose}=await import('../remotion/director/motion');
 assert.deepEqual(framedPose({zoom:1.12,x:-32,y:-75},{zoom:1.05,x:0,y:0}),{zoom:1.12*1.05,x:-32,y:-75});
 assert.deepEqual(framedPose(undefined,{zoom:1.05,x:4,y:6}),{zoom:1.05,x:4,y:6});
 assert.deepEqual(validateDirection({...base,camera:{framing:{zoom:1.12,x:-32,y:-75}}},words,10).errors,[]);
 assert.ok(validateDirection({...base,camera:{framing:{zoom:1.01,x:-32}}},words,10).errors.some(x=>x.includes('framing')));
});
