"""Export a mobile GLB from the editable Vela motorcycle. Blender 4.3.2, background only."""
import base64, bpy, collections, gzip, hashlib, json, struct, sys
from pathlib import Path

if not bpy.app.background or not bpy.data.filepath:
    raise RuntimeError("Open S07-Vela.blend in a new Blender background process")
out = Path(sys.argv[sys.argv.index('--')+1])
design = bpy.context.scene['Design']
lance = design == '07-N A / Lance'
if lance:
    assert bpy.data.objects.get('Brow.Apex') and bpy.data.objects.get('Intake liner.Throat')
elif design != 'Vela revision 06 / Option 05':
    raise ValueError("Unsupported Vela design: "+design)
parents = {'wheel_front':'Front', 'wheel_rear':'Rear', 'steer':'Steer',
           'swingarm':'Arm', 'fork_slide':'Slide'}
root = bpy.data.objects['seat'].parent
assert abs(bpy.data.objects['wheel_front'].matrix_world.translation.x - 1.445) < .0001
assert bpy.data.objects.get('Blade tail') and bpy.data.objects.get('Brow')

# Batch by moving part and finish. Tiny fasteners and polishing grooves disappear
# at riding distance. Preserve the wheel, tank, light and folded panel contours.
groups = collections.defaultdict(list)
skip = ('Cover bolt washer','Cover bolt socket','Brake score','Face relief','Bead relief',
        'Sidewall emboss','Pin recess','Hub bolt washer','Hub bolt socket','Pin.')
for ob in bpy.context.scene.objects:
    if ob.type != 'MESH' or not ob.parent or ob.name.startswith(skip) or ob.name == 'Pin':
        continue
    parent = 'Body' if ob.parent == root else parents[ob.parent.name]
    mid = int(ob.active_material.name[:2])
    name = ob.name
    hero = mid in (1,2,4,14,17,18,19,20) and parent == 'Body' and not name.startswith('TFT')
    for mod in ob.modifiers:
        if mod.type == 'SUBSURF':
            mod.levels = min(mod.levels, 2 if hero else 1)
        elif mod.type == 'BEVEL':
            mod.segments = 1
            mod.show_viewport = hero or (parent=='Body' and mod.width >= .002)
        elif mod.type == 'WEIGHTED_NORMAL':
            mod.show_viewport = hero
    ratio = .7 if hero else .38
    if name.endswith(' tyre'): ratio = .50
    if name.startswith(('Tank scallop','Header','Roller','Link','Rim stripe','Screen rail','Grip rib')): ratio = .22
    if name.startswith(('Cover bolt','Floating button','Hub bolt')): ratio = .16
    if mid in (17,18) or name.startswith(('Brow','Blade tail','Running','Ram cheek')): ratio = 1.
    if lance and name.startswith(('Intake liner.', 'Winglet')): ratio = 1.
    if ratio < 1. and (len(ob.data.polygons)>24 or ob.modifiers):
        dec = ob.modifiers.new('Ride reduction', 'DECIMATE')
        dec.ratio = ratio
        dec.use_collapse_triangulate = True
    key = {1:'Paint',2:'Welt',10:'Forged',11:'Grip',14:'Seat',17:'Lamp',18:'Brake',19:'Glass'}.get(mid)
    if not key:
        key = 'Metal' if mid in (5,6,7,8,9,15) else 'Trim'
    if name == 'Silencer': key = 'Ti'
    if key == 'Paint' and parent != 'Body': key = 'Lip'
    groups[(parent,key)].append(ob)

# Keep millimetre precision at low memory cost and preserve split normals.
glb = dict(asset={'version':'2.0','generator':'GameWePlay Vela Lance' if lance else 'GameWePlay Vela 06'}, scene=0,
           scenes=[dict(name='Vela_Lance' if lance else 'Vela_05',nodes=[])],nodes=[],meshes=[],materials=[],
           accessors=[],bufferViews=[],extensionsUsed=['KHR_mesh_quantization'],
           extensionsRequired=['KHR_mesh_quantization'])
