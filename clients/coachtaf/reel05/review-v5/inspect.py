import sys,json,subprocess,hashlib,shutil,tempfile
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
from PIL import Image,ImageDraw
r=Path('clients/coachtaf/reel05');review=r/'review-v5';result=json.loads((review/'render-result.json').read_text());assert result['pass'];pid=result['id'];final=Path(result['file']);stage=review/'delivery-stage';stage.mkdir(exist_ok=True)
with v.heavy_job('reel05-latest-clean-and-inspection'):
 clean=stage/'Coach-TAF-Reel05-clean.mp4'
 q=v.run(['ffmpeg','-v','error','-y','-i','public/assets/clients/coachtaf/videos/reel05-edit-v3.mp4','-map','0:v:0','-an','-vf','scale=1318:2342:flags=lanczos,crop=1080:1920:95:401','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(clean)]);assert q.returncode==0,q.stderr
 assert v.count_frames(str(clean))==2316
 meta=v.ffprobe(str(clean));assert not any(x['codec_type']=='audio' for x in meta['streams'])
 assert not v.run(['ffmpeg','-v','error','-i',str(clean),'-f','null','-']).stderr.strip()
 shutil.copyfile(final,stage/'Coach-TAF-Reel05-final.mp4');shutil.copyfile('public/assets/clients/coachtaf/audio/reel05-voice-master-v3.wav',stage/'Coach-TAF-Reel05-voice-clean.wav')
 times=[1.8,5.8,12,18.4,31.7,43.9,53,64,70.4,80.4]
 sheet=Image.new('RGB',(1500,1120),'#222');draw=ImageDraw.Draw(sheet)
 with tempfile.TemporaryDirectory() as tmp:
  for i,t in enumerate(times):
   p=Path(tmp)/f'{i}.png';q=v.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=300:534',str(p)]);assert q.returncode==0
   x,y=i%5*300,i//5*560
   with Image.open(p) as im:sheet.paste(im,(x,y+26))
   draw.text((x+5,y+5),str(t)+'s',fill='white')
 sheet.save(review/'final-review.jpg',quality=94)
 files=[]
 for p in sorted(stage.iterdir()):
  with p.open('rb') as f:h=hashlib.file_digest(f,'sha256').hexdigest()
  files.append({'name':p.name,'bytes':p.stat().st_size,'sha256':h,**v.ffprobe(str(p))})
 (review/'delivery-inspection.json').write_text(json.dumps({'project':pid,'sampleTimes':times,'cleanFrames':2316,'cleanAudio':False,'cleanFraming':'Static equivalent of base crop 1.22, x24, y-190; no animated zoom, overlays or audio.','files':files},indent=2)+'\n');print(json.dumps({'project':pid,'sheet':str(review/'final-review.jpg'),'files':len(files)}))
