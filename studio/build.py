"""Models the shoe in Blender. Every part is its own object, because the site moves them one by one."""
import bpy, sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from shape import *
import shape as sh, smark
lin = np.linspace
WEB = os.environ.get('WEB') == '1'          # lighter meshes for the browser, same shapes
q_ = lambda hi, lo: lo if WEB else hi
OBJ, NRM, UVS = {}, {}, {}
for _o in list(bpy.data.objects): bpy.data.objects.remove(_o)      # start from an empty scene
def add(name, V, faces, uv0=None, group=None, mat=None, smooth_=True):
    """V: (n,3) in y-up. uv0: per vertex detail coordinates."""
    me = bpy.data.meshes.new(name); V = np.asarray(V, float)
    me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], [tuple(f) for f in faces]); me.validate()
    if uv0 is not None:
        l = me.uv_layers.new(name='UVMap'); li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); l.data.foreach_set('uv', np.asarray(uv0, float)[li].ravel())
    if smooth_:
        me.shade_smooth(); nn = np.empty(len(me.vertices) * 3); me.vertex_normals.foreach_get('vector', nn); nn = nn.reshape(-1, 3)
        _, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.ravel(); acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv, nn); m = acc[inv]; m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9
        nn = np.where((m * nn).sum(1, keepdims=True) > .6, m, nn); me.normals_split_custom_set_from_vertices(nn.tolist()); NRM[name] = nn; UVS[name] = uv0   # hide seams
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o['group'] = group; o['mat'] = mat or name; OBJ[name] = o; return o
def quads(nu, nv, flip=False):
    i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1)); a = (j * nu + i).ravel(); f = np.stack([a, a + 1, a + nu + 1, a + nu], 1); return f[:, ::-1] if flip else f
class Bag:
    def __init__(s): s.V, s.F, s.U, s.n = [], [], [], 0
    def put(s, V, F, U=None): V = np.asarray(V, float).reshape(-1, 3); s.V.append(V); s.F += (np.asarray(F) + s.n).tolist(); s.U.append(np.zeros((len(V), 2)) if U is None else np.asarray(U, float).reshape(-1, 2)); s.n += len(V)
    def make(s, name, **k): return add(name, np.concatenate(s.V), s.F, np.concatenate(s.U), **k)
def orient(V, F, ref):
    """flip faces when their average normal points away from ref (per vertex directions)"""
    F = np.asarray(F); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); return F if (n * ref[F[:, 0]]).sum() > 0 else F[:, ::-1]

# ------------------------------------------------ UPPER
NT = q_(361, 281); TH = lin(0, 1, NT)
tt = np.r_[lin(0, 1, q_(84, 60)), 1 + lin(.2, 1, 5)]; th, t = np.meshgrid(TH, tt)
def rim(th, a, e=.03):
    n = raw_n(th, np.ones_like(th)); up = raw(th, np.ones_like(th)) - raw(th, np.full_like(th, .98)); up /= np.linalg.norm(up, axis=-1, keepdims=True)
    return S(th, np.ones_like(th)) + n * (-e + e * np.cos(a))[..., None] + up * (e * np.sin(a))[..., None]
V = np.where((t <= 1)[..., None], S(th, np.minimum(t, 1)), rim(th, np.maximum(t - 1, 0) * np.pi / 2)).reshape(-1, 3)
Vn = raw_n(th, np.minimum(t, 1)).reshape(-1, 3); F0 = orient(V, quads(NT, len(tt)), Vn)
add('Upper_Shell', V, F0, np.stack([th * 24, t * 3.4], -1).reshape(-1, 2), 'Upper', 'Knit')
tt = np.r_[lin(0, 1, 7), 1 + lin(.04, 1, q_(24, 14))]; th, t = np.meshgrid(TH, tt); q = np.clip(2 - t, .12, 1)
V = np.where((t <= 1)[..., None], rim(th, np.pi / 2 + np.minimum(t, 1) * np.pi / 2), S(th, q, -.06 - 1.9 * pad(th, q))).reshape(-1, 3)
add('Upper_Lining', V, orient(V, quads(NT, len(tt)), -raw_n(th, q).reshape(-1, 3)), np.stack([th * 24, t * 3.4], -1).reshape(-1, 2), 'Upper', 'Lining')

