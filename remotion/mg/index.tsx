import React from 'react';
import {interpolate,Easing} from 'remotion';
import {evolvePath,getLength,getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';

// Motion-graphics kit: code-only SVG building blocks for talking-head reels (see README.md).
// Everything is a pure function of time `t` (seconds), so it renders identically in chunks.
// Render inside an <svg viewBox="0 0 1080 1920"> that contains <MGDefs/> once.

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const EASE={out:Easing.bezier(.16,1,.3,1),inOut:Easing.bezier(.45,0,.55,1),soft:Easing.bezier(.33,0,.2,1),in:Easing.bezier(.5,0,.9,.4)};
/** 0→1 from time a over d seconds. */
export const prog=(t:number,a:number,d:number,e=EASE.inOut)=>interpolate(t,[a,a+d],[0,1],{...clamp,easing:e});
/** Envelope: fades in at a, out ending at b. */
export const env=(t:number,a:number,b:number,fin=.9,fout=.9)=>Math.min(prog(t,a,fin),1-prog(t,b-fout,fout));
export const mix=(a:number,b:number,k:number)=>a+(b-a)*k;
/** Blend two #rrggbb colours. */
export const mixColor=(c1:string,c2:string,k:number)=>{const p=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=p(c1),b=p(c2);
 return '#'+a.map((v,i)=>Math.round(mix(v,b[i],Math.max(0,Math.min(1,k)))).toString(16).padStart(2,'0')).join('');};

// ---------------------------------------------------------------- shapes
/** Full circle as a path that starts (and ends) at `startDeg` (0 = top, clockwise). */
export const circlePath=(cx:number,cy:number,r:number,startDeg=0)=>{const a=(startDeg-90)*Math.PI/180;
 const x0=cx+r*Math.cos(a),y0=cy+r*Math.sin(a),x1=cx-r*Math.cos(a),y1=cy-r*Math.sin(a);
 return `M${x0},${y0} A${r},${r} 0 1 1 ${x1},${y1} A${r},${r} 0 1 1 ${x0},${y0}`;};
/** Arc from a0 to a1 degrees (0 = top, clockwise). */
export const arcPath=(cx:number,cy:number,r:number,a0:number,a1:number)=>{const P=(d:number)=>[cx+r*Math.sin(d*Math.PI/180),cy-r*Math.cos(d*Math.PI/180)];
 const [x0,y0]=P(a0),[x1,y1]=P(a1);return `M${x0},${y0} A${r},${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${x1},${y1}`;};
/** Smooth curve through points (Catmull-Rom → cubic Bézier). */
export const smoothPath=(pts:[number,number][],tension=.5)=>{if(pts.length<2)return '';let d=`M${pts[0][0]},${pts[0][1]}`;
 for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;const k=tension/3;
  d+=` C${p1[0]+(p2[0]-p0[0])*k},${p1[1]+(p2[1]-p0[1])*k} ${p2[0]-(p3[0]-p1[0])*k},${p2[1]-(p3[1]-p1[1])*k} ${p2[0]},${p2[1]}`;}return d;};
/** Heart outline centred on cx, from top cleft y0 to tip y1, half-width hw. Starts at the cleft. */
export const heartPath=(cx:number,y0:number,y1:number,hw:number)=>{const h=y1-y0,top=y0-h*.18;
 return `M${cx},${y0} C${cx-hw*.12},${top} ${cx-hw*.55},${top-h*.02} ${cx-hw*.8},${top+h*.02} C${cx-hw*1.05},${top+h*.08} ${cx-hw*1.02},${y0+h*.3} ${cx-hw*.88},${y0+h*.42} C${cx-hw*.65},${y0+h*.68} ${cx-hw*.25},${y0+h*.82} ${cx},${y1}`+
  ` C${cx+hw*.25},${y0+h*.82} ${cx+hw*.65},${y0+h*.68} ${cx+hw*.88},${y0+h*.42} C${cx+hw*1.02},${y0+h*.3} ${cx+hw*1.05},${top+h*.08} ${cx+hw*.8},${top+h*.02} C${cx+hw*.55},${top-h*.02} ${cx+hw*.12},${top} ${cx},${y0}`;};
/** Pulse / ECG line across [x0,x1] at baseline y; beats at the given fractions. */
export const ecgPath=(x0:number,x1:number,y:number,amp:number,beats:number[])=>{let d=`M${x0},${y}`;const w=x1-x0;
 for(const b of beats){const x=x0+w*b;d+=` L${x-46},${y} L${x-30},${y-amp*.18} L${x-18},${y} L${x-8},${y+amp*.22} L${x+4},${y-amp} L${x+16},${y+amp*.42} L${x+28},${y} L${x+52},${y-amp*.14} L${x+74},${y}`;}
 return d+` L${x1},${y}`;};

