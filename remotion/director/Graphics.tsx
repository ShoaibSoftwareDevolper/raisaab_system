import React from 'react';
import {Img,staticFile} from 'remotion';
import {graphicPose,eased,clamp01} from './motion';
import {fitTextSize} from '../mg/typography';
import type {Graphic} from './types';
export function Graphics({items,t,font,accent}:{items:(Graphic&{a:number;b:number})[];t:number;font:string;accent:string}){
 return <>{items.map(g=>{if(t<g.a||t>=g.b)return null;
  const p=graphicPose(t,g),color=g.color??accent,progress=eased((t-g.a)/Math.min(1.2,(g.b-g.a)/2),'power3.out');
  const text=g.kind==='counter'?`${Math.round((g.value??0)*progress).toLocaleString('en-US')}${g.suffix??''}`:g.text??'';
  return <div key={g.id} data-graphic={g.id} style={{position:'absolute',left:g.x,top:g.y,width:g.w,height:g.h,opacity:p.opacity,
   transform:`perspective(1200px) translate(${p.x}px,${p.y}px) scale(${p.scale}) rotate(${p.rotate}deg) rotateY(${p.tilt}deg)`,
   filter:p.opacity<.98?`blur(${(1-p.opacity)*8}px)`:undefined,transformOrigin:'50% 50%'}}>
   {(g.kind==='object'||g.kind==='card')&&<Img src={staticFile(g.src!)} style={{width:'100%',height:'100%',objectFit:g.kind==='object'?'contain':'cover',borderRadius:g.kind==='card'?28:0,boxShadow:g.kind==='card'?'0 18px 50px #0004':undefined}}/>}
   {(g.kind==='text'||g.kind==='counter')&&<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:font,fontWeight:800,fontSize:fitTextSize(text,g.size??80,g.w-24,font,800),color,background:g.background,borderRadius:24,whiteSpace:'nowrap'}}>{text}</div>}
   {g.kind==='line'&&<svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`}><path d={`M8 ${g.h/2} Q${g.w/2} ${g.h*.15} ${g.w-8} ${g.h/2}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-clamp01(progress)}/></svg>}
  </div>;
 })}</>;
}
