"""One-time foreground-to-detached handoff at a verified chunk boundary."""
import os,sys,json,signal,time,subprocess,fcntl
from pathlib import Path
root=Path('/home/gtechsources/Desktop/ad');os.chdir(root);review=root/'clients/coachtaf/reel05/review-v6';oldpid=1015465

def alive():
 try:return b'review-v6/render.py' in Path(f'/proc/{oldpid}/cmdline').read_bytes()
 except FileNotFoundError:return False
while alive():
 try:s=json.loads((review.parent/'render-progress.json').read_text())
 except (FileNotFoundError,json.JSONDecodeError):time.sleep(1);continue
 if s['stage']!='picture' or s.get('fromFrame',0)>900:break
 time.sleep(2)
if alive():
 assert os.getpgid(oldpid)==oldpid,'Refuse to stop a shared process group'
 os.killpg(oldpid,signal.SIGTERM);time.sleep(2)
 try:os.killpg(oldpid,signal.SIGKILL)
 except ProcessLookupError:pass
with open(root/'tools/.videoctl-heavy.lock','a+') as lock:
 for _ in range(15):
  try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB);break
  except BlockingIOError:time.sleep(1)
 else:raise RuntimeError('Media job did not release its lock')
 fcntl.flock(lock,fcntl.LOCK_UN)
if (review/'render-result.json').exists():
 print(json.dumps({'alreadyComplete':True}),flush=True);sys.exit(0)
log=open(review/'render.log','ab',buffering=0)
p=subprocess.Popen(['nice','-n','10',str(root/'tools/.venv/bin/python'),str(review/'render.py')],cwd=root,stdin=subprocess.DEVNULL,stdout=log,stderr=subprocess.STDOUT,start_new_session=True,close_fds=True)
record={'pid':p.pid,'detached':True,'log':str(review/'render.log'),'startedEpoch':time.time(),'project':'f6d94c1f-efb0-431c-969e-cdadb8b48d55'}
(review/'render-process.json').write_text(json.dumps(record,indent=2)+'\n');print(json.dumps(record),flush=True)
