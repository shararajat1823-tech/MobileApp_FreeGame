"""Blender 4.3.2 background only. Open S07-Vela.blend and run -- <empty folder> A|B|C.
Reopen the result with the same script and -- <folder> check or render.
No runtime export. All dimensions are metres. Reuse the Vela closed-surface helpers.
"""
from pathlib import Path
import ast, bpy as B, bmesh, sys, json, math, hashlib
from mathutils import Vector as V
from math import pi, tau, sin, cos

out, key = sys.argv[-2:]
out = Path(out).resolve()
S = B.context.scene
O = S.objects
assert B.app.background and B.data.filepath and 'Brow' in O
nose = O['Brow'].users_collection[0]
assert nose.name.startswith('42 ')

def signatures():
    """Hash evaluated vertices, connectivity, materials, parents and transforms."""
    import numpy as np
    dg = B.context.evaluated_depsgraph_get()
    frozen = {}
    for o in S.objects:
        if o in nose.objects.values() or o.type not in {'EMPTY','MESH'}:
            continue
        h = hashlib.sha256(str((o.parent and o.parent.name, [list(r) for r in o.matrix_world])).encode())
        if o.type == 'MESH':
            ev = o.evaluated_get(dg)
            m = ev.to_mesh()
            h.update(str([mt.name for mt in m.materials]).encode())
            for group, field, stride, dtype in [(m.vertices,'co',3,'f'),(m.loops,'vertex_index',1,'i'),(m.polygons,'loop_total',1,'i')]:
                data = np.empty(len(group)*stride,dtype=dtype)
                group.foreach_get(field,data)
                h.update(data.tobytes())
            ev.to_mesh_clear()
        frozen[o.name] = h.hexdigest()
    assert len(frozen) > 1500
    return frozen

if key == 'check':
    frozen = json.loads((out/'locked.json').read_text())
    fresh = signatures()
    assert frozen == fresh, [n for n in frozen if fresh.get(n)!=frozen[n]][:10]
    print('REOPEN LOCK',len(fresh),S['Design'])
elif key == 'render':
    # Same lens, aim, light rig, framing and exposure across all three design studies.
    cam = S.camera
    r = S.render
    r.resolution_percentage = 100
    S.cycles.samples = 12
    S.cycles.max_bounces = 4
    S.cycles.use_denoising = True
    poses = {
        'Front': ((3.46,0,.94),(1.38,0,.90),82,0,1000,780),
        'Side': ((.709,-5,.56),(.709,0,.56),70,2.40,1152,648),
        'ThreeQuarter': ((3.5,-3.73,1.42),(.737,0,.55),68,0,1152,648),
        'Detail': ((2.63,-1.42,1.20),(1.34,0,.875),84,0,1000,780)
    }
    for name,(loc,aim,lens,span,w,h) in poses.items():
        cam.location=loc
        cam.rotation_euler=(V(aim)-V(loc)).to_track_quat('-Z','Y').to_euler()
        cam.data.type='ORTHO' if span else 'PERSP'
        cam.data.ortho_scale=span or 2.5
        cam.data.lens=lens
        O['Ground'].hide_render=name in ('Front','Side','Detail')
        r.resolution_x=w
        r.resolution_y=h
        r.filepath=str(out/(name+'.png'))
        B.ops.render.render(write_still=True)
    (out/'cameras.json').write_text(json.dumps(poses))
