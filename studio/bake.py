"""Bakes soft shadows (ambient occlusion) into the light web model and writes it out for the packer.
WHY: a phone cannot trace light rays. So Blender does it once, and the result is stored on the model."""
import os; os.environ['WEB'] = '1'
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); __file__ = os.path.abspath(__file__)
exec(open(os.path.join(os.path.dirname(__file__), 'build.py')).read())
import json
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 160
w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = .55
dm = bpy.data.materials.new('d')
for o in OBJ.values(): o.data.materials.append(dm); a = o.data.color_attributes.new('AO', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; o.data.color_attributes.render_color_index = 0
groups = [('Upper', 'Button'), ('Connector',), ('Sole_Court',), ('Sole_Runner',), ('Sole_Trail',)]
for g in groups:
    for o in OBJ.values(): o.hide_render = not (o['group'] in g or (g[0] == 'Upper' and o.name == 'Court_Body'))
    for o in OBJ.values():
        if o['group'] not in g: continue
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
out_, blob = [], bytearray()
def push(a): off = len(blob); blob.extend(a.tobytes()); return [off, a.size]
for n, o in OBJ.items():
    me = o.data; nv = len(me.vertices); me.calc_loop_triangles(); T3 = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T3)
    co = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); nn = NRM.get(n)
    if nn is None: nn = np.empty(nv * 3); me.vertex_normals.foreach_get('vector', nn); nn = nn.reshape(-1, 3)
    c = np.empty(nv * 4, np.float32); me.color_attributes['AO'].data.foreach_get('color', c); ao = c.reshape(-1, 4)[:, 0]
    yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1).astype(np.float32); uv = UVS.get(n); e = o.rotation_euler.z; l = o.location
    out_.append(dict(name=n, group=o['group'], mat=o['mat'], pos=push(yup(co)), nor=push(yup(nn)), ao=push(ao.astype(np.float32)), uv=None if uv is None else push(np.asarray(uv, np.float32)), idx=push(T3), loc=[l.x, l.z, -l.y], rot=float(e), dir=list(o['dir']) if 'dir' in o else None))
json.dump(out_, open('/tmp/shoe.json', 'w')); open('/tmp/shoe.bin', 'wb').write(blob); print('VERTS', sum(len(o.data.vertices) for o in OBJ.values()), 'AO mean', {d['name']: round(float(np.frombuffer(blob, np.float32, d['ao'][1], d['ao'][0]).mean()), 2) for d in out_})
