# Run after reopening .blend in a fresh Blender background process.
import bpy as B, bmesh, numpy as np, math, sys, json, hashlib, itertools
from math import cos,sin
from mathutils import Vector as V, Matrix as M
from mathutils.bvhtree import BVHTree
from pathlib import Path
out=Path(sys.argv[-1])
S=B.context.scene;D=B.context.evaluated_depsgraph_get()
obj=S.objects
A=lambda n:obj[n].matrix_world.translation
items=[o for o in obj if o.type in {'CURVE','MESH'} and o.name!='Ground']
points={};faces={};stats={};issues={};links={};results={}
def check(id,ok,data):
    results[id]={'status':'PASS' if ok else 'FAIL','detail':data}
    print(id,results[id]['status'],str(data)[:340],flush=True)
def under(o,n):
    while o:
        if o.name==n:return True
        o=o.parent
    return False
def bounds(p):return np.array((np.min(p,axis=0),np.max(p,axis=0)))
def group(prefix):return [n for n in points if n==prefix or n.startswith(prefix+'.')]
def loc(n):return np.array(A(n))
def cylinderAngle(n):
    p=points[n];v=np.linalg.eigh(np.cov(p.T))[1][:,-1]
    return math.degrees(math.atan2(abs(v[0]),abs(v[2])))
unique={};geo={};bad=[];deg=[];dups=[];mats=[]
tot=np.zeros(6,dtype=int)
for o in items:
    n=o.name
    e=o.evaluated_get(D);m=e.to_mesh()
    p=np.empty(len(m.vertices)*3,dtype=np.float32)
    m.vertices.foreach_get('co',p)
    mat=np.array(o.matrix_world)
    p=p.reshape((-1,3))@mat[:3,:3].T+mat[:3,3]
    points[n]=p;faces[n]=[tuple(q.vertices) for q in m.polygons]
    bm=bmesh.new();bm.from_mesh(m);bm.normal_update()
    volume=bm.calc_volume(signed=True)
    edge_bad=sum(not (e.is_manifold and e.is_contiguous) for e in bm.edges)
    if edge_bad or volume<=0:bad.append([n,edge_bad,volume])
    tiny=sum(f.calc_area()<1e-12 for f in bm.faces)
    if tiny:deg.append([n,tiny])
    bm.free()
    keys=set()
    rounded=[tuple(v) for v in np.rint(p*1e7).astype(int)]
    for f in faces[n]:
        k=tuple(sorted(rounded[i] for i in f))
        if k in keys:dups.append(n)
        keys.add(k)
    h=hashlib.sha256(np.array(sorted(rounded),dtype='<i8').tobytes()).hexdigest()
    if h in unique:dups.append([n,unique[h]])
    unique[h]=n
    if not o.active_material or not o.active_material.use_nodes:mats.append(n)
    if o.type=='MESH':
        base=[len(o.data.vertices),len(o.data.polygons),len(o.data.loop_triangles)]
    else:base=[sum(len(s.points)+len(s.bezier_points) for s in o.data.splines),0,0]
    counts=base+[len(m.vertices),len(m.polygons),len(m.loop_triangles)]
    tot+=counts
    geo[n]=[o.parent.name if o.parent else None,o.type,counts,o.active_material.name if o.active_material else None,mat.tolist()]
    e.to_mesh_clear()
