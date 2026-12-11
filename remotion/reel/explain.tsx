import {Relationships} from '../mg/relationships';
import React from 'react';
import {CauseMap,Pathway,type StoryOverlay} from '../mg/story';
import {AbsoluteFill,Img,interpolate,Easing,staticFile} from 'remotion';

// Explainer overlays for talking-head reels, in the style of the user's reference (refrence_video_for_reel03):
// white iOS-like chips, dark glass compare cards, an orange progress bar with a flame knob, a full-screen
// bar-chart cutaway, a week calendar. Text only from what the speaker says. No glow; crisp edges.
// Each overlay: {type, at, until, ...} with times already resolved to seconds by the engine.

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const out=Easing.bezier(.16,1,.3,1),inOut=Easing.bezier(.45,0,.55,1),back=Easing.bezier(.3,1.35,.5,1);
const p=(t:number,a:number,d:number,e=out)=>interpolate(t,[a,a+d],[0,1],{...clamp,easing:e});
let UI='"Inter", sans-serif';
/** set the UI font family for all explainer overlays (engine calls this from brand.uiFont) */
export const setUIFont=(f:string)=>{UI=`"${f}", sans-serif`;};
export const GOLD_GRAD='linear-gradient(180deg,#FFE58A 0%,#F8CB34 50%,#EDB41C 100%)';

export type Overlay={type:'chips'|'compare'|'progress'|'bars'|'calendar'|'broll'|'cause-map'|'pathway'|'relationships';at:number;until:number;[k:string]:unknown};

// ---------------------------------------------------------------- chips
type Chip={text:string;at:number;wide?:boolean};
function Chips({o,t}:{o:Overlay;t:number}){
 const chips=o.chips as Chip[],dim=(o.dimAt as number|undefined),dk=dim!==undefined?p(t,dim,.6,inOut):0,y=(o.y as number)??1320;
 const rows:Chip[][]=[];chips.forEach(c=>{const last=rows[rows.length-1];if(!last||c.wide||last.length===2||last[0].wide)rows.push([c]);else last.push(c);});
 return <div style={{position:'absolute',left:60,right:60,top:y,display:'flex',flexDirection:'column',gap:18,alignItems:'center'}}>
  {rows.map((r,i)=><div key={i} style={{display:'flex',gap:18,width:'100%',justifyContent:'center'}}>{r.map((c,j)=>{const k=p(t,c.at,.45,back);if(t<c.at)return <div key={j} style={{flex:c.wide?'0 0 100%':'1 1 0',visibility:'hidden'}}/>;
   return <div key={j} style={{flex:c.wide?'0 0 100%':'1 1 0',background:`rgba(255,255,255,${.96-.5*dk})`,borderRadius:30,padding:'20px 26px',textAlign:'center',fontFamily:UI,fontWeight:600,fontSize:40,
    color:`rgba(17,17,20,${1-.55*dk})`,boxShadow:'0 6px 16px rgba(0,0,0,.25)',opacity:Math.min(1,k*1.4),transform:`translateY(${(1-k)*26}px) scale(${.92+.08*k})`,
    textDecoration:dk>.5?'line-through':undefined,textDecorationThickness:3}}>{c.text}</div>;})}</div>)}
 </div>;
}
// ---------------------------------------------------------------- compare cards (pro: frosted dark glass, app icons, no glow)
const GLASS={background:'linear-gradient(180deg,rgba(40,40,46,.94),rgba(18,18,22,.94))',border:'1.5px solid rgba(255,255,255,.1)',
 boxShadow:'0 18px 40px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08)'} as const;
