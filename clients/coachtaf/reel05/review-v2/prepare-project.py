import pathlib,json,re
f=pathlib.Path('clients/coachtaf/reel05');e=json.load(open(f/'edl.json'));w=e['words'];s=json.load(open(f/'reel.json'));p=json.load(open(f/'project.json'))
clean=lambda t:re.sub('[^a-z0-9]','',t.lower())
def at(expr):
 if isinstance(expr,(int,float)):return expr
 m=re.fullmatch(r'(.*?)(?:\s*([+-]\s*[\d.]+))?',expr.strip());b=m[1].strip();off=float((m[2] or '0').replace(' ',''));end=b.startswith('end:');b=b[4:] if end else b
 if b=='$end':return e['duration']+off
 nth=1
 if '#' in b:b,n=b.rsplit('#',1);nth=int(n)
 q=list(map(clean,b.split()));hits=[i for i in range(len(w)-len(q)+1) if [clean(t['text']) for t in w[i:i+len(q)]]==q];i=hits[nth-1]
 return (w[i+len(q)-1]['end'] if end else w[i]['start'])+off
p['assets']=[a for a in p['assets'] if a['id'] in ('edit','voice','music','whoosh')]
for a in p['assets']:
 if a['id']=='edit':a['file']='clients/coachtaf/videos/reel05-edit-v2-sdr.mp4'
 if a['id']=='voice':a['file']='clients/coachtaf/audio/reel05-voice-master-v2.wav'
afiles={a['id']:a['file'] for a in p['assets']};p['sounds']=[{'file':afiles[c['asset']],'start':round(at(c['at']),3),'volume':c['v']} for c in s['audio']['sfx']]
bounds=[('hook','Success and powerlessness',0),('authority','Work and marriage',at('You can lead')),('impact','Effects beyond home',at('And when')),('experience','Lived experience',at('I know')),('paths','Coaching possibilities',at('Today')),('close','An invitation to talk',at('Youve worked'))]
p['scenes']=[]
for i,(id,title,a) in enumerate(bounds):
 b=bounds[i+1][2] if i+1<len(bounds) else e['duration']
 p['scenes'].append({'id':id,'kind':'intro','title':title,'narration':' '.join(t['text'] for t in w if a<=t['start']<b).replace('Taff','TAF'),'captureId':'','assetId':'edit','callout':'','duration':round(b-a,6),'zoom':1,'slowMotion':False})
p['brief']='V2: full-frame Coach TAF with narration-led animated diagrams; no chess, cards, photo scenes or vignette. Correct HLG to Rec.709 conversion, natural grade, modest luma sharpening. Preserve concentration/health breath. Original voice with restrained Snowfall bed and soft transitions.'
(f/'project.json').write_text(json.dumps(p,indent=2)+'\n');print(json.dumps({'duration':e['duration'],'assets':len(p['assets']),'sounds':len(p['sounds'])}))
