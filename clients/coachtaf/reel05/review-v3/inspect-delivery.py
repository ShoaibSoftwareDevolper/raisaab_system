import sys,json,pathlib,shutil,tempfile,hashlib
sys.path.insert(0,'tools');import videoctl as v
from PIL import Image,ImageDraw
r=pathlib.Path('clients/coachtaf/reel05');state=json.loads((r/'render-progress.json').read_text());assert state['stage']=='done','Wait for successful full render'
pid=state['project'];root=pathlib.Path('public/assets/clients/coachtaf');dest=root/'deliverables/reel05/v3';final=dest/'Coach-TAF-Reel05-final.mp4';clean=dest/'Coach-TAF-Reel05-clean.mp4';voice=dest/'Coach-TAF-Reel05-voice-clean.wav'
assert v.count_frames(str(final))==2466
with v.heavy_job('reel05-v3-delivery-inspection'):
 with tempfile.TemporaryDirectory(prefix='reel05-v3-delivery-') as td:
  tmp=pathlib.Path(td);out=tmp/'clean.mp4'
  q=v.run(['ffmpeg','-v','error','-y','-i',str(root/'videos/reel05-edit-v3.mp4'),'-i',str(root/'audio/reel05-voice-master-v3.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',str(out)]);assert q.returncode==0,q.stderr
  assert v.count_frames(str(out))==2316
  shutil.copyfile(out,clean);shutil.copyfile(root/'audio/reel05-voice-master-v3.wav',voice)
  times=[1.8,5.8,17.8,18.2,18.4,31.7,43.9,52.9,55.5,64,70.4,80.4]
  sheet=Image.new('RGB',(1080,1518),'#222');draw=ImageDraw.Draw(sheet)
  for i,t in enumerate(times):
   pic=tmp/f'{i}.png';q=v.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=270:480',str(pic)]);assert q.returncode==0,q.stderr
   x,y=(i%4)*270,(i//4)*506
   with Image.open(pic) as im:sheet.paste(im,(x,y+26))
   draw.text((x+5,y+5),str(t)+'s',fill='white')
  sheet.save(r/'review-v3/final-review.jpg',quality=93)
 files=[]
 for p in [final,clean,voice]:
  with p.open('rb') as f:sha=hashlib.file_digest(f,'sha256').hexdigest()
  files.append({'file':str(p),'bytes':p.stat().st_size,'sha256':sha,**v.ffprobe(str(p))})
 report={'project':pid,'finalFrames':2466,'cleanFrames':2316,'sampleTimes':times,'sheet':str(r/'review-v3/final-review.jpg'),'files':files}
 (r/'review-v3/delivery-inspection.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps({'project':pid,'finalFrames':2466,'cleanFrames':2316,'sheet':report['sheet'],'deliveryFolder':str(dest)}))