const ICONS:Record<string,React.ReactNode>={
 briefcase:<g fill="none" stroke="#fff" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round"><rect x="9" y="17" width="34" height="24" rx="5"/><path d="M19 17v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M9 27h34"/></g>,
 home:<g fill="none" stroke="#2a1d00" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round"><path d="M9 25 26 11l17 14v15a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z"/><path d="M26 37s-7-4.2-7-8.6a3.7 3.7 0 0 1 7-1.7 3.7 3.7 0 0 1 7 1.7c0 4.4-7 8.6-7 8.6Z" fill="#2a1d00"/></g>};
/** Hand-built line icons for the compare cards (reference style: thin strokes that draw on, then one quiet motion).
 *  briefcase: draws on, a clock hand keeps sweeping (years going by). home: house draws on, the heart fills gold and beats once. */
function LineIcon({kind,t,gold}:{kind:string;t:number;gold:boolean}){
 const d=(a:number,du:number)=>p(t,a,du,inOut),C=gold?'#D39A12':'#2a2b31',sw=2.6;
 const L=(path:string,a:number,du=.6,extra:React.SVGProps<SVGPathElement>={})=><path d={path} fill="none" stroke={C} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-d(a,du)} {...extra}/>;
 if(kind==='wrench'){const sp=Math.sin(Math.max(0,t-1)*2.2)*6;   // a wrench that draws on, then gives a small working twist
  return <svg viewBox="0 0 150 125" width="100%" height="100%" style={{overflow:'visible'}}><g transform={`rotate(${sp} 75 62)`}>
   {L('M57 80 L35 102 Q30 107 35 112 Q40 117 45 112 L67 90',.05,.5)}
   {L('M67 90 Q76 96 88 92 Q104 86 108 70 L95 74 L88 67 L92 54 Q76 50 64 62 Q55 72 57 80',.35,.7)}</g></svg>;}
 if(kind==='listen'){const sw2=Math.max(0,t-.9);   // speech bubble draws on, heart fills, three soft sound arcs pulse
  const fill=d(.75,.35);return <svg viewBox="0 0 150 125" width="100%" height="100%" style={{overflow:'visible'}}>
   {L('M32 22 H118 Q130 22 130 34 V76 Q130 88 118 88 H70 L50 106 V88 H32 Q20 88 20 76 V34 Q20 22 32 22 Z',.05,.75)}
   <path d="M75 74 C62 65 57 58 60 52 C63 46 71 47 75 53 C79 47 87 46 90 52 C93 58 88 65 75 74 Z" fill={C} fillOpacity={fill} stroke={C} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-d(.45,.4)}/>
   {[0,1,2].map(j=>{const ph=((sw2*.9+j*.33)%1);return sw2>0?<path key={j} d={`M${140+j*9} ${40-j*4} Q${148+j*11} 55 ${140+j*9} ${70+j*4}`} fill="none" stroke={C} strokeWidth={2.4} strokeLinecap="round" opacity={(1-ph)*.8}/>:null;})}</svg>;}
 if(kind==='briefcase'){const ang=Math.max(0,t-.9)*300,ck=d(.7,.4);
  return <svg viewBox="0 0 150 125" width="100%" height="100%" style={{overflow:'visible'}}>
   {L('M22 40 H114 Q122 40 122 48 V98 Q122 106 114 106 H22 Q14 106 14 98 V48 Q14 40 22 40 Z',.05,.75)}
   {L('M50 40 V31 Q50 24 57 24 H79 Q86 24 86 31 V40',.35,.45)}
   {L('M14 66 H122',.55,.4)}{L('M61 60 H75 V72 H61 Z',.7,.3)}
   <g opacity={ck} transform={`translate(${118} ${96}) scale(${.6+.4*ck})`}>
    <circle r="21" fill="#fff" stroke={C} strokeWidth={sw}/>
    <line x1="0" y1="0" x2="0" y2="-12" stroke={C} strokeWidth={sw} strokeLinecap="round" transform={`rotate(${ang})`}/>
    <line x1="0" y1="0" x2="8" y2="0" stroke={C} strokeWidth={sw} strokeLinecap="round" transform={`rotate(${ang/12})`}/>
    <circle r="2.6" fill={C}/></g></svg>;}
 const fill=d(.8,.35),beat=1+.14*Math.max(0,Math.sin(Math.min(1,Math.max(0,(t-1.05)/.45))*Math.PI));
 return <svg viewBox="0 0 150 125" width="100%" height="100%" style={{overflow:'visible'}}>
  {L('M18 60 L75 16 L132 60',.05,.6)}{L('M32 50 V110 H118 V50',.3,.6)}
  <path d="M75 96 C58 84 51 75 55 67 C59 59 70 60 75 68 C80 60 91 59 95 67 C99 75 92 84 75 96 Z" fill={C} fillOpacity={fill} stroke={C} strokeWidth={sw} strokeLinejoin="round"
   pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-d(.55,.45)} transform={`translate(75 80) scale(${beat}) translate(-75 -80)`}/></svg>;
}
type Card={small:string;big:string;at:number;tone:'dim'|'gold';icon:string;img?:string};
/** Liquid-glass compare cards (white frosted glass, 3D icon breaking out of the top edge). If a card has `img`
 *  (transparent PNG) it is used as the icon; otherwise the built-in line icon. The first card fades to grey and
 *  is struck through when the second arrives; the second gets a drawn check. No glow. */
