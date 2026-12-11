import gsap from 'gsap';
export const clamp01=(n:number)=>Math.max(0,Math.min(1,n));
const eases=new Map<string,(p:number)=>number>();
export function eased(n:number,name='power3.inOut'){
 let fn=eases.get(name);
 if(!fn){fn=gsap.parseEase(name) as (p:number)=>number;if(typeof fn!=='function')throw new Error(`Unknown motion ease: ${name}`);eases.set(name,fn);}
 return fn(clamp01(n));
}
export function envelope(t:number,a:number,b:number,enter=.65,exit=.5,ease='power3.inOut'){
 const d=Math.max(.001,b-a),fi=Math.min(enter,d/2),fo=Math.min(exit,d/2);
 return Math.min(eased((t-a)/Math.max(.001,fi),ease),1-eased((t-(b-fo))/Math.max(.001,fo),ease));
}
export function graphicPose(t:number,g:{a:number;b:number;enter?:number;exit?:number;ease?:string;entrance?:string;float?:number;rotate?:number;tilt?:number;drift?:[number,number]}){
 const k=envelope(t,g.a,g.b,g.enter,g.exit,g.ease),q=clamp01((t-g.a)/Math.max(.001,g.b-g.a));
 return {opacity:k,x:(g.entrance==='slide'?80*(1-k):0)+(g.drift?.[0]??0)*q,
 y:(g.entrance==='rise'?64*(1-k):0)+Math.sin(q*Math.PI*2)*(g.float??0)+(g.drift?.[1]??0)*q,
 scale:g.entrance==='scale'?.88+.12*k:1,rotate:(g.rotate??0)*k,tilt:(g.tilt??0)*(1-k)};
}
export function cameraPose(t:number,moves:{a:number;b:number;zoom:number;x?:number;y?:number;ramp?:number;ease?:string}[]){
 const m=moves.find(m=>t>=m.a&&t<=m.b);if(!m)return {zoom:1,x:0,y:0};
 const k=envelope(t,m.a,m.b,m.ramp??.8,m.ramp??.8,m.ease);
 return {zoom:1+(m.zoom-1)*k,x:(m.x??0)*k,y:(m.y??0)*k};
}
export function transitionPulse(t:number,at:number,duration:number){
 return Math.sin(Math.PI*clamp01((t-at+duration/2)/duration));
}

/** Shared transform for the source picture, text and person matte. */
export function framedPose(base:{zoom:number;x?:number;y?:number}|undefined,pose:{zoom:number;x:number;y:number},shot=1){
 const z=base?.zoom??1;
 return {zoom:z*shot*pose.zoom,x:(base?.x??0)+pose.x,y:(base?.y??0)+pose.y};
}