data = bytearray()
def accessor(raw, kind, component, size, **extra):
    data.extend(bytes(-len(data)%4))
    glb['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(raw), **({'byteStride':4} if size==4 else {})))
    data.extend(raw)
    glb['accessors'].append(dict(bufferView=len(glb['bufferViews'])-1,componentType=component,
                               count=len(raw)//size,type=kind,**extra))
    return len(glb['accessors']) - 1

def finish(key, material):
    metal,rough = {'Metal':(.7,.32),'Trim':(.23,.39),'Paint':(.24,.22),
                   'Grip':(.04,.64),'Glass':(.36,.17)}.get(key,(material.metallic,material.roughness))
    pbr = dict(metallicFactor=metal,roughnessFactor=rough)
    if key not in ('Metal','Trim'):
        pbr['baseColorFactor'] = list(material.diffuse_color)
    mat = dict(name='Paint' if key == 'Lip' else key,pbrMetallicRoughness=pbr)
    if key == 'Lamp': mat['emissiveFactor'] = [.72,.93,1]
    if key == 'Brake': mat['emissiveFactor'] = [1,.008,.002]
    glb['materials'].append(mat)
    return len(glb['materials'])-1

dg = bpy.context.evaluated_depsgraph_get()
counts = {}
for (parent,key),objects in sorted(groups.items()):
    pos,normal,colors,indices = (bytearray() for _ in range(4))
    ids = {}
    name = parent+'_'+key
    for ob in objects:
        ev = ob.evaluated_get(dg)
        mesh = ev.data
        transform = ev.matrix_world
        rot = transform.to_3x3().inverted().transposed()
        color = bytes(round(v*255) for v in ob.active_material.diffuse_color[:3])
        vertices = []
        for v in mesh.vertices:
            x,y,z = transform @ v.co
            vertices.append(tuple(round(c*16384)/16384 for c in (y,z,x-.7225)))
        lookup = []
        for loop,n in zip(mesh.loops,mesh.corner_normals):
            point = vertices[loop.vertex_index]
            x,y,z = (rot @ n.vector).normalized()
            axis = tuple(round(c*127) for c in (y,z,x))
            sig = point,axis,color
            if sig not in ids:
                ids[sig] = len(ids)
                pos.extend(struct.pack('<3f',*point))
                normal.extend(struct.pack('<3bx',*axis))
                colors.extend(color+b'\xff')
            lookup.append(ids[sig])
        for face in mesh.loop_triangles:
            tri = [lookup[k] for k in face.loops]
            if len(set(tri)) == 3: indices.extend(struct.pack('<3H',*tri))
    assert 0 < len(ids) < 65536 and indices and len(indices)%6 == 0
    axes = list(zip(*(k[0] for k in ids)))
    attrs = dict(POSITION=accessor(pos,'VEC3',5126,12,min=list(map(min,axes)),max=list(map(max,axes))),
                 NORMAL=accessor(normal,'VEC3',5120,4,normalized=True))
    if key in ('Metal','Trim'):
        attrs['COLOR_0'] = accessor(colors,'VEC4',5121,4,normalized=True)
    prim = dict(attributes=attrs,indices=accessor(indices,'SCALAR',5123,2),
                material=finish(key,objects[0].active_material))
    glb['scenes'][0]['nodes'].append(len(glb['nodes']))
    glb['nodes'].append(dict(name=name,mesh=len(glb['meshes'])))
    glb['meshes'].append(dict(name=name,primitives=[prim]))
    counts[name] = len(indices)//6

assert {'Front_Grip','Front_Forged','Rear_Grip','Body_Ti','Body_Glass','Body_Brake','Body_Paint','Body_Lamp'} <= counts.keys()
data.extend(bytes(-len(data)%4))
glb['buffers'] = [{'byteLength':len(data)}]
header = json.dumps(glb,separators=(',',':'),allow_nan=False).encode()
header += b' ' * (-len(header)%4)
payload = struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),len(header),b'JSON')
payload += header + struct.pack('<I4s',len(data),b'BIN\0') + data
label = 'Vela / A / Lance' if lance else 'Vela 06 / Option 05'
text = (f'/* Moto Apex / {label} / GameWePlay. Generated by tools/bike-audit/vela/ride.py */\n'
        ';(window.vxQuayData??={}).vela="'+base64.b64encode(gzip.compress(payload,6,mtime=0)).decode()+'"\n')
print('Parts',counts)
print('Vela',len(counts),'draws',sum(counts.values()),'triangles',len(text),'bytes',
      hashlib.sha256(text.encode()).hexdigest())
assert sum(counts.values()) <= 120000 and len(text) < 2954756
out.write_bytes(text.encode())