def panel(bag, fn, h, nu, nv, roll=.018, base=0.):
    """A cut piece of leather lying on the upper. fn(p,q) -> theta, t. Its edges roll over, like folded leather."""
    P0 = lambda p, q: S(*fn(np.asarray(p, float), np.asarray(q, float)))
    a = lin(0, 1, 40); lu = np.linalg.norm(np.diff(P0(a, a * 0 + .5), axis=0), axis=1).sum(); lv = np.linalg.norm(np.diff(P0(a * 0 + .5, a), axis=0), axis=1).sum()
    def steps(l, n): e = min(roll / l, .2); ed = np.array([0, .12, .35, .65, 1]) * e; return np.r_[ed, lin(e, 1 - e, n)[1:-1], (1 - ed)[::-1]], e
    (us, eu), (vs, ev) = steps(lu, nu), steps(lv, nv); p, q = np.meshgrid(us, vs)
    pr = lambda x: np.sqrt(np.clip(1 - (1 - np.minimum(x, 1)) ** 2, 0, 1)); d = np.minimum(pr(np.minimum(p, 1 - p) / eu), pr(np.minimum(q, 1 - q) / ev))
    th, t = fn(p, q); V = S(th, t, base - .006 + (h + .006) * d).reshape(-1, 3)
    bag.put(V, orient(V, quads(len(us), len(vs)), raw_n(th, t).reshape(-1, 3)), np.stack([p * lu, q * lv], -1).reshape(-1, 2))
sp = lambda p, e: np.sin(np.pi * np.clip(p, 0, 1)) ** e
leather, thread = Bag(), Bag()
toe = lambda p: .02 + .27 * sp(p, .85)
panel(leather, lambda p, q: (span(5.0, 11.2, p), q * toe(p)), .016, q_(150, 110), q_(16, 9))
eye = lambda p: .235 - .045 * sp(p, 1)
panel(leather, lambda p, q: (span(3.75, 12.25, p), 1 - eye(p) + q * (eye(p) - .01)), .016, q_(170, 130), q_(14, 6))
# side wing: from the laces down to the arch, one on each side
def wing(k0, k1):
    def f(p, q):   # p up, q forward
        lo, hi = span(k0, k1, .5 * 0 + q), span(k0 + (.75 if k0 < 8 else -.75) * -1.1, k1 + (.75 if k0 < 8 else -.75) * -1.0, q)
        e = p ** 1.4; return lo * (1 - e) + hi * e, .0 + p * .80
    return f
panel(leather, wing(5.15, 6.35), .011, 46, 22); panel(leather, wing(10.95, 9.75), .011, 46, 22)
leather.make('Upper_Leather', group='Upper', mat='Leather')
def stitch(fn, n, off=.0165):
    p = (np.arange(n) + .5) / n; a, b = S(*fn(p), off), S(*fn(p + .55 / n), off); nn = raw_n(*fn(p)); d = b - a; L = np.linalg.norm(d, axis=1)[:, None]; d = d / L; s = np.cross(nn, d)
    for i in range(n):
        r = .0048; u = np.linspace(0, 1, 5)[q_(slice(None), slice(None, None, 2))]; prof = np.sin(np.pi * np.clip(u, .06, .94)) ** .5; ang = lin(0, TAU, q_(7, 6))[:-1]; na, nu_ = len(ang), len(u)
        V = np.concatenate([a[i] + d[i] * L[i] * x + nn[i] * (.002 * np.sin(np.pi * x) - .001) + r * w * (np.cos(ang)[:, None] * s[i] + np.sin(ang)[:, None] * nn[i]) for x, w in zip(u, prof)])
        thread.put(V, [(j * na + k, j * na + (k + 1) % na, (j + 1) * na + (k + 1) % na, (j + 1) * na + k) for j in range(nu_ - 1) for k in range(na)], np.zeros((na * nu_, 2)))
