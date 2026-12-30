"""Encode matching normal and quarter speed review strips. Blender 4.3 background -- <motion>."""
import bpy as B, json, sys
from pathlib import Path
folder=Path(sys.argv[-1])
walking=(folder/'walk.json').exists()
source=json.loads((folder/('walk.json' if walking else 'film.json')).read_text())
assert [len(s['frames']) for s in source]==([180] if walking else [96,72,281])
for repeat,name in [(1,'normal'),(4,'quarter')]:
    if walking:name='walk-'+name
    sc=B.data.scenes.new(name)
    r=sc.render
    r.resolution_x=1440
    r.resolution_y=656
    r.resolution_percentage=100
    r.fps=24
    sc.view_settings.view_transform='Standard'
    frames=[p for section in source for p in section['frames'] for _ in range(repeat)]
    clip=sc.sequence_editor_create().sequences.new_image(name,str(folder/'frames'/frames[0]),1,1)
    for p in frames[1:]:
        clip.elements.append(p)
    clip.frame_final_duration=len(frames)
    sc.frame_start=1
    sc.frame_end=len(frames)
    r.image_settings.file_format='FFMPEG'
    r.ffmpeg.format='MPEG4'
    r.ffmpeg.codec='H264'
    r.ffmpeg.constant_rate_factor='HIGH'
    r.ffmpeg.ffmpeg_preset='REALTIME'
    r.filepath=str(folder/(name+'.mp4'))
    B.ops.render.render(animation=True,scene=sc.name)
    print(name,len(frames),r.filepath,flush=True)
