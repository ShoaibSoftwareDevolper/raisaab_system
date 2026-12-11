# Reel 02 (coach_new1): edit decision list from the ElevenLabs word transcript.
# One take; drop the duplicated ending line (keep the slower final read), tighten pauses
# longer than MAXGAP down to KEEP seconds of silence. Output: reel02/edl.json + edit.mp4 + voice-edit.wav
import json, subprocess
R = 'clients/coachtaf/reel02/'
SRC = 'public/assets/clients/coachtaf/videos/coach_new1.MP4'
d = json.load(open(R + 'transcript.json'))
W = [w for w in d['words'] if w['type'] == 'word']
TAKES = [(1.2, 65.8), (70.6, 76.3)]          # raw seconds kept, in story order
MAXGAP, KEEP, PAD_IN, PAD_OUT = .55, .5, .14, .24
segs = []
for a, b in TAKES:
    ws = [w for w in W if a <= w['start'] < b]
    run = [ws[0]]
    def close(run):
        i, j = W.index(run[0]), W.index(run[-1])
        prev_end = W[i-1]['end'] if i else 0
        nxt = W[j+1]['start'] if j + 1 < len(W) else run[-1]['end'] + 2
        s = max(run[0]['start'] - PAD_IN, prev_end + .04, a)
        e = min(run[-1]['end'] + PAD_OUT, nxt - .04, b)
        segs.append({'in': round(s, 3), 'out': round(e, 3), 'words': run})
    for w in ws[1:]:
        if w['start'] - run[-1]['end'] > MAXGAP: close(run); run = [w]
        else: run.append(w)
    close(run)
# keep KEEP seconds of silence across each join inside a take (split the gap between both sides)
for x, y in zip(segs, segs[1:]):
    gx, gy = x['out'] - x['words'][-1]['end'], y['words'][0]['start'] - y['in']
    if gx + gy > KEEP:
        x['out'] = round(x['words'][-1]['end'] + KEEP * .55, 3); y['in'] = round(y['words'][0]['start'] - KEEP * .45, 3)
FPS = 30
T = lambda s: round(s * FPS)
t = 0; words = []; out = []
for s in segs:
    f0, f1 = T(s['in']), T(s['out'])
    at = t / FPS
    out.append({'in': f0 / FPS, 'out': f1 / FPS, 'at': at, 'fromFrame': f0, 'frames': f1 - f0})
    for w in s['words']:
        words.append({'text': w['text'], 'start': round(at + w['start'] - f0 / FPS, 3), 'end': round(at + w['end'] - f0 / FPS, 3)})
    t += f1 - f0
dur = t / FPS
json.dump({'duration': dur, 'segments': out, 'words': words}, open(R + 'edl.json', 'w'), indent=1)
print('segments', len(out), 'duration %.2f' % dur)
# frame-exact render: trim each piece, concat; scale to 1080x1920
vf, af, cat = [], [], ''
for i, s in enumerate(out):
    a, b = s['fromFrame'], s['fromFrame'] + s['frames']
    vf.append(f'[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos[v{i}]')
    af.append(f'[0:a]atrim=start={a/FPS}:end={b/FPS},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={(b-a)/FPS-0.012}:d=0.012[a{i}]')
    cat += f'[v{i}][a{i}]'
fc = ';'.join(vf + af) + f';{cat}concat=n={len(out)}:v=1:a=1[v][a]'
open(R + 'filter.txt', 'w').write(fc)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex_script', R + 'filter.txt', '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'pcm_s16le',
                R + 'edit.mov'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R + 'edit.mov', '-vn', '-c:a', 'pcm_s16le', R + 'voice-edit.wav'], check=True)
print('written', R + 'edit.mov', R + 'voice-edit.wav')
