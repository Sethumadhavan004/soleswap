"""Draws the surface textures: height maps for grain, knit, carbon, webbing, and the engraved outsoles."""
import numpy as np, cv2, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import smark
from shape import outline, out, spine
from scipy.spatial import cKDTree
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex'); os.makedirs(D, exist_ok=True)
sv = lambda n, a: cv2.imwrite(f'{D}/{n}.png', (np.clip(a, 0, 1) * 255).astype(np.uint8))
rng = np.random.default_rng(2)
def tile_blur(a, s): p = int(s * 4) + 2; return cv2.GaussianBlur(np.pad(a, p, mode='wrap'), (0, 0), s)[p:-p, p:-p]
def fbm(n, octs): o = np.zeros((n, n)); [o.__iadd__(tile_blur(rng.standard_normal((n, n)), s) * s * w) for s, w in octs]; return (o - o.min()) / (o.max() - o.min())
def leather(n=1024, cells=5200):
    p = rng.random((cells, 2)); q = np.concatenate([p + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[:n, :n] / n
    wx = (fbm(n, [(9, 1), (26, 1)]) - .5) * .02; d, _ = cKDTree(q).query(np.stack([x + wx, y + wx.T], -1), k=2, workers=-1); e = d[..., 1] - d[..., 0]; s = np.sqrt(1 / cells)
    pebble = np.clip(e / (s * .55), 0, 1) ** .55; h = tile_blur(pebble, 1.6) * .8 + fbm(n, [(1.2, 1), (3, .6)]) * .2; return (h - h.min()) / (h.max() - h.min())
def knit(n=1024, cols=16, rows=26):
    y, x = np.mgrid[:n, :n] / n; X = x * cols; Y = y * rows; h = np.zeros((n, n))
    for sgn in (-1, 1):
        u = (X % 1) - .5 - sgn * .235; v = Y + sgn * 1.15 * u * 1.0; w = (v % 1) - .5; c = sgn * .16 * np.sin(2 * np.pi * v * .5) * 0
        strand = np.sqrt(np.clip(1 - ((u - c) / .27) ** 2, 0, 1)) * (.62 + .38 * np.cos(2 * np.pi * w)); h = np.maximum(h, strand * (.93 + .07 * np.sin(60 * np.pi * (u * 1.4 + v * .5))))
    holes = np.exp(-((((X % 2) - 1) / .17) ** 2 + (((Y % 4) - 2 + 2 * ((np.floor(X / 2)) % 2)) % 4 - 2) ** 2 / .20)); return np.clip(tile_blur(h, 1.1) * (1 - .95 * holes), 0, 1)
def weave(n=512, k=8):   # 2x2 twill for carbon
    y, x = np.mgrid[:n, :n] / n * k; a, b = np.floor(x), np.floor(y); over = ((a + b) % 4) < 2; u, v = x % 1 - .5, y % 1 - .5
    h = np.where(over, np.cos(u * np.pi) ** .5 * (.92 + .08 * np.cos(x * 2 * np.pi * 9)), np.cos(v * np.pi) ** .5 * (.92 + .08 * np.cos(y * 2 * np.pi * 9))); return h * .8 + .1, over.astype(float)
def webbing(n=256):
    y, x = np.mgrid[:n, :n] / n; return .5 + .28 * np.sin(2 * np.pi * (x * 12 + .25 * np.sign(np.sin(2 * np.pi * y * 24)))) + .2 * np.sin(2 * np.pi * y * 24)
PX, WW, HH = 640, 2048, 768
to = lambda p: np.int32(np.round((np.asarray(p) + [1.6, .6]) * PX * 16))
def outsole(kind):
    """1 = surface, 0 = bottom of the engraving. v runs along +z, so the letters read correctly from below."""
    im = np.full((HH, WW), 255, np.uint8); th = np.linspace(0, 1, 500); X, Z = outline(th); nx, nz = out(th); ins = lambda d: np.stack([X - nx * d, Z - nz * d], 1)
    m = np.zeros_like(im); cv2.fillPoly(m, [to(ins(.10))], 255, cv2.LINE_AA, 4)
    k = {'Court': .150, 'Runner': .105, 'Trail': .16}[kind]; dx, dz = k * 1.86, k * 1.42; art = np.full_like(im, 255); r = 0
    if kind != 'Trail':
        for i, z in enumerate(np.arange(-.6, .65, dz)):
            for x in np.arange(-1.6 + (i % 2) * dx / 2, 1.65, dx):
                for w in (0, 1): cv2.fillPoly(art, [to(smark.half(w) * k + [x, z])], 0, cv2.LINE_AA, 4)
        im = np.where(m > 0, (255 - (255 - art.astype(float)) * (m / 255.)), im).astype(np.uint8)
        clear = np.full_like(im, 0); c0 = np.array([.55, .02]); 
    cv2.polylines(im, [to(ins(.070))], True, 0, 11, cv2.LINE_AA, 4)
    if kind == 'Court':        # one large S under the ball of the foot, sitting in its own clean field
        for box, s, c in ((.44, .40, (.62, .012)), (.30, .26, (-.98, .008))):
            pl = np.array([[-1, -.62], [1, -.62], [1, .62], [-1, .62]]) * box * [1, 1]; pl[:, 0] += .3 * pl[:, 1]; cv2.fillPoly(im, [to(pl + c)], 255, cv2.LINE_AA, 4); cv2.polylines(im, [to(pl + c)], True, 0, 7, cv2.LINE_AA, 4)
            for w in (0, 1): cv2.fillPoly(im, [to(smark.half(w) * s + c)], 0, cv2.LINE_AA, 4)
    h = cv2.GaussianBlur(im.astype(np.float32) / 255, (0, 0), 1.7); return h
def normal_map(h, strength, wrap=False):
    f = (lambda a, ax: (np.roll(a, -1, ax) - np.roll(a, 1, ax)) / 2) if wrap else (lambda a, ax: np.gradient(a, axis=ax)); n = np.stack([-f(h, 1) * strength, -f(h, 0) * strength, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5
if __name__ == '__main__':
    sv('leather', leather()); sv('knit', knit()); h, o = weave(); sv('carbon', h); sv('carbon_dir', o); sv('webbing', webbing())
    for k in ('Court', 'Runner', 'Trail'): sv('out_' + k, outsole(k)[::-1])
    p = np.zeros((HH, WW), np.uint8)      # lime paint inside the large S
    for s, c in ((.40, (.62, .012)), (.26, (-.98, .008))): cv2.fillPoly(p, [to(smark.half(1) * s * 1. + c)], 255, cv2.LINE_AA, 4)
    sv('paint_Court', p[::-1] / 255.)      # image top = +z
