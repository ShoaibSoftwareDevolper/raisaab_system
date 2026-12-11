// Word-level transcript of a local audio/video file via ElevenLabs Speech-to-Text.
// Usage: npx tsx scripts/transcribe.ts input.(mp3|mov) output.json [language]
import fs from 'node:fs';
import path from 'node:path';
import {readSettings} from '../lib/store';
const [input,output,lang]=process.argv.slice(2);
if(!input||!output)throw new Error('Usage: transcribe.ts input output.json [language]');
const key=readSettings().elevenKey;if(!key)throw new Error('ElevenLabs key is not configured.');
const form=new FormData();
form.append('model_id','scribe_v1');
form.append('timestamps_granularity','word');
form.append('tag_audio_events','true');
form.append('diarize','false');
if(lang)form.append('language_code',lang);
form.append('file',new Blob([fs.readFileSync(input)]),path.basename(input));
async function main(){
const r=await fetch('https://api.elevenlabs.io/v1/speech-to-text',{method:'POST',headers:{'xi-api-key':key},body:form,signal:AbortSignal.timeout(600000)});
if(!r.ok){const t=await r.text();throw new Error(`STT ${r.status}: ${t.replaceAll(key,'[redacted]').slice(0,400)}`);}
const data=await r.json();
fs.writeFileSync(output,JSON.stringify(data,null,1));
console.log(JSON.stringify({language:data.language_code,words:(data.words||[]).length,text:String(data.text||'').slice(0,300)}));
}
main().catch(e=>{console.error(e.message);process.exit(1);});
