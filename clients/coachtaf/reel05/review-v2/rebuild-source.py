import sys,json,pathlib
sys.path.insert(0,'tools');import videoctl as v
f=pathlib.Path('clients/coachtaf/reel05');old=json.load(open(f/'v1/edl.json'));tr=[w for w in json.load(open(f/'transcript.json'))['words'] if w.get('type','word')=='word']
segs=old['segments'];merged=segs[:3]+[dict(segs[3],out=segs[4]['out'],frames=segs[3]['frames']+15+segs[4]['frames'])]+segs[5:];words=[];frame=0
for s in merged:
 s['at']=frame/30
 for w in tr:
  if s['in']<=w['start']<s['out']:words.append({'text':w['text'],'start':round(s['at']+w['start']-s['in'],3),'end':round(s['at']+w['end']-s['in'],3)})
 frame+=s['frames']
edl={'duration':frame/30,'segments':merged,'words':words}
grade=",zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=1,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,colorbalance=rs=-0.008:bs=0.008:rm=-0.025:bm=0.016:rh=-0.035:bh=0.02:pl=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,eq=saturation=0.90:contrast=1.025:brightness=-0.004,unsharp=5:5:0.35:3:3:0"
json.dump({'source':'bt2020/HLG','output':'bt709/SDR','filter':grade,'sharpen':'luma only, 0.35, after tone mapping','vignette':False,'cutChange':'Merge concentration/health boundary to preserve the audible breath and continuous list.'},open(f/'review-v2/grade.json','w'),indent=2)
with v.heavy_job('reel05-v2-colour-cut'):
 v.render_edl_segments('public/assets/clients/coachtaf/videos/03. The Coach.MP4',merged,'public/assets/clients/coachtaf/videos/reel05-edit-v2-sdr.mp4',str(f/'voice-edit-v2.wav'),1080,1920,grade,30)
(f/'edl.json').write_text(json.dumps(edl,indent=2)+'\n')
print(json.dumps({'duration':edl['duration'],'frames':frame,'segments':len(merged)}))