else:
    assert key in ('A','B','C') and S['Design']=='Vela revision 06 / Option 05'
    idx = 'ABC'.index(key)
    out.mkdir(parents=True,exist_ok=True)
    assert not (out/'Vela.blend').exists()
    frozen = signatures()
    (out/'locked.json').write_text(json.dumps(frozen))
    base = Path(__file__).with_name('vela.py')
    tree = ast.parse(base.read_text(encoding='utf8'))
    # Import the shared primitives without executing the factory startup script.
    tree.body = [f for f in tree.body if isinstance(f,ast.FunctionDef) and
                 f.name in ('new','attach','mesh','skin','rod','folded')]
    exec(compile(tree,str(base),'exec'))
    parent = O['Brow'].parent
    coll = nose
    def material(id):
        return next(m for m in B.data.materials if m.name.startswith('%02d |'%id))
    red, ruby, black, ivory, titanium, dark, lamp, weave = map(material,(1,2,3,4,6,13,17,20))
    # Crease the optical folds. Keep the original rim and chassis attachment points.
    m = O['Windscreen'].data
    assert len(m.vertices)==126
    crease = m.attributes.get('crease_edge') or m.attributes.new('crease_edge','FLOAT','EDGE')
    for e in m.edges:
        a,b=e.vertices
        if abs(a-b)==18 and a%18 in (2,4,6,11,13,15):
            crease.data[e.index].value=(.68,.83,.78)[idx]
    for v in m.vertices:
        row, col=divmod(v.index,18)
        ridge=abs(min(col,17-col)-4)
        if row in (2,3,4,5,6) and ridge<=2:
            w=(0,0,.6,1,1,.55,.4)[row]
            v.co.x+=w*((.013,.002,-.007),(.019,-.009,-.014),(.006,.004,.016))[idx][ridge]
            v.co.z+=w*((.012,.005,0),(.024,.010,0),(.004,.001,.012))[idx][ridge]
    m.update()
    # Re-section the red centre, shoulder and chine. Do not change the bar clearances.
    brow=O['Brow']
    for v in brow.data.vertices:
        x,y,z=v.co
        u=abs(y)
        if u<.04 and x>1.42:
            t=1 if u<.01 else .54
            v.co.x+=t*(.035,.008,.026)[idx]
            v.co.z+=t*(-.014,.009,-.007)[idx]
        elif .11<u<.23 and x>1.34:
            v.co.x+=(.002,.039,.014)[idx]
            v.co.z+=(.001,.010,.006)[idx]
        elif u>.24:
            v.co.y*=(1.01,1.05,1.025)[idx]
    brow.data.update()
    # Independent lamp and dark pocket stations, common optical witness at y=168 mm.
    cuts=[
        [(.016,1.620,.744,.0007),(.042,1.593,.759,.0015),(.085,1.543,.785,.0034),
         (.168,1.436,.837,.005),(.211,1.379,.865,.0038),(.242,1.317,.897,.0009)],
        [(.016,1.604,.754,.001),(.042,1.588,.768,.002),(.085,1.558,.790,.004),
         (.168,1.486,.837,.0048),(.211,1.431,.869,.004),(.249,1.330,.899,.001)],
        [(.016,1.610,.749,.001),(.042,1.593,.762,.001),(.085,1.553,.785,.003),
         (.168,1.462,.837,.0055),(.211,1.412,.855,.005),(.244,1.338,.895,.001)]][idx]
    for o in list(nose.objects):
        if o.name.startswith(('Light guide','Running recess')):
            B.data.objects.remove(o,do_unlink=True)
    def vane(label, path, mt, depth=.012, bevel=.0007):
        # A closed 4-sided light pipe, panel or vane with nonzero trailing thickness.
        return folded(label,[(y,[(x,z-h),(x,z+h),(x-depth,z+h),(x-depth,z-h)])
                             for y,x,z,h in path],mt,bevel,s)
    for s in [-1,1]:
        folded('Running recess',[(y,[(x,z+.003),(x-.009,z+.021),(x-.067,z+.04),
                (x-.060,z-.033),(x-.036,z-.046),(x-.003,z-.013)]) for y,x,z,h in cuts],black,.0016,s)
        vane('Light guide',[(y,x+.002,z,h) for y,x,z,h in cuts[1:]],lamp)
        if key=='B':
            vane('Intake liner.DRL',[(y,x-.001,z-.010,h*.54) for y,x,z,h in cuts[2:]],lamp)
        # The cheek duct is built as a recessed floor with separate upper/lower
        # returns. Land each lip in the running recess or the existing wing root.
        openings=[
            [(.079,1.539,.752,.003),(.148,1.467,.769,.025),(.210,1.389,.792,.038),(.234,1.34,.824,.006)],
            [(.046,1.59,.745,.005),(.111,1.531,.753,.025),(.177,1.472,.762,.042),(.225,1.375,.787,.019)],
            [(.094,1.543,.758,.005),(.146,1.492,.777,.036),(.211,1.401,.782,.046),(.243,1.33,.813,.009)]][idx]
        vane('Intake liner.Throat',openings,dark,.039,.0011)
        for sign in (-1,1):
            vane('Intake liner.Return',[(y,x+.012,z+sign*h,.003 if j in (0,3) else .004)
                for j,(y,x,z,h) in enumerate(openings)],weave if sign>0 else (red,weave,ivory)[idx],.042)
        for d in ((0,),(-.48,0,.48),(-.30,.30))[idx]:
            vane('Intake liner.Vane',[(y,x+.005,z+d*h,.00155) for y,x,z,h in openings],titanium)
        # End fences and leading edges follow three intentionally different wing plans.
        wing=next(o for o in nose.objects if o.name.startswith('Winglet') and o.data.vertices[-1].co.y*s>0)
        for v in wing.data.vertices:
            u=abs(v.co.y)
            if u<.01:
                v.co.x+=(.032,.009,.026)[idx]
                v.co.z+=(-.014,.006,-.006)[idx]
            if u>.18:
                v.co.y*=(1.025,1.075,1.11)[idx]
                v.co.x+=(.006,.038,.017)[idx]
                v.co.z+=(.011,-.003,.023)[idx]
        wing.data.update()
        if key=='A':
            vane('Brow.Apex',[(.008,1.651,.761,.001),(.039,1.607,.795,.002),
                (.10,1.537,.84,.001),(.14,1.48,.872,.0008)],ruby,.017)
        if key=='B':
            folded('Winglet'+'_end',[(.259,[(1.412,.692),(1.388,.725),(1.296,.763),(1.287,.714),(1.356,.689)]),
                (.273,[(1.389,.692),(1.365,.721),(1.295,.746),(1.288,.707),(1.351,.69)])],red,.0013,s).name='Intake liner.Fence'+str(s)
            vane('Intake liner.Lower',[(.078,1.519,.729,.003),(.196,1.46,.672,.003),
                 (.263,1.378,.690,.003)],weave,.091,.0012)
        if key=='C':
            vane('Intake liner.Hook',[(.191,1.429,.803,.0008),(.211,1.413,.821,.0024),
                (.235,1.365,.884,.0018)],lamp)
            vane('Intake liner.Flank',[(.217,1.404,.765,.002),(.251,1.357,.798,.034),
                (.264,1.299,.842,.039),(.278,1.264,.907,.003)],red,.050,.0014)
            vane('Intake liner.Seam',[(.222,1.403,.769,.001),(.252,1.359,.812,.004),
                (.265,1.301,.861,.003),(.278,1.266,.907,.001)],ivory,.016)
    S['Design']='07-N '+key+' / '+('Lance','Twin blade','Corsair')[idx]
    B.context.view_layer.update()
    assert signatures()==frozen
    B.context.preferences.filepaths.save_version=0
    # Capture the same pre-save census used by audit.py for independent reopen checks.
    study=False
    text=base.read_text(encoding='utf8')
    exec(text[text.index('if not study:\n    rest='):text.index("print('MODELED'")])
    B.ops.wm.save_as_mainfile(filepath=str(out/'Vela.blend'),compress=True)
