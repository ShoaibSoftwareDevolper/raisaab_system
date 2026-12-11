import json,pathlib,sys
sys.path.insert(0,'tools');import videoctl as v
r=pathlib.Path('clients/coachtaf/reel05');e=json.loads((r/'v2/edl.json').read_text());fps=30
# Remove only measured quiet interiors; preserve at least 120 ms word handles and the audible concentration breath.
removes=[(7.60,7.80),(10.30,10.6333333333),(25.00,25.2333333333),(27.70,27.90),(40.00,40.3333333333),(51.60,51.90),(69.90,70.1333333333),(76.90,77.2333333333)]
removes=[(round(a*fps),round(b*fps)) for a,b in removes]
N=round(e['duration']*fps);keep=[];cursor=0
for a,b in removes:
 keep.append((cursor,a));cursor=b
keep.append((cursor,N))
render=[];at=0
for a,b in keep:
 render.append({'in':a/fps,'out':b/fps,'frames':b-a,'at':at/fps});at+=b-a
words=[]
for w in e['words']:
 assert not any(w['start']<b/fps and w['end']>a/fps for a,b in removes),w
 offset=sum((b-a)/fps for a,b in removes if b/fps<=w['start'])
 words.append({**w,'start':round(w['start']-offset,6),'end':round(w['end']-offset,6)})
raw=[];frame=0
for a,b in keep:
 for seg in e['segments']:
  sa=round(seg['at']*fps);sb=sa+seg['frames'];lo=max(a,sa);hi=min(b,sb)
  if lo>=hi:continue
  f0=seg['fromFrame']+lo-sa
  raw.append({'in':f0/fps,'out':(f0+hi-lo)/fps,'fromFrame':f0,'frames':hi-lo,'at':frame/fps});frame+=hi-lo
assert frame==at
edl={'duration':at/fps,'segments':raw,'words':words}
fx=",curves=all='0/0 0.25/0.245 0.5/0.48 0.75/0.705 1/0.93',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709"
(r/'review-v3/cut-plan.json').write_text(json.dumps({'input':'reel05-edit-v2-sdr.mp4','removedSeconds':(N-at)/fps,'quietRemovals':[[a/fps,b/fps] for a,b in removes],'renderSegments':render,'rawSegments':raw,'grade':fx,'note':'Hable already baked into input; no second tone map. Mild shoulder reduces shine; no vignette or skin smoothing.'},indent=2)+'\n')
with v.heavy_job('reel05-v3-cut-grade'):
 v.render_edl_segments('public/assets/clients/coachtaf/videos/reel05-edit-v2-sdr.mp4',render,'public/assets/clients/coachtaf/videos/reel05-edit-v3.mp4',str(r/'voice-edit-v3.wav'),1080,1920,fx,30)
(r/'edl.json').write_text(json.dumps(edl,indent=2)+'\n')
print(json.dumps({'duration':edl['duration'],'frames':at,'removedSeconds':(N-at)/fps,'rawSegments':len(raw),'words':len(words)}))