stats['totals']=tot.tolist()
stats['geometry']=geo
stats['anchors']={o.name:[o.parent.name if o.parent else None,np.array(o.matrix_world).tolist(),np.array(o.matrix_local).tolist()] for o in obj if o.type=='EMPTY'}
wheels=['F tyre','R tyre'];wb=[bounds(points[n]) for n in wheels]
centres=[b.mean(0) for b in wb];span=[b[1]-b[0] for b in wb]
allpts=np.concatenate(list(points.values()))
def sprung(n):return not any(under(obj[n],k) for k in ['fork_slide','swingarm','wheel_rear','wheel_front'])
static=[n for n in points if sprung(n)]
check('G01',max(abs(b[0,2]) for b in wb)<.0005,[1000*b[0,2] for b in wb])
gap=1000*(centres[0][0]-centres[1][0])
check('G02',abs(gap-1445)<.5,gap)
radii=[500*v[2] for v in span]
check('G03',max(abs(np.array(radii)-[302,329]))<.5,radii)
widths=[1000*v[1] for v in span]
check('G04',max(abs(np.array(widths)-[120,200]))<.5,widths)
axis=obj['steer'].matrix_world.to_3x3()@V((0,0,1))
rake=math.degrees(math.atan2(-axis.x,axis.z))
angles=[rake]+[cylinderAngle(n) for n in group('Outer stanchion')]
check('G05',max(abs(np.array(angles)-24))<=.1,angles)
ground=A('steer')-axis*(A('steer').z/axis.z)
trail=(ground.x-centres[0][0])*1000
off=np.linalg.norm(np.cross(centres[0]-loc('steer'),np.array(axis)))*1000
check('G06',abs(trail-100)<.5 and abs(off-31.48)<.5,[trail,off])
def tree(n):return BVHTree.FromPolygons(points[n].tolist(),faces[n])
def height(n,x,y):return tree(n).ray_cast((x,y,2),(0,0,-1))[0].z*1000
seat=height('Saddle',.42,0)
check('G07',abs(seat-830)<=3,seat)
pegs=[height(n,.456,.23*np.sign(points[n][:,1].mean())) for n in group('Foot peg')]
check('G08',len(pegs)==2 and max(abs(np.array(pegs)-386))<1,pegs)
lowest=min((points[n][:,2].min()*1000,n) for n in static)
check('G09',lowest[0]>=135,lowest)
box=np.ptp(allpts,axis=0)*1000
check('G10',abs(box[0]-2076)<5 and box[1]<=760 and abs(box[2]-1150)<80,box.tolist())
grips=np.array([bounds(points['Grip '+str(s)]).mean(0) for s in [-1,1]])
reach=1000*(grips-loc('seat'))
pegError=max(abs(abs((bounds(points[n]).mean(0))[1])-.219) for n in group('Foot peg'))*1000
check('G11',np.max(abs(reach-[[635,-302,43],[635,302,43]]))<1 and pegError<1,[reach.tolist(),pegError])
def sym(n):
    pts=points[n];return abs(pts[:,1].max()+pts[:,1].min())*1000
symmetry=[sym(n) for n in wheels+['Tank']]+[abs(sum(bounds(points[n]).mean(0)[1] for n in group('Outer stanchion')))*1000]
# Option 05 extends the existing symmetry and assembly checks.
# Measure the evaluated surfaces. Test actual visibility from both viewing directions.
def option_shape():
    brow=points['Brow']
    shoulder=[brow[brow[:,1]*s>.242,0].max() for s in (-1,1)]
    projection=(brow[:,0].max()-max(shoulder))*1000
    tail=points['Blade tail']
    end=tail[:,0].min()
    tip=tail[tail[:,0]<end+.02]
    # Include edge intersections with the cut plane, even across long spans.
    cut=end+.020
    section=list(tip[:,1])
    for face in faces['Blade tail']:
        for i,j in zip(face,face[1:]+face[:1]):
            a,b=tail[i],tail[j]
            if a[0]<cut<=b[0]:
                section.append(a[1]+(cut-a[0])*(b[1]-a[1])/(b[0]-a[0]))
    width=np.ptp(section)*1000
    high=tip[:,2].max()*1000
    delta=[]
    for part in ('Light guide','Running recess','Winglet'):
        left,right=group(part)
        delta.append(np.abs(bounds(points[left])-bounds(points[right]*[1,-1,1])).max()*1000)
    visible={}
    def seen(name,y,z,sign):
        hit,_,_,_,target,_=S.ray_cast(D,(sign*3,y,z),(-sign,0,0))
        visible[name]=target.name if hit else None
        return hit and target.name==name
    rise=[]
    for n in group('Light guide'):
        p=points[n]
        lateral=abs(p[:,1])
        rise.append((p[lateral>.23,2].min()-p[lateral<.05,2].max())*1000)
        seen(n,np.sign(p[:,1].mean())*.168,.837,1)
    bars=group('Tail blade lamp')
    ratio=[]
    for n in bars:
        p=points[n]
        size=np.ptp(p,axis=0)
        ratio.append(size[2]/size[1])
        seen(n,*bounds(p).mean(axis=0)[1:],-1)
    lit=all(obj[n].active_material.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value>0
            for n in visible)
    stats['option05']=dict(browLeadMM=projection,lightRiseMM=rise,tipXMM=end*1000,
        tipHeightMM=high,tipWidthMM=width,mirrorErrorMM=delta,barRatios=ratio,
        visible=visible,emission=lit)
    return (projection>=100 and len(rise)==2 and min(rise)>=65 and max(delta)<.5
            and len(group('Blade tail'))==1 and end<=-.25 and high>=1000 and width<80
            and len(ratio)==3 and min(ratio)>1 and lit and all(k==n for k,n in visible.items()))

