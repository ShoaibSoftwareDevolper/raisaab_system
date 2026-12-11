#!/usr/bin/env python3
"""videoctl: one command for the reel pipeline. Every subcommand prints ONE compact JSON line (low tokens).
Run with the project venv:  tools/videoctl <command> ...   (wrapper)   or   tools/.venv/bin/python tools/videoctl.py ...

  styles [ID]                              selectable editing styles
  style REEL ID [--use-defaults] [--write]   preview/apply a style, with backup
  style-check REEL                         validate direction and resolved sound cues
  library-index [--client NAME] [--out JSON] inspect reusable assets and local audio
  asset-find CATALOG "concept" --style ID   suggest context-matching graphics
  media-tag CATALOG ID --role music --moods warm,reflective --vocals none
  audio-map MUSIC OUT.json                 beats, energy, rises and phrase candidates
  music-plan MAP --style ID --duration S [--reveal S --moods warm --vocals none]
  music-pick CATALOG MAP_DIR --style ID --duration S [--client NAME --reveal S]
  doctor                                   tools, versions, disk
  transcribe IN OUT.json [--model small.en]  free local word timestamps (faster-whisper), ElevenLabs-compatible JSON
  fixwords TRANSCRIPT.json AUDIO            snap collapsed (zero-length) words to the real speech onset
  edl RAW TRANSCRIPT OUT_DIR [--takes a-b,c-d] [--video PATH] [--grade]
                                           word-based frame-exact cut → edl.json + edit video + voice-edit.wav, retake hints
  matte EDIT.mp4 OUT.webm                  person matte (RVM + mediapipe gate) as VP9-alpha WebM
  voice IN OUT.wav [--denoise]             speech mastering chain → -16 LUFS voice stem (ffmpeg only, free)
  beats MUSIC OUT.json                     tempo, beats, onsets, energy per second (librosa)
  reference VIDEO --out SHEET.jpg [--crop x:y:w:h] local timestamped reference contact sheet
  stills REEL_DIR t1,t2,... [--project ID] preview frames (seconds) → one contact-sheet JPG
  render REEL_DIR [--chunk 15] [--deliver PATH] [--keep-old] [--audio-only OLD_ID]
                                           prepare → chunked render → stitch → master −14 LUFS/−1.5 dBTP → QA → publish
  qa FILE [--w 1080 --h 1920 --fps 30]     technical QA report
  clean                                    remove stale Remotion temp dirs and scratch chunks
Claude is the only "brain": no other LLM/API is called by this tool. Everything here is free/local except what a plan's
own assets already used (e.g. existing ElevenLabs files).
"""
import json, os, re, shutil, subprocess, sys, tempfile, time, glob, math
from pathlib import Path
from contextlib import contextmanager
import fcntl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, 'tools')
VPY = os.path.join(TOOLS, '.venv', 'bin', 'python')
os.chdir(ROOT)

def out(obj, code=0):
    print(json.dumps(obj, separators=(',', ':'), ensure_ascii=False)); sys.exit(code)

CPU_THREADS = max(1, min(4, int(os.environ.get('VIDEOCTL_CPU_THREADS', '1'))))

def run(cmd, **kw):
    if cmd and os.path.basename(str(cmd[0])) == 'ffmpeg' and '-i' in cmd:
        # Limit filters and the output encoder. No changes to quality or resolution.
        cmd = [cmd[0], '-threads', str(CPU_THREADS), '-filter_threads', str(CPU_THREADS), '-filter_complex_threads', str(CPU_THREADS)] + cmd[1:-1] + ['-threads', str(CPU_THREADS), cmd[-1]]
    return subprocess.run(cmd, capture_output=True, text=True, **kw)

@contextmanager
def heavy_job(command):
    """Only one videoctl media job at a time; reject, rather than queue more work."""
    with open(os.path.join(TOOLS, '.videoctl-heavy.lock'), 'a+') as lock:
        try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError: raise RuntimeError('Another videoctl media job is running. Finish it before starting the next step.')
        try:
            lock.seek(0); lock.truncate(); lock.write(json.dumps({'pid':os.getpid(),'command':command})); lock.flush()
            yield
        finally: fcntl.flock(lock, fcntl.LOCK_UN)


def ffprobe(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames,color_space,color_transfer,color_primaries,color_range:format=duration', '-of', 'json', path])
    return json.loads(r.stdout or '{}')

def count_frames(path):
    r = run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', path])
    try: return int(r.stdout.strip().split(',')[0])
    except ValueError: return -1

def loudness(path):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    s = r.stderr[r.stderr.rfind('Summary:'):]
    g = lambda k: (re.search(k + r':\s+(-?[\d.]+|-inf)', s) or [None, 'nan'])[1]
    return {'lufs': float(g('I')), 'tp': float(g('Peak')), 'lra': float(g('LRA'))}

def master_audio(src, dst, I=-14, TP=-1.5, LRA=11, video_copy=True):
    """Two-pass loudnorm on the final mix (picture copied)."""
    r = run(['ffmpeg', '-hide_banner', '-i', src, '-af', f'loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json', '-f', 'null', '-'])
    m = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
    af = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src] + (['-c:v', 'copy'] if video_copy else ['-vn']) + \
          ['-af', af, '-ar', '48000'] + (['-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart'] if video_copy else []) + [dst]
    r = run(cmd)
    if r.returncode: raise RuntimeError(r.stderr[-400:])