stitch(lambda p: (span(5.25, 10.95, p), toe(.04 + p * .92) - .028), 128); stitch(lambda p: (span(5.35, 10.85, p), toe(.055 + p * .89) - .052), 124)
stitch(lambda p: (span(3.86, 12.14, p), 1 - eye(p) + .026), 170); stitch(lambda p: (span(3.86, 12.14, p), 1 - eye(p) + .05), 166)
thread.make('Upper_Stitches', group='Upper', mat='Thread')

# heel clip: moulded, glossy, holds the colour button
clip = Bag()
def clipf(p, q):
    s = 2 * np.abs(p - .5); hi = .50 - .30 * s ** 1.5 + .22 * np.exp(-(s / .16) ** 2); lo = .015 + .0 * s; tail = 1 - smooth(.80, 1, s) * .72
    return span(-3.55, 3.55, p), lo + (hi - lo) * (q * tail + (1 - tail) * .10)
panel(clip, clipf, .034, q_(170, 120), q_(26, 18), roll=.045); clip.make('Upper_Clip', group='Upper', mat='Clip')

# tongue
TG = np.array([[.65, .575, .07, .03], [.42, .675, .13, .04], [.14, .782, .165, .05], [-.12, .892, .19, .062], [-.285, 1.005, .20, .075], [-.365, 1.12, .185, .06]])
us = np.r_[lin(0, .95, q_(60, 40)), .965, .978, .989, .996, 1]; cs = CubicSpline(lin(0, 1, 6), TG); vv = lin(0, 1, 41); u, v = np.meshgrid(us, vv, indexing='ij'); c, d = cs(u), cs(u, 1)
T_ = np.stack([d[..., 0], d[..., 1]], -1); T_ /= np.linalg.norm(T_, axis=-1, keepdims=True); NX, NY = T_[..., 1], -T_[..., 0]
end = np.where(u > .95, np.sqrt(np.clip(1 - ((u - .95) / .05) ** 2, 0, 1)), 1); a = v * TAU; e = .62; C, Sn = np.cos(a), np.sin(a)
zz = np.sign(C) * np.abs(C) ** e * c[..., 2] * (.88 + .12 * end); yy = np.sign(Sn) * np.abs(Sn) ** e * c[..., 3] * end / 2 * (1 - .25 * np.cos(3 * np.pi * zz / .2) * .3) - .06 * (zz / c[..., 2]) ** 2
V = np.stack([c[..., 0] + NX * yy, c[..., 1] + NY * yy, zz], -1).reshape(-1, 3)
f = quads(41, len(us)); ctr = np.stack([c[..., 0], c[..., 1], 0 * zz], -1).reshape(-1, 3); add('Upper_Tongue', V, orient(V, f, V - ctr), np.stack([v * 3.2, u * 4], -1).reshape(-1, 2), 'Upper', 'Knit')
def tongue_top(x): uu = np.interp(-x, -cs(lin(0, 1, 200))[:, 0], lin(0, 1, 200)); c = cs(uu); d = cs(uu, 1); n = np.array([d[1], -d[0]]); n = n / np.linalg.norm(n); n = -n if n[1] < 0 and uu < .7 else n; return c[:2] + n * c[3] / 2

