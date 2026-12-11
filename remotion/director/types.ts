import type {Time} from '../reel/spec';
export type StyleChoice={id:string; intensity?:'subtle'|'balanced'|'bold'};
export type MotionSettings={enter?:number;exit?:number;ease?:string;galleryIn?:number;galleryOut?:number};
export type CameraMove={at:Time;until:Time;zoom:number;x?:number;y?:number;ease?:string;ramp?:number};
export type CutTransition={at:Time;duration?:number;blur?:number;kind:'focus'|'dip'|'wipe'|'dissolve';color?:string;sound?:boolean};
export type Graphic={
 id:string;at:Time;until:Time;kind:'object'|'card'|'text'|'line'|'counter';
 src?:string;text?:string;value?:number;suffix?:string;
 x:number;y:number;w:number;h:number;color?:string;background?:string;
 size?:number;rotate?:number;tilt?:number;float?:number;drift?:[number,number];
 entrance?:'fade'|'rise'|'slide'|'scale';enter?:number;exit?:number;ease?:string;
 /** Subject area is opt-in only when the author has checked the actual frame. */
 allowFaceOverlap?:boolean;sound?:boolean;
};
export type SoundDesign={enabled?:boolean;cooldown?:number;volume?:number};
