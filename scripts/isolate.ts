// Removes background noise/room from a voice recording via ElevenLabs Voice Isolator.
// Usage: npx tsx scripts/isolate.ts input.wav output.mp3
import fs from 'node:fs';
import path from 'node:path';
import {readSettings} from '../lib/store';
async function main(){
 const [input,output]=process.argv.slice(2);if(!input||!output)throw new Error('Usage: isolate.ts input output');
 const key=readSettings().elevenKey;if(!key)throw new Error('ElevenLabs key is not configured.');
 const form=new FormData();form.append('audio',new Blob([fs.readFileSync(input)]),path.basename(input));
 const r=await fetch('https://api.elevenlabs.io/v1/audio-isolation',{method:'POST',headers:{'xi-api-key':key},body:form,signal:AbortSignal.timeout(600000)});
 if(!r.ok){const t=await r.text();throw new Error(`Isolation ${r.status}: ${t.replaceAll(key,'[redacted]').slice(0,400)}`);}
 fs.writeFileSync(output,Buffer.from(await r.arrayBuffer()));console.log('ok',output);
}
main().catch(e=>{console.error(e.message);process.exit(1);});
