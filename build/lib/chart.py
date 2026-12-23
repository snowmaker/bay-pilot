"""Survey frame for the cockpit, bridge drawings, chart and height field.
+x along the bridge to the south. -z in through the strait. Elevations are
USGS 1/3 arc-second metres, with a small fixed tide offset in shore areas."""
from pathlib import Path
import cv2,math,numpy as np
import rasterio
from rasterio.windows import Window
cv2.setNumThreads(1)
a=math.radians(6.7)
c,s=math.cos(a),math.sin(a)
lon0,lat0=-122.47846,37.81989
dx,dy=88041.,110994.
def ll(x,z):return lon0+(x*s-z*c)/dx,lat0+(-x*c-z*s)/dy
def xz(lon,lat):
 e=(lon-lon0)*dx
 n=(lat-lat0)*dy
 return e*s-n*c,-e*c-n*s
def crossing(a,b):
 x,z=xz(*a)
 u,v=xz(*b)
 return x,z,math.atan2(z-v,u-x),math.hypot(u-x,v-z)
root=Path('work/v2')
DEMURL='https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n38w123/USGS_13_n38w123.tif'
# The trial area extends well past the fairways to leave an unbroken skyline.
X0=-13920
Z0=-27840
X1=18720
Z1=8640
cell=8
def load(x0=X0,z0=Z0,x1=X1,z1=Z1,step=cell):
 path=root/'3dep.tif'
 if not path.exists():
  from .sources import fetch
  fetch(path,DEMURL)
 with rasterio.open(path) as ds:
  def pix(x,z):
   u,v=(~ds.transform)*ll(x,z)
   return np.array([u-.5,v-.5])
  corners=np.array([pix(x,z) for x in (x0,x1) for z in (z0,z1)])
  i,j=np.maximum(0,corners.min(0).astype(int)-6)
  w,h=np.minimum([ds.width,ds.height],corners.max(0).astype(int)+6)-[i,j]
  data=ds.read(1,window=Window(i,j,w,h))
  p=pix(x0,z0)
  transform=np.array([pix(x0+step,z0)-p,pix(x0,z0+step)-p,p-[i,j]]).T
  dims=(int((x1-x0)/step)+1,int((z1-z0)/step)+1)
  surface=cv2.warpAffine(data,transform,dims,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
  return surface
def read():
 path=root/'base.npy'
 if not path.exists():np.save(path,load())
 return np.load(path)
def sample(a,x,z):
 u=(x-X0)/cell
 v=(z-Z0)/cell
 return a[np.int32(np.rint(v)),np.int32(np.rint(u))]
def grids(a):
 h,w=a.shape
 return np.arange(w,dtype=np.float32)[None,:]*cell+X0,np.arange(h,dtype=np.float32)[:,None]*cell+Z0
if __name__=='__main__':
 a=read()
 print(a.min(),a.max(),a.shape)
 for name,lon,lat in [('Alcatraz',-122.423,37.827),('Angel',-122.432,37.86),('Treasure',-122.368,37.823),('Yerba',-122.365,37.81),('Ferry',-122.393,37.7955),('Pyramid',-122.403,37.7952),('Fort',-122.477,37.8105)]:
  x,z=xz(lon,lat)
  print(name,int(x),int(z),float(sample(a,x,z)))
