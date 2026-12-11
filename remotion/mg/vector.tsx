import React from 'react';
import {interpolate,Easing} from 'remotion';

// Polished vector-illustration kit (stock "family cartoon" look: no outlines, soft linear gradients lit from the
// top-left, gentle shade planes, eye whites + iris + catchlight, glossy hair). Small transparent vignettes
// (VIGNETTES) appear WITH a big word in front of the speaker's chest; each is drawn in a 400×400 box.

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const inOut=Easing.bezier(.45,0,.55,1),out=Easing.bezier(.16,1,.3,1);
const pr=(t:number,a:number,d:number,e=inOut)=>interpolate(t,[a,a+d],[0,1],{...clamp,easing:e});
const mix=(c1:string,c2:string,k:number)=>{const p=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=p(c1),b=p(c2);
 return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*Math.max(0,Math.min(1,k))).toString(16).padStart(2,'0')).join('');};
const dk=(c:string,k=.25)=>mix(c,'#000000',k),lt=(c:string,k=.25)=>mix(c,'#ffffff',k);

/** Linear gradient lit from the top-left: light → base → shade. */
function LG({id,c}:{id:string;c:string}){return <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={lt(c,.22)}/><stop offset=".55" stopColor={c}/><stop offset="1" stopColor={dk(c,.18)}/></linearGradient>;}

export type VLook={skin:string;hair:string;hairStyle:'quiff'|'long'|'kid';beard?:string;top:string;bottom:string;shoes:string;dress?:boolean;child?:boolean};
export const VLOOK:Record<string,VLook>={
 coach:{skin:'#e8b48e',hair:'#c9c6c0',hairStyle:'quiff',beard:'#bdb9b2',top:'#3e4656',bottom:'#59606e',shoes:'#3b2f2a'},
 woman:{skin:'#efc19f',hair:'#5a3a2a',hairStyle:'long',top:'#d97a7e',bottom:'#d97a7e',shoes:'#7a4a46',dress:true},
 child:{skin:'#efc19f',hair:'#5a3a2a',hairStyle:'kid',top:'#f2b443',bottom:'#5f7fb0',shoes:'#e8e2d8',child:true}};
export type VPose={armL?:number;armR?:number;elbowL?:number;elbowR?:number;tilt?:number;look?:number;mood?:number;closed?:boolean;sit?:boolean;bow?:number;bend?:number};

