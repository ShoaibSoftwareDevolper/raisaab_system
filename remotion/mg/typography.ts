// Measure loaded fonts, never guess width from character count. Call after fonts load.
let context: CanvasRenderingContext2D | null = null;
export function textWidth(text:string,size:number,family:string,weight:number|string=800):number {
 if(typeof document==='undefined')return text.length*size;
 context??=document.createElement('canvas').getContext('2d');
 if(!context)throw new Error('Canvas text measurement is unavailable');
 context.font=`${weight} ${size}px ${family}`;
 return context.measureText(text).width;
}
export function fitTextSize(text:string,size:number,maxWidth:number,family:string,weight:number|string=800):number {
 const width=textWidth(text,size,family,weight);
 // Leave room for letter spacing, strokes and rounding. Never enlarge small lines.
 return Math.min(size,size*Math.max(1,maxWidth)/(Math.max(1,width)*1.035));
}
