import React from 'react';
import {MGDefs,Particles,Sparkle,GlowBlob,EASE,prog,env,mixColor} from './index';

// 2D cartoon kit + "imagination" scenes that play BEHIND a talking head (person matte on top), as if the viewer
// pictures the story while listening. Flat colour, warm ink line, one flat shade plane, held bodies with slow
// limited animation (style notes adapted from Lemo-Opuscar's Mid-century Cartoon guide, used under its film permission).
// Layout: the speaker's head covers x≈280–880, so characters stand in the side columns (x≈40–260 and 900–1060),
// feet on y≈840; props may peek above the hair (y<110). Everything fades out by y≈960 (shoulders).

export const INK='#2b2420';
const full:React.CSSProperties={position:'absolute',left:0,top:0,width:1080,height:1920,overflow:'visible'};
export const P={skin:'#e7b08a',skin2:'#c98d66',grey:'#b9b6b0',greyD:'#8e8a84',vest:'#3b3f4a',shirt:'#e9e4da',rose:'#c97b7b',roseD:'#a85f62',
 hairD:'#3a2a22',sun:'#f3c86a',cream:'#f6ead2',roof:'#a5573e',roofD:'#7f3f2d',wall:'#efe0c2',wallD:'#d6c29e',kid:'#e8b84a',kidD:'#c9962f',
 sack:'#b08a5a',sackD:'#8c6a42',red:'#d9534f',redD:'#a83c3a',gold:'#e4b430',goldL:'#ffd877',denim:'#5b6f8f',denimD:'#46587a'};

function Svg({children,opacity=1}:{children:React.ReactNode;opacity?:number}){
 return <svg viewBox="0 0 1080 1920" style={{...full,opacity}}><MGDefs fadeFrom={860} fadeTo={965}/><g mask="url(#mg-fade)">{children}</g></svg>;}

