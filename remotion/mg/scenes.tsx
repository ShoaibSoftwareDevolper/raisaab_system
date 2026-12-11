import React from 'react';
import {getLength} from '@remotion/paths';
import {MGDefs,Draw,Glass,LineChart,Particles,Sparkle,Rays,GlowBlob,EASE,prog,env,mixColor,circlePath,heartPath,ecgPath} from './index';

// Scene presets (first built for Coach Taf Reel 02), BEHIND the speaker (person matte on top). User, Dec 8: motion-graphics style
// (glowing line art that draws itself, transparent glass, particles, light), no realistic clip-art; the pain
// meter is replaced by a transparent chart. The head covers x≈280–880, shoulders start near y≈900, so each
// scene reads in the side columns and above the hair; everything fades out above the shoulder line.

const GOLD='#E4B430',GOLD_L='#FFD877',WHITE='#FFFFFF',RED='#FF4D5E',GREY='#8E8E96';
const full:React.CSSProperties={position:'absolute',left:0,top:0,width:1080,height:1920,overflow:'visible'};
function Svg({children,opacity=1}:{children:React.ReactNode;opacity?:number}){
 return <svg viewBox="0 0 1080 1920" style={{...full,opacity}}><MGDefs/><g mask="url(#mg-fade)">{children}</g></svg>;}

// ---------------------------------------------------------------- Backdrop
export function Backdrop({k,color}:{k:number;color:string}){
 if(k<=0)return null;
 return <svg viewBox="0 0 1080 1920" style={full}><MGDefs/>
  <defs><radialGradient id="bd-g" gradientUnits="userSpaceOnUse" cx="560" cy="420" r="720"><stop offset="0" stopColor={color} stopOpacity=".95"/><stop offset=".55" stopColor={color} stopOpacity=".35"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient></defs>
  <g mask="url(#mg-fade)" opacity={k}><rect width="1080" height="1920" fill="#07060a" opacity=".66"/><rect width="1080" height="1920" fill="url(#bd-g)" opacity=".5"/></g>
 </svg>;
}

// ---------------------------------------------------------------- 1. Two wedding rings, linked → unlink and open
const ringD=(cx:number,start:number)=>circlePath(cx,470,300,start);
const DIAMOND='M-46,0 L-28,-30 L28,-30 L46,0 L0,52 Z M-46,0 L46,0 M-28,-30 L-12,0 L0,-30 L12,0 L28,-30 M-12,0 L0,52 L12,0';
export function Ring({t,a,brk,b}:{t:number;a:number;brk:number;b:number}){
 const k=env(t,a,b,.6,1);if(k<=0)return null;
 const p1=prog(t,a,1.5,EASE.soft),p2=prog(t,a+.3,1.5,EASE.soft),s=prog(t,brk,2),gap=prog(t,brk,1.3),grey=prog(t,brk+.5,1.6);
 const col=mixColor(GOLD,GREY,grey*.75),hi=mixColor(GOLD_L,'#cfcfd6',grey*.75);
 const ring=(cx:number,start:number,p:number,dir:number)=><g transform={`translate(${dir*120*s} ${16*s}) rotate(${dir*5*s} ${cx} 470)`}>
  <Draw d={ringD(cx,start)} p={p*(1-.16*gap)} color={col} width={18} glow={22}/>
  <Draw d={circlePath(cx,470,276,start)} p={p*(1-.16*gap)} color={hi} width={4} opacity={.7}/>
 </g>;
 const dq=prog(t,a+1.1,.8);
 return <Svg opacity={k}>
  <GlowBlob cx={140} cy={470} rx={260} ry={420} color={GOLD} opacity={.25*(1-grey)}/><GlowBlob cx={980} cy={470} rx={240} ry={420} color={GOLD} opacity={.25*(1-grey)}/>
  {ring(330,270,p1,-1)}{ring(790,90,p2,1)}
  <g transform={`translate(${100-120*s} ${277+16*s}) rotate(-50) scale(${.6+.4*dq})`} opacity={dq*(1-.6*grey)}>
   <path d={DIAMOND} fill="#cdefff" fillOpacity=".16" stroke="#e8f7ff" strokeWidth="4" strokeLinejoin="round" filter="url(#mg-glow-s)"/>
   <path d={DIAMOND} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round"/>
   <Sparkle x={-30} y={-40} s={22*Math.abs(Math.sin(t*3))}/>
  </g>
  <Particles t={t} n={26} x={0} y={120} w={1080} h={700} color={GOLD_L} size={4} rise={30} opacity={prog(t,brk,.5)*(1-prog(t,b-1,1))*.9} seed="ring"/>
 </Svg>;
}