def ribbon(bag, pts, side, w, h, seg=60, ns=q_(18, 13), rnd=.55, taper=False):
    pts = np.asarray(pts, float); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1) ** .5)]; c = CubicSpline(k / k[-1], pts); u = lin(0, 1, seg); P_, T_ = c(u), c(u, 1); T_ /= np.linalg.norm(T_, axis=1)[:, None]
    sd = np.asarray(side(u) if callable(side) else np.tile(side, (seg, 1)), float); W_ = sd - (sd * T_).sum(1)[:, None] * T_; W_ /= np.linalg.norm(W_, axis=1)[:, None]; H_ = np.cross(T_, W_)
    a = lin(0, TAU, ns); X = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** rnd * w / 2; Y = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** rnd * h / 2
    V = P_[:, None] + W_[:, None] * X[None, :, None] + H_[:, None] * Y[None, :, None]; Vf = V.reshape(-1, 3); L = np.linalg.norm(np.diff(P_, axis=0), axis=1).sum()
    uu, aa = np.meshgrid(u * L, a / TAU, indexing='ij'); bag.put(Vf, orient(Vf, quads(ns, seg), (V - P_[:, None]).reshape(-1, 3)), np.stack([aa * 2, uu * 9], -1).reshape(-1, 2))
# laces, crossed
lace, ring = Bag(), Bag(); R_ = 5; ks = lin(6.65, 4.35, R_); TE = .905
def eyelet(k): th = th_of(k); return S(np.array(th), np.array(TE), .017), raw_n(np.array(th), np.array(TE)), S(np.array(th), np.array(1.), .034)
def cross(k0, k1, lift, w=.052):
    A, nA, eA = eyelet(k0); B, nB, eB = eyelet(k1); x = (A[0] + B[0]) / 2; m = tongue_top(x); mid = np.array([m[0], m[1] + .020 + lift, 0]); fwd = tongue_top(x + .05) - tongue_top(x - .05); f3 = np.array([fwd[0], fwd[1], 0]); f3 /= np.linalg.norm(f3)
    ab = B - A; ribbon(lace, [A - nA * .05, A + nA * .010, eA * .8 + (mid + (A - B) * [.25, 0, .22]) * .2, mid + (A - B) * [.16, .0, .16], mid, mid + (B - A) * [.16, .0, .16], eB * .8 + (mid + (B - A) * [.25, 0, .22]) * .2, B + nB * .010, B - nB * .05], f3, w, .0135, q_(70, 44))
cross(ks[0], 16 - ks[0], .004)
for i in range(R_ - 1): cross(ks[i], 16 - ks[i + 1], .006); cross(16 - ks[i], ks[i + 1], .021)
cross(ks[-1], 16 - ks[-1], .012)
lace.make('Upper_Laces', group='Upper', mat='Lace')
for k in np.r_[ks, 16 - ks]:
    A, n, _ = eyelet(k); s1 = np.cross(n, [0, 1, 0]); s1 /= np.linalg.norm(s1); s2 = np.cross(n, s1); a, b = np.meshgrid(lin(0, TAU, 25), lin(0, TAU, 9)); r = .024 + .0065 * np.cos(b)
    V = (A + n * .001 + (np.cos(a) * r)[..., None] * s1 + (np.sin(a) * r)[..., None] * s2 + (.005 * np.sin(b))[..., None] * n).reshape(-1, 3); ring.put(V, orient(V, quads(25, 9), np.tile(n, (len(V), 1))))
ring.make('Upper_Eyelets', group='Upper', mat='Metal')
tab = Bag(); ribbon(tab, [[-1.432, .80, 0], [-1.452, .95, 0], [-1.50, 1.09, 0], [-1.515, 1.20, 0], [-1.47, 1.255, 0], [-1.405, 1.215, 0], [-1.37, 1.12, 0], [-1.36, 1.02, 0]], [0, 0, 1], .105, .016, 60); tab.make('Upper_PullTab', group='Upper', mat='Webbing')

# emblem: the S as a polished inlay, upper half metal, lower half lime
EC, EH = (.03, .505), .235
def emblem(w, name, mat):
    bag = Bag(); A, B = smark.edges(w); arc = lambda E: np.r_[0, np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))]
    for side in (1, -1):
        def fn(p, q):
            sa, sb = arc(A), arc(B); s = (sa / sa[-1] + sb / sb[-1]) / 2; a = np.stack([np.interp(p, s, A[:, i]) for i in (0, 1)], -1); b = np.stack([np.interp(p, s, B[:, i]) for i in (0, 1)], -1)
            v = (a + (b - a) * np.asarray(q)[..., None]) * EH; x = EC[0] + (v[..., 0] if side > 0 else -v[..., 0]); return on_side(x, EC[1] + v[..., 1], side)
        panel(bag, fn, .012, q_(90, 60), q_(10, 4), roll=.007, base=.004)
    bag.make(name, group='Upper', mat=mat)
