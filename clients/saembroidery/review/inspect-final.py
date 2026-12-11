import sys,json,hashlib,tempfile
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
from PIL import Image,ImageDraw
r=Path('clients/saembroidery');review=r/'review';state=json.loads((r/'render-progress.json').read_text());assert state['stage']=='done';pid=state['project'];final=Path(f'data/projects/{pid}/final.mp4');delivery=Path('public/assets/clients/saembroidery/deliverables/bobbin-guide/SA-Embroidery-Bobbin-Guide-final.mp4')
with v.heavy_job('sa-final-frame-inspection'):
 assert v.count_frames(str(final))==989
 times=[1,3,6,10,13.8,16,20,25,29,32]
 sheet=Image.new('RGB',(1500,1120),'#ddd');draw=ImageDraw.Draw(sheet)
 with tempfile.TemporaryDirectory() as tmp:
  for i,t in enumerate(times):
   f=Path(tmp)/f'{i}.png';q=v.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=300:534',str(f)]);assert q.returncode==0,q.stderr
   x,y=i%5*300,i//5*560
   with Image.open(f) as im:sheet.paste(im,(x,y+26))
   draw.text((x+5,y+5),str(t)+'s',fill='black')
 sheet.save(review/'final-review.jpg',quality=94)
 def sha(p):
  with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
 assert sha(final)==sha(delivery)
 report={'project':pid,'frames':989,'sampleTimes':times,'delivery':str(delivery),'bytes':delivery.stat().st_size,'sha256':sha(delivery),'metadata':v.ffprobe(str(final))}
 (review/'inspection.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'project':pid,'sheet':str(review/'final-review.jpg'),'frames':989}))
