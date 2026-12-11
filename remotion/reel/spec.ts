// Reel spec: the ONLY thing the agent writes per talking-head reel (clients/<c>/<reel>/reel.json).
// Times are numbers (seconds on the edit clock) or word expressions resolved against edl.json words:
//   "the grief"            start of the first occurrence of that phrase
//   "because#2"            start of the 2nd occurrence
//   "end:wound of my life" end of the phrase
//   "apart +0.02" / "the separation -0.15"   offsets in seconds
//   "$end" speech end · "$end +0.5"
export type Time=number|string;
export type Word={text:string;start:number;end:number};
export type Line=[text:string,color:'text'|'accent'|string,size:number];

export type ReelSpec={
 /** Choose a reusable editing grammar. Explicit scene settings override its defaults. */
 editStyle?:import('../director/types').StyleChoice;
 motion?:import('../director/types').MotionSettings;
 graphics?:import('../director/types').Graphic[];
 transitions?:import('../director/types').CutTransition[];
 fps?:number;
 brand:{font:{family:string;files:[file:string,weight:number|string][]};uiFont?:string;
  /** font for big words only (falls back to font.family) */ bigFont?:string;bigWeight?:number;accent:string;text:string;extraFonts?:{family:string;file:string;weight:number|string}[]};
 /** small static brand mark in a corner (e.g. Reel 01's framed lockup); drawn in its own viewBox; hidden after speech ends */
 cornerLogo?:{/** Hide only the corner mark; keep artwork available to EndLogo. */ show?:boolean;width:number;right:number;top:number;viewBox:[number,number];lines?:{d:string;color:string;width:number}[];
  images:{src:string;x:number;y:number;w:number;h:number;white?:boolean;clipW?:number}[];shadow?:boolean;texts?:{x:number;y:number;len:number;size:number;font:string;weight:number;parts:[text:string,color:string][]}[]};
 /** punch-in per EDL segment (1 = no zoom); strength scales them; push = slow zoom over the whole edit */
 camera?:{framing?:{zoom:number;x?:number;y?:number};moves?:import('../director/types').CameraMove[];shots?:number[];strength?:number;push?:number;blurEvery?:number;cutBlur?:boolean};
 /** big-word timing: appear `lead` s before the phrase (so the entrance completes on the word); stay at least `min` s */
 bigTiming?:{lead?:number;min?:number};
 /** big words on the chest (front layer). style: stack (pop) | punch (GSAP back.out overshoot + blur) | rise (expo.out from below) */
 /** art: a vector vignette from remotion/mg/vector.tsx shown WITH the word (illustration on artSide, text beside it) */
 /** kinetic: reference style (lead words left/right above, big word scales in from a blur, accent lines in a gold gradient) */
 bigwords?:{at:Time;until:Time;y?:number;style?:'stack'|'punch'|'rise'|'kinetic'|'ref';
  /** ref style: draw a chalk strike through the last line at this time */ strikeAt?:Time;align?:'left'|'center';lines:Line[];lead?:[left:string,right:string];art?:string|import('./art').ArtSpec;artSide?:'left'|'right';
  /** hand-drawn ring drawn around the last line */ circle?:boolean}[];
 /** where big-word art sits: beside the text, or large and faded BEHIND it (artOpacity, default .5) */
 artMode?:'side'|'behind';artOpacity?:number;
 /** text edge: crisp (default, tight 2px shadow, no glow) | none | soft (old blurred glow) */
 textShadow?:'crisp'|'none'|'soft';
 /** top/bottom darkening gradient over the video (default true); false = clean picture, no shading */
 shade?:boolean;
 captions?:{style?:'word-pop';y?:number;weight?:number;hold?:number;key?:string[];spell?:Record<string,string>;off?:boolean};
 /** motion-graphic scenes behind the speaker: preset = rings | house | pillars | chart | heart; other keys are times */
 scenes?:({preset:string;glow:string;glowAfter?:{at:Time;color:string}}&Record<string,Time|unknown>)[];
 sceneOpacity?:number;
 /** explainer overlays (remotion/reel/explain.tsx): chips | compare | progress | bars | calendar; time keys accept word expressions */
 overlays?:Record<string,unknown>[];
 /** black & white windows for the picture (video + photo cards; text keeps its colour) */
 bw?:{at:Time;until:Time}[];
 /** push-back gallery: the speaker shrinks into a rounded card (keeps talking) while photo cards fly in around it, then returns full-screen.
  *  slots: tl | tr | bl | br | top. Images in public/ (2:3 photos are cropped to the card). */
 /** reference-A "wall" words: huge condensed type BEHIND the speaker (needs the `person` matte asset) */
 walls?:{at:Time;until:Time;text:string;color?:'text'|'accent';y?:number;size?:number;maxWidth?:number;sharp?:boolean}[];
 /** behind (default, needs the person matte) | top: the same words in front, above the head, no matte */ wallMode?:'behind'|'top';
 gallery?:{at:Time;until:Time;scale?:number;bg?:string;
  /** Tighter source framing while the speaker is pushed back; interpolate on the gallery clock. */
  crop?:{zoom:number;x?:number;y?:number};
  /** frame placement (px at full push) and panel look: teal | white | board (chalkboard) | any CSS background via bg */
  x?:number;y?:number;tone?:'teal'|'white'|'board'|'cream'|'black'|'blackboard';noCaption?:boolean;
  /** chalk drawings on the panel (reference A chalkboard); x,y in 1080x1920 px */
  board?:{at:Time;kind:'box'|'arrow'|'text'|'cross'|'wrench'|'clock'|'underline';x:number;y:number;w?:number;h?:number;x2?:number;y2?:number;text?:string;size?:number;color?:string}[];
  /** breakAt: every card cracks, splits in two and falls (the speaker card stays until `until`) */
  breakAt?:Time;
  /** optional light line graph above the speaker card (series times accept word expressions) */
  chart?:{title?:string;xLabels?:string[];series:{label:string;color:string;values:number[];at:Time;dur?:number;area?:boolean;width?:number}[]};cards:{src:string;at:Time;slot:'tl'|'tr'|'bl'|'br'|'top';rot?:number;
   /** icon: transparent PNG on a white liquid-glass tile (no photo frame), gently floating; scaleAt/scaleTo: smooth resize later (e.g. grows or shrinks to show balance) */
   icon?:boolean;scaleAt?:Time;scaleTo?:number;
   /** video: src is a project asset id (clip), played muted from `at` in a photo-style card. object: transparent PNG with no tile, floating, slot-wide square.
    *  until: the card leaves early (fade + drift). blur: px (overrides the gallery's photoBlur) */
   video?:boolean;object?:boolean;until?:Time;blur?:number;
   /** pill: text tag with a gold tick at x,y (front layer). label: dark tag on an object */ pill?:string;x?:number;y?:number;label?:string}[];
  /** light blur on photo cards so they stay behind the speaker (px) */ photoBlur?:number}[];
 /** plain ending instead of an outro: hold the last frame `hold` s while everything fades to black over `fade` s */
 end?:{hold:number;fade:number;
  /** slow: no frozen frame; footage after the last word is speed-ramped over `hold` and the fade (`fade` s) ends on the last frame */
  slow?:boolean;
  /** centred brand logo (the cornerLogo artwork) that fades in on black at the end; hold = extra seconds after the fade */
  logo?:{width:number;hold:number}};
 outro?:{dur:number;fadeIn?:number;bg:string;width:number;
  layers:{src:string;x:number;y:number;w:number;h:number;at:number;dur:number;from?:'up'|'rise-scale';clipRight?:number}[]};
 audio:{voice:string;design?:import('../director/types').SoundDesign;
  music?:{asset:string;trackAt:number;alignTo:Time;levels:[at:Time,underVoice:number,between:number][];outroLevel?:number;
   /** silent until startAt (s or word), then fades in over fadeIn s (default .8); the track keeps running underneath so alignment holds */
   startAt?:Time;fadeIn?:number;
   /** Smooth level automation between sections, seconds. */ levelRamp?:number};
  sfx?:{asset:string;at:Time;v:number}[];
  auto?:{cutWhoosh?:{asset:string;every:number;v:number};bigwordPop?:{asset:string;v:number};sceneEnter?:{asset:string;v:number}}};
};

const clean=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
/** Build a resolver bound to the edit's words. Throws on an unknown phrase (caught at render start, not silently wrong). */
export function makeTime(words:Word[],speechEnd:number){
 const find=(phrase:string,nth:number)=>{const q=phrase.trim().split(/\s+/).map(clean);let seen=0;
  for(let i=0;i+q.length<=words.length;i++){if(q.every((w,j)=>clean(words[i+j].text)===w)){seen++;if(seen===nth)return [i,i+q.length-1];}}
  throw new Error(`reel.json: phrase not found: "${phrase}"${nth>1?' #'+nth:''}`);};
 return (t:Time):number=>{
  if(typeof t==='number')return t;
  const m=t.trim().match(/^(.*?)(?:\s*([+-]\s*[\d.]+))?$/)!;let body=m[1].trim();const off=m[2]?parseFloat(m[2].replace(/\s/g,'')):0;
  if(body==='$end')return speechEnd+off;
  let end=false;if(body.startsWith('end:')){end=true;body=body.slice(4);}
  let nth=1;const h=body.match(/^(.*)#(\d+)$/);if(h){body=h[1];nth=parseInt(h[2]);}
  const [i,j]=find(body,nth);return (end?words[j].end:words[i].start)+off;};
}
