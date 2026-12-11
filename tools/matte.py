import sys, cv2, numpy as np, onnxruntime as ort, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
# Person matte (v5, Dec 8 2026: RVM at downsample 0.5 + guided-filter edge snap; v4 used 0.25 and was soft) = RVM alpha (fine hair, ears) gated by a dilated mediapipe person mask (drops plants and
# objects next to him), green-spill removal at the edge band (plant leaves touching the beard), a 2 px choke
# (no room-coloured sliver at the face edge), RVM's decontaminated colour at soft edges.
# mode: test (dump jpgs of listed frames) | all (FFV1 rgb + alpha). Recurrent: runs from frame `start`.
# Usage (tools/.venv/bin/python): matte.py <edit.mp4> <out_prefix> <all|test> [start end [dump,frames]]
import os, argparse, json
HERE = os.path.dirname(os.path.abspath(__file__))
rvm_model, mp_model = os.path.join(HERE, 'models/rvm_mobilenetv3_fp32.onnx'), os.path.join(HERE, 'models/selfie_multiclass.tflite')
parser = argparse.ArgumentParser()
parser.add_argument('src'); parser.add_argument('out'); parser.add_argument('mode', choices=['all','test'])
parser.add_argument('start', nargs='?', type=int, default=0); parser.add_argument('end', nargs='?', type=int, default=10**9)
parser.add_argument('dumps', nargs='?', default='')
parser.add_argument('--width', type=int, default=0)
parser.add_argument('--ranges', default='', help='Second ranges a-b,c-d; other frames remain transparent. Include pre-roll for recurrent warm-up.')
args=parser.parse_args();src,out,mode=args.src,args.out,args.mode;start,end=args.start,args.end
dumps={int(x) for x in args.dumps.split(',') if x}
ranges=[tuple(map(float,x.split('-'))) for x in args.ranges.split(',') if x]
if any(a<0 or b<=a for a,b in ranges):raise ValueError('Matte ranges require 0 <= start < end')

threads = max(1, min(4, int(os.environ.get('VIDEOCTL_CPU_THREADS', '1'))))
cv2.setNumThreads(threads)
so = ort.SessionOptions(); so.intra_op_num_threads = threads; so.inter_op_num_threads = 1
sess = ort.InferenceSession(rvm_model, so, providers=['CPUExecutionProvider'])
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=mp_model), output_confidence_masks=True, running_mode=vision.RunningMode.IMAGE))
cap = cv2.VideoCapture(src)
if not cap.isOpened():raise RuntimeError('Cannot open matte source')
W,H=int(cap.get(3)),int(cap.get(4)); FPS=cap.get(cv2.CAP_PROP_FPS)
if not FPS>0:raise ValueError('Matte source has invalid frame rate')
if args.width:
    if args.width<256 or args.width>W or args.width%2:raise ValueError('Matte width must be even and 256..source width')
    H=round(H*args.width/W/2)*2;W=args.width
cap.set(cv2.CAP_PROP_POS_FRAMES,start)
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4; dsr = np.array([0.5], np.float32)   # v5: 0.5 = sharper hair than 0.25
K_GATE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71))   # ~35 px reach: keeps ears, drops the room
K_CHOKE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
def guided(I, p, r, eps):
    m = lambda x: cv2.boxFilter(x, -1, (r, r)); mI, mp_, mIp, mII = m(I), m(p), m(I * p), m(I * I)
    A = (mIp - mI * mp_) / (mII - mI * mI + eps); return m(A) * I + m(mp_ - A * mI)
wc = wa = None
if mode == 'all':
    wc = cv2.VideoWriter(out + '-rgb.mkv', cv2.VideoWriter_fourcc(*'FFV1'), FPS, (W, H))
    wa = cv2.VideoWriter(out + '-a.mkv', cv2.VideoWriter_fourcc(*'FFV1'), FPS, (W, H), isColor=False)
if mode=='all' and (not wc.isOpened() or not wa.isOpened()):raise RuntimeError('Cannot create matte intermediates')
gprev = None; n = start
blank=np.zeros((H,W,3),np.uint8); blank_alpha=np.zeros((H,W),np.uint8)
while n <= end:
    ok, fr = cap.read()
    if not ok: break
    if ranges and not any(a<=n/FPS<b for a,b in ranges):
        if mode=='all':wc.write(blank);wa.write(blank_alpha)
        rec=[np.zeros([1,1,1,1],np.float32)]*4;gprev=None;n+=1
        continue
    if fr.shape[1]!=W:fr=cv2.resize(fr,(W,H),interpolation=cv2.INTER_AREA)
    if n%30==0:
        with open(out+'-progress.json','w') as progress:json.dump({'frame':n,'seconds':round(n/FPS,2),'width':W},progress)
    rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    fgr, pha, *rec = sess.run(None, {'src': rgb.astype(np.float32).transpose(2, 0, 1)[None] / 255, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dsr})
    a = pha[0, 0]
    a = np.clip(guided(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255, a, 9, 1e-4), 0, 1)   # snap edges to the frame
    # gate: mediapipe person (1 - background), binarised, dilated, feathered, lightly smoothed over time
    m = 1.0 - seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)).confidence_masks[0].numpy_view().astype(np.float32)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    g = cv2.dilate((m > .5).astype(np.uint8), K_GATE).astype(np.float32)
    g = cv2.GaussianBlur(g, (0, 0), 9)
    if gprev is not None: g = .7 * g + .3 * gprev
    gprev = g
    a = a * np.clip(g * 1.25, 0, 1)
    # green spill: saturated green pixels in the soft/outer band are plant, not person
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    green = ((hsv[..., 0] > 30) & (hsv[..., 0] < 90) & (hsv[..., 1] > 60)).astype(np.float32)
    green = cv2.GaussianBlur(green, (0, 0), 3)
    band = 1 - (m > .8).astype(np.float32)          # only outside mediapipe's confident person core
    a = a * (1 - np.clip(green * 1.6, 0, 1) * band)
    # choke 2 px and re-soften
    a = cv2.GaussianBlur(cv2.erode(a, K_CHOKE), (0, 0), 0.6)
    f = cv2.cvtColor((fgr[0].transpose(1, 2, 0) * 255).clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
    col = np.where((a > .96)[..., None], fr, f)
    if mode == 'all':
        wc.write(col); wa.write((a * 255).clip(0, 255).astype(np.uint8))
    elif n in dumps:
        bg = np.zeros_like(fr); bg[:] = (40, 40, 200)
        comp = (col * a[..., None] + bg * (1 - a[..., None])).astype(np.uint8)
        cv2.imwrite(f'{out}-{n}.jpg', comp[int(H*500/1920):int(H*1060/1920),int(W*700/1080):W])
    n += 1
if wc: wc.release(); wa.release()
print('frames', n - start)
