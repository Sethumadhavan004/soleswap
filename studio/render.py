"""Materials, studio light and camera for the path-traced pictures."""
import bpy, sys, os, math, numpy as np, mathutils
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, '..', 'tex')
def hexc(h, a=1): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return [*(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c), a]
MODES = {
 'black': dict(knit='#29292d', leather='#131315', lining='#1a1a1d', lace='#2a2a2f', thread='#4a4a52', clip='#33353b', marktop='#e9eaee'),
 'white': dict(knit='#ecebe6', leather='#f7f6f2', lining='#dcdad4', lace='#f8f7f3', thread='#c9c7c0', clip='#c9ccd4', marktop='#17171a'),
 'beige': dict(knit='#c4aa85', leather='#d8c3a1', lining='#a88f6b', lace='#e2d2b6', thread='#94794f', clip='#a88862', marktop='#1d1813')}
def M(name, col, rough=.5, metal=0, img=None, scale=(1, 1), bump=.0, coat=0, sheen=0, emit=0, dark=0, sss=0, uv='UVMap', paint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; c = hexc(col)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .4
    if sss and 0: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .8, .6); b.inputs['Subsurface Scale'].default_value = .02
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if img:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TEX}/{img}.png', check_existing=True); t.image.colorspace_settings.name = 'Non-Color'
        mp, u = n.new('ShaderNodeMapping'), n.new('ShaderNodeUVMap'); u.uv_map = uv; mp.inputs['Scale'].default_value = (*scale, 1); l.new(u.outputs[0], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = bump; l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
        if dark:
            r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = 1 - dark; r.inputs['To Max'].default_value = 1; r.inputs['From Max'].default_value = .7; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = c
            l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], x.inputs[7]); last = x.outputs[2]
            if paint:
                pt = n.new('ShaderNodeTexImage'); pt.image = bpy.data.images.load(f'{TEX}/{paint}.png', check_existing=True); pt.image.colorspace_settings.name = 'Non-Color'; l.new(mp.outputs[0], pt.inputs[0]); z = n.new('ShaderNodeMix'); z.data_type = 'RGBA'; z.inputs[7].default_value = hexc('#c6ff00'); l.new(pt.outputs[0], z.inputs[0]); l.new(last, z.inputs[6]); last = z.outputs[2]
            l.new(last, b.inputs['Base Color'])
    return m
def materials(mode):
    k = MODES[mode]; w = mode != 'black'
    return {'Knit': M('Knit', k['knit'], .85, img='knit', bump=.006, sheen=.25, dark=.5), 'Lining': M('Lining', k['lining'], .95, img='knit', bump=.004, sheen=.4, dark=.35),
     'Leather': M('Leather', k['leather'], .42, img='leather', scale=(2.2, 2.2), bump=.0035, coat=.06, dark=.10, sss=.15 if w else 0), 'Thread': M('Thread', k['thread'], .7), 'Clip': M('Clip', k['clip'], .2, 1, coat=.5), 'Lace': M('Lace', k['lace'], .8, img='webbing', scale=(1, 1), bump=.003, dark=.25, sheen=.2),
     'Metal': M('Metal', '#c9cbd2', .16, 1), 'MetalDark': M('MetalDark', '#5a5c66', .28, 1), 'Webbing': M('Webbing', '#c6ff00', .7, img='webbing', scale=(2, 1), bump=.004, dark=.3), 'MarkTop': M('MarkTop', k['marktop'], .14, 1 if mode == 'black' else .6, coat=.6), 'Lime': M('Lime', '#c6ff00', .3, coat=.4, emit=.12),
     'Board': M('Board', '#1c1c20', .7), 'Insole': M('Insole', '#26262a' if mode == 'black' else '#d9d6cd', .9, sheen=.4), 'ButtonGlow': M('ButtonGlow', '#c6ff00', .3, emit=.9), 'Carbon': M('Carbon', '#17181b', .3, .35, img='carbon', scale=(11, 4.2), bump=.003, coat=1, dark=.8), 'Violet': M('Violet', '#9b5cff', .22, .5, coat=.7),
     'CourtBody': M('CourtBody', '#f1efe8', .46, sss=.2, coat=.05), 'CourtOut': M('CourtOut', '#e9e7df', .5, img='out_Court', bump=.03, dark=.5, paint='paint_Court'), 'RunnerBody': M('RunnerBody', '#c0f500', .38, sss=.35, coat=.15), 'RunnerOut': M('RunnerOut', '#141417', .5, img='out_Runner', bump=.03, dark=.5), 'TrailBody': M('TrailBody', '#1b1b1e', .55), 'TrailOut': M('TrailOut', '#111113', .6, img='out_Trail', bump=.02), 'TrailLugs': M('TrailLugs', '#9b5cff', .45)}
def dress(mode):
    mt = materials(mode)
    for o in bpy.data.objects:
        if o.type == 'MESH' and 'mat' in o: o.data.materials.clear(); o.data.materials.append(mt[o['mat']])
def area(loc, tgt, size, power, col='#ffffff'):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; d.color = hexc(col)[:3]; o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (mathutils.Vector(tgt) - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
def studio():
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.055, .055, .062, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
    area((-.6, -1.2, 5), (0, 0, .4), (5, 2.2), 260); area((-4.5, -4, 2.2), (0, 0, .5), (1.2, 4), 150); area((4.5, -3.2, 1.4), (0, 0, .5), (2, 2.5), 45, '#fff1e2'); area((3.4, 3.8, 2.2), (0, 0, .6), (1, 4), 170, '#b48cff'); area((-3.8, 3.4, 1.2), (0, 0, .5), (1, 3), 45, '#eaffb0'); area((0, -.5, -3.5), (0, 0, .2), (4, 3), 40)
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05; s.cycles.max_bounces = 4; s.render.film_transparent = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = .25; s.render.use_persistent_data = True
def cam(phi, th, d, t, lens_fov, W, H, roll=0):
    """phi down from the top, th round (0 = outer side), same convention as the website"""
    s = bpy.context.scene; c = s.camera
    if not c: c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera = c
    p = np.array([math.sin(phi) * math.sin(th), math.cos(phi), math.sin(phi) * math.cos(th)]) * d + t; c.location = (p[0], -p[2], p[1]); tg = mathutils.Vector((t[0], -t[2], t[1])); c.rotation_euler = (tg - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.sensor_fit = 'VERTICAL'; c.data.angle = lens_fov; s.render.resolution_x, s.render.resolution_y = W, H
def pose(sole='Court', e=0., upper=True, conn=None, offs=(.86, .20, -.50, -.16)):
    for o in bpy.data.objects:
        if 'group' not in o: continue
        if 'z0' not in o: o['z0'] = o.location.z
        g = o['group']; y = {'Upper': offs[0], 'Button': offs[0], 'Connector': offs[1]}.get(g, offs[2] + (offs[3] if '_Out' in o.name or '_Lugs' in o.name else 0)) * e
        o.location.z = o['z0'] + y; o.hide_render = (g in ('Upper', 'Button') and not upper) or (g == 'Connector' and not (e > 0 if conn is None else conn)) or (g.startswith('Sole_') and g != f'Sole_{sole}')
def shoot(path, samples=64): s = bpy.context.scene; s.cycles.samples = samples; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