// ---------------------------------------------------------------- 2. House: blueprint line art that dissolves
const HOUSE={roof:'M20,480 L560,60 L1060,480',wallL:'M70,445 L70,900',wallR:'M1010,445 L1010,900',
 chimney:'M860,311 L860,150 L940,150 L940,373',winL:'M95,540 L235,540 L235,720 L95,720 Z M165,540 L165,720 M95,630 L235,630',
 winR:'M890,540 L990,540 L990,720 L890,720 Z M940,540 L940,720 M890,630 L990,630',dim:'M30,480 L30,880 M18,480 L42,480 M18,880 L42,880'};
export function House({t,a,brk,b}:{t:number;a:number;brk:number;b:number}){
 const k=env(t,a,b,.5,.9);if(k<=0)return null;
 const un=(o:number)=>1-prog(t,brk+o,1.4,EASE.soft);
 const pr=prog(t,a,1.3,EASE.soft)*un(.5),pw=prog(t,a+.45,1.1,EASE.soft)*un(.3),pc=prog(t,a+.8,.8)*un(.2),pwin=prog(t,a+.9,.9)*un(0),
  lit=prog(t,a+1.4,.7)*(1-prog(t,brk,.9)),grid=prog(t,a,1.2)*(1-prog(t,brk+.2,1.4));
 const smoke=Array.from({length:5},(_,i)=>{const c=((t-a)/3+i/5)%1;return <circle key={i} cx={900+Math.sin(c*5+i)*22+c*30} cy={140-c*220} r={10+c*40} fill="none" stroke={WHITE} strokeWidth="3" opacity={(1-c)*.45*pc}/>;});
 return <Svg opacity={k}>
  <g opacity={grid*.5}>{Array.from({length:19},(_,i)=><line key={'v'+i} x1={i*60} y1={0} x2={i*60} y2={920} stroke="#9fd0ff" strokeOpacity=".12" strokeWidth="2"/>)}
   {Array.from({length:16},(_,i)=><line key={'h'+i} x1={0} y1={i*60} x2={1080} y2={i*60} stroke="#9fd0ff" strokeOpacity=".12" strokeWidth="2"/>)}</g>
  {[0,1].map(i=><g key={i}><GlowBlob cx={i?940:165} cy={630} rx={170} ry={190} color={GOLD} opacity={.7*lit}/>
   <path d={i?'M890,540 L990,540 L990,720 L890,720 Z':'M95,540 L235,540 L235,720 L95,720 Z'} fill={GOLD_L} opacity={.28*lit}/></g>)}
  <Draw d={HOUSE.roof} p={pr} color={WHITE} width={12} glow={18}/>
  <Draw d={HOUSE.wallL} p={pw} color={WHITE} width={10} glow={14}/><Draw d={HOUSE.wallR} p={pw} color={WHITE} width={10} glow={14}/>
  <Draw d={HOUSE.chimney} p={pc} color={WHITE} width={9} glow={12}/>
  <Draw d={HOUSE.winL} p={pwin} color={GOLD_L} width={7} glow={10}/><Draw d={HOUSE.winR} p={pwin} color={GOLD_L} width={7} glow={10}/>
  <Draw d={HOUSE.dim} p={pw} color="#9fd0ff" width={3} opacity={.7}/>
  {smoke}
  <Particles t={t} n={34} x={0} y={60} w={1080} h={820} color={WHITE} size={3.5} rise={70} opacity={prog(t,brk,.6)*(1-prog(t,b-.9,.9))} seed="house"/>
 </Svg>;
}

