"""All path-traced pictures on the site."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy, numpy as np, cv2; bpy.ops.wm.open_mainfile(filepath='/tmp/shoe.blend'); import render as R
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); R.studio(); only = sys.argv[2:]
def save(name, W, H, q=88, n=44):
    f = f'/tmp/r_{name}.png'; R.shoot(f, n); from PIL import Image; im = Image.open(f); im.save(f'{OUT}/{name}.webp', quality=q, method=6); print('done', name, flush=True)
V = dict(phi=1.42, th=.26, d=5.6, t=np.array([-.02, .515, 0]), lens_fov=.302, W=1280, H=640)
def hold(fn):
    for o in bpy.data.objects: o.is_holdout = bool('group' in o and fn(o['group']))
def unseen(on):      # the sole still casts its shadow and light, but the camera does not see it
    for o in bpy.data.objects:
        if o.get('group', '').startswith('Sole_'): o.visible_camera = not on
want = lambda n: not only or n in only
for m in ('white', 'black', 'beige'):
    if want('layers'): R.dress(m); R.pose('Court'); unseen(True); R.cam(**V); save(f'upper-{m}', 0, 0); unseen(False)
R.dress('white')
if want('layers'):
    for s in ('Court', 'Runner', 'Trail'): R.pose(s); hold(lambda g: g in ('Upper', 'Button')); R.cam(**V); save(f'sole-{s.lower()}', 0, 0)
hold(lambda g: False)
if want('alone'):
    R.pose('Court', upper=True); [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.get('group', '').startswith('Sole_')]; R.cam(1.3, .4, 5.6, np.array([0, .62, 0]), .37, 900, 560); save('alone-upper', 0, 0)
    for s in ('Court', 'Runner', 'Trail'): R.pose(s, upper=False); R.cam(1.15, .4, 5.6, np.array([0, .12, 0]), .272, 900, 420); save(f'alone-{s.lower()}', 0, 0)
if want('details'):
    R.dress('black'); R.pose('Runner'); R.cam(1.36, -.30, 2.3, np.array([-.86, .46, .1]), .42, 1200, 900); save('detail-button', 0, 0)
    R.dress('white'); R.pose('Court'); R.cam(.62, .75, 3.4, np.array([.25, .55, 0]), .42, 1200, 900); save('detail-laces', 0, 0)
    R.pose('Court'); R.cam(1.4, .12, 2.1, np.array([.05, .46, .2]), .36, 1200, 900); save('detail-s', 0, 0)
if want('engraved'):      # low side lamps, so the light catches the edge of every S
    a, b = R.area((-3.2, -2.6, -1.1), (0, 0, 0), (.6, 3), 230), R.area((2.6, 2.4, -2.6), (0, 0, 0), (1.5, 2), 120, '#cdb4ff'); R.dress('white'); R.pose('Court'); R.cam(2.86, .0, 6.0, np.array([.02, .05, -.02]), .222, 1800, 760); save('detail-engraved', 0, 0, 86, 56)
if want('teardown'):
    R.dress('beige'); R.pose('Runner', 1.); R.cam(1.2, .5, 8.6, np.array([0, .55, 0]), .40, 1200, 1200); save('detail-teardown', 0, 0)
