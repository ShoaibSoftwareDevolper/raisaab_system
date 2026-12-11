"""Resumable logo-only picture revision; copy the approved v5 AAC stream exactly.
Run only after the active media job finishes. Never publishes over delivery by itself.
"""
import os,sys,json,shutil,hashlib
from pathlib import Path
for key in ['RENDER_CONCURRENCY','RENDER_THREADS','VIDEOCTL_CPU_THREADS','OMP_NUM_THREADS','OPENBLAS_NUM_THREADS']:
 os.environ[key]='1'
os.environ['RENDER_FAST']='1'
sys.path.insert(0,'tools');import videoctl as v
r=Path('clients/coachtaf/reel05');review=r/'review-v6';base=review/'baseline-v5';work=Path('tools/render-reel05-v6').resolve()
old=Path('data/projects/9f32fd61-c23c-4378-8cd6-674d8a6af2cd/final.mp4');assert old.exists(),'Approved v5 final missing'
before=json.loads((base/'reel.json').read_text());current=json.loads((r/'reel.json').read_text())
assert current['cornerLogo'].pop('show',None) is False,'V6 must explicitly hide the corner mark'
assert current==before,'Only cornerLogo.show may differ from approved v5'
for name in ['project.json','edl.json']:
 assert (r/name).read_bytes()==(base/name).read_bytes(),f'{name} changed after v5'
old_guard='function CornerLogo({t}:{t:number}){if(!CL)return null;'
new_guard='function CornerLogo({t}:{t:number}){if(!CL||CL.show===false)return null;'
assert Path('remotion/reel/Reel.tsx').read_text().replace(new_guard,old_guard)==(base/'Reel.tsx.txt').read_text(),'Shared renderer changed beyond corner visibility'
notes=json.loads((review/'revision-notes.json').read_text())
def check_preserved():
 for rec in notes['cleanAndVoicePreserved']:
  p=Path('public/assets/clients/coachtaf/deliverables/reel05')/rec['name']
  assert p.stat().st_size==rec['bytes']
  with p.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==rec['sha256'],p
check_preserved()
fingerprint=hashlib.sha256(b''.join(p.read_bytes() for p in [r/'reel.json',r/'project.json',r/'edl.json',Path('remotion/reel/Reel.tsx'),Path('remotion/reel/spec.ts'),Path('tools/render_range.ts')])).hexdigest()
def checked(cmd):
 q=v.run(cmd)
 if q.returncode:raise RuntimeError(q.stderr[-600:])
 return q.stdout
with v.heavy_job('reel05-v6-corner-logo-only'):
 result_file=review/'render-result.json'
 if result_file.exists():
  done=json.loads(result_file.read_text())
  if done.get('sourceFingerprint')==fingerprint and done.get('pass') and Path(done['file']).exists():
   print(json.dumps(done));sys.exit(0)
 assert shutil.disk_usage(v.ROOT).free>=8e9,'Less than 8 GB free; finish upload/cleanup before rendering'
 work.mkdir(exist_ok=True);state=review/'render-state.json'
 if state.exists():
  prior=json.loads(state.read_text());assert prior['sourceFingerprint']==fingerprint,'Source changed after chunks began';pid=prior['project']
 else:
  pid=v.prepare(str(r));state.write_text(json.dumps({'project':pid,'work':str(work),'sourceFingerprint':fingerprint},indent=2)+'\n')
 entry=str(r/'Root.tsx');info=json.loads(v.node_render(entry,pid,0,0,'-','probe').strip().splitlines()[-1]);N=info['frames'];assert N==2466
 def progress(stage,a=0,b=0):
  (r/'render-progress.json').write_text(json.dumps({'project':pid,'stage':stage,'fromFrame':a,'toFrame':b,'totalFrames':N,'workers':1}))
 vids=[]
 for a in range(0,N,450):
  b=min(N,a+450)-1;f=work/f'v{a:06d}.mp4';progress('picture',a,b)
  if not f.exists() or v.count_frames(str(f))!=b-a+1:v.node_render(entry,pid,a,b,str(f),'video')
  assert v.count_frames(str(f))==b-a+1;vids.append(f)
 (work/'v.txt').write_text(''.join(f"file '{p}'\n" for p in vids))
 final=Path(f'data/projects/{pid}/final.mp4');progress('mux')
 checked(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(work/'v.txt'),'-i',str(old),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(final)])
 def audio_hash(p):return checked(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-']).strip()
 assert audio_hash(final)==audio_hash(old),'Audio stream changed'
 progress('qa');qa=v.qa_report(str(final));assert qa['pass'] and qa['frames']==N,qa
 check_preserved()
 pj=final.parent/'project.json';p=json.loads(pj.read_text());p.update(status='done',progress=100,message='Your video is ready to watch and download.',output='final.mp4');p.pop('error',None);pj.write_text(json.dumps(p,indent=2)+'\n')
 result={'id':pid,'url':f'http://127.0.0.1:3400/?video={pid}','reusedAudioFrom':str(old),'audioBitIdentical':True,'onlyReelChange':'cornerLogo.show=false','sourceFingerprint':fingerprint,**qa}
 result_file.write_text(json.dumps(result,indent=2)+'\n');progress('done',0,N-1);shutil.rmtree(work);print(json.dumps(result),flush=True)