def protected_parts():
    prior=json.loads((out.parent/'05volume.json').read_text())
    # Exclude only the original form, aero and decorative fastening groups.
    changed=('Blade tail','Aft diffuser','Tail negative sweep','Tail blade lamp','Ram cheek',
             'Running recess','Light guide','Winglet','Wing stay','Wing blade','Brow','Duct lip',
             'Intake liner','Intake vane','Windscreen','Rolled upper lip','Screen rail','Quarter turn')
    expected={n for n in prior['geometry'] if not n.startswith(changed)}
    def matches(old,new):
        return (old[:4]==new[:4] and np.allclose(old[4],new[4],atol=1e-5,rtol=0))
    mismatches=sorted(n for n in expected if n not in geo or not matches(prior['geometry'][n],geo[n]))
    drift=[n for n,a in prior['anchors'].items() if n not in stats['anchors'] or a[0]!=stats['anchors'][n][0]
           or not np.allclose(a[1:],stats['anchors'][n][1:],atol=1e-5,rtol=0)]
    stats['protected']=dict(parts=len(expected),anchors=len(prior['anchors']),changes=mismatches,drift=drift)
    return len(expected)>1400 and not mismatches and not drift

shape_ok=option_shape()
parts_ok=protected_parts()
print('Option05',stats['option05'],stats['protected'],flush=True)
check('G12',shape_ok and max(symmetry)<.5,symmetry)
def tf(p,m):
    t=np.array(m)
    return p@t[:3,:3].T+t[:3,3]
def rot(n,a,k):
    w=obj[n].matrix_world
    return w@M.Rotation(math.radians(a),4,k)@w.inverted()
drift=[]
for w,n,c in zip(wheels,['wheel_front','wheel_rear'],centres):
    p=points[w];drift.append(np.linalg.norm(loc(n)-c)*1000)
    for j in range(0,361,30):
        moved=tf(p,rot(n,j,'Y'))
        drift.append(max(np.linalg.norm(moved.mean(0)-c),np.max(abs(moved[:,1]-p[:,1])))*1000)
brakes=all(any(under(obj[n],x) for x in ('wheel_front','wheel_rear')) for n in group('Ventilated steel')) and all(not any(under(obj[n],x) for x in ('wheel_front','wheel_rear')) for n in group('Radial caliper'))
check('G13',parts_ok and max(drift)<.5 and brakes and len(group('Ventilated steel'))==3,[max(drift),brakes])
# Transform copies of mesh samples only. Bound distances conservatively with a solid enclosing tyre cylinder.
# Test the forbidden expanded envelope against actual body triangle surfaces where close.
def sweep(front):
    tests=[];idx=0 if front else 1
    b=centres[idx];R=radii[idx]/1000;half=widths[idx]/2000
    obstacles=[n for n in static if not under(obj[n],'steer') and
              (points[n][:,0].max()>.90 if front else points[n][:,0].min()<.39)]
    cloud=np.concatenate([points[n] for n in obstacles]);ends=np.cumsum([len(points[n]) for n in obstacles])
    for ang in (range(-18,19,3) if front else [0]):
        for mm in range(0,66 if front else 56,5):
            pose=rot('steer',ang,'Z')@M.Translation(axis*(mm/1000)) if front else rot('swingarm',math.degrees(math.asin((mm/1000)/.58)),'Y')
            if not front:
                q=loc('swingarm')-b
                t=math.atan2(q[2],q[0])-math.asin((q[2]-mm/1000)/math.hypot(q[0],q[2]))
                pose=rot('swingarm',math.degrees(t),'Y')
            p=tf(cloud,pose.inverted())-b
            d=np.hypot(np.maximum(0,np.hypot(p[:,0],p[:,2])-R),np.maximum(0,abs(p[:,1])-half))
            i=int(d.argmin());part=obstacles[np.searchsorted(ends,i,side='right')]
            tests.append([round(d[i]*1000,4),ang,mm,part])
    return tests
for id,f in [('G14',True),('G15',False)]:
    sweepSet=sweep(f);stats[id]=sweepSet
    check(id,min(sweepSet)[0]>=5 and under(obj['Carbon mudguard'],'fork_slide'),[len(sweepSet),min(sweepSet)])