def node_render(entry, pid, a, b, dst, mode):
    for attempt in (1, 2):   # one retry for transient browser/asset failures
        r = run(['npx', 'tsx', 'tools/render_range.ts', entry, pid, str(a), str(b), dst, mode])
        if not r.returncode and ('done' in r.stdout + r.stderr or mode == 'probe'): break
    if r.returncode or 'done' not in r.stdout + r.stderr and mode != 'probe':
        raise RuntimeError((r.stderr or r.stdout)[-600:])
    return r.stdout

# ---------------------------------------------------------------- commands
def doctor(_):
    ver = lambda c: (run(c).stdout or '').splitlines()[0][:60] if shutil.which(c[0]) else None
    du = shutil.disk_usage(ROOT)
    out({'ffmpeg': ver(['ffmpeg', '-version']), 'node': ver(['node', '-v']), 'venv': os.path.exists(VPY),
         'models': sorted(os.listdir(os.path.join(TOOLS, 'models'))), 'free_gb': round(du.free / 1e9, 1),
         'remotion_tmp': len(glob.glob('/tmp/remotion-*')), 'lemo_opuscar': os.path.exists('/home/gtechsources/Desktop/lemo-opuscar')})

def fix_collapsed(words, audio):
    """Local ASR sometimes collapses a word to ~0 length and puts it late (e.g. "Sometimes" glued to "it's").
    Snap such words to the real speech onset found in the audio between the previous word's end and the word."""
    import librosa, numpy as np
    tmp = None
    if not audio.lower().endswith('.wav'):
        tmp = tempfile.mktemp(suffix='.wav', dir=os.path.join(ROOT, 'tools')); run(['ffmpeg', '-v', 'error', '-y', '-i', audio, '-vn', '-ac', '1', '-ar', '16000', tmp]); audio = tmp
    y, sr = librosa.load(audio, sr=16000, mono=True); hop = 160
    if tmp: os.remove(tmp)
    rms = librosa.feature.rms(y=y, frame_length=400, hop_length=hop)[0]; db = 20 * np.log10(rms + 1e-9)
    floor = np.percentile(db, 10); fixed = []
    for i, w in enumerate(words):
        if w['end'] - w['start'] >= .08: continue
        lo = words[i - 1]['end'] + .03 if i else 0; fr = lambda x: int(x * sr / hop)
        thr = floor + 18; j = fr(w['start'])
        k = next((x for x in range(j, min(len(db), j + fr(.15))) if db[x] > thr), None)   # speech at/just after the word
        if k is None: continue
        gap = 0; on = k                                     # walk back through this utterance (allow ≤60 ms dips)
        while on - 1 > fr(lo):
            if db[on - 1] > thr: on -= 1; gap = 0
            elif gap < 6: on -= 1; gap += 1
            else: break
        on += gap; a0 = 0
        st = round((a0 + on) * hop / sr - .03, 3)
        nxt = words[i + 1]['start'] if i + 1 < len(words) else w['start'] + .4
        if nxt - st < .1: continue
        w['start'] = st; w['end'] = round(max(w['end'], min(nxt - .02, st + .55)), 3)
        if i + 1 < len(words) and words[i + 1]['start'] < w['end']: words[i + 1]['start'] = w['end']
        fixed.append((w['text'], st))
    return fixed

def fixwords(a):
    tr, audio = a[0], a[1]; d = json.load(open(tr)); W = [w for w in d['words'] if w.get('type', 'word') == 'word']
    fx = fix_collapsed(W, audio); json.dump(d, open(tr, 'w'), indent=1); out({'out': tr, 'fixed': fx})

