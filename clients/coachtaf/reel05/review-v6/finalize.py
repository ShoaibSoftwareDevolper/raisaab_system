"""Publish only the verified final MP4; preserve the clean/voice bytes and three-file delivery."""
import sys,json,hashlib,shutil,os,re
from pathlib import Path
sys.path.insert(0,'tools');import videoctl as v
r=Path('clients/coachtaf/reel05');review=r/'review-v6';root=Path('public/assets/clients/coachtaf/deliverables/reel05')
result=json.loads((review/'render-result.json').read_text());notes=json.loads((review/'revision-notes.json').read_text());assert result['pass'] and result['audioBitIdentical'];assert (review/'final-review-verified.txt').exists()
expected={'Coach-TAF-Reel05-final.mp4','Coach-TAF-Reel05-clean.mp4','Coach-TAF-Reel05-voice-clean.wav'};assert {p.name for p in root.iterdir()}==expected
for rec in notes['cleanAndVoicePreserved']:
 p=root/rec['name'];assert p.stat().st_size==rec['bytes']
 with p.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==rec['sha256']
source=Path(result['file']);pending=review/'replacement.mp4';shutil.copyfile(source,pending)
with source.open('rb') as f:final_hash=hashlib.file_digest(f,'sha256').hexdigest()
with pending.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==final_hash
os.replace(pending,root/'Coach-TAF-Reel05-final.mp4')
files=[]
for p in sorted(root.iterdir()):
 with p.open('rb') as f:sha=hashlib.file_digest(f,'sha256').hexdigest()
 files.append({'name':p.name,'bytes':p.stat().st_size,'sha256':sha,**v.ffprobe(str(p))})
for rec in notes['cleanAndVoicePreserved']:assert next(x for x in files if x['name']==rec['name'])['sha256']==rec['sha256']
p=r/'delivery.json';d=json.loads(p.read_text());d.update(revision='latest-v6',status='ready-for-review',projectId=result['id'],previewUrl=result['url'],qaPass=True,lufs=result['lufs'],truePeakDb=result['tp'],files=files,userApproved=False,baselineApproval='User approved v5 except for the requested small corner-logo removal; v6 implements only that change.',onlyChange='Hide small upper-right logo; retain large ending logo.');p.write_text(json.dumps(d,indent=2)+'\n')
qa={**result,'actualFinalFramesInspected':[12,31.7,80.4],'review':(review/'final-review-verified.txt').read_text(),'cleanAndVoiceUnchanged':notes['cleanAndVoicePreserved'],'cleanAudio':False,'userApproved':False,'baselineApprovedExceptCornerLogo':True,'checks':{'typecheck':'passed','styleCheck':'passed','exactSpecDifference':'cornerLogo.show=false','audioStreamHash':'identical to v5'}}
(r/'qa-report.json').write_text(json.dumps(qa,indent=2)+'\n');(review/'qa-report.json').write_text(json.dumps(qa,indent=2)+'\n');(review/'delivery.json').write_text(json.dumps(d,indent=2)+'\n')
notes.update(status='complete-ready-for-review',project=result['id'],url=result['url'],qaPass=True,finalHash=final_hash,deliveryFiles=3);(review/'revision-notes.json').write_text(json.dumps(notes,indent=2)+'\n')
p=r/'README.md';p.write_text('# Reel 05 — logo-only revision ready\n\n[Preview/download]('+result['url']+').\n\nUser approved v5 otherwise and requested removal of only the small upper-right corner logo. This revision sets `cornerLogo.show=false`; the large ending logo remains. Framing, text, diagrams, cuts, grade and sound are unchanged. The final AAC stream is bit-identical to v5.\n\nDelivery remains exactly three media files in `public/assets/clients/coachtaf/deliverables/reel05/`: final edited MP4, clean muted MP4, clean voice WAV. Only the final MP4 was replaced. Clean/voice SHA-256 hashes match v5. Metadata stays here in `delivery.json` and `qa-report.json`.\n\nFinal picture: 82.2 s / 2466 frames, 1080×1920/30 fps. Technical QA passed: '+str(result['lufs'])+' LUFS / '+str(result['tp'])+' dBTP. Actual export frames at 12, 31.7 and 80.4 seconds confirm corner absence and retained outro logo. Local preview and byte-range streaming verified. No full realtime viewing or subjective audio audition claimed. V5 was approved except for this requested change; no separate v6 user approval is assumed.\n\nEvidence and resumable render recipe: `review-v6/`. Baseline source/metadata snapshots: `review-v6/baseline-v5/`. Do not blindly rerun historical revision scripts.\n')
p=Path('clients/coachtaf/CONTEXT.md');s=p.read_text();a=s.index('## Active request — Reel 05 logo-only revision (v6)');b=s.index('## Active request — Reel 05 latest revision',a)
s=s[:a]+'''## Current delivery — Reel 05 logo-only revision (v6)

User explicitly approved v5 otherwise as perfect and requested removal of ONLY the small upper-right corner logo. Completed: `cornerLogo.show=false`; large ending logo retained. All other reel values match the v5 snapshot. Soundtrack is a bit-identical copy of v5 AAC. Final QA passed; 2466 frames, '''+str(result['lufs'])+' LUFS / '+str(result['tp'])+' dBTP. Preview: '+result['url']+'''. Actual frames at 12, 31.7 and 80.4 s inspected. HTTP preview/range streaming verified. No full realtime viewing/listening claim.

Only final edited MP4 was replaced. Delivery contains exactly three media files; clean muted video and clean voice hashes remain identical to v5. QA/hash manifests live in `reel05/`, outside delivery. Evidence: `reel05/review-v6/`; baseline in `baseline-v5/`. Requested change is complete and ready for review; no separate v6 user approval is assumed. Do not redesign the approved edit.

'''+s[b:];p.write_text(s)
p=Path('clients/coachtaf/README.md');s=p.read_text();s=re.sub(r'Reel 5 latest, The Coach, ready for review: http://127\.0\.0\.1:3400/\?video=[a-f0-9-]+[^\n]*','Reel 5 latest, The Coach, corner-logo removal complete: '+result['url']+' — [edit notes](reel05/README.md). Exactly three media files in `assets/deliverables/reel05/`; QA/hash manifest in `reel05/`.',s);p.write_text(s)
p=Path('clients/coachtaf/research/09-assets.md');s=p.read_text().replace('Render is queued behind the active SA Embroidery media work.','Logo-only render is complete. Actual final frames confirm no corner mark and retained ending logo; exact v5 AAC stream reused. Clean/voice hashes unchanged and only final delivery MP4 replaced. See `../reel05/review-v6/` for evidence.');p.write_text(s)
assert {p.name for p in root.iterdir()}==expected
print(json.dumps({'project':result['id'],'url':result['url'],'deliveryFiles':len(files),'changedOnly':'final MP4','cleanAndVoiceUnchanged':True,'qaPass':True}))