function Compare({o,t}:{o:Overlay;t:number}){
 const cards=o.cards as Card[],y=(o.y as number)??1250,second=cards[1]?.at??Infinity,ch=o.plain?0:p(t,second+.25,.5,inOut);   // plain: two equal options, no verdict
 return <div style={{position:'absolute',left:40,right:40,top:y,display:'flex',gap:24}}>
  {cards.map((c,i)=>{const k=p(t,c.at,.6,back),gold=c.tone==='gold',dim=!gold?ch:0;if(t<c.at)return <div key={i} style={{flex:1}}/>;
   const chk=gold&&!o.plain?p(t,c.at+.35,.45,inOut):0,bob=Math.sin((t-c.at)*1.8+i)*6;
   return <div key={i} style={{flex:1,position:'relative',height:370,opacity:Math.min(1,k*1.4)*(1-.45*dim),transform:`translateY(${(1-k)*40}px) scale(${(.92+.08*k)*(1-.03*dim)})`,transformOrigin:'50% 100%',filter:dim>0?`grayscale(${dim})`:undefined}}>
    <div style={{position:'absolute',inset:0,borderRadius:38,background:'linear-gradient(160deg,rgba(255,255,255,.86),rgba(246,243,238,.74))',backdropFilter:'blur(18px) saturate(1.3)',
     border:'1.5px solid rgba(255,255,255,.95)',boxShadow:'0 20px 44px rgba(0,0,0,.22), inset 0 1px 0 #fff, inset 0 -10px 24px rgba(0,0,0,.04)'}}/>
    <div style={{position:'absolute',left:'50%',top:28,width:240,height:200,transform:'translateX(-50%)'}}>
     {c.img?<Img src={staticFile(c.img)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<LineIcon kind={c.icon} t={t-c.at} gold={gold}/>}</div>
    {gold&&!o.plain&&<svg width="56" height="56" viewBox="0 0 54 54" style={{position:'absolute',right:20,top:20}}><circle cx="27" cy="27" r="25" fill="#E9A913"/>
     <path d="M15 28l8 8 16-17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-chk}/></svg>}
    <div style={{position:'absolute',left:0,right:0,bottom:30,textAlign:'center'}}>
     <div style={{fontFamily:UI,fontWeight:700,fontSize:22,letterSpacing:'.12em',textTransform:'uppercase',color:'rgba(30,30,36,.55)'}}>{c.small}</div>
     <div style={{position:'relative',display:'inline-block',fontFamily:UI,fontWeight:800,fontSize:56,letterSpacing:'-.02em',marginTop:4,color:gold?'#C8900A':'#1f1f24'}}>{c.big}
      {dim>0&&<div style={{position:'absolute',left:-4,top:'54%',height:5,borderRadius:3,background:'#1f1f24',width:`calc(${dim*100}% + 8px)`}}/>}</div></div>
   </div>;})}
 </div>;
}
// ---------------------------------------------------------------- progress bar
function Flame({s=1}:{s?:number}){return <svg width={30*s} height={38*s} viewBox="0 0 30 38"><path d="M15 1C17 9 26 13 26 24a11 11 0 0 1-22 0c0-6 4-9 6-13 1 4 3 5 4 6 0-6-1-11 1-16Z" fill="#FF7A1A"/><path d="M15 16c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7Z" fill="#FFD24A"/></svg>;}
function Progress({o,t}:{o:Overlay;t:number}){
 const v=(o.value as number)??.5,fillAt=(o.fillAt as number)??o.at+.3,fillDur=(o.fillDur as number)??1.2,y=(o.y as number)??1340,W=880;
 const f=v*p(t,fillAt,fillDur,inOut),k=p(t,o.at,.4);
 return <div style={{position:'absolute',left:(1080-W)/2,top:y,width:W,opacity:k,transform:`translateY(${(1-k)*20}px)`}}>
  {!!o.label&&<div style={{fontFamily:UI,fontWeight:600,fontSize:38,color:'#fff',marginBottom:16,textShadow:'0 2px 3px rgba(0,0,0,.45)'}}>{o.label as string}</div>}
  <div style={{position:'relative',height:54,borderRadius:27,background:'rgba(20,20,24,.72)',border:'2px solid rgba(255,255,255,.14)'}}>
   <div style={{position:'absolute',left:4,top:4,bottom:4,width:`calc(${Math.max(.04,f)*100}% - 8px)`,borderRadius:23,background:'linear-gradient(90deg,#FFB21A,#FF6A0A)'}}/>
   <div style={{position:'absolute',left:`calc(${Math.max(.04,f)*100}% - 34px)`,top:-9,width:68,height:68,borderRadius:34,background:'#1b1b1f',border:'3px solid #FF8A1A',display:'flex',alignItems:'center',justifyContent:'center'}}><Flame/></div>
  </div>
  {!!o.right&&<div style={{fontFamily:UI,fontWeight:600,fontSize:32,color:'rgba(255,255,255,.75)',marginTop:14,textAlign:'right',textShadow:'0 2px 3px rgba(0,0,0,.45)'}}>{o.right as string}</div>}
 </div>;
}
// ---------------------------------------------------------------- full-screen bar-chart cutaway
type Bar={label:string;value:number;at:number;dur?:number;color?:string};
function Bars({o,t}:{o:Overlay;t:number}){
 const k=Math.min(p(t,o.at,.35,inOut),1-p(t,o.until-.35,.35,inOut)),bars=o.bars as Bar[];
 const lines=(o.side as {text:string;size:number;at:number}[]|undefined)??[];
 return <AbsoluteFill style={{opacity:k,background:'radial-gradient(ellipse at 40% 45%, #1c1a16 0%, #0a0a0b 70%)'}}>
  {!!o.bg&&<><KenBurns src={o.bg as string} t={t} a={o.at} b={o.until} zoom={[1.06,1.16]} pan={[0,-20]}/><AbsoluteFill style={{background:'rgba(6,6,8,.52)'}}/></>}
  {!!o.title&&<div style={{position:'absolute',left:70,top:300,fontFamily:UI,fontWeight:800,fontSize:112,letterSpacing:'-.03em',color:'#fff',opacity:p(t,o.at+.1,.4),transform:`translateY(${(1-p(t,o.at+.1,.5))*30}px)`}}>{o.title as string}</div>}
  <div style={{position:'absolute',left:150,bottom:330,height:900,display:'flex',alignItems:'flex-end',gap:56}}>
   {bars.map((b,i)=>{const h=b.value*p(t,b.at,b.dur??1.4,inOut);return <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:20}}>
    <div style={{width:320,height:820,display:'flex',alignItems:'flex-end',background:'rgba(255,255,255,.05)',borderRadius:14}}>
     <div style={{width:'100%',height:`${h*100}%`,borderRadius:14,background:b.color??'linear-gradient(180deg,#FFE14A,#F2B70C)'}}/></div>
    <div style={{fontFamily:UI,fontWeight:700,fontSize:34,letterSpacing:'.06em',color:'rgba(255,255,255,.85)',opacity:p(t,b.at,.4)}}>{b.label}</div></div>;})}
  </div>
  <div style={{position:'absolute',right:60,top:760,width:440,textAlign:'right'}}>{lines.map((l,i)=>{const q=p(t,l.at,.45);
   return <div key={i} style={{fontFamily:UI,fontWeight:800,fontSize:l.size,lineHeight:1.02,letterSpacing:'-.01em',textTransform:'uppercase',color:'#fff',opacity:q,transform:`translateX(${(1-q)*40}px)`}}>{l.text}</div>;})}</div>
 </AbsoluteFill>;
}
// ---------------------------------------------------------------- cinematic B-roll (full-screen photo, Ken Burns parallax)
/** Slow push + drift over the shot's whole length (linear, so it never stops); dissolves in/out. */
export function KenBurns({src,t,a,b,zoom=[1.04,1.14],pan=[0,-30]}:{src:string;t:number;a:number;b:number;zoom?:number[];pan?:number[]}){
 const q=interpolate(t,[a,b],[0,1],clamp),z=zoom[0]+(zoom[1]-zoom[0])*q;
 return <AbsoluteFill style={{overflow:'hidden'}}><Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`translate(${pan[0]*q}px,${pan[1]*q}px) scale(${z})`,transformOrigin:'50% 50%'}}/></AbsoluteFill>;
}
function BRoll({o,t}:{o:Overlay;t:number}){
 const k=p(t,o.at,.35,inOut);
 return <AbsoluteFill style={{opacity:k}}><KenBurns src={o.src as string} t={t} a={o.at} b={o.until} zoom={o.zoom as number[]|undefined} pan={o.pan as number[]|undefined}/></AbsoluteFill>;
}
// ---------------------------------------------------------------- week calendar (pro widget: days pop in, a selection pill counts up to TODAY, then moves to TOMORROW)
function Calendar({o,t}:{o:Overlay;t:number}){
 const days=['MON','TUE','WED','THU','FRI','SAT','SUN'],today=(o.today as number)??2,todayAt=(o.todayAt as number)??o.at+.6,tmrAt=(o.tomorrowAt as number)??o.at+2,
  y=(o.y as number)??1330,k=p(t,o.at,.5,back),month=(o.month as string)??'December',first=(o.firstDate as number)??11;
 // pill position (in columns): steps MON→TODAY, one column per .2 s ending on todayAt, then glides to TOMORROW
 const steps=today,st=todayAt-steps*.2;let pos=0;
 for(let i=0;i<steps;i++)pos+=p(t,st+i*.2,.18,inOut);
 pos+=p(t,tmrAt,.5,inOut);const arrived=p(t,todayAt-.05,.2),moved=p(t,tmrAt,.5,inOut),bump=1+.06*Math.max(0,1-Math.abs((t-todayAt)/.18))+.06*Math.max(0,1-Math.abs((t-tmrAt-.5)/.18));
 const CW=(1000-32)/7;
 return <div style={{position:'absolute',left:40,right:40,top:y,background:'linear-gradient(160deg,rgba(255,255,255,.93),rgba(246,243,238,.84))',backdropFilter:'blur(18px) saturate(1.3)',border:'1.5px solid rgba(255,255,255,.95)',boxShadow:'0 20px 44px rgba(0,0,0,.24), inset 0 1px 0 #fff',borderRadius:36,padding:'20px 16px 22px',opacity:Math.min(1,k*1.4),transform:`translateY(${(1-k)*34}px)`}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',padding:'0 14px 14px'}}>
   <div style={{fontFamily:UI,fontWeight:700,fontSize:30,color:'#1f1f24'}}>This week</div>
   <div style={{fontFamily:UI,fontWeight:600,fontSize:22,letterSpacing:'.14em',textTransform:'uppercase',color:'rgba(30,30,36,.45)'}}>{month}</div></div>
  <div style={{position:'relative',display:'flex'}}>
   <div style={{position:'absolute',top:0,left:pos*CW+6,width:CW-12,height:132,borderRadius:24,background:'linear-gradient(180deg,#FFD24A,#EDB41C)',boxShadow:'0 8px 18px rgba(200,140,10,.28)',transform:`scale(${bump})`,opacity:p(t,st,.25)}}/>
   {moved>0&&<div style={{position:'absolute',top:0,left:today*CW+6,width:CW-12,height:132,borderRadius:24,border:'2px solid rgba(220,160,20,.55)',opacity:moved}}/>}
   {days.map((d,i)=>{const q=p(t,o.at+.05*i,.35,back),on=Math.max(0,1-Math.abs(pos-i)),isT=i===today,isN=i===today+1;
    const lab=isT?(1-moved)*arrived:isN?moved:0;
    return <div key={i} style={{position:'relative',width:CW,height:132,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,opacity:q,transform:`translateY(${(1-q)*16}px)`}}>
     <div style={{fontFamily:UI,fontWeight:700,fontSize:21,letterSpacing:'.08em',color:on>.5?'rgba(29,21,0,.75)':'rgba(30,30,36,.45)'}}>{d}</div>
     <div style={{fontFamily:UI,fontWeight:800,fontSize:46,color:on>.5?'#1d1500':isT&&moved>0?'#C8900A':'#1f1f24'}}>{first+i}</div>
     <div style={{fontFamily:UI,fontWeight:800,fontSize:16,letterSpacing:'.1em',height:18,color:'#1d1500',opacity:lab}}>{isT?'TODAY':isN?'TOMORROW':''}</div>
    </div>;})}
  </div>
 </div>;
}

/** All overlays active at time t (each fades out over .3 s before `until`; the cutaway handles its own fades). */
export function Overlays({list,t}:{list:Overlay[];t:number}){
 return <>{list.map((o,i)=>{if(t<o.at-.05||t>o.until+.05)return null;const fo=o.type==='bars'?1:interpolate(t,[o.until-(o.type==='broll'?.35:.3),o.until],[1,0],clamp);
  if(o.type==='relationships')return <Relationships key={i} o={o as unknown as Parameters<typeof Relationships>[0]['o']} t={t}/>;
  if(o.type==='cause-map'||o.type==='pathway'){const S=o.type==='cause-map'?CauseMap:Pathway;return <AbsoluteFill key={i} style={{opacity:fo}}><S o={o as unknown as StoryOverlay} t={t}/></AbsoluteFill>;}
  const C=o.type==='chips'?Chips:o.type==='compare'?Compare:o.type==='progress'?Progress:o.type==='bars'?Bars:o.type==='broll'?BRoll:Calendar;
  return <AbsoluteFill key={i} style={{opacity:fo}}><C o={o} t={t}/></AbsoluteFill>;})}</>;
}

// ---------------------------------------------------------------- light line graph (sits above the pushed-back speaker)
export type GraphSeries={label:string;color:string;values:number[];at:number;dur?:number;area?:boolean;width?:number};
const smooth=(pts:[number,number][])=>{let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
 d+=` C${p1[0]+(p2[0]-p0[0])/6},${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6},${p2[1]-(p3[1]-p1[1])/6} ${p2[0]},${p2[1]}`;}return d;};
