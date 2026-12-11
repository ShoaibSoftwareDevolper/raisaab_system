import type {Word} from './spec';

/** Keep a word shown by a headline from resurfacing during its caption hold. */
export function captionWordAt(words:Word[],t:number,headlines:{a:number;b:number;text?:string}[],hold=.8){
 const index=words.findIndex((word,i)=>{
  const next=words[i+1];
  return t>=word.start-.04&&t<Math.min(next?next.start-.04:Infinity,word.end+(next?hold:Math.min(hold,.6)));
 });
 if(index<0)return null;
 const word=words[index];
 const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
 if(headlines.some(h=>word.start<h.b&&word.end>h.a&&(!h.text||h.text.split(/\s+/).some(text=>normalize(text)===normalize(word.text)))))return null;
 return word;
}
