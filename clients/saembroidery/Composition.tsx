import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,continueRender,delayRender,interpolate,staticFile,useCurrentFrame} from 'remotion';
import gsap from 'gsap';
import type {VideoProps} from '../../remotion/Film';
import timeline from './timeline.json';

export const TOTAL_SECONDS=timeline.duration;
const FPS=30,GREEN='#164D3B',INK='#183B30',IVORY='#F4F1E9',MINT='#BED9AA';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=gsap.parseEase('power3.out') as (p:number)=>number;
const k=(t:number,d=.55)=>ease(Math.max(0,Math.min(1,t/d)));
const F=(s:number)=>Math.round(s*FPS);
const BASE='assets/clients/saembroidery/';
type Shot=typeof timeline.scenes[number];
const files={
 'broll-product':'videos/Bobbin_case_on_workbench_a77fd9b1_1080p.mp4',
 'broll-workshop':'videos/Juki_industrial_sewing_machine_head_9234b93b_1080p.mp4',
 'broll-cleaning':'videos/Technician_cleaning_sewing_machi…_eb1582e8_1080p.mp4',
 'broll-stitches':'videos/Cotton_fabric_with_green_stitching_c92a310a_1080p.mp4',
 voice:'audio/bobbin-guide-sarah.mp3',music:'audio/precision-groove.wav',
 product:'images/bobbin-case-cutout-v1.png',logo:'logos/logo.webp',
};
function source(p:VideoProps,id:keyof typeof files){const a=p.assets.find(a=>a.id===id);return a&&p.base?p.base+a.file:staticFile(BASE+files[id]);}
function Font(){const [h]=useState(()=>delayRender('Load Inter'));useEffect(()=>{const face=new FontFace('SA Inter',`url(${staticFile('assets/fonts/Inter.ttf')})`,{weight:'100 900'});face.load().then(f=>{document.fonts.add(f);continueRender(h)}).catch(()=>continueRender(h));},[h]);return null;}
const titles:Record<string,string[]>={hero:['BOBBIN','CASE'],model:['MATCH YOUR','MODEL'],power:['POWER','OFF'],remove:['REMOVE','GENTLY'],clean:['CLEAR','THE LINT'],match:['CHECK','THE FIT'],thread:['THREAD.','SEAT.'],test:['TEST ON','SCRAP'],cta:['FIND THE','RIGHT PART']};
function Headline({shot,t,dark=false}:{shot:Shot;t:number;dark?:boolean}){const enter=k(t,.48);return <div style={{position:'absolute',left:76,right:76,top:160,fontWeight:900,fontSize:shot.id==='cta'?109:117,letterSpacing:'-.055em',lineHeight:.97,color:dark?'#fff':GREEN,transform:`translateY(${(1-enter)*32}px)`,opacity:enter,filter:`blur(${(1-enter)*5}px)`}}>{titles[shot.id].map((line,i)=><div key={line} style={{transform:`translateY(${(1-k(t-i*.06,.5))*20}px)`}}>{line}</div>)}</div>;}
function ThreadLine({t,dark=false}:{t:number;dark?:boolean}){return <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}><path d="M-40 1590 C170 1590 130 1500 350 1500 S680 1635 840 1530 S1000 1440 1120 1450" fill="none" stroke={dark?'#dce9c8':GREEN} strokeWidth="3" opacity=".42" pathLength="1" strokeDasharray="1" strokeDashoffset={1-k(t,1.2)}/></svg>;}
function Footer({children,t,dark=false}:{children:React.ReactNode;t:number;dark?:boolean}){return <div style={{position:'absolute',left:76,right:76,top:1515,color:dark?'#fff':GREEN,fontSize:49,fontWeight:800,lineHeight:1.12,letterSpacing:'-.025em',opacity:k(t-.18),transform:`translateY(${(1-k(t-.18))*20}px)`}}>{children}</div>;}
function Photo({p,t,small=false}:{p:VideoProps;t:number;small?:boolean}){return <Img src={source(p,'product')} style={{position:'absolute',left:small?30:-100,top:small?490:510,width:small?1020:1280,height:small?740:870,objectFit:'contain',transform:`translateY(${(1-k(t,.7))*40}px) rotate(${-3+3*k(t,.8)}deg) scale(${.96+.04*k(t,.8)})`,opacity:k(t,.4)}}/>;}
function Power({t}:{t:number}){const gap=80*k(t-.55,1);return <svg viewBox="0 0 1080 1000" style={{position:'absolute',top:480,width:1080,height:1000}} fill="none" stroke={GREEN} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
 <path d="M-30 660 H165 Q250 660 250 570 V500" strokeWidth="18"/><g transform={`translate(${-gap} 0)`}><rect x="235" y="350" width="220" height="245" rx="70" fill={IVORY}/><path d="M455 410 H525 M455 535 H525" strokeWidth="18"/></g>
 <rect x="635" y="290" width="245" height="365" rx="42" fill="#E5E9DD"/><path d="M700 390 v70 M810 390 v70" strokeWidth="18"/><circle cx="755" cy="555" r="12" fill={GREEN} stroke="none"/>
 <path d="M535 750 H785" strokeWidth="3"/><circle cx="535" cy="750" r="10" fill={GREEN} stroke="none"/><text x="660" y="845" fill={GREEN} stroke="none" fontFamily="SA Inter" fontSize="51" fontWeight="800" textAnchor="middle">UNPLUG</text>
 </svg>;}