// ---------------------------------------------------------------- defs
/** Put once inside each <svg>: glow filters, glass gradients, bottom-fade mask (`url(#mg-fade)`, fades y 780→935). */
export function MGDefs({fadeFrom=780,fadeTo=935}:{fadeFrom?:number;fadeTo?:number}){
 return <defs>
  <filter id="mg-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/></feMerge></filter>
  <filter id="mg-glow-s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="mg-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <linearGradient id="mg-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".13"/><stop offset="1" stopColor="#fff" stopOpacity=".03"/></linearGradient>
  <linearGradient id="mg-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55"/><stop offset=".5" stopColor="#fff" stopOpacity=".12"/><stop offset="1" stopColor="#fff" stopOpacity=".35"/></linearGradient>
  <linearGradient id="mg-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".22"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
  <linearGradient id="mg-fade-g" gradientUnits="userSpaceOnUse" x1="0" y1={fadeFrom} x2="0" y2={fadeTo}><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient>
  <mask id="mg-fade" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><rect x="-400" y="-400" width="1880" height="2720" fill="url(#mg-fade-g)"/></mask>
 </defs>;
}

// ---------------------------------------------------------------- primitives
type DrawProps={d:string;p:number;color:string;width?:number;glow?:number;opacity?:number;head?:boolean;dash?:string;cap?:'round'|'butt'};
/** Stroke that draws on as p goes 0→1 (and un-draws as p falls). Optional glow and a bright travelling head. */
export function Draw({d,p,color,width=8,glow=0,opacity=1,head=false,dash,cap='round'}:DrawProps){
 const q=Math.max(0,Math.min(1,p));if(q<=.0005||opacity<=0)return null;
 const ev=evolvePath(q,d);const common={d,fill:'none',stroke:color,strokeLinecap:cap,strokeLinejoin:'round' as const};
 const dashProps=dash?{strokeDasharray:dash}:{strokeDasharray:ev.strokeDasharray,strokeDashoffset:ev.strokeDashoffset};
 let tip:React.ReactNode=null;
 if(head&&q<.999){const L=getLength(d),pt=getPointAtLength(d,L*q);tip=<g><circle cx={pt.x} cy={pt.y} r={width*2.2} fill={color} opacity=".45" filter="url(#mg-glow-s)"/><circle cx={pt.x} cy={pt.y} r={width*.8} fill="#fff"/></g>;}
 return <g opacity={opacity}>
  {glow>0&&<path {...common} {...dashProps} strokeWidth={width+glow} opacity=".55" filter="url(#mg-glow)"/>}
  <path {...common} {...dashProps} strokeWidth={width}/>
  <path {...common} {...dashProps} strokeWidth={Math.max(1,width*.28)} stroke="#fff" opacity=".55"/>
  {tip}
 </g>;
}
/** Point on a path at fraction q (for dots that ride a line). */
export const pointOn=(d:string,q:number)=>getPointAtLength(d,getLength(d)*Math.max(0,Math.min(1,q)));

/** Frosted glass panel with a light sweep travelling across it. */
export function Glass({x,y,w,h,r=36,k=1,t=0,sweepEvery=4}:{x:number;y:number;w:number;h:number;r?:number;k?:number;t?:number;sweepEvery?:number}){
 if(k<=0)return null;const s=((t%sweepEvery)/sweepEvery)*1.6-.3;const id=`mg-gc-${Math.round(x)}-${Math.round(y)}`;
 return <g opacity={k}>
  <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={r}/></clipPath>
  <rect x={x} y={y} width={w} height={h} rx={r} fill="url(#mg-glass)"/>
  <g clipPath={`url(#${id})`}><rect x={x+w*s-160} y={y-40} width="320" height={h+80} fill="url(#mg-sweep)" transform={`skewX(-18)`} style={{transformBox:'fill-box'}}/></g>
  <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke="url(#mg-edge)" strokeWidth="2.5"/>
 </g>;
}

