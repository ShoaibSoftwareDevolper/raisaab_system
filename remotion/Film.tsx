import React from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import type {Scene,Capture,Asset,SoundCue} from '../lib/types';
export type VideoProps={scenes:Scene[];captures:Capture[];assets:Asset[];base:string;brand:string;website:string;portrait:boolean;music:string;demo:boolean;sounds?:SoundCue[]};
const frames=(s:Scene)=>Math.ceil(s.duration*30);
function SceneView({scene:s,index,props:p}:{scene:Scene;index:number;props:VideoProps}){
 const f=useCurrentFrame();const {fps}=useVideoConfig();const seconds=f/fps;const duration=frames(s);const fade=interpolate(f,[0,12,duration-12,duration],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});const enter=interpolate(f,[0,22],[32,0],{extrapolateRight:'clamp'});
 const capture=p.captures.find(c=>c.id===s.captureId);const asset=p.assets.find(a=>a.id===s.assetId);const logo=p.assets.find(a=>a.kind==='logo');const backgrounds=p.assets.filter(a=>a.kind==='background');const background=backgrounds[index%backgrounds.length];const subtitle=s.subtitles?.find(t=>seconds>=t.start&&seconds<=t.end);const zoom=interpolate(f,[0,duration*.55,duration],[1,s.zoom,1.02]);const src=(file:string)=>p.base+file;const isTitle=s.kind==='intro'||s.kind==='outro';
 return <AbsoluteFill style={{background:'#090d19',color:'#f8f9ff',fontFamily:'Arial, sans-serif',overflow:'hidden'}}>
  {background&&<Img src={src(background.file)} style={{width:'100%',height:'100%',objectFit:'cover',opacity:.23}}/>}
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 10% 0%, #5d47a650, transparent 70%), radial-gradient(ellipse at 90% 100%, #167c7930, transparent 65%)'}}/>
  <AbsoluteFill style={{opacity:fade,padding:p.portrait?64:74}}>
   <div style={{display:'flex',alignItems:'center',gap:20,fontSize:p.portrait?27:25,letterSpacing:1.2,color:'#c5c9dc'}}>{logo?<Img src={src(logo.file)} style={{height:48,maxWidth:180,objectFit:'contain'}}/>:<div style={{width:34,height:34,background:'#a68aff',borderRadius:10}}/>}{p.brand}<span style={{marginLeft:'auto',fontSize:20,color:'#a8aec5'}}>{String(index+1).padStart(2,'0')}</span></div>
   {isTitle?<div style={{position:'absolute',left:p.portrait?64:100,right:80,top:p.portrait?'29%':'31%',transform:`translateY(${enter}px)`}}><div style={{color:'#b5a0ff',fontSize:24,letterSpacing:5,marginBottom:30}}>{s.kind==='intro'?'A CLOSER LOOK':'YOUR NEXT STEP'}</div><div style={{fontSize:p.portrait?96:110,fontWeight:700,lineHeight:1.08,maxWidth:1450,letterSpacing:-4}}>{s.title}</div><div style={{fontSize:30,color:'#b2bad1',marginTop:42}}>{s.callout||p.website}</div></div>:<>
    <div style={{fontSize:p.portrait?62:52,fontWeight:700,marginTop:p.portrait?90:38,letterSpacing:-1.5,transform:`translateY(${enter}px)`}}>{s.title}</div>
    <div style={{position:'absolute',top:p.portrait?420:220,left:p.portrait?42:110,right:p.portrait?42:110,height:p.portrait?900:630,borderRadius:24,overflow:'hidden',border:'1px solid #ffffff30',boxShadow:'0 40px 100px #0009',background:'#101526',transform:`translateY(${enter}px)`}}>
     <div style={{height:42,background:'#202638',display:'flex',alignItems:'center',gap:9,paddingLeft:20}}>{['#fa807f','#e8c16c','#78c4a4'].map(c=><span key={c} style={{width:10,height:10,borderRadius:20,background:c}}/>)}<span style={{fontSize:16,color:'#a6aec9',marginLeft:30}}>{capture?new URL(capture.url).hostname:'Reference image'}</span></div>
     <div style={{height:'calc(100% - 42px)',overflow:'hidden',background:'#eef0f6',display:'flex',alignItems:'center'}}>
      {s.kind==='website'&&capture&&<OffthreadVideo src={src(capture.video)} startFrom={Math.round((capture.contentStart??Math.max(0,capture.duration-7))*30)} muted playbackRate={s.slowMotion?.7:1} style={{width:'100%',height:'100%',objectFit:p.portrait?'contain':'cover',transform:`scale(${zoom})`}}/>}
      {s.kind==='image'&&asset&&<Img src={src(asset.file)} style={{width:'100%',height:'100%',objectFit:'contain',transform:`scale(${zoom})`}}/>}
     </div>
    </div>
    {s.callout&&<div style={{position:'absolute',top:p.portrait?1380:820,left:p.portrait?60:140,background:'#a78aff',color:'#171026',borderRadius:16,padding:'16px 26px',fontSize:26,fontWeight:700,transform:`translateY(${enter}px)`}}>{s.callout}</div>}
   </>}
   {subtitle&&<div style={{position:'absolute',bottom:p.portrait?200:90,left:60,right:60,display:'flex',justifyContent:'center'}}><div style={{background:'#060912e8',padding:'17px 30px',borderRadius:16,fontSize:p.portrait?39:33,fontWeight:600,lineHeight:1.4,textAlign:'center',maxWidth:p.portrait?880:1480}}>{subtitle.text}</div></div>}
   <div style={{position:'absolute',bottom:40,left:74,right:74,display:'flex',justifyContent:'space-between',fontSize:18,color:'#808ba8'}}><span>{p.website}</span><span>{p.demo?'DEMO · LOCAL SYNTHETIC VOICE':'ENGLISH · WEBSITE WALKTHROUGH'}</span></div>
  </AbsoluteFill>
  {s.audio&&<Audio src={src(s.audio)}/>}
 </AbsoluteFill>;
}
export function Film(p:VideoProps){let offset=0;const total=p.scenes.reduce((sum,s)=>sum+frames(s),0);return <AbsoluteFill>{p.scenes.map((s,i)=>{const from=offset;offset+=frames(s);return <Sequence key={s.id} from={from} durationInFrames={frames(s)}><SceneView scene={s} index={i} props={p}/></Sequence>;})}{p.sounds?.map((sound,i)=><Sequence key={'sfx-'+i} from={Math.round(sound.start*30)} durationInFrames={Math.max(1,Math.round(sound.duration*30))}><Audio src={p.base+sound.file} volume={sound.volume}/></Sequence>)}{p.music&&<Audio src={p.base+p.music} loop volume={f=>Math.min(.1,f/45*.1,(total-f)/45*.1)}/>}</AbsoluteFill>;}
