"""Local media inventory and music placement. No network calls or model APIs."""
from pathlib import Path
import json, hashlib, subprocess, tempfile, math, re
ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
STYLES = json.loads((ROOT/'remotion/director/styles.json').read_text())['styles']

def style(identifier):
    result = next((s for s in STYLES if s['id'] == identifier), None)
    if result is None: raise ValueError('Unknown style: '+identifier)
    return result

def probe(p):
    r = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',str(p)],capture_output=True,text=True,check=True)
    return json.loads(r.stdout)

def index_library(client=None):
    from PIL import Image
    curated = {a['src']:a for a in json.loads((ROOT/'remotion/director/assets.json').read_text())}
    roots = [PUBLIC/'assets_for videos', PUBLIC/'assets/audio', PUBLIC/'refrence_videos']
    if client:
        if not re.fullmatch(r'[a-zA-Z0-9_-]+',client): raise ValueError('Invalid client name')
        roots += [PUBLIC/'assets/clients'/client/'audio']
    items=[]
    for folder in roots:
        for p in sorted(folder.glob('*')):
            if not p.is_file(): continue
            ext=p.suffix.lower();src=p.relative_to(PUBLIC).as_posix()
            row={'id':hashlib.sha256(src.encode()).hexdigest()[:12], 'src':src,'name':p.stem,'scope':client if '/clients/' in src else 'shared', 'tags':[], 'reviewed':False,**curated.get(src,{})}
            if ext in ('.png','.jpg','.jpeg','.webp'):
                with Image.open(p) as im:
                    row.update(kind='image',width=im.width,height=im.height,alpha=im.convert('RGBA').getchannel('A').getextrema()[0]<255)
            elif ext in ('.mp3','.aac','.m4a','.wav','.mp4','.webm','.mov'):
                meta=probe(p);is_ref='refrence_videos' in src
                row.update(kind='reference' if is_ref else 'sound' if folder==PUBLIC/'assets/audio' else 'audio',duration=float(meta.get('format',{}).get('duration',0)))
                if row['kind']=='audio': row.update(moods=[],vocals='unknown')
            else: continue
            items.append(row)
    return {'version':1,'client':client,'items':items}

def suggest_assets(catalog,query,style_id,client=None):
    style(style_id)
    terms=set(re.findall(r'[a-z0-9]+',query.lower()));out=[]
    for row in catalog['items']:
        if row['kind']!='image' or row['scope'] not in ('shared',client): continue
        matched=terms.intersection(row.get('tags',[]))
        if not matched: continue  # Never force an unrelated decoration into the story.
        out.append({**row,'score':len(matched)*3+(style_id in row.get('styles',[])), 'matched':sorted(matched)})
    return sorted(out,key=lambda r:(-r['score'],r['id']))[:8]

def analyze_audio(src):
    import librosa, numpy as np
    src=Path(src).resolve()
    with tempfile.TemporaryDirectory(prefix='music-analysis-') as tmp:
        wav=Path(tmp)/'audio.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-i',str(src),'-vn','-ac','1','-ar','22050','-threads','1',str(wav)],check=True,capture_output=True)
        y,sr=librosa.load(wav,sr=22050)
    if len(y)<sr: raise ValueError('Music analysis needs at least one second of audio')
    hop=512
    onset=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop)
    tempo,beats=librosa.beat.beat_track(onset_envelope=onset,sr=sr,hop_length=hop,units='time')
    rms=librosa.feature.rms(y=y,hop_length=hop)[0]
    dt=hop/sr;step=max(1,round(.5/dt))
    energy=[float(np.mean(rms[i:i+step])) for i in range(0,len(rms),step)]
    peak=max(energy) or 1;energy=[round(x/peak,5) for x in energy]
    rises=sorted(range(2,len(energy)-1),key=lambda i:energy[i]-sum(energy[max(0,i-4):i])/min(4,i),reverse=True)
    picked=[]
    for i in rises:
        if energy[i]<.15 or any(abs(i-j)<6 for j in picked): continue
        picked.append(i)
        if len(picked)==12:break
    return {'version':1,'source':str(src),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),
      'duration':round(len(y)/sr,3),'tempo':round(float(np.asarray(tempo).reshape(-1)[0]),2),
      'beats':[round(float(t),3) for t in beats], 'energy_step':round(step*dt,6),'energy':energy,
      'rises':[round(i*step*dt,3) for i in picked],
      'quiet_sections':[round(i*step*dt,3) for i,x in enumerate(energy) if x<.2],
      'phrase_candidates':[round(float(t),3) for t in beats[::8]],
      'notes':['Phrase candidates are estimated every eight beats, not verified downbeats.','Energy and tempo do not identify mood, lyrics or semantic fit; add reviewed metadata.']}