function Removal({t}:{t:number}){const latch=k(t-.8,.75),pull=k(t-2.3,1);return <svg viewBox="0 0 1080 1000" style={{position:'absolute',top:450,width:1080,height:1000}} fill="none" stroke={GREEN} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
 <circle cx="565" cy="475" r="270" stroke="#c6d0c2" strokeWidth="3"/><circle cx="565" cy="475" r="230" stroke="#c6d0c2" strokeWidth="3" strokeDasharray="8 20"/>
 <g transform={`translate(${-95*pull} ${-18*pull})`}><circle cx="565" cy="475" r="185" fill="#E1E5DC"/><circle cx="565" cy="475" r="52" fill={IVORY}/><path d="M425 360 Q565 285 705 360" strokeWidth="3"/>
 <g transform={`rotate(${-24*latch} 565 475)`}><rect x="535" y="355" width="60" height="245" rx="22" fill={IVORY}/><circle cx="565" cy="475" r="19" fill="#A9BEA1" strokeWidth="5"/></g></g>
 <path d="M285 760 H725 M310 735 L285 760 L310 785" strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={1-pull}/>
 <text x="540" y="885" fill={GREEN} stroke="none" fontFamily="SA Inter" fontSize="50" fontWeight="800" textAnchor="middle">NO FORCE</text>
 </svg>;}
