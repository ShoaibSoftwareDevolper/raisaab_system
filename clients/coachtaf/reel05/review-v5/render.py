"""Visual-only revision; reuse the exact v4 AAC mix, render sequential picture chunks."""
import sys,json,shutil,time
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
r=Path('clients/coachtaf/reel05');review=r/'review-v5';work=Path('tools/render-reel05-v5').resolve();work.mkdir(exist_ok=True)
old=Path('data/projects/5d72099c-d8f1-4d26-8a34-21de4fda780b/final.mp4');assert old.exists()
# The speech timeline and complete sound design must match the already-mastered mix.
import subprocess
before=json.loads(subprocess.check_output(['git','show','7c03bf9:clients/coachtaf/reel05/reel.json']))
current=json.loads((r/'reel.json').read_text());assert current['audio']==before['audio'] and current['end']==before['end']
assert (r/'edl.json').read_bytes()==subprocess.check_output(['git','show','7c03bf9:clients/coachtaf/reel05/edl.json'])
def checked(cmd):
 q=v.run(cmd)
 if q.returncode:raise RuntimeError(q.stderr[-600:])
with v.heavy_job('reel05-latest-visual-render'):
 state=review/'render-state.json'
 pid=json.loads(state.read_text())['project'] if state.exists() else v.prepare(str(r))
 state.write_text(json.dumps({'project':pid,'work':str(work)}))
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
 progress('qa');qa=v.qa_report(str(final));assert qa['pass'] and qa['frames']==N,qa
 pj=final.parent/'project.json';p=json.loads(pj.read_text());p.update(status='done',progress=100,message='Your video is ready to watch and download.',output='final.mp4');p.pop('error',None);pj.write_text(json.dumps(p,indent=2)+'\n')
 result={'id':pid,'url':f'http://127.0.0.1:3400/?video={pid}','reusedAudioFrom':str(old),**qa}
 (review/'render-result.json').write_text(json.dumps(result,indent=2)+'\n');progress('done',0,N-1);shutil.rmtree(work);print(json.dumps(result),flush=True)
