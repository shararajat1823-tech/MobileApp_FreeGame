# S07 Vela. Offline authoring only. Helpers adapted from the supplied S07 starter.
import bpy as B, bmesh, os, json, math, sys
from math import pi,tau,cos,sin,sqrt,radians,tan
from mathutils import Vector as V, Matrix as M
from pathlib import Path
if not B.app.background or '--factory-startup' not in sys.argv or B.data.filepath:
    raise RuntimeError('This scaffold requires a fresh unsaved --background --factory-startup session.')
B.context.window.scene=B.data.scenes.new("Moto Apex S07 | Source study")
S=B.context.scene
B.data.scenes.remove(B.data.scenes['Scene'])
S.unit_settings.system='METRIC'
S.unit_settings.length_unit='MILLIMETERS'
S.render.engine='CYCLES'
S.render.resolution_percentage=100
S.cycles.samples=16
S.cycles.max_bounces=5
S.cycles.diffuse_bounces=2
S.cycles.glossy_bounces=3
S.cycles.use_denoising=True
S.cycles.sample_clamp_indirect=3
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.view_settings.exposure=-.15
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGB'
S.render.fps=24
S.frame_end=144
C={}
def collection(n):
    global coll
    if n not in C:
        coll=B.data.collections.new(n)
        S.collection.children.link(coll)
        C[n]=coll
    coll=C[n]
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1.,)
def mat(n,h,m=.0,r=.35,c=0,emit=0):
    a=B.data.materials.new(n)
    a.diffuse_color=rgb(h)
    a.roughness=r
    a.metallic=m
    a.use_nodes=True
    p=a.node_tree.nodes.get('Principled BSDF')
    for k,v in {'Base Color':rgb(h),'Metallic':m,'Roughness':r,'Coat Weight':c,'Coat Roughness':.14,'Emission Color':rgb(h),'Emission Strength':emit}.items():
        p.inputs[k].default_value=v
    return a
red=mat('01 | Solar vermilion','f22912',.29,.25,.5)
deep=mat('02 | Ruby returns','980b13',.38,.28,.55)
black=mat('03 | Obsidian','121720',.41,.3,.18)
paint=mat('04 | Porcelain','f5f2e9',.28,.25,.4)
alloy=mat('05 | Brushed aluminium','afbac3',.86,.26)
titan=mat('06 | Titanium','57626d',.82,.34)
gold=mat('07 | Anodized fork','e7a333',.78,.23,.25)
brass=mat('08 | Forged bronze','9c7344',.82,.28,.24)
iron=mat('09 | Friction steel','959fa7',.78,.34)
rim=mat('10 | Graphite wheel','323742',.63,.3,.3)
tyre=mat('11 | Road rubber','222329',.0,.62)
rubber=mat('12 | Grip','15181c',0,.56)
dark=mat('13 | Airway liner','080a10',.08,.49)
leather=mat('14 | Saddle','25262b',.04,.55)
silver=mat('15 | Chrome','dde3e9',.98,.166)
carbon=mat('16 | Satin composite','262b30',.39,.38)
lamp=mat('17 | Running light','e7faff',.14,.19,.14,4)
stop=mat('18 | Position light','ff0201',.22,.19,.3,4)
glass=mat('19 | Screen smoke','243244',.45,.135,.65)
g=glass.node_tree.nodes.get('Principled BSDF')
g.inputs['Transmission Weight'].default_value=.55
g.inputs['IOR'].default_value=1.47
def new(n,data):
    o=B.data.objects.new(n,data)
    coll.objects.link(o)
    return o
def anchor(n,loc,par=None,disp=.02):
    a=new(n,None)
    a.empty_display_type='PLAIN_AXES'
    a.empty_display_size=disp
    a.location=loc
    if par is not None: attach(a,par)
    return a
def attach(o,p):
    o.parent=p
    o.matrix_parent_inverse=p.matrix_basis.inverted()
    return o
def mesh(n,verts,faces,mt,bev=0,sub=0,smooth=True,recalc=True):
    d=B.data.meshes.new(n)
    d.from_pydata(verts,[],faces)
    d.materials.append(mt)
    d.update()
    if recalc:
        bm=bmesh.new()
        bm.from_mesh(d)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(d)
        bm.free()
    o=new(n,d)
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    if bev:
        b=o.modifiers.new('Edge radii','BEVEL')
        b.width=bev
        b.segments=3
        b.limit_method='ANGLE'
        b.angle_limit=.42
        b.harden_normals=True
        w=o.modifiers.new('Face normals','WEIGHTED_NORMAL')
        w.keep_sharp=True
    if sub:
        b=o.modifiers.new('Surface refinement','SUBSURF')
        b.levels=min(2,sub)
        b.render_levels=sub
        b.quality=4
    if parent is not None: attach(o,parent)
    return o
