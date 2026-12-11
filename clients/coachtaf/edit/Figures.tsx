import React from 'react';

// Hand-built cartoon character rig in the style of clean stock sticker art:
// bold dark outline, two-tone cel shading (flat base + flat shade), no gradients, no glow.
// Every figure lives in a 200 × 420 box with its feet at y≈410.
export const OL='#22201E';
const W=5.5; // outline width

export type Pal={skin:string;skinS:string;hair:string;hairS:string;shirt:string;shirtS:string;pants:string;pantsS:string;shoe:string};
export const PAL={
 man:{skin:'#F0B98F',skinS:'#D9976C',hair:'#2E2A2A',hairS:'#4A4444',shirt:'#5A6472',shirtS:'#454D58',pants:'#3E6CA8',pantsS:'#30568A',shoe:'#2B2B2B'},
 navy:{skin:'#E9AE85',skinS:'#CF8E64',hair:'#3A2A22',hairS:'#5A4436',shirt:'#2F4A7A',shirtS:'#233A61',pants:'#6B6F76',pantsS:'#55595F',shoe:'#3A2A22'},
 hoodie:{skin:'#E2A67C',skinS:'#C6875E',hair:'#1F1B1A',hairS:'#3A3333',shirt:'#3B3F46',shirtS:'#2C2F35',pants:'#4C6E99',pantsS:'#3B587D',shoe:'#F2F2F2'},
 boy:{skin:'#F5C49C',skinS:'#E0A57A',hair:'#4A3222',hairS:'#6B4A34',shirt:'#F2B33D',shirtS:'#D4962A',pants:'#4C78B8',pantsS:'#3A6098',shoe:'#D94B3C'},
 woman:{skin:'#F2BE98',skinS:'#DA9D74',hair:'#6B3A24',hairS:'#8A5236',shirt:'#C96A7A',shirtS:'#A9525F',pants:'#3F3F4A',pantsS:'#2F2F38',shoe:'#3F3F4A'},
 grandpa:{skin:'#E7B28C',skinS:'#CC9168',hair:'#E8E6E2',hairS:'#C9C6C0',shirt:'#8A6E5A',shirtS:'#6F5746',pants:'#5B5F66',pantsS:'#474A50',shoe:'#3A2E26'},
} satisfies Record<string,Pal>;

type Pt=[number,number];
const rad=(d:number)=>d*Math.PI/180;
const from=(p:Pt,ang:number,len:number):Pt=>[p[0]+Math.sin(rad(ang))*len,p[1]+Math.cos(rad(ang))*len];
const line=(...ps:Pt[])=>'M'+ps.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');

