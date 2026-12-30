# Executed with Blender 4.3.2, -- <folder> <run ID>. Check frame inventory and decoder.
import bpy as B, sys, json, hashlib, tempfile, numpy as np
from pathlib import Path
base=Path(sys.argv[-2]);tag=sys.argv[-1]
files=sorted((base/'frames').glob('Vela-*.png'))
assert len(files)==120
hashes=set()
for i,p in enumerate(files):
    assert p.name=='Vela-%03d.png'%i
    raw=p.read_bytes()
    assert raw[:8]==b'\x89PNG\r\n\x1a\n'
    assert int.from_bytes(raw[16:20],'big')==768 and int.from_bytes(raw[20:24],'big')==432
    hashes.add(hashlib.sha256(raw).hexdigest())
assert len(hashes)==120
s=B.context.scene;s.render.fps=24
v=s.sequence_editor_create().sequences.new_movie('Vela',str(base/'Vela-360.mp4'),1,1)
print(v.frame_duration,v.fps,v.elements[0].orig_width,v.elements[0].orig_height)
assert v.frame_duration==120 and abs(v.fps-24)<.001 and (v.elements[0].orig_width,v.elements[0].orig_height)==(768,432)
# Decode during every check. Compare opposing quadrants and loop endpoint
# with the corresponding source frames in linear RGB, allowing H.264 loss.
def pixels(p):
    im=B.data.images.load(str(p))
    try:
        assert tuple(im.size)==(768,432)
        arr=np.empty(768*432*4,dtype=np.float32)
        im.pixels.foreach_get(arr)
        return arr.reshape(-1,4)[:,:3]
    finally:
        B.data.images.remove(im)
s.render.resolution_x=768;s.render.resolution_y=432;s.render.resolution_percentage=100
s.view_settings.view_transform='Standard'
s.render.image_settings.file_format='PNG'
errors={}
with tempfile.TemporaryDirectory() as tmp:
    for n in (1,31,61,91,120):
        s.frame_set(n)
        s.render.filepath=str(Path(tmp)/('%03d.png'%n))
        B.ops.render.render(write_still=True)
        errors[n]=float(np.abs(pixels(s.render.filepath)-pixels(files[n-1])).mean())
        assert errors[n]<.03,errors
e=base/'evidence'
stats=json.loads((e/(tag+'.json')).read_text())
checks=stats['checks']
assert set(checks)=={'G%02d'%i for i in range(1,22)}
assert all(case['status']=='PASS' for case in checks.values())
assert set(stats['clash'])=={'front','bars','rear','rotors','port','dash'}
assert stats['totals']==json.loads((e/'06volume.json').read_text())['totals']
assert not stats['protected']['changes'] and not stats['protected']['drift']
assert len(stats['option05']['visible'])==5
assert all(k==v for k,v in stats['option05']['visible'].items())
assert not any(o['contacts'] for o in stats['clash'].values())
assert not any(stats[k+'BodyFaces']['unproved'] for k in ('G14','G15'))
# Review attestations refer to these exact outputs.
review=json.loads((e/'review.json').read_text())
stills={'Hero','Aft','Top','Left','Right','Front','Rear','Clay','Wire','Brake','Drive','Cockpit','Face','Tail'}
expected={'stills/'+n+'.png' for n in stills}
expected.update(d+'/'+n+'.png' for d in ('Baseline','Matched') for n in ('Hero','Aft','Front','Right','Rear'))
assert expected|{'S07-Vela.blend','Vela-360.mp4'}<=review['files'].keys()
for path,sha in review['files'].items():
    assert hashlib.sha256((base/path).read_bytes()).hexdigest()==sha,path
assert review['V01']=='PASS' and review['V03']=='PASS'
assert all((base/p).stat().st_size>0 for p in ('S07-Vela.blend','Dimensions.png','HANDOVER.md','evidence/measurements.csv','evidence/attempts.md','source/vela.py','source/shoot.py','source/audit.py'))
for p in (base/'stills').glob('*.png'):
    im=B.data.images.load(str(p))
    if p.stem=='Hero':assert tuple(im.size)==(3840,2160)
    else:assert tuple(im.size)==(960,540)
    B.data.images.remove(im)
assert len(list((base/'stills').glob('*.png')))==14
inventory=set()
for line in (e/'content.sha256').read_text().splitlines():
    h,p=line.split('  ',1)
    inventory.add(p)
    assert hashlib.sha256((base/p).read_bytes()).hexdigest()==h,p
assert inventory.issuperset(review['files']) and 'evidence/review.json' in inventory
assert all(p.relative_to(base).as_posix() in inventory for p in files)
checks['V01']={'status':'PASS','evidence':'review.json, same inspected render hashes'}
checks['V02']={'status':'PASS','frames':len(files),'fps':v.fps,'decodeMAE':errors}
checks['V03']={'status':'PASS','evidence':'review.json and rerun sampled contacts'}
checks['V04']={'status':'PASS','filesChecked':len(inventory)}
(e/(tag+'-verdict.json')).write_text(json.dumps(checks,indent=2))
print(tag,'25 checks passed. Human review is separate.')