emblem(0, 'Upper_MarkTop', 'MarkTop'); emblem(1, 'Upper_MarkSole', 'Lime')

# small S on the tongue
def tongue_mark(w, name, mat):
    bag = Bag(); A, B = smark.edges(w); u0 = .875; c0, d0 = cs(u0), cs(u0, 1); tg = np.array([d0[0], d0[1], 0]); tg /= np.linalg.norm(tg); nn = np.array([tg[1], -tg[0], 0]); nn = nn if nn[0] > 0 else -nn; ln = np.linalg.norm(d0[:2])
    q, i = np.meshgrid(lin(0, 1, 5), np.arange(len(A))); v = (A[i] + (B[i] - A[i]) * q[..., None]) * .115
    base = lambda h: np.stack([cs(u0 + v[..., 1] / ln)[..., 0], cs(u0 + v[..., 1] / ln)[..., 1], -v[..., 0]], -1) + nn * (c0[3] / 2 + h - .060 * (v[..., 0] / c0[2]) ** 2)[..., None]
    V = base(np.where((q > 0) & (q < 1), .007, -.006)).reshape(-1, 3); bag.put(V, orient(V, quads(5, len(A)), np.tile(nn, (len(V), 1)))); bag.make(name, group='Upper', mat=mat)
tongue_mark(0, 'Tongue_MarkTop', 'MarkTop'); tongue_mark(1, 'Tongue_MarkSole', 'Lime')

def deck(inset, fy, n=q_(300, 160), rings=14, up=True):
    th, s = np.meshgrid(lin(0, 1, n), lin(0, 1, rings)); x, z = outline(th); nx, nz = out(th); x, z = x - nx * inset, z - nz * inset; cx = np.clip(x, -1.12, 1.08); x, z = x + (cx - x) * s, z + (spine(cx) - z) * s
    V = np.stack([x, fy(x), z], -1).reshape(-1, 3); return V, orient(V, quads(n, rings), np.tile([0, 1. if up else -1., 0], (len(V), 1))), np.stack([(x + 1.6) / 3.2, (z + .6) / 1.2], -1).reshape(-1, 2)
def hoop(bag, inset, w, h, fy, n=q_(320, 200), ns=q_(16, 11), rnd=.4):
    n, ns = min(n, q_(999, 200)), min(ns, q_(99, 11))
    th, a = np.meshgrid(lin(0, 1, n), lin(0, TAU, ns)); x, z = outline(th); nx, nz = out(th); C = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** rnd * w / 2 - inset; D = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** rnd * h / 2
    X, Z = x + nx * C, z + nz * C; V = np.stack([X, fy(X) + D, Z], -1).reshape(-1, 3); ref = np.stack([nx * (C + inset), D, nz * (C + inset)], -1).reshape(-1, 3); bag.put(V, orient(V, quads(n, ns), ref), np.stack([th * 40, a / TAU], -1).reshape(-1, 2))
b = Bag(); b.put(*deck(.030, lambda x: joint(x) - .05, up=False)); b.make('Upper_Board', group='Upper', mat='Board')
b = Bag(); b.put(*deck(.085, lambda x: joint(x) + .0)); b.make('Upper_Insole', group='Upper', mat='Insole')
b = Bag(); hoop(b, .115, .036, .012, lambda x: joint(x) - .053); b.make('Upper_BoardRail', group='Upper', mat='Lime')

