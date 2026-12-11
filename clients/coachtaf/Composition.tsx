import React from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,Video as Html5Video,Sequence,continueRender,delayRender,interpolate,Easing,staticFile,useCurrentFrame} from 'remotion';
import type {VideoProps} from '../../remotion/Film';
import edl from './edit/edl.json';

// Coach TAF — talking-head edit. Best takes only (see edit/build_edl.py), isolated and
// mastered voice, word-timed captions, shot-size changes on every cut, 3D-style graphics that
// sit BEHIND the coach (person matte layered on top) with parallax, ducked music, brand outro.
const FPS=30;
const T=(s:number)=>Math.round(s*FPS);
const OUTRO=4.6; // brief: 2.2 s reveal + 2 s hold, plus the dissolve in
const SPEECH_END=edl.duration;
export const TOTAL_SECONDS=Math.round((SPEECH_END+OUTRO)*30)/30;
const MUSIC_FROM=14; // seconds into the track: its lift at 0:54 lands on "Understanding what shaped us"

const GOLD='#E9B949',INK='#ffffff';
const SANS='"Inter", sans-serif';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const pop=Easing.bezier(.2,1.4,.4,1);
const out=Easing.bezier(.16,1,.3,1);

let fontsReady:Promise<void>|null=null;
function loadFonts(){if(!fontsReady)fontsReady=new FontFace('Inter',`url(${staticFile('assets/fonts/Inter.ttf')})`,{weight:'100 900'}).load().then(f=>{document.fonts.add(f);});return fontsReady;}
function useFonts(){const [handle]=React.useState(()=>delayRender('Loading fonts',{timeoutInMilliseconds:90000}));React.useEffect(()=>{let done=false;const finish=()=>{if(!done){done=true;continueRender(handle);}};loadFonts().then(finish,finish);const timer=setTimeout(finish,60000);return ()=>clearTimeout(timer);},[handle]);}

