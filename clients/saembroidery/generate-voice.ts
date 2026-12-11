import fs from 'node:fs';
import {eleven,speechBody} from '../../lib/providers';
const out='public/assets/clients/saembroidery/audio/bobbin-guide-sarah.mp3';
async function main(){
 if(fs.existsSync(out)){console.log(JSON.stringify({reused:out}));return;}
 // Sarah's public default voice ID, verified against ElevenLabs documentation.
 const voice={voice_id:'EXAVITQu4vr4xnSDxMaL'};
 const text=fs.readFileSync('clients/saembroidery/voice.txt','utf8').trim();
 const result=await (await eleven(`text-to-speech/${voice.voice_id}/with-timestamps?output_format=mp3_44100_128`,speechBody('[confident] '+text,{speed:1.02,stability:.5,model:'eleven_v3',style:.15}))).json();
 if(!result.audio_base64)throw new Error('No narration audio returned');
 fs.writeFileSync(out,Buffer.from(result.audio_base64,'base64'));
 fs.writeFileSync('clients/saembroidery/voice-alignment.json',JSON.stringify({voice:'Sarah',model:'eleven_v3',text,alignment:result.normalized_alignment||result.alignment},null,2)+'\n');
 console.log(JSON.stringify({file:out,voice:'Sarah',model:'eleven_v3'}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