def transcribe(a):
    src, dst = a[0], a[1]; model = a[a.index('--model') + 1] if '--model' in a else 'small.en'
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device='cpu', compute_type='int8', cpu_threads=CPU_THREADS)
    segs, info = m.transcribe(src, word_timestamps=True, vad_filter=True, beam_size=5)
    words = [];text = []
    for s in segs:
        text.append(s.text.strip())
        for w in s.words or []: words.append({'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(max(w.end, w.start + .05), 3), 'type': 'word', 'p': round(w.probability, 2)})
    fx = fix_collapsed(words, src)
    json.dump({'text': ' '.join(text), 'language': info.language, 'model': model, 'words': words}, open(dst, 'w'), indent=1)
    low = [w['text'] for w in words if w['p'] < .5]
    out({'out': dst, 'words': len(words), 'dur': round(words[-1]['end'], 2) if words else 0, 'low_conf': low[:20], 'fixed': fx})

def matte(a):
    src, dst = a[0], a[1]; tmp = tempfile.mkdtemp(prefix='matte-', dir=os.path.join(ROOT, 'tools'))
    try:
        opts=[]
        for key in ('--width','--ranges'):
            if key in a: opts += [key,a[a.index(key)+1]]
        r = run([VPY, '-I', os.path.join(TOOLS, 'matte.py'), src, os.path.join(tmp, 'm'), 'all'] + opts)
        if r.returncode: raise RuntimeError(r.stderr[-400:])
        r = run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/m-rgb.mkv', '-i', f'{tmp}/m-a.mkv', '-filter_complex',
                 '[1:v]format=gray[m];[0:v][m]alphamerge,format=yuva420p[v]', '-map', '[v]', '-an', '-c:v', 'libvpx-vp9', '-crf', '18',
                 '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1', dst])
        if r.returncode: raise RuntimeError(r.stderr[-400:])
    finally: shutil.rmtree(tmp, ignore_errors=True)
    frames,source_frames=count_frames(dst),count_frames(src)
    if frames<=0 or frames!=source_frames:raise RuntimeError(f'Matte frame count {frames} does not match source {source_frames}')
    out({'out': dst, 'frames': frames, 'src_frames': source_frames})

