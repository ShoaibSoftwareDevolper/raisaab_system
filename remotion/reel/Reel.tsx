import React from 'react';
import {AbsoluteFill,Audio,Composition,Freeze,Img,OffthreadVideo,Sequence,cancelRender,continueRender,delayRender,interpolate,Easing,staticFile,useCurrentFrame} from 'remotion';
import gsap from 'gsap';
import type {VideoProps} from '../Film';
import {makeTime,type ReelSpec,type Word,type Time} from './spec';
import {Backdrop,Ring,House,Pillars,PainChart,Heart} from '../mg/scenes';
import {Couple,Family,ToonHouse,Burden,ToonHeart} from '../mg/cartoon';
import {Vignette} from '../mg/vector';
import {ImgArt} from './art';
import {applyStyle,validateDirection,designSounds,SHARED_SFX} from '../director/compile';
import {Graphics} from '../director/Graphics';
import {cameraPose,framedPose,eased,transitionPulse,clamp01} from '../director/motion';
import {fitTextSize, textWidth} from '../mg/typography';
import {captionWordAt} from './captions';
import {Overlays,GOLD_GRAD,setUIFont,GraphLight,type Overlay} from './explain';

// Data-driven talking-head reel: speaker video + motion-graphic scenes behind them (person matte on top),
// big words, captions, camera, brand outro, music levels and SFX, all from reel.json + edl.json.
// Plan assets (project.json ids): edit (cut video), person (alpha matte webm), voice, music, and SFX ids.

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const inOut=Easing.bezier(.45,0,.55,1),out=Easing.bezier(.16,1,.3,1),pop=Easing.bezier(.2,1.4,.4,1);
/** GSAP easing curves as pure functions (deterministic per frame; no DOM tweens needed). */
const ez=(name:string)=>gsap.parseEase(name) as (p:number)=>number;
const E={back:ez('back.out(2.2)'),expo:ez('expo.out'),power3:ez('power3.out')};
const p01=(t:number,a:number,d:number)=>Math.max(0,Math.min(1,(t-a)/d));

type Edl={duration:number;segments:{in:number;out:number;at:number}[];words:Word[]};
const SCENE_TIMES:Record<string,[string,string][]>={ // spec key → component prop
 rings:[['at','a'],['break','brk'],['until','b']],house:[['at','a'],['break','brk'],['until','b']],
 pillars:[['at','a'],['press','press'],['until','b']],chart:[['at','a'],['peak','peak'],['numb','numb'],['until','b']],
 heart:[['at','a'],['crack','crack'],['dim','dim'],['heal','heal'],['until','b']],
 // 2D cartoon "imagination" scenes (remotion/mg/cartoon.tsx); a key ending in ? is optional
 couple:[['at','a'],['break','brk'],['until','b']],family:[['at','a'],['part','part'],['until','b']],toonhouse:[['at','a'],['break','brk'],['until','b']],
 burden:[['at','a'],['load','load'],['until','b'],['numb?','numb']],toonheart:[['at','a'],['crack','crack'],['dim','dim'],['heal','heal'],['until','b']]};
const SCENE_COMP:Record<string,React.FC<any>>={rings:Ring,house:House,pillars:Pillars,chart:PainChart,heart:Heart,couple:Couple,family:Family,toonhouse:ToonHouse,burden:Burden,toonheart:ToonHeart};