function Thread({t}:{t:number}){const drawn=k(t-.3,1.5),seat=k(t-3.8,1);return <svg viewBox="0 0 1080 1000" style={{position:'absolute',top:450,width:1080,height:1000}} fill="none" stroke={GREEN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
 <g transform={`translate(0 ${-55*(1-seat)})`}><ellipse cx="540" cy="350" rx="190" ry="80" fill="#D4E3CA"/><path d="M350 350 V565 C350 670 730 670 730 565 V350" fill="#E0E7D8"/><ellipse cx="540" cy="565" rx="190" ry="80"/><ellipse cx="540" cy="350" rx="48" ry="21" fill={IVORY}/>
 {[410,443,476,509].map(y=><path key={y} d={`M360 ${y} Q540 ${y+110} 720 ${y}`} strokeWidth="3" stroke="#819C76"/>)}</g>
 <path d="M-30 770 C170 600 245 870 390 750 S695 680 845 775 S1035 630 1110 685" strokeWidth="10" stroke={GREEN} pathLength="1" strokeDasharray="1" strokeDashoffset={1-drawn}/>
 <path d="M510 900 H570 M540 870 V930" opacity={seat} strokeWidth="5"/>
 </svg>;}
function Model({t}:{t:number}){const q=k(t-.15,.8);return <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0,width:'100%',height:'100%'}} fill="none" stroke={GREEN} strokeWidth="4"><path d="M130 1320 V1400 H300 M780 1400 H950 V1320 M130 1060 V980 H300 M780 980 H950 V1060" opacity={q}/><path d="M540 1415 V1480" pathLength="1" strokeDasharray="1" strokeDashoffset={1-q}/></svg>;}
function Broll({p,id,t}:{p:VideoProps;id:keyof typeof files;t:number}){return <AbsoluteFill style={{transform:`scale(${1.015+.025*Math.min(1,t/5)})`,opacity:k(t,.3)}}><OffthreadVideo src={source(p,id)} muted startFrom={3} playbackRate={.96} style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>;}
function View({shot,p}:{shot:Shot;p:VideoProps}){const t=useCurrentFrame()/FPS;
 const clip=({hero:'broll-product',model:'broll-workshop',clean:'broll-cleaning',match:'broll-product',test:'broll-stitches'} as Record<string,keyof typeof files>)[shot.id];const dark=shot.id==='test';
 return <AbsoluteFill style={{background:IVORY,overflow:'hidden',opacity:k(t,.18)}}>
  {clip&&<Broll p={p} id={clip} t={t}/>}
  {clip&&!dark&&<AbsoluteFill style={{background:'linear-gradient(180deg,rgba(244,241,233,.60),rgba(244,241,233,0) 38%)'}}/>}
  {!clip&&<><div style={{position:'absolute',width:1000,height:1000,left:360,top:710,borderRadius:'50%',border:'1px solid #c8d2c2',transform:`translateX(${25*Math.sin(t*.5)}px)`}}/><ThreadLine t={t}/></>}
  <Headline shot={shot} t={t} dark={dark}/>
  {shot.id==='model'&&<Model t={t}/>}
  {shot.id==='power'&&<Power t={t}/>}
  {shot.id==='remove'&&<Removal t={t}/>}
  {shot.id==='match'&&<Model t={t}/>}
  {shot.id==='thread'&&<Thread t={t}/>}
  {shot.id==='cta'&&<><Photo p={p} t={t} small/><Img src={source(p,'logo')} style={{position:'absolute',left:275,top:1190,width:530,height:190,objectFit:'contain',opacity:k(t-.2)}}/><div style={{position:'absolute',left:76,right:76,top:1680,textAlign:'center',fontSize:46,fontWeight:800,color:GREEN}}>saembroidery.com</div></>}
  {shot.id==='hero'&&<Footer t={t}>Change it with care.</Footer>}
  {shot.id==='model'&&<Footer t={t}>Check the exact model.</Footer>}
  {shot.id==='power'&&<Footer t={t}>Wait until movement stops.</Footer>}
  {shot.id==='remove'&&<Footer t={t}>Follow your machine manual.</Footer>}
  {shot.id==='clean'&&<Footer t={t}>Brush away loose lint.</Footer>}
  {shot.id==='match'&&<Footer t={t}>Match the original part.</Footer>}
  {shot.id==='thread'&&<Footer t={t}>Use your model’s thread path.<br/>Seat securely.</Footer>}
  {shot.id==='test'&&<Footer t={t} dark>Inspect the stitches.</Footer>}
  {shot.id==='cta'&&<Footer t={t}>Send your model number<br/>and a clear photo.</Footer>}
  {!['hero','cta'].includes(shot.id)&&<div style={{position:'absolute',left:76,top:1780,width:180,height:4,background:dark?'#ffffff40':'#164d3b25'}}><div style={{height:'100%',width:`${Math.min(1,t/(shot.end-shot.start))*100}%`,background:dark?'#fff':GREEN}}/></div>}
 </AbsoluteFill>;
}
export default function Video(p:VideoProps){const t=useCurrentFrame()/FPS;const musicVolume=(f:number)=>{const s=f/FPS;const fade=Math.min(Math.max(0,s/.8),Math.max(0,(TOTAL_SECONDS-s)/1.1),1);const speaking=timeline.words.some(w=>s>w.start-.1&&s<w.end+.2);return fade*(speaking?.14:.19);};
 return <AbsoluteFill style={{fontFamily:'SA Inter,Inter,sans-serif',fontWeight:800,background:IVORY,color:INK}}><Font/>
  {timeline.scenes.map(shot=><Sequence key={shot.id} from={F(shot.start)} durationInFrames={Math.min(F(TOTAL_SECONDS)-F(shot.start),F(shot.end)-F(shot.start)+6)}><View shot={shot} p={p}/></Sequence>)}
  <Sequence from={F(timeline.voiceStart)}><Audio src={source(p,'voice')} volume={1}/></Sequence>
  <Audio src={source(p,'music')} volume={musicVolume}/>
  {[4.391,7.923,17.388,26.572].map((at,i)=><Sequence key={i} from={Math.max(0,F(at-.08))} durationInFrames={30}><Audio src={staticFile('assets/audio/soft-whoosh.mp3')} volume={.065}/></Sequence>)}
  <AbsoluteFill style={{background:IVORY,opacity:interpolate(t,[TOTAL_SECONDS-.42,TOTAL_SECONDS],[0,1],clamp),pointerEvents:'none'}}/>
 </AbsoluteFill>;
}
