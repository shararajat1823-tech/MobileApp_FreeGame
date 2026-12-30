# Original control drawing. Generate with Python + Pillow, pass the output directory.
from PIL import Image,ImageDraw,ImageFont
import os,sys,math
from pathlib import Path
out=Path(sys.argv[1])
im=Image.new("RGB",(3200,2180),'#f4f5f3')
d=ImageDraw.Draw(im)
ink='#10263b';line='#597385';red='#d53a1c';light='#dce4e7'
def label(x,y,t,n=26,c=ink,b=False):
    try:f=ImageFont.truetype('arialbd.ttf' if b else 'arial.ttf',n)
    except OSError:f=ImageFont.load_default(size=n)
    d.text((x,y),t,font=f,fill=c)
label(88,55,'S07   /   VELA',65,ink,True)
label(88,145,'MOTO APEX     •     SOURCE DESIGN     /     PROVISIONAL PACKAGE STUDY',25,line)
label(2430,80,'07    /    01       +X  FORWARD',32,red,True)
label(2430,135,'ALL VIEWS    0.80 px / mm',25)
d.line((85,207,3115,207),ink,4)
def pt(x,z):return (cx+.8*x,cz-.8*z)
def path(p,c=ink,w=4,filled=False):
    v=[pt(*q) for q in p]
    if filled:d.polygon(v,light)
    d.line(v,c,w,joint='curve')
def circle(x,z,r,c=ink,w=4):
    d.ellipse([pt(x-r,z+r),pt(x+r,z-r)],outline=c,width=w)
def cross(x,z):
    path([(x-25,z),(x+25,z)],red,3);path([(x,z-25),(x,z+25)],red,3)
def dimension(x1,x2,z,t):
    path([(x1,z),(x2,z)],red,2)
    for x in [x1,x2]:path([(x,z-16),(x,z+16)],red,3)
    a,b=pt((x1+x2)/2,z);label(a-56,b+7,t,25,red,True)
def grid(x,z,w,h):
    for j in range(0,w+1,100):path([(x+j,z),(x+j,z+h)],'#e5eaec',1)
    for j in range(0,h+1,100):path([(x,z+j),(x+w,z+j)],'#e5eaec',1)
cx,cz=407,1235
grid(-400,0,2200,1200)
label(90,232,'01   RIGHT     /     RIDER TRIANGLE',24,ink,True)
path([(-395,0),(1800,0)],line,2)
for x,r in [(0,329),(1445,302)]:
    for rad in (r,225,157):circle(x,r,rad,ink if rad==r else line)
    cross(x,r)
    path([(x,r),(x,-90)],line,1)
path([(0,329),(568,446),(815,730),(1200,775),(650,620),(568,446),(0,329)],line,8)
path([(1445,302),(1150,965)],ink,19)
path([(1545,0),(1545-1100*math.tan(math.radians(24)),1100)],red,3)
path([(-240,995),(100,973),(285,852),(420,830),(547,850),(662,1013),(875,1058),(1018,1000),(1030,880),(1340,1000),(1535,814),(1485,734),(1194,672),(1062,437),(979,146),(521,146),(373,287),(502,409),(609,555),(340,740),(15,850),(-240,995)],ink,4,True)
path([(1050,955),(1110,1140),(1280,1070),(1430,913)],ink)
path([(563,646),(971,861),(782,607),(1018,536),(630,538),(563,646)],line)
path([(420,830),(456,386),(1055,873),(420,830)],red,2)
for x,z,t in [(420,830,'SEAT 830'),(456,386,'PEGS 386'),(1055,873,'GRIP 873'),(568,446,'PIVOT')]:
    cross(x,z);a,b=pt(x,z);label(a+15,b-36,t,21,red,True)
dimension(0,1445,-70,'1,445 mm');dimension(1445,1545,-70,'100 trail')
label(90,1420,'02   TOP     /     CONTROL ENVELOPE',24,ink,True)
cx,cz=407,1780
grid(-400,-400,2200,800)
for x,r,w in [(0,329,100),(1445,302,60)]:
    path([(x-r,-w),(x-r,w),(x+r,w),(x+r,-w),(x-r,-w)],line)
    cross(x,0)
outline=[(-240,0),(-124,142),(87,163),(408,126),(573,145),(806,232),(1004,244),(1235,291),(1427,232),(1535,80),(1535,0)]
path(outline+[(x,-y) for x,y in outline[::-1]],ink,4,True)
path([(-400,0),(1800,0)],red,2)
for s in [-1,1]:
    path([(1194,0),(1055,302*s)],ink,14);cross(1055,302*s)
    path([(456,110*s),(456,230*s)],line,12);cross(456,230*s)
for i in (0,1):
    cx,cz=2290+i*555,1235
    label(cx-210,232,['03   FRONT','04   REAR'][i],24,ink,True)
    grid(-300,0,600,1200)
    for s in [-1,1]:
        path([(s*x,z) for x,z in [(0,1140),(119,1100),(185,974),(275,927),(304,770),(238,704),(219,401),(142,146),(0,146)]],ink)
        path([(0,952),(s*302,873)],ink,12)
        path([(s*111,804),(s*111,302)],line,18)
        if i:path([(0,990),(168*s,952),(138*s,859),(0,788)],ink,8)
        else:path([(0,845),(198*s,878),(55*s,786),(0,796)],ink,7)
    w,h=[(60,604),(100,658)][i]
    d.rounded_rectangle([pt(-w,h),pt(w,0)],radius=.8*w,fill=light,outline=ink,width=5)
    dimension(-w,w,-70,str(w*2)+' mm')
label(2020,1430,'GEOMETRY    /    STATIC SAG',31,ink,True)
for i,(k,v) in enumerate([('Steering rake','24°'),('Fork offset','31.48 mm'),('Front / rear radius','302 / 329 mm'),('Clearance minimum','135 mm'),('Steering sweep','±18°'),('Fork / rear compression','65 / 55 mm'),('Seat to bar run','635 mm'),('Datum','Rear contact')]):
    y=1510+i*68;label(2020,y,k,28,line);label(2660,y,v,28,ink,True)
    d.line((2020,y+48,3110,y+48),light,2)
label(88,2110,'SCHEMATIC CONTROL LINES    /    VERIFY AGAINST EVALUATED SURFACES     •     UNITS mm',22,line)
im.save(out/'Dimensions.png')