// ---------------------------------------------------------------- 3. Pillars that carry the weight
const col=(cx:number)=>({base:`M${cx-100},920 L${cx-100},872 L${cx+100},872 L${cx+100},920`,
 shaft:`M${cx-70},870 L${cx-70},252 M${cx+70},870 L${cx+70},252`,flutes:`M${cx-35},860 L${cx-35},262 M${cx},860 L${cx},262 M${cx+35},860 L${cx+35},262`,
 cap:`M${cx-92},252 L${cx+92},252 L${cx+92},216 L${cx-92},216 Z M${cx-110},216 L${cx+110},216 L${cx+110},182 L${cx-110},182 Z`,
 crack:`M${cx-10},262 L${cx+12},330 L${cx-14},400 L${cx+16},490 L${cx-10},560 L${cx+14},650`});
export function Pillars({t,a,press,b}:{t:number;a:number;press:number;b:number}){
 const k=env(t,a,b,.5,.9);if(k<=0)return null;
 const pb=prog(t,a,.7),ps=prog(t,a+.3,1.2,EASE.soft),pc=prog(t,a+1.1,.7),pbeam=prog(t,a+1.4,1.1,EASE.soft);
 const pr=prog(t,press,.7),crack=prog(t,press+.2,1.0,EASE.soft),c=mixColor(WHITE,'#FF9A6A',pr*.8),beamC=mixColor(GOLD,RED,pr*.7);
 return <Svg opacity={k}>
  <g transform={`translate(0 ${pr*10})`}>
   {[150,965].map(cx=>{const P=col(cx);return <g key={cx}>
    <GlowBlob cx={cx} cy={560} rx={150} ry={380} color={pr>0?beamC:GOLD} opacity={.22}/>
    <Draw d={P.base} p={pb} color={c} width={9} glow={12}/><Draw d={P.shaft} p={ps} color={c} width={10} glow={14}/>
    <Draw d={P.flutes} p={ps} color={c} width={4} opacity={.55}/><Draw d={P.cap} p={pc} color={c} width={8} glow={12}/>
    <Draw d={P.crack} p={crack} color={RED} width={6} glow={12}/>
   </g>;})}
   <Draw d="M0,180 L540,180 M1080,180 L540,180" p={pbeam} color={beamC} width={10} glow={16}/>
   <Draw d="M0,70 L540,70 M1080,70 L540,70" p={pbeam} color={beamC} width={10} glow={16}/>
   <g opacity={pbeam}>{Array.from({length:18},(_,i)=><line key={i} x1={i*64+20} y1={92} x2={i*64+20} y2={160} stroke={beamC} strokeOpacity=".45" strokeWidth="5"/>)}</g>
  </g>
  <Particles t={t} n={20} x={0} y={160} w={1080} h={720} color="#ffd2b8" size={3} rise={-50} opacity={pr*.7} seed="pill"/>
 </Svg>;
}

// ---------------------------------------------------------------- 4. Pain chart (transparent glass) → numb
const PAIN=[.06,.1,.08,.18,.16,.3,.27,.42,.47,.6,.56,.72,.8,.88,.95];
export function PainChart({t,a,peak,numb,b}:{t:number;a:number;peak:number;numb:number;b:number}){
 const k=env(t,a,b,.7,.8);if(k<=0)return null;
 const p=prog(t,a+.5,Math.max(.5,peak-a-.5),EASE.inOut),n=prog(t,numb,1.4),hot=prog(t,peak-.2,.6)*(1-n)*(.75+.25*Math.sin((t-peak)*3.5));
 const line=mixColor(mixColor(GOLD_L,RED,Math.min(1,p*1.25)),GREY,n);
 return <Svg opacity={k}>
  <Glass x={30} y={110} w={1020} h={740} r={44} k={prog(t,a,.8)} t={t}/>
  <rect x={130} y={200} width={880} height={112} fill={RED} opacity={.16*hot}/>
  <LineChart x={130} y={200} w={880} h={560} values={PAIN} p={p} color={line} fillColor={mixColor('#ff4d5e',GREY,n)} width={11}
   labels={['0','2','4','6','8','10']} k={prog(t,a+.2,.8)} labelOpacity={1-.8*n}/>
 </Svg>;
}

