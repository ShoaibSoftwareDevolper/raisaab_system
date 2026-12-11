"""Inspect the actual logo-only export. Run after render.py finishes."""
import sys,json,tempfile
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
from PIL import Image,ImageDraw
review=Path('clients/coachtaf/reel05/review-v6');result=json.loads((review/'render-result.json').read_text());assert result['pass'] and result['audioBitIdentical'];final=Path(result['file']);times=[12,31.7,80.4]
with v.heavy_job('reel05-v6-export-inspection'):
 sheet=Image.new('RGB',(1080,666),'#222');draw=ImageDraw.Draw(sheet)
 with tempfile.TemporaryDirectory() as tmp:
  for i,t in enumerate(times):
   p=Path(tmp)/f'{i}.png';q=v.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=360:640',str(p)]);assert q.returncode==0,q.stderr
   with Image.open(p) as im:sheet.paste(im,(i*360,26))
   draw.text((i*360+6,7),str(t)+'s',fill='white')
 sheet.save(review/'final-review.jpg',quality=96)
 print(json.dumps({'id':result['id'],'sheet':str(review/'final-review.jpg'),'times':times,'qaPass':result['pass'],'audioBitIdentical':True}))