export function makeReel(input:ReelSpec,edl:Edl){
 const spec=applyStyle(input);
 const validation=validateDirection(spec,edl.words,edl.duration);
 if(validation.errors.length)throw new Error(validation.errors.join('\n'));
 const FPS=spec.fps??30,T=(s:number)=>Math.round(s*FPS),SPEECH_END=edl.duration;
 // local ASR can return zero-length words; give every word at least 50 ms so time ranges stay increasing
 const W=edl.words.map(w=>w.end-w.start<.05?{...w,end:w.start+.05}:w);
 const at=makeTime(W,SPEECH_END),END=spec.end,OUTRO=spec.outro?.dur??(END?END.hold+(END.logo?.hold??0):0),TOTAL=Math.round((SPEECH_END+OUTRO)*FPS)/FPS,
  VEND=END?SPEECH_END+END.hold:TOTAL;   // picture end (before the end logo)
 // ending fade window. With end.slow the fade runs to the last frame while the shot keeps moving (speed ramp, no freeze)
 const FADE0=END?(END.slow?VEND-END.fade:SPEECH_END-.15):0,FADE1=END?FADE0+END.fade:0;
 const SH=spec.textShadow??'crisp',ACC=spec.brand.accent,TXT=spec.brand.text,FONT=`"${spec.brand.font.family}", sans-serif`;
 const col=(c:string)=>c==='accent'?ACC:c==='text'?TXT:c;

 // ---- resolve every time once (an unknown phrase fails the render immediately)
 const BIG=(spec.bigwords??[]).map(b=>({...b,a:at(b.at),b:at(b.until),y:b.y??1060,style:b.style??'stack'}));
 if(spec.brand.uiFont)setUIFont(spec.brand.uiFont);
 {const L=spec.bigTiming?.lead??0,MIN=spec.bigTiming?.min??0;   // shift entrances earlier, enforce a minimum on-screen time without overlapping the next word
  BIG.sort((x,y)=>x.a-y.a).forEach((B,i)=>{B.a-=L;const nx=BIG[i+1]?BIG[i+1].a-L-.05:Infinity;B.b=Math.min(Math.max(B.b,B.a+MIN),nx);});}
 const SC=(spec.scenes??[]).map(s=>{const keys=SCENE_TIMES[s.preset];if(!keys)throw new Error('reel.json: unknown scene preset '+s.preset);
  const props:Record<string,number|boolean>={};for(const [k0,p] of keys){const opt=k0.endsWith('?'),k=opt?k0.slice(0,-1):k0;if(s[k]===undefined){if(opt)continue;throw new Error(`reel.json: scene ${s.preset} needs "${k}"`);}props[p]=at(s[k] as Time);}
  for(const [k,v] of Object.entries(s))if(typeof v==='boolean')props[k]=v;   // flags such as pain:true
  return {preset:s.preset,props:props as Record<string,number>,glow:s.glow,after:s.glowAfter?{t:at(s.glowAfter.at),color:s.glowAfter.color}:null};});
 const bigAt=(t:number)=>BIG.find(B=>t>=B.a-.02&&t<B.b);
 const TK=new Set(['at','until','dimAt','fillAt','todayAt','tomorrowAt','separateAt','rebuildAt']);
 const R=(v:unknown):unknown=>Array.isArray(v)?v.map(R):v&&typeof v==='object'?Object.fromEntries(Object.entries(v as Record<string,unknown>).map(([k,x])=>[k,TK.has(k)?at(x as Time):R(x)])):v;
 const OV=(spec.overlays??[]).map(o=>R(o) as Overlay);
 const inCut=(t:number)=>OV.some(o=>o.type==='bars'&&t>=o.at&&t<o.until);
 // ---- push-back gallery
 const GAL=(spec.gallery??[]).map(g=>({...g,a:at(g.at),b:at(g.until),S:g.scale??.6,brk:g.breakAt!==undefined?at(g.breakAt):null,chartR:g.chart?{...g.chart,series:g.chart.series.map(x=>({...x,at:at(x.at)}))}:null,cards:g.cards.map(c=>({...c,t0:at(c.at),ts:c.scaleAt!==undefined?at(c.scaleAt):null,te:c.until!==undefined?at(c.until):null})),boardR:(g.board??[]).map(b=>({...b,t0:at(b.at)}))}));
 const GR=(spec.graphics??[]).map(g=>({...g,a:at(g.at),b:at(g.until)}));
 const TRANS=(spec.transitions??[]).map(c=>({...c,a:at(c.at),duration:c.duration??.5}));
 const MOVES=(spec.camera?.moves??[]).map(c=>({...c,a:at(c.at),b:at(c.until)}));
 const AUTO_SOUNDS=designSounds(spec,W,SPEECH_END,edl.segments);
 const WALLS=(spec.walls??[]).map(w=>({...w,a:at(w.at),b:at(w.until)}));
 const wallOn=(t:number)=>WALLS.some(w=>t>=w.a-.15&&t<w.b+.2);
 const TONES:Record<string,string>={teal:'radial-gradient(120% 85% at 50% 28%,#1f5d54 0%,#13433c 55%,#0c2f2a 100%)',white:'linear-gradient(180deg,#fbfaf7 0%,#efece6 100%)',
  cream:'linear-gradient(180deg,#efebe4 0%,#ddd6cb 100%)',black:'radial-gradient(120% 80% at 50% 32%,#1d1d20 0%,#0e0e10 58%,#050506 100%)',blackboard:'radial-gradient(130% 90% at 45% 35%,#222224 0%,#141416 58%,#09090a 100%)',board:'radial-gradient(130% 90% at 45% 35%,#3b5a48 0%,#2b4536 55%,#1f3328 100%)'};
 const HANDF="'Caveat', cursive",SILVER='linear-gradient(180deg,#ffffff 0%,#f4f4f4 42%,#b8b8bc 100%)';   // gradient type (reference A): silver for white words, gold for accent
 const BW=(spec.bw??[]).map(w=>({a:at(w.at),b:at(w.until)}));
 const bwAt=(t:number)=>Math.max(0,...BW.map(w=>Math.min(interpolate(t,[w.a,w.a+.4],[0,1],clamp),interpolate(t,[w.b-.5,w.b],[1,0],clamp))));
 const ease3=ez(spec.motion?.ease??'power3.inOut');
 const GI=spec.motion?.galleryIn??.75,GO=spec.motion?.galleryOut??.65;
 const galAt=(t:number)=>{for(const g of GAL){if(t>=g.a-.01&&t<g.b+GO+.05){const k=Math.min(ease3(Math.min(1,(t-g.a)/GI)),1-ease3(Math.max(0,Math.min(1,(t-(g.b-.05))/GO))));return {g,k:Math.max(0,k)};}}return null;};
 const SLOT:Record<string,{x:number;y:number;w:number;h:number;dx:number;dy:number;r:number}>={
  tl:{x:40,y:120,w:470,h:360,dx:-700,dy:-100,r:-3},tr:{x:570,y:150,w:470,h:360,dx:700,dy:-100,r:3},
  bl:{x:28,y:1330,w:420,h:320,dx:-700,dy:120,r:3},br:{x:632,y:1300,w:420,h:320,dx:700,dy:120,r:-3},top:{x:150,y:110,w:780,h:400,dx:0,dy:-600,r:0}};
 function GalleryCards({t,asset,layer='front'}:{t:number;asset:(id:string)=>string;layer?:'front'|'back'}){const G=galAt(t);if(!G)return null;const {g}=G;const out=ease3(Math.max(0,Math.min(1,(t-(g.b-.05))/.55)));
  const bwk=bwAt(t),ZL='polygon(0 0,50% 0,56% 22%,45% 45%,55% 66%,46% 84%,51% 100%,0 100%)',ZR='polygon(50% 0,100% 0,100% 100%,51% 100%,46% 84%,55% 66%,45% 45%,56% 22%)';
  return <>{layer==='front'&&g.chartR&&<GraphLight series={g.chartR.series} t={t} k={G.k} title={g.chartR.title} xLabels={g.chartR.xLabels}/>}{g.cards.map((c,i)=>{if(t<c.t0-.02||(!!c.object!==(layer==='back')))return null;const S0=SLOT[c.slot],q=E.back(Math.min(1,(t-c.t0)/.65)),f=Math.min(1,(t-c.t0)/.3),kb=Math.min(1,(t-c.t0)/Math.max(1,g.b-c.t0));
   if(g.brk!==null&&t>=g.brk){const u=t-g.brk-i*.06,cr=Math.max(0,Math.min(1,u/.22)),v=Math.max(0,u-.22);if(v>1.3)return null;   // crack → split → fall
    const img=<div style={{width:'100%',height:'100%',borderRadius:22,overflow:'hidden'}}><Img src={staticFile(c.src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${1.06+.08*kb})`,filter:`grayscale(${bwk})${(c.blur??g.photoBlur)?` blur(${c.blur??g.photoBlur}px)`:''}`}}/></div>;
    const dir=c.slot==='tl'||c.slot==='bl'?-1:c.slot==='top'?0:1;   // pieces fall outward, away from the speaker's face
    const half=(clip:string,side:number)=><div style={{position:'absolute',inset:0,padding:9,background:'#fbf8f3',borderRadius:30,clipPath:clip,boxShadow:'0 22px 46px rgba(0,0,0,.32)',
     transform:`translate(${(dir*(110*v+260*v*v))+side*22*v}px,${700*v*v}px) rotate(${(dir+side*.6)*(14*v+26*v*v)}deg)`,transformOrigin:side<0?'0% 100%':'100% 100%',opacity:1-Math.max(0,(v-.7)/.6)}}>{img}</div>;
    return <div key={i} style={{position:'absolute',left:S0.x,top:S0.y,width:S0.w,height:S0.h,transform:`rotate(${c.rot??S0.r}deg)`}}>
     {half(ZL,-1)}{half(ZR,1)}
     {v<.05&&<svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'100%'}}><path d="M50 0 L56 22 L45 45 L55 66 L46 84 L51 100" fill="none" stroke="#fff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-cr} style={{strokeWidth:5}}/></svg>}
    </div>;}
   const dx=S0.dx*((1-q)+out),dy=S0.dy*((1-q)+out),r=(c.rot??S0.r)+(1-q)*S0.r*3;
   const ex=c.te!==null?ease3(Math.max(0,Math.min(1,(t-c.te)/.55))):0;if(ex>=1)return null;
   const blurPx=c.blur??g.photoBlur??0;
   if(c.pill){const k=Math.min(1,q),ck=Math.max(0,Math.min(1,(t-c.t0-.25)/.4));   // reference B: white pill with a gold tick, slides in
    return <div key={i} style={{position:'absolute',left:c.x??90,top:c.y??120,display:'flex',alignItems:'center',gap:18,padding:'16px 36px 16px 16px',borderRadius:999,background:'rgba(255,255,255,.96)',
     boxShadow:'0 14px 34px rgba(60,40,10,.16), inset 0 1px 0 #fff',opacity:f*(1-out)*(1-ex),transform:`translateX(${(1-k)*-70}px) scale(${.94+.06*k})`,filter:`blur(${(1-Math.min(1,(t-c.t0)/.4))*8}px)`}}>
     <svg width="52" height="52" viewBox="0 0 54 54"><circle cx="27" cy="27" r="25" fill="#E9A913"/><path d="M15 28l8 8 16-17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-ck}/></svg>
     <div style={{fontFamily:FONT,fontWeight:800,fontSize:46,letterSpacing:'-.01em',color:'#1f1f24',whiteSpace:'nowrap'}}>{c.pill}</div></div>;}
   if(c.object){const sz=400,bob=Math.sin((t-c.t0)*1.5+i)*8,L0=c.slot.endsWith('l')?14:1080-sz-6,T0=c.slot.startsWith('t')?70:1505;   // tucked behind the speaker card's corner
    return <div key={i} style={{position:'absolute',left:L0,top:T0,width:sz,height:sz,opacity:f*(1-out)*(1-ex),
     transform:`translate(${dx}px,${dy+bob-24*ex}px) scale(${.9+.1*Math.min(1,q)})`,filter:`blur(${(1-Math.min(1,(t-c.t0)/.5))*10}px)`}}>
     <Img src={staticFile(c.src)} style={{width:'100%',height:'100%',objectFit:'contain',filter:`drop-shadow(0 22px 26px rgba(60,40,10,.28))${bwk>0?` grayscale(${bwk})`:''}`}}/>
     {c.label&&(()=>{const lk=Math.max(0,Math.min(1,(t-c.t0-.45)/.45));return <div style={{position:'absolute',...(c.slot.endsWith('l')?{left:10}:{right:10}),...(c.slot.startsWith('t')?{top:6}:{bottom:70}),transform:`translateY(${(1-lk)*16}px)`,opacity:lk,padding:'10px 26px',borderRadius:999,background:'#1f1f24',color:'#fff',fontFamily:FONT,fontWeight:800,fontSize:34,whiteSpace:'nowrap',boxShadow:'0 10px 24px rgba(0,0,0,.22)'}}>{c.label}</div>;})()}</div>;}
   if(c.video){
    return <div key={i} style={{position:'absolute',left:S0.x,top:S0.y,width:S0.w,height:S0.h,padding:9,background:'#fbf8f3',borderRadius:30,boxShadow:'0 22px 46px rgba(0,0,0,.28)',
     opacity:f*(1-out)*(1-ex),transform:`translate(${dx}px,${dy-30*ex}px) rotate(${r}deg) scale(${1-.04*ex})`}}>
     <div style={{width:'100%',height:'100%',borderRadius:22,overflow:'hidden'}}><Sequence from={T(c.t0)} layout="none"><OffthreadVideo src={asset(c.src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:bwk>0?`grayscale(${bwk})`:undefined}}/></Sequence></div></div>;}
   if(c.icon){const sz=Math.min(S0.w,S0.h),bob=Math.sin((t-c.t0)*1.7+i*1.3)*7,sk=c.ts!==null?1+((c.scaleTo??1)-1)*ease3(Math.max(0,Math.min(1,(t-c.ts)/.9))):1;
    return <div key={i} style={{position:'absolute',left:S0.x+(S0.w-sz)/2,top:S0.y+(S0.h-sz)/2,width:sz,height:sz,opacity:f*(1-out),transform:`translate(${dx}px,${dy+bob}px) rotate(${r*.6}deg) scale(${(.9+.1*Math.min(1,q))*sk})`}}>
     <div style={{position:'absolute',inset:0,borderRadius:64,background:'linear-gradient(155deg,rgba(255,255,255,.95),rgba(255,255,255,.62) 55%,rgba(255,255,255,.82))',border:'2px solid rgba(255,255,255,.98)',
      boxShadow:'0 26px 60px rgba(70,50,20,.20), 0 4px 12px rgba(70,50,20,.08), inset 0 2px 0 #fff, inset 0 -14px 30px rgba(120,100,70,.08)'}}/>
     <Img src={staticFile(c.src)} style={{position:'absolute',left:'9%',top:'7%',width:'82%',height:'82%',objectFit:'contain',transform:`translateY(${-bob*.6}px)`,filter:`drop-shadow(0 16px 18px rgba(60,40,10,.22))${bwk>0?` grayscale(${bwk})`:''}`}}/></div>;}
   return <div key={i} style={{position:'absolute',left:S0.x,top:S0.y,width:S0.w,height:S0.h,padding:9,background:'#fbf8f3',borderRadius:30,boxShadow:'0 22px 46px rgba(0,0,0,.32)',
    opacity:f*(1-out)*(1-ex),transform:`translate(${dx}px,${dy-30*ex}px) rotate(${r}deg)`}}>
    <div style={{width:'100%',height:'100%',borderRadius:22,overflow:'hidden'}}><Img src={staticFile(c.src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${1.06+.08*kb})`,filter:(bwk>0?`grayscale(${bwk}) `:'')+(blurPx?`blur(${blurPx}px)`:'')||undefined}}/></div></div>;})}</>;}

 // ---- fonts
 let fontsReady:Promise<void>|null=null;
 const fontList=[...spec.brand.font.files.map(([f,w])=>({family:spec.brand.font.family,file:f,weight:w})),...(spec.brand.extraFonts??[])];
 const loadFonts=()=>fontsReady??=Promise.all(fontList.map(F=>new FontFace(F.family,`url(${staticFile('assets/fonts/'+F.file)})`,{weight:String(F.weight)}).load().then(x=>{document.fonts.add(x);}))).then(()=>undefined);
 function useFonts(){
  const [h]=React.useState(()=>delayRender('reel fonts',{timeoutInMilliseconds:90000}));
  const [ready,setReady]=React.useState(false);
  React.useEffect(()=>{let active=true;loadFonts().then(()=>{if(active)setReady(true);},e=>{if(active)cancelRender(e);});return ()=>{active=false;};},[]);
  // Release only after the correctly measured typography has committed.
  React.useLayoutEffect(()=>{if(ready)continueRender(h);},[ready,h]);
  return ready;
 }

 // ---- big words (front layer, on the chest)
 const BIGF=spec.brand.bigFont?`'${spec.brand.bigFont}', ${FONT}`:FONT;
 function BigWords({t}:{t:number}){const B=bigAt(t);if(!B)return null;
  const o=interpolate(t,[B.b-.2,B.b],[1,0],clamp),art=B.art,right=B.artSide==='right';
  const behind=spec.artMode==='behind',asz=behind?470:470,ax=behind?540-asz/2:right?590:20,ay=behind?Math.max(1045,B.y-15):B.y-50,ao=interpolate(t,[B.b-.3,B.b],[1,0],clamp)*(behind?spec.artOpacity??.5:1);
  return <>{art&&(typeof art==='string'?<Vignette name={art} id={'v'+BIG.indexOf(B)} t={t-B.a} x={ax} y={ay} size={asz} out={ao}/>
   :<ImgArt art={art} t={t-B.a} dur={B.b-B.a} x={ax} y={ay} size={asz} opacity={ao}/>)}
  <div style={{position:'absolute',left:art&&!behind&&!right?500:art&&!behind?20:0,right:art&&!behind&&right?500:art&&!behind?20:0,top:art&&!behind?B.y+40:B.y+(Math.max(B.y,1215)-B.y)*(galAt(t)?.k??0),display:'flex',flexDirection:'column',alignItems:'center',opacity:Math.min(p01(t,B.a+(art?.15:0),.25),o)}}>
   {B.lead&&<div style={{alignSelf:'stretch',display:'flex',justifyContent:'space-between',padding:'0 60px',marginBottom:4}}>{B.lead.map((l,i)=>{const q=p01(t,B.a+.04*i,.35);
    return <div key={i} style={{fontFamily:BIGF,fontWeight:600,fontSize:58,color:TXT,opacity:Math.min(1,q*1.5),transform:`translateX(${(1-E.expo(q))*(i?50:-50)}px)`,textShadow:SH==='none'?undefined:'0 2px 3px rgba(0,0,0,.45)'}}>{l}</div>;})}</div>}
   {B.lines.map(([s,c,requestedSize],i)=>{const size=fitTextSize(B.style==='ref'&&requestedSize>72?s.toUpperCase():s,requestedSize,art&&!behind?440:B.circle?850:960,B.style==='ref'&&requestedSize<=72?FONT:BIGF,B.style==='ref'&&requestedSize<=72?700:spec.brand.bigWeight??800);const q=p01(t,B.a+i*.12,B.style==='rise'?.6:.4);
    const kin=B.style==='kinetic',grad=kin&&c==='accent';
    const tr=kin?`scale(${.86+.14*E.expo(q)})`:B.style==='punch'?`scale(${.88+.12*E.back(q)})`:B.style==='rise'?`translateY(${(1-E.expo(q))*90}px)`:`scale(${.8+.2*pop(q)}) translateY(${(1-pop(q))*40}px)`;
    const blur=B.style==='stack'?0:(1-E.power3(q))*(kin?12:14);
    if(B.style==='ref'){const big=requestedSize>72,q2=p01(t,B.a+i*.16,.5),stk=B.strikeAt!==undefined&&i===B.lines.length-1?p01(t,at(B.strikeAt),.35):0,circ2=B.circle&&i===B.lines.length-1?p01(t,B.a+.5,.6):0;
     return <div key={i} style={{position:'relative',opacity:Math.min(1,q2*1.6)*(1-.45*stk),transform:`translateY(${(1-E.expo(q2))*36}px)`,filter:q2<.97?`blur(${(1-E.power3(q2))*10}px)`:undefined}}>
      <div style={big?{fontFamily:BIGF,fontWeight:spec.brand.bigWeight??800,fontSize:size,lineHeight:1.08,letterSpacing:'.01em',textTransform:'uppercase',whiteSpace:'nowrap',...(c==='accent'?{backgroundImage:GOLD_GRAD,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',filter:'drop-shadow(0 3px 3px rgba(0,0,0,.45))'}:col(c)===TXT?{backgroundImage:SILVER,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',filter:'drop-shadow(0 3px 3px rgba(0,0,0,.45))'}:{color:col(c),textShadow:'0 3px 4px rgba(0,0,0,.45)'})}
       :{fontFamily:FONT,fontWeight:700,fontSize:size,lineHeight:1.1,color:col(c),whiteSpace:'nowrap',textShadow:'0 2px 3px rgba(0,0,0,.5)',marginBottom:4}}>{s}</div>
      {stk>0&&<svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position:'absolute',left:'-4%',width:'108%',top:'30%',height:'40%',overflow:'visible'}}><path d="M2 12 Q50 6 98 9" stroke="#ff6b5b" strokeWidth={9} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-stk}/></svg>}
      {circ2>0&&<svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{position:'absolute',left:'-9%',top:'-22%',width:'118%',height:'144%',overflow:'visible',transform:'rotate(-2.5deg)'}}><path d="M9 23 C8 9 38 3 61 4 C86 5 97 12 96 21 C95 32 70 37 47 37 C21 37 4 31 6 20 C7 13 17 8 28 6" fill="none" stroke="#fff" strokeWidth={5.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-circ2}/></svg>}</div>;}
    const circ=B.circle&&i===B.lines.length-1?p01(t,B.a+.45,.6):0;   // reference A: a hand-drawn ring drawn around the key word
    return <div key={i} style={{position:'relative'}}>{circ>0&&<svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{position:'absolute',left:'-9%',top:'-26%',width:'118%',height:'148%',overflow:'visible',transform:'rotate(-2.5deg)'}}>
     <path d="M9 23 C8 9 38 3 61 4 C86 5 97 12 96 21 C95 32 70 37 47 37 C21 37 4 31 6 20 C7 13 17 8 28 6" fill="none" stroke="#fff" strokeWidth={5.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-circ} style={{filter:'drop-shadow(0 2px 3px rgba(0,0,0,.4))'}}/></svg>}
    <div style={{fontFamily:BIGF,fontWeight:spec.brand.bigWeight??800,fontSize:size,lineHeight:.88,letterSpacing:spec.brand.bigFont?'-.03em':'-.035em',color:col(c),whiteSpace:'nowrap',transform:tr,opacity:Math.min(1,q*1.6),filter:blur>.3?`blur(${blur}px)`:undefined,
     ...(grad?{backgroundImage:GOLD_GRAD,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',paddingBottom:'.16em',marginBottom:'-.16em',paddingTop:'.04em',filter:`${blur>.3?`blur(${blur}px) `:''}drop-shadow(0 3px 3px rgba(0,0,0,.45))`}:{}),
     textShadow:grad?undefined:SH==='soft'?(col(c)===ACC?`0 0 40px ${ACC}59,0 8px 30px rgba(0,0,0,.45)`:'0 8px 30px rgba(0,0,0,.5)'):SH==='none'?undefined:'0 2px 3px rgba(0,0,0,.4)'}}>{s}</div></div>;})}
  </div></>;}

 // ---- captions: one word at a time, key words in accent
 const cap=spec.captions??{},KEY=new Set((cap.key??[]).map(k=>k.toLowerCase().replace(/[^a-z0-9]/g,'')));
 const spell=(s:string)=>Object.entries(cap.spell??{}).reduce((x,[a,b])=>x.replace(new RegExp(a,'i'),b),s);
 // ---- reference A: huge condensed words behind the speaker (between the plate and the person matte)
 // Restrict lower-resolution subject colour to the text band; preserve the full-resolution face below it.
 const wallMatteClip=(t:number)=>{
  const active=WALLS.filter(w=>t>=w.a-.15&&t<w.b+.2);
  if(!active.length)return 'inset(0 0 100% 0)';
  const bounds=active.map(w=>{const size=fitTextSize(w.text.toUpperCase(),w.size??400,w.maxWidth??960,BIGF,spec.brand.bigWeight??800);return {top:(w.y??420)-size*.8,bottom:(w.y??420)+size*.8};});
  return `inset(${Math.max(0,Math.min(...bounds.map(b=>b.top)))}px 0 ${Math.max(0,1920-Math.max(...bounds.map(b=>b.bottom)))}px 0)`;
 };
 function Walls({t,top=false}:{t:number;top?:boolean}){return <>{WALLS.map((w,i)=>{if(t<w.a-.15||t>w.b+.2)return null;const k=ez('power3.out')(Math.max(0,Math.min(1,(t-w.a+.1)/.7))),o=Math.min(k,interpolate(t,[w.b-.15,w.b+.2],[1,0],clamp));
  const size=fitTextSize(w.text.toUpperCase(),w.size??(top?170:400),w.maxWidth??960,BIGF,spec.brand.bigWeight??800);   // top mode: in front, above the head, smaller
  return <AbsoluteFill key={i} style={{alignItems:'center',top:(w.y??420)-size*.55,height:size*1.2}}><div style={{fontFamily:BIGF,fontWeight:spec.brand.bigWeight??800,fontSize:size,lineHeight:1,letterSpacing:'.005em',textTransform:'uppercase',whiteSpace:'nowrap',
   backgroundImage:w.color==='accent'?GOLD_GRAD:SILVER,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',paddingBottom:'.06em',
   opacity:o*.96,transform:w.sharp?`translateY(${(1-k)*16}px)`:`scale(${1.1-.1*k+.02*Math.max(0,t-w.a)/3})`,filter:[!w.sharp&&k<.98?`blur(${(1-k)*14}px)`:'',SH!=='none'?'drop-shadow(0 2px 3px rgba(0,0,0,.5))':''].filter(Boolean).join(' ')||undefined}}>{w.text}</div></AbsoluteFill>;})}</>;}
 // ---- reference A: chalkboard drawings that write themselves
 function Chalkdust({frame=true}:{frame?:boolean}){return <svg width="1080" height="1920" style={{position:'absolute',inset:0,opacity:.22,mixBlendMode:'screen'}}><filter id="cdust"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 -.18"/></filter><rect width="1080" height="1920" filter="url(#cdust)"/>
  {frame&&<rect width="1080" height="1920" fill="none" stroke="#6b4a2c" strokeWidth="26" opacity=".9"/>}</svg>;}
 type BItem={t0:number;kind:string;x:number;y:number;w?:number;h?:number;x2?:number;y2?:number;text?:string;size?:number;color?:string};
 function Board({items,t,out}:{items:BItem[];t:number;out:number}){const C='#f3efe4';
  const dr=(a:number,d:number)=>ez('power2.inOut')(Math.max(0,Math.min(1,(t-a)/d)));
  return <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute',inset:0,opacity:1-out,overflow:'visible'}}>
   <defs><filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter></defs>
   <g filter="url(#chalk)" fill="none" strokeLinecap="round" strokeLinejoin="round">
   {items.map((b,i)=>{if(t<b.t0)return null;const c=b.color??C,sw=5;
    const path=(d:string,a:number,du:number,extra:object={})=><path d={d} stroke={c} strokeWidth={sw} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-dr(a,du)} {...extra}/>;
    const write=(x:number,y:number,txt:string,size:number,a:number,anchor:'start'|'middle'='middle')=>{const du=Math.max(.35,txt.length*.045),k=dr(a,du);
     const available=anchor==='middle'?Math.min(b.w??960,960)-30:1020-x;
     size=fitTextSize(txt,size,available,HANDF,700);
     const wEst=textWidth(txt,size,HANDF,700);const x0=anchor==='middle'?x-wEst/2:x;
     return <g><clipPath id={`bw${i}`}><rect x={x0-10} y={y-size} width={(wEst+30)*k} height={size*1.5}/></clipPath>
      <text x={x} y={y} textAnchor={anchor} fontFamily={HANDF} fontWeight={700} fontSize={size} fill={c} stroke="none" clipPath={`url(#bw${i})`}>{txt}</text></g>;};
    const w=b.w??360,h=b.h??130,sz=b.size??62;
    if(b.kind==='box')return <g key={i}>{path(`M${b.x+8} ${b.y+4} L${b.x+w-4} ${b.y} L${b.x+w} ${b.y+h-6} L${b.x+3} ${b.y+h} Z`,b.t0,.55)}{b.text&&write(b.x+w/2,b.y+h/2+sz*.34,b.text,sz,b.t0+.35)}</g>;
    if(b.kind==='text')return <g key={i}>{write(b.x,b.y,b.text??'',sz,b.t0,'start')}</g>;
    if(b.kind==='underline')return <g key={i}>{path(`M${b.x} ${b.y} Q${b.x+w/2} ${b.y+8} ${b.x+w} ${b.y-4}`,b.t0,.4)}</g>;
    if(b.kind==='arrow'){const x2=b.x2??b.x+200,y2=b.y2??b.y,ang=Math.atan2(y2-b.y,x2-b.x),L=26;
     const hx=(s2:number)=>`${x2-L*Math.cos(ang+s2)} ${y2-L*Math.sin(ang+s2)}`;
     return <g key={i}>{path(`M${b.x} ${b.y} Q${(b.x+x2)/2} ${(b.y+y2)/2-18} ${x2} ${y2}`,b.t0,.5)}{path(`M${hx(.5)} L${x2} ${y2} L${hx(-.5)}`,b.t0+.45,.25)}</g>;}
    if(b.kind==='cross')return <g key={i}>{path(`M${b.x} ${b.y} L${b.x+w} ${b.y+h}`,b.t0,.3,{stroke:b.color??'#ff8b7b',strokeWidth:9})}{path(`M${b.x+w} ${b.y} L${b.x} ${b.y+h}`,b.t0+.25,.3,{stroke:b.color??'#ff8b7b',strokeWidth:9})}</g>;
    if(b.kind==='wrench'){const s2=(b.w??160)/150,tw=Math.sin(Math.max(0,t-b.t0-1)*2.4)*7;return <g key={i} transform={`translate(${b.x} ${b.y}) scale(${s2}) rotate(${tw} 75 62)`}>
     {path('M57 80 L35 102 Q30 107 35 112 Q40 117 45 112 L67 90',b.t0,.4,{strokeWidth:sw/s2})}{path('M67 90 Q76 96 88 92 Q104 86 108 70 L95 74 L88 67 L92 54 Q76 50 64 62 Q55 72 57 80',b.t0+.3,.6,{strokeWidth:sw/s2})}</g>;}
    if(b.kind==='clock'){const r=(b.w??300)/2,cx=b.x+r,cy=b.y+r,sp=Math.max(0,t-b.t0-.8);
     return <g key={i}><circle cx={cx} cy={cy} r={r} stroke={c} strokeWidth={sw} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-dr(b.t0,.8)}/>
      {[...Array(12)].map((_,j)=>{const a=j/12*Math.PI*2,q=dr(b.t0+.5+j*.03,.2);return <line key={j} x1={cx+Math.sin(a)*r*.86} y1={cy-Math.cos(a)*r*.86} x2={cx+Math.sin(a)*r*(.86-.1*q)} y2={cy-Math.cos(a)*r*(.86-.1*q)} stroke={c} strokeWidth={sw}/>;})}
      {dr(b.t0+.6,.3)>0&&<><line x1={cx} y1={cy} x2={cx+Math.sin(sp*2.2)*r*.62} y2={cy-Math.cos(sp*2.2)*r*.62} stroke={c} strokeWidth={sw+1} opacity={dr(b.t0+.6,.3)}/>
      <line x1={cx} y1={cy} x2={cx+Math.sin(1.6+sp*.18)*r*.4} y2={cy-Math.cos(1.6+sp*.18)*r*.4} stroke={b.color??'#f5c542'} strokeWidth={sw+3} opacity={dr(b.t0+.6,.3)}/></>}</g>;}
    return null;})}</g></svg>;}

 function Caption({t}:{t:number}){
  if(cap.off||bigAt(t)||inCut(t)||t>SPEECH_END||(galAt(t)?.g.noCaption&&(galAt(t)?.k??0)>.2)||OV.some(o=>o.type==='compare'&&t>=o.at-.1&&t<o.until))return null;
  const w=captionWordAt(W,t,[...BIG,...WALLS],cap.hold??.8);if(!w)return null;
  const key=KEY.has(w.text.toLowerCase().replace(/[^a-z0-9]/g,'')),k=interpolate(t,[w.start-.04,w.start+.1],[0,1],{...clamp,easing:pop});
  let txt=spell(w.text.replace(/[",]/g,'')).toLowerCase();if(txt==='i')txt='I';txt=txt.replace(/^i'/,"I'");
  const up=OV.some(o=>o.type!=='bars'&&o.type!=='broll'&&o.type!=='relationships'&&o.type!=='cause-map'&&t>=o.at-.1&&t<o.until);   // an explainer graphic is in the lower third → lift and shrink the caption
  const gk=galAt(t)?.k??0;
  return <div style={{position:'absolute',left:0,right:0,top:gk>.3?1215:up?1155:cap.y??1215,display:'flex',justifyContent:'center',transform:up?'scale(.8)':undefined}}>
   <div style={{fontFamily:FONT,fontWeight:key?800:cap.weight??600,fontSize:key?118:96,letterSpacing:'-.01em',color:key?ACC:TXT,transform:`scale(${.82+.18*k})`,opacity:Math.min(1,k*1.5),textShadow:SH==='soft'?'0 3px 0 rgba(0,0,0,.25),0 6px 24px rgba(0,0,0,.65)':SH==='none'?undefined:'0 2px 3px rgba(0,0,0,.45)'}}>{txt}</div>
  </div>;}

 // ---- scenes behind the speaker + backdrop
 function Behind({t}:{t:number}){let k=0,color='#000';
  for(const s of SC){const v=Math.min(interpolate(t,[s.props.a,s.props.a+1.1],[0,1],{...clamp,easing:inOut}),interpolate(t,[s.props.b-1,s.props.b],[1,0],{...clamp,easing:inOut}));
   if(v>k){k=v;color=s.after&&t>=s.after.t?s.after.color:s.glow;}}
  return <><Backdrop k={k} color={color}/><AbsoluteFill style={{opacity:spec.sceneOpacity??.9}}>{SC.map((s,i)=>{const C=SCENE_COMP[s.preset];return <C key={i} t={t} {...s.props}/>;})}</AbsoluteFill></>;}

 // ---- camera: eased punch-in per EDL segment, slow push, soft blur on cuts
 const cam=spec.camera??{},SHOT=cam.shots??[1,1.12,1.03,1.15,1.05,1.12],STR=cam.strength??.55,PUSH=cam.push??1.05,EVERY=cam.blurEvery??3;
 const segAt=(t:number)=>Math.max(0,edl.segments.findIndex(s=>t>=s.at&&t<s.at+s.out-s.in));
 const sh=(j:number)=>1+(SHOT[j%SHOT.length]-1)*STR;
 const zoomAt=(t:number)=>{const i=segAt(t),s=edl.segments[i];const kk=i===0?1:interpolate(t-s.at,[0,.8],[0,1],{...clamp,easing:inOut});
  return (i===0?sh(0):sh(i-1)+(sh(i)-sh(i-1))*kk)*interpolate(t,[0,SPEECH_END],[1,PUSH],clamp);};
 const blurAt=(t:number)=>{let b=interpolate(t,[0,.6],[12,0],{...clamp,easing:out});
  if(cam.cutBlur!==false)edl.segments.forEach((s,i)=>{if(i>0)b=Math.max(b,interpolate(t,[s.at-.1,s.at,s.at+.3],[0,i%EVERY===0?6:3,0],clamp));});return b;};
 const Camera=({t,children}:{t:number;children:React.ReactNode})=>{const pose=cameraPose(t,MOVES),focus=Math.max(0,...TRANS.filter(c=>c.kind==='focus').map(c=>transitionPulse(t,c.a,c.duration)*(c.blur??10)));
  const framed=framedPose(cam.framing,pose,zoomAt(t));
  return <AbsoluteFill style={{transform:`translate(${framed.x}px,${framed.y}px) scale(${framed.zoom})`,transformOrigin:cam.framing||MOVES.length?'50% 50%':'50% 30%',filter:`blur(${Math.max(blurAt(t),focus)}px)`}}>{children}</AbsoluteFill>;};

 // ---- outro: background dissolve, then image layers rise in (logo pieces)
 const O=spec.outro;
 function Outro({t}:{t:number}){if(!O||t<SPEECH_END)return null;const x=t-SPEECH_END,r=x-(O.fadeIn??.4),k=O.width/1709;const LE=Easing.bezier(.22,1,.36,1);
  return <AbsoluteFill style={{background:O.bg,opacity:interpolate(x,[0,O.fadeIn??.4],[0,1],clamp)}}>
   <div style={{position:'absolute',left:540-O.width/2,top:960-210*k,width:O.width,height:420*k}}>
    {O.layers.map((L,i)=>{const q=interpolate(r,[L.at,L.at+L.dur],[0,1],{...clamp,easing:LE});
     return <Img key={i} src={staticFile(L.src)} style={{position:'absolute',left:L.x*k,top:L.y*k,width:L.w*k,height:L.h*k,opacity:q,transformOrigin:'50% 50%',
      clipPath:L.clipRight?`inset(0 ${L.clipRight*k}px 0 0)`:undefined,transform:L.from==='rise-scale'?`translateY(${(1-q)*60*O.width/1400}px) scale(${.8+.2*q})`:`translateY(${(1-q)*40*O.width/1400}px)`}}/>;})}
   </div></AbsoluteFill>;}

 // ---- corner brand mark (static vector lockup)
 const CL=spec.cornerLogo;
 function CornerLogo({t}:{t:number}){if(!CL||CL.show===false)return null;const o=interpolate(t,[SPEECH_END,SPEECH_END+.35],[1,0],clamp)*(1-(galAt(t)?.k??0))*(1-Math.max(0,...WALLS.map(w=>Math.min(interpolate(t,[w.a-.3,w.a],[0,1],clamp),interpolate(t,[w.b,w.b+.3],[1,0],clamp)))));   // hidden while the speaker is pushed back (light backdrop)
  return <div style={{position:'absolute',right:CL.right,top:CL.top,opacity:o,filter:CL.shadow?'drop-shadow(0 2px 6px rgba(0,0,0,.55))':undefined}}><LogoArt width={CL.width} id="c"/></div>;}
 // end logo: same artwork, centred on black, blur-to-focus in, gentle fade out on the last frames
 // end logo: Reel 01 brand reveal (logo-animation/BRIEF.txt): phoenix rises 0–2.2 s, COACH from .7 s, TAF from 1.0 s (cubic-bezier .22,1,.36,1),
 // then the frame lines draw and the tagline settles. Centred on black, no SFX; fades out on the last frames.
 function EndLogo({t}:{t:number}){const L=END?.logo;if(!CL||!L||t<VEND-.4)return null;const o=interpolate(t,[TOTAL-.7,TOTAL-.05],[1,0],clamp);
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{opacity:o}}><LogoArt width={L.width} id="e" a={t-(VEND-.4)}/></div></AbsoluteFill>;}
 const LE=Easing.bezier(.22,1,.36,1);
 function LogoArt({width,id,a}:{width:number;id:string;a?:number}){if(!CL)return null;
  const q=(at:number,d:number)=>a===undefined?1:interpolate(a,[at,at+d],[0,1],{...clamp,easing:LE});
  const U=CL.images[1]?.w??353,px=(v:number)=>v*U/1400;   // brief pixels are for a 1400 px wordmark
  const im=(i:number)=>i===0?{o:q(0,1.2),tr:(k:number,m:typeof CL.images[0])=>`translate(0 ${(1-k)*px(60)}) translate(${m.x+m.w/2} ${m.y+m.h/2}) scale(${.8+.2*k}) translate(${-(m.x+m.w/2)} ${-(m.y+m.h/2)})`,k:q(0,2.2)}
   :{o:q(i===1?.7:1.0,.8),tr:(k:number)=>`translate(0 ${(1-k)*px(40)})`,k:q(i===1?.7:1.0,1.0)};
  return <svg width={width} height={width*CL.viewBox[1]/CL.viewBox[0]} viewBox={`0 0 ${CL.viewBox[0]} ${CL.viewBox[1]}`} style={{display:'block',overflow:'visible'}}>
   {(CL.lines??[]).flatMap((l,i)=>l.d.split(/(?=M)/).map((d,j)=><path key={`${i}-${j}`} d={d} fill="none" stroke={l.color} strokeWidth={l.width} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-q(1.3+.1*j,1.1)}/>))}
   <defs><filter id={`cl-white-${id}`}><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter></defs>
   {CL.images.map((m,i)=>{const A=im(i);return <g key={i} opacity={A.o} transform={A.tr(A.k,m)}>{m.clipW&&<clipPath id={`cl-c${id}${i}`}><rect x={m.x} y={m.y-2} width={m.clipW} height={m.h+4}/></clipPath>}
    <image href={staticFile(m.src)} x={m.x} y={m.y} width={m.w} height={m.h} filter={m.white?`url(#cl-white-${id})`:undefined} clipPath={m.clipW?`url(#cl-c${id}${i})`:undefined}/></g>;})}
   {(CL.texts??[]).map((x,i)=>{const k=q(1.6,1.0);return <text key={i} x={x.x} y={x.y} opacity={k} transform={`translate(0 ${(1-k)*6})`} textLength={x.len} lengthAdjust="spacingAndGlyphs" fontFamily={x.font} fontWeight={x.weight} fontSize={x.size}>{x.parts.map(([s2,c],j)=><tspan key={j} fill={c}>{s2}</tspan>)}</text>;})}
  </svg>;}

 function Video(p:VideoProps){
  const fontsReady=useFonts();const f=useCurrentFrame(),t=f/FPS;
  if(!fontsReady)return null;
  const asset=(id:string)=>{const x=p.assets.find(y=>y.id===id);return x?p.base+x.file:SHARED_SFX[id]?staticFile(SHARED_SFX[id]):'';};
  if((SC.length>0||(WALLS.length>0&&spec.wallMode!=='top'))&&!asset('person'))throw new Error('reel.json: behind-speaker graphics require a person matte asset. Run videoctl matte and add asset id person, or explicitly use wallMode: top.');
  const A=spec.audio,M=A.music;
  const voiceOn=(fr:number)=>{const x=fr/FPS;return Math.max(0,...W.map(w=>interpolate(x,[w.start-.25,w.start,w.end,w.end+.4],[0,1,1,0],clamp)));};
  const MS=M?.startAt!==undefined?at(M.startAt):0;
  const LV=(M?.levels??[]).map(([a,u,g])=>[at(a),u,g] as [number,number,number]).sort((x,y)=>x[0]-y[0]);
  const music=(fr:number)=>{const x=fr/FPS;let L=LV[0]??[0,.1,.16];for(let i=0;i<LV.length;i++){const l=LV[i];if(x>=l[0]){const prev=LV[i-1]??l,q=eased((x-l[0])/Math.max(.01,M?.levelRamp??.5));L=[l[0],prev[1]+(l[1]-prev[1])*q,prev[2]+(l[2]-prev[2])*q];}}
   // plain ending: music fades out with the picture; with an outro it swells into the brand reveal
   const env=Math.min(interpolate(x,[MS,MS+(M?.fadeIn??.8)],[0,1],{...clamp,easing:inOut}),END?interpolate(x,[FADE0,END.logo?TOTAL-.2:FADE1],[1,0],{...clamp,easing:inOut}):interpolate(x,[TOTAL-1.5,TOTAL],[1,0],clamp)),
    sw=END?0:interpolate(x,[SPEECH_END-.2,SPEECH_END+.6],[0,1],clamp);
   return env*((L[2]-(L[2]-L[1])*voiceOn(fr))*(1-sw)+(M?.outroLevel??.32)*sw);};
  const au=A.auto??{};
  const sfx=[...AUTO_SOUNDS,...(au.cutWhoosh?edl.segments.filter((_,i)=>i>0&&i%au.cutWhoosh!.every===0).map(s=>({asset:au.cutWhoosh!.asset,t:s.at-.15,v:au.cutWhoosh!.v})):[]),
   ...(au.bigwordPop?BIG.map(B=>({asset:au.bigwordPop!.asset,t:B.a-.02,v:au.bigwordPop!.v})):[]),
   ...(au.sceneEnter?SC.map(s=>({asset:au.sceneEnter!.asset,t:s.props.a-.1,v:au.sceneEnter!.v})):[]),
   ...(A.sfx??[]).map(s=>({asset:s.asset,t:at(s.at),v:s.v}))];
  return <AbsoluteFill style={{background:'#000',overflow:'hidden'}}>
   {(()=>{const G=galAt(t),k=G?G.k:0,S=G?G.g.S:1,sc=1-(1-S)*k;
    const gx=(G?.g.x??0)*k,gy=(G?.g.y??70)*k;
    return <>{k>0&&<AbsoluteFill style={{opacity:Math.min(1,k*1.6),background:G!.g.bg??TONES[G!.g.tone??'cream']}}>{(G!.g.tone==='board'||G!.g.tone==='blackboard')&&<Chalkdust frame={G!.g.tone==='board'}/>}</AbsoluteFill>}{k>0&&<GalleryCards t={t} asset={asset} layer="back"/>}{k>0&&G!.g.boardR.length>0&&<Board items={G!.g.boardR} t={t} out={1-k}/>}
     <AbsoluteFill style={{transform:`translate(${gx}px,${gy}px) scale(${sc})`,borderRadius:k>0?44/sc*k:0,overflow:'hidden',boxShadow:k>0?`0 30px 70px rgba(0,0,0,${.35*k})`:undefined,outline:k>0&&G?.g.tone?.startsWith('black')?`${1.5/sc}px solid rgba(255,255,255,${.2*k})`:undefined,
      filter:[bwAt(t)>0?`grayscale(${bwAt(t)})`:'',k>0&&k<1&&G?.g.tone?`blur(${(Math.sin(Math.PI*k)*7).toFixed(2)}px)`:''].join(' ').trim()||undefined}}>   {/* transition: soft blur while the frame moves */}
     <Camera t={Math.min(t,SPEECH_END)}><AbsoluteFill style={{transform:`translate(${(G?.g.crop?.x??0)*k}px,${(G?.g.crop?.y??0)*k}px) scale(${1+((G?.g.crop?.zoom??1)-1)*k})`}}>{(()=>{const vid=<OffthreadVideo src={asset('edit')} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/>;
      // end.slow: after the last word the remaining footage is stretched over the hold with a smooth speed ramp (1x → 0), so the coach keeps moving under the fade
      const fs=END?.slow?Math.min(SPEECH_END-.2,(W[W.length-1]?.end??SPEECH_END)+.05):SPEECH_END;
      if(t<fs){const d=TRANS.find(c=>c.kind==='dissolve'&&t>=c.a&&t<c.a+c.duration);
       if(d)return <>{vid}<AbsoluteFill style={{opacity:1-eased((t-d.a)/d.duration)}}><Freeze frame={Math.max(0,T(d.a)-1)}>{vid}</Freeze></AbsoluteFill></>;
       return WALLS.length&&spec.wallMode!=='top'&&wallOn(t)&&asset('person')?<><AbsoluteFill>{vid}</AbsoluteFill><Walls t={t}/><AbsoluteFill style={{clipPath:wallMatteClip(t)}}><OffthreadVideo src={asset('person')} muted transparent style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill></>:vid;}
      let v=SPEECH_END-1/FPS;
      if(END?.slow){const L=SPEECH_END-1/FPS-fs,D=VEND-fs,u=Math.min(1,(t-fs)/D),n=Math.max(1,D/L);v=fs+L*(1-Math.pow(1-u,n));}
      return <Freeze frame={Math.min(T(SPEECH_END)-1,Math.round(v*FPS))}>{vid}</Freeze>;})()}</AbsoluteFill></Camera></AbsoluteFill></>;})()}
   <GalleryCards t={t} asset={asset}/>
   {SC.length>0&&<Camera t={t}><Behind t={t}/></Camera>}
   {asset('person')&&SC.length>0&&<Camera t={t}><OffthreadVideo src={asset('person')} muted transparent style={{width:'100%',height:'100%',objectFit:'cover'}}/></Camera>}
   {spec.shade!==false&&<AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 20%,rgba(0,0,0,0) 50%,rgba(0,0,0,.4) 100%)'}}/>}
   {TRANS.filter(c=>(c.kind==='dip'||c.kind==='wipe')&&Math.abs(t-c.a)<=c.duration/2).map((c,i)=><AbsoluteFill key={'tr'+i} style={{background:c.color??'#0b0b0d',opacity:c.kind==='dip'?transitionPulse(t,c.a,c.duration):1,transform:c.kind==='wipe'?`translateX(${(-1+2*eased((t-c.a+c.duration/2)/c.duration))*1080}px)`:undefined}}/>)}
   <Graphics items={GR} t={t} font={FONT} accent={ACC}/>
   <Overlays list={OV} t={t}/>
   {spec.wallMode==='top'&&<Walls t={t} top/>}<BigWords t={t}/><Caption t={t}/><CornerLogo t={t}/><Outro t={t}/>
   {END&&<AbsoluteFill style={{background:'#000',opacity:interpolate(t,[FADE0,FADE1],[0,1],{...clamp,easing:inOut})}}/>}
   <EndLogo t={t}/>
   <Audio src={asset(A.voice)}/>
   {M&&asset(M.asset)&&(()=>{const off=T(M.trackAt-at(M.alignTo));   // <0: the track starts after the video starts
    return off>=0?<Audio src={asset(M.asset)} trimBefore={off} volume={music}/>
     :<Sequence from={-off}><Audio src={asset(M.asset)} volume={(f:number)=>music(f-off)}/></Sequence>;})()}
   {sfx.map((x,i)=>asset(x.asset)?<Sequence key={'s'+i} from={Math.max(0,T(x.t))} durationInFrames={T(3)}><Audio src={asset(x.asset)} volume={x.v}/></Sequence>:null)}
  </AbsoluteFill>;}
 return {Video,TOTAL,FPS};
}

/** Root component for a reel folder: `registerRoot(reelRoot(spec, edl))` → composition "AgentVideo" (1080x1920). */
export function reelRoot(spec:ReelSpec,edl:Edl){
 const {Video,TOTAL,FPS}=makeReel(spec,edl),N=Math.round(TOTAL*FPS);
 const defaults:VideoProps={scenes:[],captures:[],assets:[],base:'',brand:'',website:'',portrait:true,music:'',demo:false,sounds:[]};
 return ()=><Composition id="AgentVideo" component={Video} defaultProps={defaults} fps={FPS} width={1080} height={1920} durationInFrames={N}
  calculateMetadata={()=>({durationInFrames:N,width:1080,height:1920})}/>;
}
