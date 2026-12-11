"""Cuts the screen out of the supplied device mockups so real recordings can play
behind them. Writes *-overlay.png next to each source and prints the screen quads."""
import json, sys
from PIL import Image

def solve(A, b):
    n = len(b); M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c])); M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]; M[r] = [x - f * y for x, y in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

def homography(src, dst):
    A, b = [], []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    h = solve(A, b); return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1.0]]

def apply(H, x, y):
    w = H[2][0] * x + H[2][1] * y + H[2][2]
    return ((H[0][0] * x + H[0][1] * y + H[0][2]) / w, (H[1][0] * x + H[1][1] * y + H[1][2]) / w)

def cut(path, out, quad, inside, ss=3):
    """quad: TL,TR,BR,BL screen corners in image px. inside(u,v) tests the unit-square point."""
    im = Image.open(path).convert('RGBA'); px = im.load()
    H = homography(quad, [(0, 0), (1, 0), (1, 1), (0, 1)])  # image -> unit screen
    xs = [p[0] for p in quad]; ys = [p[1] for p in quad]
    for y in range(int(min(ys)) - 2, int(max(ys)) + 3):
        for x in range(int(min(xs)) - 2, int(max(xs)) + 3):
            hits = 0
            for j in range(ss):
                for i in range(ss):
                    u, v = apply(H, x + (i + .5) / ss, y + (j + .5) / ss)
                    hits += inside(u, v)
            if hits:
                r, g, b, a = px[x, y]; px[x, y] = (r, g, b, round(a * (1 - hits / ss ** 2)))
    im.save(out)

def rounded(aspect, radius_w, top):
    rx = radius_w; ry = radius_w * aspect  # radius in unit-square coords (aspect = w/h)
    def inside(u, v):
        if not (0 <= u <= 1 and top <= v <= 1): return False
        cx = min(max(u, rx), 1 - rx); cy = min(max(v, ry), 1 - ry)
        return ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1
    return inside

base = 'public/assets/backgrounds/'
laptop = [(98.5, 415.0), (665.5, 415.5), (674.5, 777.5), (101.5, 779.0)]
phone = [(439.7, 212.9), (780.9, 242.9), (717.3, 976.7), (366.8, 941.7)]
cut(base + 'Maison Sélune Laptop in Desert Light.png', base + 'laptop-screen-overlay.png', laptop,
    lambda u, v: 0 <= u <= 1 and 0 <= v <= 1)
# iPhone-style screen: ~0.461 aspect, corner radius ~14% of width; keep the image's status bar (top 7.7%).
cut(base + 'Maison Sélune Perfume Editorial.png', base + 'phone-screen-overlay.png', phone,
    rounded(0.461, 0.14, 0.077))
print(json.dumps({'laptop': laptop, 'phone': phone, 'phoneStatusBar': 0.077}))
