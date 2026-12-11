import React from 'react';
import {interpolate,Easing} from 'remotion';

// Reusable editorial diagrams: reveal the consequence of an idea, then show a choice of paths.
// All inputs are real narrative labels/timings. No numerical claims or decorative stock icons.
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=Easing.bezier(.22,1,.36,1);
const reveal=(t:number,a:number,d=.65)=>interpolate(t,[a,a+d],[0,1],{...clamp,easing:ease});
export type StoryItem={label:string;at:number;icon?:'moon'|'focus'|'pulse'|'family'|'repair'|'navigate'|'grow'};
export type StoryOverlay={at:number;until:number;title?:string;items:StoryItem[];x?:number;y?:number;width?:number;scale?:number;accent?:string;font?:string};
function Symbol({kind,color,k}:{kind?:StoryItem['icon'];color:string;k:number}){
 const paths:Record<string,string>={
  moon:'M40 8 A24 24 0 1 0 56 45 A25 25 0 0 1 40 8Z',
  focus:'M10 24 V10 H24 M40 10 H54 V24 M54 40 V54 H40 M24 54 H10 V40 M23 32 H41 M32 23 V41',
  pulse:'M5 34 H18 L25 19 L34 48 L43 28 L48 34 H60',
  family:'M14 31 A8 8 0 1 0 14 15 A8 8 0 1 0 14 31 M48 31 A8 8 0 1 0 48 15 A8 8 0 1 0 48 31 M31 42 A7 7 0 1 0 31 28 A7 7 0 1 0 31 42 M3 56 V45 Q14 33 23 43 M41 43 Q49 33 60 45 V56 M20 59 V51 Q31 41 42 51 V59',
  repair:'M10 31 L31 11 L54 31 M17 28 V55 H47 V28 M25 55 V40 H39 V55',
  navigate:'M13 53 C53 53 9 11 51 11 M42 6 L53 11 L47 21',
  grow:'M11 54 H55 M21 51 V35 M33 51 V23 M45 51 V11',
 };
 return <svg width="64" height="64" viewBox="0 0 64 64"><path d={paths[kind??'focus']} stroke={color} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-k}/></svg>;
}
export function CauseMap({o,t}:{o:StoryOverlay;t:number}){
 const x=o.x??70,y=o.y??170,w=o.width??940,C=o.accent??'#E4B430',font=o.font??'Inter',intro=reveal(t,o.at);
 return <div style={{position:'absolute',left:x,top:y,width:w,fontFamily:font,textShadow:'0 2px 4px #000b',transformOrigin:'50% 0',transform:`scale(${o.scale??1})`}}>
  <div style={{textAlign:'center',fontSize:86,fontWeight:800,color:'#f1eee7',opacity:intro,transform:`translateY(${(1-intro)*18}px)`}}>{o.title}</div>
  <svg width={w} height="290" style={{position:'absolute',left:0,top:85,filter:'drop-shadow(0 2px 2px #000b)'}}>
   <path d={`M${w/2} 0 V90 M110 90 H${w-110}`} stroke="#ffffff22" strokeWidth="2" fill="none"/>
   {o.items.map((it,i)=>{const px=110+i*(w-220)/Math.max(1,o.items.length-1),k=reveal(t,it.at,.8);
    return <path key={i} d={`M${w/2} 0 V90 H${px} V200`} stroke={C} strokeWidth="5" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-k} opacity={1}/>;})}
  </svg>
  <div style={{position:'absolute',left:0,top:295,width:w,display:'flex',justifyContent:'space-between'}}>{o.items.map((it,i)=>{const k=reveal(t,it.at+.08);return <div key={i} style={{width:220,textAlign:'center',opacity:k,transform:`translateY(${(1-k)*22}px)`}}>
   <div style={{margin:'0 auto 24px',width:112,height:112,borderRadius:28,display:'flex',alignItems:'center',justifyContent:'center'}}><Symbol kind={it.icon} color={C} k={reveal(t,it.at+.15,.7)}/></div>
   <div style={{fontWeight:800,fontSize:44,color:'#f5f1e8'}}>{it.label}</div>
  </div>;})}</div>
 </div>;
}
export function Pathway({o,t}:{o:StoryOverlay;t:number}){
 const x=o.x??70,y=o.y??180,w=o.width??940,C=o.accent??'#E4B430',font=o.font??'Inter';
 return <div style={{position:'absolute',left:x,top:y,width:w,fontFamily:font,textShadow:'0 2px 4px #000b',transformOrigin:'50% 0',transform:`scale(${o.scale??1})`}}>
  {o.title&&<div style={{fontSize:58,fontWeight:800,color:'#f1eee7',marginBottom:38,opacity:reveal(t,o.at)}}>{o.title}</div>}
  {o.items.map((it,i)=>{const k=reveal(t,it.at),active=t>=it.at&&(i===o.items.length-1||t<o.items[i+1].at),after=t>=it.at;
   return <div key={i} style={{display:'flex',gap:28,alignItems:'center',height:140,marginBottom:20,padding:'0 34px',borderRadius:24,border:`1px solid ${active?'#E4B43060':'#ffffff18'}`,background:active?'#E4B4300c':'#ffffff04',opacity:after?k*(.6+.4*Number(active)):0,transform:`translateX(${(1-k)*24}px)`}}>
    <Symbol kind={it.icon} color={active?C:'#b2b0aa'} k={k}/><div style={{fontSize:56,fontWeight:800,color:active?C:'#e2dfd7'}}>{it.label}</div>
   </div>;})}
 </div>;
}