/** Front-view character, feet centre at (x,y), height h. armL/armR: degrees out from hanging (+ = raised outward). mood −1 sad … 1 smile. */
export function VPerson({id,x,y,h,look:L,pose={},opacity=1}:{id:string;x:number;y:number;h:number;look:VLook;pose?:VPose;opacity?:number}){
 if(opacity<=0)return null;
 const p={armL:8,armR:8,elbowL:0,elbowR:0,tilt:0,look:0,mood:.4,bow:0,bend:0,...pose},u=h/100,kid=!!L.child,hs=kid?1.32:1;
 const sit=!!p.sit,drop=sit?20*u:0;
 const hx=0,hy=(-86+(kid?-1:0))*u+drop+p.bow*3*u,hr=8.6*u*hs,hry=10*u*hs;
 const shY=-73*u+drop+(kid?3*u:0),waY=-44*u+drop,hipY=-38*u+drop,shW=(kid?12:15)*u,waW=(kid?10.5:12.5)*u;
 const g=(k:string)=>`url(#${id}-${k})`;
 const arm=(side:number,ang:number,el:number)=>{const a=(ang)*Math.PI/180*side,l1=15*u,l2=13.5*u,sx=side*(shW-1.5*u),sy=shY+2.5*u;
  const ex=sx+Math.sin(a)*l1,ey=sy+Math.cos(a)*l1,b=a+el*Math.PI/180*side,hx2=ex+Math.sin(b)*l2,hy2=ey+Math.cos(b)*l2;
  return <g><line x1={sx} y1={sy} x2={ex} y2={ey} stroke={g('top')} strokeWidth={8*u} strokeLinecap="round"/>
   <line x1={ex} y1={ey} x2={hx2} y2={hy2} stroke={L.dress?g('skin'):g('top')} strokeWidth={6.8*u} strokeLinecap="round"/>
   <circle cx={hx2} cy={hy2} r={3.6*u} fill={g('skin')}/></g>;};
 const leg=(side:number)=>sit?<g><ellipse cx={side*5*u} cy={hipY+3*u} rx={5.6*u} ry={4.4*u} fill={L.dress?g('skin'):g('bot')}/>
   <rect x={side*5*u-2.6*u} y={hipY+3*u} width={5.2*u} height={-hipY-3*u-1.5*u} rx={2.6*u} fill={L.dress?g('skin'):g('bot')}/>
   <ellipse cx={side*5*u+side*1*u} cy={-1*u} rx={4.4*u} ry={2*u} fill={L.shoes}/></g>
  :<g><rect x={side*5.6*u-(L.dress?3.4:4.6)*u} y={hipY} width={(L.dress?6.8:9.2)*u} height={-hipY-2*u} rx={(L.dress?3.4:4.4)*u} fill={L.dress?g('skin'):g('bot')}/>
   <ellipse cx={side*6*u+side*1.4*u} cy={-1.4*u} rx={5.6*u} ry={2.6*u} fill={L.shoes}/></g>;
 const torso=L.dress?`M${-shW},${shY+2*u} Q${-shW},${shY} ${-shW+3*u},${shY} L${shW-3*u},${shY} Q${shW},${shY} ${shW},${shY+2*u} L${waW},${waY} L${waW*1.7},${waY+(sit?12:24)*u} Q0,${waY+(sit?14:26)*u} ${-waW*1.7},${waY+(sit?12:24)*u} L${-waW},${waY}Z`
  :`M${-shW},${shY+2.5*u} Q${-shW},${shY} ${-shW+3.5*u},${shY} L${shW-3.5*u},${shY} Q${shW},${shY} ${shW},${shY+2.5*u} L${waW+.5*u},${hipY} L${-waW-.5*u},${hipY}Z`;
 const m=p.mood,ey=hy+.2*u*hs,ex=2.9*u*hs,lx=p.look*.6*u;
 const eye=(s:number)=>p.closed?<path d={`M${s*ex-1.6*u},${ey} Q${s*ex},${ey+1.1*u} ${s*ex+1.6*u},${ey}`} stroke="#3a2a22" strokeWidth={.55*u} fill="none" strokeLinecap="round"/>
  :<g><ellipse cx={s*ex} cy={ey} rx={1.75*u*hs} ry={1.15*u*hs} fill="#fff"/><circle cx={s*ex+lx} cy={ey+.1*u} r={.85*u*hs} fill="#3b2a20"/>
   <circle cx={s*ex+lx+.3*u} cy={ey-.25*u} r={.28*u*hs} fill="#fff"/><path d={`M${s*ex-1.9*u*hs},${ey-.4*u} Q${s*ex},${ey-1.6*u*hs} ${s*ex+1.9*u*hs},${ey-.5*u}`} stroke="#3a2a22" strokeWidth={.5*u} fill="none" strokeLinecap="round"/></g>;
 const brow=(s:number)=><path d={`M${s*ex-1.8*u},${ey-2.9*u*hs+s*m*.0} Q${s*ex},${ey-3.6*u*hs-(m<0?-.6*u*s*0:0)} ${s*ex+1.8*u},${ey-2.9*u*hs-(m<0?s*.9*u:0)}`} stroke={dk(L.hair,.35)} strokeWidth={.75*u} fill="none" strokeLinecap="round"/>;
 const mouthY=hy+4.8*u*hs;
 const mouth=m>.45?<g><path d={`M${-2.6*u},${mouthY-.4*u} Q0,${mouthY+2.6*u} ${2.6*u},${mouthY-.4*u}Z`} fill="#9e3b3b"/><path d={`M${-2.2*u},${mouthY-.25*u} Q0,${mouthY+.6*u} ${2.2*u},${mouthY-.25*u}Z`} fill="#fff"/></g>
  :<path d={`M${-2.2*u},${mouthY} Q0,${mouthY+m*2.4*u} ${2.2*u},${mouthY}`} stroke="#8a3d38" strokeWidth={.6*u} fill="none" strokeLinecap="round"/>;
 const hairBack=L.hairStyle==='long'?<path d={`M${-hr*1.12},${hy-hry*.2} Q${-hr*1.25},${hy-hry*1.25} 0,${hy-hry*1.18} Q${hr*1.25},${hy-hry*1.25} ${hr*1.12},${hy-hry*.2} L${hr*1.3},${shY+9*u} Q0,${shY+12*u} ${-hr*1.3},${shY+9*u}Z`} fill={g('hair')}/>:null;
 const hairTop=L.hairStyle==='quiff'?<g><path d={`M${-hr*1.04},${hy-hry*.05} Q${-hr*1.15},${hy-hry*1.25} ${-hr*.1},${hy-hry*1.32} Q${hr*.85},${hy-hry*1.42} ${hr*1.08},${hy-hry*.75} Q${hr*1.1},${hy-hry*.3} ${hr*1.02},${hy-hry*.05} Q${hr*.9},${hy-hry*.55} ${hr*.35},${hy-hry*.62} Q${-hr*.4},${hy-hry*.7} ${-hr*.85},${hy-hry*.45}Z`} fill={g('hair')}/>
   <path d={`M${-hr*.7},${hy-hry*.95} Q${hr*.1},${hy-hry*1.25} ${hr*.8},${hy-hry*.95}`} stroke="#fff" strokeOpacity=".45" strokeWidth={.8*u} fill="none" strokeLinecap="round"/></g>
  :L.hairStyle==='long'?<path d={`M${-hr*1.06},${hy+hry*.1} Q${-hr*1.1},${hy-hry*1.25} 0,${hy-hry*1.2} Q${hr*1.1},${hy-hry*1.25} ${hr*1.06},${hy+hry*.1} Q${hr*.8},${hy-hry*.6} ${hr*.1},${hy-hry*.55} Q${-hr*.5},${hy-hry*.5} ${-hr*1.06},${hy+hry*.1}Z`} fill={g('hair')}/>
  :<path d={`M${-hr*1.05},${hy-hry*.05} Q${-hr*1.1},${hy-hry*1.3} 0,${hy-hry*1.28} Q${hr*1.1},${hy-hry*1.3} ${hr*1.05},${hy-hry*.05} Q${hr*.6},${hy-hry*.6} 0,${hy-hry*.55} Q${-hr*.6},${hy-hry*.6} ${-hr*1.05},${hy-hry*.05}Z`} fill={g('hair')}/>;
 const beard=L.beard?<g><path d={`M${-hr*.95},${hy+hry*.05} Q${-hr*.9},${hy+hry*1.2} 0,${hy+hry*1.28} Q${hr*.9},${hy+hry*1.2} ${hr*.95},${hy+hry*.05} Q${hr*.7},${hy+hry*.62} ${hr*.32},${mouthY-.8*u} Q0,${mouthY-1.6*u} ${-hr*.32},${mouthY-.8*u} Q${-hr*.7},${hy+hry*.62} ${-hr*.95},${hy+hry*.05}Z`} fill={g('beard')}/>
  <path d={`M${-3*u},${mouthY-1.1*u} Q0,${mouthY-2.4*u} ${3*u},${mouthY-1.1*u} Q0,${mouthY-.4*u} ${-3*u},${mouthY-1.1*u}Z`} fill={dk(L.beard,.1)}/></g>:null;
 return <g opacity={opacity} transform={`translate(${x} ${y})`}>
  <defs><LG id={`${id}-skin`} c={L.skin}/><LG id={`${id}-top`} c={L.top}/><LG id={`${id}-bot`} c={L.bottom}/><LG id={`${id}-hair`} c={L.hair}/>{L.beard&&<LG id={`${id}-beard`} c={L.beard}/>}</defs>
  <ellipse cx={0} cy={0} rx={18*u} ry={3*u} fill="#000" opacity=".13"/>
  <g transform={`rotate(${p.bend} 0 ${hipY})`}>
   {hairBack}
   {leg(-1)}{leg(1)}
   {arm(-1,p.armL,p.elbowL)}{arm(1,p.armR,p.elbowR)}
   <path d={torso} fill={g('top')}/>
   <path d={`M${shW*.25},${shY} L${shW},${shY+2.5*u} L${waW+.5*u},${hipY} L${waW*.3},${hipY}Z`} fill="#000" opacity=".1"/>
   {!L.dress&&<path d={`M${-3*u},${shY} L0,${shY+5*u} L${3*u},${shY}`} fill={lt(L.top,.55)}/>}
   <rect x={-2.2*u} y={hy+hry*.8} width={4.4*u} height={shY-hy-hry*.8+1*u} fill={dk(L.skin,.12)}/>
   <g transform={`rotate(${p.tilt} 0 ${hy+hry})`}>
    <ellipse cx={-hr*.98} cy={hy+.6*u} rx={1.5*u} ry={2.3*u} fill={dk(L.skin,.08)}/><ellipse cx={hr*.98} cy={hy+.6*u} rx={1.5*u} ry={2.3*u} fill={dk(L.skin,.08)}/>
    <ellipse cx={hx} cy={hy} rx={hr} ry={hry} fill={g('skin')}/>
    <ellipse cx={hr*.35} cy={hy+hry*.2} rx={hr*.55} ry={hry*.75} fill="#000" opacity=".05"/>
    {beard}
    {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
    <path d={`M${-.2*u},${hy+.6*u} Q${1.3*u},${hy+2.6*u} ${-.4*u},${hy+2.9*u}`} stroke={dk(L.skin,.25)} strokeWidth={.55*u} fill="none" strokeLinecap="round"/>
    {mouth}
    <ellipse cx={-3.8*u*hs} cy={hy+2.6*u*hs} rx={1.5*u} ry={.9*u} fill="#e0857a" opacity={kid?.45:.25}/><ellipse cx={3.8*u*hs} cy={hy+2.6*u*hs} rx={1.5*u} ry={.9*u} fill="#e0857a" opacity={kid?.45:.25}/>
    {hairTop}
   </g>
  </g>
 </g>;
}

/** Glossy vector heart, centre (cx,cy), width w. split 0..1 separates the halves; crack draws the zigzag; gold 0..1 adds stitches + glow. */
export function VHeart({id,cx,cy,w,split=0,crack=0,gold=0,color='#e2464f',opacity=1}:{id:string;cx:number;cy:number;w:number;split?:number;crack?:number;gold?:number;color?:string;opacity?:number}){
 if(opacity<=0)return null;const s=w/100;
 const d='M0,-18 C-6,-34 -28,-40 -42,-26 C-56,-12 -48,10 0,42 C48,10 56,-12 42,-26 C28,-40 6,-34 0,-18Z',zig='M0,-18 L-5,-6 L5,4 L-4,16 L4,28 L0,42';
 const half=(side:number)=><g transform={`translate(${side*14*split} ${6*split*split}) rotate(${side*9*split} 0 42)`}>
  <clipPath id={`${id}-c${side}`}><path d={side<0?`M0,-60 L-5,-6 L5,4 L-4,16 L4,28 L0,60 L-80,60 L-80,-60Z`:`M0,-60 L-5,-6 L5,4 L-4,16 L4,28 L0,60 L80,60 L80,-60Z`}/></clipPath>
  <g clipPath={`url(#${id}-c${side})`}><path d={d} fill={`url(#${id}-g)`}/>
   <path d="M0,-18 C6,-34 28,-40 42,-26 C56,-12 48,10 0,42Z" fill="#000" opacity=".1"/>
   <ellipse cx={-27} cy={-22} rx={9} ry={5} transform="rotate(-35 -27 -22)" fill="#fff" opacity=".55"/><circle cx={-16} cy={-29} r={2.2} fill="#fff" opacity=".7"/></g></g>;
 return <g opacity={opacity} transform={`translate(${cx} ${cy}) scale(${s})`}>
  <defs><radialGradient id={`${id}-g`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor={lt(color,.3)}/><stop offset=".6" stopColor={color}/><stop offset="1" stopColor={dk(color,.3)}/></radialGradient>
   <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffd877" stopOpacity=".8"/><stop offset="1" stopColor="#ffd877" stopOpacity="0"/></radialGradient></defs>
  {gold>0&&<circle r={70} fill={`url(#${id}-glow)`} opacity={gold}/>}
  <ellipse cx={0} cy={50} rx={34} ry={4} fill="#000" opacity=".12"/>
  {half(-1)}{half(1)}
  {crack>0&&split<.05&&<path d={zig} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-crack} opacity=".9"/>}
  {gold>0&&<><path d={zig} stroke="#e4b430" strokeWidth="3.2" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-gold}/>
   {[-10,0,10,22,34].map((y,i)=><line key={i} x1={-4} y1={y-2} x2={4} y2={y+2} stroke="#ffd877" strokeWidth="2" strokeLinecap="round" opacity={interpolate(gold,[.2+i*.12,.4+i*.12],[0,1],clamp)}/>)}</>}
 </g>;
}

