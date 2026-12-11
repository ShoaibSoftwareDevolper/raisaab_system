"""Recover this interrupted v4 render without re-rendering verified picture chunks."""
import sys,json,time,shutil
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
reel=Path('clients/coachtaf/reel05');review=reel/'review-v4';pid='5d72099c-d8f1-4d26-8a34-21de4fda780b';N=2466
work=Path('tools/render-c0vky66y').resolve();entry=str(reel/'Root.tsx');t0=time.time()
def progress(stage,s=0,e=0):
 (reel/'render-progress.json').write_text(json.dumps(dict(project=pid,stage=stage,fromFrame=s,toFrame=e,totalFrames=N,workers=1)))
def checked(cmd):
 r=v.run(cmd)
 if r.returncode:raise RuntimeError(r.stderr[-800:])
with v.heavy_job('reel05-v4-resume'):
 vids=[];auds=[]
 for s in range(0,N,450):
  e=min(N,s+450)-1;f=work/f'v{s:06d}.mp4'
  if not f.exists() or v.count_frames(str(f))!=e-s+1:
   progress('picture',s,e);v.node_render(entry,pid,s,e,str(f),'video')
  assert v.count_frames(str(f))==e-s+1
  vids.append(f)
 for s in range(0,N,900):
  e=min(N,s+900)-1;f=work/f'a{s:06d}.wav';progress('audio',s,e)
  v.node_render(entry,pid,s,e,str(f),'audio');auds.append(f)
 for name,items in [('v.txt',vids),('a.txt',auds)]:
  (work/name).write_text(''.join(f"file '{x}'\n" for x in items))
 checked(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(work/'a.txt'),'-c','copy',str(work/'audio.wav')])
 checked(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(work/'v.txt'),'-i',str(work/'audio.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','pcm_s16le',str(work/'mix.mov')])
 progress('master');final=Path(f'data/projects/{pid}/final.mp4');v.master_audio(str(work/'mix.mov'),str(final))
 progress('qa');rep=v.qa_report(str(final));(review/'technical-qa.json').write_text(json.dumps(rep,indent=2)+'\n')
 assert rep['frames']==N and rep['pass'],rep
 pj=final.parent/'project.json';p=json.loads(pj.read_text());p.update(status='done',progress=100,message='Your video is ready to watch and download.',output='final.mp4');p.pop('error',None);pj.write_text(json.dumps(p,indent=2))
 dest=Path('public/assets/clients/coachtaf/deliverables/reel05/v4/Coach-TAF-Reel05-final.mp4');dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(final,dest)
 progress('done',0,N-1)
 result=dict(id=pid,url=f'http://127.0.0.1:3400/?video={pid}',mins=round((time.time()-t0)/60,1),frames=N,lufs=rep['lufs'],tp=rep['tp'],qa_pass=rep['pass'],issues=rep['issues'],pruned=[],delivered=str(dest),recoveredPictureFrames=1800)
 (review/'render-result.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
 shutil.rmtree(work)
