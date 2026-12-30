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
stop=mat('18 | Position light','ff1a09',.22,.19,.3,3)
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
def skin(n,rows,mt,bev=0,sub=0,loop=False,smooth=True):
    k=len(rows[0]); l=len(rows)
    fs=[]
    for i in range(l if loop else l-1):
        a=i*k;b=((i+1)%l)*k
        for j in range(k):
            u=(j+1)%k
            fs.append((a+j,a+u,b+u,b+j))
    if not loop: fs.extend([tuple(range(k-1,-1,-1)),tuple(range((l-1)*k,l*k))])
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
anchor('exhaust_0',(.029,-.219,.503),root)
anchor('dash',(1.244,0,.961),steer)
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
            t=a+(j*.37)*tau/N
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
        arc('Radial caliper',x,y,z,R+.014,.049,.049,angle-21,angle+21,titan,18,.006)
        arc('Caliper crown',x,y+s*.024,z,R+.005,.01,.031,angle-16,angle+16,brass,18,.003)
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
    plate('Mudguard stays',[(1.34,.586),(1.406,.61),(1.41,.412),(1.375,.385)],s*.081,.009,carbon,.005)
disk('Front spindle',L,0,RF,.016,.279,alloy)
# Crown and side returns with a continuous inner liner
rows=[]
for i in range(37):
    t=radians(54+82*i/36)
    rows.append([(L+r*cos(t),y,RF+r*sin(t)) for y,r in [(-.083,.277),(-.08,.302),(-.058,.32),(-.032,.325),(0,.327),(.032,.325),(.058,.32),(.08,.302),(.083,.277),(.075,.278),(.069,.302),(.053,.313),(0,.321),(-.053,.313),(-.069,.302),(-.075,.278)]])
skin('Carbon mudguard',rows,carbon,sub=2)
for s in sides:arc('Fender piping',L,s*.08,RF,.304,.002,.005,56,132,red,40)
parent=swing
disk('Rear spindle',0,0,RR,.022,.295,alloy)
for s in sides:
    plate('Boxed swing beam', [(-.058,.352),(.066,.383),(.283,.448),(.517,.519),(.594,.485),(.593,.409),(.388,.362),(.117,.308),(-.056,.296)],s*.139,.042,titan,.009)
    plate('Swing recess',[(.123,.367),(.48,.472),(.51,.448),(.4,.403),(.204,.359)],s*.160,.004,rim,.002)
    plate('Adjuster rail',[(-.041,.354),(.08,.354),(.086,.305),(-.039,.305)],s*.163,.01,black,.002)
    cap('Rear nut',0,s*.172,RR,.019,s)
    rod('Tensioner',(-.063,.14*s,.328),(.054,.14*s,.328),.006,alloy)

collection('30  /  Monocoque and rider')
parent=root
shell('Seat subframe',[(-.193,.045,.928,.96),(.006,.093,.823,.918),(.201,.105,.758,.866),(.358,.115,.713,.837),(.55,.12,.686,.82),(.659,.143,.62,.83)],carbon,2)
shell('Blade tail',[(-.252,.024,.985,.994),(-.237,.078,.966,1.013),(-.18,.122,.922,1.016),(-.106,.165,.891,1.01),(.078,.173,.825,.966),(.187,.158,.785,.931),(.265,.13,.766,.866),(.323,.117,.737,.826)],red)
shell('Aft diffuser',[(-.216,.042,.954,.978),(-.137,.093,.906,.941),(.114,.147,.766,.878),(.207,.126,.745,.836),(.304,.107,.742,.786)],black,2)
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
    panel('Tail negative sweep',[(-.2,.956,.107,-.163,.981,.14,0),(-.075,.908,.161,-.05,.963,.163,.008),(.06,.872,.177,.104,.929,.171,.009),(.142,.847,.167,.203,.884,.157,.003),(.218,.821,.139,.237,.834,.143,0)],s,black,.012,2)
    curve('Tail blade lamp',[(-.227,0,.982),(-.217,s*.086,.98),(-.163,s*.137,.969),(-.043,s*.171,.934)],.007,stop)
    rod('Lift handle',(.026,s*.086,.86),(.159,s*.086,.824),.012,black)
    curve('Seat piping',[(.254,s*.142,.846),(.31,s*.142,.802),(.449,s*.126,.806),(.538,s*.103,.808)],.002,rim)