type Word={text:string;start:number;end:number};
const WORDS:Word[]=edl.words;
const clean=(s:string)=>s.toLowerCase().replace(/[^a-z']/g,'');
// First output time of a word (optionally the n-th occurrence).
const at=(w:string,n=0)=>{const m=WORDS.filter(x=>clean(x.text)===w);return (m[n]||m[0]).start;};

// Keywords carry the brand gold and a larger size.
const KEY=new Set(['cry','communicate','anger','silence','sadness','shame','grief','loneliness','identify','express','husband','wrong','nothing','words','emotions','understand','shaped','first','step','future','generations','silent','boys','articulate','men']);

// Caption groups: up to 3 words, broken at punctuation and at pauses.
type Group={words:Word[];start:number;end:number};
const GROUPS:Group[]=(()=>{const g:Group[]=[];let cur:Word[]=[];
 const flush=()=>{if(cur.length){g.push({words:cur,start:cur[0].start,end:cur[cur.length-1].end});cur=[];}};
 WORDS.forEach((w,i)=>{const next=WORDS[i+1];cur.push(w);
  if(cur.length>=3||/[.,?!"]$/.test(w.text)||(next&&next.start-w.end>.35))flush();});flush();
 // Hold each group until the next one (or briefly after the last word).
 g.forEach((x,i)=>{const n=g[i+1];x.end=n?Math.min(n.start,x.end+.9):x.end+1.1;});return g;})();

type Seg={in:number;out:number;at:number;take:number};
const SEGS:Seg[]=edl.segments;
// Shot size per cut, like a two-camera edit: wide, close, medium…, plus punches on key lines.
const SHOT=[1,1.14,1.05,1.16,1.0,1.1,1.18,1.04,1.15,1.0,1.18,1.08,1.14,1.2,1.06];

export default function Video(p:VideoProps){
 useFonts();
 const asset=(id:string)=>{const a=p.assets.find(x=>x.id===id);return a?p.base+a.file:'';};
 const voice=(f:number)=>{const x=f/FPS;return Math.max(0,...WORDS.map(w=>interpolate(x,[w.start-.3,w.start,w.end,w.end+.45],[0,1,1,0],clamp)));};
 const musicVolume=(f:number)=>{const x=f/FPS;
  const env=Math.min(interpolate(x,[0,.6],[0,1],clamp),interpolate(x,[TOTAL_SECONDS-1.8,TOTAL_SECONDS],[1,0],clamp));
  const lift=interpolate(x,[at('understanding')-.4,at('understanding')+1],[0,1],clamp);
  return env*((.26+.08*lift)-voice(f)*(.17-.03*lift));};

 const sfx:{id:string;t:number;v:number}[]=[
  ...SEGS.slice(1).map(s=>({id:'whoosh',t:s.at-.12,v:.1})),
  {id:'pop',t:at('cry')-.05,v:.3},{id:'pop',t:at('communicate')-.05,v:.26},
  {id:'pop',t:at('anger')-.05,v:.26},{id:'pop',t:at('silence')-.05,v:.26},
  ...['sadness','shame','grief','loneliness'].map(w=>({id:'pop',t:at(w)-.04,v:.24})),
  {id:'pop',t:at('identify')-.05,v:.24},{id:'pop',t:at('express')-.05,v:.24},
  {id:'ding',t:at('wrong')-.25,v:.4},{id:'ding',t:at('nothing')-.1,v:.4},
  {id:'pop',t:at('words')-.05,v:.26},{id:'pop',t:at('emotions')-.05,v:.26},
  {id:'pop',t:at('shaped')-.05,v:.26},{id:'pop',t:at('generations')-.1,v:.26},
  {id:'impact',t:at('cannot',1)-.1,v:.3},{id:'boom',t:SPEECH_END+.4,v:.7},
 ];

 return <AbsoluteFill style={{background:'#000',overflow:'hidden'}}>
  <Sequence durationInFrames={T(SPEECH_END)}>
   <Camera><OffthreadVideo src={asset('edit')} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/></Camera>
   <Graphics/>
   <Camera><OffthreadVideo src={asset('person')} muted transparent style={{width:'100%',height:'100%',objectFit:'cover'}}/></Camera>
  </Sequence>
  <Sequence from={T(SPEECH_END)}><Outro/></Sequence>
  <Chrome/>
  <Audio src={asset('voice')}/>
  {asset('music')&&<Audio src={asset('music')} trimBefore={T(MUSIC_FROM)} volume={musicVolume}/>}
  {sfx.map((x,i)=><Sequence key={'s'+i} from={Math.max(0,T(x.t))} durationInFrames={T(3)}><Audio src={asset(x.id)} volume={x.v}/></Sequence>)}
 </AbsoluteFill>;
}

// Camera: one shot size per kept take (two-camera feel) with a slow push inside each take.
const segAt=(t:number)=>Math.max(0,SEGS.findIndex(s=>t>=s.at&&t<s.at+s.out-s.in));
// One continuous camera curve: each take has a gentle shot size; between takes the size
// eases over 0.7 s (ease-in-out on both ends), plus a very slow global push. No resets, no jumps.
const zoomAt=(t:number)=>{const i=segAt(t);const s=SEGS[i];
 const ease=Easing.bezier(.42,0,.58,1);
 const k=i===0?1:interpolate(t-s.at,[0,.7],[0,1],{...clamp,easing:ease});
 const from=i===0?SHOT[0]:SHOT[(i-1)%SHOT.length],to=SHOT[i%SHOT.length];
 return (from+(to-from)*k)*interpolate(t,[0,SPEECH_END],[1,1.03],clamp);};
function Camera({children}:{children:React.ReactNode}){const t=useCurrentFrame()/FPS;
 return <AbsoluteFill style={{transform:`scale(${zoomAt(t)})`,transformOrigin:'52% 22%'}}>{children}</AbsoluteFill>;}

function Captions(){
 const t=useCurrentFrame()/FPS;
 const g=GROUPS.find(x=>t>=x.start-.06&&t<x.end);if(!g||t>SPEECH_END+.6)return null;
 const exit=interpolate(t,[g.end-.12,g.end],[1,0],clamp);
 return <div style={{position:'absolute',left:60,right:60,top:1330,display:'flex',flexWrap:'wrap',justifyContent:'center',alignItems:'baseline',columnGap:22,rowGap:4,opacity:exit}}>
  {g.words.map((w,i)=>{const k=interpolate(t,[w.start-.06,w.start+.16],[0,1],{...clamp,easing:pop});const key=KEY.has(clean(w.text));
   const live=t>=w.start&&t<=w.end+.05;
   return <span key={i} style={{fontFamily:SANS,fontWeight:900,fontSize:key?104:80,lineHeight:1.05,letterSpacing:'-.02em',color:key?GOLD:INK,opacity:k,display:'inline-block',transform:`translateY(${(1-k)*26}px) scale(${.7+.3*k+(live&&key?.04:0)})`,
    textShadow:key?'0 0 28px rgba(233,185,73,.55),0 4px 18px rgba(0,0,0,.75)':'0 4px 18px rgba(0,0,0,.8)',WebkitTextStroke:'1.5px rgba(0,0,0,.35)'}}>{w.text.replace(/[",.]/g,'')}</span>;})}
 </div>;
}

// ---------- Flat cartoon story illustrations (no gradients, no shadows, no glow) ----------
// One outline colour and flat fills; every piece has a small loop of life (tears, steam, zip…).
const OL='#2B2118',SW=6;
const SKIN='#F2C29B',SKIN2='#E3A97F',HAIR='#3A2A20',GREY='#B9C1CA',WHITE='#FFFFFF';
const P={stroke:OL,strokeWidth:SW,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};
// Pop in, settle, gentle float; exits by shrinking.
function Pin({t,a,b,x,y,size=260,label,children}:{t:number;a:number;b:number;x:number;y:number;size?:number;label?:string;children:React.ReactNode}){
 if(t<a-.05||t>b+.05)return null;
 const k=interpolate(t,[a,a+.45],[0,1],{...clamp,easing:pop}),o=interpolate(t,[b-.25,b],[1,0],clamp);
 const bob=Math.sin((t-a)*2.4+x*.013)*5;
 return <div style={{position:'absolute',left:x-size/2,top:y-size/2,width:size,opacity:Math.min(k*1.4,1)*o,transform:`translateY(${(1-k)*40+bob}px) scale(${(.6+.4*k)*(.9+.1*o)}) rotate(${(1-k)*-8}deg)`,display:'flex',flexDirection:'column',alignItems:'center'}}>
  <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow:'visible'}}>{children}</svg>
  {label&&<svg width={size+80} height="64" viewBox={`0 0 ${size+80} 64`} style={{marginTop:-6}}><text x={(size+80)/2} y="46" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="40" fill={WHITE} stroke={OL} strokeWidth="9" paintOrder="stroke" strokeLinejoin="round">{label}</text></svg>}
 </div>;
}
// Shared cartoon head: round face, ears, hair; expressions are passed in.
const Head=({fill=SKIN,hair=HAIR,beard=false,children}:{fill?:string;hair?:string|null;beard?:boolean;children?:React.ReactNode})=><g>
 <circle cx="62" cy="160" r="20" fill={fill} {...P}/><circle cx="238" cy="160" r="20" fill={fill} {...P}/>
 <circle cx="150" cy="150" r="92" fill={fill} {...P}/>
 {hair&&<path d="M66 120 C70 64 120 44 160 50 C206 56 236 84 234 124 C214 104 186 96 160 98 C130 100 104 96 66 120Z" fill={hair} {...P}/>}
 {beard&&<path d="M84 176 C92 236 124 252 150 252 C176 252 208 236 216 176 C200 200 180 206 150 206 C120 206 100 200 84 176Z" fill={GREY} {...P}/>}
 {children}</g>;
const Eyes=({y=150,blink=0,look=0}:{y?:number;blink?:number;look?:number})=><g>{[112,188].map(x=><g key={x}><ellipse cx={x} cy={y} rx="13" ry={Math.max(1.5,15*(1-blink))} fill={WHITE} {...P}/><circle cx={x+look} cy={y+2} r={blink>.6?0:6} fill={OL}/></g>)}</g>;
const blinkAt=(t:number,seed=0)=>{const p=(t+seed)%3.2;return p<.12?Math.sin(p/.12*Math.PI):0;};

// Character plates: one recurring man (and his wife in a hijab), half-body, transparent PNGs.
const ILL={'man-holdback':[804,1024],'man-angry':[849,1024],'man-silent':[770,1024],'man-sad':[786,1022],'couple-hijab':[1023,1019],'man-nowords':[835,1024],'man-openup':[806,1024],'couple-talk':[1024,1010],'boy-crying':[751,1021]} as Record<string,[number,number]>;

// The crying boy: sobbing shoulders and tears rolling down both cheeks (image is 751×1021).
function BoyCrying({t,a,b,x,y,h}:{t:number;a:number;b:number;x:number;y:number;h:number}){
 if(t<a-.05||t>b+.05)return null;
 const w=h*751/1021,u=h/1021;
 const k=interpolate(t,[a,a+.6],[0,1],{...clamp,easing:out}),o=interpolate(t,[b-.35,b],[1,0],clamp);
 const sob=Math.max(0,Math.sin((t-a)*7.5))*Math.max(0,Math.sin((t-a)*1.9));   // bursts of sobbing
 // Tears drawn like the artwork's own: clear water, white glint, no outline, travelling down the
 // painted streaks (image pixel coordinates).
 const tear=(path:[number,number][],p:number,dl:number,size=1)=>{const q=((((t-a+dl)%p)+p)%p)/p;
  const seg=q*(path.length-1),i=Math.min(path.length-2,Math.floor(seg)),f=seg-i;
  const px=path[i][0]+(path[i+1][0]-path[i][0])*f,py=path[i][1]+(path[i+1][1]-path[i][1])*f;
  const s=size*u,op=interpolate(q,[0,.15,.8,1],[0,.9,.9,0]);
  return <g opacity={op} transform={`translate(${px*u} ${py*u})`}>
   <path d={`M0 ${-9*s} C${3*s} ${-3*s} ${6*s} ${1*s} ${6*s} ${5*s} A${6*s} ${6*s} 0 0 1 ${-6*s} ${5*s} C${-6*s} ${1*s} ${-3*s} ${-3*s} 0 ${-9*s}Z`} fill="rgba(214,236,255,.62)"/>
   <ellipse cx={-2*s} cy={3*s} rx={1.6*s} ry={2.6*s} fill="#ffffff" opacity=".95"/></g>;};
 return <div style={{position:'absolute',left:x-w/2-(1-k)*60,top:y+(1-k)*36-sob*4,width:w,height:h,opacity:.5*k*o,transform:`scaleY(${1+.012*sob})`,transformOrigin:'50% 100%',
  WebkitMaskImage:'linear-gradient(180deg,#000 68%,transparent 100%)',maskImage:'linear-gradient(180deg,#000 68%,transparent 100%)'}}>
  <Img src={staticFile('assets/clients/coachtaf/illustrations/boy-crying.png')} style={{width:w,height:h,display:'block'}}/>
  <svg width={w} height={h} style={{position:'absolute',left:0,top:0}}>{tear([[492,258],[498,280],[503,305],[506,345]],1.3,0,1.1)}{tear([[492,258],[498,280],[503,305],[506,345]],1.3,.65,.9)}{tear([[326,338],[330,360],[336,385],[345,410]],1.5,.3,1)}</svg>
 </div>;
}

// Characters live behind the coach at reduced opacity. Each slides in from its side, floats
// gently, fades out at the waist, and drifts outward slower than the camera (parallax depth).
function Graphics(){
 const t=useCurrentFrame()/FPS;const A=(w:string,n=0)=>at(w,n);
 const z=zoomAt(t);
 const Plate=({id,a,b,x,y,h,side}:{id:string;a:number;b:number;x:number;y:number;h:number;side:-1|1})=>{
  if(t<a-.05||t>b+.05)return null;
  const [w0,h0]=ILL[id];const w=h*w0/h0;
  const k=interpolate(t,[a,a+.6],[0,1],{...clamp,easing:out}),o=interpolate(t,[b-.35,b],[1,0],clamp);
  const drift=side*interpolate(t,[a,b],[0,20],clamp),bob=Math.sin((t-a)*1.8+x*.01)*5;
  return <Img src={staticFile(`assets/clients/coachtaf/illustrations/${id}.png`)} style={{position:'absolute',left:x-w/2+drift+side*(1-k)*-60,top:y+(1-k)*36+bob,width:w,height:h,opacity:.5*k*o,
   WebkitMaskImage:'linear-gradient(180deg,#000 68%,transparent 100%)',maskImage:'linear-gradient(180deg,#000 68%,transparent 100%)'}}/>;};
 const L=270,R=810,Y=250,H=620;
 return <AbsoluteFill style={{transform:`scale(${1+(z-1)*.3})`,transformOrigin:'52% 22%'}}>
  {/* "We tell boys not to cry…" — he holds it in. */}
  <BoyCrying t={t} a={A('boys')-.15} b={A('growing')-.1} x={L} y={Y} h={H}/>
  <Plate id="man-holdback" a={A('complain')-.1} b={A('growing')-.1} x={R} y={Y} h={H} side={1}/>
  {/* Anger he knew, silence he heard. */}
  <Plate id="man-angry" a={A('anger')-.15} b={A('but')-.05} x={L} y={Y} h={H} side={-1}/>
  <Plate id="man-silent" a={A('silence')-.15} b={A('but')-.05} x={R} y={Y} h={H} side={1}/>
  {/* Sadness, shame, grief, loneliness — never named. */}
  <Plate id="man-sad" a={A('sadness')-.15} b={A('now')-.05} x={L} y={Y} h={H} side={-1}/>
  {/* His wife asks; he closes off. */}
  <Plate id="couple-hijab" a={A('husband')-.2} b={A('not',1)} x={770} y={Y+60} h={560} side={1}/>
  {/* He doesn't have the words. */}
  <Plate id="man-nowords" a={A('not',1)-.1} b={A('you')-.05} x={R} y={Y} h={H} side={1}/>
  {/* Emotions he doesn't understand. */}
  <Plate id="man-sad" a={A('emotions')-.15} b={A('understanding')-.1} x={R} y={Y} h={H} side={1}/>
  {/* Understanding what shaped us changes what we pass on. */}
  <Plate id="couple-talk" a={A('understanding')-.15} b={A('we',3)-.05} x={540} y={110} h={440} side={1}/>
  {/* Silent → articulate. */}
  <Plate id="man-holdback" a={A('silent')-.15} b={SPEECH_END+.2} x={L} y={Y} h={H} side={-1}/>
  <Plate id="man-openup" a={A('articulate')-.15} b={SPEECH_END+.2} x={R} y={Y} h={H} side={1}/>
 </AbsoluteFill>;
}

function WhatsApp({t,typing,q,r,end}:{t:number;typing:number;q:number;r:number;end:number}){
 const o=interpolate(t,[end-.3,end],[1,0],clamp);
 const inA=(at:number)=>interpolate(t,[at,at+.28],[0,1],{...clamp,easing:pop});
 const kq=inA(q),kr=inA(r),kt=interpolate(t,[typing,typing+.2,q-.05,q],[0,1,1,0],clamp);
 const read=interpolate(t,[r+.55,r+.75],[0,1],clamp);
 const Tail=({side,fill}:{side:'l'|'r';fill:string})=><svg width="22" height="26" viewBox="0 0 22 26" style={{position:'absolute',top:0,[side==='l'?'left':'right']:-14}}><path d={side==='l'?'M22 0 H4 Q0 0 3 4 L22 26Z':'M0 0 H18 Q22 0 19 4 L0 26Z'} fill={fill}/></svg>;
 const meta=(time:string,ticks:boolean)=><span style={{fontSize:20,color:'#667781',marginLeft:18,fontWeight:500,whiteSpace:'nowrap',display:'inline-flex',alignItems:'center',gap:6,transform:'translateY(10px)'}}>{time}{ticks&&<svg width="34" height="20" viewBox="0 0 34 20"><path d="M2 11 l6 6 L20 3 M13 17 L30 3" fill="none" stroke={read>.5?'#53BDEB':'#8696A0'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}</span>;
 const bubble={position:'relative' as const,padding:'14px 20px 14px 24px',borderRadius:18,fontFamily:SANS,fontWeight:500,fontSize:38,color:'#111B21',display:'inline-flex',alignItems:'flex-end'};
 return <div style={{position:'absolute',left:90,right:470,top:250,display:'flex',flexDirection:'column',gap:12,opacity:o}}>
  {t<q&&<div style={{alignSelf:'flex-start',...bubble,borderTopLeftRadius:0,background:'#fff',opacity:kt,transform:`scale(${.7+.3*kt})`,transformOrigin:'0 0',padding:'26px 34px'}}><Tail side="l" fill="#fff"/>{[0,1,2].map(i=><span key={i} style={{width:16,height:16,borderRadius:8,background:'#8696A0',margin:'0 6px',opacity:.35+.65*Math.max(0,Math.sin(t*8-i*.9))}}/>)}</div>}
  {t>=q&&<div style={{alignSelf:'flex-start',...bubble,borderTopLeftRadius:0,background:'#fff',opacity:kq,transform:`translateY(${(1-kq)*24}px) scale(${.8+.2*kq})`,transformOrigin:'0 0'}}><Tail side="l" fill="#fff"/>What's wrong?{meta('9:41',false)}</div>}
  {t>=r&&<div style={{alignSelf:'flex-end',...bubble,borderTopRightRadius:0,background:'#D9FDD3',opacity:kr,transform:`translateY(${(1-kr)*24}px) scale(${.8+.2*kr})`,transformOrigin:'100% 0'}}><Tail side="r" fill="#D9FDD3"/>Nothing.{meta('9:42',true)}</div>}
 </div>;
}

// HD Coach TAF mark rebuilt in vector from the brand files (phoenix + wordmark), with the
// framed border and "IT'S YOUR TIME" line of the supplied PNG. Transparent, no plate.
function LogoHD({width}:{width:number}){
 const L='#363A45';
 return <svg width={width} height={width*246/423} viewBox="0 0 423 246" style={{display:'block',overflow:'visible'}}>
  <path d="M155.5 81.5 H13.5 V197.5 H81.5 M339.5 197.5 H406.5 V81.5 H264.5" fill="none" stroke={L} strokeWidth="3"/>
  <image href={staticFile('assets/clients/coachtaf/logo-animation/01-phoenix-gold.svg')} x="152" y="15" width="117" height="88.6"/>
  <image href={staticFile('assets/clients/coachtaf/logo-animation/04-wordmark-COACH-TAF-full.svg')} x="34" y="118.5" width="353" height="42.1"/>
  <text x="102" y="207" textLength="221" lengthAdjust="spacingAndGlyphs" fontFamily="Inter" fontWeight="500" fontSize="23.4" fill={L}>IT’S <tspan fill="#E4B532">YOUR</tspan> TIME</text>
 </svg>;
}

// Corner brand mark: the HD vector logo, transparent, static.
function Chrome(){
 const t=useCurrentFrame()/FPS;const o=interpolate(t,[SPEECH_END,SPEECH_END+.35],[1,0],clamp);
 return <AbsoluteFill style={{opacity:o}}>
  <AbsoluteFill style={{pointerEvents:'none',background:'linear-gradient(180deg,rgba(0,0,0,.22) 0%,rgba(0,0,0,0) 14%,rgba(0,0,0,0) 58%,rgba(0,0,0,.6) 100%)'}}/>
  <Captions/>
  {t>=at('wrong')-1.0&&t<at('not',1)&&<WhatsApp t={t} typing={at('wrong')-1.0} q={at('wrong')-.32} r={at('nothing')-.14} end={at('not',1)}/>}
  <div style={{position:'absolute',right:40,top:56}}><LogoHD width={250}/></div>
 </AbsoluteFill>;
}

// Outro: dissolve to cream, then the brief's logo reveal (phoenix rises, COACH, then TAF).
const LOGO_EASE=Easing.bezier(.22,1,.36,1);
function Outro(){
 const t=useCurrentFrame()/FPS;
 const IN=.4;const r=t-IN;                     // reveal clock (brief timings)
 const W=860,k=W/1709,u=W/1400;              // lockup scale; brief pixels are for a 1400 px wordmark
 const ph=interpolate(r,[0,2.2],[0,1],{...clamp,easing:LOGO_EASE});
 const co=interpolate(r,[.7,1.7],[0,1],{...clamp,easing:LOGO_EASE});
 const ta=interpolate(r,[1.0,2.0],[0,1],{...clamp,easing:LOGO_EASE});
 const top=960-210*k;                        // lockup is 420 tall in its own units
 return <AbsoluteFill style={{background:'#FDF8EA',opacity:interpolate(t,[0,IN],[0,1],clamp)}}>
  <div style={{position:'absolute',left:540-W/2,top,width:W,height:420*k}}>
   <Img src={staticFile('assets/clients/coachtaf/logo-animation/01-phoenix-gold.svg')} style={{position:'absolute',left:744.5*k,top:0,width:220*k,height:166*k,opacity:ph,transform:`translateY(${(1-ph)*60*u}px) scale(${.8+.2*ph})`,transformOrigin:'50% 50%'}}/>
   <Img src={staticFile('assets/clients/coachtaf/logo-animation/04-wordmark-COACH-TAF-full.svg')} style={{position:'absolute',left:0,top:216*k,width:1709*k,height:204*k,clipPath:`inset(0 ${(1709-1150)*k}px 0 0)`,opacity:co,transform:`translateY(${(1-co)*40*u}px)`}}/>
   <Img src={staticFile('assets/clients/coachtaf/logo-animation/03-word-TAF-gold.svg')} style={{position:'absolute',left:1170*k,top:216*k,width:539*k,height:204*k,opacity:ta,transform:`translateY(${(1-ta)*40*u}px)`}}/>
  </div>
 </AbsoluteFill>;
}