// ---------------------------------------------------------------- 5. Heart: line art + pulse → crack → gold heal
const HEART=heartPath(560,250,980,490);
const SEAM='M560,250 L540,330 L578,430 L546,540 L574,650 L550,780 L566,890 L560,990';
const halfClip=(side:number)=>`M560,-100 L560,250 L540,330 L578,430 L546,540 L574,650 L550,780 L566,890 L560,1100 L${side},1100 L${side},-100 Z`;
const VEINS=['M80,330 L135,352 L160,322 L222,372 L262,344','M160,322 L180,262 L230,240','M100,480 L160,470 L190,512 L256,500','M1040,320 L985,346 L958,318 L898,366','M958,318 L940,250 L890,226'];
export function Heart({t,a,crack,dim,heal,b}:{t:number;a:number;crack:number;dim:number;heal:number;b:number}){
 const k=env(t,a,b,.6,.5);if(k<=0)return null;
 const ph=prog(t,a,1.6,EASE.soft),h=prog(t,heal,1.1),sp=prog(t,crack,1.6)*(1-h),cr=prog(t,crack,.9,EASE.soft),d=prog(t,dim,.9)*(1-prog(t,heal,.6));
 const beat=t<crack?Math.pow(Math.max(0,Math.sin((t-a)*Math.PI*2/1.1)),6)*.02:0;
 const c=mixColor(mixColor(RED,'#a33a48',d),GOLD,h);
 // pulse line: a bright window travelling along an ECG path (flat after the wound, gold and steady after healing)
 const amp=t<crack?150:h>0?150*h+20:20;const ecg=ecgPath(-40,1120,720,amp,[.08,.92]);const L=getLength(ecg),pos=((t-a)*700)%(L+500);
 const body=<g>
  <path d={HEART} fill={c} fillOpacity={.1+.08*h}/>
  <Draw d={HEART} p={ph} color={c} width={16} glow={24}/>
  <Draw d={heartPath(560,282,940,452)} p={ph} color={mixColor('#ffb3bd',GOLD_L,h)} width={4} opacity={.6}/>
  {VEINS.map((v,i)=><Draw key={i} d={v} p={prog(t,crack+i*.08,.9,EASE.soft)} color={mixColor(WHITE,GOLD_L,h)} width={h>0?7:5} glow={h>0?12:0} opacity={.85}/>)}
 </g>;
 return <Svg opacity={k*(1-.45*d)}>
  <Rays cx={560} cy={460} n={16} len={1000} spread={4} rot={(t-heal)*8} opacity={.32*h}/>
  <GlowBlob cx={560} cy={500} rx={640} ry={560} color={h>0?GOLD:RED} opacity={.35}/>
  <defs>{[-1,1].map(s=><clipPath key={s} id={`hc${s}`}><path d={halfClip(s<0?-200:1280)}/></clipPath>)}</defs>
  <g transform={`translate(560 600) scale(${1+beat}) translate(-560 -600)`}>
   {[-1,1].map(s=><g key={s} transform={`translate(${s*55*sp} ${14*sp}) rotate(${s*-6*sp} 560 990)`}><g clipPath={`url(#hc${s})`}>{body}</g></g>)}
   <Draw d={SEAM} p={cr*(1-sp)} color={h>0?GOLD_L:WHITE} width={h>0?10:6} glow={h>0?16:6} opacity={h>0?1:.6*(1-sp)}/>
  </g>
  <path d={ecg} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`420 ${L+500}`} strokeDashoffset={-(pos-420)} opacity=".9" filter="url(#mg-glow-s)"/>
  <path d={ecg} fill="none" stroke={WHITE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`420 ${L+500}`} strokeDashoffset={-(pos-420)}/>
  <Particles t={t} n={30} x={0} y={80} w={1080} h={820} color={GOLD_L} size={4} rise={60} opacity={h} seed="heal"/>
  {h>0&&[[110,240],[990,230],[70,560],[1020,560],[300,90],[800,90]].map(([x,y],i)=><Sparkle key={i} x={x} y={y} s={26*h*Math.abs(Math.sin((t-heal)*2.4+i))}/>)}
 </Svg>;
}