/** Animated line chart: values 0..1 left→right, drawn to progress p, with soft area fill and a glowing tip. */
export function LineChart({x,y,w,h,values,p,color,fillColor,width=10,grid=5,labels,k=1,labelColor='#fff',labelOpacity=1}:{
 x:number;y:number;w:number;h:number;values:number[];p:number;color:string;fillColor?:string;width?:number;grid?:number;labels?:string[];k?:number;labelColor?:string;labelOpacity?:number}){
 if(k<=0)return null;const pts=values.map((v,i)=>[x+w*i/(values.length-1),y+h-v*h] as [number,number]);const d=smoothPath(pts);
 const q=Math.max(0,Math.min(1,p)),tip=q>0?pointOn(d,q):null;const id=`mg-lc-${Math.round(x)}-${Math.round(y)}`;
 return <g opacity={k}>
  {Array.from({length:grid+1},(_,i)=><line key={i} x1={x} x2={x+w} y1={y+h*i/grid} y2={y+h*i/grid} stroke="#fff" strokeOpacity={i===grid?.35:.12} strokeWidth="2" strokeDasharray={i===grid?undefined:'6 10'}/>)}
  {labels&&labels.map((l,i)=><text key={i} x={x-18} y={y+h-h*i/(labels.length-1)+14} textAnchor="end" fontFamily="Poppins" fontWeight="700" fontSize="40" fill={labelColor} opacity={.75*labelOpacity}>{l}</text>)}
  {fillColor&&tip&&<><clipPath id={id}><rect x={x} y={y-20} width={tip.x-x} height={h+40}/></clipPath>
   <linearGradient id={id+'-f'} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y+h}><stop offset="0" stopColor={fillColor} stopOpacity=".42"/><stop offset="1" stopColor={fillColor} stopOpacity="0"/></linearGradient>
   <path d={`${d} L${x+w},${y+h} L${x},${y+h} Z`} fill={`url(#${id}-f)`} clipPath={`url(#${id})`}/></>}
  <Draw d={d} p={q} color={color} width={width} glow={14}/>
  {tip&&<g><circle cx={tip.x} cy={tip.y} r={34} fill={color} opacity=".35" filter="url(#mg-glow-s)"/><circle cx={tip.x} cy={tip.y} r={13} fill="#fff"/></g>}
 </g>;
}

/** Drifting dust / sparks (noise-driven, deterministic). Rises at `rise` px/s and wraps inside the box. */
export function Particles({t,n=24,x,y,w,h,color='#ffe3a0',size=4,rise=40,opacity=1,seed='p'}:{t:number;n?:number;x:number;y:number;w:number;h:number;color?:string;size?:number;rise?:number;opacity?:number;seed?:string}){
 if(opacity<=0)return null;
 return <g opacity={opacity}>{Array.from({length:n},(_,i)=>{const bx=(noise2D(seed+'x',i*.73,0)*.5+.5),by=(noise2D(seed+'y',i*.91,0)*.5+.5);
  const px=x+bx*w+noise2D(seed+'dx',i,t*.25)*28,py=y+(((by*h-t*rise*(.6+.4*bx))%h)+h)%h;
  const tw=.4+.6*Math.abs(Math.sin(t*1.7+i*1.3)),r=size*(.6+.8*((i*37)%10)/10);
  return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={tw}/>;})}</g>;
}
/** Four-point sparkle. */
export const Sparkle=({x,y,s,color='#fff6d8',opacity=1}:{x:number;y:number;s:number;color?:string;opacity?:number})=>s<=0?null:
 <path d="M0,-1 L.18,-.18 L1,0 L.18,.18 L0,1 L-.18,.18 L-1,0 L-.18,-.18Z" transform={`translate(${x} ${y}) scale(${s})`} fill={color} opacity={opacity}/>;
/** Soft light rays from a point. */
export function Rays({cx,cy,n=14,len=900,spread=5,rot=0,color='#ffd77a',opacity=.4}:{cx:number;cy:number;n?:number;len?:number;spread?:number;rot?:number;color?:string;opacity?:number}){
 if(opacity<=0)return null;const id=`mg-ray-${Math.round(cx)}-${Math.round(cy)}`;
 return <g opacity={opacity}><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={len}><stop offset="0" stopColor={color} stopOpacity=".9"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient></defs>
  {Array.from({length:n},(_,i)=>{const a=(i/n)*360+rot;return <path key={i} d={`M${cx},${cy} L${cx-spread*len/100},${cy-len} L${cx+spread*len/100},${cy-len}Z`} transform={`rotate(${a} ${cx} ${cy})`} fill={`url(#${id})`}/>;})}</g>;
}
/** Soft radial glow blob (cheap: gradient, no filter). */
export function GlowBlob({cx,cy,rx,ry,color,opacity=1}:{cx:number;cy:number;rx:number;ry:number;color:string;opacity?:number}){
 if(opacity<=0)return null;const id=`mg-gb-${Math.round(cx)}-${Math.round(cy)}-${color.slice(1)}`;
 return <g opacity={opacity}><defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity=".8"/><stop offset=".55" stopColor={color} stopOpacity=".25"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient></defs>
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`}/></g>;
}
