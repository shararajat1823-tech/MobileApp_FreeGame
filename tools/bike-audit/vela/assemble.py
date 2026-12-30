# Assemble full-resolution, lossless Blender render tiles without resampling.
from pathlib import Path
import sys
from PIL import Image
out=Path(sys.argv[1])
for n in sys.argv[2:]:
    w={'Hero':3840,'Wire':1920}.get(n,1440)
    h=w*9//16
    im=Image.new('RGB',(w,h))
    for y in range(0,h,480):
        for x in range(0,w,640):
            path=out/'tiles'/n/('%d-%d.png'%(x,y))
            t=Image.open(path)
            left=max(x-48,0);bottom=max(y-48,0)
            right=min(x+688,w);top=min(y+528,h)
            assert t.size==(right-left,top-bottom),(path,t.size,(right-left,top-bottom))
            u=min(w,x+640);v=min(h,y+480)
            im.paste(t.crop((x-left,top-v,u-left,top-y)),(x,h-v))
    im.save(out/'stills'/(n+'.png'))
    print(n,im.size)