# colour button, set into the clip
BTH, BT = float(th_of(2.35)), .30
bp, bn = S(np.array(BTH), np.array(BT), .036), raw_n(np.array(BTH), np.array(BT))
def lathe(name, prof, mat, n=64):
    prof = np.array(prof); a, j = np.meshgrid(lin(0, TAU, n), np.arange(len(prof))); r, y = prof[j, 0], prof[j, 1]; s1 = np.cross(bn, [0, 1, 0]); s1 /= np.linalg.norm(s1); s2 = np.cross(bn, s1)
    V = ((np.cos(a) * r)[..., None] * s1 + (np.sin(a) * r)[..., None] * s2 + y[..., None] * bn).reshape(-1, 3); o = add(name, V, orient(V, quads(n, len(prof)), V - bn * -.05), np.stack([a, y], -1).reshape(-1, 2), 'Button', mat); o.location = (bp[0], -bp[2], bp[1]); return o
lathe('Button_Ring', [(.098, -.05), (.094, -.002), (.090, .006), (.082, .009), (.074, .007), (.070, .001), (.069, -.018)], 'Metal'); lathe('Button_Cap', [(.064, -.03), (.0635, .001), (.060, .007), (.052, .0095), (.03, .007), (.0005, .006)], 'ButtonGlow')

# ------------------------------------------------ SOLE CONNECTION SYSTEM
cy = lambda x: joint(x) - .066
c = Bag(); hoop(c, .115, .10, .034, cy)
V, f, uv = deck(.13, lambda x: cy(x) + .004, rings=18); c.put(V, f, uv); V, f, uv = deck(.13, lambda x: cy(x) - .012, rings=18, up=False); c.put(V, f, uv); c.make('Connector_Plate', group='Connector', mat='Carbon')
c = Bag(); hoop(c, .115, .036, .012, lambda x: cy(x) + .019); c.make('Connector_Rail', group='Connector', mat='Lime')
ribs = Bag()
for x0 in lin(-.95, .9, 13):
    for s in (1, -1):
        zz = [np.interp(x0 + .12, *(lambda k: (k[0][np.argsort(k[0])], k[1][np.argsort(k[0])]))((lambda X, Z: (X[Z * s > 0], Z[Z * s > 0]))(*outline(lin(0, 1, 400)))))][0] * .62
        ribbon(ribs, [[x0, cy(x0) + .012, spine(x0)], [x0 + .06, cy(x0 + .06) + .012, (spine(x0) + zz) / 2], [x0 + .12, cy(x0 + .12) + .012, zz]], [1, 0, 0], .034, .016, 14, 12, .5)
ribbon(ribs, [[x, cy(x) + .014, spine(x)] for x in lin(-1.12, 1.1, 14)], [0, 0, 1], .06, .024, 80, 14, .5); ribs.make('Connector_Ribs', group='Connector', mat='MetalDark')
for i, k in enumerate([2.1, 4.6, 6.5, 9.7, 11.6, 14.]):
    th = float(th_of(k)); x, z = outline(th); nx, nz = out(th); bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = f'Connector_Lock_{i}'; o.data.name = o.name
    o.scale = (.13, .10, .040); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); m = o.modifiers.new('b', 'BEVEL'); m.width = .011; m.segments = 4; bpy.ops.object.modifier_apply(modifier='b'); o.data.shade_smooth()
    X, Z = float(x - nx * .085), float(z - nz * .085); o.location = (X, -Z, float(cy(X))); o.rotation_euler = (0, 0, np.arctan2(-nz, nx)); o['group'] = 'Connector'; o['mat'] = 'Violet'; o['dir'] = [float(nx), 0., float(nz)]; OBJ[o.name] = o

# ------------------------------------------------ SOLES
G = {'Court': curve([(-1.6, .12), (-1.42, .035), (-1.15, 0), (.45, 0), (.9, .032), (1.2, .092), (1.4, .16), (1.56, .235)]),
     'Runner': curve([(-1.62, .17), (-1.42, .045), (-1.05, -.03), (.35, -.03), (.85, .008), (1.2, .092), (1.4, .165), (1.56, .245)]),
     'Trail': curve([(-1.6, .12), (-1.42, .03), (-1.15, -.01), (.5, -.01), (.9, .022), (1.2, .085), (1.4, .155), (1.56, .235)])}