// A limb drawn as outline + flat fill + a flat shade strip on one side.
function Limb({a,b,c,w,fill,shade,side=1}:{a:Pt;b:Pt;c:Pt;w:number;fill:string;shade:string;side?:number}){
 const d=line(a,b,c);
 return <g>
  <path d={d} fill="none" stroke={OL} strokeWidth={w+W*2} strokeLinecap="round" strokeLinejoin="round"/>
  <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/>
  <path d={d} fill="none" stroke={shade} strokeWidth={w*.36} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${side*w*.3} 0)`}/>
 </g>;
}
const Hand=({p,pal,r=11}:{p:Pt;pal:Pal;r?:number})=><g><circle cx={p[0]} cy={p[1]} r={r} fill={pal.skin} stroke={OL} strokeWidth={W}/><path d={`M${p[0]+r*.2} ${p[1]-r*.7} a${r*.8} ${r*.8} 0 0 1 0 ${r*1.4}`} fill="none" stroke={pal.skinS} strokeWidth={r*.45} strokeLinecap="round"/></g>;

export type Face={eyes?:'open'|'closed'|'down'|'squeeze'|'side';brows?:'neutral'|'sad'|'angry'|'worried';mouth?:'smile'|'frown'|'shout'|'line'|'pressed'|'open'|'talk';tear?:number;blush?:boolean;blink?:number;talk?:number};
export type Pose={armL?:[number,number];armR?:[number,number];legL?:[number,number];legR?:[number,number];headTilt?:number;lean?:number;handL?:Pt|null;handR?:Pt|null};
export type HairStyle='short'|'kid'|'old'|'long';

// Full-body figure. Arm/leg angles are degrees from straight down (positive = toward +x).
export function Figure({pal,hair='short',face={},pose={},beard=false,breathe=0,shirt='tee',scale=1,x=0,y=0,flip=false,children}:{pal:Pal;hair?:HairStyle;face?:Face;pose?:Pose;beard?:boolean;breathe?:number;shirt?:'tee'|'long'|'sweater'|'hoodie';scale?:number;x?:number;y?:number;flip?:boolean;children?:React.ReactNode}){
 const P={armL:[18,8],armR:[-18,-8],legL:[6,0],legR:[-6,0],headTilt:0,lean:0,...pose} as Required<Pose>;
 const sh=Math.sin(breathe)*1.6;
 const shoulderL:Pt=[64,138+sh],shoulderR:Pt=[136,138+sh],hipL:Pt=[84,250],hipR:Pt=[116,250];
 const elbowL=from(shoulderL,P.armL[0],56),handL=P.handL??from(elbowL,P.armL[0]+P.armL[1],52);
 const elbowR=from(shoulderR,P.armR[0],56),handR=P.handR??from(elbowR,P.armR[0]+P.armR[1],52);
 const kneeL=from(hipL,P.legL[0],78),footL=from(kneeL,P.legL[0]+P.legL[1],76);
 const kneeR=from(hipR,P.legR[0],78),footR=from(kneeR,P.legR[0]+P.legR[1],76);
 const longSleeve=shirt!=='tee';
 const arm=(s:Pt,e:Pt,h:Pt,side:number)=><g>
  {longSleeve?<Limb a={s} b={e} c={h} w={26} fill={pal.shirt} shade={pal.shirtS} side={side}/>:<>
   <Limb a={s} b={e} c={h} w={20} fill={pal.skin} shade={pal.skinS} side={side}/>
   <Limb a={s} b={s} c={[s[0]+(e[0]-s[0])*.55,s[1]+(e[1]-s[1])*.55]} w={30} fill={pal.shirt} shade={pal.shirtS} side={side}/>
   <path d={line(e,h)} fill="none" stroke={OL} strokeWidth={20+W*2} strokeLinecap="round" opacity={0}/>
  </>}
 </g>;
 const legs=<g>
  {[[hipL,kneeL,footL,1],[hipR,kneeR,footR,-1]].map(([h,k,f,s],i)=><g key={i}>
   <Limb a={h as Pt} b={k as Pt} c={f as Pt} w={34} fill={pal.pants} shade={pal.pantsS} side={s as number}/>
   <ellipse cx={(f as Pt)[0]+(i?-6:6)} cy={(f as Pt)[1]+12} rx="24" ry="12" fill={pal.shoe} stroke={OL} strokeWidth={W}/>
   <path d={`M${(f as Pt)[0]+(i?-26:-14)} ${(f as Pt)[1]+16} h40`} stroke="#fff" strokeWidth="4" opacity={pal.shoe==='#F2F2F2'?0:.5} strokeLinecap="round"/>
  </g>)}
 </g>;
 const torso=<g>
  <path d={`M64 ${134+sh} Q100 ${120+sh} 136 ${134+sh} L134 252 Q100 262 66 252Z`} fill={pal.shirt} stroke={OL} strokeWidth={W} strokeLinejoin="round"/>
  <path d={`M112 ${130+sh} Q128 ${134+sh} 134 ${142+sh} L132 250 Q122 255 112 256Z`} fill={pal.shirtS}/>
  {shirt==='hoodie'&&<path d={`M76 ${132+sh} Q100 ${150+sh} 124 ${132+sh}`} fill="none" stroke={OL} strokeWidth={W}/>}
  {shirt==='sweater'&&<path d={`M84 ${128+sh} L100 ${150+sh} L116 ${128+sh}`} fill={pal.skin} stroke={OL} strokeWidth={W} strokeLinejoin="round"/>}
  {shirt!=='sweater'&&<path d={`M86 ${128+sh} Q100 ${142+sh} 114 ${128+sh}`} fill={pal.skin} stroke={OL} strokeWidth={W}/>}
  <path d="M66 246 Q100 258 134 246 L134 258 Q100 268 66 258Z" fill={pal.pants} stroke={OL} strokeWidth={W} strokeLinejoin="round"/>
 </g>;
 const f={eyes:'open',brows:'neutral',mouth:'smile',tear:-1,blink:0,talk:0,...face} as Required<Face>;
 const eyeY=78;
 const eye=(cx:number)=>{const k=f.eyes==='open'||f.eyes==='side'||f.eyes==='down'?1-f.blink:0;
  if(f.eyes==='closed'||k<.15)return <path d={`M${cx-9} ${eyeY+2} Q${cx} ${eyeY+8} ${cx+9} ${eyeY+2}`} fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round"/>;
  if(f.eyes==='squeeze')return <path d={`M${cx-9} ${eyeY-3} L${cx+2} ${eyeY+2} L${cx-9} ${eyeY+7}`} fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" transform={cx>100?`translate(${2*cx} 0) scale(-1 1)`:undefined}/>;
  const look=f.eyes==='side'?4:0,dn=f.eyes==='down'?4:0;
  return <g><ellipse cx={cx} cy={eyeY} rx="8.5" ry={10*k} fill="#fff" stroke={OL} strokeWidth="3.2"/><circle cx={cx+look} cy={eyeY+1.5+dn} r={4.8*k} fill={OL}/><circle cx={cx+look+1.6} cy={eyeY-.8+dn} r={1.5*k} fill="#fff"/></g>;};
 const brow=(cx:number,s:number)=>{const t={neutral:0,sad:-14,angry:18,worried:-10}[f.brows];
  return <path d={`M${cx-11} ${eyeY-16+(s*t>0?3:0)} L${cx+11} ${eyeY-16-(s*t>0?0:0)}`} transform={`rotate(${s*t} ${cx} ${eyeY-16})`} stroke={OL} strokeWidth="5.5" strokeLinecap="round"/>;};
 const mouthY=104;
 const mouths={smile:`M88 ${mouthY} Q100 ${mouthY+10} 112 ${mouthY}`,frown:`M88 ${mouthY+6} Q100 ${mouthY-4} 112 ${mouthY+6}`,line:`M90 ${mouthY+2} L110 ${mouthY+2}`,pressed:`M89 ${mouthY+3} Q100 ${mouthY} 111 ${mouthY+3}`};
 const head=<g transform={`rotate(${P.headTilt} 100 120)`}>
  <path d="M90 108 L90 128 L110 128 L110 108Z" fill={pal.skinS} stroke={OL} strokeWidth={W}/>
  {hair==='long'&&<path d="M54 70 Q50 140 66 150 L134 150 Q150 140 146 70Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/>}
  <circle cx="58" cy="84" r="11" fill={pal.skin} stroke={OL} strokeWidth={W}/><circle cx="142" cy="84" r="11" fill={pal.skin} stroke={OL} strokeWidth={W}/>
  <path d="M58 70 Q58 26 100 26 Q142 26 142 70 Q142 122 100 124 Q58 122 58 70Z" fill={pal.skin} stroke={OL} strokeWidth={W}/>
  <path d="M126 46 Q142 60 140 80 Q138 108 112 120 Q130 98 126 46Z" fill={pal.skinS}/>
  {beard&&<path d="M64 90 Q70 126 100 128 Q130 126 136 90 Q124 106 100 108 Q76 106 64 90Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/>}
  {hair==='short'&&<g><path d="M56 66 Q52 22 98 18 Q148 16 146 64 Q136 44 112 42 Q122 54 116 56 Q96 40 74 50 Q64 56 56 66Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/><path d="M84 28 Q104 22 122 30" fill="none" stroke={pal.hairS} strokeWidth="6" strokeLinecap="round"/></g>}
  {hair==='kid'&&<g><path d="M56 70 Q50 20 100 20 Q150 20 144 70 Q130 50 120 54 L114 40 L104 52 L94 38 L86 52 L76 44 Q64 54 56 70Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/><path d="M80 30 Q100 24 118 30" fill="none" stroke={pal.hairS} strokeWidth="6" strokeLinecap="round"/></g>}
  {hair==='old'&&<g><path d="M56 78 Q52 46 66 40 Q64 58 70 66 Q60 70 56 78Z M144 78 Q148 46 134 40 Q136 58 130 66 Q140 70 144 78Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/><path d="M70 36 Q100 22 130 36" fill="none" stroke={pal.skinS} strokeWidth="5" strokeLinecap="round"/></g>}
  {hair==='long'&&<g><path d="M56 70 Q56 18 100 18 Q146 18 144 70 Q130 40 100 40 Q76 42 56 70Z" fill={pal.hair} stroke={OL} strokeWidth={W} strokeLinejoin="round"/><path d="M80 28 Q100 22 120 28" fill="none" stroke={pal.hairS} strokeWidth="6" strokeLinecap="round"/></g>}
  {eye(84)}{eye(116)}{brow(84,1)}{brow(116,-1)}
  <path d="M100 82 Q96 94 102 96" fill="none" stroke={OL} strokeWidth="3.5" strokeLinecap="round"/>
  {f.blush&&<><ellipse cx="74" cy="96" rx="9" ry="5" fill="#F07C8A" opacity=".8"/><ellipse cx="126" cy="96" rx="9" ry="5" fill="#F07C8A" opacity=".8"/></>}
  {f.mouth==='shout'&&<path d={`M86 ${mouthY-4} Q100 ${mouthY-8} 114 ${mouthY-4} Q112 ${mouthY+16} 100 ${mouthY+16} Q88 ${mouthY+16} 86 ${mouthY-4}Z`} fill="#7A2A2A" stroke={OL} strokeWidth="3.5"/>}
  {(f.mouth==='open'||f.mouth==='talk')&&<ellipse cx="100" cy={mouthY+3} rx="8" ry={f.mouth==='talk'?2.5+5*f.talk:6} fill="#7A2A2A" stroke={OL} strokeWidth="3.5"/>}
  {mouths[f.mouth as keyof typeof mouths]&&<path d={mouths[f.mouth as keyof typeof mouths]} fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round"/>}
  {f.tear>=0&&<path d={`M118 ${88+f.tear*34} q-6 10 0 15 q6 -5 0 -15Z`} fill="#7CC8FF" stroke={OL} strokeWidth="2.5" opacity={1-f.tear*.5}/>}
 </g>;
 return <g transform={`translate(${x} ${y}) scale(${scale})${flip?' translate(200 0) scale(-1 1)':''}`}>
  <g transform={`rotate(${P.lean} 100 400)`}>
   {arm(shoulderR,elbowR,handR,-1)}
   {legs}{torso}
   {arm(shoulderL,elbowL,handL,1)}
   <Hand p={handR} pal={pal}/><Hand p={handL} pal={pal}/>
   {head}
   {children}
  </g>
 </g>;
}
