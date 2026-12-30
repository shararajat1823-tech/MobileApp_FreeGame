# Load the saved file before running. Use -- OUTPUT_DIRECTORY preset [width] [samples].
import bpy as B, sys, math, time
from pathlib import Path
from mathutils import Vector as V
from math import cos,sin,pi
a=sys.argv[sys.argv.index('--')+1:]
out=Path(a[0]);mode=a[1]
S=B.context.scene;c=S.camera;r=S.render
r.resolution_x=W=int(a[2]) if len(a)>2 else 1200
r.resolution_y=H=round(W*9/16)
r.resolution_percentage=100
S.cycles.samples=int(a[3]) if len(a)>3 else 5
S.cycles.use_denoising=True
r.use_persistent_data=True
r.image_settings.file_format='PNG'
r.image_settings.compression=20
S.cycles.max_bounces=3
target=(.709,0,.56)
def pose(loc,look=target,lens=70,ortho=0):
    c.data.type='ORTHO' if ortho else 'PERSP'
    c.data.lens=lens;c.data.ortho_scale=ortho or 2.5
    c.location=loc;c.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler()
    if loc[2]>4:c.rotation_euler=(0,0,0)
    B.context.view_layer.update()
def shot(name):
    t=time.time()
    r.filepath=str(out/(name+'.png'))
    B.ops.render.render(write_still=True)
    print('STILL',name,round(time.time()-t,2),flush=True)
ortho={'Right':(.709,-5,.56),'Left':(.709,5,.56),'Front':(6,0,.56),'Rear':(-5,0,.56),'Top':(.709,0,6)}
def studio(key):
    if key=='Hero':pose((3.5,-3.73,1.42),(.737,0,.55),68)
    elif key=='Aft':pose((-2.24,3.76,1.48),(.65,0,.55),68)
    elif key in ortho:pose(ortho[key],ortho=2.40)
    elif key=='Cockpit':pose((.28,-.28,1.48),(1.125,0,.898),49)
    elif key=='Brake':pose((2.09,-1.76,.632),(1.414,0,.365),47)
    elif key=='Drive':pose((-.24,1.855,.67),(.202,0,.391),46)
    B.data.objects['Ground'].hide_render=key in ortho
    shot(key)
if mode=='review':
    for key in ['Hero','Right','Front','Aft']:studio(key)
elif mode=='studio':
    for key in ['Aft',*ortho,'Cockpit','Brake','Drive']:studio(key)
else:studio(mode)
