import sys,json,pathlib,shutil,tempfile,hashlib
sys.path.insert(0,'tools');import videoctl as v
from PIL import Image,ImageDraw
r=pathlib.Path('clients/coachtaf/reel05');state=json.loads((r/'render-progress.json').read_text());assert state['stage']=='done','Wait for QA'
pid=state['project'];root=pathlib.Path('public/assets/clients/coachtaf');dest=root/'deliverables/reel05/v4';final=dest/'Coach-TAF-Reel05-final.mp4'
assert v.count_frames(str(final))==2466
with v.heavy_job('reel05-v4-delivery-inspection'):
 # Clean masters retain the exact graded speech cut, without animation/camera effects/music.
 for name in ['Coach-TAF-Reel05-clean.mp4','Coach-TAF-Reel05-voice-clean.wav']:
  shutil.copyfile(root/'deliverables/reel05/v3'/name,dest/name)
 assert v.count_frames(str(dest/'Coach-TAF-Reel05-clean.mp4'))==2316
 with tempfile.TemporaryDirectory(prefix='reel05-v4-review-') as td:
  tmp=pathlib.Path(td);times=[1.2,1.8,5.8,12,17.8,18.4,31.7,43.9,53,64,70.4,80.4]
  sheet=Image.new('RGB',(1080,1518),'#222');draw=ImageDraw.Draw(sheet)
  for i,t in enumerate(times):
   pic=tmp/f'{i}.png';q=v.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=270:480',str(pic)]);assert q.returncode==0,q.stderr
   x,y=(i%4)*270,(i//4)*506
   with Image.open(pic) as im:sheet.paste(im,(x,y+26))
   draw.text((x+5,y+5),str(t)+'s',fill='white')
  sheet.save(r/'review-v4/final-review.jpg',quality=93)
 files=[]
 for p in [final,dest/'Coach-TAF-Reel05-clean.mp4',dest/'Coach-TAF-Reel05-voice-clean.wav']:
  with p.open('rb') as f:sha=hashlib.file_digest(f,'sha256').hexdigest()
  files.append({'file':str(p),'bytes':p.stat().st_size,'sha256':sha,**v.ffprobe(str(p))})
 report={'project':pid,'finalFrames':2466,'cleanFrames':2316,'sampleTimes':times,'sheet':str(r/'review-v4/final-review.jpg'),'files':files,'cleanNote':'Clean/voice masters unchanged from v3: same original framing and graded speech cut; no camera effects, graphics or music.'}
 (r/'review-v4/delivery-inspection.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps({'project':pid,'sheet':report['sheet'],'deliveryFolder':str(dest),'files':len(files)}))