def ridge(h, line, up, down, r=.05):
    """A crisp character line: the wall leans in above it and below it"""
    a = h - line; return -np.where(a > 0, up * (np.sqrt(a * a + r * r) - r), down * (np.sqrt(a * a + r * r) - r))
def wall(kind, th, h, x):
    toe_, heel_ = smooth(1.0, 1.45, x), smooth(-1.0, -1.42, x)
    if kind == 'Court':
        return .030 + ridge(h, .70 - .25 * smooth(-1.2, 1, x), .035, .012) - .012 * np.exp(-((h - .20) / .035) ** 2) - .015 * toe_ * h
    if kind == 'Runner':
        L = .66 - .34 * smooth(-1.3, .9, x); d = .046 + .03 * heel_ * np.exp(-((h - .45) / .3) ** 2) + ridge(h, L, .07, .06) - .02 * toe_ * h
        flute = .5 + .5 * np.sin(TAU * (th * 150 + h * 1.6 * np.sign(.5 - th))); m = smooth(-.55, -.30, x) * smooth(.95, .55, x) * smooth(L - .02, L - .12, h) * smooth(.02, .10, h); d = d - .010 * flute * m
        cav = np.exp(-(np.abs((x + .93) / .30) ** 4)) * np.exp(-(np.abs((h - .40 - .10 * (x + .93)) / .15) ** 4)); return d - .06 * cav
    tooth = smooth(-.25, .25, np.sin(TAU * th * 40)); cap = .40 + .30 * toe_ + .12 * heel_
    return .026 + ridge(h, .74, .035, .0) + .024 * tooth * smooth(cap, cap - .10, h) - .010 * np.exp(-((h - .80) / .03) ** 2)
OUTH = .13                      # share of the wall taken by the rubber outsole
def sole(kind, n=620):
    NH = q_(46, {'Court': 20, 'Runner': 30, 'Trail': 24}[kind])
    g = G[kind]; TH = lin(0, 1, n)
    def at(d, y_of, s=0.):
        th = np.broadcast_to(TH, np.broadcast(TH, d).shape); x, z = outline(th); nx, nz = out(th); x, z = x + nx * d, z + nz * d
        if np.any(s): cx = np.clip(x, -1.12, 1.08); x, z = x + (cx - x) * s, z + (spine(cx) - z) * s
        return np.stack([x, y_of(x), z], -1)
    X0 = outline(TH)[0]; Y = lambda h: (lambda x: g(x) + (joint(x) - g(x)) * h)
    W_ = lambda h: wall(kind, TH, np.full(n, h), X0)
    rows, uvh = [], []
    def r(P_, v): rows.append(P_); uvh.append(v)
    for s in lin(1, .02, 9): r(at(W_(OUTH) - .012, Y(OUTH), s), -.3 * s)
    for h in np.r_[OUTH, OUTH + .012, lin(OUTH + .03, 1, NH)]: r(at(W_(h) - (.010 if h == OUTH else 0), Y(h)), h)
    d1 = W_(1.); top = lambda k: (lambda x: joint(x) + .010 * np.sin(k * np.pi))
    for k in (.2, .45, .7, 1): r(at(d1 + (-.030 - d1) * k, top(k)), 1 + k * .05)
    for k in (.08, .3, .7, 1): r(at(np.full(n, -.030), lambda x: joint(x) - .085 * k), 1.05 + k * .1)
    for s in lin(.03, 1, 10): r(at(np.full(n, -.030), lambda x: joint(x) - .085, s), 1.15 + .3 * s)
    V = np.concatenate(rows); m = len(rows); ctr = np.concatenate([np.stack([np.clip(q[:, 0], -1.1, 1.05), np.full(n, .02) + g(q[:, 0]) + .06, spine(q[:, 0])], 1) for q in rows]); f = quads(n, m); mid = slice(12 * (n - 1), 28 * (n - 1))
    if (np.cross(V[f[mid, 1]] - V[f[mid, 0]], V[f[mid, 2]] - V[f[mid, 0]]) * (V - ctr)[f[mid, 0]]).sum() < 0: f = f[:, ::-1]
    add(f'{kind}_Body', V, f, np.stack([np.tile(TH * 44, m), np.repeat(uvh, n) * 1.4], 1), f'Sole_{kind}', f'{kind}Body')
    # rubber outsole
    rows, uvh = [], []; dO = wall(kind, TH, np.full(n, .03), X0) + .003
    for s in lin(1, .012, q_(40, 14)): r(at(dO - .014, Y(0), s), 0)
    for a in lin(0, 1, 6): r(at(dO - .014 + .014 * np.sin(a * np.pi / 2), lambda x, a=a: g(x) + .014 * (1 - np.cos(a * np.pi / 2))), .1)
    for h in lin(.3, 1, 4): r(at(dO, lambda x, h=h: g(x) + .014 + (OUTH * (joint(x) - g(x)) - .014) * h), h)
    r(at(dO - .02, lambda x: g(x) + OUTH * (joint(x) - g(x))), 1.)
    V = np.concatenate(rows); f = quads(n, len(rows)); q = f[:n * 8]; f = f if np.cross(V[q[:, 1]] - V[q[:, 0]], V[q[:, 2]] - V[q[:, 0]])[:, 1].sum() < 0 else f[:, ::-1]
    add(f'{kind}_Out', V, f, np.stack([(V[:, 0] + 1.6) / 3.2, (V[:, 2] + .6) / 1.2], 1), f'Sole_{kind}', f'{kind}Out')
    s = Bag(); hoop(s, .115, .060, .010, lambda x: joint(x) - .084, 300, 10); s.make(f'{kind}_Seat', group=f'Sole_{kind}', mat='Lime' if kind != 'Runner' else 'MetalDark')