def plan_music(analysis,style_id,duration,reveal=0,moods=None,vocals='unknown'):
    s=style(style_id);duration=float(duration);reveal=float(reveal)
    if not math.isfinite(duration) or duration<=0 or not 0<=reveal<duration: raise ValueError('Require duration > 0 and 0 <= reveal < duration')
    if vocals not in ('none','present','unknown'): raise ValueError('vocals must be none, present or unknown')
    length=analysis['duration'];candidates=[]
    # Align a measured rise to a director-selected narrative moment; require enough music for the whole edit.
    anchors=analysis.get('rises',[]) if reveal>0 else analysis.get('phrase_candidates',[])
    for anchor in anchors:
        start=anchor-reveal
        if start<0 or start+duration>length:continue
        idx=min(len(analysis['energy'])-1,round(start/analysis['energy_step']))
        reveal_idx=min(len(analysis['energy'])-1,round(anchor/analysis['energy_step']))
        bpm=analysis['tempo'];lo,hi=s['music']['bpm']
        interpretations=[bpm,bpm/2,bpm*2]
        tempo_scores=[1 if lo<=b<=hi else max(0,1-min(abs(b-lo),abs(b-hi))/60) for b in interpretations]
        tempo_score=max(tempo_scores);interpreted=interpretations[tempo_scores.index(tempo_score)]
        matched=sorted(set(moods or []).intersection(s['music']['moods']))
        score=tempo_score+len(matched)*.6+(analysis['energy'][reveal_idx]-analysis['energy'][idx])*.5-(.8 if vocals=='present' else .2 if vocals=='unknown' else 0)
        candidates.append({'score':round(score,3),'trackAt':round(start,3),'alignTo':0,'revealAt':reveal,'musicAnchor':anchor,'matchedMoods':matched,'tempoInterpretation':round(interpreted,2)})
    if not candidates and length>=duration:
        candidates=[{'score':0,'trackAt':0,'alignTo':0,'revealAt':reveal,'musicAnchor':None,'matchedMoods':[],'note':'No valid detected anchor; start from zero and audition.'}]
    candidates.sort(key=lambda c:(-c['score'],c['trackAt']))
    best=candidates[0] if candidates else None
    return {'style':style_id,'source':analysis['source'],'vocals':vocals,'reviewRequired':True,'candidates':candidates[:5],
     'reason':'Audition voice intelligibility and mood; numerical ranking is only a shortlist.',
     'error':None if best else 'Track is shorter than the edit; select a longer track or author a deliberate loop.',
     'reelMusic':None if not best else {'asset':'music','trackAt':best['trackAt'],'alignTo':0,'fadeIn':.8,'levelRamp':.6,
       'levels':[[0,s['music']['underVoice'],s['music']['between']]],'outroLevel':s['music']['between']}}

def main(args):
    cmd=args[0]
    def option(key,default=None):return args[args.index(key)+1] if key in args else default
    if cmd=='library-index':
        dest=Path(option('--out',str(ROOT/'data/media/library.json')));dest.parent.mkdir(parents=True,exist_ok=True)
        result=index_library(option('--client'))
        previous={x['src']:x for x in json.loads(dest.read_text()).get('items',[])} if dest.exists() else {}
        for row in result['items']:
            old=previous.get(row['src'],{})
            for key in ('role','moods','vocals'):
                if key in old: row[key]=old[key]
        dest.write_text(json.dumps(result,indent=2));return {'out':str(dest),'assets':len(result['items'])}
    if cmd=='asset-find':return {'matches':suggest_assets(json.loads(Path(args[1]).read_text()),args[2],option('--style','object-pop'),option('--client'))}
    if cmd=='audio-map':
        result=analyze_audio(args[1]);Path(args[2]).parent.mkdir(parents=True,exist_ok=True);Path(args[2]).write_text(json.dumps(result,indent=2));return {'out':args[2],'tempo':result['tempo'],'duration':result['duration'],'rises':result['rises'][:5]}
    if cmd=='media-tag':
        file=Path(args[1]);catalog=json.loads(file.read_text());row=next((x for x in catalog['items'] if x['id']==args[2]),None)
        if not row: raise ValueError('Asset id not found')
        role=option('--role',row.get('role','unclassified'));vocals=option('--vocals',row.get('vocals','unknown'))
        if role not in ('music','voice','sfx','unclassified') or vocals not in ('none','present','unknown'):raise ValueError('Invalid audio role or vocals')
        row.update(role=role,vocals=vocals,moods=[x for x in option('--moods',','.join(row.get('moods',[]))).split(',') if x])
        file.write_text(json.dumps(catalog,indent=2));return {'updated':row['id'],'role':role,'moods':row['moods'],'vocals':vocals}
    if cmd=='music-pick':
        catalog=json.loads(Path(args[1]).read_text());maps={}
        for p in Path(args[2]).glob('*.json'):
            data=json.loads(p.read_text())
            if 'source' in data and 'energy' in data:maps[str(Path(data['source']).resolve())]=data
        ranked=[];missing=[]
        for row in catalog['items']:
            if row.get('role')!='music' or row['scope'] not in ('shared',option('--client')):continue
            source=(PUBLIC/row['src']).resolve();analysis=maps.get(str(source))
            if analysis is None:missing.append(row['src']);continue
            if analysis.get('sha256')!=hashlib.sha256(source.read_bytes()).hexdigest():missing.append(row['src']);continue
            plan=plan_music(analysis,option('--style','cinematic-depth'),float(option('--duration','60')),float(option('--reveal','0')),row.get('moods'),row.get('vocals','unknown'))
            if plan['candidates']:ranked.append({'id':row['id'],'src':row['src'],**plan})
        ranked.sort(key=lambda p:-p['candidates'][0]['score'])
        return {'ranked':ranked[:5],'needsAnalysis':missing,'reviewRequired':True}
    if cmd=='music-plan':
        analysis=json.loads(Path(args[1]).read_text());result=plan_music(analysis,option('--style','cinematic-depth'),float(option('--duration','60')),float(option('--reveal','0')),option('--moods','').split(','),option('--vocals','unknown'))
        return result
    raise ValueError('Unknown media library command')
