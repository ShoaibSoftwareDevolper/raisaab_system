# Builds the edit decision list for the Coach TAF talking-head edit from the word transcript.
# Keeps the best take of every line, drops retakes and on-set direction, and tightens long
# pauses inside a take. Output: clients/coachtaf/edit/edl.json (segments + words on the output clock).
import json,re
d=json.load(open('clients/coachtaf/edit/transcript.json'))
W=[w for w in d['words'] if w['type']=='word']
# Raw-time ranges of the takes we keep, in story order.
TAKES=[(4.3,9.7),(17.8,27.7),(33.1,38.0),(48.7,57.9),(64.6,67.3),(70.7,75.3),(79.5,84.3),(125.7,132.5),(171.5,179.6)]
PAD_IN,PAD_OUT,MAXGAP,KEEPGAP=.1,.2,.6,.3
# Extra breathing room after a take (seconds), e.g. the beat after "Nothing."
HOLD={}
segs=[]
for a,b in TAKES:
    ws=[w for w in W if a<=w['start']<b]
    run=[ws[0]]
    def close(run):
        i=W.index(run[0]);j=W.index(run[-1])
        prev_end=W[i-1]['end'] if i>0 else 0;next_start=W[j+1]['start'] if j+1<len(W) else run[-1]['end']+1
        take=len([t for t in TAKES if t[0]<=a])-1;last=run[-1] is ws[-1]
        s=max(run[0]['start']-PAD_IN,prev_end+.04,a);e=min(run[-1]['end']+PAD_OUT+(HOLD.get(take,0) if last else 0),next_start-.04,b+1)
        segs.append({'in':round(s,3),'out':round(e,3),'take':len([t for t in TAKES if t[0]<=a])-1,'words':run})
    for w in ws[1:]:
        if w['start']-run[-1]['end']>MAXGAP: close(run);run=[w]
        else: run.append(w)
    close(run)
# Tighten pauses split inside a take: keep KEEPGAP of silence across the join.
for x,y in zip(segs,segs[1:]):
    if x['take']==y['take']:
        gap_out=x['out']-x['words'][-1]['end'];gap_in=y['words'][0]['start']-y['in']
        if gap_out+gap_in>KEEPGAP:
            x['out']=round(x['words'][-1]['end']+KEEPGAP*.55,3);y['in']=round(y['words'][0]['start']-KEEPGAP*.45,3)
# Frame-exact output clock: every segment starts and ends on a whole frame.
fr=0;out=[];words=[]
for s in segs:
    fi=round(s['in']*30);fo=round(s['out']*30)
    s['in']=fi/30;s['out']=fo/30;s['at']=fr/30
    for w in s['words']:
        words.append({'text':w['text'],'start':round(s['at']+w['start']-s['in'],3),'end':round(s['at']+w['end']-s['in'],3)})
    fr+=fo-fi;out.append({'in':s['in'],'out':s['out'],'at':s['at'],'take':s['take'],'frames':fo-fi,'fromFrame':fi})
t=fr/30
json.dump({'duration':round(t,3),'segments':out,'words':words},open('clients/coachtaf/edit/edl.json','w'),indent=1)
print('segments',len(out),'duration',round(t,2))
for s in out: print(s)
print(' '.join(w['text'] for w in words))
