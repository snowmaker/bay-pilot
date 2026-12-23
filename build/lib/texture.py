"""Offline texture tools. All packed maps are KTX2 / Basis UASTC with mipmaps."""
from pathlib import Path
import subprocess as sp, numpy as np,cv2,os,shutil,sys
from PIL import Image
from .sources import source
cv2.setNumThreads(1)
tmp=Path('work/v2/packed')
out=Path('build/assets')
for path in [tmp,out]: path.mkdir(exist_ok=True,parents=True)
toktx=(shutil.which('toktx') or str(Path('work/v2/ktx/usr/bin/toktx').resolve()))
env=os.environ.copy()
env['LD_LIBRARY_PATH']=str(Path(toktx).parents[1]/'lib')+':'+env.get('LD_LIBRARY_PATH','')
rng=np.random.default_rng(193711)
def scale(a,w,h=None):
 if a.shape[:2]==(h or w,w):return a
 return cv2.resize(a,(w,h or w),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC)
def texture(name,a,linear=False,etc=False,mip=True,q=2):
 if a.dtype!=np.uint8:a=np.uint8(np.clip(a*255+.5,0,255))
 im=Image.fromarray(a)
 f=tmp/(name+'.png')
 im.save(f,compress_level=1)
 dest=tmp/(name+'.ktx2')
 args=['--threads','2','--assign_oetf','linear' if linear else 'srgb']
 if mip:args+=['--genmipmap','--filter','lanczos4']
 if etc:args+=['--encode','etc1s','--qlevel','204','--clevel','2']
 else:args+=['--encode','uastc','--uastc_quality',str(q),'--zcmp','8']
 sp.run([toktx,*args,str(dest),str(f)],check=True,env=env)
 print(name,im.size,'%.3f MB'%(dest.stat().st_size/1e6),flush=True)
 dest.replace(out/(name+'.ktx2'))
def read(asset,n,channel='Diffuse',k='2k'):
 im=cv2.imread(str(source(asset,channel,k)),cv2.IMREAD_COLOR)[:,:,::-1]
 return np.float32(scale(im,n))*(1/255)
def grey(a):return a[:,:,0]*.248+a[:,:,1]*.654+a[:,:,2]*.098
def mono(a):return a[...,None]
def clamp(x):return np.clip(x,0,1)
def grid(n):
 y,x=np.mgrid[0:n,0:n].astype(np.float32)
 return (x+.5)/n,(y+.5)/n
def blur(a,r):
 pad=max(1,int(r*4))
 return cv2.GaussianBlur(cv2.copyMakeBorder(a,pad,pad,pad,pad,cv2.BORDER_WRAP),(0,0),r)[pad:-pad,pad:-pad]
def noise(n,f,fy=None):
 fy=fy or f
 a=rng.standard_normal((fy,f),dtype=np.float32)
 x,y=grid(n)
 return cv2.remap(a,x*f,y*fy,interpolation=cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def normal(h,amp=1):
 x=(np.roll(h,1,1)-np.roll(h,-1,1))*amp
 y=(np.roll(h,-1,0)-np.roll(h,1,0))*amp
 v=np.sqrt(1+x*x+y*y)
 return np.stack((x/v,y/v,1/v),-1)*.5+.5
def edges(a,spacing):return abs((a+spacing*.5)%spacing-spacing*.5)
