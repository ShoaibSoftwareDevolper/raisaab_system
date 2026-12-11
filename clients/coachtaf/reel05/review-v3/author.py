import pathlib,json,re
r=pathlib.Path('clients/coachtaf/reel05');e=json.loads((r/'edl.json').read_text());old=json.loads((r/'v2/edl.json').read_text());assert e['duration']<old['duration'],'Run after source build completes'
s=json.loads((r/'v2/reel.json').read_text());p=json.loads((r/'v2/project.json').read_text());w=e['words']
clean=lambda text:re.sub('[^a-z0-9]','',text.lower())
def at(expr):
 if isinstance(expr,(int,float)):return expr
 m=re.fullmatch(r'(.*?)(?:\s*([+-]\s*[\d.]+))?',expr.strip());b=m[1].strip();off=float((m[2] or '0').replace(' ',''));end=b.startswith('end:');b=b[4:] if end else b
 if b=='$end':return e['duration']+off
 nth=1
 if '#' in b:b,n=b.rsplit('#',1);nth=int(n)
 q=list(map(clean,b.split()));hits=[i for i in range(len(w)-len(q)+1) if [clean(t['text']) for t in w[i:i+len(q)]]==q];i=hits[nth-1]
 return (w[i+len(q)-1]['end'] if end else w[i]['start'])+off
s['captions']['hold']=.32
s['bigwords']=[b for b in s['bigwords'] if b['at'] not in ['successful','powerless','rebuilding myself']]
for b in s['bigwords']:
 if b['at']=='a conversation':
  b['until']='end:wife +0.16'
  b['lines']=[['a conversation with','text',48],['Your own wife','text',112]]
s['wallMode']='behind'
s['walls']=[{'at':'successful -0.12','until':'end:life +0.06','text':'Successful','y':690,'size':220,'color':'text'},
 {'at':'powerless -0.12','until':'end:marriage +0.08','text':'Powerless','y':695,'size':210,'color':'accent'},
 {'at':'rebuilding myself -0.12','until':'Today -0.18','text':'Rebuilding','y':690,'size':205,'color':'text'}]
# Short focus transitions only on narrative boundaries; no full-scene flashing or arbitrary wipes.
s['transitions']=[]
for term in ['And when','Today','Youve worked']:
 t=at(term);cut=max(x['at'] for x in e['segments'] if x['at']<=t)
 s['transitions'].append({'at':cut,'kind':'focus','duration':.22,'blur':3.5,'sound':False})
s['camera']['moves']=[{'at':0,'until':'end:marriage','zoom':1.045,'y':-7,'ramp':1.4},
 {'at':'Yet you','until':'end:wife','zoom':1.075,'y':-12,'ramp':.95},
 {'at':'I know','until':'Today','zoom':1.055,'y':-9,'ramp':1.5},
 {'at':'Youve worked','until':'end:life breakdown','zoom':1.065,'y':-10,'ramp':1.2}]
s['audio']['music']['trackAt']=round(22.268-at('marriage#2'),6)
s['audio']['music']['fadeIn']=.6
s['audio']['music']['levels']=[[0,.08,.13],['And when',.075,.12],['I know',.055,.095],['Today',.09,.145],['Dont let',.055,.09],['Im Coach',.07,.12]]
s['audio']['sfx']=[{'asset':'softbass','at':'successful -0.08','v':.18},{'asset':'softbass','at':'powerless -0.08','v':.14},
 {'asset':'whoosh','at':'marriage#2 -0.1','v':.075},{'asset':'softbass','at':'Today -0.06','v':.12},
 {'asset':'whoosh','at':'repairing -0.2','v':.085},{'asset':'whoosh','at':'navigating -0.1','v':.075},{'asset':'whoosh','at':'rebuilding#2 -0.1','v':.075},
 {'asset':'softbass','at':'life breakdown -0.06','v':.15}]
for a in p['assets']:
 if a['id']=='edit':a['file']='clients/coachtaf/videos/reel05-edit-v3.mp4'
 if a['id']=='voice':a['file']='clients/coachtaf/audio/reel05-voice-master-v3.wav'
p['assets'] += [{'id':'person','file':'clients/coachtaf/videos/reel05-person-v3.webm','kind':'video'}, {'id':'softbass','file':'clients/coachtaf/audio/reel05-soft-bass.wav','kind':'sound'}]
afiles={a['id']:a['file'] for a in p['assets']};p['sounds']=[{'file':afiles[c['asset']],'start':round(at(c['at']),6),'volume':c['v']} for c in s['audio']['sfx']]
bounds=[('hook','Success and powerlessness',0),('authority','Work and marriage',at('You can lead')),('impact','Effects beyond home',at('And when')),('experience','Lived experience',at('I know')),('paths','Coaching possibilities',at('Today')),('close','An invitation to talk',at('Youve worked'))]
p['scenes']=[]
for i,(id,title,a) in enumerate(bounds):
 b=bounds[i+1][2] if i+1<len(bounds) else e['duration']
 p['scenes'].append({'id':id,'kind':'intro','title':title,'narration':' '.join(t['text'] for t in w if a<=t['start']<b).replace('Taff','TAF'),'captureId':'','assetId':'edit','callout':'','duration':round(b-a,6),'zoom':1,'slowMotion':False})
p['brief']='V3: user-requested subtle highlight reduction over Hable, speech-safe pause trims, no duplicate headline captions, readable behind-head words with aligned local matte, full-frame coaching diagrams and soft bass/transition accents integrated with Snowfall. No vignette or chess.'
(r/'reel.json').write_text(json.dumps(s,indent=2)+'\n');(r/'project.json').write_text(json.dumps(p,indent=2)+'\n')
windows=[[max(0,at(x['at'])-.55),min(e['duration'],at(x['until'])+.35)] for x in s['walls']]
(r/'review-v3/matte-windows.json').write_text(json.dumps({'windows':windows,'width':720,'warmupSeconds':.55},indent=2)+'\n')
(r/'review-v3/authoring.json').write_text(json.dumps({'duration':e['duration'],'frames':round(e['duration']*30),'walls':[{**x,'start':at(x['at']),'end':at(x['until'])} for x in s['walls']],'transitions':s['transitions'],'wifeEnd':at('end:wife'),'musicTrackOffset':s['audio']['music']['trackAt'],'sfx':p['sounds']},indent=2)+'\n')
print(json.dumps({'frames':round(e['duration']*30),'matteRanges':','.join(f'{a:.6f}-{b:.6f}' for a,b in windows),'wifeEnd':at('end:wife')}))