distances={}
for k,n in [('grip_L','Grip 1'),('grip_R','Grip -1'),('brake','Control lever'),('lever_L','Control lever'),('lever_R','Control lever'),('peg_L','Foot peg'),('peg_R','Foot peg'),('lift_L','Lift handle'),('lift_R','Lift handle'),('dash','Dash glass'),('seat','Saddle'),('exhaust_0','Titanium outlet')]:
    if k.startswith('grip') or k=='exhaust_0':
        centre=bounds(points[n]).mean(0) if k!='exhaust_0' else np.array([.029,-.282,.503])
        if k=='exhaust_0':
            p=points[n];idx=np.argsort((p-centre)@np.array([.872,.024,-.489]))[:128];centre=p[idx].mean(0)
        gap=np.linalg.norm(centre-loc(k))*1000
    else:
        gap=min(tree(j).find_nearest(A(k))[3] for j in group(n))*1000
        if k in ['brake','lever_L','lever_R','lift_L','lift_R']:
            gap=abs(gap-(12 if k.startswith('lift') else 6.5))
    distances[k]=gap
distances['camera']=np.linalg.norm(loc('camera')-[.966,0,1.105])*1000
check('G16',max(distances.values())<4,distances)
check('G17',not bad,bad)
check('G18',not deg and not dups,[deg,dups])
check('G19',not mats and not B.data.libraries and not any(i.source=='FILE' and not i.packed_file for i in B.data.images),mats)
sig=out.parent/'rest.json'
before,counts=json.loads(sig.read_text()) if sig.exists() else ({},[])
same=all(k in before and np.allclose(g[4],before[k],rtol=0,atol=1e-5) for k,g in geo.items())
check('G20',same and counts==tot.tolist() and len(geo)==len(before) and tot[4]>0 and tot[1]>0 and len(items)>400,[len(items),tot.tolist(),same])
# Collision audit of actual evaluated triangles at the prescribed sample grid.
def moving(parts,against,poses,carrier=None):
    obstacles=[n for n in points if any(n==k or n.startswith(k+'.') for k in against)]
    fixed={n:(bounds(points[n]),tree(n)) for n in obstacles}
    moving=[n for n in points if any(n==k or n.startswith(k+'.') for k in parts)]
    if carrier:
        moving=[n for n in moving if under(obj[n],carrier)]
    assert moving and obstacles,(parts,against)
    hit={};pairs=0
    for a,mm,m in poses:
        for n in moving:
            p=tf(points[n],m);box=bounds(p);bv=None
            for other,(targetB,otherB) in fixed.items():
                if (box[0]>targetB[1]).any() or (box[1]<targetB[0]).any():continue
                if bv is None:bv=BVHTree.FromPolygons(p.tolist(),faces[n])
                pairs+=1
                if bv.overlap(otherB):hit.setdefault(n+' / '+other,[]).append((a,mm))
    return dict(contacts=hit,comparisons=pairs,samples=len(poses))
body=['Tank','Blade tail','Aft diffuser','Seat subframe','Carbon tip edge','Side fairing','Spar','Knee hollow','Brow','Winglet','Light guide','Rolled upper lip','Tail lamp bezel','Tail lamp recess','Tail blade lamp','Windscreen','Screen rail','Ram cheek','Duct lip','Intake liner','Intake stay','Heat exchanger','Core rail','Radiator gill','Keel','Heat socket','Inconel flange','Chin porcelain','Lower ram return','Belly blade','Quarter turn','Carbon undercut','Running recess','Scythe']
frontPoses=[(a,h,rot('steer',a,'Z')@M.Translation(axis*(h/1000))) for a in range(-18,19,3) for h in range(0,66,5)]
backPoses=[]
for mm in range(0,56,5):
    q=loc('swingarm')-centres[1]
    t=math.atan2(q[2],q[0])-math.asin((q[2]-mm/1000)/math.hypot(q[0],q[2]))
    backPoses.append((0,mm,rot('swingarm',math.degrees(t),'Y')))
steerPoses=[(a,0,rot('steer',a,'Z')) for a in range(-18,19,3)]
stats['clash']={
'front':moving(['Carbon mudguard','F tyre','Brake stay','Mudguard stays','Radial caliper.001','Radial caliper.002','Lower lug'],body,frontPoses),
'bars':moving(['Grip 1','Grip -1','Clip on','Bar end','Control lever','Lever end','Switch housing','Lever pivot','Reservoir cap','Master cylinder','Outer stanchion'],body+['Dash glass','Dash housing','Dash mount'],steerPoses),
'rear':moving(['R tyre','Boxed swing beam','Adjuster rail','Rear nut','Radial caliper'],body+['Pipe stay','Silencer','Collector','Carbon end cap','Subframe strut','Lift handle','Spring'],backPoses,'swingarm'),
'rotors':dict(contacts={},comparisons=0,samples=0)
}
# Test the rotating components on their own axle, including the rest pose.
rotors=stats['clash']['rotors']
for wheel in ('wheel_rear','wheel_front'):
    spin=moving(['Ventilated steel','Rotor vane','Floating button'],
                ['Radial caliper','Caliper crown','Piston','Pad lining','Inner pad housing','Caliper bridge'],
                [(angle,0,rot(wheel,angle,'Y')) for angle in range(0,361,30)],wheel)
    rotors['contacts'].update(spin['contacts'])
    rotors['comparisons']+=spin['comparisons']
    rotors['samples']+=spin['samples']
