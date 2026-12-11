"""Original instrumental bed: sparse warm keys, rounded bass, dry percussion. No samples/APIs."""
import wave,json
from pathlib import Path
import numpy as np
sr=44100;dur=35;track=np.zeros((int(sr*dur),2),np.float32);rng=np.random.default_rng(117)
bpm=96;beat=60/bpm

def add(at,signal,gain=1,pan=0):
 start=round(at*sr);n=min(len(signal),len(track)-start)
 if n<=0:return
 track[start:start+n,0]+=signal[:n]*gain*np.sqrt((1-pan)/2)
 track[start:start+n,1]+=signal[:n]*gain*np.sqrt((1+pan)/2)
def note(midi,d=1.8):
 t=np.arange(int(sr*d))/sr;f=440*2**((midi-69)/12)
 env=(1-np.exp(-t*130))*np.exp(-t*3.1)
 return (np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*f*2.002*t)*np.exp(-t*5)+.07*np.sin(2*np.pi*f*3*t)*np.exp(-t*9))*env
chords=[[53,57,60,64,67],[50,53,57,60,64],[46,53,57,60,65],[48,55,57,60,64]]
for bar in range(14):
 at=bar*beat*4;ch=chords[bar%4]
 for k,n in enumerate(ch[1:]):
  hit=at+k*beat*.75;add(hit,note(n+12),.085,(-.3 if k%2 else .3));add(hit+.19,note(n+12),.016,-.3 if k%2==0 else .3)
 for off in [0,2.5]:add(at+beat*off,note(ch[0]-12,.65),.20)
 for i in range(8):
  t=np.arange(int(sr*.055))/sr;noise=rng.normal(0,1,len(t));hp=np.concatenate(([0],np.diff(noise)));add(at+i*beat/2,hp*np.exp(-t*95),.007 if i%2 else .004,(-.35 if i%2 else .35))
 for off in [0,2]:
  t=np.arange(int(sr*.19))/sr;phase=2*np.pi*(48*t+24*(1-np.exp(-t*24))/24);add(at+off*beat,np.sin(phase)*np.exp(-t*24),.08)
 for off in [1,3]:
  t=np.arange(int(sr*.09))/sr;add(at+off*beat,(rng.normal(0,1,len(t))*.1+np.sin(2*np.pi*170*t)*.14)*np.exp(-t*45),.06,.05)
t=np.arange(len(track))/sr;fade=np.minimum(np.clip(t/.8,0,1),np.clip((dur-t)/2,0,1));track*=fade[:,None]
rms=float(np.sqrt(np.mean(track**2)));gain=min(10**(-19/20)/max(rms,1e-8),.70/max(float(np.max(np.abs(track))),1e-8));track*=gain
out=Path('public/assets/clients/saembroidery/audio/precision-groove.wav')
with wave.open(str(out),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(track,-1,1)*32767).astype('<i2').tobytes())
Path('clients/saembroidery/music-notes.json').write_text(json.dumps({'file':str(out),'origin':'Original deterministic local synthesis; no downloaded samples or third-party composition.','bpm':bpm,'duration':dur,'style':'Warm restrained instrumental workshop/product groove; no vocals.','intendedMix':'Quiet under Sarah narration, short fade in/out.','subjectiveListening':'Not claimed; final technical loudness QA required.'},indent=2)+'\n')
print(json.dumps({'file':str(out),'seconds':dur,'bpm':bpm}))
