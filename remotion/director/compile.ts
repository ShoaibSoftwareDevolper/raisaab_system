import catalog from './styles.json';
import type {ReelSpec,Word} from '../reel/spec';
import {makeTime} from '../reel/spec';
export const STYLES=catalog.styles;
export function styleById(id:string){const s=STYLES.find(s=>s.id===id);if(!s)throw new Error(`Unknown editing style "${id}". Choose: ${STYLES.map(s=>s.id).join(', ')}`);return s;}
/** Defaults only. Existing explicit art direction always wins; no invented scenes or copy. */
export function applyStyle(input:ReelSpec):ReelSpec{
 if(!input.editStyle)return input;
 const s=styleById(input.editStyle.id),k={subtle:.65,balanced:1,bold:1.25}[input.editStyle.intensity??'balanced'];
 return {...input,
  motion:{enter:s.defaults.enter,exit:s.defaults.exit,ease:s.defaults.ease,galleryIn:s.defaults.enter,galleryOut:s.defaults.exit,...input.motion},
  camera:{shots:[1],push:1+(s.defaults.zoom-1)*k,cutBlur:false,...input.camera},
  textShadow:input.textShadow??'crisp',
  bigwords:input.bigwords?.map(b=>({...b,style:b.style??s.defaults.headline as 'rise',})),
  gallery:input.gallery?.map(g=>({...g,tone:g.tone??s.defaults.tone as 'black'})),
  graphics:input.graphics?.map(g=>({enter:s.defaults.enter,exit:s.defaults.exit,ease:s.defaults.ease,entrance:'rise',...g})),
  audio:{...input.audio,design:{enabled:true,cooldown:s.sound.cooldown,volume:s.sound.volume*k,...input.audio.design}},
 };
}
export const SHARED_SFX:Record<string,string>={
 '@soft':'assets/audio/soft-whoosh.mp3','@click':'assets/audio/ui-pop.mp3','@bass':'assets/audio/bass-boom-hit.mp3','@cut':'assets/audio/bass-whoosh.mp3',
};
export function validateDirection(spec:ReelSpec,words:Word[],duration:number){
 const at=makeTime(words,duration),errors:string[]=[],warnings:string[]=[];
 if(spec.fps!==undefined&&(!Number.isFinite(spec.fps)||spec.fps<=0))errors.push('fps must be positive');
 if(spec.editStyle?.intensity&&!['subtle','balanced','bold'].includes(spec.editStyle.intensity))errors.push('Unknown style intensity');
 const ranges=(list:{at:unknown;until:unknown}[],name:string)=>list.map((m,i)=>{
  const a=at(m.at as number|string),b=at(m.until as number|string);
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||b>duration+.001)errors.push(`${name}[${i}]: require 0 <= at < until <= speech duration`);
  return {a,b};
 });
 for(const [key,n] of Object.entries(spec.motion??{}))if(key!=='ease'&&(typeof n!=='number'||!Number.isFinite(n)||n<=0))errors.push(`motion.${key}: positive duration required`);
 const framing=spec.camera?.framing;
 if(framing&&(!Number.isFinite(framing.zoom)||framing.zoom<1||framing.zoom>1.5||!Number.isFinite(framing.x??0)||!Number.isFinite(framing.y??0)||Math.abs(framing.x??0)>540*(framing.zoom-1)||Math.abs(framing.y??0)>960*(framing.zoom-1)))errors.push('camera.framing: invalid zoom or pan outside crop coverage');
 const camera=ranges(spec.camera?.moves??[],'camera.moves').sort((a,b)=>a.a-b.a);
 camera.forEach((m,i)=>{if(i&&m.a<camera[i-1].b)errors.push('camera.moves: overlapping cues are ambiguous');});
 spec.camera?.moves?.forEach(m=>{if(!Number.isFinite(m.zoom)||m.zoom<1||m.zoom>1.5)errors.push('camera.moves: zoom must be 1–1.5');
  const maxX=540*(m.zoom-1),maxY=960*(m.zoom-1);
  if(Math.abs(m.x??0)>maxX||Math.abs(m.y??0)>maxY)errors.push('camera.moves: pan exceeds crop coverage');});
 ranges(spec.graphics??[],'graphics');const ids=new Set<string>();
 for(const g of spec.graphics??[]){
  if(!['object','card','text','line','counter'].includes(g.kind))errors.push(`${g.id}: unknown graphic kind`);
  if([g.x,g.y,g.w,g.h].some(n=>!Number.isFinite(n)))errors.push(`${g.id}: finite geometry required`);
  if([g.enter,g.exit].some(n=>n!==undefined&&(!Number.isFinite(n)||n<=0)))errors.push(`${g.id}: positive animation durations required`);
  if(ids.has(g.id))errors.push(`Duplicate graphic id: ${g.id}`);ids.add(g.id);
  if(g.w<=0||g.h<=0||g.x<0||g.y<0||g.x+g.w>1080||g.y+g.h>1920)errors.push(`${g.id}: graphic is outside the canvas`);
  if(['object','card'].includes(g.kind)&&!g.src)errors.push(`${g.id}: image src is required`);
  if(g.src&&(/(^\/|\.\.|^[a-z]+:)/i.test(g.src)))errors.push(`${g.id}: src must be relative to public/`);
  if(g.kind==='text'&&!g.text)errors.push(`${g.id}: text is required`);
  if(g.kind==='counter'&&!Number.isFinite(g.value))errors.push(`${g.id}: counter value must be finite`);
  if(!g.allowFaceOverlap&&g.x<830&&g.x+g.w>250&&g.y<1030&&g.y+g.h>220)errors.push(`${g.id}: overlaps the default speaker face zone; reposition or explicitly allow after inspection`);
 }
 for(const tr of spec.transitions??[]){if(tr.blur!==undefined&&(!Number.isFinite(tr.blur)||tr.blur<0||tr.blur>20))errors.push('transitions: blur must be 0–20 pixels');const t=at(tr.at),d=tr.duration??.5;if(!Number.isFinite(t)||t<0||t>=duration||!Number.isFinite(d)||d<=0||d>2)errors.push('transitions: invalid time or duration (0–2s)');}
 if(spec.editStyle?.id==='cinematic-depth'&&!spec.walls?.length)warnings.push('Depth style needs authored wall words and a person matte to show subject occlusion.');
 return {errors,warnings};
}
export function designSounds(spec:ReelSpec,words:Word[],duration:number,segments:{at:number}[]=[]){
 if(!spec.audio.design?.enabled)return [];
 const at=makeTime(words,duration),v=spec.audio.design.volume??.12,gap=spec.audio.design.cooldown??.7;
 const candidates=[
  ...(spec.transitions??[]).filter(x=>x.sound!==false).map(x=>({t:at(x.at),asset:'@cut',v,priority:3})),
  ...(spec.graphics??[]).filter(x=>x.sound!==false).map(x=>({t:at(x.at),asset:x.kind==='counter'?'@click':'@soft',v:v*.7,priority:1})),
  ...(!spec.audio.auto?.bigwordPop?(spec.bigwords??[]).map(x=>({t:at(x.at),asset:'@soft',v:v*.6,priority:1})):[]),
  ...(spec.gallery??[]).map(x=>({t:at(x.at),asset:'@soft',v,priority:2})),
 ].sort((a,b)=>b.priority-a.priority||a.t-b.t);
 const used=[...(spec.audio.sfx??[]).map(x=>at(x.at)),...(spec.audio.auto?.cutWhoosh?segments.filter((_,i)=>i>0&&i%spec.audio.auto!.cutWhoosh!.every===0).map(s=>s.at-.15):[]),...(spec.audio.auto?.sceneEnter?(spec.scenes??[]).map(s=>at(s.at as number|string)-.1):[])],result:typeof candidates=[];
 for(const c of candidates){if(c.t<0||c.t>=duration||used.some(t=>Math.abs(c.t-t)<gap))continue;used.push(c.t);result.push(c);}
 return result.sort((a,b)=>a.t-b.t);
}