collection('40  /  Sculpted aero')
parent=root
shell('Keel',[(.392,.086,.214,.233),(.436,.141,.163,.232),(.5,.17,.143,.27),(.666,.179,.142,.293),(.949,.204,.142,.343),(1.016,.17,.151,.337),(1.044,.122,.244,.298)],black,2)
for s in sides:
    panel('Belly blade',[(.342,.257,.158,.418,.303,.189,0),(.426,.204,.178,.513,.284,.215,.005),(.542,.145,.151,.814,.35,.221,.027),(.759,.137,.143,.97,.488,.229,.036),(.955,.144,.145,1.053,.486,.193,.04),(1.016,.166,.15,1.065,.35,.164,.016),(1.041,.247,.16,1.05,.253,.161,.001)],s,deep,.014)
    panel('Chin porcelain',[(.406,.252,.184,.421,.261,.19,0),(.533,.24,.21,.548,.259,.215,.002),(.802,.266,.226,.843,.317,.233,.005),(.969,.328,.234,1.005,.406,.23,.007),(1.015,.382,.213,1.047,.445,.207,0)],s,paint,.007)
    panel('Radiator gill',[(.65,.549,.18,.665,.577,.18,0),(.73,.493,.216,.779,.671,.214,.022),(.91,.429,.214,.96,.739,.238,.024),(1.044,.409,.193,1.179,.72,.241,.024),(1.071,.46,.181,1.263,.72,.207,.012)],s,dark,.024)
    panel('Side fairing',[(.639,.659,.184,.647,.669,.185,0),(.75,.603,.215,.79,.736,.196,.026),(.945,.587,.258,.953,.812,.209,.016),(1.088,.592,.269,1.113,.864,.25,.021),(1.235,.693,.25,1.294,.894,.265,.018),(1.312,.761,.222,1.393,.825,.224,.018)],s,red,.018)
    panel('Scythe',[(.679,.657,.207,.696,.668,.208,.003),(.831,.661,.245,.827,.714,.235,.004),(1.024,.667,.278,1.054,.758,.267,.004),(1.145,.682,.285,1.211,.815,.274,.004),(1.309,.791,.263,1.328,.818,.26,0)],s,paint,.007)
    panel('Lower ram return',[(.586,.456,.2,.607,.454,.2,.002),(.751,.431,.22,.811,.504,.24,.013),(.88,.391,.222,.97,.54,.267,.03),(1.002,.371,.215,1.135,.611,.263,.024),(1.053,.388,.186,1.205,.666,.25,.026),(1.078,.48,.185,1.223,.675,.24,.014)],s,red,.015)
    panel('Carbon undercut',[(.755,.541,.236,.767,.546,.24,0),(.924,.54,.257,1.002,.57,.269,.008),(1.046,.554,.262,1.125,.634,.276,.008),(1.192,.659,.261,1.204,.665,.254,0)],s,carbon,.008)
    # nose side supports and intakes
    panel('Ram cheek',[(1.179,.701,.22,1.184,.833,.234,0),(1.225,.689,.24,1.247,.919,.246,.024),(1.346,.702,.215,1.365,.945,.192,.042),(1.439,.738,.163,1.468,.906,.142,.036),(1.505,.758,.064,1.536,.858,.083,.023),(1.524,.789,.06,1.551,.848,.058,.012)],s,red,.031)
    panel('Running recess',[(1.231,.876,.259,1.238,.889,.263,.002),(1.334,.821,.262,1.348,.895,.252,.011),(1.435,.798,.222,1.466,.869,.19,.016),(1.489,.799,.15,1.532,.848,.111,.019),(1.514,.808,.106,1.533,.822,.085,0)],s,black,.018)
    curve('Light guide',[(1.272,s*.263,.87),(1.384,s*.249,.85),(1.466,s*.202,.825),(1.511,s*.133,.818),(1.53,s*.103,.833)],.005,lamp)
    for j in range(2):
        z=.754-j*.042
        shell('Winglet',[(1.196,.019,z,z+.018),(1.303,.045,z-.011,z+.009),(1.357,.065,z-.009,z+.012),(1.425,.034,z+.017,z+.024)],carbon,2).location.y=s*.27
        rod('Wing stay',(1.346,.19*s,z+.005),(1.346,.317*s,z+.003),.007,carbon)
    curve('Wing blade',[(1.381,.295*s,.74),(1.342,.327*s,.746),(1.323,.32*s,.712)],.004,red)
shell('Brow',[(1.248,.183,.911,.937),(1.318,.213,.895,.979),(1.407,.194,.872,.971),(1.482,.131,.851,.94),(1.554,.086,.838,.889),(1.567,.044,.842,.861)],red,3)
shell('Duct lip',[(1.319,.185,.697,.73),(1.413,.173,.704,.755),(1.515,.098,.752,.785),(1.544,.067,.767,.778)],red)
shell('Intake liner',[(1.36,.149,.719,.915),(1.47,.129,.735,.89),(1.512,.089,.756,.847),(1.52,.072,.77,.835)],dark,2)
for j in range(-5,6):rod('Intake vane',(1.524,j*.010,.774),(1.524,j*.010,.837),.0011,rim,K=10,b=0)
# Hollow open-backed canopy, curved across both axes
def canopy(x,y,z,h):
    return [(x+h*.29*cos(t),y*sin(t),z+h*cos(t)) for t in (radians(-85+170*i/24) for i in range(25))]
cab=[(1.063,.139,.988,.163),(1.081,.148,.987,.164),(1.188,.169,.966,.161),(1.274,.178,.928,.152),(1.359,.166,.9,.112),(1.428,.125,.895,.049),(1.452,.088,.878,.027)]
screen=[canopy(*p) for p in cab]
skin('Windscreen',[r+[(x-.002,y*.976,z-.0035) for x,y,z in reversed(r)] for r in screen],glass,sub=2)
curve('Rolled upper lip',screen[0],.003,black)
for s in [0,-1]:curve('Screen rail',[row[s] for row in screen],.006,black)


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
cam.location=(3.20,-3.22,1.37)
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
S['Source']='GameWePlay / S07 Vela / metres / X forward / Y left / Z up'
S['State']='Isolated form study. Select Root to position. Steering local Z, wheels local Y. No runtime integration.'
B.context.preferences.filepaths.save_version=0
print('MODELED',len(S.objects),S.name,flush=True)
B.ops.wm.save_as_mainfile(filepath=str(out/('Study.blend' if study else 'S07-Vela.blend')),compress=True)
