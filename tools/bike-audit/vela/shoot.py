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
    if W<=1000:
        B.ops.render.render(write_still=True)
    else:
        # Render overlapping crops at the requested native camera resolution.
        # Keep only the centre of each crop. Denoising operates on the extra margin.
        folder=out.parent/'tiles'/name
        folder.mkdir(exist_ok=True,parents=True)
        r.use_border=True;r.use_crop_to_border=True
        for y in range(0,H,480):
            for x in range(0,W,640):
                path=folder/('%d-%d.png'%(x,y))
                if path.exists():continue
                left=max(x-48,0);bottom=max(y-48,0)
                right=min(x+688,W);top=min(y+528,H)
                r.border_min_x=(left+.05)/W;r.border_min_y=(bottom+.05)/H
                r.border_max_x=min(1,(right+.05)/W);r.border_max_y=min(1,(top+.05)/H)
                r.filepath=str(path)
                B.ops.render.render(write_still=True)
        r.use_border=False;r.use_crop_to_border=False
    print('STILL',name,round(time.time()-t,2),flush=True)
ortho={'Right':(.709,-5,.56),'Left':(.709,5,.56),'Front':(6,0,.56),'Rear':(-5,0,.56),'Top':(.709,0,6)}
def studio(key):
    if key=='Hero':pose((3.5,-3.73,1.42),(.737,0,.55),68)
    elif key=='Aft':pose((-2.24,3.76,1.48),(.65,0,.55),68)
    elif key in ortho:pose(ortho[key],ortho=2.40)
    elif key=='Face':pose((3.46,0,.94),(1.38,0,.912),75)
    elif key=='Tail':pose((-1.94,0,1.11),(-.128,0,.94),76)
    elif key=='Cockpit':pose((.28,-.28,1.48),(1.125,0,.898),49)
    elif key=='Brake':pose((2.09,-1.76,.632),(1.414,0,.365),47)
    elif key=='Drive':pose((-.24,1.855,.67),(.202,0,.391),46)
    B.data.objects['Ground'].hide_render=key in ortho or key in ('Face','Tail')
    shot(key)
if mode=='spin':
    # orbit with an open final sample. Closing interval is the same 3 degrees.
    S.render.fps=24
    for i in range(120):
        angle=2*pi*i/120
        pose((.709+5.48*cos(angle),5.48*sin(angle),1.67),lens=64)
        name='Vela-%03d'%i
        if not (out/(name+'.png')).exists():shot(name)
elif mode=='film':
    scene=B.data.scenes.new('S07 | 360')
    scene.render.resolution_x=W;scene.render.resolution_y=H
    scene.render.resolution_percentage=100
    scene.render.fps=24;scene.frame_start=1;scene.frame_end=120
    scene.view_settings.view_transform='Standard'
    seq=scene.sequence_editor_create().sequences
    clip=seq.new_image('Orbit',str(out/'Vela-000.png'),1,1)
    for i in range(1,120):clip.elements.append('Vela-%03d.png'%i)
    clip.frame_final_duration=120
    r=scene.render;r.image_settings.file_format='FFMPEG'
    r.ffmpeg.format='MPEG4';r.ffmpeg.codec='H264';r.ffmpeg.constant_rate_factor='HIGH'
    r.filepath=str(out.parent/'Vela-360.mp4')
    B.ops.render.render(animation=True,scene=scene.name)
elif mode in ['Clay','Wire']:
    pose((3.5,-3.73,1.42),(.737,0,.55),68)
    material=B.data.materials.new('Inspection')
    material.use_nodes=True
    nodes=material.node_tree.nodes;links=material.node_tree.links
    bs=nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(.48,.51,.54,1)
    bs.inputs['Roughness'].default_value=.42
    if mode=='Wire':
        B.data.objects['Ground'].hide_render=True
        for o in S.objects:
            for mod in o.modifiers:
                if mod.type in ['SUBSURF','BEVEL','WEIGHTED_NORMAL']:mod.show_render=False
        wire=nodes.new('ShaderNodeWireframe')
        wire.inputs[0].default_value=.00095
        mix=nodes.new('ShaderNodeMixRGB')
        mix.inputs[1].default_value=(.45,.58,.71,1)
        mix.inputs[2].default_value=(.007,.02,.04,1)
        links.new(wire.outputs[0],mix.inputs[0]);links.new(mix.outputs[0],bs.inputs['Base Color'])
    S.view_layers[0].material_override=material
    shot(mode)
elif mode=='details':
    for key in ['Face','Tail']:studio(key)
elif mode=='proof':
    for key in ['Face','Tail','Hero','Right','Aft']:studio(key)
elif mode=='review':
    for key in ['Hero','Right','Front','Aft']:studio(key)
elif mode=='studio':
    for key in ['Aft',*ortho,'Cockpit','Brake','Drive']:studio(key)
else:studio(mode)