stats['clash']['port']=moving(['Collector'],['Belly blade','Chin porcelain'],[(0,0,M.Identity(4))])
stats['clash']['dash']=moving(['Dash housing','Dash glass'],body,[(0,0,M.Identity(4))])
for k,z in stats['clash'].items():print(k,[(n,len(h)) for n,h in z['contacts'].items()])

# Broad-phase by bounding boxes, then actual triangle vs circumscribed keep-out.
# Cylinder contains tyre plus >=5 mm in every direction. 128 facets with tangent inradius.
def faces_clear(idx,names,poses):
    b=centres[idx];R=radii[idx]/1000;half=widths[idx]/2000
    K=128; radius=(R+.00501)/cos(math.pi/K)
    verts=np.array([[radius*cos(j*2*math.pi/K),s*(half+.00501),radius*sin(j*2*math.pi/K)] for s in [-1,1] for j in range(K)])+b
    poly=[(j,(j+1)%K,(j+1)%K+K,j+K) for j in range(K)]+[tuple(reversed(range(K))),tuple(range(K,2*K))]
    fixed={n:(bounds(points[n]),tree(n)) for n in names}
    failed=[]
    for a,h,t in poses:
        p=tf(verts,t);box=bounds(p);bv=BVHTree.FromPolygons(p.tolist(),poly)
        for n,(bb,ob) in fixed.items():
            if (box[0]>bb[1]).any() or (box[1]<bb[0]).any():continue
            if bv.overlap(ob):
                failed.append([n,a,h])
                continue
            q=tf(points[n],t.inverted())-b
            if np.any((np.abs(q[:,1])<half+.005)&(np.hypot(q[:,0],q[:,2])<R+.005)):failed.append([n,a,h])
    return failed
for idx,key,poses in [(0,'G14',frontPoses),(1,'G15',backPoses)]:
    # Upper fork and crowns turn with the slider, so compare them in steering-local coordinates.
    names=[n for n in static if (points[n][:,0].max()>.94 and points[n][:,2].min()<.75 if idx==0 else points[n][:,0].min()<.39 and points[n][:,2].min()<.76)]
    fixed=[n for n in names if idx or not under(obj[n],'steer')]
    failed=faces_clear(idx,fixed,poses)
    if idx==0:failed+=faces_clear(idx,[n for n in names if n not in fixed],[(0,h,M.Translation(axis*(h/1000))) for h in range(0,66,5)])
    stats[key+'BodyFaces']={'candidateMeshes':len(names),'unproved':len(failed),'examples':failed[:15]}
    print('Surface sweep',key,len(names),len(failed),sorted(set(n for n,a,h in failed)),flush=True)
    if failed:results[key]['status']='FAIL'

# Match the saved review presets, including all turntable camera samples.
source=Path(__file__).with_name('shoot.py').read_text(encoding='utf8')
exec(source[source.index('target='):source.index("if mode==")],globals())
c=S.camera
r=S.render
limits={}
def shot(name):
    t=tf(allpts,c.matrix_world.inverted())
    width=c.data.ortho_scale if c.data.type=='ORTHO' else -t[:,2:3]*.036*1000/c.data.lens
    limits[name]=float(abs(t[:,:2]/width*np.array([2,32/9])).max())
for k in ['Hero','Aft',*ortho]:studio(k)
for j in range(120):
    angle=2*math.pi*j/120
    pose((.709+5.48*cos(angle),5.48*sin(angle),1.67),lens=64)
    shot('T'+str(j))
check('G21',max(limits.values())<1,sorted(limits.items(),key=lambda kv:-kv[1])[:6])
stats['checks']=results
out.write_text(json.dumps(stats,indent=1,default=float)+'\n')
print('SAVED',len(items),tot.tolist())
if any(v['status']=='FAIL' for v in results.values()) or any(t['contacts'] for t in stats['clash'].values()):raise RuntimeError('Unresolved source checks')