// ---------------------------------------------------------------- character rig
export type Look={skin?:string;hair?:string;hairStyle?:'short'|'long'|'bun';beard?:string;top:string;topD:string;bottom:string;dress?:boolean;child?:boolean};
export type Pose={armF?:number;armB?:number;lean?:number;walk?:number;stride?:number;tilt?:number;mood?:number;closed?:boolean;bob?:number};
/** Feet centre at (x,y), height h, facing 1 (right) or -1 (left). Angles in degrees; arm 0 = hanging, + = forward. walk = cycle phase. */
export function Person({x,y,h,facing=1,look,pose={},opacity=1}:{x:number;y:number;h:number;facing?:1|-1;look:Look;pose?:Pose;opacity?:number}){
 if(opacity<=0)return null;
 const L={skin:P.skin,hair:P.hairD,hairStyle:'short' as const,...look},po={armF:0,armB:0,lean:0,walk:-1,stride:22,tilt:0,mood:0,...pose};
 const kid=!!L.child,hr=h*(kid?.135:.098),sw=Math.max(3,h*.009);
 const ph=po.walk>=0?Math.sin(po.walk*Math.PI*2):0,bob=po.walk>=0?Math.abs(ph)*h*.012:0;
 const headY=-h+hr,shY=-h+hr*2+h*(kid?.02:.028),hipY=shY+h*(kid?.26:.3),legW=h*(kid?.09:.088),armW=h*(kid?.075:.068),armL=h*(kid?.25:.29);
 const leg=(side:number,ang:number,c:string,cd:string)=>{const a=ang*Math.PI/180,lx=side*h*.055,fx=lx+Math.sin(a)*(-hipY),fy=Math.cos(a)*(-hipY)+hipY;
  return <g><line x1={lx} y1={hipY} x2={fx} y2={fy} stroke={INK} strokeWidth={legW+sw*2} strokeLinecap="round"/>
   <line x1={lx} y1={hipY} x2={fx} y2={fy} stroke={side>0?c:cd} strokeWidth={legW} strokeLinecap="round"/>
   <ellipse cx={fx+h*.03} cy={fy+h*.005} rx={h*.055} ry={h*.025} fill={INK}/></g>;};
 const arm=(side:number,ang:number,front:boolean)=>{const a=ang*Math.PI/180,sx=side*h*(kid?.1:.135),sy=shY+h*.025,ex=sx+Math.sin(a)*armL,ey=sy+Math.cos(a)*armL;
  return <g><line x1={sx} y1={sy} x2={ex} y2={ey} stroke={INK} strokeWidth={armW+sw*2} strokeLinecap="round"/>
   <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={front?L.top:L.topD} strokeWidth={armW} strokeLinecap="round"/>
   <circle cx={ex} cy={ey} r={h*(kid?.035:.03)} fill={L.skin} stroke={INK} strokeWidth={sw}/></g>;};
 const sh=h*(kid?.11:.15),hp=h*(kid?.1:.12),torso=L.dress?`M${-sh*.85},${shY} Q0,${shY-h*.015} ${sh*.85},${shY} Q${sh},${shY+h*.04} ${sh*.9},${shY+h*.1} L${hp*1.9},${hipY+h*.16} Q0,${hipY+h*.18} ${-hp*1.9},${hipY+h*.16} L${-sh*.9},${shY+h*.1} Q${-sh},${shY+h*.04} ${-sh*.85},${shY}Z`
  :`M${-sh*.8},${shY} Q0,${shY-h*.02} ${sh*.8},${shY} Q${sh*1.05},${shY+h*.01} ${sh},${shY+h*.07} L${hp*1.05},${hipY-h*.02} Q${hp},${hipY+h*.015} ${hp*.8},${hipY+h*.015} L${-hp*.8},${hipY+h*.015} Q${-hp},${hipY+h*.015} ${-hp*1.05},${hipY-h*.02} L${-sh},${shY+h*.07} Q${-sh*1.05},${shY+h*.01} ${-sh*.8},${shY}Z`;
 const m=po.mood,eyeY=headY-hr*.05,ex=hr*.38;
 const hair=L.hairStyle==='long'?<path d={`M${-hr*1.08},${headY} Q${-hr*1.1},${headY-hr*1.2} 0,${headY-hr*1.12} Q${hr*1.1},${headY-hr*1.2} ${hr*1.08},${headY} L${hr*1.15},${headY+hr*2.1} L${-hr*1.15},${headY+hr*2.1} Z`} fill={L.hair} stroke={INK} strokeWidth={sw}/>:null;
 const cap=<g><path d={`M${-hr*1.02},${headY+hr*.15} Q${-hr*1.18},${headY-hr*1.2} ${hr*.1},${headY-hr*1.36} Q${hr*1.08},${headY-hr*1.32} ${hr*1.0},${headY-hr*.56} Q${hr*.55},${headY-hr*.66} ${hr*.15},${headY-hr*.52} Q${-hr*.45},${headY-hr*.42} ${-hr*.72},${headY} Q${-hr*.86},${headY+hr*.22} ${-hr*1.02},${headY+hr*.15}Z`} fill={L.hair} stroke={INK} strokeWidth={sw} strokeLinejoin="round"/>
  <path d={`M${hr*.75},${headY-hr*.9} Q${hr*.1},${headY-hr*1.1} ${-hr*.6},${headY-hr*.6} M${hr*.6},${headY-hr*.65} Q${-hr*.1},${headY-hr*.85} ${-hr*.75},${headY-hr*.25}`} stroke={INK} strokeOpacity=".35" strokeWidth={sw*.7} fill="none" strokeLinecap="round"/></g>;
 return <g opacity={opacity} transform={`translate(${x} ${y-bob}) scale(${facing} 1) rotate(${po.lean} 0 ${hipY})`}>
  <ellipse cx={0} cy={bob+h*.01} rx={h*.16} ry={h*.025} fill="#000" opacity=".25"/>
  {arm(-1,-po.armB-ph*18,false)}
  {L.dress?null:<>{leg(-1,-ph*po.stride,L.bottom,mixColor(L.bottom,'#000000',.2))}{leg(1,ph*po.stride,L.bottom,mixColor(L.bottom,'#000000',.2))}</>}
  {L.dress&&<>{leg(-1,-ph*po.stride*.6,L.skin,P.skin2)}{leg(1,ph*po.stride*.6,L.skin,P.skin2)}</>}
  <path d={torso} fill={L.top} stroke={INK} strokeWidth={sw} strokeLinejoin="round"/>
  <path d={`M${-sh*.15},${shY+h*.005} L${-sh*.95},${shY+h*.06} L${-hp*1.02},${hipY} L${-hp*.2},${hipY+h*.015}Z`} fill={L.topD} opacity=".55"/>
  <rect x={-h*.025} y={shY-h*.035} width={h*.05} height={h*.045} fill={L.skin} stroke={INK} strokeWidth={sw}/>
  <g transform={`rotate(${po.tilt} 0 ${shY})`}>
   {hair}
   <circle cx={0} cy={headY} r={hr} fill={L.skin} stroke={INK} strokeWidth={sw}/>
   <ellipse cx={-hr*.95} cy={headY+hr*.08} rx={hr*.16} ry={hr*.24} fill={L.skin} stroke={INK} strokeWidth={sw*.8}/>
   {L.beard&&<><path d={`M${-hr*.78},${headY+hr*.42} Q${-hr*.6},${headY+hr*1.32} ${hr*.25},${headY+hr*1.22} Q${hr*.92},${headY+hr*1.02} ${hr*.97},${headY+hr*.3} Q${hr*.75},${headY+hr*.62} ${ex+hr*.15},${headY+hr*.7} Q${hr*.1},${headY+hr*.78} ${-hr*.78},${headY+hr*.42}Z`} fill={L.beard} stroke={INK} strokeWidth={sw} strokeLinejoin="round"/>
   <path d={`M${ex-hr*.18},${headY+hr*.5} Q${ex+hr*.15},${headY+hr*.36} ${ex+hr*.5},${headY+hr*.48} Q${ex+hr*.15},${headY+hr*.6} ${ex-hr*.18},${headY+hr*.5}Z`} fill={L.beard} stroke={INK} strokeWidth={sw*.8}/></>}
   {cap}
   {po.closed?<><path d={`M${ex-hr*.12},${eyeY} q${hr*.12},${hr*.08} ${hr*.24},0`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round"/><path d={`M${ex+hr*.25},${eyeY} q${hr*.1},${hr*.07} ${hr*.2},0`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round"/></>
    :<><circle cx={ex} cy={eyeY} r={hr*.09} fill={INK}/><circle cx={ex+hr*.36} cy={eyeY} r={hr*.08} fill={INK}/></>}
   <path d={`M${ex-hr*.14},${eyeY-hr*.24-m*hr*.08} L${ex+hr*.12},${eyeY-hr*.26+m*hr*.06}`} stroke={INK} strokeWidth={sw*.9} strokeLinecap="round"/>
   {!L.beard&&<path d={`M${ex-hr*.02},${headY+hr*.48} Q${ex+hr*.16},${headY+hr*.48+m*hr*.2} ${ex+hr*.32},${headY+hr*.46}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round"/>}
   {L.beard&&<path d={`M${ex-hr*.02},${headY+hr*.68} Q${ex+hr*.15},${headY+hr*.68+m*hr*.16} ${ex+hr*.32},${headY+hr*.66}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round"/>}
   <path d={`M${hr*.9},${headY+hr*.05} q${hr*.18},${hr*.22} ${-hr*.02},${hr*.3}`} stroke={INK} strokeWidth={sw*.8} fill="none" strokeLinecap="round"/>
   <circle cx={ex+hr*.05} cy={headY+hr*.32} r={hr*.14} fill={P.rose} opacity={kid?.5:.3}/>
  </g>
  {arm(1,po.armF+ph*18,true)}
 </g>;
}
export const LOOK={
 man:{hair:'#d8d4cc',beard:'#c9c5bd',top:P.vest,topD:'#2c2f38',bottom:'#4a4e58'} as Look,
 woman:{hair:'#3a2a22',hairStyle:'long',top:P.rose,topD:P.roseD,bottom:P.rose,dress:true} as Look,
 child:{hair:'#3a2a22',top:P.kid,topD:P.kidD,bottom:P.denim,child:true} as Look};

/** Flat cartoon heart (ink outline, shade plane, highlight). Centre (cx,cy), width w. */
export function HeartShape({cx,cy,w,fill=P.red,shade=P.redD,stroke=INK}:{cx:number;cy:number;w:number;fill?:string;shade?:string;stroke?:string}){
 const s=w/100,d='M0,-18 C-6,-34 -28,-40 -42,-26 C-56,-12 -48,10 0,42 C48,10 56,-12 42,-26 C28,-40 6,-34 0,-18Z';
 return <g transform={`translate(${cx} ${cy}) scale(${s})`}>
  <path d={d} fill={fill} stroke={stroke} strokeWidth={4/s*s>0?4/s:4} strokeLinejoin="round"/>
  <path d="M0,-18 C6,-34 28,-40 42,-26 C56,-12 48,10 0,42Z" fill={shade} opacity=".5"/>
  <ellipse cx={-26} cy={-20} rx={9} ry={5} transform="rotate(-35 -26 -20)" fill="#fff" opacity={w>400?.28:.7}/>
 </g>;
}
const ZIG='M0,-18 L-5,-6 L5,4 L-4,16 L4,28 L0,42';

// ---------------------------------------------------------------- scenes
/** Couple holding a heart balloon between them; at `brk` the heart cracks, halves drift away, they turn and walk off. */
export function Couple({t,a,brk,b}:{t:number;a:number;brk:number;b:number}){
 const k=env(t,a,b,.8,.9);if(k<=0)return null;
 const s=prog(t,brk,1.8),turn=t>brk+.5,walk=prog(t,brk+.6,3.2,EASE.inOut),fl=Math.sin(t*1.6)*8;
 const hx=540,hy=70+fl*(1-s);
 const half=(side:number)=><g transform={`translate(${side*260*s} ${-20*s+120*s*s}) rotate(${side*25*s} ${hx} ${hy})`} opacity={1-prog(t,brk+1.2,1)}>
  <clipPath id={`cp${side}`}><path d={side<0?`M${hx},-200 L${hx},400 L-400,400 L-400,-200Z`:`M${hx},-200 L${hx},400 L1500,400 L1500,-200Z`}/></clipPath>
  <g clipPath={`url(#cp${side})`}><HeartShape cx={hx} cy={hy} w={230}/></g></g>;
 return <Svg opacity={k}>
  <GlowBlob cx={540} cy={260} rx={600} ry={380} color={P.sun} opacity={.35*(1-s)}/>
  {/* strings from their raised hands to the heart (drawn first so the heart covers them) */}
  <path d={`M195,${560} Q${300},300 ${hx-40},${hy+60}`} stroke={INK} strokeWidth="3" fill="none" opacity={1-prog(t,brk,.3)}/>
  <path d={`M885,${560} Q${780},300 ${hx+40},${hy+60}`} stroke={INK} strokeWidth="3" fill="none" opacity={1-prog(t,brk,.3)}/>
  {s<=0?<HeartShape cx={hx} cy={hy} w={230}/>:<>{half(-1)}{half(1)}<path d={ZIG} transform={`translate(${hx} ${hy}) scale(2.3)`} stroke="#fff" strokeWidth="2" fill="none" opacity={1-s}/></>}
  <Person x={150-walk*110} y={840} h={560} facing={turn?-1:1} look={LOOK.man} pose={{armF:turn?10:150,armB:5,walk:walk>0&&walk<1?t*1.1:-1,mood:turn?-1:.6,tilt:turn?-6:0}}/>
  <Person x={985+walk*100} y={840} h={530} facing={turn?1:-1} look={LOOK.woman} pose={{armF:turn?10:150,armB:5,walk:walk>0&&walk<1?t*1.1+.5:-1,mood:turn?-1:.6,tilt:turn?6:0}}/>
 </Svg>;
}
/** Father and child reach toward each other; at `part` the child is pulled away and fades. */
export function Family({t,a,part,b}:{t:number;a:number;part:number;b:number}){
 const k=env(t,a,b,.8,.8);if(k<=0)return null;
 const q=prog(t,part,1.8),fade=prog(t,part+.6,1.4);
 return <Svg opacity={k}>
  <GlowBlob cx={540} cy={420} rx={560} ry={420} color={P.sun} opacity={.25}/>
  <Person x={160} y={840} h={560} facing={1} look={LOOK.man} pose={{armF:70+30*q,armB:8,lean:6*q,mood:-q,tilt:-4*q}}/>
  <g opacity={1-fade}><Person x={975+q*90} y={840} h={330} facing={-1} look={LOOK.child} pose={{armF:75-50*q,armB:10,mood:-.6*q,walk:q>0&&q<1?t*1.3:-1}}/></g>
  <Particles t={t} n={14} x={880} y={420} w={200} h={420} color={P.kid} size={4} rise={50} opacity={fade*(1-prog(t,b-.8,.8))} seed="fam"/>
 </Svg>;
}
/** A cartoon home with lit windows; at `brk` the lights go out, a crack runs down, the roof slips, colour drains. */
export function ToonHouse({t,a,brk,b}:{t:number;a:number;brk:number;b:number}){
 const k=env(t,a,b,.8,.9);if(k<=0)return null;
 const up=prog(t,a,1.4,EASE.out),q=prog(t,brk,1.8),lit=prog(t,a+.8,.8)*(1-prog(t,brk,.9)),grey=prog(t,brk+.3,1.6);
 const c=(x:string)=>mixColor(x,'#8f8b85',grey*.7);
 const smoke=Array.from({length:4},(_,i)=>{const cc=((t-a)/3+i/4)%1;return <circle key={i} cx={918+Math.sin(cc*5+i)*16} cy={150-cc*170} r={14+cc*30} fill="#fff" opacity={(1-cc)*.5*(1-q)}/>;});
 return <Svg opacity={k}>
  <GlowBlob cx={540} cy={470} rx={620} ry={460} color={P.sun} opacity={.3*(1-q)}/>
  <g transform={`translate(0 ${(1-up)*120})`} opacity={up}>
   <rect x="60" y="440" width="960" height="460" fill={c(P.wall)} stroke={INK} strokeWidth="6"/>
   <rect x="60" y="440" width="120" height="460" fill={c(P.wallD)} opacity=".6"/>
   {[[85,560],[880,560]].map(([x,y],i)=><g key={i}>
    <rect x={x} y={y} width="125" height="150" rx="6" fill={mixColor('#2e3442',P.goldL,lit)} stroke={INK} strokeWidth="6"/>
    <line x1={x+62} y1={y} x2={x+62} y2={y+150} stroke={INK} strokeWidth="5"/><line x1={x} y1={y+75} x2={x+125} y2={y+75} stroke={INK} strokeWidth="5"/>
    <GlowBlob cx={x+62} cy={y+75} rx={150} ry={150} color={P.goldL} opacity={.5*lit}/></g>)}
   <path d="M120,460 L170,560 L150,640 L205,720 L180,800 L220,900" stroke={INK} strokeWidth="6" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-q}/>
   <path d="M1000,470 L960,540 L985,610 L940,700" stroke={INK} strokeWidth="6" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-q}/>
  </g>
  <g transform={`translate(0 ${(1-up)*-200+50*q}) rotate(${-4*q} 540 470)`} opacity={up}>
   <rect x="890" y="120" width="70" height="150" fill={c(P.roofD)} stroke={INK} strokeWidth="6"/>{smoke}
   <path d="M20,470 L540,50 L1060,470 Z" fill={c(P.roof)} stroke={INK} strokeWidth="7" strokeLinejoin="round"/>
   <path d="M540,50 L1060,470 L860,470 Z" fill={c(P.roofD)} opacity=".55"/>
   {Array.from({length:6},(_,i)=><line key={i} x1={80+i*20} y1={440-i*60} x2={1000-i*20} y2={440-i*60} stroke={INK} strokeOpacity=".25" strokeWidth="4" clipPath="url(#roofclip)"/>)}
  </g>
  <Particles t={t} n={20} x={0} y={400} w={1080} h={480} color="#d8cbb4" size={5} rise={-30} opacity={q*(1-prog(t,b-.8,.8))*.8} seed="th"/>
 </Svg>;
}
/** A man walking a long road with a heavy sack; `load` adds weight; with `numb` the (red) weight greys and he straightens. */
export function Burden({t,a,load,b,numb,pain=false}:{t:number;a:number;load:number;b:number;numb?:number;pain?:boolean}){
 const k=env(t,a,b,.8,.9);if(k<=0)return null;
 const L=prog(t,load,1.2,EASE.inOut),n=numb!==undefined?prog(t,numb,1.6):0,size=1+.42*L;
 const sackC=pain?mixColor(P.red,P.greyD,n):P.sack,sackD=pain?mixColor(P.redD,'#77736d',n):P.sackD;
 const lean=(10+14*L)*(1-.7*n);
 return <Svg opacity={k}>
  <GlowBlob cx={990} cy={250} rx={220} ry={220} color={pain?mixColor(P.red,P.sun,n):P.sun} opacity={.55}/>
  <circle cx={990} cy={250} r={70} fill={pain?mixColor('#f08a6a',P.cream,n):P.cream} opacity=".9"/>
  <path d="M0,860 Q300,800 540,760 Q800,700 1080,560" stroke={INK} strokeWidth="6" fill="none" opacity=".6"/>
  <path d="M880,620 L1080,520 M900,660 L1080,600" stroke={INK} strokeWidth="3" strokeDasharray="14 12" opacity=".35" strokeDashoffset={-t*40}/>
  <g transform={`translate(150 840)`}>
   <g transform={`rotate(${lean} 0 -282) translate(-70 -420) scale(${.72*size})`}>
     <path d="M-70,10 Q-95,-120 -10,-150 Q80,-170 95,-40 Q100,60 0,80 Q-60,80 -70,10Z" fill={sackC} stroke={INK} strokeWidth="6"/>
     <path d="M20,-150 Q90,-150 95,-40 Q100,60 0,80Z" fill={sackD} opacity=".5"/>
     <path d="M-30,-148 L-10,-175 L15,-150" stroke={INK} strokeWidth="6" fill="none"/>
     {pain&&<g opacity={1-n}>{[[-60,-60],[60,-100],[70,20],[-40,50]].map(([x,y],i)=><path key={i} d={`M${x},${y} l${x>0?18:-18},-8 l-6,16Z`} fill={INK}/>)}</g>}
   </g>
   <Person x={0} y={0} h={560} facing={1} look={LOOK.man} pose={{walk:t*.9,stride:16,armF:-30,armB:40,lean,mood:pain?-1+1.6*n:-.6,tilt:-3}}/>
  </g>
  {pain&&<Particles t={t} n={14} x={0} y={200} w={340} h={600} color={P.red} size={4} rise={40} opacity={(1-n)*.7} seed="pn"/>}
 </Svg>;
}
/** Cartoon heart behind the head: whole → crack → halves part → dims → stitched in gold, glowing. */
export function ToonHeart({t,a,crack,dim,heal,b}:{t:number;a:number;crack:number;dim:number;heal:number;b:number}){
 const k=env(t,a,b,.8,.5);if(k<=0)return null;
 const g=prog(t,a,1.4,EASE.out),h=prog(t,heal,1.2),sp=prog(t,crack,1.8)*(1-h),cr=prog(t,crack,.9),d=prog(t,dim,.9)*(1-prog(t,heal,.6));
 const beat=t<crack?1+Math.pow(Math.max(0,Math.sin((t-a)*Math.PI*2/1.1)),6)*.025:1;
 const fill=mixColor(mixColor(P.red,'#8d6a6a',d),P.red,h),W=1150,cx=560,cy=470;
 const halfClip=(side:number)=>`M${cx},-300 L${cx},1300 L${side},1300 L${side},-300Z`;
 const stitches=Array.from({length:9},(_,i)=>{const y=cy-260+i*80,x=cx+(i%2?14:-14);return <line key={i} x1={x-26} y1={y} x2={x+26} y2={y+6} stroke={P.goldL} strokeWidth="9" strokeLinecap="round" opacity={prog(t,heal+.2+i*.07,.3)}/>;});
 return <Svg opacity={k*(1-.35*d)}>
  <GlowBlob cx={cx} cy={cy} rx={700} ry={620} color={h>0?P.gold:P.red} opacity={.35}/>
  <g transform={`translate(${cx} ${cy}) scale(${(.6+.4*g)*beat}) translate(${-cx} ${-cy})`}>
   {[-1,1].map(s=><g key={s} transform={`translate(${s*60*sp} ${20*sp}) rotate(${s*7*sp} ${cx} ${cy+500})`}>
    <clipPath id={`th${s}`}><path d={halfClip(s<0?-500:1600)}/></clipPath>
    <g clipPath={`url(#th${s})`}><HeartShape cx={cx} cy={cy} w={W} fill={fill}/></g></g>)}
   <path d={ZIG} transform={`translate(${cx} ${cy}) scale(${W/100})`} stroke={h>0?P.goldL:INK} strokeWidth={h>0?.9:.6} fill="none" opacity={cr*(h>0?1:1-sp)}/>
   {h>0&&stitches}
  </g>
  {h>0&&[[120,200],[980,190],[90,560],[1010,560],[300,90],[780,90]].map(([x,y],i)=><Sparkle key={i} x={x} y={y} s={28*h*Math.abs(Math.sin((t-heal)*2.4+i))}/>)}
  <Particles t={t} n={26} x={0} y={60} w={1080} h={840} color={P.goldL} size={4} rise={60} opacity={h} seed="th2"/>
 </Svg>;
}