for k in G: sole(k, q_(900 if k == 'Trail' else 700, {'Court': 320, 'Runner': 640, 'Trail': 480}[k]))
# trail lugs
def lugs():
    bag = Bag(); X, Z = outline(lin(0, 1, 300)); from matplotlib.path import Path as MP; hull = MP(np.stack([X, Z], 1) * .95); g = G['Trail']
    def one(poly, x, z, h=.042, b=.010):
        poly = np.array(poly); c = poly.mean(0); L = [(1., 0.), (1., h - b), (.93, h - .003), (.86, h)]; V = []
        for k, y in L: q = c + (poly - c) * k + [x, z]; V.append(np.stack([q[:, 0], g(q[:, 0]) - y + .004, q[:, 1]], 1))
        n = len(poly); V = np.concatenate(V); f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)]; f = orient(V, f, V - np.array([x + c[0], g(x) + .02, z + c[1]])); bag.put(V, f); bag.F.append([bag.n - n + i for i in range(n)])
    for i in range(17):
        x = -1.25 + i * .155; s = 1 if x > -.35 else -1; zc = spine(x); ch = np.array([[.062, 0], [-.012, .088], [-.072, .088], [-.012, 0], [-.072, -.088], [-.012, -.088]]) * [s, 1]
        if hull.contains_points(ch + [x, zc]).all(): one(ch, x, zc)
        for sd in (1, -1):
            hw = np.abs(np.interp(x, *(lambda a, b: (a[np.argsort(a)], b[np.argsort(a)]))(X[Z * sd > 0], Z[Z * sd > 0])))
            for q in (.54, .86):
                w = .038; po = np.array([[-.045, -w], [.03, -w], [.05, 0], [.03, w], [-.045, w]]) * [s, 1]; p0 = [x + .04, zc * (1 - q) + sd * hw * q]
                if hull.contains_points(po + p0).all(): one(po, *p0)
    bag.make('Trail_Lugs', group='Sole_Trail', mat='TrailLugs')
lugs()
