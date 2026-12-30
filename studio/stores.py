"""Three concept stores, one for each colour mode. Usage: python stores.py <out> <scale> <samples> [names]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, mathutils; bpy.ops.wm.open_mainfile(filepath='/tmp/shoe.blend'); import render as R, smark
from mathutils import Matrix as Mx
OUT, K, N, only = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; os.makedirs(OUT, exist_ok=True)
SHOE = [o for o in bpy.data.objects if 'group' in o]; FLOOR, WALL = -1.15, 3.1
STORES = dict(nanganallur=dict(mode='black', sole='Court', room='#c6ff00', plinth='#0c0c0e', s=('#0c0c0e', '#ffffff'), wall=['Court', 'Runner', 'Trail', 'Court'], power=.62),
              nungambakkam=dict(mode='white', sole='Runner', room='#8a45f5', plinth='#f4f2ee', s=('#ffffff', '#c6ff00'), wall=['Trail', 'Court', 'Runner', 'Trail'], power=1.0),
              bengaluru=dict(mode='beige', sole='Trail', room='#1b1b1f', plinth='#c6ff00', s=('#e2d2b6', '#c6ff00'), wall=['Runner', 'Trail', 'Court', 'Runner'], power=1.15))
def put(o, m, name=None): o.data.materials.clear(); o.data.materials.append(m); o['store'] = 1; return o
def mesh(name, v, f, m): d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); return put(o, m)
def room(col):          # floor and wall in one sweep, with a soft bend
    p = [(-14, FLOOR)] + [(WALL - .8 + .8 * math.sin(a), FLOOR + .8 - .8 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 14)] + [(WALL, 9)]
    v = [(x, y, z) for y, z in p for x in (-14, 14)]; o = mesh('Room', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(p) - 1)], R.M('Room', col, .62)); [setattr(q, 'use_smooth', True) for q in o.data.polygons]
def disc(r, z0, z1, m, x=0, y=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = put(bpy.context.object, m); b = o.modifiers.new('b', 'BEVEL'); b.width = .025; b.segments = 4; b.limit_method = 'ANGLE'; [setattr(q, 'use_smooth', len(q.vertices) == 4) for q in o.data.polygons]; return o
def box(x, y, z, w, d, h, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (w, d, h); return put(o, m)
def letter(w, x, z, h, m, depth=.16):
    p = smark.half(w); n = len(p); v = [(x + a * h, WALL - .12 - depth, z + b * h) for a, b in p] + [(x + a * h, WALL - .12, z + b * h) for a, b in p]; k = n // 2
    f = [(i, i + 1, n - 2 - i, n - 1 - i) for i in range(k - 1)]; mesh('S', v, f + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], m)
def hang(sole, x, z, s):  # a sole on the wall, tread facing you, toe up
    T = Mx.Translation((x, WALL - .30, z)) @ Mx.Rotation(-math.pi / 2, 4, 'Y') @ Mx.Rotation(-math.pi / 2, 4, 'X') @ Mx.Scale(s, 4)
    for o in SHOE:
        if o['group'] == f'Sole_{sole}': c = o.copy(); del c['group']; c['store'] = 1; bpy.context.collection.objects.link(c); c.matrix_world = T @ BASE[o.name]; c.hide_render = False
bpy.context.view_layer.update(); BASE = {o.name: o.matrix_world.copy() for o in SHOE}
def light(p, warm='#fff4e8'):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = .22 * p
    for a in (((-1.6, -3.4, 5.2), (0, 0, .3), (3.4, 1.6), 420, warm), ((-5.5, -2.5, 2.4), (0, 0, .5), (1.2, 3.5), 170, '#ffffff'), ((4.6, .8, 3.4), (0, 0, .5), (1.4, 2.4), 190, '#ffffff'), ((0, .4, 6.2), (0, WALL, 1.6), (9, 1), 420, warm)): o = R.area(*a[:3], a[3] * p, a[4]); o['store'] = 1; o.visible_camera = False
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04; s.cycles.max_bounces = 5; s.render.film_transparent = False; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = -.12
for name, c in STORES.items():
    if only and name not in only: continue
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if 'store' in o]
    R.dress(c['mode']); R.pose(c['sole']); room(c['room']); light(c['power'])
    disc(2.05, FLOOR, -.03, R.M('Plinth', c['plinth'], .35, coat=.3)); disc(2.4, FLOOR, FLOOR + .16, R.M('Step', c['plinth'], .35, coat=.3))
    a, b = (R.M(f's{i}', h, .3, coat=.4, emit=.5 if h == '#c6ff00' else 0) for i, h in enumerate(c['s'])); letter(0, .30, 2.40, 1.55, a); letter(1, .30, 2.40, 1.55, b)
    for i, q in enumerate(c['wall']):
        x = (-3.75, -2.5, 3.1, 4.35)[i]; hang(q, x, 1.55, .78)
        box(x, WALL - .03, 1.55, 1.12, .05, 3.0, R.M('Panel', '#0c0c0e' if name != 'bengaluru' else '#3a322a', .5))
    R.cam(1.40, .20, 13.2, np.array([.10, 1.02, 0]), .385, int(1500 * K), int(1050 * K)); f = f'/tmp/store_{name}.png'; R.shoot(f, N)
    from PIL import Image; im = Image.open(f).convert('RGB'); im.save(f'{OUT}/store-{name}.webp', quality=84, method=6); print('done', name, flush=True)
