"""Blender 4.3 background analysis of post-skinning runtime geometry in bike space.
-- <motion folder>. Broad counts indicate overlapping triangle pairs, not penetration depth.
"""
from pathlib import Path
import sys,json,math
from collections import Counter
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree

folder=Path(sys.argv[-1])
read=lambda name:json.loads((folder/(name+'.json')).read_text())
source=read('mesh')
def tris(a):
    return list(zip(a[::3],a[1::3],a[2::3]))
skin=tris(source['skin'])
groups=source['groups']
segments={i:k for k,ids in groups.items() for i in ids}
tags=[Counter(segments[i] for i in f).most_common(1)[0][0] for f in skin]
parts=source['parts']
trees=[BVHTree.FromPolygons(p['vertices'],tris(p['indices']),all_triangles=True) for p in parts]
def distance(v,a,b):
    d=b-a
    return (v-(a+d*max(0,min(1,(v-a).dot(d)/d.length_squared)))).length

def check(pose):
    verts=[Vector(v) for v in pose['skin']]
    body=BVHTree.FromPolygons(verts,skin,all_triangles=True)
    row={'tick':pose['tick']}
    cross=Counter()
    matrices=[Matrix([m[i:i+4] for i in range(0,16,4)]).transposed() for m in pose['parts']]
    for p,mat in zip(parts,matrices):
        # All thirty assemblies, including steering, wheel travel and suspension.
        mesh=BVHTree.FromPolygons([mat@Vector(v) for v in p['vertices']],tris(p['indices']),all_triangles=True)
        for i,j in body.overlap(mesh):
            cross[tags[i]+'/'+p['name']]+=1
    row['pairs']=sum(cross.values())
    row['overlap']=dict(cross.most_common())
    def near(label,region,part):
        index=next(i for i,p in enumerate(parts) if p['name']==part)
        inv=matrices[index].inverted()
        row[label]=1000*min(trees[index].find_nearest(inv@verts[i])[3] for i in region)
    near('seatMm',groups['Pelvis'],'Body_Seat')
    for side,s,centre in zip(['L','R'],[1,-1],pose['bars']):
        bar=Vector(centre)
        # Use the actual steering transform rather than a fixed unturned cylinder.
        turn=next(i for i,p in enumerate(parts) if p['name']=='Steer_Trim')
        axis=matrices[turn].to_quaternion()@Vector((s*.907,0,-.42)).normalized()
        boot=groups[side+'_Foot']+groups[side+'_Toe0']
        hand=groups[side+'_Hand']
        digits=[i for k,g in groups.items() if k.startswith(side+'_Finger') for i in g]
        near(side+'GloveTrimMm',hand+digits,'Steer_Trim')
        # Approximate finite grip, peg cylinders from author dimensions. Signed radial
        # offsets count only vertices within each shaft length. Caps and ribs excluded.
        for label,region,centre,direction,radius,half in (
            ('Palm',hand,bar,axis,.016,.061),
            ('Digits',digits,bar,axis,.016,.061),
            ('Boot',boot,Vector((s*.219,.375,-.2665)),Vector((s,0,0)),.011,.044)):
            values=[1000*(distance(verts[i],centre-direction*half,centre+direction*half)-radius)
                    for i in region if abs((verts[i]-centre).dot(direction))<=half]
            row[side+label+'RadialMm']=min(values) if values else None
            row[side+label+'Inside']=sum(v<0 for v in values)
    return row
results={}
for name in ('drive','sharp','shift','impact-left'):
    result=[check(p) for p in read(name+'-poses')]
    results[name]=result
    print(name,len(result),'samples',max(r['pairs'] for r in result),'max crossing pairs',flush=True)
(folder/'surfaces.json').write_text(json.dumps(results,indent=1)+'\n')