def skin(n,rows,mt,bev=0,sub=0,loop=False,smooth=True,ribbon=False):
    k=len(rows[0]); l=len(rows)
    fs=[]
    for i in range(l if loop else l-1):
        a=i*k;b=((i+1)%l)*k
        for j in range(k):
            u=(j+1)%k
            fs.append((a+j,a+u,b+u,b+j))
    if ribbon:
        # Bridge the two lips with quads. A single concave cap pinches reflections.
        assert not loop and k%2==0
        for a in (0,(l-1)*k):
            for j in range(k//2-1):
                fs.append((a+j,a+j+1,a+k-2-j,a+k-1-j))
    elif not loop: fs.extend([tuple(range(k-1,-1,-1)),tuple(range((l-1)*k,l*k))])
    return mesh(n,[p for row in rows for p in row],fs,mt,bev,sub,smooth)
def rod(n,p,q,r,mt,r2=None,K=32,b=.0007):
    p,q=V(p),V(q)
    if r2 is None:r2=r
    axis=(q-p).normalized(); u=axis.orthogonal().normalized(); v=axis.cross(u)
    return skin(n,[[a+R*(u*cos(tau*j/K)+v*sin(tau*j/K)) for j in range(K)] for a,R in [(p,r),(q,r2)]],mt,b)
def disk(n,x,y,z,r,w,mt,K=48,b=.0008):
    return rod(n,(x,y-w/2,z),(x,y+w/2,z),r,mt,K=K,b=b)
def spin(n,x,z,pr,mt,K=96,sub=0,bev=0):
    return skin(n,[[(x+cos(tau*i/K)*r,y,z+sin(tau*i/K)*r) for y,r in pr] for i in range(K)],mt,bev,sub,True)
def band(n,x,y,z,r,w,d,mt,K=96,b=.0003):
    return spin(n,x,z,[(y-w/2,r-d),(y-w/2,r),(y+w/2,r),(y+w/2,r-d)],mt,K,bev=b)
def curve(n,pts,r,mt,poly=False,closed=False,res=3):
    c=B.data.curves.new(n,'CURVE')
    c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.resolution_u=10
    c.use_fill_caps=not closed;c.materials.append(mt)
    s=c.splines.new('POLY' if poly else 'BEZIER')
    if poly:
        s.points.add(len(pts)-1)
        for k,p in zip(s.points,pts): k.co=(*p,1)
    else:
        s.bezier_points.add(len(pts)-1)
        for k,p in zip(s.bezier_points,pts):
            k.co=p;k.handle_left_type='AUTO';k.handle_right_type='AUTO'
    s.use_cyclic_u=closed
    o=new(n,c)
    return attach(o,parent) if parent else o
def plate(n,outline,center,thick,mt,b=.004,sub=0):
    return skin(n,[[(x,y,z) for x,z in outline] for y in (center-thick/2,center+thick/2)],mt,b,sub)
def shell(n,stations,mt,sub=3,form=None):
    # Each station specifies longitudinal position, half-width, lower and upper heights.
    if form is None:form=[(0,0),(.65,.02),(.91,.12),(1,.40),(.99,.66),(.84,.91),(.53,.98),(0,1)]
    f=form+[(-y,z) for y,z in form[-2:0:-1]]
    return skin(n,[[(x,w*y,lo+(hi-lo)*z) for y,z in f] for x,w,lo,hi in stations],mt,sub=sub)
def panel(n,rows,sign,mt,thick=.007,sub=2):
    # Cross section of a tapered skin with two soft shoulders and crisp returns.
    rings=[]
    for x1,z1,y1,x2,z2,y2,bow in rows:
        def p(t,v):return (x1+t*(x2-x1),sign*(y1+(y2-y1)*t+4*t*(1-t)*bow+v),z1+t*(z2-z1))
        rings.append([p(.0,-thick*.5),p(.007,0),p(.12,0),p(.45,0),p(.82,0),p(.99,0),p(1,-thick*.45),p(.988,-thick),p(.78,-thick),p(.42,-thick),p(.09,-thick),p(.008,-thick)])
    return skin(n,rings,mt,sub=sub)
def cap(n,x,y,z,r,sign,mt=alloy):
    disk(n+' washer',x,y,z,r*1.15,.003,dark,24,.00025)
    disk(n,x,y+sign*.002,z,r,.004,mt,24,.0005)
    disk(n+' socket',x,y+sign*.0042,z,r*.48,.00075,dark,6,.00014)
collection('00  •  Reference frames')
parent=None
root=anchor('S07  |  VELA  •  Moto Apex',(0,0,0),disp=.13)
L=1.445; RR=.329; RF=.302; A=radians(24); trail=.100
ax=lambda z:L+trail-tan(A)*z
fork=lambda z:L+tan(A)*(RF-z)
swing=anchor('swingarm',(.568,0,.446),root)
steer=anchor('steer',(ax(.788),0,.788),root)
steer.rotation_euler.y=-A
slide=anchor('fork_slide',(fork(.532),0,.532),steer)
slide.rotation_euler.y=-A
# Bind children in design coordinates even where a pivot has a tilted rest axis.
rear=anchor('wheel_rear',(0,0,RR),swing)
front=anchor('wheel_front',(L,0,RF),slide)
anchor('seat',(.42,0,.830),root)
anchor('camera',(.966,0,1.105),root)
for s,t in [(-1,'R'),(1,'L')]:
    anchor('grip_'+t,(1.055,s*.302,.873),steer)
    anchor('peg_'+t,(.456,s*.23,.386),root)
    anchor('lift_'+t,(.092,s*.086,.842),root)
    anchor('lever_'+t,(1.119,s*.277,.896),steer)
anchor('brake',(1.119,-.277,.896),steer)
anchor('exhaust_0',(.029,-.282,.503),root)
anchor('dash',(1.18,0,.979),root)
anchor('steering_axis_ground',(L+trail,0,0),root)

B.context.view_layer.update()
# All surfaces in design coordinates. Relative motion is isolated by the rest inverse.
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
study='study' in sys.argv
sides=(-1,1)
def arc(n,x,y,z,r,w,d,start,end,mt,k=56,b=.001):
    return skin(n,[[(x+cos(a)*rr,yy,z+sin(a)*rr) for rr,yy in
        [(r-d,y-w/2),(r,y-w/2),(r,y+w/2),(r-d,y+w/2)]]
        for a in (radians(start+(end-start)*i/k) for i in range(k+1))],mt,b)
def spokes(n,x,z,a,profile,mt):
    # Sequential radius, circumferential sweep, half chord, centreline offset and half depth.
    return skin(n,[[(x+r*cos(t)-u*w*sin(t),y+v*h,z+r*sin(t)+u*w*cos(t))
        for u,v in [(-1,-.65),(-.7,-1),(.7,-1),(1,-.65),(1,.65),(.7,1),(-.7,1),(-1,.65)]]
        for r,q,w,y,h in profile for t in [a+q]],mt,sub=2)
def drill(n,x,z,y,R,r,pitch,N,mt):
    # Perforated friction track, watertight. Four samples per side shared between sectors.
    verts=[];fs=[];cache={}
    def v(rad,t,dy):
        p=(x+rad*cos(t),y+dy,z+rad*sin(t))
        k=tuple(round(c,8) for c in p)
        if k not in cache:cache[k]=len(verts);verts.append(p)
        return cache[k]
    for i in range(N):
        a=i*tau/N
        for j in range(2):
            middle=R-r*(.25+.5*j)
            t=a+(j*.24)*tau/N
            outer=[];hole=[]
            for m in range(16):
                u=m//4;f=m%4/4
                X,Y=[(1,2*f-1),(1-2*f,1),(-1,1-2*f),(2*f-1,-1)][u]
                ang=math.atan2(Y,X)
                outer.append([v(middle+X*r/4,a+pi*Y/N,h) for h in (-.0028,.0028)])
                hole.append([v(middle+pitch*cos(ang),t+pitch*sin(ang)/middle,h) for h in (-.0028,.0028)])
            for l in range(16):
                k=(l+1)%16
                for h in range(2):fs.append((outer[l][h],outer[k][h],hole[k][h],hole[l][h]))
                fs.append((*hole[l],*hole[k][::-1]))
                if (l//4==0 and j==0) or (l//4==2 and j==1):fs.append((*outer[l],*outer[k][::-1]))
    return mesh(n,verts,fs,mt,smooth=False)
def tyreProfile(R,w):
    prof=[(0,.211),(.64,.212),(.71,.218),(.9,.236),(1,.258),(1,.269),(.977,.281),(.88,.303),(.67,.315),(.48,.323),(.22,.328),(0,.329)]
    return [(w*p,.211+(h-.211)*(R-.211)/.118) for p,h in prof+ [(-p,h) for p,h in prof[-2:0:-1]]]
def tube(name,y,z1,z2,r,mt,b=.001):
    return rod(name,(fork(z1),y,z1),(fork(z2),y,z2),r,mt,K=56,b=b)
for F,x,z,w,par in [(False,0,RR,.100,rear),(True,L,RF,.060,front)]:
    collection('12  /  Front wheel' if F else '11  /  Rear wheel')
    parent=par
    tag='F' if F else 'R'
    spin(tag+' tyre',x,z,tyreProfile(z,w),tyre,160)
    wd=w*.765
    spin(tag+' forged rim',x,z,[(-wd,.222),(-wd,.206),(-wd+.008,.201),(-wd+.016,.201),(-wd+.023,.194),(wd-.023,.194),(wd-.016,.201),(wd-.008,.201),(wd,.206),(wd,.222),(wd-.006,.222),(wd-.01,.211),(.0,.208),(-wd+.01,.211),(-wd+.006,.222)],rim,128,bev=.0013)
    disk(tag+' hub',x,0,z,.044,.122 if F else .177,rim)
    for i in range(5):
        t=tau*i/5
        spokes('Forged web',x,z,t,[(.028,0,.016,0,.033),(.046,.01,.022,0,.031),(.079,.04,.014,0,.022),(.126,.16,.012,0,.017),(.191,.32,.009,0,.019),(.212,.34,.012,0,.022)],rim)
        spokes('Forged fillet',x,z,t,[(.079,.06,.012,0,.017),(.097,.07,.009,0,.016),(.151,-.005,.007,0,.012),(.201,-.085,.009,0,.017),(.211,-.1,.013,0,.022)],rim)
    for s in sides:
        band('Rim stripe',x,s*(wd+.00025),z,.217,.0009,.0026,red,128)
        band('Bead relief',x,s*(wd+.002),z,.226,.0015,.002,rubber,128)
        for a in (10,190):
            arc('Rim index',x,s*(wd+.0008),z,.218,.001,.005,a,a+19,paint,16,.0001)
        if not F and s==1:continue
        y=s*(.066 if F else .089)
        R=.163 if F else .113
        if study:band('Brake study',x,y,z,R,.005,.036,iron)
        else:drill('Ventilated steel',x,z,y,R,.034,.0031,38 if F else 26,iron)
        for f in [.002,.017,.032]:
            band('Brake score',x,y+s*.0028,z,R-f,.00015,.00038,titan,144,b=0)
        band('Floating carrier',x,y,z,R-.032,.004,.012,brass)
        disk('Bobbin hub',x,y,z,.05,.008,titan)
        for i in range(10):
            a=tau*i/10
            spokes('Rotor vane',x,z,a,[(.035,0,.012,y,.0035),(.049,.01,.012,y,.003), (R-.047,.20,.006,y,.0025),(R-.034,.24,.011,y,.0025),(R-.032,.24,.010,y,.0025)],brass)
            bx,bz=x+(R-.035)*cos(a+.24),z+(R-.035)*sin(a+.24)
            disk('Floating button',bx,y,bz,.007,.009,alloy,24)
            disk('Pin recess',bx,y+s*.0046,bz,.0037,.001,dark,16,.0002)
            if i%2==0:cap('Hub bolt',x+.035*cos(a),y+s*.005,z+.035*sin(a),.005,s)
        parent=slide if F else swing
        angle=151 if F else 34
        arc('Radial caliper',x,y+s*.0155,z,R+.014,.018,.044,angle-21,angle+21,titan,18,.001)
        arc('Inner pad housing',x,y-s*.014,z,R+.012,.014,.041,angle-19,angle+19,titan,18,.0008)
        arc('Caliper bridge',x,y,z,R+.016,.04,.011,angle-15,angle+15,rim,16,.001)
        for offset in [-1,1]:
            arc('Pad lining',x,y+offset*.006,z,R-.001,.004,.026,angle-16,angle+16,carbon,15,.0006)
        arc('Caliper crown',x,y+s*.024,z,R+.005,.01,.031,angle-16,angle+16,brass,18,.0007)
        for da in [-13,0,13]:
            bx,bz=x+(R-.010)*cos(radians(angle+da)),z+(R-.010)*sin(radians(angle+da))
            disk('Piston',bx,y+s*.028,bz,.014,.008,titan,28,.002)
            cap('Clamp',bx,y+s*.033,bz,.004,s)
        if F:
            plate('Brake stay',[(1.418,.328),(1.306,.349),(1.293,.365),(1.332,.412),(1.404,.41)],s*.096,.017,titan,.004)
        else:
            rod('Rear carrier',(.00,-.107,.33),(.104,-.108,.39),.014,titan)
        parent=par
collection('20  /  Headstock and suspension')
parent=steer
for h in [.733,.892]:
    plate('Crown yoke',[(ax(h)-.028,h-.018),(fork(h)+.031,h-.018),(fork(h)+.018,h+.012),(ax(h)-.041,h+.012)],0,.239,titan,.009)
    tube('Centre clamp',0,h-.003,h+.021,.026,alloy)
for s in sides:
    y=.111*s
    parent=steer
    tube('Outer stanchion',y,.491,.912,.028,gold)
    for i in [.49,.51,.718,.855,.889]:
        tube('Fork collar',y,i,i+.017,.032,black)
    tube('Adjuster',y,.912,.921,.022,brass)
    tube('Clicker',y,.921,.928,.010,silver)
    parent=slide
    tube('Slider',y,.323,.57,.021,silver)
    tube('Axle clamp',y,.29,.36,.030,titan)
    disk('Lower lug',L,y,RF,.035,.048,titan,40,.004)
    cap('Axle cap',L,s*.139,RF,.018,s)
    curve('Brake hose',[(1.307,.094*s,.4),(1.34,.145*s,.51),(1.323,.154*s,.63),(1.203,.162*s,.845)],.004,rubber)
    plate('Mudguard stays',[(1.34,.586),(1.406,.61),(1.41,.412),(1.375,.385)],s*.081,.009,carbon,.0012)
disk('Front spindle',L,0,RF,.016,.279,alloy)
# Crown and side returns with a continuous inner liner
rows=[]
for i in range(37):
    t=radians(54+82*i/36)
    rows.append([(L+r*cos(t),y,RF+r*sin(t)) for y,r in [(-.083,.277),(-.08,.302),(-.058,.32),(-.032,.325),(0,.327),(.032,.325),(.058,.32),(.08,.302),(.083,.277),(.075,.278),(.069,.302),(.053,.313),(0,.321),(-.053,.313),(-.069,.302),(-.075,.278)]])
skin('Carbon mudguard',rows,carbon,sub=2)
for s in sides:arc('Fender piping',L,s*.08,RF,.304,.002,.005,56,132,red,40)
parent=swing
disk('Rear spindle',0,0,RR,.022,.354,alloy)
for s in sides:
    plate('Boxed swing beam', [(-.058,.352),(.066,.383),(.283,.448),(.517,.519),(.594,.485),(.593,.409),(.388,.362),(.117,.308),(-.056,.296)],s*.153,.042,titan,.009)
    plate('Swing recess',[(.123,.367),(.48,.472),(.51,.448),(.4,.403),(.204,.359)],s*.174,.004,rim,.002)
    plate('Adjuster rail',[(-.041,.354),(.08,.354),(.086,.305),(-.039,.305)],s*.177,.01,black,.002)
    cap('Rear nut',0,s*.186,RR,.019,s)
    rod('Tensioner',(-.063,.14*s,.328),(.054,.14*s,.328),.006,alloy)

collection('30  /  Monocoque and rider')
parent=root
shell('Seat subframe',[(-.193,.045,.928,.96),(.006,.093,.823,.918),(.201,.105,.758,.866),(.358,.115,.713,.793),(.55,.105,.686,.813),(.659,.143,.62,.83)],carbon,2)
# Transverse section lofts preserve the creases through the centreline.
# Coordinates are lateral offset and a closed profile in the X/Z plane.
def folded(name, sections, material, radius, side=None):
    if side is None:
        assert sections[0][0]==0
        sections=[(-y,p) for y,p in sections[:0:-1]]+sections
    rows=[[(x,(side or 1)*y,z) for x,z in p] for y,p in sections]
    o=skin(name,rows,material,bev=radius,smooth=True)
    # Keep the long flow of the panels. Creases break at the folded edges.
    o.data.set_sharp_from_angle(angle=.46)
    if name in ('Brow','Blade tail','Aft diffuser'):
        for edge in o.data.edges:
            a,b=(o.data.vertices[i].co for i in edge.vertices)
            if abs(a.y)+abs(b.y)<1e-6 or (name=='Brow' and abs(abs(a.y)-.036)<1e-5 and abs(a.y-b.y)<1e-5):
                edge.use_edge_sharp=True
    return o

collection('32  /  Diamond tail')
folded('Blade tail',[
    (0,[(-.302,1.037),(-.297,1.045),(.055,.979),(.166,.945),(.257,.806),(.208,.803),(.056,.913),(-.194,.982)]),
    (.034,[(-.261,1.019),(-.255,1.027),(.063,.971),(.168,.943),(.257,.803),(.208,.799),(.05,.905),(-.183,.97)]),
    (.114,[(-.149,.974),(-.144,.981),(.082,.952),(.182,.921),(.254,.801),(.205,.796),(.046,.886),(-.112,.932)]),
    (.151,[(-.094,.949),(-.088,.956),(.084,.926),(.174,.901),(.224,.835),(.21,.826),(.046,.895),(-.069,.928)]),
    (.161,[(-.072,.94),(-.069,.945),(.082,.917),(.157,.896),(.198,.846),(.185,.842),(.059,.891),(-.057,.931)])
],red,.0022)
folded('Aft diffuser',[
    (0,[(-.262,1.017),(-.092,.966),(.133,.887),(.308,.778),(.266,.743),(.115,.774),(-.104,.862),(-.161,.916)]),
    (.062,[(-.21,.986),(-.06,.94),(.14,.874),(.309,.778),(.255,.74),(.115,.762),(-.068,.854),(-.146,.92)]),
    (.115,[(-.144,.965),(-.037,.925),(.146,.86),(.273,.775),(.224,.762),(.09,.779),(-.025,.842),(-.113,.923)]),
    (.15,[(-.094,.941),(-.018,.911),(.122,.867),(.222,.823),(.202,.797),(.094,.805),(-.007,.855),(-.067,.917)]),
    (.162,[(-.064,.932),(.006,.918),(.12,.898),(.211,.843),(.189,.827),(.099,.829),(.014,.874),(-.041,.913)])
],black,.002)
# Short tapered lens cassette. X follows the slope of the rear face.
def rear_lens(name,outline,depth,mat):
    rows=[[(x+1.11*(1.007-z),y,z) for y,z in outline] for x in (depth,depth+.051)]
    return skin(name,rows,mat,bev=.00085,smooth=False)
rear_lens('Tail lamp bezel',[(-.058,1.003),(0,1.019),(.058,1.003),(0,.928)],-.256,black)
rear_lens('Tail lamp recess',[(-.051,1.001),(0,1.013),(.051,1.001),(0,.936)],-.258,dark)
for j in (-1,0,1):
    u=j*.017
    lo=.952+abs(j)*.013
    hi=1.002-abs(j)*.007
    rear_lens('Tail blade lamp',[(u-.002,lo),(u+.002,lo),(u+.0026,hi),(u-.0026,hi)],-.26,stop)
collection('30  /  Monocoque and rider')
shell('Saddle',[(.176,.109,.844,.921),(.196,.138,.806,.936),(.244,.149,.781,.886),(.301,.148,.774,.83),(.36,.139,.773,.83),(.43,.126,.779,.83),(.471,.119,.781,.83),(.536,.107,.788,.834),(.60,.096,.802,.865),(.625,.101,.805,.886)],leather)
shell('Tank',[(.519,.104,.807,.845),(.553,.12,.748,.912),(.637,.155,.704,.998),(.731,.195,.719,1.045),(.858,.209,.749,1.069),(.969,.188,.777,1.045),(1.023,.152,.792,.988),(1.045,.097,.83,.934)],red,3,
      [(0,0),(.75,0),(.77,.18),(.79,.37),(.93,.48),(1,.58),(1,.74),(.88,.88),(.55,.97),(0,1)])
rod('Fill recess',(.84,0,1.046),(.84,0,1.065),.063,black,K=48)
rod('Fuel bezel',(.84,0,1.064),(.84,0,1.068),.052,alloy,K=64)
rod('Fuel door',(.84,0,1.067),(.84,0,1.07),.04,titan,K=48)
for n in range(6):
    p=V((.84+cos(n*pi/3)*.047,sin(n*pi/3)*.047,1.068))
    rod('Filler fastener',p,p+V((0,0,.002)),.003,rim,K=6,b=.0001)
rod('Bearing spine with bore',(ax(.71),0,.71),(ax(.879),0,.879),.058,black)
for s in sides:
    plate('Cast pivot cheek',[(.421,.722),(.553,.773),(.879,.821),(.828,.73),(.632,.538),(.623,.382),(.518,.324),(.468,.367),(.518,.576)],s*.157,.044,rim,.012)
    disk('Pivot sleeve',.568,s*.168,.446,.056,.065,black)
    cap('Pivot spindle',.568,s*.205,.446,.027,s,titan)
    plate('Rearset heel guard',[(.34,.424),(.52,.455),(.56,.399),(.462,.364),(.373,.363)],s*.194,.012,carbon,.005)
    rod('Foot peg',(.456,s*.175,.375),(.456,s*.263,.375),.011,alloy)
    for i in range(9):disk('Peg knurl',.456,s*(.212+i*.0055),.375,.0115,.002,titan,18,.00025)
    rod('Pedal',(.456,s*.216,.363),(.566,s*.223,.351),.006,alloy)
    disk('Toe grip',.566,s*.24,.351,.009,.04,rubber)
    panel('Knee hollow',[(.564,.827,.108,.588,.831,.13,0),(.621,.771,.146,.659,.897,.17,.009),(.765,.762,.177,.814,.935,.215,.002),(.873,.82,.193,.937,.934,.19,.006),(.963,.904,.177,.975,.928,.179,.003)],s,carbon,.009,2)
    panel('Spar',[(.492,.648,.156,.487,.716,.143,.012),(.631,.536,.163,.701,.772,.178,.031),(.794,.621,.202,.863,.792,.199,.021),(1.096,.752,.123,1.079,.847,.153,.009),(1.21,.748,.03,1.214,.823,.047,0)],s,titan,.043,2)
    rod('Lift handle',(.026,s*.086,.86),(.159,s*.086,.824),.012,black)
    curve('Seat piping',[(.254,s*.142,.846),(.31,s*.142,.802),(.449,s*.126,.806),(.538,s*.103,.808)],.002,rim)
collection('40  /  Sculpted aero')
parent=root
shell('Keel',[(.437,.086,.214,.233),(.453,.141,.163,.232),(.5,.17,.143,.27),(.666,.179,.142,.293),(.949,.166,.142,.343),(1.016,.17,.151,.337),(1.044,.122,.244,.298)],black,2)
for s in sides:
    # Recess the right blade below the exhaust. The port emerges from the graphite keel.
    cut=[(.412,.192,.145,.431,.202,.159,0),(.447,.163,.15,.524,.202,.183,.004),(.574,.144,.147,.726,.17,.18,.012),(.715,.141,.144,.782,.248,.214,.021),(.79,.141,.144,.924,.452,.228,.031)]
    standard=[(.401,.257,.158,.418,.303,.189,0),(.426,.204,.178,.513,.284,.215,.005),(.542,.145,.151,.814,.35,.221,.027),(.759,.14,.143,.97,.488,.229,.036)]
    panel('Belly blade',(cut if s<0 else standard)+[(.955,.144,.145,1.053,.486,.193,.04),(1.016,.166,.15,1.065,.35,.164,.016),(1.041,.247,.16,1.05,.253,.161,.001)],s,deep,.014)
    inset=[(.774,.238,.209,.786,.24,.214,0),(.812,.242,.223,.826,.265,.228,.002),(.869,.273,.23,.878,.309,.233,.005)]
    stripe=[(.431,.252,.184,.421,.261,.19,0),(.533,.24,.21,.548,.259,.215,.002),(.802,.266,.226,.843,.317,.233,.005)]
    panel('Chin porcelain',(inset if s<0 else stripe)+[(.969,.328,.234,1.005,.406,.23,.007),(1.015,.382,.213,1.047,.445,.207,0)],s,paint,.007)
    panel('Radiator gill',[(.65,.549,.18,.665,.577,.18,0),(.73,.493,.216,.779,.671,.214,.022),(.91,.429,.214,.96,.739,.238,.024),(1.044,.409,.193,1.179,.72,.241,.024),(1.071,.46,.181,1.263,.72,.207,.012)],s,dark,.024)
    panel('Side fairing',[(.639,.659,.184,.647,.669,.185,0),(.75,.603,.215,.79,.736,.196,.026),(.945,.587,.258,.953,.812,.209,.016),(1.088,.592,.269,1.113,.799,.25,.021),(1.235,.693,.25,1.294,.837,.265,.018),(1.312,.761,.222,1.393,.825,.224,.018)],s,red,.018)
    panel('Scythe',[(.679,.657,.207,.696,.668,.208,.003),(.831,.661,.245,.827,.714,.235,.004),(1.024,.667,.278,1.054,.758,.267,.004),(1.145,.682,.285,1.211,.794,.272,.004),(1.309,.791,.263,1.328,.818,.26,0)],s,paint,.007)
    panel('Lower ram return',[(.586,.456,.2,.607,.454,.2,.002),(.751,.431,.22,.811,.504,.24,.013),(.88,.391,.222,.97,.54,.267,.03),(1.002,.371,.215,1.135,.611,.263,.024),(1.053,.388,.186,1.205,.666,.25,.026),(1.078,.48,.185,1.223,.675,.24,.014)],s,red,.015)
    panel('Carbon undercut',[(.755,.541,.236,.767,.546,.24,0),(.924,.54,.257,1.002,.57,.269,.008),(1.046,.554,.262,1.125,.634,.276,.008),(1.192,.659,.261,1.204,.665,.254,0)],s,carbon,.008)
collection('42  /  Option 05 nose')
weave=mat('20 | Splitter twill','252932',.48,.34,.18)
nodes=weave.node_tree.nodes
wire=weave.node_tree.links.new
coords=nodes.new('ShaderNodeTexCoord')
bias=nodes.new('ShaderNodeVectorRotate')
bias.inputs['Angle'].default_value=.72
wire(coords.outputs['Object'],bias.inputs['Vector'])
cloth=nodes.new('ShaderNodeTexChecker')
cloth.inputs['Scale'].default_value=310
cloth.inputs['Color1'].default_value=rgb('161b22')
cloth.inputs['Color2'].default_value=rgb('3a414a')
wire(bias.outputs['Vector'],cloth.inputs['Vector'])
wire(cloth.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
# Raised outer shoulders flow down to one central prow. The upper seam
# is the mounting flange for the swept screen.
folded('Brow',[
    (0,[(1.62,.751),(1.617,.771),(1.475,.891),(1.362,.949),(1.284,.948),(1.308,.887),(1.46,.81),(1.577,.757)]),
    (.036,[(1.587,.78),(1.58,.792),(1.455,.898),(1.344,.961),(1.274,.947),(1.306,.886),(1.45,.831),(1.565,.784)]),
    (.144,[(1.462,.852),(1.457,.867),(1.348,.947),(1.242,.986),(1.255,.983),(1.287,.917),(1.366,.873),(1.451,.855)]),
    (.216,[(1.367,.897),(1.36,.909),(1.285,.951),(1.266,.976),(1.248,.969),(1.278,.933),(1.307,.903),(1.358,.898)]),
    (.25,[(1.302,.913),(1.299,.921),(1.253,.943),(1.247,.949),(1.243,.94),(1.248,.925),(1.258,.914),(1.291,.909)])
],red,.0022)
folded('Intake liner',[
    (0,[(1.6,.752),(1.511,.827),(1.334,.923),(1.339,.788),(1.367,.744),(1.51,.743)]),
    (.13,[(1.458,.78),(1.419,.869),(1.321,.911),(1.333,.817),(1.357,.723),(1.413,.737)]),
    (.214,[(1.345,.807),(1.342,.898),(1.277,.919),(1.26,.836),(1.283,.744),(1.319,.744)])
],dark,.003)
# The lamps share the leading edge of the recess, with tapered ends.
# Each station holds lateral offset, forward extent, centre height and half-height.
light_path=[(.016,1.599,.753,.0008),(.042,1.575,.766,.002),
            (.085,1.529,.789,.0048),(.168,1.431,.837,.0064),
            (.211,1.372,.864,.0045),(.242,1.313,.893,.001)]
for s in sides:
    folded('Running recess',[(y,[(x,z+.003),(x-.008,z+.018),(x-.065,z+.04),
        (x-.068,z-.036),(x-.037,z-.048),(x-.005,z-.012)])
        for y,x,z,h in light_path],black,.0018,s)
    folded('Light guide',[(y,[(x+.002,z-h),(x+.002,z+h),(x-.012,z+h),(x-.012,z-h)])
        for y,x,z,h in light_path[1:]],lamp,.0008,s)
    # Lateral return supporting the outside of the lamp and the wing root.
    folded('Ram cheek',[
        (.159,[(1.344,.779),(1.341,.832),(1.302,.913),(1.28,.837),(1.283,.754),(1.321,.734)]),
        (.20,[(1.324,.762),(1.316,.816),(1.278,.922),(1.233,.839),(1.228,.737),(1.31,.722)]),
        (.239,[(1.299,.776),(1.282,.826),(1.259,.929),(1.213,.836),(1.209,.75),(1.279,.73)]),
        (.25,[(1.295,.779),(1.282,.823),(1.259,.919),(1.233,.842),(1.224,.757),(1.261,.747)])
    ],red,.0025,s)
    folded('Winglet',[
        (0,[(1.611,.749),(1.555,.759),(1.438,.742),(1.434,.729),(1.563,.735),(1.609,.743)]),
        (.09,[(1.542,.732),(1.48,.751),(1.351,.741),(1.343,.73),(1.461,.723),(1.539,.725)]),
        (.195,[(1.439,.7),(1.363,.735),(1.237,.735),(1.241,.722),(1.352,.704),(1.436,.692)]),
        (.25,[(1.339,.689),(1.315,.719),(1.212,.72),(1.21,.71),(1.295,.691),(1.334,.682)]),
        (.266,[(1.305,.69),(1.292,.703),(1.23,.706),(1.227,.699),(1.282,.69),(1.303,.686)])
    ],weave,.0014,s)
# Centre spine and two wind-deflecting side planes, with a closed inner return.
# Per-section points at centre, inner and outer folds, then the sill.
cab=[
 [(1.088,1.156),(1.084,1.154),(1.081,1.146),(1.074,1.108),(1.065,1.003)],
 [(1.103,1.158),(1.101,1.156),(1.096,1.148),(1.087,1.103),(1.08,1.0)],
 [(1.195,1.13),(1.19,1.128),(1.182,1.111),(1.16,1.065),(1.139,.986)],
 [(1.329,1.042),(1.32,1.04),(1.298,1.032),(1.254,1.013),(1.209,.963)],
 [(1.473,.942),(1.432,.947),(1.395,.964),(1.318,.979),(1.256,.954)],
 [(1.548,.85),(1.485,.884),(1.424,.924),(1.34,.957),(1.269,.939)],
 [(1.55,.839),(1.487,.88),(1.427,.92),(1.341,.951),(1.275,.933)]]
screen=[]
for row,w in zip(cab,[.162,.165,.179,.18,.177,.166,.159]):
    half=[(x,w*t,z) for (x,z),t in zip(row,[0,.28,.53,.81,1])]
    screen.append([(x,-y,z) for x,y,z in half[:0:-1]]+half)
skin('Windscreen',[r+[(x-.003,y*.979,z-.0035) for x,y,z in reversed(r)] for r in screen],
     glass,sub=2,ribbon=True)
curve('Rolled upper lip',screen[0],.0027,black)
for s in [0,-1]:curve('Screen rail',[row[s] for row in screen],.0045,black)
collection('50  /  Powertrain')
parent=root
# Enclosed crank chamber and transmission core.
shell('Crankcase',[(.505,.091,.365,.495),(.551,.13,.296,.547),(.701,.166,.231,.604),(.843,.17,.224,.59),(.938,.153,.295,.519),(.969,.102,.41,.508)],titan,2)
plate('Barrel',[(.653,.487),(.792,.44),(.973,.674),(.797,.74)],0,.32,iron,.018)
plate('Cam cover',[(.757,.693),(.952,.638),(1.002,.724),(.795,.797)],0,.342,rim,.017)
for j in range(7):
    h=j*.018
    plate('Cooling rib',[(.70+h*.53,.536+h),(.87+h*.6,.493+h),(.876+h*.6,.50+h),(.71+h*.53,.544+h)],0,.335,titan,.003)
for s in sides:
    for x,z,r in [(.77,.381,.114),(.881,.422,.073),(.641,.411,.065),(.704,.516,.045)]:
        y=s*(.184 if r>.1 else .16)
        disk('Clutch housing',x,y,z,r,.068,rim,56,.005)
        disk('Raised case',x,y+s*.033,z,r*.88,.02,brass if r>.1 else titan,56,.005)
        band('Face relief',x,y+s*.043,z,r*.7,.002,.004,alloy)
        disk('Boss',x,y+s*.044,z,r*.28,.008,black,40,.002)
        cap('Inspection',x,y+s*.049,z,.013,s,titan)
        for i in range(10):
            cap('Cover bolt',x+r*.92*cos(tau*i/10),y+s*.036,z+r*.92*sin(tau*i/10),.0045,s)
    for x,z in [(.516,.603),(.555,.664),(.627,.69),(.479,.716),(.533,.413),(.487,.389)]:
        cap('Frame hardware',x,s*.182,z,.009,s)
    curve('Coolant',[(.885,s*.16,.529),(.902,s*.186,.61),(.989,s*.183,.627),(1.043,s*.152,.61)],.018,rubber)
    curve('Return',[(.636,s*.13,.709),(.569,s*.191,.618),(.594,s*.19,.482),(.665,s*.177,.389)],.009,black)
    curve('Harness',[(.399,s*.081,.753),(.518,s*.153,.661),(.597,s*.164,.617),(.689,s*.152,.694)],.008,rubber)
# Radiator with individually modelled fins.
plate('Heat exchanger',[(.958,.421),(1.01,.409),(1.126,.663),(1.078,.683)],0,.351,black,.005)
for i in range(35):
    z=.415+.007*i;x=1.013+(z-.41)*.452
    rod('Radiator fin',(x,-.169,z),(x,.169,z),.0017,titan,K=8,b=0)
for s in [-1,0,1]:rod('Core rail',(1.015,s*.171,.41),(1.134,s*.171,.663),.008,rim,K=14)
for i in range(4):
    y=(i-1.5)*.068
    curve('Header',[(.921,y,.566),(.966,y,.503),(.977,y,.367),(.954,y,.248),(.861,y,.205),(.631,y*.6-.068,.199),(.592,-.196,.246)],.023,brass)
    rod('Port flange',(.912,y,.563),(.939,y,.54),.032,titan)
# Silencer and recessed genuine annular outlet, right side.
a=V((.029,-.282,.503));v=V((.872,.024,-.489)).normalized()
disk('Heat socket',.664,-.175,.231,.055,.042,carbon,64,.004)
band('Inconel flange',.664,-.197,.231,.047,.006,.01,titan,64)
curve('Collector',[(.664,-.184,.231),(.663,-.212,.231),(.638,-.256,.235),(.579,-.272,.245),(.421,-.281,.286),a+.361*v,a+.29*v],.036,brass)
def cone(n,p,q,r1,r2,m):
    return rod(n,a+p*v,a+q*v,r1,m,r2,56,.002)
cone('Silencer',.046,.293,.069,.063,titan)
cone('Swage',.283,.337,.064,.035,brass)
cone('Carbon end cap',.019,.079,.049,.071,carbon)
cone('Dark throat',.014,.024,.038,.041,dark)
u=v.orthogonal().normalized();b=v.cross(u)
skin('Titanium outlet',[[a+v*h+r*(cos(t)*u+sin(t)*b) for h,r in [(0,.039),(.03,.052),(.03,.036),(.0,.034)]] for t in (i*tau/64 for i in range(64))],alloy,.0008,loop=True)
for h in [.064,.183,.277]:
    cone('Silencer clamp',h,h+.012,.072-h*.02,.072-h*.02,alloy if h!=.183 else black)
    for j in range(8):
        d=u*cos(pi*j/4)+b*sin(pi*j/4)
        rod('Rivet',a+(h+.005)*v+.064*d,a+(h+.005)*v+.073*d,.003,titan,K=12,b=.0002)
rod('Pipe stay',(.184,-.281,.451),(.345,-.089,.764),.009,titan)
cap('Exhaust stay',.185,-.31,.469,.009,-1)
# Rising rate rear unit inboard.
p=V((.376,0,.419));q=V((.493,0,.733));v=(q-p).normalized()
rod('Shock ram',p,q,.017,silver)
rod('Damper',p+v*.17,q,.031,gold)
for h in [.036,.255,.274]:
    rod('Coil seat',p+h*v,p+(h+.016)*v,.048,titan)
curve('Spring',[p+v*(.051+.206*i/256)+.039*(V((0,1,0))*cos(tau*8*i/256)+v.cross(V((0,1,0)))*sin(tau*8*i/256)) for i in range(257)],.0065,gold,poly=True,res=2)
for h in [p,q]:disk('Eyelet',h.x,0,h.z,.026,.14,titan)
for s in sides:
    rod('Suspension clevis',(.375,s*.126,.417),(.376,s*.061,.419),.023,titan)
    rod('Subframe strut',(.151,s*.104,.79),(.511,s*.161,.596),.012,rim)
collection('55  /  Final drive')
# Static reference chain in the chain line inside the left arm.
for x,z,R,N,par in [(0,RR,.123,46,rear),(.65,.437,.054,20,root)]:
    parent=par
    band('Sprocket race',x,.119,z,R,.009,.023,brass,96)
    disk('Drive flange',x,.101,z,.053,.029,titan)
    for j in range(N):
        t=j*tau/N
        rod('Sprocket tooth',(x+cos(t)*(R-.006),.119,z+sin(t)*(R-.006)),(x+cos(t)*(R+.005),.119,z+sin(t)*(R+.005)),.006,brass,.0035,8,.0005)
    if x==0:
        for j in range(8):
            t=j*tau/8
            spokes('Sprocket web',x,z,t,[(.03,0,.011,.119,.006),(.056,.02,.012,.119,.005),(.084,.08,.009,.119,.004),(.107,.19,.017,.119,.005),(.111,.23,.014,.119,.005)],titan)
            cap('Drive bolt',.045*cos(t),.116,z+.045*sin(t),.005,1)
parent=root
phi=math.atan2(.437-RR,.65);alpha=math.acos((.123-.054)/math.hypot(.65,.437-RR))
def orbit(x,z,r,t):return V((x+r*cos(t),.12,z+r*sin(t)))
pts=[]
for j in range(25):pts.append(orbit(0,RR,.123,phi+alpha+(tau-2*alpha)*j/24))
u1=orbit(.65,.437,.054,phi-alpha);u2=pts[-1]
pts.extend([u2.lerp(u1,i/40) for i in range(1,40)])
for j in range(11):pts.append(orbit(.65,.437,.054,phi-alpha+2*alpha*j/10))
u1=pts[0];u2=pts[-1]
pts.extend([u2.lerp(u1,i/40) for i in range(1,40)])
for j,p in enumerate(pts):
    q=pts[(j+1)%len(pts)]
    disk('Roller',p.x,p.y,p.z,.0058,.015,iron,14,.0003)
    for s in [-1,1]:
        off=V((0,s*(.0067+.0017*(j%2)),0))
        rod('Link',p+off,q+off,.0034,brass if j%2 else titan,K=8,b=.00045)
    disk('Pin',p.x,.129,p.z,.0027,.003,alloy,10,.0003)
plate('Chain guard',[(.045,.478),(.362,.498),(.459,.534),(.233,.527),(.107,.507)],.12,.018,carbon,.005)
rod('Guard bracket',(.259,.151,.423),(.259,.126,.517),.009,rim)
collection('60  /  Cockpit and controls')
parent=steer
for s in sides:
    rod('Clip on',(fork(.866),s*.113,.866),(1.101,s*.246,.873),.014,titan)
    a=V((1.055,s*.302,.873));v=V((-.42,s*.907,0)).normalized()
    rod('Grip '+str(s),a-.061*v,a+.061*v,.016,rubber,K=48)
    for i in range(16):
        p=a+(.007*i-.054)*v
        rod('Grip rib',p,p+.002*v,.0167,carbon,K=32,b=.0002)
    rod('Bar end',a+.059*v,a+.075*v,.019,black,b=.002)
    rod('Switch housing',a-.091*v,a-.06*v,.029,black,K=32,b=.003)
    for j,m in enumerate([red,gold,alloy]):
        p=a-.076*v+V((-.009,0,.024-j*.014))
        rod('Thumb switch',p,p+V((-.018,0,0)),.005,m,K=16)
    rod('Lever pivot',a-.105*v,(1.158,s*.228,.903),.012,black)
    curve('Control lever',[(1.158,s*.228,.903),(1.119,s*.277,.896),(1.088,s*.328,.889),(1.086,s*.353,.89)],.0065,alloy)
    disk('Lever end',1.086,s*.352,.89,.009,.014,alloy)
    curve('Control line',[(1.132,s*.213,.889),(1.182,s*.199,.931),(1.236,s*.163,.905),(1.214,s*.087,.821)],.004,rubber)
rod('Master cylinder',(1.133,-.242,.881),(1.133,-.242,.934),.024,brass)
rod('Reservoir cap',(1.133,-.242,.931),(1.133,-.242,.94),.026,black)
parent=root
rod('Dash mount',(1.175,0,.838),(1.211,0,.965),.013,titan)
gauge=[]
gauge.append(plate('Dash housing',[(1.205,.924),(1.277,1.015),(1.309,.987),(1.232,.904)],0,.211,black,.009))
gauge.append(plate('Dash glass',[(1.209,.932),(1.268,1.009),(1.271,1.005),(1.214,.928)],0,.194,glass,.002))
def dial(y,h,dy,dh,m):
    x=1.241+h*.785
    gauge.append(rod('TFT ribbon',(x-.003,y,.961+h),(x+dh*.785-.003,y+dy,.961+h+dh),.0017,m,K=12,b=0))
for j in range(25):dial((j-12)*.0068,.021,0,.005,lamp if j<15 else (red if j<21 else titan))
for y in [-.058,.033,.069]:
    for h in [-.022,-.014,-.006]:dial(y,h,.016,0,alloy)
for h in [-.019,0,.019]:dial(-.016,h,.022,0,lamp)
for y in [-.016,.006]:dial(y,-.019,0,.038,lamp)
for o in gauge:o.location+=V((-.055,0,.018))
collection('70  /  Fixings and cutlines')
parent=root
for s in sides:
    for x,y,z in [(.762,.234,.674),(.991,.264,.721),(1.249,.258,.75),(.947,.226,.31),(.596,.201,.239),(.567,.209,.454)]:
        if s<0 and x==.596:continue
        cap('Quarter turn',x,y*s,z,.005,s)
    for k in range(3):
        curve('Outlet spline',[(.843+k*.052,s*(.248+.009*k),.55),(.851+k*.054,s*(.251+.011*k),.56),(.909+k*.054,s*(.262+.009*k),.596)],.0035,titan)
    curve('Carbon tip edge',[(.688,s*.208,.648),(.857,s*.247,.605),(1.008,s*.267,.597),(1.109,s*.266,.632)],.003,black)
    curve('Seat stitch',[(.263,s*.126,.836),(.335,s*.119,.82),(.426,s*.107,.819),(.518,s*.086,.822)],.0012,titan)
    curve('Intake stay',[(1.078,s*.129,.769),(1.202,s*.19,.769),(1.353,s*.192,.803)],.011,black)
    # Follow the actual subdivided shoulder, bury both ends of the coach line.
    tank=B.data.objects['Tank'].evaluated_get(B.context.evaluated_depsgraph_get())
    edge=[]
    for i in range(21):
        t=i/20
        x=.631+.301*t
        z=.883+.061*t+.031*sin(t*pi)
        ok,hit,_,_=tank.ray_cast((x,s*.35,z),(0,-s,0))
        assert ok
        hit.y-=s*(.0021 if i in (0,20) else .00025)
        edge.append(hit)
    curve('Tank scallop',edge,.00185,deep)
    for j in range(3):
        parent=rear
        arc('Sidewall emboss',0,.099*s,RR,.272+.003*j,.001,.001,100,185,tyre,48,0)
        parent=front
        arc('Sidewall emboss',L,.059*s,RF,.256+.002*j,.001,.001,112,184,tyre,44,0)

    parent=root

# Blender's bevel caps carry independent seam vertices. Weld the authored tube ends.
# Keep the original control curves as named paths in the file for re-editing.
B.context.view_layer.update()
dg=B.context.evaluated_depsgraph_get()
for o in list(S.objects):
    if o.type!='CURVE':continue
    o.data.use_fake_user=True
    m=B.data.meshes.new_from_object(o.evaluated_get(dg))
    bm=bmesh.new();bm.from_mesh(m)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-7)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(m);bm.free();m.update()
    name=o.name;coll=o.users_collection[0]
    nd=new('tube',m);nd.parent=o.parent;nd.matrix_parent_inverse=o.matrix_parent_inverse
    nd['editable_path']=o.data.name
    B.data.objects.remove(o,do_unlink=True)
    nd.name=name
collection('90  /  Studio')
parent=None
S.world=B.data.worlds.new('White room')
S.world.use_nodes=True
bg=S.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.64,.71,.84,1)
bg.inputs[1].default_value=.53
floor=mat('Studio sweep','a9b0ba',.06,.42)
plate('Ground',[(-60,-.08),(60,-.08),(60,-.0001),(-60,-.0001)],0,100,floor,0)
def light(n,p,w,h,power,temp,aim=(.71,0,.52)):
    l=B.data.lights.new(n,'AREA')
    l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=power;l.color=temp
    o=new(n,l);o.location=p;o.rotation_euler=(V(aim)-o.location).to_track_quat('-Z','Y').to_euler()
light('Soft loft',(.31,-.35,3.6),3.4,1.4,215,(1,.979,.938))
light('Cool edge',(.7,2.6,2.1),3.5,.4,220,(.78,.88,1))
light('Blade',(-1.6,-.9,1.55),.52,2,92,(1,.855,.69))
light('Front card',(3.6,-1.3,2.25),1,2.35,130,(1,.976,.94))
light('Floor pool',(.2,.4,2.3),2.4,1.4,48,(1,1,1),(.4,1.85,0))
cam=new('Studio lens',B.data.cameras.new('Review'))
S.camera=cam
cam.data.lens=68
cam.location=(3.55,-3.81,1.42)
cam.rotation_euler=(V((.737,0,.55))-cam.location).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x=1920;S.render.resolution_y=1080
S.render.image_settings.color_mode='RGB'
S.render.engine='CYCLES'
S.cycles.samples=12;S.cycles.use_denoising=True;S.cycles.max_bounces=4
S.cycles.device='CPU'
S.view_settings.exposure=-.22
S.render.film_transparent=False
S.render.use_persistent_data=True
S.render.image_settings.color_depth='8'
S.render.image_settings.file_format='PNG'
for area in B.context.screen.areas:
    if area.type=='VIEW_3D':
        a=area.spaces.active;a.overlay.show_overlays=False
        a.region_3d.view_perspective='CAMERA'
        a.shading.color_type='MATERIAL'
        a.shading.show_cavity=True
        a.shading.cavity_type='BOTH'
        a.shading.show_specular_highlight=True
        a.shading.light='STUDIO'
B.context.view_layer.update()
S['Design']='Vela revision 06 / Option 05'
S['Source']='GameWePlay / S07 Vela / metres / X forward / Y left / Z up'
S['State']='Isolated form study. Select Root to position. Steering local Z, wheels local Y. No runtime integration.'
B.context.preferences.filepaths.save_version=0
if not study:
    rest={};counts=[0]*6
    dg=B.context.evaluated_depsgraph_get()
    for o in S.objects:
        if o.type!='MESH' or o.name=='Ground':continue
        rest[o.name]=[list(v) for v in o.matrix_world]
        ev=o.evaluated_get(dg);m=ev.to_mesh()
        ct=[len(o.data.vertices),len(o.data.polygons),len(o.data.loop_triangles),len(m.vertices),len(m.polygons),len(m.loop_triangles)]
        counts=[a+b for a,b in zip(counts,ct)];ev.to_mesh_clear()
    (out/'evidence').mkdir(exist_ok=True)
    (out/'evidence'/'rest.json').write_text(json.dumps([rest,counts]))
print('MODELED',len(S.objects),S.name,flush=True)
B.ops.wm.save_as_mainfile(filepath=str(out/('Study.blend' if study else 'S07-Vela.blend')),compress=True)