// ---------------------------------------------------------------- vignettes (400×400 box, t = seconds since the word appeared)
type V=(p:{t:number;id:string})=>React.ReactNode;
const rain=(t:number,x0:number,x1:number,y0:number,y1:number,n=10,op=1)=>Array.from({length:n},(_,i)=>{const c=((t*1.2+i*.37)%1),x=x0+(x1-x0)*((i*.61)%1);
 return <line key={i} x1={x} y1={y0+c*(y1-y0)} x2={x-3} y2={y0+c*(y1-y0)+14} stroke="#9fb7d6" strokeWidth="3" strokeLinecap="round" opacity={op*(1-c)}/>;});
const cloud=(cx:number,cy:number,s:number,c='#8e99a8')=><g transform={`translate(${cx} ${cy}) scale(${s})`}>
 <defs><linearGradient id={`cl${cx}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lt(c,.25)}/><stop offset="1" stopColor={dk(c,.15)}/></linearGradient></defs>
 <path d="M-60,20 Q-75,20 -75,5 Q-75,-12 -55,-14 Q-52,-40 -25,-40 Q-10,-58 15,-48 Q40,-55 50,-30 Q75,-30 75,-5 Q75,20 55,20Z" fill={`url(#cl${cx})`}/></g>;
export const VIGNETTES:Record<string,V>={
 /** man sitting, head bowed, a small rain cloud over him */
 grief:({t,id})=><g><rect x={120} y={330} width={160} height={50} rx={10} fill="#a98b6a"/><rect x={120} y={330} width={160} height={12} rx={6} fill="#c4a582"/>
  <VPerson id={id} x={200} y={392} h={300} look={VLOOK.coach} pose={{sit:true,bow:1,tilt:8,closed:true,mood:-.8,armL:20,armR:20,elbowL:-60,elbowR:-60}}/>
  {cloud(200,70+Math.sin(t*1.5)*4,1,'#7d8796')}{rain(t,150,250,95,230,9,interpolate(t,[.3,.8],[0,1],clamp))}</g>,
 /** a flower that droops and drops a petal */
 wilt:({t})=>{const d=pr(t,.2,1.4);return <g>
  <path d="M140,300 L260,300 L245,380 L155,380Z" fill="#c9784f"/><rect x={132} y={290} width={136} height={22} rx={6} fill="#d98a60"/>
  <path d={`M200,292 Q${200+60*d},${200} ${200+70*d},${130+40*d}`} stroke="#5f8a4e" strokeWidth="8" fill="none" strokeLinecap="round"/>
  <path d={`M200,250 Q170,230 160,${250}`} fill="#6e9a5b"/>
  <g transform={`translate(${200+70*d} ${130+40*d}) rotate(${110*d})`}>{[0,72,144,216,288].map((a,i)=><ellipse key={i} cx={0} cy={-24} rx={13} ry={22} transform={`rotate(${a})`} fill={mix('#f08aa0','#b08a8a',d)} opacity={i===2?1-pr(t,.9,.6):1}/>)}<circle r={12} fill="#f2c14e"/></g>
  <ellipse cx={200+90*d} cy={150+150*pr(t,.9,1)} rx={9} ry={15} fill="#d69a9a" opacity={pr(t,.9,.2)*(1-pr(t,1.8,.4))} transform={`rotate(${60*t})`}/></g>;},
 /** couple holding a heart; it cracks and splits, they turn away */
 couple:({t,id})=>{const c=pr(t,.35,.5),s=pr(t,.8,1.1);return <g>
  <VPerson id={id+'m'} x={105-25*s} y={392} h={330} look={VLOOK.coach} pose={{armR:150-130*s,elbowR:-75+60*s,armL:8,mood:.8-1.6*s,look:-1*s,tilt:-6*s}}/>
  <VPerson id={id+'w'} x={295+25*s} y={392} h={315} look={VLOOK.woman} pose={{armL:150-130*s,elbowL:-75+60*s,armR:8,mood:.8-1.6*s,look:1*s,tilt:6*s}}/>
  <VHeart id={id+'h'} cx={200} cy={95-15*s} w={120} crack={c} split={s}/></g>;},
 /** father and child reach for each other; the child drifts away */
 family:({t,id})=>{const s=pr(t,.6,1.4);return <g>
  <VPerson id={id+'f'} x={120} y={392} h={330} look={VLOOK.coach} pose={{armR:70,elbowR:-10,mood:.3-1.1*s,tilt:-4*s}}/>
  <VPerson id={id+'c'} x={300+50*s} y={392} h={190} look={VLOOK.child} pose={{armL:70-50*s,mood:.6-1.2*s}} opacity={1-.75*s}/></g>;},
 /** a home with lit windows; a crack runs down, the lights go out, the roof slips */
 house:({t,id})=>{const c=pr(t,.5,1),k=pr(t,.6,1.2),lit=1-pr(t,.5,.6);return <g>
  <defs><LG id={id+'w'} c="#f1e2c6"/><LG id={id+'r'} c="#c0583f"/></defs>
  <ellipse cx={200} cy={386} rx={170} ry={10} fill="#000" opacity=".12"/>
  <rect x={70} y={190} width={260} height={195} fill={`url(#${id}w)`}/><rect x={250} y={190} width={80} height={195} fill="#000" opacity=".07"/>
  <rect x={170} y={290} width={60} height={95} rx={6} fill="#8a5a3e"/>
  {[[95,225],[255,225]].map(([x,y],i)=><g key={i}><rect x={x} y={y} width={52} height={52} rx={4} fill={mix('#3a4152','#ffd877',lit)}/><rect x={x+24} y={y} width={4} height={52} fill="#f1e2c6"/><rect x={x} y={y+24} width={52} height={4} fill="#f1e2c6"/></g>)}
  <path d="M120,190 L150,240 L135,280 L170,330 L150,385" stroke="#5a4a3e" strokeWidth="5" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-c}/>
  <g transform={`translate(${12*k} ${18*k}) rotate(${6*k} 330 190)`}><rect x={265} y={95} width={34} height={70} fill="#9b4532"/>
   <path d="M45,198 L200,80 L355,198Z" fill={`url(#${id}r)`}/><path d="M200,80 L355,198 L290,198Z" fill="#000" opacity=".12"/></g>
  {Array.from({length:7},(_,i)=><circle key={i} cx={130+i*25} cy={380-30*pr(t,.8+i*.05,1)} r={10+12*pr(t,.8,1.2)} fill="#cdbfa8" opacity={.5*pr(t,.8,.3)*(1-pr(t,1.6,.8))}/>)}</g>;},
 /** a man walking on with a small rain cloud that follows him */
 cloudman:({t,id})=><g><VPerson id={id} x={200} y={392} h={330} look={VLOOK.coach} pose={{armL:6,armR:6,mood:-.5,look:-.4,tilt:-3}}/>
  {cloud(200+Math.sin(t*1.2)*8,48,.85,'#7d8796')}{rain(t,160,240,70,150,7,interpolate(t,[.2,.6],[0,1],clamp))}</g>,
 /** a man bent under a big sack (red with thorns = pain) */
 burden:({t,id})=>{const sw=Math.sin(t*2)*2;return <g>
  <g transform={`rotate(${sw} 200 380)`}><path d="M95,130 Q80,30 200,20 Q320,30 305,130 Q300,190 200,195 Q100,190 95,130Z" fill="#c94f4c"/>
   <path d="M200,20 Q320,30 305,130 Q300,190 200,195Z" fill="#000" opacity=".12"/><ellipse cx={150} cy={70} rx={30} ry={14} fill="#fff" opacity=".25"/>
   {[[110,90],[290,80],[260,170],[130,165]].map(([x,y],i)=><path key={i} d={`M${x},${y} l${x>200?20:-20},-6 l-8,16Z`} fill="#7a2f2c"/>)}</g>
  <VPerson id={id} x={200} y={392} h={300} look={VLOOK.coach} pose={{armL:150,armR:150,elbowL:30,elbowR:30,bow:1,mood:-.7,closed:false,bend:0}}/></g>;},
 /** a glossy heart that cracks and splits */
 heartbreak:({t,id})=><VHeart id={id} cx={200} cy={200} w={300} crack={pr(t,.25,.5)} split={pr(t,.7,1.2)}/>,
 /** the halves come back together, stitched in gold, glowing */
 heal:({t,id})=>{const j=1-pr(t,0,.45),g=pr(t,.25,.6);return <g><VHeart id={id} cx={200} cy={200} w={300} split={j} gold={g}/>
  {[[60,80],[340,90],[50,300],[350,290]].map(([x,y],i)=><path key={i} d="M0,-1 L.18,-.18 L1,0 L.18,.18 L0,1 L-.18,.18 L-1,0 L-.18,-.18Z" transform={`translate(${x} ${y}) scale(${18*g*Math.abs(Math.sin(t*2.4+i))})`} fill="#ffe9a8"/>)}</g>;},
};

/** A vignette in its 400×400 box at (x,y), eased in (fade + rise + scale) and out. */
export function Vignette({name,t,x,y,size=400,out:o=1,id}:{name:string;t:number;x:number;y:number;size?:number;out?:number;id:string}){
 const V=VIGNETTES[name];if(!V)return null;const k=interpolate(t,[0,.55],[0,1],{...clamp,easing:out});
 return <svg viewBox="0 0 400 400" width={size} height={size} style={{position:'absolute',left:x,top:y,overflow:'visible',opacity:Math.min(k,o),transform:`translateY(${(1-k)*40}px) scale(${.9+.1*k})`,filter:'drop-shadow(0 18px 26px rgba(0,0,0,.35))'}}>{V({t,id})}</svg>;
}
