import React from 'react';
import {interpolate,Easing} from 'remotion';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=Easing.bezier(.22,1,.36,1);
const reveal=(t:number,a:number,d=1)=>interpolate(t,[a,a+d],[0,1],{...clamp,easing:ease});
/** Narrative diagrams over the source footage. No cards, raster background or vignette. */
export function Relationships({o,t}:{o:{at:number;until:number;separateAt:number;rebuildAt:number;y?:number;scale?:number};t:number}){
 const intro=reveal(t,o.at,.7),exit=1-reveal(t,o.until-.4,.4),sep=reveal(t,o.separateAt,1.1),build=reveal(t,o.rebuildAt,.8);
 const join=reveal(t,o.at+.25,1.2),gap=175-110*join+155*sep;
 const titles=[{text:'Repair the marriage',at:o.at,end:o.separateAt},{text:'Navigate separation',at:o.separateAt,end:o.rebuildAt},{text:'Rebuild your life',at:o.rebuildAt,end:o.until}];
 return <div style={{position:'absolute',left:70,top:o.y??235,width:940,height:430,transformOrigin:'50% 0',transform:`scale(${o.scale??1})`,opacity:intro*exit,fontFamily:'Inter',color:'#fff',textShadow:'0 2px 4px #000a'}}>
  <div style={{position:'relative',height:90}}>{titles.map((label,i)=>{const k=reveal(t,label.at,.4),out=1-reveal(t,label.end-.2,.2);return <div key={i} style={{position:'absolute',inset:0,fontWeight:800,fontSize:68,textAlign:'center',letterSpacing:'-.035em',opacity:k*out,transform:`translateY(${(1-k)*18}px)`,filter:k<.98?`blur(${(1-k)*5}px)`:undefined}}>{label.text}</div>;})}</div>
  <svg width="940" height="310" viewBox="0 0 940 310" style={{filter:'drop-shadow(0 2px 2px #0008)'}}>
   <g opacity={1-build} fill="none" strokeWidth="7">
    <circle cx={470-gap} cy="150" r="95" stroke="#f4eee2"/>
    <circle cx={470+gap} cy="150" r="95" stroke="#E4B430"/>
    <path d={`M${470-gap+96} 150 H${470+gap-96}`} stroke="#E4B430" strokeWidth="3" opacity={sep} strokeDasharray="8 10"/>
   </g>
   <g opacity={build} fill="none" stroke="#E4B430" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M165 260 H340 V205 H510 V135 H680 V65 H775" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-reveal(t,o.rebuildAt+.1,1.8)}/>
    <path d="M748 42 L776 65 L748 88" opacity={reveal(t,o.rebuildAt+1.5,.4)}/>
   </g>
  </svg>
 </div>;
}