def voice(a):
    """IN OUT.wav [--denoise | --rnn] [--gate -50] : speech chain v2 (Dec 8): gate the pauses to silence (no lifted hiss),
    light adaptive denoise, warm/clear EQ with air, de-ess, gentle compression, two-pass loudnorm to -16 LUFS."""
    src, dst = a[0], a[1]; gate = float(a[a.index('--gate') + 1]) if '--gate' in a else -50
    thr = 10 ** (gate / 20)
    # --rnn (v3, Dec 9): RNNoise speech model first (tools/models/rnnoise-sh.rnnn, local), then only a light FFT pass
    rnn = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'rnnoise-sh.rnnn')
    pre = [f'arnndn=m={rnn}:mix=0.88', 'afftdn=nr=6:nf=-55:tn=1'] if '--rnn' in a else \
          ['afftdn=nr=10:nf=-55:tn=1' if '--denoise' not in a else 'afftdn=nr=18:nf=-45:tn=1']
    chain = ['highpass=f=75', *pre,
             f'agate=threshold={thr:.5f}:ratio=6:range=0.03:attack=4:release=220:knee=2',
             'equalizer=f=120:t=q:w=1:g=1.5', 'equalizer=f=300:t=q:w=1.2:g=-2.5', 'equalizer=f=3500:t=q:w=1.4:g=2',
             'highshelf=f=10000:g=2', 'deesser=i=0.4',
             'acompressor=threshold=-22dB:ratio=3:attack=10:release=150:makeup=2', 'alimiter=limit=0.95:level=0']
    tmp = dst + '.pre.wav'
    r = run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '48000', '-af', ','.join(chain), tmp])
    if r.returncode: out({'error': r.stderr[-300:]}, 1)
    master_audio(tmp, dst, I=-16, TP=-1.5, LRA=7, video_copy=False); os.remove(tmp)
    # pause level: quietest 300 ms windows (should be near silence)
    q = run(['ffmpeg', '-hide_banner', '-i', dst, '-af', 'astats=metadata=1:reset=14,ametadata=print:key=lavfi.astats.Overall.RMS_level', '-f', 'null', '-']).stderr
    lv = sorted(float(x) for x in re.findall(r'RMS_level=(-?[\d.]+)', q) if x != '-inf')
    out({'out': dst, **loudness(dst), 'pause_db': round(lv[len(lv) // 20], 1) if lv else None})

def beats(a):
    import librosa, numpy as np
    y, sr = librosa.load(a[0], sr=22050, mono=True)
    tempo, bf = librosa.beat.beat_track(y=y, sr=sr)
    on = librosa.onset.onset_detect(y=y, sr=sr, units='time', backtrack=False)
    rms = librosa.feature.rms(y=y)[0]; hop = 512 / sr
    per_s = [round(float(np.mean(rms[int(i / hop):int((i + 1) / hop)])) if len(rms[int(i / hop):int((i + 1) / hop)]) else 0.0, 4) for i in range(int(len(y) / sr))]
    peak = max(per_s) or 1
    d = {'tempo': round(float(np.atleast_1d(tempo)[0]), 1), 'beats': [round(float(t), 3) for t in librosa.frames_to_time(bf, sr=sr)],
         'onsets': [round(float(t), 3) for t in on], 'energy': [round(v / peak, 3) for v in per_s]}
    json.dump(d, open(a[1], 'w'))
    # strongest musical moments (for placing a reveal on a swell)
    top = sorted(range(len(per_s)), key=lambda i: -(per_s[i] - (per_s[i - 1] if i else 0)))[:6]
    out({'out': a[1], 'tempo': d['tempo'], 'beats': len(d['beats']), 'dur': round(len(y) / sr, 1), 'biggest_rises_s': sorted(top)})

def render_edl_segments(raw, segments, video, voice_path, width, height, grade='', fps=30):
    """Bounded memory: decode/grade one cut at a time, then losslessly join picture.
    PCM intermediates avoid an AAC encoder-delay gap at every edit boundary.
    Final files replace their destinations only after frame-count validation.
    """
    if not segments: raise ValueError('No speech segments selected')
    from color_pipeline import colour_filter
    source_stream = next(s for s in ffprobe(raw)['streams'] if s['codec_type'] == 'video')
    grade = colour_filter(source_stream, grade)
    progress = Path(voice_path).parent / 'edit-progress.json'
    for dst in (video, voice_path): Path(dst).parent.mkdir(parents=True, exist_ok=True)
    def checked(cmd):
        result = run(cmd)
        if result.returncode: raise RuntimeError(result.stderr[-500:])
    with tempfile.TemporaryDirectory(prefix='edl-', dir=TOOLS) as work:
        chunks = []
        for i, seg in enumerate(segments):
            duration = seg['frames'] / fps
            progress.write_text(json.dumps({'stage':'cut','completed':i,'total':len(segments),'threads':CPU_THREADS}))
            chunk = f'{work}/cut-{i:04d}.mov'
            vf = f'fps={fps},trim=end_frame={seg["frames"]},setpts=PTS-STARTPTS,scale={width}:{height}:flags=lanczos{grade}'
            af = f'apad,atrim=duration={duration},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0,duration-.012)}:d=0.012'
            checked(['ffmpeg','-v','error','-y','-ss',str(seg['in']),'-i',raw,'-t',str(duration),
                '-map','0:v:0','-map','0:a:0','-vf',vf,'-af',af,'-c:v','libx264','-crf','16',
                '-preset','medium','-pix_fmt','yuv420p','-r',str(fps),'-c:a','pcm_s16le','-ar','48000',chunk])
            if count_frames(chunk) != seg['frames']: raise RuntimeError(f'Cut {i}: unexpected frame count')
            chunks.append(chunk)
        progress.write_text(json.dumps({'stage':'join','completed':len(segments),'total':len(segments)}))
        listing = f'{work}/cuts.txt'
        Path(listing).write_text(''.join(f"file '{p}'\n" for p in chunks))
        joined = f'{work}/joined.mov'
        checked(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',listing,'-c','copy',joined])
        final = f'{work}/edit.mp4'
        checked(['ffmpeg','-v','error','-y','-i',joined,'-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',final])
        expected = sum(s['frames'] for s in segments)
        if count_frames(final) != expected: raise RuntimeError('Joined cut has unexpected frame count')
        stem = f'{work}/voice.wav'
        checked(['ffmpeg','-v','error','-y','-i',joined,'-vn','-ac','1','-ar','48000',stem])
        os.replace(final, video); os.replace(stem, voice_path)
        progress.write_text(json.dumps({'stage':'done','completed':len(segments),'total':len(segments),'frames':expected}))


def edl(a):
    """RAW TRANSCRIPT OUT_DIR [--takes 1.2-65.8,70.6-76.3] [--maxgap .55] [--keep .5] [--video PATH] [--size 1080x1920] [--grade] [--tail S] [--tighten 0.3]
    Word-based cut: keep the given takes (raw seconds, story order), tighten pauses > maxgap to `keep` s, frame-exact.
    Writes edl.json (words on the edit clock), the edit video and voice-edit.wav. Also lists likely retakes."""
    raw, tr, od = a[0], a[1], a[2].rstrip('/'); os.makedirs(od, exist_ok=True)
    g = lambda k, d: a[a.index(k) + 1] if k in a else d
    W = [w for w in json.load(open(tr))['words'] if w.get('type', 'word') == 'word']
    takes = [tuple(map(float, x.split('-'))) for x in g('--takes', f"0-{W[-1]['end'] + 1}").split(',')]
    MAXGAP, KEEP, PAD_IN, PAD_OUT, FPS = float(g('--maxgap', .55)), float(g('--keep', .5)), .14, .24, 30
    vid = g('--video', os.path.join(od, 'edit.mp4')); w_, h_ = g('--size', '1080x1920').split('x')
    # --grade: light look approved by the user (Dec 8): gentle sharpen, soft S-curve, vibrance, slightly less warm; no vignette
    GRADE = (",unsharp=5:5:0.75:5:5:0,curves=all='0/0 0.25/0.23 0.5/0.5 0.75/0.78 1/1',vibrance=intensity=0.18,colorbalance=rh=-0.03:bh=0.02"
             if '--grade' in a else '')
    if '--grade' in a and g('--grade', '') == 'natural':   # Dec 9: no glow; pulls highlights down, a touch more contrast and detail (phone footage is already bright/soft)
        GRADE = ",unsharp=5:5:0.6:5:5:0,curves=all='0/0 0.18/0.14 0.5/0.45 0.8/0.74 1/0.93',eq=saturation=1.04:gamma=0.97,colorbalance=rh=-0.02:bh=0.02"
    if '--grade' in a and g('--grade', '') == 'editorial':
        from color_pipeline import EDITORIAL_GRADE
        GRADE = ',' + EDITORIAL_GRADE
    segs = []
    for ta, tb in takes:
        ws = [w for w in W if ta <= w['start'] < tb]
        if not ws: continue
        run_ = [ws[0]]
        def close(r):
            i, j = W.index(r[0]), W.index(r[-1]); prev_end = W[i - 1]['end'] if i else 0
            nxt = W[j + 1]['start'] if j + 1 < len(W) else r[-1]['end'] + 2
            segs.append({'in': max(r[0]['start'] - PAD_IN, prev_end + .04, ta), 'out': min(r[-1]['end'] + PAD_OUT, nxt - .04, tb), 'words': r})
        for w in ws[1:]:
            if w['start'] - run_[-1]['end'] > MAXGAP: close(run_); run_ = [w]
            else: run_.append(w)
        close(run_)
    for x, y in zip(segs, segs[1:]):
        if (x['out'] - x['words'][-1]['end']) + (y['words'][0]['start'] - y['in']) > KEEP:
            x['out'] = x['words'][-1]['end'] + KEEP * .55; y['in'] = y['words'][0]['start'] - KEEP * .45
    if '--tail' in a and segs:   # let the last shot run on after the final word (for a moving fade-out instead of a freeze)
        rd = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).stdout.strip() or 0)
        segs[-1]['out'] = max(segs[-1]['out'], min(segs[-1]['words'][-1]['end'] + float(g('--tail', 1)), takes[-1][1], rd - .05))
    if '--tighten' in a:   # split segments at real pauses found in the audio (ASR word timings stretch across pauses)
        import numpy as np, tempfile
        tw = tempfile.mktemp(suffix='.wav'); run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', tw])
        y = np.fromfile(tw, dtype=np.float32); os.remove(tw); sr = 16000; hop = sr // 100
        db = 20 * np.log10(np.array([np.sqrt(np.mean(y[i:i + hop * 3] ** 2)) for i in range(0, len(y) - hop * 3, hop)]) + 1e-9)
        thr = np.percentile(db, 10) + 9; MINP, KEEPP = float(g('--tighten', .3)), .11
        out_segs = []
        for sg in segs:
            a0, b0 = int(sg['in'] * 100), int(sg['out'] * 100); sil = list(db[a0:b0] < thr) + [False]; cuts = []; st = None
            for k, v in enumerate(sil):
                if v and st is None: st = k
                if not v and st is not None:
                    if (k - st) / 100 >= MINP and st > 5 and k < len(sil) - 6: cuts.append(((a0 + st) / 100, (a0 + k) / 100))
                    st = None
            cur = dict(sg)
            for c0, c1 in cuts:
                left = [w for w in cur['words'] if w['start'] < c0]; right = [w for w in cur['words'] if w['start'] >= c0]
                if not left or not right: continue
                out_segs.append({'in': cur['in'], 'out': c0 + KEEPP, 'words': [dict(w, end=min(w['end'], c0 + .05)) for w in left]})
                cur = {'in': c1 - KEEPP, 'out': cur['out'], 'words': right}
            out_segs.append(cur)
        segs = out_segs
    t = 0; words = []; outs = []
    for s in segs:
        f0, f1 = round(s['in'] * FPS), round(s['out'] * FPS); at = t / FPS
        outs.append({'in': f0 / FPS, 'out': f1 / FPS, 'at': at, 'fromFrame': f0, 'frames': f1 - f0})
        words += [{'text': w['text'], 'start': round(at + w['start'] - f0 / FPS, 3), 'end': round(at + w['end'] - f0 / FPS, 3)} for w in s['words']]
        t += f1 - f0
    json.dump({'duration': t / FPS, 'segments': outs, 'words': words}, open(os.path.join(od, 'edl.json'), 'w'), indent=1)
    render_edl_segments(raw, outs, vid, os.path.join(od, 'voice-edit.wav'), w_, h_, GRADE, FPS)
    # retake hints: 4-word phrases spoken more than once in the raw recording
    cl = [re.sub(r'[^a-z0-9]', '', w['text'].lower()) for w in W]; seen = {}
    for i in range(len(cl) - 3):
        k = ' '.join(cl[i:i + 4]); seen.setdefault(k, []).append(round(W[i]['start'], 1))
    rt = [{'phrase': k, 'at': v} for k, v in seen.items() if len(v) > 1 and min(b - a_ for a_, b in zip(v, v[1:])) > 3][:8]
    out({'edl': os.path.join(od, 'edl.json'), 'video': vid, 'segments': len(outs), 'dur': round(t / FPS, 2),
         'raw_dur': round(W[-1]['end'], 1), 'retakes': rt})

def prepare(reel):
    r = run(['npx', 'tsx', 'scripts/video.ts', os.path.join(reel, 'project.json'), '--prepare'])
    m = re.findall(r'\{"id":"([0-9a-f-]{36})"', r.stdout)
    if not m: raise RuntimeError((r.stderr or r.stdout)[-500:])
    return m[-1]

def reference(a):
    """Local visual reference inspection, with optional crop for before/after promos."""
    from PIL import Image, ImageDraw
    src = os.path.abspath(a[0])
    if not os.path.isfile(src): raise ValueError('Reference video does not exist')
    if '--out' not in a: raise ValueError('Use reference VIDEO --out SHEET.jpg [--crop x:y:w:h]')
    dst = os.path.abspath(a[a.index('--out') + 1])
    if dst == src: raise ValueError('Output must not overwrite the source video')
    if not dst.lower().endswith(('.jpg', '.png')): raise ValueError('Reference sheet must be JPG or PNG')
    info = ffprobe(src)
    stream = next(s for s in info['streams'] if s['codec_type'] == 'video')
    duration = float(info['format']['duration'])
    if duration <= 0: raise ValueError('Reference video has no duration')
    crop = ''
    if '--crop' in a:
        x, y, w, h = map(int, a[a.index('--crop') + 1].split(':'))
        if min(x,y) < 0 or min(w,h) <= 0 or x+w > stream['width'] or y+h > stream['height']:
            raise ValueError('Crop must be inside the reference frame: x:y:w:h')
        crop = f'crop={w}:{h}:{x}:{y},'
    times = [round(duration * (i + .5) / 8, 3) for i in range(8)]
    sheet = Image.new('RGB', (1200, 1120), '#121212')
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix='reference-') as tmp:
        for i, t in enumerate(times):
            frame = os.path.join(tmp, f'{i}.png')
            r = run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', src,
                     '-vf', crop + 'scale=300:530:force_original_aspect_ratio=decrease', '-frames:v', '1', frame])
            if r.returncode: raise RuntimeError(r.stderr[-400:])
            with Image.open(frame) as im:
                x, y = (i % 4)*300, (i // 4)*560
                sheet.paste(im, (x+(300-im.width)//2,y+(530-im.height)//2))
                draw.text((x+12,y+537), f'{t:.3f}s', fill='white')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    sheet.save(dst)
    out({'source': src, 'sheet': dst, 'duration': duration, 'times': times,
         'width': stream['width'], 'height': stream['height'], 'crop': crop or None})

def stills(a):
    reel, times = a[0], [float(x) for x in a[1].split(',')]
    pid = a[a.index('--project') + 1] if '--project' in a else prepare(reel)
    entry = os.path.join(reel, 'Root.tsx'); d = tempfile.mkdtemp(prefix='stills-', dir=os.path.join(ROOT, 'tools'))
    info = json.loads(node_render(entry, pid, 0, 0, '-', 'probe').strip().splitlines()[-1])
    frames = [round(t * info['fps']) for t in times]
    if not frames or any(f < 0 or f >= info['frames'] for f in frames):
        shutil.rmtree(d, ignore_errors=True)
        raise ValueError('Preview times must be inside the composition duration')
    node_render(entry, pid, ','.join(map(str, frames)), 0, d, 'stills')
    pngs = sorted(glob.glob(d + '/*.png')); sheet = os.path.join(reel, 'preview.jpg'); cols = min(7, len(pngs))
    r = run(['ffmpeg', '-v', 'error', '-y'] + sum([['-i', p] for p in pngs], []) + ['-filter_complex',
         ''.join(f'[{i}]scale=300:-1[s{i}];' for i in range(len(pngs))) + ''.join(f'[s{i}]' for i in range(len(pngs))) +
         f'xstack=inputs={len(pngs)}:layout=' + '|'.join(f'{(i % cols) * 300}_{(i // cols) * 534}' for i in range(len(pngs))) +
         ':fill=black' if len(pngs) > 1 else 'scale=300:-1', sheet])
    shutil.rmtree(d, ignore_errors=True)
    if r.returncode: raise RuntimeError(r.stderr[-400:])
    if not os.path.isfile(sheet): raise RuntimeError('Preview sheet was not created')
    out({'sheet': sheet, 'frames': len(pngs), 'project': pid})

def qa_report(path, W=1080, H=1920, FPS=30):
    issues = []; p = ffprobe(path); v = next((s for s in p.get('streams', []) if s['codec_type'] == 'video'), {})
    a = next((s for s in p.get('streams', []) if s['codec_type'] == 'audio'), None)
    fr = eval(v.get('r_frame_rate', '0/1')) if v else 0
    if (v.get('width'), v.get('height')) != (W, H): issues.append({'type': 'dimensions', 'got': [v.get('width'), v.get('height')]})
    if abs(fr - FPS) > .01: issues.append({'type': 'fps', 'got': round(fr, 3)})
    if not a: issues.append({'type': 'no_audio'})
    dec = run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', '-']).stderr.strip()
    if dec: issues.append({'type': 'decode_errors', 'sample': dec[:200]})
    bl = run(['ffmpeg', '-hide_banner', '-i', path, '-vf', 'blackdetect=d=0.10:pix_th=0.05', '-an', '-f', 'null', '-']).stderr
    dur0 = float(p.get('format', {}).get('duration', 0))
    for m in re.finditer(r'black_start:([\d.]+) black_end:([\d.]+)', bl):
        tail = float(m[2]) >= dur0 - .15   # black that runs to the very end = an intended fade-out
        issues.append({'type': 'fade_out' if tail else 'black', 's': float(m[1]), 'e': float(m[2]), **({'severity': 'review'} if tail else {})})
    fz = run(['ffmpeg', '-hide_banner', '-i', path, '-vf', 'freezedetect=n=-50dB:d=1.5', '-an', '-f', 'null', '-']).stderr
    for m in re.finditer(r'freeze_start: ([\d.]+)', fz): issues.append({'type': 'freeze', 's': float(m[1]), 'severity': 'review'})
    L = loudness(path) if a else {}
    if L and abs(L['lufs'] + 14) > 1: issues.append({'type': 'loudness', 'lufs': L['lufs']})
    if L and L['tp'] > -1.0: issues.append({'type': 'true_peak', 'dbtp': L['tp']})
    dur = float(p.get('format', {}).get('duration', 0))
    hard = [i for i in issues if i.get('severity') != 'review']
    return {'file': path, 'dur': round(dur, 2), 'frames': count_frames(path), **L, 'issues': issues, 'pass': not hard}

def qa(a):
    g = lambda k, d: int(a[a.index(k) + 1]) if k in a else d
    out(qa_report(a[0], g('--w', 1080), g('--h', 1920), g('--fps', 30)))

def prune_old(name, keep_id):
    refs = ' '.join(open(f).read() for f in glob.glob('clients/*/README.md'))  # README = delivered finals; CONTEXT only logs history
    gone = []
    for pj in glob.glob('data/projects/*/project.json'):
        pid = os.path.basename(os.path.dirname(pj))
        try: p = json.load(open(pj))
        except Exception: continue
        if pid != keep_id and (p.get('options') or {}).get('name') == name and pid not in refs and p.get('status') not in ('rendering', 'queued'):
            shutil.rmtree(os.path.dirname(pj), ignore_errors=True); gone.append(pid[:8])
    return gone

def render(a):
    reel = a[0].rstrip('/'); chunk = float(a[a.index('--chunk') + 1]) if '--chunk' in a else 15.0
    deliver = a[a.index('--deliver') + 1] if '--deliver' in a else None
    if shutil.disk_usage(ROOT).free < 8e9: out({'error': 'less than 8 GB free disk; run: tools/videoctl clean'}, 1)
    # --audio-only OLD_ID: picture unchanged (only audio/music edits) → reuse OLD_ID's final video stream, render audio only
    old = a[a.index('--audio-only') + 1] if '--audio-only' in a else None
    if old and not os.path.exists(f'data/projects/{old}/final.mp4'): out({'error': f'no final.mp4 for {old}'}, 1)
    t0 = time.time(); entry = os.path.join(reel, 'Root.tsx'); pid = prepare(reel)
    info = json.loads(node_render(entry, pid, 0, 0, '-', 'probe').strip().splitlines()[-1]); N = info['frames']
    work = tempfile.mkdtemp(prefix='render-', dir=os.path.join(ROOT, 'tools'))
    progress_file = Path(reel) / 'render-progress.json'
    progress_file.parent.mkdir(parents=True, exist_ok=True)
    def progress(stage, start=0, end=0):
        progress_file.write_text(json.dumps({'project':pid,'stage':stage,'fromFrame':start,'toFrame':end,'totalFrames':N,'workers':1}))
    try:
        step = int(chunk * info['fps']); vids = []; auds = []
        for s in (range(0, N, step) if not old else []):
            e = min(N, s + step) - 1; f = f'{work}/v{s:06d}.mp4'
            progress('picture', s, e)
            for attempt in (1, 2):
                node_render(entry, pid, s, e, f, 'video')
                if count_frames(f) == e - s + 1: break
                if attempt == 2: raise RuntimeError(f'chunk {s}-{e}: {count_frames(f)} frames')
            vids.append(f)
        astep = step * 2
        for s in range(0, N, astep):
            e = min(N, s + astep) - 1; f = f'{work}/a{s:06d}.wav'
            progress('audio', s, e)
            node_render(entry, pid, s, e, f, 'audio'); auds.append(f)
        for lst, items in (('v.txt', vids), ('a.txt', auds)): Path(f'{work}/{lst}').write_text(''.join(f"file '{x}'\n" for x in items))
        run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{work}/a.txt', '-c', 'copy', f'{work}/audio.wav'])
        vin = ['-i', f'data/projects/{old}/final.mp4'] if old else ['-f', 'concat', '-safe', '0', '-i', f'{work}/v.txt']
        run(['ffmpeg', '-v', 'error', '-y'] + vin + ['-i', f'{work}/audio.wav', '-map', '0:v', '-map', '1:a',
             '-c:v', 'copy', '-c:a', 'pcm_s16le', f'{work}/mix.mov'])
        progress('master')
        final = f'data/projects/{pid}/final.mp4'; master_audio(f'{work}/mix.mov', final)
    finally: shutil.rmtree(work, ignore_errors=True)
    progress('qa')
    rep = qa_report(final, info['width'], info['height'], info['fps'])
    if rep['frames'] != N: rep['issues'].append({'type': 'frame_count', 'got': rep['frames'], 'want': N}); rep['pass'] = False
    pj = f'data/projects/{pid}/project.json'; p = json.loads(Path(pj).read_text())
    if not rep['pass']:
        progress('failed-qa')
        p.update(status='error', message='Render failed quality checks; previous delivery preserved.', error=json.dumps(rep['issues']))
        Path(pj).write_text(json.dumps(p, indent=2))
        out({'id': pid, 'qa_pass': False, 'issues': rep['issues'], 'delivered': None, 'pruned': []}, 1)
    p.update(status='done', progress=100, message='Your video is ready to watch and download.', output='final.mp4'); p.pop('error', None)
    Path(pj).write_text(json.dumps(p, indent=2))
    if deliver: os.makedirs(os.path.dirname(deliver), exist_ok=True); shutil.copyfile(final, deliver)
    progress('done',0,N-1)
    gone = [] if '--keep-old' in a else prune_old(p['options'].get('name'), pid)
    out({'id': pid, 'url': f'http://127.0.0.1:3400/?video={pid}', 'mins': round((time.time() - t0) / 60, 1), 'frames': N,
         'lufs': rep.get('lufs'), 'tp': rep.get('tp'), 'qa_pass': rep['pass'], 'issues': rep['issues'][:8], 'pruned': gone, 'delivered': deliver})

def clean(_):
    busy = run(['pgrep', '-f', 'render_range.ts|remotion']).stdout.strip()
    removed = 0
    for d in glob.glob('/tmp/remotion-*') + glob.glob('/tmp/react-motion-render*') + glob.glob('/tmp/reel02-pub-*') + glob.glob(os.path.join(TOOLS, 'render-*')) + glob.glob(os.path.join(TOOLS, 'stills-*')):
        if busy and time.time() - os.path.getmtime(d) < 7200: continue
        shutil.rmtree(d, ignore_errors=True); removed += 1
    out({'removed': removed, 'skipped_busy': bool(busy), 'free_gb': round(shutil.disk_usage(ROOT).free / 1e9, 1)})

def director_command(cmd, args):
    result = run(['npx', 'tsx', 'tools/director.ts', cmd] + args)
    try: payload = json.loads(result.stdout.strip().splitlines()[-1])
    except (ValueError, IndexError): raise RuntimeError((result.stderr or result.stdout)[-600:])
    out(payload, result.returncode)

def media_command(cmd, args):
    from media_library import main
    out(main([cmd] + args))

CMDS = {'doctor': doctor, 'transcribe': transcribe, 'fixwords': fixwords, 'edl': edl, 'matte': matte, 'voice': voice, 'beats': beats, 'reference': reference, 'stills': stills, 'render': render, 'qa': qa, 'clean': clean}
for command in ('styles', 'style', 'style-check'):
    CMDS[command] = lambda args, c=command: director_command(c, args)
for command in ('library-index', 'asset-find', 'audio-map', 'music-plan', 'media-tag', 'music-pick'):
    CMDS[command] = lambda args, c=command: media_command(c, args)

if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in CMDS: print(__doc__); sys.exit(1)
    try:
        command = sys.argv[1]
        if command in {'render','stills','reference','transcribe','fixwords','edl','matte','voice','beats','audio-map','qa','library-index'}:
            with heavy_job(command): CMDS[command](sys.argv[2:])
        else: CMDS[command](sys.argv[2:])
    except Exception as e: out({'error': str(e)[-600:]}, 1)