export function GraphLight({series,t,k,title,xLabels,x=60,y=96,w=960,h=430}:{series:GraphSeries[];t:number;k:number;title?:string;xLabels?:string[];x?:number;y?:number;w?:number;h?:number}){
 const L=70,R=30,T=96,B=56,cw=w-L-R,chh=h-T-B;
 return <div style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:k,transform:`translateY(${(1-k)*-40}px)`,background:'#ffffff',borderRadius:34,boxShadow:'0 18px 44px rgba(0,0,0,.12)'}}>
  <div style={{position:'absolute',left:34,top:26,fontFamily:UI,fontWeight:700,fontSize:22,letterSpacing:'.14em',textTransform:'uppercase',color:'#8b867d'}}>{title}</div>
  <div style={{position:'absolute',right:30,top:22,display:'flex',gap:22}}>{series.map((s,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:10,fontFamily:UI,fontWeight:700,fontSize:24,color:'#2b2b30',opacity:interpolate(t,[s.at-.2,s.at+.2],[.35,1],clamp)}}>
   <div style={{width:16,height:16,borderRadius:8,background:s.color}}/>{s.label}</div>)}</div>
  <svg width={w} height={h} style={{position:'absolute',left:0,top:0,overflow:'visible'}}>
   {[0,1,2,3].map(i=><line key={i} x1={L} x2={L+cw} y1={T+chh*i/3} y2={T+chh*i/3} stroke="#ece7df" strokeWidth="2"/>)}
   <line x1={L} x2={L+cw} y1={T+chh} y2={T+chh} stroke="#d8d1c6" strokeWidth="2.5"/>
   {(xLabels??[]).map((l,i,a)=><text key={i} x={L+cw*i/(a.length-1)} y={h-20} textAnchor={i===0?'start':i===a.length-1?'end':'middle'} fontFamily="Plus Jakarta Sans" fontWeight="600" fontSize="21" fill="#9a958c">{l}</text>)}
   {series.map((s,i)=>{const pts=s.values.map((v,j)=>[L+cw*j/(s.values.length-1),T+chh*(1-v)] as [number,number]),d=smooth(pts),q=interpolate(t,[s.at,s.at+(s.dur??1.6)],[0,1],{...clamp,easing:inOut});
    if(q<=0)return null;const tip=pts[Math.min(pts.length-1,Math.round(q*(pts.length-1)))],end=q>.97,id=`gl${i}`;
    return <g key={i}>
     {s.area&&<><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".28"/><stop offset="1" stopColor={s.color} stopOpacity="0"/></linearGradient>
      <clipPath id={id+'c'}><rect x={L} y={0} width={cw*q} height={h}/></clipPath></defs>
      <path d={`${d} L${L+cw},${T+chh} L${L},${T+chh} Z`} fill={`url(#${id})`} clipPath={`url(#${id}c)`}/></>}
     <path d={d} fill="none" stroke={s.color} strokeWidth={s.width??8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-q}/>
     {end&&<g><circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r={13} fill="#fff" stroke={s.color} strokeWidth="6"/></g>}
     {!end&&<circle cx={tip[0]} cy={tip[1]} r={8} fill={s.color}/>}
    </g>;})}
  </svg>
 </div>;
}
