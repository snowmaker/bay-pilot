"""Lay out enamel, oxides and contact from the packed surface coordinates."""
import numpy as np, cv2, json
from .texture import *
def surface(name,draw):
 d=json.load(open('work/v2/'+name+'-surface.json'))
 pads=d['pad']
 fields=np.fromfile('work/v2/'+name+'-surface.bin',dtype='f')
 pos=0
 out=np.zeros((d['H'],d['W'],3),'B')
 for i,p in enumerate(d['panels']):
  h,w=p['height'],p['width']
  x,y=p['x'],p['y']
  exposure=fields[pos:pos+w*h].reshape(h,w)
  pos+=w*h
  dx=((np.arange(w,dtype='f')+.5)*p['l']/w)[None,:]
  dy=((np.arange(h,dtype='f')+.5)*p['h']/h)[:,None]
  image=draw(p,dx,dy,exposure,i)
  out[y-pads:y+h+pads,x-pads:x+w+pads]=cv2.copyMakeBorder(np.uint8(np.clip(image,0,255)),pads,pads,pads,pads,cv2.BORDER_REPLICATE)
 assert pos==fields.size
 return out
