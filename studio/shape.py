"""Shape of the shoe, as plain maths. No Blender in here.
x = heel to toe, y = up, z = outer side. 1 unit is about 10 cm.
The upper is one surface S(theta, t): theta runs round the foot (0 = heel), t runs from the sole (0) to the opening (1)."""
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
TAU = 2 * np.pi
#      footprint x,z    opening x,y,z          fullness out,up   approach dx,dy,dz
P = np.array([
 [-1.42, 0.0,    -1.415, 1.12, 0.0,     .085, .30,  .035, -.33, 0],
 [-1.31, .225,   -1.31, 1.085, .145,    .085, .30,  .02, -.31, .035],
 [-.98, .345,    -1.01, .915, .228,     .07, .27,   .0, -.25, .07],
 [-.48, .335,    -.61, .83, .243,      .055, .25,  .02, -.20, .085],
 [.02, .365,     -.25, .90, .185,      .05, .25,   .05, -.14, .145],
 [.50, .44,      .07, .80, .128,        .05, .27,   .09, -.085, .20],
 [.92, .435,     .35, .690, .108,       .055, .285, .19, -.02, .215],
 [1.25, .30,     .52, .610, .07,        .08, .30,   .40, .015, .16],
 [1.42, -.015,   .58, .588, 0.0,        .085, .31,  .52, .022, 0],
 [1.31, -.285,   .52, .610, -.07,       .08, .30,   .40, .015, -.15],
 [1.02, -.405,   .35, .690, -.108,      .055, .285, .20, -.02, -.20],
 [.60, -.42,     .07, .80, -.128,       .045, .27,  .10, -.085, -.19],
 [.10, -.325,    -.25, .90, -.185,     .045, .26,  .05, -.14, -.12],
 [-.42, -.285,   -.61, .83, -.243,     .05, .26,   .02, -.20, -.07],
 [-.96, -.325,   -1.01, .915, -.228,    .07, .27,   .0, -.25, -.06],
 [-1.31, -.22,   -1.31, 1.085, -.145,   .085, .30,  .02, -.31, -.035]])
N = 16
F = [CubicSpline(np.arange(N + 1), np.r_[P[:, c], P[0, c]], bc_type='periodic') for c in range(10)]
_k = np.linspace(0, N, 6001); _x, _z = F[0](_k), F[1](_k)
_L = np.r_[0, np.cumsum(np.hypot(np.diff(_x), np.diff(_z)))]; LEN = _L[-1]
def k_of(th): w = np.floor(th); return w * N + np.interp((th - w) * LEN, _L, _k)
def th_of(k): w = np.floor(k / N); return w + np.interp(k - w * N, _k, _L) / LEN
def outline(th): k = k_of(np.asarray(th, float)); return F[0](k % N), F[1](k % N)
def out(th):
    th = np.asarray(th, float); xa, za = outline(th - .002); xb, zb = outline(th + .002)
    dx, dz = xb - xa, zb - za; l = np.hypot(dx, dz); return dz / l, -dx / l
if out(0.)[0] > 0:
    _o = out; out = lambda th: tuple(-v for v in _o(th))
curve = lambda pts: (lambda f, a, b: (lambda x: f(np.clip(x, a, b))))(PchipInterpolator(*zip(*pts)), pts[0][0], pts[-1][0])
joint = curve([(-1.55, .335), (-1.1, .288), (-.45, .24), (.2, .20), (.7, .182), (1.1, .194), (1.35, .235), (1.55, .30)])
spine = curve([(-1.5, 0), (-.9, .01), (-.3, .025), (.4, .012), (.9, .012), (1.5, .0)])
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
def raw(th, t):
    th, t = np.broadcast_arrays(np.asarray(th, float), np.asarray(t, float)); v = [f(k_of(th) % N) for f in F]; nx, nz = out(th)
    bx, bz = v[0] - nx * .03, v[1] - nz * .03; B = np.stack([bx, joint(bx) - .05, bz], -1)
    T = np.stack(v[2:5], -1); n = np.stack([nx, 0 * nx, nz], -1)
    p1 = B + n * v[5][..., None]; p1[..., 1] += v[6]; p2 = T + np.stack(v[7:10], -1)
    t = t[..., None]; s = 1 - t
    return B * s**3 + p1 * 3 * s * s * t + p2 * 3 * s * t * t + T * t**3
def raw_n(th, t):
    th, t = np.broadcast_arrays(np.asarray(th, float), np.asarray(t, float)); a = raw(th + .002, t) - raw(th - .002, t); b = raw(th, np.minimum(1, t + .01)) - raw(th, np.maximum(0, t - .01))
    n = np.cross(a, b); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * NS
NS = 1; NS = 1 if raw_n(0., .3)[0] < 0 else -1
# hand-made feel: the surface is never perfectly even
_rng = np.random.default_rng(4); _w = [(int(_rng.integers(3, 15)), _rng.uniform(1, 7), _rng.uniform(0, 6), _rng.uniform(0, 6)) for _ in range(14)]
def wob(th, t): return sum(np.sin(TAU * a * th + p) * np.sin(b * t + q) for a, b, p, q in _w) / 14
def pad(th, t):
    x = F[2](k_of(np.asarray(th, float)) % N); return .040 * smooth(-.16, -.5, x) * np.exp(-((np.asarray(t, float) - .87) / .105) ** 2)
def S(th, t, o=0.):
    o = np.asarray(o, float) + pad(th, t) + .0045 * wob(th, t); return raw(th, t) + raw_n(th, t) * o[..., None]
def span(k0, k1, p): return th_of(k0) + (th_of(k1) - th_of(k0)) * np.asarray(p, float)
def on_side(x, y, side):
    """(theta, t) of the point on the upper that sits at x, y when seen from the side"""
    th = np.full_like(x, th_of(4.6) if side > 0 else th_of(11.4)); t = np.full_like(x, .4); e = 1e-3
    for _ in range(60):
        a = raw(th, t); dx, dy = x - a[..., 0], y - a[..., 1]; u = (raw(th + e, t) - a) / e; v = (raw(th, t + e) - a) / e
        D = u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
        th = th + np.clip((dx * v[..., 1] - dy * v[..., 0]) / D, -.02, .02); t = np.clip(t + np.clip((u[..., 0] * dy - u[..., 1] * dx) / D, -.08, .08), .01, .98)
    return th, t
